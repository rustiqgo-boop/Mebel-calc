/* =====================================================================
   MebelApp — js/client-card.js (v39 modular: Карточка клиента)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var ccSelectedIds = [];
  var ccLastLeadId = "";

  function ensureCurrentLeadSaved() {
    var obj = (typeof readLeadFormToObj === "function") ? readLeadFormToObj() : clone(state.curLead || defaultLead());
    if (!obj.clientName) {
      toast("Сначала укажите имя клиента");
      var nEl = document.getElementById("lClientName");
      if (nEl) nEl.focus();
      return null;
    }
    var nowTs = Date.now();
    if (!obj.id) { obj.id = "lead_" + uid(); obj.createdAt = nowTs; }
    obj.kind = "lead";
    obj.updatedAt = nowTs;
    if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
    var idx = state.projects.findIndex(function(p) { return p && p.id === obj.id; });
    if (idx >= 0) state.projects[idx] = clone(obj);
    else state.projects.unshift(clone(obj));
    state.curLead = clone(obj);
    var tEl = document.getElementById("lFormTitle");
    if (tEl) tEl.textContent = "Редактирование заявки (чек-лист)";
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    updateLeadsTabBadge();
    refreshCalcLeadSelectors();
    return obj;
  }

  function getLeadProjects(leadId) {
    if (!leadId) return [];
    return state.projects.filter(function(p) {
      return p && p.kind !== "lead" && p.leadId === leadId;
    });
  }

  function summarizeProjectShort(p) {
    if (p.kind === "cabinet") {
      var cb = normalizeCabinet(clone(p));
      return cb.width + "×" + cb.height + "×" + cb.depth + " мм · " + getWardrobeMatRu(cb.bodyMat) + " / " + getWardrobeMatRu(cb.facadeMat);
    }
    if (p.kind === "installation") {
      var inst = normalizeInstallation(clone(p)); var gi = installationGeo(inst);
      return inst.width + " мм (корп. " + gi.cabW + "×" + gi.totalCabH + "×" + gi.D + ") · " + getWardrobeMatRu(inst.bodyMat) + " / " + getWardrobeMatRu(inst.facadeMat);
    }
    if (p.kind === "workzone") {
      var wz = normalizeWorkzone(clone(p)); var gz = workzoneGeo(wz);
      return gz.W + "×" + gz.effH + " мм (" + WZ_TYPE_LABELS[wz.zoneType] + (wz.sideCabEnabled ? " Г-обр." : "") + ", стол " + gz.deskW + ", " + gz.topThick + " мм) · " + getWzDecor(wz.colorFacade).name + " / " + getWzDecor(wz.colorCounter).name;
    }
    if (p.kind === "wardrobe") {
      var w = normalizeWardrobe(clone(p));
      return w.width + "×" + w.height + "×" + w.depth + " мм · " + getWardrobeMatRu(w.bodyMat) + " / " + getWardrobeMatRu(w.facadeMat);
    }
    var k = normalizeKitchen(clone(p));
    var dims = k.layout === "U" ? ("П-обр. " + k.wallA + "×" + k.wallB + "×" + k.wallC) : (k.layout === "L" ? ("Г-обр. " + k.wallA + "×" + k.wallB) : ("Прямая " + k.wallA));
    var fac = k.splitMaterials ? "Комбо" : (FACADE_NAMES[k.facade] || k.facade);
    return dims + " · " + fac + " · " + (k.hardwareBrand === "blum" ? "Blum" : "Firmax");
  }

  function openProjectFromCard(projId) {
    var p = state.projects.find(function(x) { return x && x.id === projId && x.kind !== "lead"; });
    if (!p) return;
    if (p.kind === "kitchen") {
      state.curK = normalizeKitchen(clone(p));
      resetHistoryStack("kitchen", state.curK);
      setMode("kitchen");
    } else if (p.kind === "cabinet") {
      state.curC = normalizeCabinet(clone(p));
      resetHistoryStack("cabinet", state.curC);
      setMode("cabinet");
    } else if (p.kind === "installation") {
      state.curI = normalizeInstallation(clone(p));
      resetHistoryStack("installation", state.curI);
      setMode("installation");
    } else if (p.kind === "workzone") {
      state.curZ = normalizeWorkzone(clone(p));
      resetHistoryStack("workzone", state.curZ);
      setMode("workzone");
    } else {
      state.curW = normalizeWardrobe(clone(p));
      resetHistoryStack("wardrobe", state.curW);
      setMode("wardrobe");
    }
    hideCloudUpdateBanner();
    setTab("calc");
  }

  function renderClientCard() {
    var listEl = document.getElementById("ccItemsList");
    var selEl = document.getElementById("ccAttachSelect");
    var cntEl = document.getElementById("ccItemsCount");
    var sumEl = document.getElementById("ccSelectedSum");
    var kpBtn = document.getElementById("ccBundleKpBtn");
    var cmpBtn = document.getElementById("ccCompareBtn");
    var togBtn = document.getElementById("ccToggleAllBtn");
    if (!listEl || !selEl) return;

    var leadId = (state.curLead && state.curLead.id) || "";
    if (leadId !== ccLastLeadId) {
      ccLastLeadId = leadId;
      ccSelectedIds = [];
    }
    var items = getLeadProjects(leadId);
    ccSelectedIds = ccSelectedIds.filter(function(id) {
      return items.some(function(p) { return p.id === id; });
    });

    if (cntEl) cntEl.textContent = String(items.length);

    var freeProjs = state.projects.filter(function(p) {
      return p && p.kind !== "lead" && p.leadId !== leadId;
    }).sort(function(a, b) {
      var aFree = a.leadId ? 1 : 0;
      var bFree = b.leadId ? 1 : 0;
      if (aFree !== bFree) return aFree - bFree;
      return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    });
    selEl.innerHTML = '<option value="">— Привязать готовый проект (' + freeProjs.length + ') —</option>' +
      freeProjs.map(function(p) {
        var kLbl = p.kind === "kitchen" ? "Кухня" : (p.kind === "cabinet" ? "Тумба" : (p.kind === "installation" ? "Инст." : (p.kind === "workzone" ? "Раб. зона" : "Шкаф")));
        var mark = p.leadId ? " [перепривязать]" : "";
        return '<option value="' + esc(p.id) + '">' + esc(p.name) + ' [' + kLbl + ' · ' + fmt(calcProjectSum(p)) + ']' + mark + '</option>';
      }).join("");

    var selSum = items.reduce(function(s, p) {
      return ccSelectedIds.indexOf(p.id) >= 0 ? s + calcProjectSum(p) : s;
    }, 0);
    if (sumEl) sumEl.textContent = ccSelectedIds.length ? ("Выбрано: " + fmt(selSum)) : "Выбрано: 0 ₽";
    if (kpBtn) {
      kpBtn.textContent = "Единое КП (" + ccSelectedIds.length + ")";
      kpBtn.disabled = ccSelectedIds.length < 2;
    }
    if (cmpBtn) {
      cmpBtn.disabled = (ccSelectedIds.length < 2 || ccSelectedIds.length > 3);
    }
    if (togBtn) {
      togBtn.style.display = items.length ? "inline-flex" : "none";
      togBtn.textContent = (items.length && ccSelectedIds.length === items.length) ? "Снять выбор" : "Выбрать все";
    }

    if (!items.length) {
      listEl.innerHTML = '<div class="mod-meta">У клиента пока нет привязанных изделий. Нажмите «+ Кухня», «+ Шкаф», «+ Тумба», «+ Инст.», «+ Зона» или привяжите готовый проект выше.</div>';
      return;
    }

    listEl.innerHTML = items.map(function(p) {
      var chk = ccSelectedIds.indexOf(p.id) >= 0;
      var kLbl = p.kind === "kitchen" ? "Кухня" : (p.kind === "cabinet" ? "Тумба" : (p.kind === "installation" ? "Инст." : (p.kind === "workzone" ? "Раб. зона" : "Шкаф")));
      var pillCls = p.kind === "kitchen" ? "blue" : (p.kind === "cabinet" ? "indigo" : (p.kind === "installation" ? "teal" : (p.kind === "workzone" ? "amber" : "ok")));
      return '<div class="lead-card' + (chk ? ' active-edit' : '') + '">' +
        '<div class="lead-card-head">' +
          '<label class="proj-cmp-chk"><input type="checkbox" data-cc-chk="' + esc(p.id) + '"' + (chk ? ' checked' : '') + '><span><strong>' + esc(p.name) + '</strong></span></label>' +
          '<span class="pill ' + pillCls + '">' + kLbl + ' · ' + fmt(calcProjectSum(p)) + '</span>' +
        '</div>' +
        '<div class="mod-meta">' + esc(summarizeProjectShort(p)) + '</div>' +
        '<div class="lead-card-actions">' +
          '<button class="btn btn-sm btn-primary" type="button" data-cc-open="' + esc(p.id) + '">Открыть</button>' +
          '<button class="btn btn-sm" type="button" data-cc-dup="' + esc(p.id) + '">+ Вариант</button>' +
          '<button class="btn btn-sm btn-danger" type="button" data-cc-detach="' + esc(p.id) + '">Отвязать</button>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  function createItemForLead(kind) {
    var l = ensureCurrentLeadSaved();
    if (!l) return;
    var cName = l.clientName || "клиент";
    var proj;
    if (kind === "cabinet") {
      proj = defaultCabinet();
      proj.id = uid();
      proj.name = "Тумба — " + cName;
    } else if (kind === "installation") {
      proj = defaultInstallation();
      proj.id = uid();
      proj.name = "Инсталляция — " + cName;
    } else if (kind === "workzone") {
      proj = defaultWorkzone();
      proj.id = uid();
      proj.name = "Рабочая зона — " + cName;
    } else if (kind === "wardrobe") {
      proj = clone(presets()[3]);
      proj.id = uid();
      proj.kind = "wardrobe";
      proj.name = "Шкаф — " + cName;
    } else {
      proj = normalizeKitchen({
        id: uid(), kind: "kitchen", name: "Кухня — " + cName, layout: "L",
        wallA: 3000, wallB: 1800, wallC: 2000, ceiling: 2600, stretch: false,
        backlight: false, wallPanel: false, gola: false, golaUpper: false,
        aventosQty: 0, aventosType: "analog", falsh: false, falshHeight: 100,
        sideLowQty: 0, sideUpQty: 0, sideTallQty: 0, drawers: 3, facade: "egger",
        splitMaterials: false, zoneMats: defaultZoneMats("egger"),
        counterType: "skif38", hardwareBrand: "firmax",
        glassType: "plain", glassUpperAll: false, glassUpperLed: "none",
        glassAntAll: false, glassAntLed: "none", glassPenalOvenTop: false, glassPenalOvenLed: "none",
        deliveryCity: l.deliveryCity || "", deliveryCustom: 0, backlightOverHood: false,
        customExtras: [], mountMode: "separate_10", mountFix: 15000,
        wallBSide: "right", cornerOwner: "B", cornerSize: 1000, upperCornerSize: 0,
        cornerOwnerC: "C", cornerSizeC: 1000, upperCornerSizeC: 0,
        colors3d: defaultColors3D(), island: defaultIsland(), appliances: defaultAppliances(),
        upperGaps: [], lowerDryers: [], modsA: [], modsB: [], modsC: [],
        uppersA: [], uppersB: [], uppersC: [], autoWarnings: []
      });
      autoBuildKitchen(proj);
    }
    proj.leadId = l.id;
    proj.deliveryCity = l.deliveryCity || proj.deliveryCity || "";
    proj.updatedAt = Date.now();
    state.projects.unshift(proj);
    ccLastLeadId = l.id;
    if (ccSelectedIds.indexOf(proj.id) < 0) ccSelectedIds.push(proj.id);
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    openProjectFromCard(proj.id);
    toast("Создано и привязано: " + proj.name);
  }

  function initClientCardEvents() {
    var box = document.getElementById("clientCardBox");
    if (!box) return;

    document.getElementById("ccAddKitchenBtn").addEventListener("click", function() { createItemForLead("kitchen"); });
    document.getElementById("ccAddWardrobeBtn").addEventListener("click", function() { createItemForLead("wardrobe"); });
    document.getElementById("ccAddCabinetBtn").addEventListener("click", function() { createItemForLead("cabinet"); });
    var ccInstBtn = document.getElementById("ccAddInstBtn"); if (ccInstBtn) ccInstBtn.addEventListener("click", function() { createItemForLead("installation"); });
    var ccWzBtn = document.getElementById("ccAddWorkzoneBtn"); if (ccWzBtn) ccWzBtn.addEventListener("click", function() { createItemForLead("workzone"); });
    document.getElementById("ccBundleKpBtn").addEventListener("click", function() { openBundleKpModal(ccSelectedIds); });
    document.getElementById("ccCompareBtn").addEventListener("click", function() { openKpCompareModal(ccSelectedIds); });

    document.getElementById("ccToggleAllBtn").addEventListener("click", function() {
      var leadId = (state.curLead && state.curLead.id) || "";
      var items = getLeadProjects(leadId);
      if (ccSelectedIds.length === items.length) ccSelectedIds = [];
      else ccSelectedIds = items.map(function(p) { return p.id; });
      renderClientCard();
    });

    document.getElementById("ccAttachBtn").addEventListener("click", function() {
      var l = ensureCurrentLeadSaved();
      var pid = document.getElementById("ccAttachSelect").value;
      if (!l || !pid) return;
      var p = state.projects.find(function(x) { return x && x.id === pid && x.kind !== "lead"; });
      if (!p) return;
      p.leadId = l.id;
      p.updatedAt = Date.now();
      ccLastLeadId = l.id;
      if (ccSelectedIds.indexOf(p.id) < 0) ccSelectedIds.push(p.id);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      renderClientCard();
      renderLeadsList();
      toast("Проект привязан к клиенту");
    });

    document.getElementById("ccItemsList").addEventListener("click", function(e) {
      var chkId = e.target.getAttribute("data-cc-chk");
      if (chkId) {
        var i = ccSelectedIds.indexOf(chkId);
        if (e.target.checked && i < 0) ccSelectedIds.push(chkId);
        else if (!e.target.checked && i >= 0) ccSelectedIds.splice(i, 1);
        renderClientCard();
        return;
      }
      var openId = e.target.getAttribute("data-cc-open");
      if (openId) { openProjectFromCard(openId); return; }

      var dupId = e.target.getAttribute("data-cc-dup");
      if (dupId) {
        var src = state.projects.find(function(x) { return x && x.id === dupId; });
        if (!src) return;
        var baseName = String(src.name || "Изделие").replace(/\s*\(вар\.\s*\d+\)\s*$/i, "").trim();
        var num = 2;
        while (state.projects.some(function(p) { return p.name === (baseName + " (вар. " + num + ")"); })) num++;
        var cp = clone(src);
        cp.id = uid();
        cp.name = baseName + " (вар. " + num + ")";
        cp.updatedAt = Date.now();
        state.projects.unshift(cp);
        if (ccSelectedIds.indexOf(cp.id) < 0) ccSelectedIds.push(cp.id);
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderClientCard();
        renderLeadsList();
        toast("Создан вариант: " + cp.name);
        return;
      }

      var detId = e.target.getAttribute("data-cc-detach");
      if (detId) {
        var dp = state.projects.find(function(x) { return x && x.id === detId; });
        if (!dp) return;
        delete dp.leadId;
        dp.updatedAt = Date.now();
        ccSelectedIds = ccSelectedIds.filter(function(id) { return id !== detId; });
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderClientCard();
        renderLeadsList();
        toast("Изделие отвязано от клиента");
      }
    });
  }
