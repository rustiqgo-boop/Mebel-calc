/* =====================================================================
   MebelApp — js/photos.js (v54 modular: Прикрепление 3–5 фото к заявке и проекту)
   Хранит сжатые JPEG-фотографии в IndexedDB (ключ "photos_<ownerId>"),
   не раздувая JSON проекта и не упираясь в лимит ячейки Google Таблицы.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var MAX_PHOTOS_PER_OWNER = 5;

  var MebelPhotos = (function() {
    var cache = {}; // ownerId -> Array<{id, name, dataUrl, width, height, sizeKB, addedAt}>
    var lbState = { list: [], idx: 0, ownerId: "", onDeleted: null };

    function keyOf(ownerId) { return "photos_" + String(ownerId || ""); }

    function compressFile(file) {
      return new Promise(function(resolve, reject) {
        if (!file || !/^image\//i.test(file.type || "")) {
          reject(new Error("Поддерживаются только изображения"));
          return;
        }
        var reader = new FileReader();
        reader.onerror = function() { reject(new Error("Ошибка чтения файла")); };
        reader.onload = function() {
          var srcUrl = String(reader.result || "");
          var img = new Image();
          img.onerror = function() {
            // Запасной вариант, если браузер не декодировал формат через Canvas
            resolve({
              id: "ph_" + uid(),
              name: String(file.name || "photo.jpg").slice(0, 60),
              dataUrl: srcUrl,
              width: 0,
              height: 0,
              sizeKB: Math.max(1, Math.round(srcUrl.length * 0.75 / 1024)),
              addedAt: Date.now()
            });
          };
          img.onload = function() {
            var maxSide = 1280;
            var w = img.naturalWidth || img.width || 800;
            var h = img.naturalHeight || img.height || 600;
            var scale = Math.min(1, maxSide / Math.max(w, h));
            var tw = Math.max(1, Math.round(w * scale));
            var th = Math.max(1, Math.round(h * scale));
            var dataUrl = srcUrl;
            try {
              var canvas = document.createElement("canvas");
              canvas.width = tw;
              canvas.height = th;
              var ctx = canvas.getContext("2d");
              ctx.fillStyle = "#ffffff";
              ctx.fillRect(0, 0, tw, th);
              ctx.drawImage(img, 0, 0, tw, th);
              dataUrl = canvas.toDataURL("image/jpeg", 0.78);
            } catch (e) {}
            resolve({
              id: "ph_" + uid(),
              name: String(file.name || "photo.jpg").slice(0, 60),
              dataUrl: dataUrl,
              width: tw,
              height: th,
              sizeKB: Math.max(1, Math.round(dataUrl.length * 0.75 / 1024)),
              addedAt: Date.now()
            });
          };
          img.src = srcUrl;
        };
        reader.readAsDataURL(file);
      });
    }

    function getList(ownerId) {
      var oid = String(ownerId || "").trim();
      if (!oid) return Promise.resolve([]);
      if (Array.isArray(cache[oid])) return Promise.resolve(cache[oid].slice());
      if (typeof MebelIDB === "undefined" || !MebelIDB || !MebelIDB.isSupported()) {
        return Promise.resolve([]);
      }
      return MebelIDB.get(keyOf(oid)).then(function(rec) {
        var arr = (rec && Array.isArray(rec.data)) ? rec.data : [];
        cache[oid] = arr.slice(0, MAX_PHOTOS_PER_OWNER);
        return cache[oid].slice();
      }).catch(function() { return []; });
    }

    function saveList(ownerId, list) {
      var oid = String(ownerId || "").trim();
      if (!oid) return Promise.resolve(false);
      var clean = (list || []).slice(0, MAX_PHOTOS_PER_OWNER);
      cache[oid] = clean.slice();
      if (typeof MebelIDB === "undefined" || !MebelIDB || !MebelIDB.isSupported()) {
        return Promise.resolve(false);
      }
      if (!clean.length) return MebelIDB.del(keyOf(oid));
      return MebelIDB.put(keyOf(oid), clean);
    }

    function addFiles(ownerId, fileList) {
      var oid = String(ownerId || "").trim();
      if (!oid) return Promise.resolve({ list: [], added: 0, skippedLimit: 0 });
      var files = Array.prototype.slice.call(fileList || []).filter(function(f) {
        return f && /^image\//i.test(f.type || "");
      });
      if (!files.length) return getList(oid).then(function(cur) { return { list: cur, added: 0, skippedLimit: 0 }; });
      return getList(oid).then(function(cur) {
        var freeSlots = Math.max(0, MAX_PHOTOS_PER_OWNER - cur.length);
        var toAdd = files.slice(0, freeSlots);
        var skippedLimit = Math.max(0, files.length - toAdd.length);
        if (!toAdd.length) return { list: cur, added: 0, skippedLimit: skippedLimit };
        return Promise.all(toAdd.map(function(f) {
          return compressFile(f).catch(function() { return null; });
        })).then(function(items) {
          var valid = items.filter(Boolean);
          var next = cur.concat(valid).slice(0, MAX_PHOTOS_PER_OWNER);
          return saveList(oid, next).then(function() {
            return { list: next, added: valid.length, skippedLimit: skippedLimit };
          });
        });
      });
    }

    function remove(ownerId, photoId) {
      return getList(ownerId).then(function(cur) {
        var next = cur.filter(function(p) { return p && p.id !== photoId; });
        return saveList(ownerId, next).then(function() { return next; });
      });
    }

    function copy(fromId, toId) {
      if (!fromId || !toId || fromId === toId) return Promise.resolve(false);
      return getList(fromId).then(function(list) {
        if (!list.length) return false;
        return saveList(toId, clone(list));
      });
    }

    function ensureLightbox() {
      var ov = document.getElementById("photoLightboxOverlay");
      if (ov) return ov;
      ov = document.createElement("div");
      ov.id = "photoLightboxOverlay";
      ov.className = "photo-lb-overlay no-print";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "Просмотр фото");
      ov.innerHTML =
        '<div class="photo-lb-box">' +
          '<div class="photo-lb-head">' +
            '<span id="photoLbCaption">Фото</span>' +
            '<div style="display:flex;gap:6px;">' +
              '<button class="btn btn-sm" id="photoLbPrevBtn" type="button" title="Предыдущее">◀</button>' +
              '<button class="btn btn-sm" id="photoLbNextBtn" type="button" title="Следующее">▶</button>' +
              '<button class="btn btn-sm btn-danger" id="photoLbDelBtn" type="button">Удалить</button>' +
              '<button class="btn btn-sm btn-primary" id="photoLbCloseBtn" type="button">✕ Закрыть</button>' +
            '</div>' +
          '</div>' +
          '<div class="photo-lb-body"><img id="photoLbImg" alt="Фото объекта"></div>' +
        '</div>';
      document.body.appendChild(ov);

      function closeLb() { ov.classList.remove("open"); }
      function renderLb() {
        var item = lbState.list[lbState.idx];
        if (!item) { closeLb(); return; }
        document.getElementById("photoLbImg").src = item.dataUrl;
        document.getElementById("photoLbCaption").textContent =
          (lbState.idx + 1) + " / " + lbState.list.length + " · " + (item.name || "Фото") + (item.sizeKB ? (" (" + item.sizeKB + " КБ)") : "");
        document.getElementById("photoLbPrevBtn").disabled = lbState.list.length <= 1;
        document.getElementById("photoLbNextBtn").disabled = lbState.list.length <= 1;
      }

      document.getElementById("photoLbCloseBtn").addEventListener("click", closeLb);
      ov.addEventListener("click", function(e) { if (e.target === ov) closeLb(); });
      document.getElementById("photoLbPrevBtn").addEventListener("click", function() {
        if (!lbState.list.length) return;
        lbState.idx = (lbState.idx - 1 + lbState.list.length) % lbState.list.length;
        renderLb();
      });
      document.getElementById("photoLbNextBtn").addEventListener("click", function() {
        if (!lbState.list.length) return;
        lbState.idx = (lbState.idx + 1) % lbState.list.length;
        renderLb();
      });
      document.getElementById("photoLbDelBtn").addEventListener("click", function() {
        var item = lbState.list[lbState.idx];
        if (!item || !lbState.ownerId) return;
        remove(lbState.ownerId, item.id).then(function(next) {
          lbState.list = next;
          if (lbState.idx >= next.length) lbState.idx = Math.max(0, next.length - 1);
          if (typeof lbState.onDeleted === "function") lbState.onDeleted(next);
          if (!next.length) closeLb(); else renderLb();
          toast("Фото удалено");
        });
      });
      document.addEventListener("keydown", function(e) {
        if (!ov.classList.contains("open")) return;
        if (e.key === "Escape") closeLb();
        else if (e.key === "ArrowLeft") document.getElementById("photoLbPrevBtn").click();
        else if (e.key === "ArrowRight") document.getElementById("photoLbNextBtn").click();
      });
      ov._renderLb = renderLb;
      return ov;
    }

    function openLightbox(ownerId, list, idx, onDeleted) {
      var ov = ensureLightbox();
      lbState.ownerId = ownerId;
      lbState.list = (list || []).slice();
      lbState.idx = Math.max(0, Math.min(lbState.list.length - 1, Number(idx) || 0));
      lbState.onDeleted = onDeleted || null;
      ov._renderLb();
      ov.classList.add("open");
    }

    function renderGridHtml(list) {
      if (!list || !list.length) {
        return '<div class="mod-meta">Нет прикреплённых фото (можно добавить до ' + MAX_PHOTOS_PER_OWNER + ' фото замера/эскизов — хранятся локально в IndexedDB).</div>';
      }
      return '<div class="photo-grid">' + list.map(function(ph, i) {
        return '<div class="photo-thumb-card">' +
          '<img src="' + ph.dataUrl + '" alt="' + esc(ph.name || "Фото") + '" data-ph-view="' + i + '">' +
          '<button class="photo-thumb-del" type="button" data-ph-del="' + esc(ph.id) + '" title="Удалить фото">×</button>' +
          '<span class="photo-thumb-sz">' + (ph.sizeKB || 1) + ' КБ</span>' +
        '</div>';
      }).join("") + '</div>';
    }

    function renderPrintPhotos(printEl, list) {
      if (!printEl) return;
      if (!list || !list.length) {
        printEl.innerHTML = "";
        printEl.classList.remove("has-photos");
        return;
      }
      printEl.classList.add("has-photos");
      printEl.innerHTML = '<div class="photo-print-title">Фото объекта / эскизы (' + list.length + ')</div>' +
        '<div class="photo-print-grid">' + list.map(function(ph) {
          return '<div class="photo-print-item"><img src="' + ph.dataUrl + '" alt="' + esc(ph.name || "Фото") + '"></div>';
        }).join("") + '</div>';
    }

    function mountIntoWidget(containerEl, badgeEl, printEl, getOwnerId) {
      if (!containerEl || containerEl._photoBound) return;
      containerEl._photoBound = true;
      var inputId = containerEl.id + "_fileInput";
      containerEl.innerHTML =
        '<div class="photo-bar-head">' +
          '<label class="btn btn-sm" for="' + inputId + '">📷 + Добавить фото (до ' + MAX_PHOTOS_PER_OWNER + ')</label>' +
          '<input type="file" id="' + inputId + '" accept="image/*" multiple style="display:none;">' +
          '<span class="mod-meta photo-count-lbl">0 / ' + MAX_PHOTOS_PER_OWNER + '</span>' +
        '</div>' +
        '<div class="photo-thumbs-wrap"></div>';

      var fileInput = document.getElementById(inputId);
      var thumbsWrap = containerEl.querySelector(".photo-thumbs-wrap");
      var countLbl = containerEl.querySelector(".photo-count-lbl");

      function refresh() {
        var oid = getOwnerId(false);
        return getList(oid).then(function(list) {
          thumbsWrap.innerHTML = renderGridHtml(list);
          if (countLbl) countLbl.textContent = list.length + " / " + MAX_PHOTOS_PER_OWNER;
          if (badgeEl) {
            badgeEl.textContent = list.length ? (list.length + " / " + MAX_PHOTOS_PER_OWNER) : "0";
            badgeEl.className = "acc-badge" + (list.length ? " on" : "");
          }
          renderPrintPhotos(printEl, list);
          return list;
        });
      }

      fileInput.addEventListener("change", function() {
        var files = fileInput.files;
        if (!files || !files.length) return;
        var oid = getOwnerId(true);
        if (!oid) { fileInput.value = ""; return; }
        addFiles(oid, files).then(function(res) {
          fileInput.value = "";
          refresh();
          if (res.added > 0) {
            toast("Добавлено фото: " + res.added + (res.skippedLimit ? (" (лимит " + MAX_PHOTOS_PER_OWNER + " шт.)") : ""));
          } else if (res.skippedLimit > 0) {
            toast("Достигнут лимит " + MAX_PHOTOS_PER_OWNER + " фото — удалите лишнее, чтобы добавить новое");
          }
        });
      });

      thumbsWrap.addEventListener("click", function(e) {
        var delId = e.target.getAttribute("data-ph-del");
        if (delId) {
          var oidD = getOwnerId(false);
          if (!oidD) return;
          remove(oidD, delId).then(function() {
            refresh();
            toast("Фото удалено");
          });
          return;
        }
        var viewIdx = e.target.getAttribute("data-ph-view");
        if (viewIdx != null) {
          var oidV = getOwnerId(false);
          if (!oidV) return;
          getList(oidV).then(function(list) {
            openLightbox(oidV, list, Number(viewIdx), refresh);
          });
        }
      });

      containerEl._refreshPhotos = refresh;
    }

    function ensureCalcPhotoAccordions() {
      var prefixes = (typeof MODE_KEYS !== "undefined") ? MODE_KEYS.map(function(mk) { return MODES[mk].prefix; }) : ["k", "w", "c", "i", "z"];
      prefixes.forEach(function(pref) {
        var wnAcc = document.getElementById(pref + "WorkshopNotesAcc");
        if (!wnAcc || document.getElementById(pref + "PhotosAcc")) return;
        var det = document.createElement("details");
        det.className = "sub-acc photo-acc no-print";
        det.id = pref + "PhotosAcc";
        det.style.marginTop = "8px";
        det.innerHTML =
          '<summary><span>📷 Фото замера и референсы</span><span class="acc-right"><span class="acc-badge" id="' + pref + 'PhotosBadge">0</span><span class="acc-chev">▾</span></span></summary>' +
          '<div class="sub-acc-body"><div id="' + pref + 'PhotosBox"></div></div>';
        wnAcc.parentNode.insertBefore(det, wnAcc.nextSibling);

        // Печатный контейнер фото (для цехового бланка) сразу после WorkshopNotesPrint
        var wnPr = document.getElementById(pref + "WorkshopNotesPrint");
        var phPr = null;
        if (wnPr && !document.getElementById(pref + "PhotosPrint")) {
          phPr = document.createElement("div");
          phPr.id = pref + "PhotosPrint";
          phPr.className = "photo-print-block print-only";
          wnPr.parentNode.insertBefore(phPr, wnPr.nextSibling);
        } else {
          phPr = document.getElementById(pref + "PhotosPrint");
        }

        mountIntoWidget(
          document.getElementById(pref + "PhotosBox"),
          document.getElementById(pref + "PhotosBadge"),
          phPr,
          function(ensureId) {
            var obj = (typeof getCurObjByPrefix === "function") ? getCurObjByPrefix(pref) : null;
            if (!obj) return "";
            if (!obj.id && ensureId) obj.id = uid();
            return obj.id || "";
          }
        );
      });

      // Блок фото в форме заявки
      var lBox = document.getElementById("lPhotosBox");
      if (lBox) {
        mountIntoWidget(lBox, document.getElementById("lPhotosBadge"), null, function(ensureId) {
          if (!state.curLead) state.curLead = defaultLead();
          if (!state.curLead.id && ensureId) state.curLead.id = "lead_" + uid();
          return state.curLead.id || "";
        });
      }
    }

    function syncCalcPhotos(pref, obj) {
      ensureCalcPhotoAccordions();
      var box = document.getElementById(pref + "PhotosBox");
      if (box && typeof box._refreshPhotos === "function") box._refreshPhotos();
    }

    function syncLeadPhotos(lead) {
      ensureCalcPhotoAccordions();
      var box = document.getElementById("lPhotosBox");
      if (box && typeof box._refreshPhotos === "function") box._refreshPhotos();
    }

    return {
      MAX: MAX_PHOTOS_PER_OWNER,
      getList: getList,
      saveList: saveList,
      addFiles: addFiles,
      remove: remove,
      copy: copy,
      openLightbox: openLightbox,
      ensureCalcPhotoAccordions: ensureCalcPhotoAccordions,
      syncCalcPhotos: syncCalcPhotos,
      syncLeadPhotos: syncLeadPhotos
    };
  })();
