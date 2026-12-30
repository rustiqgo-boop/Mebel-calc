/* =====================================================================
   MebelApp — js/ui-projects.js (v52 modular: Список проектов, импорт/экспорт, облако и сравнение КП)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var armedDeleteProjId = null;

  function getProjectSearchHaystack(p) {
    var parts = [String(p.name || ""), String(p.workshopNotes || "")];
    if (p.leadId && typeof getLeadById === "function") {
      var ld = getLeadById(p.leadId);
      if (ld) parts.push(ld.clientName || "", ld.phone || "", ld.address || "");
    }
    return parts.join(" ").toLowerCase();
  }

  function renderProjects() {
    updateSyncUI();
    ["All", "Templates", "Kitchen", "Wardrobe", "Cabinet", "Installation", "Workzone", "Hallway", "Dressing"].forEach(function(k) {
      var btn = document.getElementById("pFilter" + k);
      if (btn) btn.classList.toggle("btn-primary", state.projFilter === k.toLowerCase());
    });
    var qEl = document.getElementById("pSearchInput");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var sortEl = document.getElementById("pSortSelect");
    var sortBy = sortEl ? sortEl.value : "updated_desc";
    var allNonLead = state.projects.filter(function(p) { return p.kind !== "lead"; });
    var list = allNonLead.filter(function(p) {
      if (state.projFilter === "templates") { if (!p.isTemplate) return false; }
      else if (state.projFilter !== "all" && p.kind !== state.projFilter) return false;
      if (q && getProjectSearchHaystack(p).indexOf(q) < 0) return false;
      return true;
    }).slice();
    list.sort(function(a, b) {
      var ta = a.isTemplate ? 1 : 0, tb = b.isTemplate ? 1 : 0;
      if (ta !== tb && sortBy === "updated_desc") return tb - ta;
      if (sortBy === "name_asc") return String(a.name || "").localeCompare(String(b.name || ""), "ru");
      if (sortBy === "sum_desc") return calcProjectSum(b) - calcProjectSum(a);
      if (sortBy === "sum_asc") return calcProjectSum(a) - calcProjectSum(b);
      return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    });
    var cntPill = document.getElementById("projCountPill");
    if (cntPill) {
      cntPill.textContent = (list.length === allNonLead.length) ? String(allNonLead.length) : (list.length + " из " + allNonLead.length);
    }
    if (armedDeleteProjId && !list.some(function(p) { return p.id === armedDeleteProjId; })) {
      armedDeleteProjId = null;
    }
    compareSelectedIds = (compareSelectedIds || []).filter(function(cid) {
      return state.projects.some(function(p) { return p.id === cid && p.kind !== "lead"; });
    });
    updateCompareButtonUI();
    document.getElementById("projList").innerHTML = list.map(function(p) {
      var sum = calcProjectSum(p);
      var ldRef = (p.leadId && typeof getLeadById === "function") ? getLeadById(p.leadId) : null;
      var metaParts = [];
      if (p.isTemplate) metaParts.push("★ шаблон");
      if (ldRef && ldRef.clientName) metaParts.push("клиент: " + ldRef.clientName);
      if (p.updatedAt && Number(p.updatedAt) > 1000) metaParts.push(formatShortTime(Number(p.updatedAt)));
      else if (!p.isTemplate) metaParts.push("базовый");
      var upd = '<div class="proj-meta">' + esc(metaParts.join(" · ")) + '</div>';
      var wnPreview = String(p.workshopNotes || "").trim();
      var wnHtml = wnPreview ? ('<div class="proj-wn-note">📝 ' + esc(wnPreview.length > 72 ? (wnPreview.slice(0, 72) + "…") : wnPreview) + '</div>') : '';
      var isArmed = (armedDeleteProjId === p.id);
      var isCmp = compareSelectedIds.indexOf(p.id) >= 0;
      var delCtrl = isArmed
        ? ('<span class="oui-del-confirm-pill" role="group" aria-label="Подтверждение удаления">' +
            '<button class="oui-del-confirm-btn" data-del-confirm-id="' + p.id + '" type="button">Удалить?</button>' +
            '<button class="oui-del-cancel-btn" data-del-cancel-id="' + p.id + '" type="button" title="Отмена">Отмена</button>' +
          '</span>')
        : ('<button class="btn btn-sm btn-danger" data-del-arm-id="' + p.id + '" type="button">Удалить</button>');
      var pDef = getModeDef(p.kind, "wardrobe");
      return '<div class="proj-card' + (isArmed ? ' oui-armed' : '') + (isCmp ? ' cmp-selected' : '') + (p.isTemplate ? ' is-template' : '') + '">' +
        '<div class="head">' +
          '<label class="proj-cmp-chk" title="Выбрать для сравнения (2–3) или комплектного КП (2+)"><input type="checkbox" data-cmp-id="' + esc(p.id) + '"' + (isCmp ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>' +
          '<span class="pill ' + pDef.pillCls + '">' + pDef.shortLabel + '</span>' +
        '</div>' +
        '<div style="font-size:18px;font-weight:800;">' + fmt(sum) + '</div>' + upd + wnHtml +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><button class="btn btn-sm btn-primary" data-open-id="' + p.id + '" type="button">Открыть</button><button class="btn btn-sm" data-dup-id="' + p.id + '" type="button">Копия</button><button class="btn btn-sm' + (p.isTemplate ? ' btn-primary' : '') + '" data-tpl-id="' + p.id + '" type="button" title="' + (p.isTemplate ? 'Убрать из шаблонов' : 'Закрепить как шаблон вверху списка') + '">' + (p.isTemplate ? '★' : '☆') + '</button><span class="oui-del-wrap">' + delCtrl + '</span></div>' +
      '</div>';
    }).join("") || '<div class="notice">Подходящих проектов не найдено.</div>';
  }


  // Проекты
  document.getElementById("pFilterAll").addEventListener("click", function() { state.projFilter = "all"; renderProjects(); });
  var pFTpl = document.getElementById("pFilterTemplates"); if (pFTpl) pFTpl.addEventListener("click", function() { state.projFilter = "templates"; renderProjects(); });
  document.getElementById("pFilterKitchen").addEventListener("click", function() { state.projFilter = "kitchen"; renderProjects(); });
  document.getElementById("pFilterWardrobe").addEventListener("click", function() { state.projFilter = "wardrobe"; renderProjects(); });
  document.getElementById("pFilterCabinet").addEventListener("click", function() { state.projFilter = "cabinet"; renderProjects(); });
  document.getElementById("pFilterInstallation").addEventListener("click", function() { state.projFilter = "installation"; renderProjects(); });
  document.getElementById("pFilterWorkzone").addEventListener("click", function() { state.projFilter = "workzone"; renderProjects(); });
  var pFHw = document.getElementById("pFilterHallway"); if (pFHw) pFHw.addEventListener("click", function() { state.projFilter = "hallway"; renderProjects(); });
  var pFDr = document.getElementById("pFilterDressing"); if (pFDr) pFDr.addEventListener("click", function() { state.projFilter = "dressing"; renderProjects(); });
  document.getElementById("pSearchInput").addEventListener("input", function() { renderProjects(); });
  document.getElementById("pSortSelect").addEventListener("change", function() { renderProjects(); });
  document.getElementById("projList").addEventListener("click", function(e) {
    var cmpId = e.target.getAttribute("data-cmp-id");
    if (cmpId) {
      var idxC = compareSelectedIds.indexOf(cmpId);
      if (e.target.checked) {
        if (idxC < 0) compareSelectedIds.push(cmpId);
      } else if (idxC >= 0) {
        compareSelectedIds.splice(idxC, 1);
      }
      renderProjects();
      return;
    }
    var oid = e.target.getAttribute("data-open-id");
    if (oid) {
      var p = state.projects.find(function(x) { return x.id === oid; });
      if (p) openProjectInCalc(p);
    }
    var tplId = e.target.getAttribute("data-tpl-id");
    if (tplId) {
      var tp = state.projects.find(function(x) { return x.id === tplId; });
      if (tp) {
        tp.isTemplate = !tp.isTemplate;
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderProjects();
        toast(tp.isTemplate ? "Закреплено в «★ Шаблоны»" : "Убрано из шаблонов");
      }
      return;
    }
    var cid = e.target.getAttribute("data-dup-id");
    if (cid) {
      var cp = state.projects.find(function(x) { return x.id === cid; });
      if (cp) {
        var d = clone(cp); d.id = uid(); d.name += " (копия)"; d.updatedAt = Date.now();
        state.projects.unshift(d);
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderProjects(); toast("Копия создана");
      }
    }
    var armId = e.target.getAttribute("data-del-arm-id");
    if (armId) {
      armedDeleteProjId = armId;
      renderProjects();
      var confirmBtn = document.querySelector('[data-del-confirm-id="' + armId + '"]');
      if (confirmBtn) confirmBtn.focus();
      return;
    }
    var cancelId = e.target.getAttribute("data-del-cancel-id");
    if (cancelId) {
      armedDeleteProjId = null;
      renderProjects();
      var reArmBtn = document.querySelector('[data-del-arm-id="' + cancelId + '"]');
      if (reArmBtn) reArmBtn.focus();
      return;
    }
    var did = e.target.getAttribute("data-del-confirm-id") || e.target.getAttribute("data-del-id");
    if (did) {
      armedDeleteProjId = null;
      if (!state.deleted) state.deleted = {};
      state.deleted[did] = Date.now();
      state.projects = state.projects.filter(function(x) { return x.id !== did; });
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      renderProjects(); toast("Проект удалён");
    }
  });
  document.addEventListener("click", function(e) {
    if (!armedDeleteProjId) return;
    if (!e.target || !e.target.closest || !e.target.closest(".oui-del-wrap")) {
      armedDeleteProjId = null;
      if (state.tab === "projects") renderProjects();
    }
  });
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && armedDeleteProjId) {
      var prevId = armedDeleteProjId;
      armedDeleteProjId = null;
      if (state.tab === "projects") {
        renderProjects();
        var rb = document.querySelector('[data-del-arm-id="' + prevId + '"]');
        if (rb) rb.focus();
      }
    }
  });
  document.getElementById("pExportBtn").addEventListener("click", function() {
    var backup = {
      prices: state.prices,
      pricesUpdatedAt: state.pricesUpdatedAt || 0,
      projects: state.projects,
      deleted: state.deleted || {}
    };
    var b = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(b);
    var a = document.createElement("a"); a.href = url; a.download = "mebel_backup_2026.json"; a.click();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
    toast("Бэкап выгружен");
  });
  document.getElementById("pImportInput").addEventListener("change", function(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function() {
      try {
        var d = JSON.parse(r.result);
        var nowTs = Date.now();
        if (Array.isArray(d.projects)) {
          if (!state.deleted) state.deleted = {};
          var byId = {};
          state.projects.forEach(function(p) { if (p && p.id) byId[p.id] = p; });
          d.projects.forEach(function(ip) {
            if (!ip || typeof ip !== "object") return;
            if (!ip.id) ip.id = uid();
            var origTs = Number(ip.updatedAt);
            var prevDelTs = Number(state.deleted[ip.id]) || 0;
            ip.updatedAt = (isFinite(origTs) && origTs > 1000 && origTs > prevDelTs) ? origTs : nowTs;
            delete state.deleted[ip.id];
            byId[ip.id] = ip;
          });
          state.projects = Object.keys(byId).map(function(id) { return byId[id]; })
            .sort(function(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        }
        if (d.prices && typeof d.prices === "object") {
          state.prices = normalizePrices(d.prices);
          state.pricesUpdatedAt = nowTs;
        }
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        updateLeadsTabBadge();
        refreshCalcLeadSelectors();
        refreshDeliveryAndWorkSelects();
        renderProjects(); toast("Импорт выполнен");
      } catch (err) { toast("Ошибка JSON"); }
      e.target.value = "";
    };
    r.readAsText(f);
  });

  // Синхронизация (Google Таблица)
  document.getElementById("syncSettingsDetails").addEventListener("toggle", function() {
    if (!this.open) this.setAttribute("data-user-closed", "1");
    else this.removeAttribute("data-user-closed");
  });
  document.getElementById("syncToggleTokenBtn").addEventListener("click", function() {
    var tEl = document.getElementById("syncTokenInput");
    if (tEl.type === "password") { tEl.type = "text"; this.textContent = "Скрыть"; }
    else { tEl.type = "password"; this.textContent = "Показать"; }
  });
  document.getElementById("syncSaveTestBtn").addEventListener("click", function() {
    var url = String(document.getElementById("syncUrlInput").value || "").trim();
    var token = String(document.getElementById("syncTokenInput").value || "").trim();
    var autoSync = !!document.getElementById("syncAutoCheck").checked;
    if (!url || !token) { toast("Заполните URL и секретный код"); return; }
    if (!isValidGasUrl(url)) {
      syncRuntime.error = "Неверный формат URL — нужен адрес вида https://script.google.com/macros/s/.../exec";
      updateSyncUI(); toast("Проверьте URL веб-приложения"); return;
    }
    syncCfg.url = url;
    syncCfg.token = token;
    syncCfg.autoSync = autoSync;
    syncCfg.pending = true;
    writeSyncCfg(syncCfg);
    document.getElementById("syncSettingsDetails").open = false;
    runCloudSync(true);
  });
  document.getElementById("syncAutoCheck").addEventListener("change", function() {
    syncCfg.autoSync = !!this.checked;
    writeSyncCfg(syncCfg);
  });
  document.getElementById("syncNowBtn").addEventListener("click", function() { runCloudSync(true); });
  document.getElementById("syncHeaderBtn").addEventListener("click", function() {
    setTab("projects");
    if (isSyncConfigured() && navigator.onLine !== false) runCloudSync(true);
  });
  document.getElementById("syncClearBtn").addEventListener("click", function() {
    if (!confirm("Отключить синхронизацию и стереть URL/код с этого устройства? Локальные проекты останутся.")) return;
    syncCfg = { url: "", token: "", autoSync: true, lastSyncAt: 0, pending: false };
    syncRuntime.error = "";
    writeSyncCfg(syncCfg);
    fillSyncForm();
    toast("Синхронизация отключена на этом устройстве");
  });


  // 4. Сравнение 2–3 КП (в разделе «Проекты»)
  var compareSelectedIds = [];
  function updateCompareButtonUI() {
    var btn = document.getElementById("pCompareBtn");
    var bkpBtn = document.getElementById("pBundleKpBtn");
    var clr = document.getElementById("pCompareClearBtn");
    var cnt = compareSelectedIds.length;
    if (btn) {
      btn.textContent = "Сравнить КП (" + cnt + ")";
      btn.disabled = (cnt < 2 || cnt > 3);
      btn.title = cnt > 3 ? "Сравнение доступно для 2–3 проектов; для большего числа нажмите «Собрать комплектное КП»" : "Отметьте 2–3 проекта для сравнения";
    }
    if (bkpBtn) {
      bkpBtn.textContent = "Собрать комплектное КП (" + cnt + ")";
      bkpBtn.disabled = cnt < 2;
    }
    if (clr) clr.style.display = cnt > 0 ? "inline-flex" : "none";
  }

  function describeProjectForCompare(p) {
    if (p.kind === "cabinet") {
      var cb = normalizeCabinet(clone(p));
      var rcb = calcCabinet(cb);
      var gc = rcb.geo;
      return {
        name: cb.name || "Тумба",
        typeDims: "Тумба (" + getCabinetMountLabel(cb) + ") " + gc.W + "×" + gc.H + "×" + gc.D + " мм",
        facades: getWardrobeMatRu(cb.facadeMat),
        counter: cb.counterType === "none" ? "—" : (CABINET_COUNTER_LABELS[cb.counterType] || cb.counterType),
        hardware: (gc.totalDrawers ? (cb.drawerBrand + " " + gc.totalDrawers + " ящ.") : "стандарт") + (cb.backlight ? " + LED" : ""),
        mount: rcb.mountNote,
        delivery: rcb.deliverySum > 0 ? fmt(rcb.deliverySum) : "без доставки",
        total: rcb.rounded
      };
    }
    if (p.kind === "installation") {
      var instC = normalizeInstallation(clone(p)), rIC = calcInstallation(instC), gIC = rIC.geo;
      return { name: instC.name || "Шкаф над инсталляцией", typeDims: "Инсталляция (" + INST_BUILD_LABELS[instC.buildKind] + ") " + gIC.W + "×" + gIC.totalCabH + "×" + gIC.D + " мм", facades: getWardrobeMatRu(instC.facadeMat), counter: "—", hardware: gIC.doors + " ств. (" + INST_OPENING_LABELS[gIC.opening] + ")" + (gIC.openNicheLed ? " + LED" : ""), mount: rIC.mountNote, delivery: rIC.deliverySum > 0 ? fmt(rIC.deliverySum) : "без доставки", total: rIC.rounded };
    }
    if (p.kind === "hallway") {
      var hwC = normalizeHallway(clone(p)), rHC = calcHallway(hwC), gHC = rHC.geo;
      return { name: hwC.name || "Прихожая", typeDims: "Прихожая " + gHC.W + "×" + gHC.effH + "×" + gHC.D + " мм", facades: getWardrobeMatRu(hwC.sameColor ? hwC.bodyMat : hwC.facadeMat), counter: "—", hardware: gHC.zones.map(function(z) { return z.label; }).join(" + "), mount: rHC.mountNote, delivery: rHC.deliverySum > 0 ? fmt(rHC.deliverySum) : "без доставки", total: rHC.rounded };
    }
    if (p.kind === "dressing") {
      var drC = normalizeDressing(clone(p)), rDC = calcDressing(drC), gDC = rDC.geo;
      return { name: drC.name || "Гардеробная", typeDims: "Гардеробная (" + DR_LAYOUT_LABELS[drC.layout] + ") " + (gDC.totalLinearMm / 1000).toFixed(1) + " м", facades: gDC.hasFacade ? (DR_FACADE_MODE_LABELS[drC.facadeMode] + " · " + getWardrobeMatRu(drC.facadeMat)) : "Без фасадов", counter: "—", hardware: drC.rods + " шт., " + drC.shelves + " пол., " + gDC.totalDrawers + " ящ.", mount: rDC.mountNote, delivery: rDC.deliverySum > 0 ? fmt(rDC.deliverySum) : "без доставки", total: rDC.rounded };
    }
    if (p.kind === "workzone") {
      var wzC = normalizeWorkzone(clone(p)), rZC = calcWorkzone(wzC), gZC = rZC.geo;
      return { name: wzC.name || "Рабочая зона", typeDims: "Раб. зона (" + WZ_TYPE_LABELS[wzC.zoneType] + ") " + gZC.W + "×" + gZC.effH + " мм", facades: getWardrobeMatRu(wzC.facadeMat), counter: WZ_COUNTER_LABELS[wzC.counterType] || wzC.counterType, hardware: WZ_PED_LABELS[wzC.pedestalMode], mount: rZC.mountNote, delivery: rZC.deliverySum > 0 ? fmt(rZC.deliverySum) : "без доставки", total: rZC.rounded };
    }
    if (p.kind === "wardrobe") {
      var w = normalizeWardrobe(clone(p));
      var r = calcWardrobe(w);
      var wFacNames = {
        uvadrev_plain: "Увадрев однот.", uvadrev_wood: "Увадрев дерево",
        egger_plain: "Эггер однот.", egger_wood: "Эггер дерево",
        film_plain: "Плёнка б/ф", film_milled: "Плёнка фр.",
        enamel_plain: "Эмаль б/ф", enamel_milled: "Эмаль фр.",
        glass_plain: "Стекло в проф.", glass_rib: "Рифл. стекло",
        mirror_sliding: "Купе зеркало", evogloss_manual: "Evogloss (вруч.)", evosoft_manual: "Evosoft (вруч.)"
      };
      return {
        name: w.name || "Шкаф",
        typeDims: (w.doorKind === "sliding" ? "Шкаф-купе " : "Шкаф расп. ") + r.geo.W + "×" + r.effH + "×" + r.geo.D + " мм",
        facades: wFacNames[w.facadeMat] || w.facadeMat,
        counter: "—",
        hardware: (r.geo.dFirmaxTotal ? ("Firmax " + r.geo.dFirmaxTotal + " ящ.") : "") + (r.geo.dBallTotal ? (" шарик. " + r.geo.dBallTotal + " ящ.") : "") || "стандарт",
        mount: r.mountNote,
        delivery: r.deliverySum > 0 ? fmt(r.deliverySum) : "без доставки",
        total: r.rounded
      };
    }
    var k = normalizeKitchen(clone(p));
    var rk = calcKitchen(k, null);
    var lay = rk.lay;
    var dims = lay.isU ? ("П-обр. " + lay.wA + "×" + lay.wB + "×" + lay.wC) : (lay.isL ? ("Г-обр. " + lay.wA + "×" + lay.wB) : ("Прямая " + lay.wA));
    if (lay.island && lay.island.enabled) dims += " + остров " + lay.island.length + "×" + lay.island.topDepth;
    dims += ", h=" + lay.hi.effH;
    var facTxt = k.splitMaterials ? ("Комбо: " + formatZoneMatSummary(k)) : (FACADE_NAMES[k.facade] || k.facade);
    var ctTxt = (COUNTERTOP_META[k.counterType] && COUNTERTOP_META[k.counterType].short) || k.counterType;
    var hwTxt = (k.hardwareBrand === "blum" ? "Blum" : "Firmax") + (k.gola ? " + Gola низ" : "") + (k.golaUpper ? " + Gola верх" : "");
    return {
      name: k.name || "Кухня",
      typeDims: dims,
      facades: facTxt,
      counter: ctTxt,
      hardware: hwTxt,
      mount: rk.mountNote,
      delivery: rk.deliverySum > 0 ? fmt(rk.deliverySum) : "без доставки",
      total: rk.rounded
    };
  }

  var lastCompareWaText = "";
  function openKpCompareModal(idsOverride) {
    var srcIds = Array.isArray(idsOverride) ? idsOverride : compareSelectedIds;
    var items = srcIds.map(function(id) {
      return state.projects.find(function(p) { return p.id === id; });
    }).filter(Boolean).map(describeProjectForCompare);
    if (items.length < 2) { toast("Выберите 2–3 проекта для сравнения"); return; }

    var minSum = Math.min.apply(null, items.map(function(x) { return x.total; }));
    var rows = [
      { lbl: "Тип и габариты", key: "typeDims" },
      { lbl: "Фасады", key: "facades" },
      { lbl: "Столешница", key: "counter" },
      { lbl: "Фурнитура", key: "hardware" },
      { lbl: "Монтаж", key: "mount" },
      { lbl: "Доставка", key: "delivery" }
    ];
    var html = '<table class="kp-compare-table"><thead><tr><th>Параметр</th>' +
      items.map(function(it, idx) {
        return '<th>Вариант ' + (idx + 1) + ': ' + esc(it.name) + '</th>';
      }).join("") + '</tr></thead><tbody>';
    rows.forEach(function(rw) {
      html += '<tr><th>' + rw.lbl + '</th>' + items.map(function(it) { return '<td>' + esc(it[rw.key]) + '</td>'; }).join("") + '</tr>';
    });
    html += '<tr style="background:var(--accent-soft);font-weight:800;"><th>Итого</th>' +
      items.map(function(it) {
        var diff = it.total - minSum;
        var badge = (diff === 0)
          ? ' <span class="kp-best-pill">мин. цена</span>'
          : ('<div style="font-size:11.5px;color:var(--warn);font-weight:700;">+' + fmt(diff) + '</div>');
        return '<td style="font-size:15px;">' + fmt(it.total) + badge + '</td>';
      }).join("") + '</tr></tbody></table>';

    document.getElementById("kpCompareBody").innerHTML = html;

    var waLines = ["СРАВНЕНИЕ ВАРИАНТОВ КП:"];
    items.forEach(function(it, idx) {
      var diff = it.total - minSum;
      waLines.push("");
      waLines.push("Вариант " + (idx + 1) + ": " + it.name);
      waLines.push("• " + it.typeDims);
      waLines.push("• Фасады: " + it.facades);
      if (it.counter !== "—") waLines.push("• Столешница: " + it.counter);
      waLines.push("• Фурнитура: " + it.hardware);
      waLines.push("• " + it.mount + (it.delivery !== "без доставки" ? (" | Доставка: " + it.delivery) : ""));
      waLines.push("• Итого: " + fmt(it.total) + (diff > 0 ? (" (+" + fmt(diff) + " к минимальному)") : " (самый выгодный)"));
    });
    lastCompareWaText = waLines.join("\n");
    document.getElementById("kpCompareOverlay").classList.add("open");
  }

  document.getElementById("pCompareBtn").addEventListener("click", openKpCompareModal);
  document.getElementById("pBundleKpBtn").addEventListener("click", function() { openBundleKpModal(compareSelectedIds); });
  document.getElementById("pCompareClearBtn").addEventListener("click", function() {
    compareSelectedIds = [];
    renderProjects();
  });
  document.getElementById("kpCompareCloseBtn").addEventListener("click", function() {
    document.getElementById("kpCompareOverlay").classList.remove("open");
  });
  document.getElementById("kpCompareOverlay").addEventListener("click", function(e) {
    if (e.target === this) this.classList.remove("open");
  });
  document.getElementById("kpCompareCopyBtn").addEventListener("click", function() {
    if (lastCompareWaText) copyText(lastCompareWaText, "Сравнение КП скопировано для WA/TG");
  });
