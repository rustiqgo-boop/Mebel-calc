/* =====================================================================
   MebelApp — js/branded-kp.js (v55 modular)
   Единое брендированное PDF-КП с логотипом компании для всех 7 режимов.
   Формат для онлайн-отправки: без номера КП, без таблицы сметы и отдельной
   доставки, монтаж +10% без суммы в скобках, порядок оплаты 1/2/3,
   срок 1,5–2 месяца, гарантия 12 месяцев, без строки «Клиент» и подписи.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

var MebelBrandedKP = (function() {
  var LS_LOGO_KEY = "mebel_calc_2026_logo_v1";
  var IDB_LOGO_KEY = "company_logo_v1";
  var ACCENT_PRESETS = [
    { color: "#c48035", soft: "#fdf4e7", title: "Карамель / дерево" },
    { color: "#1f2937", soft: "#f1f5f9", title: "Строгий графит" },
    { color: "#2f6f4e", soft: "#edf7f1", title: "Изумруд / шалфей" },
    { color: "#4f5d95", soft: "#eef2ff", title: "Глубокий индиго" },
    { color: "#a63d52", soft: "#fdf2f4", title: "Бордо / терракота" }
  ];

  var _logoCache = "";
  var _logoLoaded = false;
  var _currentMode = "kitchen";
  var _viewMode = "3d"; // "3d" | "2d" | "none"

  var MODE_3D_BOX = {
    kitchen: "kSvg3DBox",
    wardrobe: "wSvg3D",
    cabinet: "cSvg3D",
    hallway: "hSvg3D",
    dressing: "dSvg3D"
  };

  function ensureFresh3DSvg(mode, obj, res) {
    var boxId = MODE_3D_BOX[mode];
    if (!boxId) return null;
    var box = document.getElementById(boxId);
    if (!box) return null;
    if (!box.querySelector("svg")) {
      try {
        if (mode === "kitchen" && typeof render3DSvg === "function") {
          var frSideT = (obj.appliances && obj.appliances.fridgeSides === "32") ? 32 : 16;
          render3DSvg(res.lay, !!obj.wallPanel, frSideT, obj, null);
        } else if (mode === "wardrobe" && typeof renderWardrobe3DSvg === "function") {
          renderWardrobe3DSvg(obj, res, "wSvg3D");
        } else if (mode === "cabinet" && typeof renderCabinet3DSvg === "function") {
          renderCabinet3DSvg(obj, res, "cSvg3D");
        } else if (mode === "hallway" && typeof renderHallway3DSvg === "function") {
          renderHallway3DSvg(obj, res);
        } else if (mode === "dressing" && typeof renderDressing3DSvg === "function") {
          renderDressing3DSvg(obj, res);
        }
      } catch (e) {}
    }
    return box.querySelector("svg");
  }

  function cloneCleanSvgMarkup(svgEl) {
    if (!svgEl) return "";
    var cloneSvg = svgEl.cloneNode(true);
    cloneSvg.querySelectorAll(".k3d-sel-overlay, .k3d-svg-add-btn, .k3d-resize-handle").forEach(function(n) { n.remove(); });
    if (!cloneSvg.getAttribute("viewBox")) {
      var wAttr = Number(cloneSvg.getAttribute("width")) || 680;
      var hAttr = Number(cloneSvg.getAttribute("height")) || 420;
      cloneSvg.setAttribute("viewBox", "0 0 " + wAttr + " " + hAttr);
    }
    cloneSvg.removeAttribute("width");
    cloneSvg.removeAttribute("height");
    cloneSvg.style.width = "100%";
    cloneSvg.style.height = "auto";
    cloneSvg.style.maxHeight = "340px";
    cloneSvg.style.display = "block";
    return cloneSvg.outerHTML;
  }

  function collectKpSvgs(mode, obj, res, viewPref) {
    var pref = viewPref || _viewMode || "3d";
    if (pref === "none") return { svgs: [], is3d: false };
    var out = [];
    var used3d = false;

    if (pref === "3d" && MODE_3D_BOX[mode]) {
      var svg3d = ensureFresh3DSvg(mode, obj, res);
      if (svg3d) {
        out.push(cloneCleanSvgMarkup(svg3d));
        used3d = true;
      }
    }

    if (!out.length) {
      var mDef = MODES[mode];
      var active = (mDef && mDef.getSvgs) ? mDef.getSvgs() : null;
      var list = Array.isArray(active) ? active : ((active && Array.isArray(active.svgs)) ? active.svgs : []);
      if (!list.length) {
        var fallbackIds = {
          kitchen: ["kSvgElevBox", "kSvgPlanBox"],
          wardrobe: ["wSvgFacade", "wSvgInner"],
          cabinet: ["cSvgFacade"],
          installation: ["iSvgFacade", "iSvgSection"],
          workzone: ["zSvgFacade", "zSvgPlan"],
          hallway: ["hSvgFacade"],
          dressing: ["dSvgPlan", "dSvgElev"]
        };
        (fallbackIds[mode] || []).forEach(function(id) {
          var s = document.querySelector("#" + id + " svg");
          if (s) list.push(s);
        });
        if (!list.length && mDef && typeof mDef.render === "function") {
          try { mDef.render(); } catch (e) {}
          (fallbackIds[mode] || []).forEach(function(id) {
            var s2 = document.querySelector("#" + id + " svg");
            if (s2) list.push(s2);
          });
        }
      }
      out = list.slice(0, 2).map(cloneCleanSvgMarkup).filter(Boolean);
    }

    return { svgs: out, is3d: used3d };
  }

  function softForAccent(hex) {
    var found = ACCENT_PRESETS.find(function(p) { return p.color.toLowerCase() === String(hex || "").toLowerCase(); });
    return found ? found.soft : "#fdf4e7";
  }

  function loadLogo(cb) {
    if (_logoLoaded) {
      if (cb) cb(_logoCache);
      return Promise.resolve(_logoCache);
    }
    try {
      var lsVal = window.localStorage.getItem(LS_LOGO_KEY);
      if (lsVal && lsVal.indexOf("data:image/") === 0) {
        _logoCache = lsVal;
      }
    } catch (e) {}
    if (typeof MebelIDB !== "undefined" && MebelIDB && MebelIDB.isSupported()) {
      return MebelIDB.get(IDB_LOGO_KEY).then(function(rec) {
        if (rec && typeof rec.data === "string" && rec.data.indexOf("data:image/") === 0) {
          _logoCache = rec.data;
        }
        _logoLoaded = true;
        if (cb) cb(_logoCache);
        return _logoCache;
      }).catch(function() {
        _logoLoaded = true;
        if (cb) cb(_logoCache);
        return _logoCache;
      });
    }
    _logoLoaded = true;
    if (cb) cb(_logoCache);
    return Promise.resolve(_logoCache);
  }

  function saveLogo(dataUrl) {
    _logoCache = dataUrl || "";
    _logoLoaded = true;
    try {
      if (_logoCache && _logoCache.length < 95000) {
        window.localStorage.setItem(LS_LOGO_KEY, _logoCache);
      } else {
        window.localStorage.removeItem(LS_LOGO_KEY);
      }
    } catch (e) {}
    if (typeof MebelIDB !== "undefined" && MebelIDB && MebelIDB.isSupported()) {
      if (_logoCache) return MebelIDB.put(IDB_LOGO_KEY, _logoCache);
      return MebelIDB.del(IDB_LOGO_KEY);
    }
    return Promise.resolve(true);
  }

  function compressLogoFile(file) {
    return new Promise(function(resolve, reject) {
      var reader = new FileReader();
      reader.onerror = function() { reject(new Error("Ошибка чтения логотипа")); };
      reader.onload = function() {
        var img = new Image();
        img.onerror = function() { reject(new Error("Файл не является изображением")); };
        img.onload = function() {
          var maxSide = 320;
          var w = img.naturalWidth || img.width || 200;
          var h = img.naturalHeight || img.height || 200;
          if (w > maxSide || h > maxSide) {
            var k = maxSide / Math.max(w, h);
            w = Math.max(1, Math.round(w * k));
            h = Math.max(1, Math.round(h * k));
          }
          var canvas = document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext("2d");
          ctx.clearRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          var out = "";
          try {
            out = canvas.toDataURL("image/png");
            if (out.length > 160000) {
              out = canvas.toDataURL("image/webp", 0.88);
            }
          } catch (e) {
            out = reader.result;
          }
          resolve(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function getMonogram(name) {
    var s = String(name || "").replace(/[«»"']/g, "").trim();
    if (!s) return "МП";
    var words = s.split(/\s+/).filter(Boolean);
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return s.slice(0, 2).toUpperCase();
  }

  function formatMountLabelClean(mountMode) {
    if (mountMode === "include_10") return "Монтаж +10% включён в стоимость";
    if (mountMode === "include_fix") return "Монтаж включён в стоимость";
    if (mountMode === "none") return "Без монтажа";
    return "Монтаж +10% оплачивается отдельно";
  }

  function describeActiveProject(mode) {
    var mKey = MODES[mode] ? mode : "kitchen";
    var mDef = MODES[mKey];
    var raw = state[mDef.curKey];
    var obj = mDef.normalize(clone(raw));
    var res = mDef.calc(obj);

    var title = obj.name || mDef.label;
    var dimBadge = "";
    var specsParts = [];

    if (mKey === "kitchen") {
      var lay = res.lay;
      var shapeRu = obj.layout === "U" ? ("П-образная " + obj.wallA + "×" + obj.wallB + "×" + obj.wallC)
        : (obj.layout === "L" ? ("Г-образная " + obj.wallA + "×" + obj.wallB) : ("Прямая " + obj.wallA));
      dimBadge = shapeRu + " · H " + lay.hi.effH + " мм";
      specsParts.push("Фасады: " + (obj.splitMaterials ? "комбинированные по зонам" : (FACADE_NAMES[obj.facade] || obj.facade)));
      var ctMeta = COUNTERTOP_META[obj.counterType] || COUNTERTOP_META.skif38;
      if (obj.counterType !== "none") specsParts.push("Столешница: " + ctMeta.short);
      specsParts.push("Фурнитура: " + (obj.hardwareBrand === "blum" ? "Blum" : "Firmax"));
      if (obj.gola || obj.golaUpper) specsParts.push("Профиль Gola");
      if (obj.backlight) specsParts.push("LED-подсветка");
      if (obj.wallPanel) specsParts.push("Стеновая панель");
      if (lay.island) specsParts.push("Остров " + lay.island.length + "×" + lay.island.depth + " мм");
    } else if (mKey === "wardrobe") {
      var gw = res.geo;
      dimBadge = gw.W + " × " + res.effH + " × " + gw.D + " мм";
      specsParts.push((obj.doorKind === "sliding" ? "Шкаф-купе" : "Распашной шкаф") + " (" + (obj.build === "builtin" ? "встроенный" : "корпусный") + ")");
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push("Фасад: " + getWardrobeMatRu(obj.sameColor ? obj.bodyMat : obj.facadeMat));
      if (gw.hasAnt) specsParts.push("Антресоль " + res.antH + " мм");
    } else if (mKey === "cabinet") {
      var gc = res.geo;
      dimBadge = gc.W + " × " + gc.H + " × " + gc.D + " мм";
      specsParts.push(getCabinetMountLabel(obj));
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push("Фасад: " + getWardrobeMatRu(obj.sameColor ? obj.bodyMat : obj.facadeMat));
      if (obj.counterType && obj.counterType !== "none") specsParts.push("Столешница: " + (CABINET_COUNTER_LABELS[obj.counterType] || obj.counterType));
      if (obj.backlight) specsParts.push("LED-подсветка");
    } else if (mKey === "installation") {
      var gi = res.geo;
      dimBadge = "Ниша " + gi.W + " мм · корпус " + gi.cabW + " × " + gi.totalCabH + " × " + gi.D + " мм";
      specsParts.push(obj.buildKind === "floor_penal" ? "Пенал от пола до потолка" : "Шкаф над коробом инсталляции");
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push("Фасад: " + getWardrobeMatRu(obj.sameColor ? obj.bodyMat : obj.facadeMat));
      if (gi.openNiche) specsParts.push("Открытая ниша" + (gi.openNicheLed ? " с LED" : ""));
      if (gi.hasAnt) specsParts.push("Антресоль " + gi.antH + " мм");
    } else if (mKey === "workzone") {
      var gz = res.geo;
      dimBadge = gz.W + " × " + gz.effH + " мм (стол гл. " + gz.deskD + " мм)";
      specsParts.push(obj.zoneType === "window" ? "Рабочая зона у окна" : "Рабочая зона у стены");
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push("Фасад: " + getWardrobeMatRu(obj.sameColor ? obj.bodyMat : obj.facadeMat));
      if (obj.sideCabEnabled) specsParts.push("Г-образный боковой шкаф");
    } else if (mKey === "hallway") {
      var gh = res.geo;
      dimBadge = gh.W + " × " + gh.effH + " × " + gh.D + " мм";
      specsParts.push("Зоны: " + gh.zones.map(function(z) { return z.label + " " + z.w + " мм"; }).join(", "));
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push("Фасад: " + getWardrobeMatRu(obj.sameColor ? obj.bodyMat : obj.facadeMat));
      if (obj.hasBench && obj.hasCushion) specsParts.push("Мягкая сидушка");
      if (obj.hasBench && obj.hasSlats) specsParts.push("Декоративные рейки");
      if (obj.hasMirror) specsParts.push(HW_MIRROR_LABELS[obj.mirrorType] + (obj.mirrorLed ? " с LED" : ""));
    } else if (mKey === "dressing") {
      var gd = res.geo;
      dimBadge = gd.walls.map(function(w) { return w.key + " " + w.len; }).join(" × ") + " · H " + gd.effH + " мм";
      specsParts.push("Планировка: " + DR_LAYOUT_LABELS[obj.layout]);
      specsParts.push("Корпус: " + getWardrobeMatRu(obj.bodyMat));
      specsParts.push(gd.hasFacade
        ? ("Фасады ниши: " + DR_FACADE_MODE_LABELS[obj.facadeMode] + " (" + gd.facW + "×" + gd.facH + " мм, " + gd.facDoors + " ств., " + getWardrobeMatRu(obj.facadeMat) + ")")
        : "Открытая система хранения без фасадов");
      if (obj.ledPerim) specsParts.push("LED-подсветка по периметру");
    }

    var collected = collectKpSvgs(mKey, obj, res, _viewMode);

    return {
      mode: mKey,
      kindLabel: mDef.label,
      title: title,
      dimBadge: dimBadge,
      specs: specsParts.join(" · "),
      total: Number(res.rounded) || 0,
      mountMode: obj.mountMode || "separate_10",
      mountText: formatMountLabelClean(obj.mountMode || "separate_10"),
      svgs: collected.svgs,
      is3d: collected.is3d,
      has3d: !!MODE_3D_BOX[mKey]
    };
  }

  function buildBrandedSheetHtml(info, comp, logoUrl, includeScheme) {
    var accent = (comp && comp.accentColor) ? comp.accentColor : "#c48035";
    var soft = softForAccent(accent);
    var compName = (comp && comp.name) ? comp.name : "Мебельная мастерская";
    var compSub = (comp && comp.subtitle) ? comp.subtitle : "Изготовление корпусной мебели по индивидуальным размерам";
    var leadTime = (comp && comp.leadTime) ? comp.leadTime : "1,5–2 месяца";
    var warranty = (comp && comp.warranty) ? comp.warranty : "12 месяцев";
    var validDays = (comp && comp.validDays) ? comp.validDays : "14 дней";
    var today = new Date().toLocaleDateString("ru-RU");

    var contacts = [];
    if (comp && comp.phone) contacts.push(esc(comp.phone));
    if (comp && comp.telegram) contacts.push(esc(comp.telegram));

    var logoHtml = logoUrl
      ? '<div class="bkp-v-logo has-img"><img src="' + logoUrl + '" alt="Логотип"></div>'
      : '<div class="bkp-v-logo" style="background:' + esc(accent) + ';">' + esc(getMonogram(compName)) + '</div>';

    var prepay50 = Math.round(info.total * 0.5);
    var rest50 = Math.max(0, info.total - prepay50);

    var schemeHtml = "";
    if (includeScheme !== false && info.svgs && info.svgs.length) {
      var gridCls = info.svgs.length > 1 ? "bkp-v-svg-duo" : "bkp-v-svg-one";
      var secTitle = info.is3d ? "3D-аксонометрия и габариты" : "Схема и габариты изделия";
      schemeHtml =
        '<div class="bkp-v-scheme">' +
          '<div class="bkp-v-sec-head">' +
            '<span>' + secTitle + '</span>' +
            '<strong>' + esc(info.dimBadge) + '</strong>' +
          '</div>' +
          '<div class="' + gridCls + '">' +
            info.svgs.map(function(s) { return '<div class="bkp-v-svg-cell">' + s + '</div>'; }).join("") +
          '</div>' +
        '</div>';
    }

    return '' +
      '<div class="bkp-v-sheet" style="--kp-accent:' + esc(accent) + ';--kp-accent-soft:' + esc(soft) + ';">' +
        '<div class="bkp-v-topbar"></div>' +
        '<div class="bkp-v-inner">' +
          '<div class="bkp-v-head">' +
            '<div class="bkp-v-brand">' +
              logoHtml +
              '<div>' +
                '<div class="bkp-v-cname">' + esc(compName) + '</div>' +
                '<div class="bkp-v-csub">' + esc(compSub) + '</div>' +
                (contacts.length ? ('<div class="bkp-v-contacts">' + contacts.join(' <span class="bkp-v-dot">•</span> ') + '</div>') : '') +
              '</div>' +
            '</div>' +
            '<div class="bkp-v-meta">' +
              '<div class="bkp-v-badge">Расчёт стоимости мебели</div>' +
              '<div class="bkp-v-date">от ' + today + '</div>' +
              (validDays ? ('<div class="bkp-v-valid">Действительно: <strong>' + esc(validDays) + '</strong></div>') : '') +
            '</div>' +
          '</div>' +

          '<div class="bkp-v-hero">' +
            '<div class="bkp-v-proj">' +
              '<div class="bkp-v-lbl">Проект · ' + esc(info.kindLabel) + '</div>' +
              '<div class="bkp-v-title">' + esc(info.title) + '</div>' +
              '<div class="bkp-v-specs">' + esc(info.specs) + '</div>' +
            '</div>' +
            '<div class="bkp-v-price">' +
              '<div class="bkp-v-lbl accent">Итоговая стоимость</div>' +
              '<div class="bkp-v-total">' + fmt(info.total) + '</div>' +
              '<div class="bkp-v-mount">' + esc(info.mountText) + '</div>' +
            '</div>' +
          '</div>' +

          schemeHtml +

          '<div class="bkp-v-terms">' +
            '<div class="bkp-v-tbox">' +
              '<div class="bkp-v-tbox-title">Порядок оплаты</div>' +
              '<div class="bkp-v-pay-row"><span>1. Предоплата при подписании договора (50%)</span><strong>' + fmt(prepay50) + '</strong></div>' +
              '<div class="bkp-v-pay-row"><span>2. По готовности оплачивается остаток</span><strong>' + fmt(rest50) + '</strong></div>' +
              '<div class="bkp-v-pay-row"><span>3. Сборка по факту сборки</span><strong>' + (info.mountMode === "separate_10" ? "+10%" : "по условиям") + '</strong></div>' +
            '</div>' +
            '<div class="bkp-v-tbox">' +
              '<div class="bkp-v-tbox-title">Сроки и гарантия</div>' +
              '<ul class="bkp-v-ul">' +
                '<li>Срок изготовления: <strong>' + esc(leadTime) + '</strong></li>' +
                '<li>Гарантия: <strong>' + esc(warranty) + '</strong></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderPreviewAndPrint() {
    var comp = getCompanyProfile();
    var info = describeActiveProject(_currentMode);
    var html = buildBrandedSheetHtml(info, comp, _logoCache, _viewMode !== "none");
    var prev = document.getElementById("brandedKpPreview");
    var prDoc = document.getElementById("brandedKpPrintDoc");
    if (prev) prev.innerHTML = html;
    if (prDoc) prDoc.innerHTML = html;
  }

  function fillBrandForm() {
    var comp = getCompanyProfile();
    var map = {
      bkpSingleName: comp.name || "",
      bkpSingleSub: comp.subtitle || "Изготовление корпусной мебели по индивидуальным размерам",
      bkpSinglePhone: comp.phone || "",
      bkpSingleTg: comp.telegram || "",
      bkpSingleLead: comp.leadTime || "1,5–2 месяца",
      bkpSingleWarranty: comp.warranty || "12 месяцев",
      bkpSingleValid: comp.validDays || "14 дней"
    };
    Object.keys(map).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = map[id];
    });
    var acc = comp.accentColor || "#c48035";
    var swBox = document.getElementById("bkpSingleSwatches");
    if (swBox) {
      swBox.querySelectorAll("[data-kp-accent]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-kp-accent").toLowerCase() === acc.toLowerCase());
      });
    }
    var badge = document.getElementById("bkpSingleBrandBadge");
    if (badge) {
      badge.textContent = (comp.name || _logoCache) ? (comp.name ? comp.name : "Лого загружен") : "Настроить";
      badge.className = "acc-badge" + ((comp.name || _logoCache) ? " on" : "");
    }
    var viewSel = document.getElementById("bkpSingleViewMode");
    if (viewSel) {
      var opt3d = viewSel.querySelector('option[value="3d"]');
      if (opt3d) opt3d.disabled = !MODE_3D_BOX[_currentMode];
      if (!MODE_3D_BOX[_currentMode] && _viewMode === "3d") viewSel.value = "2d";
      else viewSel.value = _viewMode;
    }
  }

  function open(mode) {
    _currentMode = MODES[mode] ? mode : state.mode;
    _viewMode = MODE_3D_BOX[_currentMode] ? "3d" : "2d";
    var ov = document.getElementById("brandedKpOverlay");
    if (!ov) return;
    loadLogo(function() {
      fillBrandForm();
      renderPreviewAndPrint();
      ov.classList.add("open");
    });
  }

  function close() {
    var ov = document.getElementById("brandedKpOverlay");
    if (ov) ov.classList.remove("open");
  }

  function init() {
    loadLogo();
    var ov = document.getElementById("brandedKpOverlay");
    if (!ov) return;

    var closeBtn = document.getElementById("bkpSingleCloseBtn");
    if (closeBtn) closeBtn.addEventListener("click", close);
    ov.addEventListener("click", function(e) { if (e.target === ov) close(); });

    var printBtn = document.getElementById("bkpSinglePrintBtn");
    if (printBtn) {
      printBtn.addEventListener("click", function() {
        renderPreviewAndPrint();
        printWithClass("print-branded");
      });
    }

    var viewSel = document.getElementById("bkpSingleViewMode");
    if (viewSel) {
      viewSel.addEventListener("change", function() {
        _viewMode = this.value || "3d";
        renderPreviewAndPrint();
      });
    }

    function saveBrandInputs() {
      var cur = getCompanyProfile();
      saveCompanyProfile({
        name: (document.getElementById("bkpSingleName") || {}).value || "",
        subtitle: (document.getElementById("bkpSingleSub") || {}).value || "",
        phone: (document.getElementById("bkpSinglePhone") || {}).value || "",
        telegram: (document.getElementById("bkpSingleTg") || {}).value || "",
        leadTime: (document.getElementById("bkpSingleLead") || {}).value || "1,5–2 месяца",
        warranty: (document.getElementById("bkpSingleWarranty") || {}).value || "12 месяцев",
        validDays: (document.getElementById("bkpSingleValid") || {}).value || "14 дней",
        accentColor: cur.accentColor || "#c48035"
      }, true);
      var badge = document.getElementById("bkpSingleBrandBadge");
      var nm = (document.getElementById("bkpSingleName") || {}).value || "";
      if (badge) {
        badge.textContent = (nm || _logoCache) ? (nm || "Лого загружен") : "Настроить";
        badge.className = "acc-badge" + ((nm || _logoCache) ? " on" : "");
      }
      renderPreviewAndPrint();
    }

    ["bkpSingleName", "bkpSingleSub", "bkpSinglePhone", "bkpSingleTg", "bkpSingleLead", "bkpSingleWarranty", "bkpSingleValid"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", saveBrandInputs);
      el.addEventListener("change", saveBrandInputs);
    });

    var swBox = document.getElementById("bkpSingleSwatches");
    if (swBox) {
      swBox.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-kp-accent]");
        if (!btn) return;
        var col = btn.getAttribute("data-kp-accent");
        var cur = getCompanyProfile();
        cur.accentColor = col;
        saveCompanyProfile(cur, true);
        swBox.querySelectorAll("[data-kp-accent]").forEach(function(b) {
          b.classList.toggle("active", b === btn);
        });
        renderPreviewAndPrint();
      });
    }

    var logoInput = document.getElementById("bkpSingleLogoInput");
    if (logoInput) {
      logoInput.addEventListener("change", function() {
        var f = this.files && this.files[0];
        if (!f) return;
        compressLogoFile(f).then(function(dataUrl) {
          return saveLogo(dataUrl).then(function() {
            logoInput.value = "";
            fillBrandForm();
            renderPreviewAndPrint();
            toast("Логотип сохранён");
          });
        }).catch(function(err) {
          toast("Не удалось загрузить логотип: " + (err && err.message || err));
        });
      });
    }

    var resetLogoBtn = document.getElementById("bkpSingleLogoResetBtn");
    if (resetLogoBtn) {
      resetLogoBtn.addEventListener("click", function() {
        saveLogo("").then(function() {
          fillBrandForm();
          renderPreviewAndPrint();
          toast("Логотип сброшен к монограмме");
        });
      });
    }
  }

  return {
    ACCENT_PRESETS: ACCENT_PRESETS,
    open: open,
    close: close,
    init: init,
    loadLogo: loadLogo,
    saveLogo: saveLogo,
    getLogo: function() { return _logoCache; },
    softForAccent: softForAccent,
    getMonogram: getMonogram,
    formatMountLabelClean: formatMountLabelClean,
    describeActiveProject: describeActiveProject,
    buildBrandedSheetHtml: buildBrandedSheetHtml,
    renderPreviewAndPrint: renderPreviewAndPrint
  };
})();
