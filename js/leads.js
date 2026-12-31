/* =====================================================================
   MebelApp — js/leads.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     ВКЛАДКА «ЗАЯВКИ» И ЧЕК-ЛИСТ ОПРОСА КЛИЕНТА (v18)
     ===================================================================== */
  var LEAD_STATUS_META = {
    new:     { label: "Новая",              cls: "st-new" },
    in_work: { label: "В работе / Просчёт", cls: "st-in_work" },
    quoted:  { label: "КП отправлено",      cls: "st-quoted" },
    measure: { label: "Замер назначен",     cls: "st-measure" },
    done:    { label: "Договор / Выполнено",cls: "st-done" },
    lost:    { label: "Отказ",              cls: "st-lost" }
  };
  var LEAD_SOURCE_LABELS = {
    avito: "Авито", wa_tg: "WhatsApp / TG", insta_vk: "Instagram / ВК",
    site: "Сайт", ref: "Рекомендация", other: "Другое"
  };
  var LEAD_FURNITURE_LABELS = {
    kitchen: "Кухня", wardrobe: "Шкаф", hallway: "Прихожая",
    dressing: "Гардеробная", kids: "Детская / Рабочая зона", installation: "Шкаф над инсталляцией", workzone: "Рабочая зона (у окна / у стены)", other: "Другая мебель"
  };
  var armedDeleteLeadId = null;

  function defaultLead() {
    return {
      id: "",
      kind: "lead",
      name: "",
      clientName: "",
      phone: "",
      deliveryCity: "",
      address: "",
      status: "new",
      source: "avito",
      budget: "",
      deadline: "",
      floorLift: "",
      measureDate: "",
      furnitureType: "kitchen",
      styleColor: "",
      hasDesign: false,
      designUrl: "",
      notes: "",
      estimatedSum: 0,
      linkedProjectId: "",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      kCheck: {
        layout: "L", wallA: 3000, wallB: 2000, wallC: 2000, hasIsland: false, ceiling: 2600, stretch: false,
        wallBSide: "right", cornerOwner: "B", cornerSize: 1000, cornerOwnerC: "C", cornerSizeC: 1000, upperMode: "both",
        fridge: "freestanding", fridgeW: 600, fridgeH: 2000, fridgeUpper: true,
        ovenPlace: "under_cooktop", cooktopW: 600, dw: 600, bottle: "none", sinkPos: "corner",
        penalLower: "1drawer", penalStorage: false, penalStorageGlass: "solid", penalGlassSide: false,
        hasBoiler: false, hasBox: false,
        facade: "egger", counterType: "skif38", hardwareBrand: "firmax",
        backlight: false, wallPanel: false, gola: false, golaUpper: false, falsh: false,
        glassType: "plain", glassUpperAll: false
      },
      wCheck: {
        width: 2000, height: 2500, depth: 600, doorKind: "hinged", build: "case",
        stretch: false, antresol: true, antresolHeight: 450, sameColor: true, hdf: true,
        bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain",
        sections: 3, doors: 4, rods: 2, shelves: 6, drawersBall: 0, drawersFirmax: 3
      }
    };
  }

  function normalizeLead(l) {
    var def = defaultLead();
    if (!l || typeof l !== "object") return def;
    l.kind = "lead";
    if (!LEAD_STATUS_META[l.status]) l.status = "new";
    if (!LEAD_SOURCE_LABELS[l.source]) l.source = "other";
    if (!LEAD_FURNITURE_LABELS[l.furnitureType]) l.furnitureType = "kitchen";
    l.hasDesign = !!l.hasDesign;
    l.designUrl = String(l.designUrl || "").trim();
    if (!l.kCheck || typeof l.kCheck !== "object") l.kCheck = clone(def.kCheck);
    else Object.keys(def.kCheck).forEach(function(key) { if (l.kCheck[key] === undefined) l.kCheck[key] = def.kCheck[key]; });
    if (!l.wCheck || typeof l.wCheck !== "object") l.wCheck = clone(def.wCheck);
    else Object.keys(def.wCheck).forEach(function(key) { if (l.wCheck[key] === undefined) l.wCheck[key] = def.wCheck[key]; });
    return l;
  }

  function getLeads() {
    return state.projects.filter(function(p) { return p && p.kind === "lead"; })
      .sort(function(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
  }

  function getLeadById(id) {
    if (!id) return null;
    return state.projects.find(function(p) { return p && p.kind === "lead" && p.id === id; }) || null;
  }

  function computeLeadProgress(l) {
    normalizeLead(l);
    var total = 0, filled = 0;
    function chk(val) { total++; if (val) filled++; }
    chk(String(l.clientName || "").trim().length > 0);
    chk(String(l.phone || "").trim().length >= 5);
    chk(String(l.address || "").trim().length > 0 || String(l.deliveryCity || "").trim().length > 0);
    chk(String(l.styleColor || "").trim().length > 0);
    chk(String(l.budget || "").trim().length > 0 || String(l.deadline || "").trim().length > 0);
    if (l.furnitureType === "kitchen") {
      var kc = l.kCheck;
      chk((Number(kc.wallA) || 0) >= 600);
      chk(kc.layout === "straight" || (Number(kc.wallB) || 0) >= 600);
      chk((Number(kc.ceiling) || 0) >= 2000);
      chk(!!kc.facade);
      chk(!!kc.counterType);
    } else {
      var wc = l.wCheck;
      chk((Number(wc.width) || 0) >= 400);
      chk((Number(wc.height) || 0) >= 1000);
      chk((Number(wc.depth) || 0) >= 300);
      chk(!!wc.bodyMat && !!wc.facadeMat);
    }
    return { filled: filled, total: total, pct: total ? Math.round((filled / total) * 100) : 0 };
  }

  function buildLeadDisplayName(l) {
    var fLbl = LEAD_FURNITURE_LABELS[l.furnitureType] || "Мебель";
    var cl = String(l.clientName || "").trim() || "Без имени";
    var dim = "";
    if (l.furnitureType === "kitchen" && l.kCheck) {
      dim = l.kCheck.layout === "U"
        ? ((l.kCheck.wallA || "?") + "×" + (l.kCheck.wallB || "?") + "×" + (l.kCheck.wallC || "?"))
        : (l.kCheck.layout === "L"
          ? ((l.kCheck.wallA || "?") + "×" + (l.kCheck.wallB || "?"))
          : String(l.kCheck.wallA || "?"));
    } else if (l.wCheck) {
      dim = (l.wCheck.width || "?") + "×" + (l.wCheck.height || "?");
    }
    return fLbl + " — " + cl + (dim ? (" (" + dim + ")") : "");
  }

  function summarizeLeadSpecs(l) {
    normalizeLead(l);
    var parts = [];
    if (l.furnitureType === "kitchen") {
      var kc = l.kCheck;
      var kShapeTxt = kc.layout === "U" ? ("П-обр. " + kc.wallA + "×" + kc.wallB + "×" + (kc.wallC || 2000)) : (kc.layout === "L" ? ("Г-обр. " + kc.wallA + "×" + kc.wallB) : ("Прямая " + kc.wallA));
      parts.push(kShapeTxt + (kc.hasIsland ? " + остров" : "") + ", h=" + kc.ceiling + (kc.stretch ? " (−100)" : ""));
      parts.push("Фасады: " + (FACADE_NAMES[kc.facade] || kc.facade));
      parts.push("Столешница: " + ((COUNTERTOP_META[kc.counterType] && COUNTERTOP_META[kc.counterType].short) || kc.counterType));
      var tech = [];
      if (kc.fridge === "builtin") tech.push("ХЛ встр.");
      else if (kc.fridge === "freestanding") tech.push("ХЛ отд. " + kc.fridgeW + "×" + kc.fridgeH + (kc.fridgeUpper === false ? " (без шкафа)" : ""));
      if (kc.ovenPlace === "penal") tech.push("Пенал ДХ+СВ" + (kc.penalLower === "2drawers" ? " (2 ящ.)" : (kc.penalLower === "door" ? " (дверь)" : " (1 ящ.)")));
      else if (kc.ovenPlace === "under_cooktop") tech.push("ДХ под варкой");
      else if (kc.ovenPlace === "cooktop_only") tech.push("Варка " + kc.cooktopW);
      if (Number(kc.dw) > 0) tech.push("ПММ " + kc.dw);
      if (kc.bottle && kc.bottle !== "none") tech.push("Бут. " + kc.bottle);
      if (kc.penalStorage) tech.push(kc.penalStorageGlass === "glass" ? "Пенал-витрина 600" : "Глухой пенал");
      if (kc.penalGlassSide) tech.push("Бок. стекл. пенал");
      if (tech.length) parts.push("Техника: " + tech.join(", "));
      var opts = [];
      if (kc.gola) opts.push("Gola низ");
      if (kc.golaUpper) opts.push("Gola верх");
      if (kc.backlight) opts.push("Подсветка");
      if (kc.wallPanel) opts.push("Фартук");
      if (kc.falsh) opts.push("Фальш-планка");
      if (kc.glassUpperAll) opts.push("Верх стекло (" + (kc.glassType === "rib" ? "рифл." : "об.") + ")");
      if (kc.hardwareBrand === "blum") opts.push("Blum");
      if (opts.length) parts.push("Опции: " + opts.join(", "));
      if (kc.hasBoiler || kc.hasBox) {
        var flags = [];
        if (kc.hasBoiler) flags.push("газ/котёл/трубы");
        if (kc.hasBox) flags.push("короба/выступы");
        parts.push("⚠ " + flags.join(", "));
      }
    } else {
      var wc = l.wCheck;
      parts.push((wc.doorKind === "sliding" ? "Купе" : "Распашной") + " (" + (wc.build === "builtin" ? "встроенный" : "корпусный") + ") " + wc.width + "×" + wc.height + "×" + wc.depth + " мм" + (wc.stretch ? " (−100)" : ""));
      if (wc.antresol) parts.push("Антресоль " + wc.antresolHeight + " мм");
      parts.push("Наполнение: " + wc.sections + " секц., " + wc.doors + " дв., " + wc.rods + " шт., " + wc.shelves + " пол., " + ((Number(wc.drawersBall) || 0) + (Number(wc.drawersFirmax) || 0)) + " ящ.");
    }
    if (l.styleColor) parts.push("Стиль/цвет: " + l.styleColor);
    return parts.join(" · ");
  }

  function updateLeadsTabBadge() {
    var b = document.getElementById("leadsTabBadge");
    if (!b) return;
    var activeCnt = getLeads().filter(function(l) { return l.status === "new" || l.status === "in_work"; }).length;
    b.textContent = String(activeCnt);
    b.classList.toggle("empty", activeCnt === 0);
    if (typeof MebelFieldMaster !== "undefined" && MebelFieldMaster) MebelFieldMaster.syncBottomNav();
  }

  function updateLeadFormVisibility() {
    var ft = document.getElementById("lFurnitureType").value;
    var isK = (ft === "kitchen");
    document.getElementById("lChecklistKitchen").style.display = isK ? "block" : "none";
    document.getElementById("lChecklistWardrobe").style.display = isK ? "none" : "block";
    if (!isK) {
      document.getElementById("lChecklistWardrobeTitle").textContent = "3. Чек-лист опроса — " + (LEAD_FURNITURE_LABELS[ft] || "Мебель");
    }
    var lLay = document.getElementById("lkLayout").value;
    var isL = (lLay === "L" || lLay === "U");
    document.getElementById("lkWallBWrap").style.display = isL ? "flex" : "none";
    document.getElementById("lkWallCWrap").style.display = (lLay === "U") ? "flex" : "none";
    document.getElementById("lkCornerRow").style.display = isL ? "flex" : "none";
    var lkC2 = document.getElementById("lkCorner2Row");
    if (lkC2) lkC2.style.display = (lLay === "U") ? "flex" : "none";
    var lDesWrap = document.getElementById("lDesignUrlWrap");
    if (lDesWrap) lDesWrap.style.display = document.getElementById("lHasDesign").checked ? "flex" : "none";
    var fr = document.getElementById("lkFridge").value;
    document.getElementById("lkFridgeWWrap").style.display = fr === "freestanding" ? "flex" : "none";
    document.getElementById("lkFridgeHWrap").style.display = fr === "freestanding" ? "flex" : "none";
    document.getElementById("lkFridgeUpperWrap").style.display = fr === "freestanding" ? "inline-flex" : "none";
    document.getElementById("lkPenalLowerWrap").style.display = document.getElementById("lkOvenPlace").value === "penal" ? "flex" : "none";
    document.getElementById("lkPenalStorageGlassWrap").style.display = document.getElementById("lkPenalStorage").checked ? "flex" : "none";

    var stKey = document.getElementById("lStatus").value;
    var stMeta = LEAD_STATUS_META[stKey] || LEAD_STATUS_META.new;
    var pill = document.getElementById("lFormStatusPill");
    if (pill) { pill.className = "lead-status " + stMeta.cls; pill.textContent = stMeta.label; }

    var cur = readLeadFormToObj();
    var prg = computeLeadProgress(cur);
    document.getElementById("lProgressText").textContent = "Чек-лист: " + prg.filled + " / " + prg.total + " (" + prg.pct + "%)";
    var bar = document.getElementById("lProgressBar");
    bar.style.width = prg.pct + "%";
    bar.className = "bar-fill" + (prg.pct < 50 ? " warn" : "");

    var isCabOpt = (ft === "hallway" || ft === "kids" || ft === "other" || ft === "installation");
    var calcBtn = document.getElementById("lSaveAndCalcBtn");
    if (calcBtn) {
      calcBtn.textContent = isK
        ? "Сохранить и перенести в расчёт кухни →"
        : (ft === "hallway" ? "Сохранить и перенести в прихожую →"
          : (ft === "dressing" ? "Сохранить и перенести в гардеробную →"
            : (ft === "installation" ? "Сохранить и перенести в инсталляцию →"
              : ((ft === "workzone" || ft === "kids") ? "Сохранить и перенести в раб. зону →" : "Сохранить и перенести в расчёт шкафа →"))));
    }
    var cabBtn = document.getElementById("lSaveAndCalcCabBtn");
    if (cabBtn) cabBtn.style.display = isCabOpt ? "inline-flex" : "none";
  }

  function fillLeadForm(l) {
    l = normalizeLead(clone(l || defaultLead()));
    state.curLead = l;
    document.getElementById("lFormTitle").textContent = l.id ? "Редактирование заявки (чек-лист)" : "Новая заявка — чек-лист опроса";
    document.getElementById("lClientName").value = l.clientName || "";
    document.getElementById("lClientPhone").value = l.phone || "";
    populateDeliverySelect("lDeliveryCity", l.deliveryCity || "", false);
    document.getElementById("lAddress").value = l.address || "";
    document.getElementById("lStatus").value = l.status || "new";
    document.getElementById("lSource").value = l.source || "avito";
    document.getElementById("lBudget").value = l.budget || "";
    document.getElementById("lDeadline").value = l.deadline || "";
    document.getElementById("lFloorLift").value = l.floorLift || "";
    document.getElementById("lMeasureDate").value = l.measureDate || "";
    document.getElementById("lFurnitureType").value = l.furnitureType || "kitchen";
    document.getElementById("lStyleColor").value = l.styleColor || "";
    document.getElementById("lHasDesign").checked = !!l.hasDesign;
    document.getElementById("lDesignUrl").value = l.designUrl || "";
    document.getElementById("lNotes").value = l.notes || "";

    var kc = l.kCheck;
    document.getElementById("lkLayout").value = kc.layout || "L";
    document.getElementById("lkWallA").value = kc.wallA || 3000;
    document.getElementById("lkWallB").value = kc.wallB || 2000;
    document.getElementById("lkWallC").value = kc.wallC || 2000;
    document.getElementById("lkCeiling").value = kc.ceiling || 2600;
    document.getElementById("lkStretch").checked = !!kc.stretch;
    document.getElementById("lkHasIsland").checked = !!kc.hasIsland;
    document.getElementById("lkWallBSide").value = kc.wallBSide || "right";
    document.getElementById("lkCornerOwner").value = kc.cornerOwner || "B";
    document.getElementById("lkCornerSize").value = String(kc.cornerSize || 1000);
    document.getElementById("lkCornerOwnerC").value = kc.cornerOwnerC || "C";
    document.getElementById("lkCornerSizeC").value = String(kc.cornerSizeC || 1000);
    document.getElementById("lkUpperMode").value = kc.upperMode || "both";
    document.getElementById("lkFridge").value = kc.fridge || "freestanding";
    document.getElementById("lkFridgeW").value = kc.fridgeW || 600;
    document.getElementById("lkFridgeH").value = kc.fridgeH || 2000;
    document.getElementById("lkOvenPlace").value = kc.ovenPlace || "under_cooktop";
    document.getElementById("lkCooktopW").value = String(kc.cooktopW || 600);
    document.getElementById("lkDw").value = String(kc.dw || 0);
    document.getElementById("lkBottle").value = kc.bottle || "none";
    document.getElementById("lkSinkPos").value = kc.sinkPos || "corner";
    document.getElementById("lkPenalStorage").checked = !!kc.penalStorage;
    document.getElementById("lkHasBoiler").checked = !!kc.hasBoiler;
    document.getElementById("lkHasBox").checked = !!kc.hasBox;
    document.getElementById("lkFacade").value = kc.facade || "egger";
    document.getElementById("lkCounterType").value = kc.counterType || "skif38";
    document.getElementById("lkHardwareBrand").value = kc.hardwareBrand || "firmax";
    document.getElementById("lkBacklight").checked = !!kc.backlight;
    document.getElementById("lkWallPanel").checked = !!kc.wallPanel;
    document.getElementById("lkGola").checked = !!kc.gola;
    document.getElementById("lkGolaUpper").checked = !!kc.golaUpper;
    document.getElementById("lkFridgeUpper").checked = kc.fridgeUpper !== false;
    document.getElementById("lkPenalLower").value = kc.penalLower || "1drawer";
    document.getElementById("lkPenalStorageGlass").value = kc.penalStorageGlass || "solid";
    document.getElementById("lkPenalGlassSide").checked = !!kc.penalGlassSide;
    document.getElementById("lkGlassType").value = kc.glassType || "plain";
    document.getElementById("lkGlassUpperAll").checked = !!kc.glassUpperAll;
    document.getElementById("lkFalsh").checked = !!kc.falsh;

    var wc = l.wCheck;
    document.getElementById("lwWidth").value = wc.width || 2000;
    document.getElementById("lwHeight").value = wc.height || 2500;
    document.getElementById("lwDepth").value = wc.depth || 600;
    document.getElementById("lwDoorKind").value = wc.doorKind || "hinged";
    document.getElementById("lwBuild").value = wc.build || "case";
    document.getElementById("lwStretch").checked = !!wc.stretch;
    document.getElementById("lwAntresol").checked = !!wc.antresol;
    document.getElementById("lwAntresolH").value = wc.antresolHeight || 450;
    document.getElementById("lwSameColor").checked = wc.sameColor !== false;
    document.getElementById("lwHdf").checked = wc.hdf !== false;
    document.getElementById("lwBodyMat").value = wc.bodyMat || "uvadrev_plain";
    document.getElementById("lwFacadeMat").value = wc.facadeMat || "uvadrev_plain";
    document.getElementById("lwSections").value = wc.sections || 3;
    document.getElementById("lwDoors").value = wc.doors || 4;
    document.getElementById("lwRods").value = wc.rods != null ? wc.rods : 2;
    document.getElementById("lwShelves").value = wc.shelves != null ? wc.shelves : 6;
    document.getElementById("lwDrawersBall").value = wc.drawersBall || 0;
    document.getElementById("lwDrawersFirmax").value = wc.drawersFirmax || 0;

    updateLeadFormVisibility();
    if (typeof MebelPhotos !== "undefined" && MebelPhotos) MebelPhotos.syncLeadPhotos(l);
    if (typeof renderClientCard === "function") renderClientCard();
  }

  function readLeadFormToObj() {
    var base = state.curLead ? clone(state.curLead) : defaultLead();
    normalizeLead(base);
    base.clientName = String(document.getElementById("lClientName").value || "").trim();
    base.phone = String(document.getElementById("lClientPhone").value || "").trim();
    base.deliveryCity = document.getElementById("lDeliveryCity").value || "";
    base.address = String(document.getElementById("lAddress").value || "").trim();
    base.status = document.getElementById("lStatus").value;
    base.source = document.getElementById("lSource").value;
    base.budget = String(document.getElementById("lBudget").value || "").trim();
    base.deadline = String(document.getElementById("lDeadline").value || "").trim();
    base.floorLift = String(document.getElementById("lFloorLift").value || "").trim();
    base.measureDate = document.getElementById("lMeasureDate").value || "";
    base.furnitureType = document.getElementById("lFurnitureType").value;
    base.styleColor = String(document.getElementById("lStyleColor").value || "").trim();
    base.hasDesign = document.getElementById("lHasDesign").checked;
    base.designUrl = String(document.getElementById("lDesignUrl").value || "").trim();
    base.notes = String(document.getElementById("lNotes").value || "").trim();

    base.kCheck = {
      layout: document.getElementById("lkLayout").value,
      wallA: Math.max(600, Number(document.getElementById("lkWallA").value) || 3000),
      wallB: Math.max(600, Number(document.getElementById("lkWallB").value) || 2000),
      wallC: Math.max(600, Number(document.getElementById("lkWallC").value) || 2000),
      ceiling: Math.max(2000, Number(document.getElementById("lkCeiling").value) || 2600),
      stretch: document.getElementById("lkStretch").checked,
      hasIsland: document.getElementById("lkHasIsland").checked,
      wallBSide: document.getElementById("lkWallBSide").value,
      cornerOwner: document.getElementById("lkCornerOwner").value,
      cornerSize: Number(document.getElementById("lkCornerSize").value) || 1000,
      cornerOwnerC: document.getElementById("lkCornerOwnerC").value || "C",
      cornerSizeC: Number(document.getElementById("lkCornerSizeC").value) || 1000,
      upperMode: document.getElementById("lkUpperMode").value,
      fridge: document.getElementById("lkFridge").value,
      fridgeW: Math.max(450, Number(document.getElementById("lkFridgeW").value) || 600),
      fridgeH: Math.max(1200, Number(document.getElementById("lkFridgeH").value) || 2000),
      ovenPlace: document.getElementById("lkOvenPlace").value,
      cooktopW: Number(document.getElementById("lkCooktopW").value) || 600,
      dw: Number(document.getElementById("lkDw").value) || 0,
      bottle: document.getElementById("lkBottle").value,
      sinkPos: document.getElementById("lkSinkPos").value,
      penalStorage: document.getElementById("lkPenalStorage").checked,
      hasBoiler: document.getElementById("lkHasBoiler").checked,
      hasBox: document.getElementById("lkHasBox").checked,
      facade: document.getElementById("lkFacade").value,
      counterType: document.getElementById("lkCounterType").value,
      hardwareBrand: document.getElementById("lkHardwareBrand").value,
      backlight: document.getElementById("lkBacklight").checked,
      wallPanel: document.getElementById("lkWallPanel").checked,
      gola: document.getElementById("lkGola").checked,
      golaUpper: document.getElementById("lkGolaUpper").checked,
      fridgeUpper: document.getElementById("lkFridgeUpper").checked,
      penalLower: document.getElementById("lkPenalLower").value || "1drawer",
      penalStorageGlass: document.getElementById("lkPenalStorageGlass").value || "solid",
      penalGlassSide: document.getElementById("lkPenalGlassSide").checked,
      glassType: document.getElementById("lkGlassType").value || "plain",
      glassUpperAll: document.getElementById("lkGlassUpperAll").checked,
      falsh: document.getElementById("lkFalsh").checked
    };

    base.wCheck = {
      width: Math.max(400, Number(document.getElementById("lwWidth").value) || 2000),
      height: Math.max(1000, Number(document.getElementById("lwHeight").value) || 2500),
      depth: Math.max(300, Number(document.getElementById("lwDepth").value) || 600),
      doorKind: document.getElementById("lwDoorKind").value,
      build: document.getElementById("lwBuild").value,
      stretch: document.getElementById("lwStretch").checked,
      antresol: document.getElementById("lwAntresol").checked,
      antresolHeight: Math.max(250, Number(document.getElementById("lwAntresolH").value) || 450),
      sameColor: document.getElementById("lwSameColor").checked,
      hdf: document.getElementById("lwHdf").checked,
      bodyMat: document.getElementById("lwBodyMat").value,
      facadeMat: document.getElementById("lwFacadeMat").value,
      sections: Math.max(1, Number(document.getElementById("lwSections").value) || 3),
      doors: Math.max(1, Number(document.getElementById("lwDoors").value) || 4),
      rods: Math.max(0, Number(document.getElementById("lwRods").value) || 0),
      shelves: Math.max(0, Number(document.getElementById("lwShelves").value) || 0),
      drawersBall: Math.max(0, Number(document.getElementById("lwDrawersBall").value) || 0),
      drawersFirmax: Math.max(0, Number(document.getElementById("lwDrawersFirmax").value) || 0)
    };

    base.name = buildLeadDisplayName(base);
    return base;
  }

  function saveCurrentLead(silent) {
    var obj = readLeadFormToObj();
    if (!obj.clientName) {
      toast("Укажите имя клиента");
      document.getElementById("lClientName").focus();
      return null;
    }
    var nowTs = Date.now();
    if (!obj.id) { obj.id = "lead_" + uid(); obj.createdAt = nowTs; }
    obj.updatedAt = nowTs;
    if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
    var idx = state.projects.findIndex(function(p) { return p.id === obj.id; });
    if (idx >= 0) state.projects[idx] = clone(obj);
    else state.projects.unshift(clone(obj));
    state.curLead = clone(obj);
    document.getElementById("lFormTitle").textContent = "Редактирование заявки (чек-лист)";
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    updateLeadsTabBadge();
    refreshCalcLeadSelectors();
    renderLeadsList();
    if (typeof renderClientCard === "function") renderClientCard();
    if (!silent) toast("Заявка сохранена: " + obj.clientName);
    return obj;
  }

  function formatLeadBriefText(l) {
    normalizeLead(l);
    var st = (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label;
    var srcLbl = LEAD_SOURCE_LABELS[l.source] || l.source;
    var lines = [
      "ЗАЯВКА: " + buildLeadDisplayName(l),
      "Статус: " + st + " | Источник: " + srcLbl,
      "Клиент: " + (l.clientName || "—") + (l.phone ? (" | Тел: " + l.phone) : "")
    ];
    if (l.deliveryCity) {
      var delP = (state.prices && state.prices.delivery && state.prices.delivery[l.deliveryCity] != null) ? (" — " + fmt(state.prices.delivery[l.deliveryCity])) : "";
      lines.push("Доставка: " + l.deliveryCity + delP);
    }
    if (l.address) lines.push("Адрес / ЖК: " + l.address + (l.floorLift ? (" (" + l.floorLift + ")") : ""));
    if (l.budget || l.deadline) lines.push("Бюджет: " + (l.budget || "—") + " | Сроки: " + (l.deadline || "—"));
    if (l.measureDate) lines.push("Дата замера: " + l.measureDate);
    lines.push("Параметры чек-листа: " + summarizeLeadSpecs(l));
    if (l.hasDesign) lines.push("Дизайн-проект: " + (l.designUrl || "есть"));
    if (l.notes) lines.push("Комментарий: " + l.notes);
    if (Number(l.estimatedSum) > 0) lines.push("Предварительный расчёт: " + fmt(l.estimatedSum));
    return lines.join("\n");
  }

  // Перенос данных из чек-листа заявки прямо в калькулятор (кухни или шкафа)
  function safeDesignHref(url) {
    var u = String(url || "").trim();
    if (!u) return "";
    if (/^https?:\/\//i.test(u)) return u;
    if (/^t\.me\//i.test(u) || /^disk\.yandex\./i.test(u) || /^drive\.google\./i.test(u)) return "https://" + u;
    return "";
  }

  function applyLeadToCalculator(lead, targetMode, forceNew) {
    if (!lead) { toast("Заявка не найдена"); return; }
    normalizeLead(lead);
    var mode = targetMode || (lead.furnitureType === "kitchen" ? "kitchen"
      : (lead.furnitureType === "hallway" ? "hallway"
        : (lead.furnitureType === "dressing" ? "dressing"
          : (lead.furnitureType === "installation" ? "installation"
            : ((lead.furnitureType === "workzone" || lead.furnitureType === "kids") ? "workzone" : "wardrobe")))));
    if (!forceNew && lead.linkedProjectId) {
      var existingProj = state.projects.find(function(p) { return p.id === lead.linkedProjectId && p.kind !== "lead"; });
      if (existingProj) {
        openProjectInCalc(existingProj);
        refreshCalcLeadSelectors();
        toast("Открыт привязанный расчёт: " + existingProj.name);
        return;
      }
    }
    var titleBase = buildLeadDisplayName(lead);

    if (mode === "kitchen") {
      var kc = lead.kCheck;
      var k = normalizeKitchen({
        id: uid(),
        kind: "kitchen",
        leadId: lead.id,
        name: titleBase,
        layout: kc.layout || "L",
        wallA: Number(kc.wallA) || 3000,
        wallB: Number(kc.wallB) || 2000,
        wallC: Number(kc.wallC) || 2000,
        cornerOwnerC: kc.cornerOwnerC || "C", cornerSizeC: Number(kc.cornerSizeC) || 1000,
        island: Object.assign(defaultIsland(), { enabled: !!kc.hasIsland }),
        ceiling: Number(kc.ceiling) || 2600,
        stretch: !!kc.stretch,
        backlight: !!kc.backlight,
        backlightOverHood: false,
        wallPanel: !!kc.wallPanel,
        gola: !!kc.gola,
        golaUpper: !!kc.golaUpper,
        glassType: kc.glassType || "plain",
        glassUpperAll: !!kc.glassUpperAll,
        glassUpperLed: "none",
        glassAntAll: false,
        glassAntLed: "none",
        glassPenalOvenTop: false,
        glassPenalOvenLed: "none",
        aventosQty: 0,
        aventosType: "analog",
        falsh: !!kc.falsh,
        falshHeight: 100,
        sideLowQty: 0, sideUpQty: 0, sideTallQty: 0,
        drawers: 3,
        facade: kc.facade || "egger",
        splitMaterials: false,
        zoneMats: defaultZoneMats(kc.facade || "egger"),
        counterType: kc.counterType || "skif38",
        hardwareBrand: kc.hardwareBrand || "firmax",
        wallBSide: kc.wallBSide || "right",
        cornerOwner: kc.cornerOwner || "B",
        cornerSize: Number(kc.cornerSize) || 1000,
        appliances: {
          fridge: kc.fridge || "freestanding",
          fridgeW: Number(kc.fridgeW) || 600,
          fridgeH: Number(kc.fridgeH) || 2000,
          fridgeUpper: kc.fridgeUpper !== false,
          fridgeWall: "auto",
          fridgeSides: "none",
          xlOpening: "handles",
          penalOven: kc.ovenPlace === "penal",
          penalWall: "auto",
          penalLower: kc.penalLower || "1drawer",
          penalStorage: !!kc.penalStorage,
          penalStorageWall: "auto",
          penalStorageGlass: kc.penalStorageGlass || "solid",
          penalStorageLed: "none",
          penalGlassSide: !!kc.penalGlassSide,
          penalGlassSideWall: "auto",
          penalGlassSideDepth: 300,
          penalGlassSideWidth: 400,
          penalGlassSideOrient: "side",
          penalGlassSideLed: "vertical",
          penalGlassSideShelves: 5,
          cooktop: kc.ovenPlace !== "none",
          cooktopW: Number(kc.cooktopW) || 600,
          cooktopWall: "auto",
          ovenDrawer: kc.ovenPlace === "cooktop_only" ? "none" : "bottom",
          dw: Number(kc.dw) || 0, dwWall: "auto",
          bottle: kc.bottle || "none",
          sinkPos: kc.sinkPos || "corner",
          upperMode: kc.upperMode || "both"
        },
        modsA: [], modsB: [], modsC: [], uppersA: [], uppersB: [], uppersC: [], autoWarnings: [],
        deliveryCity: lead.deliveryCity || "", deliveryCustom: 0,
        customExtras: [], mountMode: "separate_10", mountFix: 15000
      });
      autoBuildKitchen(k);
      if (kc.ovenPlace === "cooktop_only") {
        getAllKitchenMods(k).forEach(function(m) {
          if (m.type === "oven") m.type = "cooktop";
        });
        assignDefaultDrawers(k, true);
      }
      state.curK = k;
      resetHistoryStack("kitchen", state.curK);
      if (lead.status === "new") {
        lead.status = "in_work";
        lead.updatedAt = Date.now();
        persist({ dirty: true, autoSync: true, debounceMs: 500 });
      }
      setMode("kitchen");
      setTab("calc");
      refreshCalcLeadSelectors();
      toast("Параметры из чек-листа подтянуты в расчёт кухни");
    } else {
      var wc = lead.wCheck;
      var w = normalizeWardrobe({
        id: uid(),
        kind: "wardrobe",
        leadId: lead.id,
        name: titleBase,
        doorKind: wc.doorKind || "hinged",
        build: wc.build || "case",
        width: Number(wc.width) || 2000,
        height: Number(wc.height) || 2500,
        depth: Number(wc.depth) || 600,
        stretch: !!wc.stretch,
        antresol: !!wc.antresol,
        antresolHeight: Number(wc.antresolHeight) || 450,
        antresolModular: true,
        sameColor: wc.sameColor !== false,
        hdf: wc.hdf !== false,
        bodyMat: wc.bodyMat || "uvadrev_plain",
        facadeMat: wc.facadeMat || "uvadrev_plain",
        modular: false,
        shelfWithRods: "all_sections",
        drawerSection: "auto",
        sections: Number(wc.sections) || 3,
        doors: Number(wc.doors) || 4,
        rods: Number(wc.rods) || 0,
        shelves: Number(wc.shelves) || 0,
        drawersBall: Number(wc.drawersBall) || 0,
        drawersFirmax: Number(wc.drawersFirmax) || 0,
        waste: 15,
        modules: [],
        cutKerf: 4, cutTrim: 10, cutGrainMode: "auto", useCutInPrice: false,
        deliveryCity: lead.deliveryCity || "", deliveryCustom: 0,
        customExtras: [], mountMode: "separate_10", mountFix: 10000
      });
      state.curW = w;
      resetHistoryStack("wardrobe", state.curW);
      if (lead.status === "new") {
        lead.status = "in_work";
        lead.updatedAt = Date.now();
        persist({ dirty: true, autoSync: true, debounceMs: 500 });
      }
      if (mode === "hallway") {
        var hNew = normalizeHallway(Object.assign(defaultHallway(), {
          id: uid(), kind: "hallway", leadId: lead.id, name: titleBase,
          width: Math.max(900, Math.min(5000, Number(wc.width) || 2400)),
          height: Math.max(1800, Math.min(3200, Number(wc.height) || 2500)),
          depth: Math.max(320, Math.min(650, Number(wc.depth) || 450)),
          stretch: !!wc.stretch, bodyMat: wc.bodyMat || "uvadrev_plain", facadeMat: wc.facadeMat || "uvadrev_plain",
          sameColor: wc.sameColor !== false, hdf: wc.hdf !== false, deliveryCity: lead.deliveryCity || ""
        }));
        equalizeHallwayZones(hNew);
        state.curH = hNew; resetHistoryStack("hallway", state.curH); setMode("hallway"); setTab("calc"); refreshCalcLeadSelectors(); toast("Параметры из чек-листа подтянуты в расчёт прихожей");
      } else if (mode === "dressing") {
        var dNew = normalizeDressing(Object.assign(defaultDressing(), {
          id: uid(), kind: "dressing", leadId: lead.id, name: titleBase,
          wallA: Math.max(800, Math.min(6000, Number(wc.width) || 2400)),
          height: Math.max(1800, Math.min(3200, Number(wc.height) || 2500)),
          depth: Math.max(350, Math.min(650, Number(wc.depth) || 500)),
          stretch: !!wc.stretch, bodyMat: wc.bodyMat || "uvadrev_plain", facadeMat: wc.facadeMat || "mirror_sliding",
          facadeMode: wc.doorKind === "sliding" ? "sliding_niche" : "none",
          facadeWidth: Math.max(800, Math.min(5500, Number(wc.width) || 2400)),
          facadeHeight: Math.max(1500, Math.min(3200, Number(wc.height) || 2500)),
          hdf: !!wc.hdf, deliveryCity: lead.deliveryCity || ""
        }));
        state.curD = dNew; resetHistoryStack("dressing", state.curD); setMode("dressing"); setTab("calc"); refreshCalcLeadSelectors(); toast("Параметры из чек-листа подтянуты в расчёт гардеробной");
      } else if (mode === "installation") {
        var iNew = normalizeInstallation({ id: uid(), kind: "installation", leadId: lead.id, name: titleBase, width: Math.max(350, Math.min(1800, Number(wc.width) || 900)), ceiling: Math.max(1800, Math.min(3500, Number(wc.height) || 2600)), depth: Math.max(150, Math.min(600, Number(wc.depth) || 220)), stretch: !!wc.stretch, bodyMat: wc.bodyMat || "uvadrev_plain", facadeMat: wc.facadeMat || "uvadrev_plain", sameColor: wc.sameColor !== false, deliveryCity: lead.deliveryCity || "" });
        state.curI = iNew; resetHistoryStack("installation", state.curI); setMode("installation"); setTab("calc"); refreshCalcLeadSelectors(); toast("Параметры из чек-листа подтянуты в шкаф над инсталляцией");
      } else if (mode === "workzone") {
        var zNew = normalizeWorkzone(Object.assign(defaultWorkzone(), { id: uid(), kind: "workzone", leadId: lead.id, name: titleBase, wallWidth: Math.max(1000, Math.min(5000, Number(wc.width) || 2400)), ceiling: Math.max(2000, Math.min(3500, Number(wc.height) || 2600)), cabDepth: Math.max(350, Math.min(650, Number(wc.depth) || 550)), stretch: !!wc.stretch, bodyMat: wc.bodyMat || "uvadrev_plain", facadeMat: wc.facadeMat || "uvadrev_plain", sameColor: wc.sameColor !== false, hdf: wc.hdf !== false, deliveryCity: lead.deliveryCity || "" }));
        state.curZ = zNew; resetHistoryStack("workzone", state.curZ); setMode("workzone"); setTab("calc"); refreshCalcLeadSelectors(); toast("Параметры из чек-листа подтянуты в рабочую зону");
      } else if (mode === "cabinet") {
        var cNew = normalizeCabinet({
          id: uid(),
          kind: "cabinet",
          leadId: lead.id,
          name: titleBase,
          mountType: "plinth",
          width: Math.max(400, Math.min(4500, Number(wc.width) || 1600)),
          height: Math.max(250, Math.min(1200, Math.min(Number(wc.height) || 550, 900))),
          depth: Math.max(250, Math.min(650, Number(wc.depth) || 450)),
          bodyMat: wc.bodyMat || "uvadrev_plain",
          facadeMat: wc.facadeMat || "uvadrev_plain",
          sameColor: wc.sameColor !== false,
          hdf: wc.hdf !== false,
          deliveryCity: lead.deliveryCity || ""
        });
        equalizeCabinetSections(cNew);
        state.curC = cNew;
        resetHistoryStack("cabinet", state.curC);
        setMode("cabinet");
        setTab("calc");
        refreshCalcLeadSelectors();
        toast("Параметры из чек-листа подтянуты в расчёт тумбы");
      } else {
        setMode("wardrobe");
        setTab("calc");
        refreshCalcLeadSelectors();
        toast("Параметры из чек-листа подтянуты в расчёт шкафа");
      }
    }
  }

  function syncEstimateToLinkedLead(projObj, sumVal, markQuoted) {
    if (!projObj || !projObj.leadId) return;
    var lead = getLeadById(projObj.leadId);
    if (!lead) return;
    lead.estimatedSum = Number(sumVal) || 0;
    lead.linkedProjectId = projObj.id || "";
    if (markQuoted) lead.status = "quoted";
    else if (lead.status === "new") lead.status = "in_work";
    lead.updatedAt = Date.now();
    persist({ dirty: true, autoSync: true, debounceMs: 400 });
    updateLeadsTabBadge();
    renderCalcLeadBrief(projObj.kind);
  }

  function refreshCalcLeadSelectors() {
    var leads = getLeads();
    var kSel = document.getElementById("kLeadSelect");
    var wSel = document.getElementById("wLeadSelect");
    var cSel = document.getElementById("cLeadSelect");
    var iSel = document.getElementById("iLeadSelect");
    var zSel = document.getElementById("zLeadSelect");
    var hSel = document.getElementById("hLeadSelect");
    var dSel = document.getElementById("dLeadSelect");
    if (kSel) {
      var kLeads = leads.filter(function(l) { return l.furnitureType === "kitchen"; });
      var curKLead = (state.curK && state.curK.leadId) || "";
      kSel.innerHTML = '<option value="">— Выберите заявку (кухня: ' + kLeads.length + ') —</option>' +
        kLeads.map(function(l) {
          var st = (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label;
          return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + st) + '</option>';
        }).join("");
      if (curKLead && kLeads.some(function(l) { return l.id === curKLead; })) kSel.value = curKLead;
    }
    if (wSel) {
      var wLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curWLead = (state.curW && state.curW.leadId) || "";
      wSel.innerHTML = '<option value="">— Выберите заявку (шкаф/др.: ' + wLeads.length + ') —</option>' +
        wLeads.map(function(l) {
          var st = (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label;
          return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + st) + '</option>';
        }).join("");
      if (curWLead && wLeads.some(function(l) { return l.id === curWLead; })) wSel.value = curWLead;
    }
    if (cSel) {
      var cLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curCLead = (state.curC && state.curC.leadId) || "";
      cSel.innerHTML = '<option value="">— Выберите заявку (тумба/др.: ' + cLeads.length + ') —</option>' +
        cLeads.map(function(l) {
          var st = (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label;
          return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + st) + '</option>';
        }).join("");
      if (curCLead && cLeads.some(function(l) { return l.id === curCLead; })) cSel.value = curCLead;
    }
    renderCalcLeadBrief("kitchen");
    renderCalcLeadBrief("wardrobe");
    if (iSel) {
      var iLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curILead = (state.curI && state.curI.leadId) || "";
      iSel.innerHTML = '<option value="">— Выберите заявку (инст./др.: ' + iLeads.length + ') —</option>' + iLeads.map(function(l) { return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label) + '</option>'; }).join("");
      if (curILead && iLeads.some(function(l) { return l.id === curILead; })) iSel.value = curILead;
    }
    if (zSel) {
      var zLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curZLead = (state.curZ && state.curZ.leadId) || "";
      zSel.innerHTML = '<option value="">— Выберите заявку (раб. зона/дет.: ' + zLeads.length + ') —</option>' + zLeads.map(function(l) { return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label) + '</option>'; }).join("");
      if (curZLead && zLeads.some(function(l) { return l.id === curZLead; })) zSel.value = curZLead;
    }
    if (hSel) {
      var hLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curHLead = (state.curH && state.curH.leadId) || "";
      hSel.innerHTML = '<option value="">— Выберите заявку (прихожая/др.: ' + hLeads.length + ') —</option>' + hLeads.map(function(l) { return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label) + '</option>'; }).join("");
      if (curHLead && hLeads.some(function(l) { return l.id === curHLead; })) hSel.value = curHLead;
    }
    if (dSel) {
      var dLeads = leads.filter(function(l) { return l.furnitureType !== "kitchen"; });
      var curDLead = (state.curD && state.curD.leadId) || "";
      dSel.innerHTML = '<option value="">— Выберите заявку (гардеробная/др.: ' + dLeads.length + ') —</option>' + dLeads.map(function(l) { return '<option value="' + esc(l.id) + '">' + esc(buildLeadDisplayName(l) + " · " + (LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new).label) + '</option>'; }).join("");
      if (curDLead && dLeads.some(function(l) { return l.id === curDLead; })) dSel.value = curDLead;
    }
    renderCalcLeadBrief("cabinet");
    renderCalcLeadBrief("installation");
    renderCalcLeadBrief("workzone");
    renderCalcLeadBrief("hallway");
    renderCalcLeadBrief("dressing");
  }

  function renderCalcLeadBrief(kind) {
    var mDef = getModeDef(kind, "wardrobe");
    var isK = (mDef.key === "kitchen");
    var curObj = state[mDef.curKey];
    var box = document.getElementById(mDef.prefix + "LeadBrief");
    if (!box) return;
    var lead = curObj && curObj.leadId ? getLeadById(curObj.leadId) : null;
    var leadBarEl = document.getElementById(mDef.prefix + "LeadBar");
    if (!lead) { box.style.display = "none"; box.innerHTML = ""; if (leadBarEl) leadBarEl.classList.remove("has-lead"); return; }
    var st = LEAD_STATUS_META[lead.status] || LEAD_STATUS_META.new;
    var telHref = lead.phone ? ("tel:" + String(lead.phone).replace(/[^+0-9]/g, "")) : "";
    var metaParts = [];
    if (lead.deliveryCity) {
      var delPrB = (state.prices && state.prices.delivery && state.prices.delivery[lead.deliveryCity] != null) ? (" (" + fmt(state.prices.delivery[lead.deliveryCity]) + ")") : "";
      metaParts.push("🚚 " + esc(lead.deliveryCity + delPrB));
    }
    if (lead.address) metaParts.push("📍 " + esc(lead.address));
    if (lead.floorLift) metaParts.push(esc(lead.floorLift));
    if (lead.budget) metaParts.push("💰 " + esc(lead.budget));
    if (lead.deadline) metaParts.push("⏱ " + esc(lead.deadline));
    if (lead.styleColor) metaParts.push("🎨 " + esc(lead.styleColor));
    if (lead.hasDesign) {
      var dHrefB = safeDesignHref(lead.designUrl);
      metaParts.push(dHrefB
        ? ('<a class="lead-design-link" href="' + esc(dHrefB) + '" target="_blank" rel="noopener noreferrer">📐 Дизайн-проект ↗</a>')
        : '<span class="lead-design-link">📐 Дизайн-проект</span>');
    }
    var warnHtml = "";
    if (isK && lead.kCheck && (lead.kCheck.hasBoiler || lead.kCheck.hasBox)) {
      var wf = [];
      if (lead.kCheck.hasBoiler) wf.push("газ/котёл/трубы");
      if (lead.kCheck.hasBox) wf.push("короба/выступы");
      warnHtml = '<div style="color:#92400e;font-weight:700;">⚠ Учесть при замере: ' + esc(wf.join(", ")) + '</div>';
    }
    if (leadBarEl) leadBarEl.classList.add("has-lead");
    box.style.display = "flex";
    box.innerHTML =
      '<div class="calc-lead-brief-head">' +
        '<span><strong>' + esc(lead.clientName || "Клиент") + '</strong> ' +
        (telHref ? ('<a href="' + esc(telHref) + '" style="color:var(--accent);font-weight:700;text-decoration:none;margin-left:4px;">' + esc(lead.phone) + '</a> ') : '') +
        '<span class="lead-status ' + st.cls + '">' + esc(st.label) + '</span></span>' +
        '<span style="display:inline-flex;gap:4px;">' +
          '<button class="btn btn-sm" type="button" data-lead-write-sum="' + kind + '" title="Записать текущую расчётную сумму в заявку и поставить статус КП отправлено">Записать итог в заявку</button>' +
          '<button class="btn btn-sm" type="button" data-lead-edit-from-calc="' + esc(lead.id) + '">Чек-лист</button>' +
          '<button class="btn btn-sm" type="button" data-lead-unlink="' + kind + '" title="Отвязать заявку">×</button>' +
        '</span>' +
      '</div>' +
      (metaParts.length ? ('<div class="mod-meta">' + metaParts.join(" · ") + '</div>') : '') +
      warnHtml +
      (lead.notes ? ('<div style="font-size:11.5px;color:#0f172a;">💬 ' + esc(lead.notes) + '</div>') : '');
  }

  function renderLeadsList() {
    updateLeadsTabBadge();
    ["All", "Kitchen", "Wardrobe", "Other"].forEach(function(k) {
      var btn = document.getElementById("lFilter" + k);
      if (btn) btn.classList.toggle("btn-primary", state.leadFilter === k.toLowerCase());
    });
    var q = String((document.getElementById("lSearchInput") || {}).value || "").trim().toLowerCase();
    var stF = (document.getElementById("lStatusFilter") || {}).value || "all";
    var allLeads = getLeads();
    document.getElementById("lCountTotal").textContent = String(allLeads.length);

    var list = allLeads.filter(function(l) {
      if (state.leadFilter === "kitchen" && l.furnitureType !== "kitchen") return false;
      if (state.leadFilter === "wardrobe" && l.furnitureType !== "wardrobe") return false;
      if (state.leadFilter === "other" && (l.furnitureType === "kitchen" || l.furnitureType === "wardrobe")) return false;
      if (stF === "active" && (l.status === "done" || l.status === "lost")) return false;
      else if (stF !== "all" && stF !== "active" && l.status !== stF) return false;
      if (q) {
        var hay = [l.clientName, l.phone, l.deliveryCity, l.address, l.styleColor, l.notes, LEAD_FURNITURE_LABELS[l.furnitureType]].join(" ").toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      return true;
    });

    if (armedDeleteLeadId && !list.some(function(l) { return l.id === armedDeleteLeadId; })) {
      armedDeleteLeadId = null;
    }

    var box = document.getElementById("leadsList");
    if (!list.length) {
      box.innerHTML = '<div class="notice">Заявок пока нет (или не подходят под фильтр). Заполните чек-лист опроса слева во время созвона и нажмите «Сохранить заявку».</div>';
      return;
    }
    var activeId = state.curLead ? state.curLead.id : "";
    box.innerHTML = list.map(function(l) {
      normalizeLead(l);
      var st = LEAD_STATUS_META[l.status] || LEAD_STATUS_META.new;
      var prg = computeLeadProgress(l);
      var fLbl = LEAD_FURNITURE_LABELS[l.furnitureType] || "Мебель";
      var telHref = l.phone ? ("tel:" + String(l.phone).replace(/[^+0-9]/g, "")) : "";
      var isArmed = (armedDeleteLeadId === l.id);
      var delHtml = isArmed
        ? '<span class="oui-del-confirm-pill" role="group"><button class="oui-del-confirm-btn" data-l-del-ok="' + esc(l.id) + '" type="button">Удалить?</button><button class="oui-del-cancel-btn" data-l-del-no="' + esc(l.id) + '" type="button">Нет</button></span>'
        : '<button class="btn btn-sm btn-danger" data-l-del="' + esc(l.id) + '" type="button">Удалить</button>';
      var sub = [];
      if (telHref) {
        sub.push('<a href="' + esc(telHref) + '">' + esc(l.phone) + '</a> <button class="lead-copy-mini" data-l-copy-phone="' + esc(l.id) + '" type="button" title="Копировать телефон">📋</button>');
      }
      if (l.deliveryCity) {
        var delPrL = (state.prices && state.prices.delivery && state.prices.delivery[l.deliveryCity] != null) ? (' — ' + fmt(state.prices.delivery[l.deliveryCity])) : '';
        sub.push('<span>🚚 ' + esc(l.deliveryCity) + delPrL + '</span>');
      }
      if (l.address) {
        sub.push('<span>📍 ' + esc(l.address) + '</span> <button class="lead-copy-mini" data-l-copy-addr="' + esc(l.id) + '" type="button" title="Копировать адрес">📋</button>');
      }
      if (l.budget) sub.push('<span>💰 ' + esc(l.budget) + '</span>');
      if (l.measureDate) sub.push('<span>📅 замер ' + esc(l.measureDate) + '</span>');
      if (l.hasDesign) {
        var dHrefL = safeDesignHref(l.designUrl);
        sub.push(dHrefL
          ? ('<a class="lead-design-link" href="' + esc(dHrefL) + '" target="_blank" rel="noopener noreferrer">📐 Дизайн-проект ↗</a>')
          : '<span class="lead-design-link">📐 Дизайн-проект</span>');
      }
      sub.push('<span>' + esc(LEAD_SOURCE_LABELS[l.source] || "") + '</span>');
      sub.push('<span>обн. ' + formatShortTime(l.updatedAt) + '</span>');

      var hasLinkedProj = !!(l.linkedProjectId && state.projects.some(function(p) { return p.id === l.linkedProjectId && p.kind !== "lead"; }));
      var isDualType = (l.furnitureType === "hallway" || l.furnitureType === "kids" || l.furnitureType === "other");
      var calcBtnLabel = hasLinkedProj ? "Открыть расчёт" : (l.furnitureType === "kitchen" ? "В расчёт кухни" : (l.furnitureType === "installation" ? "В инсталляцию" : ((l.furnitureType === "workzone" || l.furnitureType === "kids") ? "В раб. зону" : (isDualType ? "В шкаф" : "В расчёт шкафа"))));
      var cabAltBtnHtml = (!hasLinkedProj && isDualType) ? ('<button class="btn btn-sm" data-l-calc-cab="' + esc(l.id) + '" type="button" style="border-color:#4f46e5;color:#4f46e5;">В тумбы</button>') : '';
      var linkedProjs = state.projects.filter(function(p) { return p && p.kind !== "lead" && p.leadId === l.id; });
      var linkedPillHtml = linkedProjs.length
        ? (' <span class="pill blue">' + linkedProjs.length + ' изд.</span>')
        : '';
      var bundleBtnHtml = (linkedProjs.length >= 2)
        ? ('<button class="btn btn-sm" data-l-bundle-kp="' + esc(l.id) + '" type="button" style="border-color:var(--accent);color:var(--accent);font-weight:700;">Единое КП (' + linkedProjs.length + ')</button>')
        : '';
      var newVarBtnHtml = hasLinkedProj ? ('<button class="btn btn-sm" data-l-calc-new="' + esc(l.id) + '" type="button" title="Создать новый вариант расчёта по чек-листу">+ Новый вариант</button>') : '';
      return '<div class="lead-card' + (activeId === l.id ? ' active-edit' : '') + (isArmed ? ' oui-armed' : '') + '">' +
        '<div class="lead-card-head">' +
          '<div>' +
            '<div class="lead-card-title">' + esc(l.clientName || "Без имени") + ' <span class="pill ' + (l.furnitureType === "kitchen" ? "blue" : "ok") + '">' + esc(fLbl) + '</span>' + linkedPillHtml + '</div>' +
            '<div class="lead-card-sub">' + sub.join(" · ") + '</div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;align-items:flex-end;gap:2px;">' +
            '<span class="lead-status ' + st.cls + '">' + esc(st.label) + '</span>' +
            (Number(l.estimatedSum) > 0 ? ('<strong style="font-size:13px;color:var(--text);">' + fmt(l.estimatedSum) + '</strong>') : ('<span class="mod-meta">чек-лист ' + prg.pct + '%</span>')) +
          '</div>' +
        '</div>' +
        '<div class="lead-card-specs">' + esc(summarizeLeadSpecs(l)) +
          (l.notes ? ('<div style="margin-top:3px;color:#0f172a;">💬 ' + esc(l.notes) + '</div>') : '') +
        '</div>' +
        '<div class="lead-card-actions">' +
          '<button class="btn btn-sm btn-primary" data-l-calc="' + esc(l.id) + '" type="button">' + calcBtnLabel + '</button>' +
          cabAltBtnHtml +
          newVarBtnHtml +
          bundleBtnHtml +
          '<button class="btn btn-sm" data-l-edit="' + esc(l.id) + '" type="button">Карточка</button>' +
          '<button class="btn btn-sm" data-l-copy="' + esc(l.id) + '" type="button">Бриф</button>' +
          delHtml +
        '</div>' +
      '</div>';
    }).join("");
  }

  function renderLeadsTab() {
    if (!state.curLead) fillLeadForm(defaultLead());
    else updateLeadFormVisibility();
    if (typeof renderClientCard === "function") renderClientCard();
    renderLeadsList();
  }

  // События формы чек-листа и списка заявок
  ["lClientName", "lClientPhone", "lDeliveryCity", "lAddress", "lStatus", "lSource", "lBudget", "lDeadline", "lFloorLift",
   "lMeasureDate", "lFurnitureType", "lStyleColor", "lHasDesign", "lDesignUrl", "lNotes",
   "lkLayout", "lkWallA", "lkWallB", "lkWallC", "lkCeiling", "lkStretch", "lkHasIsland", "lkWallBSide", "lkCornerOwner", "lkCornerSize", "lkCornerOwnerC", "lkCornerSizeC",
   "lkUpperMode", "lkFridge", "lkFridgeW", "lkFridgeH", "lkOvenPlace", "lkCooktopW", "lkDw", "lkBottle",
   "lkSinkPos", "lkPenalStorage", "lkHasBoiler", "lkHasBox", "lkFacade", "lkCounterType", "lkHardwareBrand",
   "lkFridgeUpper", "lkPenalLower", "lkPenalStorageGlass", "lkPenalGlassSide", "lkGlassType", "lkGlassUpperAll", "lkBacklight", "lkWallPanel", "lkGola", "lkGolaUpper", "lkFalsh",
   "lwWidth", "lwHeight", "lwDepth", "lwDoorKind", "lwBuild", "lwStretch", "lwAntresol", "lwAntresolH",
   "lwSameColor", "lwHdf", "lwBodyMat", "lwFacadeMat", "lwSections", "lwDoors", "lwRods", "lwShelves",
   "lwDrawersBall", "lwDrawersFirmax"].forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", updateLeadFormVisibility);
    el.addEventListener("change", updateLeadFormVisibility);
  });

  document.getElementById("lNewBtn").addEventListener("click", function() {
    fillLeadForm(defaultLead());
    renderLeadsList();
    document.getElementById("lClientName").focus();
    toast("Новый чек-лист заявки");
  });
  document.getElementById("lSaveBtn").addEventListener("click", function() { saveCurrentLead(false); });
  document.getElementById("lSaveOnlyBtn").addEventListener("click", function() { saveCurrentLead(false); });
  document.getElementById("lSaveAndCalcBtn").addEventListener("click", function() {
    var saved = saveCurrentLead(true);
    if (saved) applyLeadToCalculator(saved);
  });
  var lCabBtnEl = document.getElementById("lSaveAndCalcCabBtn");
  if (lCabBtnEl) {
    lCabBtnEl.addEventListener("click", function() {
      var saved = saveCurrentLead(true);
      if (saved) applyLeadToCalculator(saved, "cabinet");
    });
  }
  document.getElementById("lCopyBriefBtn").addEventListener("click", function() {
    copyText(formatLeadBriefText(readLeadFormToObj()), "Бриф заявки скопирован");
  });
  document.getElementById("lSyncBtn").addEventListener("click", function() { runCloudSync(true); });

  ["All", "Kitchen", "Wardrobe", "Other"].forEach(function(k) {
    document.getElementById("lFilter" + k).addEventListener("click", function() {
      state.leadFilter = k.toLowerCase();
      renderLeadsList();
    });
  });
  document.getElementById("lSearchInput").addEventListener("input", renderLeadsList);
  document.getElementById("lStatusFilter").addEventListener("change", renderLeadsList);

  document.getElementById("leadsList").addEventListener("click", function(e) {
    var cpPhoneId = e.target.getAttribute("data-l-copy-phone");
    if (cpPhoneId) {
      var lp = getLeadById(cpPhoneId);
      if (lp && lp.phone) copyText(lp.phone, "Телефон скопирован");
      return;
    }
    var cpAddrId = e.target.getAttribute("data-l-copy-addr");
    if (cpAddrId) {
      var la = getLeadById(cpAddrId);
      if (la && la.address) copyText((la.deliveryCity ? (la.deliveryCity + ", ") : "") + la.address, "Адрес скопирован");
      return;
    }
    var calcId = e.target.getAttribute("data-l-calc");
    if (calcId) {
      var l1 = getLeadById(calcId);
      if (l1) applyLeadToCalculator(l1, null, false);
      return;
    }
    var calcCabId = e.target.getAttribute("data-l-calc-cab");
    if (calcCabId) {
      var lc = getLeadById(calcCabId);
      if (lc) applyLeadToCalculator(lc, "cabinet", true);
      return;
    }
    var calcNewId = e.target.getAttribute("data-l-calc-new");
    if (calcNewId) {
      var ln = getLeadById(calcNewId);
      if (ln) applyLeadToCalculator(ln, null, true);
      return;
    }
    var bkpLeadId = e.target.getAttribute("data-l-bundle-kp");
    if (bkpLeadId) {
      var bkpIds = state.projects.filter(function(p) { return p && p.kind !== "lead" && p.leadId === bkpLeadId; }).map(function(p) { return p.id; });
      if (typeof openBundleKpModal === "function") openBundleKpModal(bkpIds);
      return;
    }
    var editId = e.target.getAttribute("data-l-edit");
    if (editId) {
      var l2 = getLeadById(editId);
      if (l2) {
        fillLeadForm(l2);
        renderLeadsList();
        document.getElementById("lFormTitle").scrollIntoView({ behavior: "smooth", block: "start" });
      }
      return;
    }
    var copyId = e.target.getAttribute("data-l-copy");
    if (copyId) {
      var l3 = getLeadById(copyId);
      if (l3) copyText(formatLeadBriefText(l3), "Бриф заявки скопирован");
      return;
    }
    var delId = e.target.getAttribute("data-l-del");
    if (delId) { armedDeleteLeadId = delId; renderLeadsList(); return; }
    var delNo = e.target.getAttribute("data-l-del-no");
    if (delNo) { armedDeleteLeadId = null; renderLeadsList(); return; }
    var delOk = e.target.getAttribute("data-l-del-ok");
    if (delOk) {
      armedDeleteLeadId = null;
      state.projects = state.projects.filter(function(p) { return p.id !== delOk; });
      if (!state.deleted) state.deleted = {};
      state.deleted[delOk] = Date.now();
      if (state.curLead && state.curLead.id === delOk) fillLeadForm(defaultLead());
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      refreshCalcLeadSelectors();
      renderLeadsList();
      toast("Заявка удалена");
    }
  });

  // Кнопки подтягивания заявки внутри «Расчёта» (Кухня и Шкаф)
  document.getElementById("kLoadLeadBtn").addEventListener("click", function() {
    var id = document.getElementById("kLeadSelect").value;
    if (!id) { toast("Выберите заявку из списка"); return; }
    applyLeadToCalculator(getLeadById(id), "kitchen");
  });
  document.getElementById("wLoadLeadBtn").addEventListener("click", function() {
    var id = document.getElementById("wLeadSelect").value;
    if (!id) { toast("Выберите заявку из списка"); return; }
    applyLeadToCalculator(getLeadById(id), "wardrobe");
  });
  document.getElementById("kOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  document.getElementById("wOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });

  ["kLeadBrief", "wLeadBrief", "cLeadBrief", "iLeadBrief", "zLeadBrief", "hLeadBrief", "dLeadBrief"].forEach(function(boxId) {
    var bEl = document.getElementById(boxId);
    if (!bEl) return;
    bEl.addEventListener("click", function(e) {
      var ws = e.target.getAttribute("data-lead-write-sum");
      if (ws) {
        var wsDef = getModeDef(ws, "wardrobe");
        var obj = state[wsDef.curKey];
        var sumV = wsDef.calc(obj).rounded;
        syncEstimateToLinkedLead(obj, sumV, true);
        toast("Сумма " + fmt(sumV) + " записана в заявку (статус: КП отправлено)");
        return;
      }
      var ed = e.target.getAttribute("data-lead-edit-from-calc");
      if (ed) {
        var ld = getLeadById(ed);
        if (ld) { fillLeadForm(ld); setTab("leads"); }
        return;
      }
      var unl = e.target.getAttribute("data-lead-unlink");
      if (unl) {
        var unlObj = getCurProject(unl);
        if (unlObj) delete unlObj.leadId;
        refreshCalcLeadSelectors();
        saveDraftDebounced();
        toast("Заявка отвязана от расчёта");
      }
    });
  });
