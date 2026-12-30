/* =====================================================================
   MebelApp — js/cabinet.js (v51 modular: Тумбы — горизонтальные и вертикальные ящики)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var CAB_THICK = 16;
  var CAB_PLINTH_PRESETS = [50, 60, 80, 100, 120, 150];

  var CABINET_MOUNT_LABELS = {
    wall:                "Подвесная (настенная)",
    plinth:              "С цоколем",
    no_plinth_bottom:    "Без цоколя (с дном)",
    no_plinth_no_bottom: "Без цоколя (без дна)",
    legs:                "На опорах (ножки)"
  };

  function getCabinetMountLabel(c) {
    if (!c) return CABINET_MOUNT_LABELS.wall;
    if (c.mountType === "plinth") return "С цоколем (" + (Math.round(Number(c.plinthHeight) || 100)) + " мм)";
    if (c.mountType === "legs") return "На опорах (" + (Math.round(Number(c.legsHeight) || 140)) + " мм)";
    return CABINET_MOUNT_LABELS[c.mountType] || CABINET_MOUNT_LABELS.wall;
  }

  var CABINET_SEC_TYPES = {
    hinged:  "Распашная",
    drawers: "Выдвижные ящики",
    flap:    "Откидная дверь",
    open:    "Открытая ниша"
  };

  var CABINET_COUNTER_LABELS = {
    none:         "Без накладки / столешницы",
    ldsp:         "ЛДСП в цвет корпуса (16 мм)",
    skif38:       "Столешница «Скиф» 38 мм",
    compact12_e1: "Компакт-плита 12 мм — Slotex E1",
    compact12_e2: "Компакт-плита 12 мм — Slotex E2",
    compact12_e3: "Компакт-плита 12 мм — Slotex E3",
    compact12_fs: "Компакт-плита 12 мм — Form & Style",
    stone:        "Искусственный камень (38 мм)"
  };

  function createCabinetSection(type, width, opts) {
    opts = opts || {};
    var t = CABINET_SEC_TYPES[type] ? type : "hinged";
    return {
      id: opts.id || uid(),
      type: t,
      width: Math.max(200, Math.min(4500, Math.round(Number(width) || 600))),
      doors: Math.max(1, Math.min(2, Math.floor(Number(opts.doors) || (width >= 700 ? 2 : 1)))),
      drawers: Math.max(1, Math.min(4, Math.floor(Number(opts.drawers) || 2))),
      drawerCols: Math.max(1, Math.min(6, Math.floor(Number(opts.drawerCols) || 1))),
      flapKind: (opts.flapKind === "bar") ? "bar" : "gaslift",
      shelves: Math.max(0, Math.min(4, Math.floor(Number(opts.shelves != null ? opts.shelves : (t === "open" ? 1 : 0)))))
    };
  }

  function defaultCabinet() {
    return {
      id: "c_default",
      kind: "cabinet",
      name: "ТВ-тумба подвесная 1800×450",
      mountType: "wall",
      plinthHeight: 100,
      legsHeight: 140,
      width: 1800,
      height: 450,
      depth: 420,
      sections: [
        createCabinetSection("hinged", 600, { id: "cs_1", doors: 1, shelves: 1 }),
        createCabinetSection("drawers", 600, { id: "cs_2", drawers: 2 }),
        createCabinetSection("flap", 600, { id: "cs_3", flapKind: "gaslift" })
      ],
      counterType: "none",
      sinkCutout: false,
      backlight: false,
      bodyMat: "uvadrev_plain",
      facadeMat: "uvadrev_plain",
      sameColor: true,
      drawerBrand: "firmax",
      hdf: true,
      waste: 15,
      cutKerf: 4,
      cutTrim: 10,
      cutGrainMode: "auto",
      useCutInPrice: false,
      deliveryCity: "",
      deliveryCustom: 0,
      customExtras: [],
      mountMode: "separate_10",
      mountFix: 5000
    };
  }

  function normalizeCabinet(c) {
    var def = defaultCabinet();
    if (!c || typeof c !== "object") return def;
    c.kind = "cabinet";
    if (!CABINET_MOUNT_LABELS[c.mountType]) c.mountType = "wall";
    if (c.plinthHeight == null || !isFinite(Number(c.plinthHeight))) c.plinthHeight = 100;
    else c.plinthHeight = Math.max(30, Math.min(250, Math.round(Number(c.plinthHeight))));
    c.legsHeight = Math.max(120, Math.min(150, Math.round(Number(c.legsHeight) || 140)));
    c.width = Math.max(400, Math.min(4500, Math.round(Number(c.width) || 1800)));
    c.height = Math.max(180, Math.min(1200, Math.round(Number(c.height) || 450)));
    c.depth = Math.max(250, Math.min(650, Math.round(Number(c.depth) || 420)));
    if (!CABINET_COUNTER_LABELS[c.counterType]) c.counterType = "none";
    c.sinkCutout = !!c.sinkCutout;
    c.backlight = !!c.backlight;
    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    if (validBody.indexOf(c.bodyMat) < 0) c.bodyMat = "uvadrev_plain";
    var validFac = validBody.concat(["film_plain", "film_milled", "enamel_plain", "enamel_milled", "glass_plain", "glass_rib"]);
    if (validFac.indexOf(c.facadeMat) < 0) c.facadeMat = c.bodyMat;
    c.sameColor = !!c.sameColor;
    if (["ball", "firmax", "blum"].indexOf(c.drawerBrand) < 0) c.drawerBrand = "firmax";
    c.hdf = (c.hdf !== false);
    if (c.waste == null || !isFinite(Number(c.waste))) c.waste = 15;
    c.waste = Math.max(0, Math.min(50, Number(c.waste)));
    if (c.cutKerf == null || !isFinite(Number(c.cutKerf))) c.cutKerf = 4;
    if (c.cutTrim == null || !isFinite(Number(c.cutTrim))) c.cutTrim = 10;
    if (!c.cutGrainMode) c.cutGrainMode = "auto";
    c.useCutInPrice = !!c.useCutInPrice;
    if (!Array.isArray(c.sections) || !c.sections.length) {
      c.sections = def.sections.map(function(s) { return clone(s); });
    } else {
      if (c.sections.length > 6) c.sections = c.sections.slice(0, 6);
      c.sections = c.sections.map(function(s) {
        return createCabinetSection(s && s.type, (s && s.width) || Math.round(c.width / c.sections.length), s || {});
      });
    }
    if (c.deliveryCity == null) c.deliveryCity = "";
    if (!isFinite(Number(c.deliveryCustom))) c.deliveryCustom = 0;
    if (!Array.isArray(c.customExtras)) c.customExtras = [];
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(c.mountMode) < 0) c.mountMode = "separate_10";
    if (!isFinite(Number(c.mountFix))) c.mountFix = 5000;
    if (typeof c.workshopNotes !== "string") c.workshopNotes = "";
    return c;
  }

  function equalizeCabinetSections(c) {
    normalizeCabinet(c);
    var n = c.sections.length;
    if (!n) return;
    var each = Math.floor(c.width / n / 10) * 10;
    var rem = c.width - each * n;
    for (var i = 0; i < n; i++) c.sections[i].width = each;
    var idx = 0;
    while (rem >= 10) { c.sections[idx].width += 10; rem -= 10; idx = (idx + 1) % n; }
    if (rem > 0) c.sections[0].width += rem;
  }

  function getCabinetCounterThick(counterType) {
    if (counterType === "ldsp") return 16;
    if (counterType === "skif38" || counterType === "stone") return 38;
    if (String(counterType || "").indexOf("compact12") === 0) return 12;
    return 0;
  }

  function cabinetGeo(c) {
    normalizeCabinet(c);
    var secs = c.sections;
    var sumSecW = secs.reduce(function(s, sc) { return s + sc.width; }, 0);
    var W = sumSecW > 0 ? sumSecW : c.width;
    var H = c.height;
    var D = c.depth;
    var hasPlinth = (c.mountType === "plinth");
    var hasBottom = (c.mountType !== "no_plinth_no_bottom");
    var plinthH = hasPlinth ? Math.max(30, Math.min(250, Math.round(Number(c.plinthHeight) || 100))) : 0;
    var baseH = hasPlinth ? plinthH : (c.mountType === "legs" ? c.legsHeight : 0);
    var counterH = getCabinetCounterThick(c.counterType);
    var totalH = H + baseH + counterH;
    var innerH = Math.max(80, H - (hasBottom ? 2 : 1) * CAB_THICK);
    var shelfD = Math.max(120, D - 20);

    var glassArea = 0, glassPerimM = 0, totalDoors = 0, totalHinges = 0;
    var totalDrawers = 0, totalFlaps = 0, flapGas = 0, flapBar = 0;
    var totalShelves = 0, openCount = 0, curX = 0, facNominalArea = 0;

    var secPlan = secs.map(function(sc, idx) {
      var leftDed = (idx === 0) ? CAB_THICK : (CAB_THICK / 2);
      var rightDed = (idx === secs.length - 1) ? CAB_THICK : (CAB_THICK / 2);
      var clearW = Math.max(100, Math.round(sc.width - leftDed - rightDed));
      var hasFacade = (sc.type !== "open");
      var secFacArea = hasFacade ? (sc.width * H) / 1e6 : 0;
      facNominalArea += secFacArea;
      if (sc.type === "hinged") {
        var dCnt = sc.doors === 2 ? 2 : 1;
        totalDoors += dCnt;
        totalHinges += dCnt * (H > 900 ? 3 : 2);
        if (sc.shelves > 0) totalShelves += sc.shelves;
        glassArea += secFacArea;
        glassPerimM += dCnt * 2 * ((sc.width / dCnt + H) / 1000);
      } else if (sc.type === "flap") {
        totalFlaps += 1; totalDoors += 1;
        totalHinges += (sc.width > 900 ? 3 : 2);
        if (sc.flapKind === "bar") flapBar++; else flapGas++;
        glassArea += secFacArea;
        glassPerimM += 2 * ((sc.width + H) / 1000);
      } else if (sc.type === "drawers") {
        var scCols = Math.max(1, Math.min(6, Math.floor(Number(sc.drawerCols) || 1)));
        totalDrawers += sc.drawers * scCols;
      } else if (sc.type === "open") {
        openCount++;
        if (sc.shelves > 0) totalShelves += sc.shelves;
      }
      var dCols = (sc.type === "drawers") ? Math.max(1, Math.min(6, Math.floor(Number(sc.drawerCols) || 1))) : 1;
      var colClearW = (sc.type === "drawers" && dCols > 1) ? Math.max(80, Math.round((clearW - (dCols - 1) * CAB_THICK) / dCols)) : clearW;
      var item = { idx: idx, xMm: curX, wMm: sc.width, clearW: clearW, colClearW: colClearW, shelfD: shelfD, type: sc.type, doors: sc.doors, drawers: sc.drawers, drawerCols: dCols, drawerTotal: sc.type === "drawers" ? (sc.drawers * dCols) : 0, flapKind: sc.flapKind, shelves: sc.shelves };
      curX += sc.width;
      return item;
    });

    var warnings = [];
    if (Math.abs(sumSecW - c.width) >= 2) warnings.push({ level: "warn", text: "Сумма ширин секций (" + sumSecW + " мм) отличается от общей ширины (" + c.width + " мм) — нажмите «Выровнять по W» или «Подогнать W»." });
    if (c.mountType === "wall" && H > 700) warnings.push({ level: "warn", text: "Подвесная тумба высотой " + H + " мм (> 700 мм) — убедитесь, что стена несущая и выдержит нагрузку." });
    if (c.mountType === "no_plinth_no_bottom" && totalDrawers > 0) warnings.push({ level: "warn", text: "Тумба без дна с выдвижными ящиками — оставьте нижний зазор фасада до пола (~10–15 мм), чтобы ящик не задевал пол." });
    if (c.sinkCutout && D < 380) warnings.push({ level: "warn", text: "Глубина " + D + " мм маловата под раковину и сифон (обычно от 400–500 мм)." });
    if (c.sinkCutout && totalDrawers > 0) warnings.push({ level: "warn", text: "Вырез под сифон в тумбе с ящиками — верхний ящик потребуется с П-образным вырезом." });
    secPlan.forEach(function(sp) {
      if (sp.type === "drawers" && sp.drawerCols > 1 && sp.colClearW < 180) {
        warnings.push({ level: "warn", text: "Секция С" + (sp.idx + 1) + ": узкие ящики по горизонтали (" + sp.colClearW + " мм в проёме) — увеличьте ширину или уменьшите кол-во в ряд." });
      }
      if (sp.type === "drawers" && sp.drawers > 1 && (innerH / sp.drawers) < 110) {
        warnings.push({ level: "warn", text: "Секция С" + (sp.idx + 1) + ": малая высота ряда ящиков (~" + Math.round(innerH / sp.drawers) + " мм) — уменьшите число рядов по вертикали или поднимите корпус." });
      }
    });

    return {
      W: W, H: H, D: D, baseH: baseH, plinthH: plinthH, hasPlinth: hasPlinth, hasBottom: hasBottom,
      counterH: counterH, totalH: totalH, innerH: innerH, shelfD: shelfD,
      facArea: facNominalArea, glassArea: glassArea, glassPerimM: glassPerimM,
      totalDoors: totalDoors, totalHinges: totalHinges, totalDrawers: totalDrawers,
      totalFlaps: totalFlaps, flapGas: flapGas, flapBar: flapBar,
      totalShelves: totalShelves, openCount: openCount,
      widthMismatch: Math.abs(sumSecW - c.width) >= 2, secPlan: secPlan, warnings: warnings
    };
  }

  function buildCabinetParts(c, g) {
    var bodyParts = [], facParts = [], drawerFacParts = [];
    function pushPart(arr, name, shortName, l, width, qty, cat, grainNote) {
      var ll = Math.max(10, Math.round(l)), ww = Math.max(10, Math.round(width)), q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grainNote });
    }
    pushPart(bodyParts, "Крышка тумбы", "Крышка", g.W, g.D, 1, "body", "вдоль ширины");
    if (g.hasBottom) pushPart(bodyParts, "Дно тумбы", "Дно", g.W, g.D, 1, "body", "вдоль ширины");
    pushPart(bodyParts, "Боковина тумбы", "Бок.", g.innerH, g.D, 2, "body", "вдоль высоты");
    if (g.secPlan.length > 1) pushPart(bodyParts, "Перегородка секции", "Перег.", g.innerH, g.D, g.secPlan.length - 1, "divider", "вдоль высоты");
    if (g.hasPlinth && g.plinthH > 0) {
      pushPart(bodyParts, "Планка цоколя (перед.)", "Цоколь", g.W, g.plinthH, 1, "plinth", "вдоль ширины");
      var supQty = Math.max(2, Math.floor(g.W / 900) + 1);
      pushPart(bodyParts, "Опора цоколя (попереч.)", "Оп.цок.", Math.max(100, g.D - 50), g.plinthH, supQty, "plinth", "вдоль глубины");
    }
    if (c.counterType === "ldsp") pushPart(bodyParts, "Накладка верх. (ЛДСП)", "Накл.в.", g.W, g.D, 1, "body", "вдоль ширины");
    g.secPlan.forEach(function(sp) {
      var tag = "С" + (sp.idx + 1);
      if (sp.type === "hinged") {
        if (sp.shelves > 0) pushPart(bodyParts, "Полка " + tag, "Пол." + tag, sp.clearW, g.shelfD, sp.shelves, "shelf", "вдоль ширины");
        var dCnt = sp.doors === 2 ? 2 : 1;
        pushPart(facParts, "Фасад " + tag, "Фас." + tag, Math.max(100, g.H - 4), Math.max(100, Math.round(sp.wMm / dCnt) - 4), dCnt, "facade", "вдоль высоты");
      } else if (sp.type === "flap") {
        pushPart(facParts, "Фасад откид. " + tag, "Отк." + tag, Math.max(100, g.H - 4), Math.max(100, sp.wMm - 4), 1, "facade", "вдоль ширины");
      } else if (sp.type === "drawers") {
        var drRows = sp.drawers;
        var drCols = sp.drawerCols || 1;
        var drTot = drRows * drCols;
        if (drCols > 1) {
          pushPart(bodyParts, "Перегородка между ящ. " + tag, "Пер.я." + tag, g.innerH, g.D, drCols - 1, "divider", "вдоль высоты");
        }
        var boxD = Math.max(200, Math.min(500, Math.round((g.D - 70) / 10) * 10));
        var boxH = Math.max(70, Math.min(180, Math.round((g.innerH / Math.max(1, drRows)) - 35)));
        var slideGap = c.drawerBrand === "ball" ? 26 : 42;
        var boxW = Math.max(80, (sp.colClearW || sp.clearW) - slideGap);
        pushPart(bodyParts, "Боковина ящика " + tag, "Б.ящ." + tag, boxD, boxH, drTot * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Перед./задн. стенка ящ. " + tag, "С.ящ." + tag, Math.max(60, boxW - 32), boxH, drTot * 2, "drawer", "вдоль ширины");
        var facW = Math.max(100, Math.round(sp.wMm / drCols) - 4);
        var facH = Math.max(60, Math.round(g.H / drRows) - 4);
        pushPart(facParts, "Фасад ящика " + tag, "Ф.ящ." + tag, facW, facH, drTot, "facade", "вдоль ширины");
        pushPart(drawerFacParts, "Фасад ящика " + tag, "Ф.ящ." + tag, facW, facH, drTot, "facade", "вдоль ширины");
      } else if (sp.type === "open" && sp.shelves > 0) {
        pushPart(bodyParts, "Полка ниши " + tag, "Пол." + tag, sp.clearW, g.shelfD, sp.shelves, "shelf", "вдоль ширины");
      }
    });
    function sumArea(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return { bodyParts: bodyParts, facParts: facParts, drawerFacParts: drawerFacParts, bodyArea: sumArea(bodyParts), facArea: sumArea(facParts), drawerFacArea: sumArea(drawerFacParts) };
  }

  function calcCabinet(c) {
    normalizeCabinet(c);
    var wp = state.prices.wardrobe;
    var kex = state.prices.kitchen.extras;
    var g = cabinetGeo(c);
    var pList = buildCabinetParts(c, g);
    var wasteMult = 1 + (c.waste / 100);
    var kerf = Math.max(0, Math.min(12, isFinite(Number(c.cutKerf)) ? Number(c.cutKerf) : 4));
    var trim = Math.max(0, Math.min(30, isFinite(Number(c.cutTrim)) ? Number(c.cutTrim) : 10));
    var grainMode = c.cutGrainMode || "auto";
    var useCutInPrice = !!c.useCutInPrice;

    var lines = [], total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(c.facadeMat) >= 0;
    var facIsGlass = (c.facadeMat === "glass_plain" || c.facadeMat === "glass_rib");
    var glassDrToBody = facIsGlass && pList.drawerFacParts && pList.drawerFacParts.length > 0;
    var effBodyParts = glassDrToBody ? pList.bodyParts.concat(pList.drawerFacParts) : pList.bodyParts;
    var effBodyArea = pList.bodyArea + (glassDrToBody ? pList.drawerFacArea : 0);
    var bodyFmt = getSheetFormat(c.bodyMat, wp);
    var facFmt = facIsLdsp ? getSheetFormat(c.facadeMat, wp) : null;

    var cutGroups = [];
    if (facIsLdsp && c.sameColor && c.bodyMat === c.facadeMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), c.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bodyPack = packSheets2D(effBodyParts, c.bodyMat, bodyFmt, kerf, trim, grainMode);
      bodyPack.groupTitle = glassDrToBody ? "Корпус ЛДСП (+ фасады ящиков)" : "Корпус ЛДСП";
      bodyPack.groupKey = "body";
      cutGroups.push(bodyPack);
      if (facIsLdsp && pList.facParts.length > 0) {
        var facPack = packSheets2D(pList.facParts, c.facadeMat, facFmt, kerf, trim, grainMode);
        facPack.groupTitle = "Фасад ЛДСП";
        facPack.groupKey = "facade";
        cutGroups.push(facPack);
      }
    }

    function sheetsWhole(grp, theoArea, fmtInfo) {
      if (theoArea <= 0 && grp.partsCount === 0) return { theoSheets: 0, mapSheets: 0, used: 0 };
      var theoSheets = Math.max(1, Math.ceil((theoArea * wasteMult) / fmtInfo.area));
      var mapSheets = Math.max(1, grp.sheetCount + (grp.unplaced.length > 0 ? Math.ceil((grp.unplacedArea * wasteMult) / fmtInfo.area) : 0));
      return { theoSheets: theoSheets, mapSheets: mapSheets, used: useCutInPrice ? mapSheets : theoSheets };
    }

    if (facIsLdsp && c.sameColor && c.bodyMat === c.facadeMat) {
      var combArea = (pList.bodyArea + pList.facArea) * wasteMult;
      var sc = sheetsWhole(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add("ЛДСП корпус + фасад (" + bodyFmt.label + (c.counterType === "ldsp" ? ", вкл. накладку" : "") + ")", sc.used + " л. (" + combArea.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sc.mapSheets + " л.") + ")", sc.used * wp[c.bodyMat]);
    } else {
      var bAreaW = effBodyArea * wasteMult;
      var sb = sheetsWhole(cutGroups[0], effBodyArea, bodyFmt);
      var bExtraNotes = [];
      if (c.counterType === "ldsp") bExtraNotes.push("вкл. накладку");
      if (glassDrToBody) bExtraNotes.push("вкл. фасады ящ.");
      add("ЛДСП корпус (" + bodyFmt.label + (bExtraNotes.length ? (", " + bExtraNotes.join(", ")) : "") + ")", sb.used + " л. (" + bAreaW.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sb.mapSheets + " л.") + ")", sb.used * wp[c.bodyMat]);
      if (g.facArea > 0) {
        if (facIsLdsp) {
          var fAreaW = pList.facArea * wasteMult;
          var sf = sheetsWhole(cutGroups[1], pList.facArea, facFmt);
          add("ЛДСП фасад (" + facFmt.label + ")", sf.used + " л. (" + fAreaW.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sf.mapSheets + " л.") + ")", sf.used * wp[c.facadeMat]);
        } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(c.facadeMat) >= 0) {
          add("Фасад (" + getWardrobeMatRu(c.facadeMat) + ")", g.facArea.toFixed(2) + " м²", Math.round(g.facArea * wp[c.facadeMat]));
        } else if (facIsGlass) {
          if (g.glassArea > 0) {
            add("Фасад (" + getWardrobeMatRu(c.facadeMat) + ")", g.glassArea.toFixed(2) + " м²", Math.round(g.glassArea * wp[c.facadeMat]));
            if (g.glassPerimM > 0) add("Металл. профиль фасада", g.glassPerimM.toFixed(2) + " м", Math.round(g.glassPerimM * wp.profilePerM));
          }
          if (glassDrToBody) {
            add("↳ Фасады ящиков: ЛДСП в цвет корпуса (" + bodyFmt.label + ")", "в ЛДСП (" + pList.drawerFacArea.toFixed(2) + " м²)", 0);
            if (g.glassArea <= 0) {
              g.warnings.push({ level: "warn", text: "Стеклянный фасад применяется к распашным и откидным дверям — для секций с ящиками учтены фасады ЛДСП в цвет корпуса." });
            }
          }
        }
      }
    }

    if (c.counterType === "skif38") {
      var topOpt = optimizeLinearCut([{ len: g.W }], kex.top1500, kex.top3000, kex.top4200, false);
      add("Столешница «Скиф» 38 мм (" + (g.W / 1000).toFixed(2) + " м)", topOpt.desc, topOpt.cost);
    } else if (String(c.counterType).indexOf("compact12_") === 0) {
      var ser = c.counterType.replace("compact12_", "");
      var c12Opt = optimizeCompact12Cut([{ len: g.W }], ser, kex, false);
      add(CABINET_COUNTER_LABELS[c.counterType] + " (" + (g.W / 1000).toFixed(2) + " м)", c12Opt.desc, c12Opt.cost);
    } else if (c.counterType === "stone") {
      var stRate = Number(kex.stonePerM) || 25000, lenM = g.W / 1000;
      add("Столешница искусственный камень", lenM.toFixed(2) + " м × " + fmt(stRate).replace(" ₽", "") + " ₽", Math.round(lenM * stRate));
    }

    if (g.totalHinges > 0) {
      var isGl = (c.facadeMat === "glass_plain" || c.facadeMat === "glass_rib");
      var hRate = isGl ? wp.hingeGlass : wp.hingeLdsp;
      var flapNote = g.totalFlaps > 0 ? (" · в т.ч. откидн.: " + (g.flapGas ? (g.flapGas + " газлифт") : "") + (g.flapGas && g.flapBar ? ", " : "") + (g.flapBar ? (g.flapBar + " барн.") : "")) : "";
      add("Петли (" + (isGl ? "стекло" : "ЛДСП") + flapNote + ")", g.totalHinges + " шт", g.totalHinges * hRate);
    }
    if (g.totalDrawers > 0) {
      var dRate = c.drawerBrand === "blum" ? (Number(kex.drawerBlum) || 9000) : (c.drawerBrand === "ball" ? (Number(wp.drawerBall) || 500) : (Number(wp.drawerFirmax) || 2500));
      var dName = c.drawerBrand === "blum" ? "Blum" : (c.drawerBrand === "ball" ? "шариковые" : "Firmax скрыт. монтажа");
      add("Ящики " + dName, g.totalDrawers + " шт", g.totalDrawers * dRate);
    }
    if (c.hdf) {
      var hdfArea = (g.W * g.H) / 1e6;
      add("Задняя стенка ХДФ", hdfArea.toFixed(2) + " м²", Math.round(hdfArea * wp.hdfPerM2));
    }
    if (c.backlight) {
      var blM = g.W / 1000, blRate = Number(kex.backlightPerM) || 4000;
      add("Подсветка снизу / в нише", blM.toFixed(2) + " м", Math.round(blM * blRate));
    }
    if (c.sinkCutout) {
      var sinkWork = (state.prices.extraWorks || []).find(function(x) { return x.id === "ew_cut_sink"; });
      add("Вырез под раковину / сифон (прайс)", "1 шт", sinkWork ? (Number(sinkWork.price) || 2000) : 2000);
    }

    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%" + (cg.unplaced.length ? ", не влезло " + cg.unplaced.length : "") + ")";
    }).join(" · ");
    add("↳ Монтаж / низ: " + getCabinetMountLabel(c) + " · общ. высота " + g.totalH + " мм", g.secPlan.length + " секц.", 0);
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(c, lines, total);
    return {
      lines: lines, exact: adj.total, rounded: adj.rounded,
      furnitureExact: adj.furnitureExact, furnitureRounded: adj.furnitureRounded, extrasSum: adj.extrasSum,
      mountSum: adj.mountSum, mountNote: adj.mountNote, deliverySum: adj.deliverySum, deliveryNote: adj.deliveryNote,
      geo: g, warnings: g.warnings, facIsLdsp: facIsLdsp, cutGroups: cutGroups, partList: pList,
      kerf: kerf, trim: trim, grainMode: grainMode, useCutInPrice: useCutInPrice
    };
  }

  function renderCabinetCutting(c, res) {
    renderCuttingSection({ kpis: "cCutKpis", alerts: "cCutAlerts", maps: "cCutMapsBox", tbody: "cPartsTableBody" }, res);
    var b = document.getElementById("cCutMapsBadge");
    if (b && res.cutGroups) {
      b.textContent = res.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0) + " л. · " + res.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.";
      b.className = "acc-badge on";
    }
  }

  function renderCabinetSvg(c, res) {
    var box = document.getElementById("cSvgFacade");
    if (!box) return;
    var g = res.geo;
    var sw = 520;
    var x0 = 26, y0 = 42, rightDim = 86;
    var bw = sw - x0 - rightDim;
    var wallHoverMm = (c.mountType === "wall") ? 180 : 0;
    var drawTotalMm = g.totalH + wallHoverMm;
    var scale = Math.min(bw / Math.max(400, g.W), 230 / Math.max(350, drawTotalMm));
    var wPx = Math.round(g.W * scale);
    var xStart = x0 + Math.round((bw - wPx) / 2);
    var counterPx = g.counterH > 0 ? Math.max(4, Math.round(g.counterH * scale)) : 0;
    var bodyPx = Math.max(42, Math.round(g.H * scale));
    var basePx = g.baseH > 0 ? Math.max(14, Math.round(g.baseH * scale)) : 0;
    var hoverPx = wallHoverMm > 0 ? Math.max(22, Math.round(wallHoverMm * scale)) : 0;
    var floorY = y0 + counterPx + bodyPx + basePx + hoverPx;
    var sh = floorY + 38;

    function drawVDim(x, yT, yB, lbl, col, bold) {
      var cl = col || "#334155";
      return '<line x1="' + x.toFixed(1) + '" y1="' + yT.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yB.toFixed(1) + '" stroke="' + cl + '" stroke-width="0.9"/>' +
        '<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yT + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yT - 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>' +
        '<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yB + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yB - 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>' +
        '<text x="' + (x + 5).toFixed(1) + '" y="' + ((yT + yB) / 2 + 3).toFixed(1) + '" font-size="8.2" font-weight="' + (bold ? "800" : "600") + '" fill="' + cl + '">' + lbl + '</text>';
    }

    var s = ['<svg viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">'];
    s.push('<text x="' + x0 + '" y="15" font-size="11" font-weight="700" fill="#312e81">' + esc(c.name || "Тумба") + ': ' + g.W + '×' + g.H + '×' + g.D + ' мм (' + getCabinetMountLabel(c) + ')</text>');

    // Верхний размер ширины
    s.push('<line x1="' + xStart + '" y1="' + (y0 - 11) + '" x2="' + (xStart + wPx) + '" y2="' + (y0 - 11) + '" stroke="#475569" stroke-width="0.9"/>');
    s.push('<line x1="' + xStart + '" y1="' + (y0 - 14) + '" x2="' + xStart + '" y2="' + (y0 - 8) + '" stroke="#475569" stroke-width="0.9"/>');
    s.push('<line x1="' + (xStart + wPx) + '" y1="' + (y0 - 14) + '" x2="' + (xStart + wPx) + '" y2="' + (y0 - 8) + '" stroke="#475569" stroke-width="0.9"/>');
    s.push('<text x="' + (xStart + wPx / 2).toFixed(1) + '" y="' + (y0 - 15) + '" font-size="8.5" font-weight="700" text-anchor="middle" fill="#334155">' + g.W + ' мм</text>');

    // Линия пола
    s.push('<line x1="' + (xStart - 16) + '" y1="' + floorY + '" x2="' + (xStart + wPx + 16) + '" y2="' + floorY + '" stroke="#334155" stroke-width="1.5"/>');

    var yBody = y0 + counterPx;
    var yBase = yBody + bodyPx;

    // Подсветка снизу корпуса
    if (c.backlight) {
      s.push('<rect x="' + (xStart + 4) + '" y="' + yBase + '" width="' + Math.max(8, wPx - 8) + '" height="5" rx="2" fill="#facc15" fill-opacity="0.72"/>');
    }

    // Единая столешница / накладка сверху
    if (counterPx > 0) {
      var ctFill = c.counterType === "ldsp" ? "#e2e8f0" : (c.counterType === "stone" ? "#f1f5f9" : "#cbd5e1");
      s.push('<rect x="' + (xStart - 2) + '" y="' + y0 + '" width="' + (wPx + 4) + '" height="' + counterPx + '" fill="' + ctFill + '" stroke="#1e293b" stroke-width="1.1"/>');
    }

    // Раковина + смеситель сверху при включённом вырезе под раковину
    if (c.sinkCutout) {
      var sinkW = Math.min(wPx * 0.42, 74);
      var sxMid = xStart + wPx / 2;
      s.push('<rect x="' + (sxMid - sinkW / 2).toFixed(1) + '" y="' + (y0 - 5) + '" width="' + sinkW.toFixed(1) + '" height="5" rx="1.5" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.1"/>');
      s.push('<path d="M ' + sxMid.toFixed(1) + ' ' + (y0 - 5) + ' L ' + sxMid.toFixed(1) + ' ' + (y0 - 15) + ' Q ' + sxMid.toFixed(1) + ' ' + (y0 - 19) + ' ' + (sxMid + 6).toFixed(1) + ' ' + (y0 - 16) + '" fill="none" stroke="#0f172a" stroke-width="1.5" stroke-linecap="round"/>');
    }

    // Корпус тумбы и секции
    var isGlFac = (c.facadeMat === "glass_plain" || c.facadeMat === "glass_rib");
    if (g.hasBottom) {
      s.push('<rect x="' + xStart + '" y="' + yBody + '" width="' + wPx + '" height="' + bodyPx + '" fill="#eef2ff" stroke="#312e81" stroke-width="1.6"/>');
    } else {
      s.push('<rect x="' + xStart + '" y="' + yBody + '" width="' + wPx + '" height="' + bodyPx + '" fill="#eef2ff" stroke="none"/>');
      s.push('<polyline points="' + xStart + ',' + yBase + ' ' + xStart + ',' + yBody + ' ' + (xStart + wPx) + ',' + yBody + ' ' + (xStart + wPx) + ',' + yBase + '" fill="none" stroke="#312e81" stroke-width="1.7"/>');
      s.push('<line x1="' + (xStart - 6) + '" y1="' + yBase + '" x2="' + (xStart + wPx + 6) + '" y2="' + yBase + '" stroke="#64748b" stroke-width="1.3" stroke-dasharray="5,3"/>');
    }

    g.secPlan.forEach(function(sp) {
      var sx = xStart + sp.xMm * scale;
      var swPx = sp.wMm * scale;

      if (sp.type === "open") {
        s.push('<rect x="' + (sx + 1.5).toFixed(1) + '" y="' + (yBody + 1.5).toFixed(1) + '" width="' + Math.max(4, swPx - 3).toFixed(1) + '" height="' + Math.max(6, bodyPx - 3).toFixed(1) + '" fill="#f8fafc" stroke="#475569" stroke-width="1"/>');
        if (c.backlight) {
          s.push('<line x1="' + (sx + 3).toFixed(1) + '" y1="' + (yBody + 3.5).toFixed(1) + '" x2="' + (sx + swPx - 3).toFixed(1) + '" y2="' + (yBody + 3.5).toFixed(1) + '" stroke="#f59e0b" stroke-width="2"/>');
        }
        for (var si = 1; si <= sp.shelves; si++) {
          var sy = yBody + (bodyPx * si) / (sp.shelves + 1);
          s.push('<line x1="' + (sx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (sx + swPx - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#334155" stroke-width="1.4"/>');
        }
        if (swPx >= 28) {
          s.push('<text x="' + (sx + swPx / 2).toFixed(1) + '" y="' + (yBody + bodyPx / 2 + 2.5).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#64748b">ниша</text>');
        }
      } else if (sp.type === "drawers") {
        var drRows = sp.drawers;
        var drCols = sp.drawerCols || 1;
        var dW = swPx / drCols;
        var dH = bodyPx / drRows;
        var drIdxNum = 0;
        for (var ri = 0; ri < drRows; ri++) {
          var dy = yBody + ri * dH;
          for (var ci = 0; ci < drCols; ci++) {
            drIdxNum++;
            var dx = sx + ci * dW;
            s.push('<rect x="' + (dx + 0.8).toFixed(1) + '" y="' + (dy + 0.8).toFixed(1) + '" width="' + Math.max(4, dW - 1.6).toFixed(1) + '" height="' + Math.max(5, dH - 1.6).toFixed(1) + '" fill="#eef2ff" stroke="#4338ca" stroke-width="1.1"/>');
            if (dW >= 16 && dH >= 10) {
              var hw = Math.min(dW * 0.34, 18);
              var hy = dy + Math.min(6, dH * 0.28);
              s.push('<line x1="' + (dx + (dW - hw) / 2).toFixed(1) + '" y1="' + hy.toFixed(1) + '" x2="' + (dx + (dW + hw) / 2).toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#312e81" stroke-width="1.4" stroke-linecap="round"/>');
            }
            if (dW >= 24 && dH >= 14) {
              s.push('<text x="' + (dx + dW / 2).toFixed(1) + '" y="' + (dy + dH * 0.68 + 2).toFixed(1) + '" font-size="6.3" font-weight="700" text-anchor="middle" fill="#4338ca">ящ. ' + drIdxNum + '</text>');
            }
          }
        }
        if (drCols > 1 && swPx >= 36) {
          for (var dv = 1; dv < drCols; dv++) {
            var dvX = sx + dv * dW;
            s.push('<line x1="' + dvX.toFixed(1) + '" y1="' + (yBody + 1).toFixed(1) + '" x2="' + dvX.toFixed(1) + '" y2="' + (yBase - 1).toFixed(1) + '" stroke="#312e81" stroke-width="1.1" stroke-dasharray="2,2"/>');
          }
        }
      } else if (sp.type === "flap") {
        var fFill = isGlFac ? "#fef3c7" : "#e0e7ff";
        s.push('<rect x="' + (sx + 0.8).toFixed(1) + '" y="' + (yBody + 0.8).toFixed(1) + '" width="' + Math.max(4, swPx - 1.6).toFixed(1) + '" height="' + Math.max(6, bodyPx - 1.6).toFixed(1) + '" fill="' + fFill + '" stroke="' + (isGlFac ? "#1e293b" : "#4338ca") + '" stroke-width="1.2"/>');
        // Пунктир откидывания вниз
        s.push('<polyline points="' + (sx + 2).toFixed(1) + ',' + (yBody + bodyPx - 2).toFixed(1) + ' ' + (sx + swPx / 2).toFixed(1) + ',' + (yBody + 3).toFixed(1) + ' ' + (sx + swPx - 2).toFixed(1) + ',' + (yBody + bodyPx - 2).toFixed(1) + '" fill="none" stroke="#6366f1" stroke-width="0.9" stroke-dasharray="3,2"/>');
        var fhw = Math.min(swPx * 0.34, 18);
        s.push('<line x1="' + (sx + (swPx - fhw) / 2).toFixed(1) + '" y1="' + (yBody + 5.5).toFixed(1) + '" x2="' + (sx + (swPx + fhw) / 2).toFixed(1) + '" y2="' + (yBody + 5.5).toFixed(1) + '" stroke="#312e81" stroke-width="1.4" stroke-linecap="round"/>');
        if (swPx >= 30) {
          s.push('<text x="' + (sx + swPx / 2).toFixed(1) + '" y="' + (yBody + bodyPx * 0.65).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#312e81">' + (sp.flapKind === "bar" ? "барный" : "газлифт") + '</text>');
        }
      } else {
        // Распашная (1 или 2 створки)
        var dN = sp.doors === 2 ? 2 : 1;
        var dw = swPx / dN;
        var hFill = isGlFac ? "#fef3c7" : "#eef2ff";
        for (var j = 0; j < dN; j++) {
          var dx = sx + j * dw;
          s.push('<rect x="' + (dx + 0.8).toFixed(1) + '" y="' + (yBody + 0.8).toFixed(1) + '" width="' + Math.max(4, dw - 1.6).toFixed(1) + '" height="' + Math.max(6, bodyPx - 1.6).toFixed(1) + '" fill="' + hFill + '" stroke="' + (isGlFac ? "#1e293b" : "#4338ca") + '" stroke-width="1.15"/>');
          if (dw >= 14) {
            var hx = (dN === 1) ? (dx + dw - 5) : (j === 0 ? (dx + dw - 4.5) : (dx + 4.5));
            var hy = yBody + Math.min(14, bodyPx * 0.35);
            s.push('<line x1="' + hx.toFixed(1) + '" y1="' + (hy - 5).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (hy + 5).toFixed(1) + '" stroke="#312e81" stroke-width="1.4" stroke-linecap="round"/>');
          }
        }
        if (swPx >= 26) {
          s.push('<text x="' + (sx + swPx / 2).toFixed(1) + '" y="' + (yBody + bodyPx / 2 + 3).toFixed(1) + '" font-size="6.5" font-weight="700" text-anchor="middle" fill="#4338ca">' + (dN === 2 ? "2 ств." : "1 ств.") + '</text>');
        }
      }

      // Подпись ширины секции под полом
      if (swPx >= 20) {
        s.push('<text x="' + (sx + swPx / 2).toFixed(1) + '" y="' + (floorY + 13) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#312e81">' + sp.wMm + '</text>');
        s.push('<text x="' + (sx + swPx / 2).toFixed(1) + '" y="' + (floorY + 23) + '" font-size="6.2" text-anchor="middle" fill="#64748b">С' + (sp.idx + 1) + '</text>');
      }
    });

    // Цоколь / ножки / подвес
    if (c.mountType === "plinth") {
      s.push('<rect x="' + (xStart + 3) + '" y="' + yBase + '" width="' + Math.max(8, wPx - 6) + '" height="' + basePx + '" fill="#94a3b8" stroke="#334155" stroke-width="1"/>');
      if (basePx >= 11 && wPx >= 70) s.push('<text x="' + (xStart + wPx / 2) + '" y="' + (yBase + basePx / 2 + 2.4).toFixed(1) + '" font-size="6.5" font-weight="700" text-anchor="middle" fill="#0f172a">цоколь ' + g.plinthH + ' мм</text>');
    } else if (c.mountType === "legs") {
      var legCount = g.W >= 2400 ? 4 : (g.W >= 1400 ? 3 : 2);
      for (var li = 0; li < legCount; li++) {
        var lx = xStart + 10 + ((wPx - 20) * li) / Math.max(1, legCount - 1);
        s.push('<rect x="' + (lx - 2.5).toFixed(1) + '" y="' + yBase + '" width="5" height="' + basePx + '" rx="1" fill="#334155"/>');
      }
    } else if (c.mountType === "no_plinth_no_bottom") {
      s.push('<text x="' + (xStart + wPx / 2).toFixed(1) + '" y="' + (floorY + 33) + '" font-size="6.5" font-weight="600" text-anchor="middle" fill="#64748b">без цоколя и без дна (боковины на пол)</text>');
    } else if (c.mountType === "no_plinth_bottom") {
      s.push('<text x="' + (xStart + wPx / 2).toFixed(1) + '" y="' + (floorY + 33) + '" font-size="6.5" font-weight="600" text-anchor="middle" fill="#64748b">без цоколя (дном на пол)</text>');
    } else {
      s.push('<text x="' + (xStart + wPx / 2).toFixed(1) + '" y="' + (floorY - hoverPx / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="600" text-anchor="middle" fill="#64748b">подвесная (над полом)</text>');
    }

    // Вертикальная размерная цепочка справа
    var vx1 = xStart + wPx + 10, vx2 = xStart + wPx + 46;
    s.push('<line x1="' + (xStart + wPx) + '" y1="' + y0 + '" x2="' + (vx2 + 3) + '" y2="' + y0 + '" stroke="#94a3b8" stroke-width="0.6"/>');
    s.push('<line x1="' + (xStart + wPx) + '" y1="' + yBase + '" x2="' + (vx2 + 3) + '" y2="' + yBase + '" stroke="#94a3b8" stroke-width="0.6"/>');
    if (counterPx > 0) {
      s.push('<line x1="' + (xStart + wPx) + '" y1="' + yBody + '" x2="' + (vx1 + 3) + '" y2="' + yBody + '" stroke="#94a3b8" stroke-width="0.6"/>');
      s.push(drawVDim(vx1, y0, yBody, String(g.counterH), "#0f172a", false));
    }
    s.push(drawVDim(vx1, yBody, yBase, String(g.H), "#4338ca", true));
    if (basePx > 0) {
      s.push('<line x1="' + (xStart + wPx) + '" y1="' + floorY + '" x2="' + (vx2 + 3) + '" y2="' + floorY + '" stroke="#94a3b8" stroke-width="0.6"/>');
      s.push(drawVDim(vx1, yBase, floorY, String(g.baseH), "#475569", false));
      s.push(drawVDim(vx2, y0, floorY, String(g.totalH), "#0f172a", true));
    } else if (counterPx > 0) {
      s.push(drawVDim(vx2, y0, yBase, String(g.totalH), "#0f172a", true));
    }

    s.push('</svg>');
    box.innerHTML = s.join("");
    if (typeof renderCabinet3DSvg === "function") renderCabinet3DSvg(c, res, "cSvg3D");
  }

  function buildCabinetWaText(cObj) {
    var c = normalizeCabinet(cObj || state.curC);
    var r = calcCabinet(c);
    var g = r.geo;
    var mDesc = getCabinetMountLabel(c);
    var secDesc = g.secPlan.map(function(sp) {
      if (sp.type === "drawers") return (sp.drawerCols > 1 ? (sp.drawers === 1 ? (sp.drawerCols + " ящ. в ряд") : ((sp.drawers * sp.drawerCols) + " ящ. (" + sp.drawers + "×" + sp.drawerCols + ")")) : (sp.drawers + " ящ."));
      if (sp.type === "flap") return "откидн. (" + (sp.flapKind === "bar" ? "барн." : "газлифт") + ")";
      if (sp.type === "open") return "ниша" + (sp.shelves ? (" " + sp.shelves + " пол.") : "");
      return "расп. " + sp.doors + " ств.";
    }).join(" + ");
    var linesWa = [
      "Цена: " + fmt(r.rounded),
      "Тумба: " + g.W + "×" + g.H + "×" + g.D + " мм (" + mDesc + ")",
      "Корпус: " + getWardrobeMatRu(c.bodyMat) + " | Фасад: " + getWardrobeMatRu(c.facadeMat),
      "Секции (" + g.secPlan.length + "): " + secDesc
    ];
    if (c.counterType !== "none") linesWa.push("Столешница: " + (CABINET_COUNTER_LABELS[c.counterType] || c.counterType));
    var opts = [];
    if (c.sinkCutout) opts.push("вырез под раковину/сифон");
    if (c.backlight) opts.push("подсветка");
    if (opts.length) linesWa.push("Опции: " + opts.join(", "));
    linesWa.push(r.mountNote);
    if (r.deliveryNote) linesWa.push(r.deliveryNote + " (без грузчиков)");
    return linesWa.join("\n");
  }

  function renderCabinetPrintHeader(c, r) {
    var el = document.getElementById("cPrintHeader");
    if (!el) return;
    var g = r.geo;
    var today = new Date().toLocaleDateString("ru-RU");
    el.innerHTML =
      '<div class="kp-header">' +
        '<div class="kp-header-top">' +
          '<div><h1 class="kp-title">' + esc(c.name || "Коммерческое предложение — Тумба") + '</h1><div class="mod-meta">Коммерческое предложение на изготовление корпусной мебели</div></div>' +
          '<div class="kp-date">Дата: ' + today + '<br>Срок действия: 14 дней</div>' +
        '</div>' +
        '<div class="kp-specs">' +
          '<div><strong>Габариты:</strong> ' + g.W + ' × ' + g.H + ' × ' + g.D + ' мм (общ. выс. ' + g.totalH + ' мм)</div>' +
          '<div><strong>Монтаж:</strong> ' + esc(getCabinetMountLabel(c)) + '</div>' +
          '<div><strong>Корпус / фасад:</strong> ' + esc(getWardrobeMatRu(c.bodyMat) + " / " + getWardrobeMatRu(c.facadeMat)) + '</div>' +
          '<div><strong>Секции:</strong> ' + g.secPlan.length + ' шт · ящиков: ' + g.totalDrawers + ' · створок: ' + g.totalDoors + '</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(r.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(r.mountNote + (r.deliveryNote ? (' · ' + r.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
  }

  function rebuildCabinetSectionsDom(c) {
    var listEl = document.getElementById("cSectionsList");
    if (!listEl) return;
    var secs = c.sections || [];
    listEl.innerHTML = secs.map(function(sc, idx) {
      var isH = sc.type === "hinged", isD = sc.type === "drawers", isF = sc.type === "flap", isO = sc.type === "open";
      return '<div class="c-sec-card" data-cs-card="' + idx + '">' +
        '<div class="w-mod-head">' +
          '<div class="w-mod-title" style="color:#312e81;"><span class="w-mod-badge">С' + (idx + 1) + '</span><span>Секция ' + (idx + 1) + '</span></div>' +
          '<div class="w-mod-actions">' +
            '<button class="btn btn-sm" type="button" data-cs-move="' + idx + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + '>←</button>' +
            '<button class="btn btn-sm" type="button" data-cs-move="' + idx + '" data-dir="1"' + (idx === secs.length - 1 ? ' disabled' : '') + '>→</button>' +
            '<button class="btn btn-sm btn-danger" type="button" data-cs-del="' + idx + '"' + (secs.length <= 1 ? ' disabled' : '') + '>×</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-mod-grid">' +
          '<div class="field"><label>Тип секции</label><select data-cs-idx="' + idx + '" data-cs-field="type">' +
            '<option value="hinged"' + (isH ? ' selected' : '') + '>Распашная</option>' +
            '<option value="drawers"' + (isD ? ' selected' : '') + '>Выдвижные ящики</option>' +
            '<option value="flap"' + (isF ? ' selected' : '') + '>Откидная дверь</option>' +
            '<option value="open"' + (isO ? ' selected' : '') + '>Открытая ниша</option>' +
          '</select></div>' +
          '<div class="field"><label>Ширина (мм)</label><input type="number" inputmode="numeric" min="200" max="4500" step="10" data-cs-idx="' + idx + '" data-cs-field="width" value="' + sc.width + '"></div>' +
          '<div class="field" data-cs-doors-w="' + idx + '" style="display:' + (isH ? 'flex' : 'none') + ';"><label>Створок</label><select data-cs-idx="' + idx + '" data-cs-field="doors">' +
            '<option value="1"' + (sc.doors === 1 ? ' selected' : '') + '>1 створка</option>' +
            '<option value="2"' + (sc.doors === 2 ? ' selected' : '') + '>2 створки</option>' +
          '</select></div>' +
          '<div class="field" data-cs-drawers-w="' + idx + '" style="display:' + (isD ? 'flex' : 'none') + ';"><label>Рядов (верт.)</label><select data-cs-idx="' + idx + '" data-cs-field="drawers">' +
            [1, 2, 3, 4].map(function(n) { return '<option value="' + n + '"' + (sc.drawers === n ? ' selected' : '') + '>' + n + (n === 1 ? ' ряд' : ' ряда') + '</option>'; }).join("") +
          '</select></div>' +
          '<div class="field" data-cs-drcols-w="' + idx + '" style="display:' + (isD ? 'flex' : 'none') + ';"><label>В ряд (гориз.)</label><select data-cs-idx="' + idx + '" data-cs-field="drawerCols">' +
            [1, 2, 3, 4, 5, 6].map(function(n) { return '<option value="' + n + '"' + ((sc.drawerCols || 1) === n ? ' selected' : '') + '>' + n + ' в ряд</option>'; }).join("") +
          '</select></div>' +
          '<div class="field" data-cs-flap-w="' + idx + '" style="display:' + (isF ? 'flex' : 'none') + ';"><label>Механизм</label><select data-cs-idx="' + idx + '" data-cs-field="flapKind">' +
            '<option value="gaslift"' + (sc.flapKind !== "bar" ? ' selected' : '') + '>Газлифт</option>' +
            '<option value="bar"' + (sc.flapKind === "bar" ? ' selected' : '') + '>Барный</option>' +
          '</select></div>' +
          '<div class="field" data-cs-shelves-w="' + idx + '" style="display:' + ((isH || isO) ? 'flex' : 'none') + ';"><label>Полок</label><input type="number" inputmode="numeric" min="0" max="4" step="1" data-cs-idx="' + idx + '" data-cs-field="shelves" value="' + sc.shelves + '"></div>' +
        '</div>' +
      '</div>';
    }).join("");
    listEl.setAttribute("data-cab-id", c.id || "");
  }

  function updateCabinetOutputs(c) {
    var r = calcCabinet(c);
    var g = r.geo;
    var sumW = c.sections.reduce(function(s, sc) { return s + sc.width; }, 0);
    var diff = c.width - sumW;
    var statEl = document.getElementById("cSecStat");
    if (statEl) statEl.textContent = sumW + " / " + c.width + " мм (" + (diff === 0 ? "ровно" : (diff > 0 ? "остаток " + diff + " мм" : "перебор " + Math.abs(diff) + " мм")) + ")";
    var barEl = document.getElementById("cSecBar");
    if (barEl) {
      barEl.style.width = Math.min(100, Math.round((sumW / Math.max(1, c.width)) * 100)) + "%";
      barEl.className = "bar-fill" + (diff < 0 ? " err" : (diff > 0 ? " warn" : ""));
    }

    var geoEl = document.getElementById("cGeoSummary");
    if (geoEl) {
      geoEl.textContent = "Корпус: " + g.W + "×" + g.H + "×" + g.D + " мм · " + getCabinetMountLabel(c) + " · общ. высота: " + g.totalH + " мм · " + g.secPlan.length + " секц. · ящиков: " + g.totalDrawers + " · створок: " + g.totalDoors;
    }

    document.getElementById("cAlertsBox").innerHTML = (r.warnings || []).map(function(wr) {
      return '<div class="alert-item ' + wr.level + '">' + esc(wr.text) + '</div>';
    }).join("");

    document.getElementById("cTotalVal").textContent = fmt(r.rounded);
    document.getElementById("cExactText").textContent = "точно: " + fmt(r.exact) + " · " + r.mountNote;

    var cExB = document.getElementById("cExtrasBadge");
    if (cExB) {
      var p = [];
      if (r.deliverySum > 0) p.push("Дост.");
      if ((c.customExtras || []).length) p.push("+" + c.customExtras.length + " доп.");
      if (c.mountMode === "include_10" || c.mountMode === "include_fix") p.push("Монтаж вкл.");
      else if (c.mountMode === "none") p.push("Без монтажа");
      var on = (r.deliverySum > 0 || (c.customExtras || []).length > 0 || c.mountMode !== "separate_10");
      cExB.textContent = p.length ? p.join(" · ") : "Монтаж +10%";
      cExB.className = "acc-badge" + (on ? " on" : "");
    }

    document.getElementById("cEstimateBody").innerHTML = r.lines.map(function(l) {
      var isSub = l.name.indexOf("↳") === 0;
      var isZero = (!isSub && Number(l.sum) === 0);
      var trCls = isSub ? ' class="est-sub-row"' : (isZero ? ' class="est-zero-row"' : '');
      return '<tr' + trCls + (isSub ? ' style="color:#475569;font-size:11.5px;background:#f8fafc;"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isSub ? '—' : fmt(l.sum)) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800;background:#eef2ff;"><td>Итого (округл. мебели + точные допы)</td><td class="num"></td><td class="num">' + fmt(r.rounded) + '</td></tr>';

    setValIfIdle("cCutKerf", r.kerf);
    setValIfIdle("cCutTrim", r.trim);
    var gmEl = document.getElementById("cCutGrainMode"); if (gmEl) gmEl.value = r.grainMode;
    var ucpEl = document.getElementById("cUseCutInPrice"); if (ucpEl) ucpEl.checked = !!r.useCutInPrice;
    renderCabinetSvg(c, r);
    renderCabinetCutting(c, r);
    renderCabinetPrintHeader(c, r);

    var s1 = document.getElementById("cStep1Sum");
    if (s1) s1.textContent = g.W + "×" + g.H + "×" + g.D + " мм · " + getCabinetMountLabel(c);
    var s2 = document.getElementById("cStep2Sum");
    if (s2) s2.textContent = g.secPlan.length + " секц. · ящ. " + g.totalDrawers + " · ств. " + g.totalDoors + (c.counterType !== "none" ? " · столешн." : "");

    if (typeof syncWorkshopNotesUI === "function") syncWorkshopNotesUI("c", c);
    document.querySelectorAll('#cDimSteppers [data-preset-target="cHeight"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(c.height));
    });
    if (state.mode === "cabinet") {
      updateMobileStickyBar(fmt(r.rounded), g.W + "×" + g.H + " мм ▾");
    }
    renderCalcLeadBrief("cabinet");
    recordHistorySnapshot("cabinet", c);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderCabinet(rebuildSecs) {
    refreshDynamicPriceLabels();
    var c = normalizeCabinet(state.curC);
    setValIfIdle("cName", c.name || "");
    document.getElementById("cMountType").value = c.mountType;
    var plCfg = document.getElementById("cPlinthCfg"); if (plCfg) plCfg.style.display = (c.mountType === "plinth") ? "flex" : "none";
    setValIfIdle("cPlinthHeight", c.plinthHeight);
    var plPre = document.getElementById("cPlinthPreset"); if (plPre) plPre.value = CAB_PLINTH_PRESETS.indexOf(c.plinthHeight) >= 0 ? String(c.plinthHeight) : "custom";
    document.getElementById("cLegsHWrap").style.display = (c.mountType === "legs") ? "flex" : "none";
    setValIfIdle("cLegsHeight", c.legsHeight);
    setValIfIdle("cWidth", c.width);
    setValIfIdle("cHeight", c.height);
    setValIfIdle("cDepth", c.depth);
    document.getElementById("cCounterType").value = c.counterType;
    document.getElementById("cSinkCutout").checked = !!c.sinkCutout;
    document.getElementById("cBacklight").checked = !!c.backlight;
    document.getElementById("cBodyMat").value = c.bodyMat;
    document.getElementById("cFacadeMat").value = c.facadeMat;
    document.getElementById("cSameColor").checked = !!c.sameColor;
    document.getElementById("cDrawerBrand").value = c.drawerBrand;
    document.getElementById("cHdf").checked = !!c.hdf;
    setValIfIdle("cWaste", c.waste);
    populateDeliverySelect("cDeliveryCity", c.deliveryCity || "", true);
    document.getElementById("cDeliveryCustomWrap").style.display = (c.deliveryCity === "__custom__") ? "flex" : "none";
    setValIfIdle("cDeliveryCustom", Number(c.deliveryCustom) || 0);
    if (!document.getElementById("cWorkPresetSelect").options.length) populateExtraWorksSelect("cWorkPresetSelect");
    document.getElementById("cMountMode").value = c.mountMode || "separate_10";
    document.getElementById("cMountFixWrap").style.display = (c.mountMode === "include_fix") ? "flex" : "none";
    setValIfIdle("cMountFix", Number(c.mountFix) || 5000);
    renderExtrasListDom("cExtrasList", c.customExtras, "c");

    var listEl = document.getElementById("cSectionsList");
    var needReb = (rebuildSecs === true) ||
      (listEl.children.length !== c.sections.length) ||
      (listEl.getAttribute("data-cab-id") !== (c.id || ""));
    if (needReb) rebuildCabinetSectionsDom(c);

    updateCabinetOutputs(c);
  }

  function syncCabinet(changedId) {
    var c = normalizeCabinet(state.curC);
    c.name = document.getElementById("cName").value;
    c.mountType = document.getElementById("cMountType").value || "wall";
    var phN = parseOptNum(document.getElementById("cPlinthHeight")); if (phN !== null && phN >= 30) c.plinthHeight = Math.min(250, Math.round(phN));
    var lh = parseOptNum(document.getElementById("cLegsHeight"));
    if (lh !== null && lh >= 120) c.legsHeight = Math.min(150, Math.round(lh));
    var wN = parseOptNum(document.getElementById("cWidth"));
    if (wN !== null && wN >= 400) c.width = Math.min(4500, Math.round(wN));
    var hN = parseOptNum(document.getElementById("cHeight"));
    if (hN !== null && hN >= 180) c.height = Math.min(1200, Math.round(hN));
    var dN = parseOptNum(document.getElementById("cDepth"));
    if (dN !== null && dN >= 250) c.depth = Math.min(650, Math.round(dN));
    c.counterType = document.getElementById("cCounterType").value || "none";
    c.sinkCutout = document.getElementById("cSinkCutout").checked;
    c.backlight = document.getElementById("cBacklight").checked;

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    var newBody = document.getElementById("cBodyMat").value;
    var newFac = document.getElementById("cFacadeMat").value;
    var newSame = document.getElementById("cSameColor").checked;

    if (newSame) {
      if (changedId === "cBodyMat" || changedId === "cSameColor") {
        newFac = newBody;
      } else if (changedId === "cFacadeMat") {
        if (validBody.indexOf(newFac) >= 0) newBody = newFac;
        else newSame = false;
      }
    }
    c.bodyMat = newBody;
    c.facadeMat = newFac;
    c.sameColor = newSame;
    c.drawerBrand = document.getElementById("cDrawerBrand").value || "firmax";
    c.hdf = document.getElementById("cHdf").checked;
    var waN = parseOptNum(document.getElementById("cWaste"));
    if (waN !== null && waN >= 0) c.waste = Math.min(50, waN);
    var kerfN = parseOptNum(document.getElementById("cCutKerf")); if (kerfN !== null && kerfN >= 0) c.cutKerf = Math.min(12, kerfN);
    var trimN = parseOptNum(document.getElementById("cCutTrim")); if (trimN !== null && trimN >= 0) c.cutTrim = Math.min(30, trimN);
    var gmS = document.getElementById("cCutGrainMode"); if (gmS) c.cutGrainMode = gmS.value || "auto";
    var ucS = document.getElementById("cUseCutInPrice"); if (ucS) c.useCutInPrice = ucS.checked;
    c.deliveryCity = document.getElementById("cDeliveryCity").value || "";
    var dcN = parseOptNum(document.getElementById("cDeliveryCustom"));
    if (dcN !== null) c.deliveryCustom = Math.max(0, Math.round(dcN));
    c.mountMode = document.getElementById("cMountMode").value || "separate_10";
    var mfN = parseOptNum(document.getElementById("cMountFix"));
    if (mfN !== null) c.mountFix = Math.max(0, Math.round(mfN));
    renderCabinet(false);
  }

  function addCabinetExtra(kind, name, qty, price) {
    normalizeCabinet(state.curC);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curC.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderCabinet(false);
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }

  function initCabinetEvents() {
    ["cName", "cMountType", "cPlinthHeight", "cLegsHeight", "cCutKerf", "cCutTrim", "cCutGrainMode", "cUseCutInPrice", "cWidth", "cHeight", "cDepth", "cCounterType", "cSinkCutout", "cBacklight",
     "cBodyMat", "cFacadeMat", "cSameColor", "cDrawerBrand", "cHdf", "cWaste",
     "cDeliveryCity", "cDeliveryCustom", "cMountMode", "cMountFix"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function() { syncCabinet(id); });
      el.addEventListener("change", function() { syncCabinet(id); });
    });

    var C_BLUR_RULES = {
      cWidth:      { prop: "width",      def: 1800, min: 400, max: 4500, isInt: true },
      cHeight:     { prop: "height",     def: 450,  min: 180, max: 1200, isInt: true },
      cDepth:      { prop: "depth",      def: 420,  min: 250, max: 650,  isInt: true },
      cPlinthHeight:{ prop: "plinthHeight", def: 100, min: 30, max: 250, isInt: true },
      cLegsHeight: { prop: "legsHeight", def: 140,  min: 120, max: 150,  isInt: true },
      cCutKerf: { prop: "cutKerf", def: 4, min: 0, max: 12, isInt: false },
      cCutTrim: { prop: "cutTrim", def: 10, min: 0, max: 30, isInt: false },
      cWaste:      { prop: "waste",      def: 15,   min: 0,   max: 50,   isInt: false }
    };
    Object.keys(C_BLUR_RULES).forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("blur", function() {
        var r = C_BLUR_RULES[id];
        var n = parseOptNum(el);
        var v = (n === null) ? r.def : Math.max(r.min, Math.min(r.max, r.isInt ? Math.round(n) : n));
        state.curC[r.prop] = v;
        el.value = v;
        renderCabinet(false);
      });
    });

    document.getElementById("cAddSecBtn").addEventListener("click", function() {
      var c = normalizeCabinet(state.curC);
      if (c.sections.length >= 6) { toast("Максимум 6 секций"); return; }
      c.sections.push(createCabinetSection("hinged", 500, { doors: 1, shelves: 1 }));
      equalizeCabinetSections(c);
      renderCabinet(true);
    });
    document.getElementById("cEqualizeSecsBtn").addEventListener("click", function() {
      equalizeCabinetSections(state.curC);
      renderCabinet(true);
      toast("Секции выровнены по " + state.curC.width + " мм");
    });
    document.getElementById("cFitWidthBtn").addEventListener("click", function() {
      var sumW = (state.curC.sections || []).reduce(function(s, sc) { return s + sc.width; }, 0);
      if (sumW >= 400) {
        state.curC.width = Math.min(4500, sumW);
        renderCabinet(false);
        toast("Ширина тумбы установлена: " + state.curC.width + " мм");
      }
    });
    var horizBtn = document.getElementById("cHorizDrawersBtn");
    if (horizBtn) {
      horizBtn.addEventListener("click", function() {
        var c = normalizeCabinet(state.curC);
        var cols = Math.max(2, Math.min(6, Math.round(c.width / 600)));
        c.sections = [createCabinetSection("drawers", c.width, { drawers: 1, drawerCols: cols })];
        renderCabinet(true);
        toast("Установлено " + cols + " ящ. горизонтально в 1 ряд (" + c.width + " мм)");
      });
    }

    var secListEl = document.getElementById("cSectionsList");
    secListEl.addEventListener("input", function(e) {
      var idxStr = e.target.getAttribute("data-cs-idx");
      var fld = e.target.getAttribute("data-cs-field");
      if (idxStr == null || !fld || e.target.tagName === "SELECT") return;
      var sc = (state.curC.sections || [])[Number(idxStr)];
      if (!sc) return;
      var num = parseOptNum(e.target);
      if (num !== null) {
        if (fld === "width" && num >= 200) sc.width = Math.min(4500, Math.round(num));
        else if (fld === "shelves") sc.shelves = Math.max(0, Math.min(4, Math.floor(num)));
      }
      updateCabinetOutputs(state.curC);
    });
    secListEl.addEventListener("change", function(e) {
      var idxStr = e.target.getAttribute("data-cs-idx");
      var fld = e.target.getAttribute("data-cs-field");
      if (idxStr == null || !fld) return;
      var sc = (state.curC.sections || [])[Number(idxStr)];
      if (!sc) return;
      if (fld === "type") {
        sc.type = e.target.value;
        if (sc.type === "open" && sc.shelves === 0) sc.shelves = 1;
        renderCabinet(true);
        return;
      } else if (fld === "width") {
        var nw = parseOptNum(e.target);
        sc.width = Math.max(200, Math.min(4500, Math.round(nw === null ? sc.width : nw)));
        e.target.value = sc.width;
      } else if (fld === "doors") {
        sc.doors = Number(e.target.value) === 2 ? 2 : 1;
      } else if (fld === "drawers") {
        sc.drawers = Math.max(1, Math.min(4, Math.floor(Number(e.target.value) || 1)));
      } else if (fld === "drawerCols") {
        sc.drawerCols = Math.max(1, Math.min(6, Math.floor(Number(e.target.value) || 1)));
      } else if (fld === "flapKind") {
        sc.flapKind = e.target.value === "bar" ? "bar" : "gaslift";
      } else if (fld === "shelves") {
        sc.shelves = Math.max(0, Math.min(4, Math.floor(Number(e.target.value) || 0)));
      }
      updateCabinetOutputs(state.curC);
    });
    secListEl.addEventListener("click", function(e) {
      var secs = state.curC.sections || [];
      var mv = e.target.getAttribute("data-cs-move");
      if (mv != null) {
        var i = Number(mv), j = i + Number(e.target.getAttribute("data-dir"));
        if (j >= 0 && j < secs.length) {
          var tmp = secs[i]; secs[i] = secs[j]; secs[j] = tmp;
          renderCabinet(true);
        }
        return;
      }
      var dl = e.target.getAttribute("data-cs-del");
      if (dl != null) {
        if (secs.length <= 1) return;
        secs.splice(Number(dl), 1);
        renderCabinet(true);
      }
    });

    // Допы, прайс работ, быстрые чипы
    function submitCabExtra() {
      var kEl = document.getElementById("cExtraKind"), nEl = document.getElementById("cExtraName"),
          qEl = document.getElementById("cExtraQty"), sEl = document.getElementById("cExtraSum");
      addCabinetExtra(kEl.value, nEl.value, qEl.value, sEl.value);
      nEl.value = ""; qEl.value = "1"; sEl.value = "";
    }
    document.getElementById("cAddExtraBtn").addEventListener("click", submitCabExtra);
    document.getElementById("cWorkPresetSelect").addEventListener("change", function() {
      var wid = this.value;
      if (!wid) return;
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === wid; });
      if (!item) return;
      document.getElementById("cExtraKind").value = "work";
      document.getElementById("cExtraName").value = item.name;
      document.getElementById("cExtraQty").value = document.getElementById("cWorkPresetQty").value || "1";
      document.getElementById("cExtraSum").value = String(item.price || 0);
    });
    document.getElementById("cAddPresetWorkBtn").addEventListener("click", function() {
      var sel = document.getElementById("cWorkPresetSelect");
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === sel.value; });
      if (!item) { toast("Выберите доп. работу из списка"); return; }
      var qEl = document.getElementById("cWorkPresetQty");
      var q = Math.max(0.1, Number(qEl.value) || 1);
      addCabinetExtra("work", item.name, q, item.price);
      sel.value = ""; qEl.value = "1";
      document.getElementById("cExtraName").value = ""; document.getElementById("cExtraSum").value = "";
    });
    document.getElementById("cExtraChips").addEventListener("click", function(e) {
      var nm = e.target.getAttribute("data-c-preset-name");
      if (nm) addCabinetExtra(e.target.getAttribute("data-c-preset-kind") || "work", nm, 1, e.target.getAttribute("data-c-preset-sum"));
    });
    document.getElementById("cExtrasList").addEventListener("click", function(e) {
      var idx = e.target.getAttribute("data-c-del-extra");
      if (idx != null) {
        state.curC.customExtras.splice(Number(idx), 1);
        renderCabinet(false);
      }
    });

    // Сохранить / Новый / Вариант / Undo / Redo / Копировать / Поделиться / Печать / PNG / Зум
    document.getElementById("cSaveBtn").addEventListener("click", function() {
      var c = clone(state.curC); c.kind = "cabinet";
      if (!c.id) c.id = uid();
      var i = state.projects.findIndex(function(p) { return p.id === c.id; });
      stampProjectSave(c, i >= 0 ? state.projects[i] : null);
      state.curC.id = c.id;
      state.curC.updatedAt = c.updatedAt;
      state.curC._rev = c._rev;
      if (state.deleted && state.deleted[c.id]) delete state.deleted[c.id];
      if (i >= 0) state.projects[i] = c; else state.projects.unshift(c);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      syncEstimateToLinkedLead(c, calcCabinet(c).rounded);
      updateDirtyIndicators(); saveDraftDebounced();
      toast("Тумба сохранена");
    });
    document.getElementById("cNewBtn").addEventListener("click", function() {
      state.curC = defaultCabinet();
      state.curC.id = uid();
      state.curC.name = "Новая тумба";
      resetHistoryStack("cabinet", state.curC);
      renderCabinet(true);
    });
    document.getElementById("cVariantBtn").addEventListener("click", function() { createProjectVariant("cabinet"); });
    document.getElementById("cUndoBtn").addEventListener("click", function() { applyHistoryStep("cabinet", "undo"); });
    document.getElementById("cRedoBtn").addEventListener("click", function() { applyHistoryStep("cabinet", "redo"); });
    document.getElementById("cCopyBtn").addEventListener("click", function() { copyText(buildCabinetWaText(state.curC), "Оффер по тумбе скопирован для WA/TG"); });
    document.getElementById("cShareBtn").addEventListener("click", function() { exportOrShareScheme("cabinet", true); });
    document.getElementById("cExportPngBtn").addEventListener("click", function() { exportOrShareScheme("cabinet", false); });
    document.getElementById("cZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("cabinet"); });
    document.getElementById("cSvgFacade").addEventListener("dblclick", function() { openSvgZoomModal("cabinet"); });
    var cSvg3DEl = document.getElementById("cSvg3D");
    if (cSvg3DEl) cSvg3DEl.addEventListener("dblclick", function() { openSvgZoomModal("cabinet"); });
    var cSchemeTabs = document.getElementById("cSchemeTabs");
    if (cSchemeTabs) {
      cSchemeTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-c-scheme]");
        if (!btn) return;
        var mode = btn.getAttribute("data-c-scheme");
        cSchemeTabs.querySelectorAll("[data-c-scheme]").forEach(function(b) { b.classList.toggle("active", b === btn); });
        var is3d = (mode === "3d");
        document.getElementById("cSvgFacade").classList.toggle("svg-pane-hidden", is3d);
        if (cSvg3DEl) cSvg3DEl.classList.toggle("svg-pane-hidden", !is3d);
        var oBtn = document.getElementById("c3DOpenBtn");
        var rBtn = document.getElementById("c3DRotateBtn");
        if (oBtn) oBtn.style.display = is3d ? "inline-flex" : "none";
        if (rBtn) rBtn.style.display = is3d ? "inline-flex" : "none";
      });
    }
    var c3DOpenBtn = document.getElementById("c3DOpenBtn");
    if (c3DOpenBtn) {
      c3DOpenBtn.addEventListener("click", function() {
        if (typeof iso3DViewState === "undefined") return;
        iso3DViewState.cabinet.openDoors = !iso3DViewState.cabinet.openDoors;
        this.textContent = iso3DViewState.cabinet.openDoors ? "🚪 Закрыть" : "🚪 Открыть";
        this.classList.toggle("btn-primary", iso3DViewState.cabinet.openDoors);
        renderCabinet3DSvg(state.curC, calcCabinet(state.curC), "cSvg3D");
      });
    }
    var c3DRotateBtn = document.getElementById("c3DRotateBtn");
    if (c3DRotateBtn) {
      c3DRotateBtn.addEventListener("click", function() {
        if (typeof iso3DViewState === "undefined") return;
        iso3DViewState.cabinet.flip = !iso3DViewState.cabinet.flip;
        renderCabinet3DSvg(state.curC, calcCabinet(state.curC), "cSvg3D");
      });
    }
    var cPlPre = document.getElementById("cPlinthPreset");
    if (cPlPre) cPlPre.addEventListener("change", function() {
      if (this.value === "custom") { var inp = document.getElementById("cPlinthHeight"); if (inp) { inp.focus(); inp.select(); } return; }
      state.curC.plinthHeight = Number(this.value) || 100;
      document.getElementById("cPlinthHeight").value = state.curC.plinthHeight;
      renderCabinet(false);
    });
    document.getElementById("cPrintBtn").addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("cabinet");
      else printWithClass("print-client");
    });
    document.getElementById("cCopyPartsBtn").addEventListener("click", function() {
      var r = calcCabinet(state.curC);
      copyText(formatCutPartsText(state.curC.name || "Тумба", r.geo.W + "×" + r.geo.H + "×" + r.geo.D + " мм", r, state.curC.workshopNotes), "Деталировка и раскрой тумбы скопированы");
    });
    document.getElementById("cPrintCutBtn").addEventListener("click", function() {
      var det = document.getElementById("cPartsDetails"); if (det) det.open = true;
      var acc = document.getElementById("cCutMapsAcc"); if (acc) acc.open = true;
      printWithClass("print-workshop");
    });
    document.getElementById("cLoadLeadBtn").addEventListener("click", function() {
      var id = document.getElementById("cLeadSelect").value;
      if (!id) { toast("Выберите заявку из списка"); return; }
      applyLeadToCalculator(getLeadById(id), "cabinet");
    });
    document.getElementById("cOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  }
