/* =====================================================================
   MebelApp — js/dressing.js (v54 modular: 7-й режим — «Гардеробная»)
   Прямая / Г-образная / П-образная / Параллельная система хранения
   + отдельный блок «Фасады / Двери ниши» (раздвижные двери-купе или распашные).
   Включает План, Развёртку стен, 3D-аксонометрию, 2D-раскрой ЛДСП, WA/TG и PDF.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var DR_THICK = 16;

  var DR_LAYOUT_LABELS = {
    straight: "Прямая (в нишу / 1 стена)",
    L:        "Г-образная (2 стены)",
    U:        "П-образная (3 стены)",
    parallel: "Параллельная (2 стены напротив)"
  };

  var DR_FACADE_MODE_LABELS = {
    none:          "Без фасадов (открытая гардеробная)",
    sliding_niche: "Раздвижные двери-купе в нишу / проём",
    hinged_niche:  "Распашные фасады (на проём / секции)"
  };

  function defaultDressing() {
    return {
      id: "d_default",
      kind: "dressing",
      name: "Гардеробная в нишу 2400×2500",
      layout: "L",
      wallA: 2400,
      wallB: 1600,
      wallC: 1600,
      height: 2500,
      depth: 500,
      stretch: false,
      rods: 3,
      shelves: 12,
      shoeShelves: 3,
      drawersFirmax: 4,
      drawersBall: 0,
      topMezzanine: true,
      hasUtility: false,
      ledPerim: true,
      hdf: false,
      // Блок «Фасады» (например, раздвижные двери-купе в нишу)
      facadeMode: "sliding_niche",
      facadeWidth: 2400,
      facadeHeight: 2500,
      facadeDoors: 3,
      facadeMat: "mirror_sliding",
      // Материалы и раскрой
      bodyMat: "uvadrev_plain",
      waste: 15,
      cutKerf: 4,
      cutTrim: 10,
      cutGrainMode: "auto",
      useCutInPrice: false,
      deliveryCity: "",
      deliveryCustom: 0,
      customExtras: [],
      mountMode: "separate_10",
      mountFix: 10000,
      workshopNotes: ""
    };
  }

  function normalizeDressing(d) {
    var def = defaultDressing();
    if (!d || typeof d !== "object") return def;
    d.kind = "dressing";
    if (!DR_LAYOUT_LABELS[d.layout]) d.layout = "L";
    d.wallA = Math.max(900, Math.min(6000, Math.round(Number(d.wallA) || def.wallA)));
    d.wallB = Math.max(700, Math.min(4500, Math.round(Number(d.wallB) || def.wallB)));
    d.wallC = Math.max(700, Math.min(4500, Math.round(Number(d.wallC) || def.wallC)));
    d.height = Math.max(1800, Math.min(3400, Math.round(Number(d.height) || def.height)));
    d.depth = Math.max(350, Math.min(650, Math.round(Number(d.depth) || def.depth)));
    d.stretch = !!d.stretch;
    d.rods = Math.max(0, Math.min(10, Math.floor(Number(d.rods != null ? d.rods : 3))));
    d.shelves = Math.max(0, Math.min(40, Math.floor(Number(d.shelves != null ? d.shelves : 12))));
    d.shoeShelves = Math.max(0, Math.min(12, Math.floor(Number(d.shoeShelves != null ? d.shoeShelves : 3))));
    d.drawersFirmax = Math.max(0, Math.min(20, Math.floor(Number(d.drawersFirmax != null ? d.drawersFirmax : 4))));
    d.drawersBall = Math.max(0, Math.min(20, Math.floor(Number(d.drawersBall != null ? d.drawersBall : 0))));
    d.topMezzanine = (d.topMezzanine !== false);
    d.hasUtility = !!d.hasUtility;
    d.ledPerim = !!d.ledPerim;
    d.hdf = !!d.hdf;

    if (!DR_FACADE_MODE_LABELS[d.facadeMode]) d.facadeMode = "none";
    d.facadeWidth = Math.max(600, Math.min(6000, Math.round(Number(d.facadeWidth) || d.wallA)));
    d.facadeHeight = Math.max(1500, Math.min(3400, Math.round(Number(d.facadeHeight) || d.height)));
    d.facadeDoors = Math.max(1, Math.min(6, Math.floor(Number(d.facadeDoors) || (d.facadeMode === "sliding_niche" ? 3 : 4))));

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    if (validBody.indexOf(d.bodyMat) < 0) d.bodyMat = "uvadrev_plain";
    var validFac = validBody.concat(["film_plain", "film_milled", "enamel_plain", "enamel_milled", "glass_plain", "glass_rib", "mirror_sliding"]);
    if (validFac.indexOf(d.facadeMat) < 0) d.facadeMat = (d.facadeMode === "sliding_niche" ? "mirror_sliding" : d.bodyMat);

    if (d.waste == null || !isFinite(Number(d.waste))) d.waste = 15;
    d.waste = Math.max(0, Math.min(50, Number(d.waste)));
    if (d.cutKerf == null || !isFinite(Number(d.cutKerf))) d.cutKerf = 4;
    if (d.cutTrim == null || !isFinite(Number(d.cutTrim))) d.cutTrim = 10;
    if (!d.cutGrainMode) d.cutGrainMode = "auto";
    d.useCutInPrice = !!d.useCutInPrice;
    if (d.deliveryCity == null) d.deliveryCity = "";
    if (!isFinite(Number(d.deliveryCustom))) d.deliveryCustom = 0;
    if (!Array.isArray(d.customExtras)) d.customExtras = [];
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(d.mountMode) < 0) d.mountMode = "separate_10";
    if (!isFinite(Number(d.mountFix))) d.mountFix = 10000;
    if (typeof d.workshopNotes !== "string") d.workshopNotes = "";
    return d;
  }

  function dressingGeo(d) {
    normalizeDressing(d);
    var effH = Math.max(1700, d.height - (d.stretch ? 100 : 0));
    var D = d.depth;
    var walls = [];
    if (d.layout === "straight") {
      walls.push({ key: "A", label: "Стена А", len: d.wallA, effLen: d.wallA });
    } else if (d.layout === "L") {
      walls.push({ key: "A", label: "Стена А (осн.)", len: d.wallA, effLen: d.wallA });
      walls.push({ key: "B", label: "Стена Б (угл.)", len: d.wallB, effLen: Math.max(300, d.wallB - D) });
    } else if (d.layout === "U") {
      walls.push({ key: "A", label: "Стена А (центр)", len: d.wallA, effLen: d.wallA });
      walls.push({ key: "B", label: "Стена Б (левая)", len: d.wallB, effLen: Math.max(300, d.wallB - D) });
      walls.push({ key: "C", label: "Стена В (правая)", len: d.wallC, effLen: Math.max(300, d.wallC - D) });
    } else {
      walls.push({ key: "A", label: "Стена А (левая)", len: d.wallA, effLen: d.wallA });
      walls.push({ key: "B", label: "Стена Б (правая)", len: d.wallB, effLen: d.wallB });
    }

    var totalLinearMm = walls.reduce(function(s, w) { return s + w.effLen; }, 0);
    // Секции по стенам (~600-800 мм каждая)
    var totalSecs = 0;
    walls.forEach(function(w) {
      w.secCount = Math.max(1, Math.min(8, Math.round(w.effLen / 650)));
      w.secW = Math.round(w.effLen / w.secCount);
      totalSecs += w.secCount;
    });

    var hasFacade = (d.facadeMode !== "none");
    var facW = hasFacade ? d.facadeWidth : 0;
    var facH = hasFacade ? Math.min(effH, d.facadeHeight) : 0;
    var facArea = hasFacade ? (facW * facH) / 1e6 : 0;
    var facDoors = hasFacade ? Math.max(1, d.facadeDoors) : 0;
    var facDoorW = facDoors > 0 ? (facW / facDoors) : 0;
    var facPerimM = hasFacade ? (facDoors * 2 * ((facDoorW + facH) / 1000)) : 0;
    var facHinges = (d.facadeMode === "hinged_niche") ? (facDoors * (facH >= 2200 ? 5 : (facH >= 1500 ? 4 : 3))) : 0;

    var warnings = [];
    if (d.layout === "U" && d.wallA < 2 * D + 650) {
      warnings.push({ level: "warn", text: "Для П-образной гардеробной проход между боковыми стенами меньше 650 мм (" + (d.wallA - 2 * D) + " мм) — увеличьте стену А или уменьшите глубину." });
    }
    if (d.facadeMode === "sliding_niche" && facDoors < 2) {
      warnings.push({ level: "warn", text: "Для раздвижных дверей-купе в нишу нужно минимум 2 створки." });
    }
    if (hasFacade && facDoorW > 1100) {
      warnings.push({ level: "warn", text: "Широкая створка фасада (" + Math.round(facDoorW) + " мм > 1100 мм) — увеличьте количество створок." });
    }

    return {
      effH: effH, D: D, walls: walls, totalLinearMm: totalLinearMm, totalSecs: totalSecs,
      totalDrawers: d.drawersFirmax + d.drawersBall,
      hasFacade: hasFacade, facW: facW, facH: facH, facArea: facArea,
      facDoors: facDoors, facDoorW: facDoorW, facPerimM: facPerimM, facHinges: facHinges,
      warnings: warnings
    };
  }

  function buildDressingParts(d, g) {
    var bodyParts = [], facParts = [];
    function pushPart(arr, name, shortName, l, w, qty, cat, grain) {
      var ll = Math.max(10, Math.round(l)), ww = Math.max(10, Math.round(w)), q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grain });
    }

    var D = g.D;
    var uprightH = d.topMezzanine ? Math.max(1400, g.effH - 420) : g.effH;
    var shelfD = Math.max(250, D - 20);

    g.walls.forEach(function(w) {
      // Вертикальные стойки стены
      var uprights = w.secCount + 1;
      pushPart(bodyParts, "Стойка верт. (" + w.key + ")", "Ст." + w.key, uprightH, D, uprights, "body", "вдоль высоты");
      // Верхняя антресольная полка (по длине стены)
      if (d.topMezzanine) {
        var segs = Math.max(1, Math.ceil(w.effLen / 2400));
        pushPart(bodyParts, "Антресольная полка (" + w.key + ")", "Антр." + w.key, Math.round(w.effLen / segs), D, segs, "ant", "вдоль ширины");
      }
      // Дно / цокольная полка в нижней части
      pushPart(bodyParts, "Нижняя полка секц. (" + w.key + ")", "Дно." + w.key, Math.max(200, w.secW - DR_THICK), shelfD, w.secCount, "body", "вдоль ширины");
    });

    // Полки (распределяем по средней ширине секции)
    var avgSecW = Math.max(260, Math.round(g.totalLinearMm / Math.max(1, g.totalSecs)) - DR_THICK);
    if (d.shelves > 0) {
      pushPart(bodyParts, "Полка гардеробной", "Полка", avgSecW, shelfD, d.shelves, "shelf", "вдоль ширины");
    }
    if (d.shoeShelves > 0) {
      pushPart(bodyParts, "Обувная полка", "Обув.", avgSecW, Math.max(240, shelfD - 60), d.shoeShelves, "shelf", "вдоль ширины");
    }
    if (d.hasUtility) {
      pushPart(bodyParts, "Перегородка хоз. отсека", "Хоз.", uprightH, shelfD, 1, "divider", "вдоль высоты");
    }

    // Ящики (корпуса + фасады ящиков из ЛДСП корпуса)
    var drTot = g.totalDrawers;
    if (drTot > 0) {
      var boxD = Math.max(260, Math.min(480, D - 70));
      var boxW = Math.max(200, avgSecW - 42);
      pushPart(bodyParts, "Боковина ящика гард.", "Б.ящ", boxD, 150, drTot * 2, "drawer", "вдоль глубины");
      pushPart(bodyParts, "Стенка ящика гард.", "С.ящ", Math.max(140, boxW - 32), 150, drTot * 2, "drawer", "вдоль ширины");
      pushPart(bodyParts, "Фасад ящика гард.", "Ф.ящ", Math.max(200, avgSecW - 6), 175, drTot, "drawer", "вдоль ширины");
    }

    // Фасады ниши (если включены в блоке «Фасады»)
    if (g.hasFacade) {
      var dw = Math.max(200, Math.round(g.facDoorW) - 4);
      var dh = Math.max(400, g.facH - (d.facadeMode === "sliding_niche" ? 40 : 6));
      pushPart(facParts, d.facadeMode === "sliding_niche" ? "Дверь-купе ниши" : "Распашной фасад ниши", "Дв.ниши", dh, dw, g.facDoors, "facade", "вдоль высоты");
    }

    function sumA(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return { bodyParts: bodyParts, facParts: facParts, bodyArea: sumA(bodyParts), facArea: sumA(facParts) };
  }

  function calcDressing(d) {
    normalizeDressing(d);
    var wp = state.prices.wardrobe;
    var kex = state.prices.kitchen.extras;
    var g = dressingGeo(d);
    var pList = buildDressingParts(d, g);
    var waste = 1 + (d.waste / 100);
    var kerf = Math.max(0, Math.min(12, Number(d.cutKerf) || 4));
    var trim = Math.max(0, Math.min(30, Number(d.cutTrim) || 10));
    var grainMode = d.cutGrainMode || "auto";
    var useCut = !!d.useCutInPrice;

    var lines = [], total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var facIsLdsp = g.hasFacade && ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(d.facadeMat) >= 0;
    var bodyFmt = getSheetFormat(d.bodyMat, wp);
    var facFmt = facIsLdsp ? getSheetFormat(d.facadeMat, wp) : null;
    var cutGroups = [];

    if (facIsLdsp && d.facadeMat === d.bodyMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), d.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Система хранения + фасады ЛДСП";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bPack = packSheets2D(pList.bodyParts, d.bodyMat, bodyFmt, kerf, trim, grainMode);
      bPack.groupTitle = "Корпус и наполнение ЛДСП";
      bPack.groupKey = "body";
      cutGroups.push(bPack);
      if (facIsLdsp && pList.facParts.length > 0) {
        var fPack = packSheets2D(pList.facParts, d.facadeMat, facFmt, kerf, trim, grainMode);
        fPack.groupTitle = "Фасады ниши ЛДСП";
        fPack.groupKey = "facade";
        cutGroups.push(fPack);
      }
    }

    function sheetsOf(grp, area, fmtInfo) {
      if (area <= 0 && (!grp || grp.partsCount === 0)) return { theo: 0, map: 0, used: 0 };
      var theo = Math.max(1, Math.ceil((area * waste) / fmtInfo.area));
      var map = grp ? Math.max(1, grp.sheetCount + (grp.unplaced.length ? Math.ceil((grp.unplacedArea * waste) / fmtInfo.area) : 0)) : theo;
      return { theo: theo, map: map, used: useCut ? map : theo };
    }

    if (facIsLdsp && d.facadeMat === d.bodyMat) {
      var sc = sheetsOf(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add("ЛДСП наполнение + фасады ниши (" + bodyFmt.label + ")", sc.used + " л. (" + ((pList.bodyArea + pList.facArea) * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sc.map + " л.") + ")", sc.used * wp[d.bodyMat]);
    } else {
      var sb = sheetsOf(cutGroups[0], pList.bodyArea, bodyFmt);
      add("ЛДСП система хранения (" + bodyFmt.label + ")", sb.used + " л. (" + (pList.bodyArea * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sb.map + " л.") + ")", sb.used * wp[d.bodyMat]);
      if (g.hasFacade && g.facArea > 0) {
        if (facIsLdsp) {
          var fGrp = cutGroups.find(function(c) { return c.groupKey === "facade"; });
          var sf = sheetsOf(fGrp, pList.facArea, facFmt);
          add("ЛДСП фасады ниши (" + facFmt.label + ")", sf.used + " л. (" + (pList.facArea * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sf.map + " л.") + ")", sf.used * wp[d.facadeMat]);
        } else if (d.facadeMat === "mirror_sliding") {
          add("Двери-купе ниши (зеркало)", g.facArea.toFixed(2) + " м² (" + g.facDoors + " ств.)", Math.round(g.facArea * wp.mirror_sliding));
        } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(d.facadeMat) >= 0) {
          add("Фасады ниши (" + getWardrobeMatRu(d.facadeMat) + ")", g.facArea.toFixed(2) + " м² (" + g.facDoors + " ств.)", Math.round(g.facArea * wp[d.facadeMat]));
        } else if (d.facadeMat === "glass_plain" || d.facadeMat === "glass_rib") {
          add("Фасады ниши (" + getWardrobeMatRu(d.facadeMat) + ")", g.facArea.toFixed(2) + " м² (" + g.facDoors + " ств.)", Math.round(g.facArea * wp[d.facadeMat]));
          add("Металл. профиль фасадов ниши", g.facPerimM.toFixed(2) + " м", Math.round(g.facPerimM * wp.profilePerM));
        }
      }
    }

    // Раздвижная система купе (доплата за механизм/направляющие для ЛДСП и стекла)
    if (d.facadeMode === "sliding_niche" && d.facadeMat !== "mirror_sliding" && g.facArea > 0) {
      add("Раздвижная система купе в нишу (направляющие + ролики)", g.facArea.toFixed(2) + " м² (" + g.facDoors + " дв.)", Math.round(g.facArea * wp.slidingLdspExtra));
    }
    if (d.facadeMode === "hinged_niche" && g.facHinges > 0) {
      var isGl = (d.facadeMat === "glass_plain" || d.facadeMat === "glass_rib");
      add("Петли распашных фасадов ниши (" + (isGl ? "стекло" : "ЛДСП") + ")", g.facHinges + " шт", g.facHinges * (isGl ? wp.hingeGlass : wp.hingeLdsp));
    }

    if (d.drawersFirmax > 0) add("Ящики скрытого монтажа Firmax", d.drawersFirmax + " шт", d.drawersFirmax * wp.drawerFirmax);
    if (d.drawersBall > 0) add("Ящики шариковые", d.drawersBall + " шт", d.drawersBall * wp.drawerBall);
    if (d.ledPerim) {
      var ledM = g.totalLinearMm / 1000;
      add("LED-подсветка гардеробной (по периметру)", ledM.toFixed(2) + " м", Math.round(ledM * (Number(kex.backlightPerM) || 4000)));
    }
    if (d.hdf) {
      var hdfA = (g.totalLinearMm * g.effH) / 1e6;
      add("Задняя стенка ХДФ", hdfA.toFixed(2) + " м²", Math.round(hdfA * wp.hdfPerM2));
    }

    var wallDesc = g.walls.map(function(w) { return w.key + ":" + w.len; }).join(" · ");
    add("↳ Планировка: " + DR_LAYOUT_LABELS[d.layout] + " (" + wallDesc + " мм)", (g.totalLinearMm / 1000).toFixed(2) + " пог.м", 0);
    add("↳ Фасады ниши: " + DR_FACADE_MODE_LABELS[d.facadeMode] + (g.hasFacade ? (" (" + g.facW + "×" + g.facH + " мм, " + g.facDoors + " ств.)") : ""), g.hasFacade ? (g.facArea.toFixed(2) + " м²") : "—", 0);
    var cutBrief = cutGroups.map(function(cg) { return cg.fmt.label + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%)"; }).join(" · ");
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, c) { return s + c.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(d, lines, total);
    return {
      lines: lines, exact: adj.total, rounded: adj.rounded,
      furnitureExact: adj.furnitureExact, furnitureRounded: adj.furnitureRounded, extrasSum: adj.extrasSum,
      mountSum: adj.mountSum, mountNote: adj.mountNote, deliverySum: adj.deliverySum, deliveryNote: adj.deliveryNote,
      geo: g, warnings: g.warnings, facIsLdsp: facIsLdsp, cutGroups: cutGroups, partList: pList,
      kerf: kerf, trim: trim, grainMode: grainMode, useCutInPrice: useCut
    };
  }

  function renderDressingSvg(d, res) {
    var g = res.geo;
    var bodyPal = isoPaletteForMat(d.bodyMat);

    // 1. ПЛАН СВЕРХУ
    var pBox = document.getElementById("dSvgPlan");
    if (pBox) {
      var sw = 540, sh = 270, pad = 34;
      var roomW = d.wallA;
      var roomD = (d.layout === "straight") ? (g.D + 600) : (d.layout === "parallel" ? (2 * g.D + 900) : Math.max(d.wallB, d.layout === "U" ? d.wallC : d.wallB));
      var sc = Math.min((sw - pad * 2) / Math.max(1000, roomW), (sh - 74) / Math.max(900, roomD));
      var rw = roomW * sc, rd = roomD * sc, dPx = g.D * sc;
      var x0 = (sw - rw) / 2, y0 = 42;
      var p = ['<svg viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">'];
      p.push('<text x="16" y="16" font-size="11" font-weight="800" fill="#0f172a">План гардеробной: ' + esc(DR_LAYOUT_LABELS[d.layout]) + '</text>');
      p.push('<text x="16" y="29" font-size="9" fill="#64748b">Стены: ' + g.walls.map(function(w) { return w.key + " " + w.len; }).join(" · ") + ' мм · глубина ' + g.D + ' мм</text>');

      // Контур помещения
      p.push('<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rd.toFixed(1) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4,3"/>');
      // Стена А (верхняя)
      p.push('<rect x="' + x0.toFixed(1) + '" y="' + y0.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + dPx.toFixed(1) + '" fill="' + bodyPal.top + '" stroke="' + bodyPal.stroke + '" stroke-width="1.3"/>');
      p.push('<text x="' + (x0 + rw / 2).toFixed(1) + '" y="' + (y0 + dPx / 2 + 3).toFixed(1) + '" font-size="8.5" font-weight="700" text-anchor="middle" fill="#0f172a">Стена А: ' + d.wallA + ' мм</text>');

      if (d.layout === "L" || d.layout === "U") {
        var bH = Math.max(10, (d.wallB - g.D) * sc);
        p.push('<rect x="' + x0.toFixed(1) + '" y="' + (y0 + dPx).toFixed(1) + '" width="' + dPx.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="' + bodyPal.front + '" stroke="' + bodyPal.stroke + '" stroke-width="1.3"/>');
        p.push('<text x="' + (x0 + dPx / 2).toFixed(1) + '" y="' + (y0 + dPx + bH / 2 + 3).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#0f172a">Б: ' + d.wallB + '</text>');
      }
      if (d.layout === "U") {
        var cH = Math.max(10, (d.wallC - g.D) * sc);
        p.push('<rect x="' + (x0 + rw - dPx).toFixed(1) + '" y="' + (y0 + dPx).toFixed(1) + '" width="' + dPx.toFixed(1) + '" height="' + cH.toFixed(1) + '" fill="' + bodyPal.front + '" stroke="' + bodyPal.stroke + '" stroke-width="1.3"/>');
        p.push('<text x="' + (x0 + rw - dPx / 2).toFixed(1) + '" y="' + (y0 + dPx + cH / 2 + 3).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#0f172a">В: ' + d.wallC + '</text>');
      }
      if (d.layout === "parallel") {
        var bw = Math.min(rw, d.wallB * sc);
        p.push('<rect x="' + x0.toFixed(1) + '" y="' + (y0 + rd - dPx).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + dPx.toFixed(1) + '" fill="' + bodyPal.front + '" stroke="' + bodyPal.stroke + '" stroke-width="1.3"/>');
        p.push('<text x="' + (x0 + bw / 2).toFixed(1) + '" y="' + (y0 + rd - dPx / 2 + 3).toFixed(1) + '" font-size="8.5" font-weight="700" text-anchor="middle" fill="#0f172a">Стена Б: ' + d.wallB + ' мм</text>');
      }

      // Линия дверей ниши на плане (если выбран блок «Фасады»)
      if (g.hasFacade) {
        var fy = (d.layout === "straight") ? (y0 + dPx + 8) : (y0 + rd + 2);
        var fwPx = Math.min(rw, g.facW * sc);
        var fx0 = x0 + (rw - fwPx) / 2;
        if (d.facadeMode === "sliding_niche") {
          var dn = Math.max(2, g.facDoors);
          for (var di = 0; di < dn; di++) {
            var dx = fx0 + (fwPx * di) / dn;
            var dy = fy + (di % 2 === 0 ? 0 : 4);
            p.push('<line x1="' + (dx + 1).toFixed(1) + '" y1="' + dy.toFixed(1) + '" x2="' + (dx + fwPx / dn - 1).toFixed(1) + '" y2="' + dy.toFixed(1) + '" stroke="#5a67a6" stroke-width="3.2" stroke-linecap="round"/>');
          }
          p.push('<text x="' + (fx0 + fwPx / 2).toFixed(1) + '" y="' + (fy + 16).toFixed(1) + '" font-size="8.5" font-weight="800" text-anchor="middle" fill="#5a67a6">Раздвижные двери-купе ниши: ' + g.facW + ' мм (' + dn + ' ств.)</text>');
        } else {
          p.push('<line x1="' + fx0.toFixed(1) + '" y1="' + fy.toFixed(1) + '" x2="' + (fx0 + fwPx).toFixed(1) + '" y2="' + fy.toFixed(1) + '" stroke="#5a67a6" stroke-width="2.5" stroke-dasharray="6,3"/>');
          p.push('<text x="' + (fx0 + fwPx / 2).toFixed(1) + '" y="' + (fy + 14).toFixed(1) + '" font-size="8.5" font-weight="800" text-anchor="middle" fill="#5a67a6">Распашные фасады ниши: ' + g.facW + ' мм (' + g.facDoors + ' ств.)</text>');
        }
      }
      p.push('</svg>');
      pBox.innerHTML = p.join("");
    }

    // 2. РАЗВЁРТКА СТЕНЫ А (и фасада ниши)
    var fBox = document.getElementById("dSvgElev");
    if (fBox) {
      var sw2 = 540, xS = 30, yS = 38, maxW2 = sw2 - 80;
      var sc2 = Math.min(maxW2 / Math.max(900, d.wallA), 240 / Math.max(1700, g.effH));
      var w2 = d.wallA * sc2, h2 = g.effH * sc2;
      var ox = xS + (maxW2 - w2) / 2, floor2 = yS + h2;
      var sh2 = floor2 + 34;
      var e = ['<svg viewBox="0 0 ' + sw2 + ' ' + sh2.toFixed(0) + '" width="' + sw2 + '" height="' + sh2.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
      e.push('<text x="16" y="16" font-size="11" font-weight="800" fill="#0f172a">Развёртка основной стены А (' + d.wallA + '×' + g.effH + ' мм)</text>');
      e.push('<text x="16" y="29" font-size="9" fill="#64748b">Штанг: ' + d.rods + ' · Полок: ' + d.shelves + ' · Ящиков: ' + g.totalDrawers + (d.shoeShelves ? (' · Обувн.: ' + d.shoeShelves) : '') + '</text>');

      e.push('<rect x="' + ox.toFixed(1) + '" y="' + yS + '" width="' + w2.toFixed(1) + '" height="' + h2.toFixed(1) + '" fill="#f8fafc" stroke="' + bodyPal.stroke + '" stroke-width="1.3"/>');
      var mezPx = d.topMezzanine ? (420 * sc2) : 0;
      if (mezPx > 0) {
        e.push('<rect x="' + ox.toFixed(1) + '" y="' + yS + '" width="' + w2.toFixed(1) + '" height="' + mezPx.toFixed(1) + '" fill="' + bodyPal.top + '" stroke="' + bodyPal.stroke + '" stroke-width="1"/>');
        e.push('<text x="' + (ox + w2 / 2).toFixed(1) + '" y="' + (yS + mezPx / 2 + 3).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#475569">Верхняя антресольная полка</text>');
      }
      var wA = g.walls[0];
      var secN = wA.secCount;
      var secWpx = w2 / secN;
      var bodyY0 = yS + mezPx, bodyHpx = h2 - mezPx;
      for (var si = 0; si < secN; si++) {
        var sx = ox + si * secWpx;
        if (si > 0) e.push('<line x1="' + sx.toFixed(1) + '" y1="' + bodyY0.toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + floor2.toFixed(1) + '" stroke="' + bodyPal.stroke + '" stroke-width="1.2"/>');
        if (si % 2 === 0) {
          // Секция со штангой и обувью снизу
          var ry = bodyY0 + 20;
          e.push('<line x1="' + (sx + 6).toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + (sx + secWpx - 6).toFixed(1) + '" y2="' + ry.toFixed(1) + '" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/>');
          if (d.shoeShelves > 0) {
            for (var shI = 1; shI <= Math.min(3, d.shoeShelves); shI++) {
              var sy = floor2 - shI * 20;
              e.push('<line x1="' + (sx + 3).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (sx + secWpx - 3).toFixed(1) + '" y2="' + (sy + 4).toFixed(1) + '" stroke="#64748b" stroke-width="1.2"/>');
            }
          }
        } else {
          // Секция с полками и ящиками
          var drShow = Math.min(4, g.totalDrawers);
          var drAreaH = drShow * 18;
          for (var di = 0; di < drShow; di++) {
            var dy = floor2 - (di + 1) * 18;
            e.push('<rect x="' + (sx + 3).toFixed(1) + '" y="' + (dy + 1).toFixed(1) + '" width="' + (secWpx - 6).toFixed(1) + '" height="16" fill="#fce7f3" stroke="#9d174d" stroke-width="0.9"/>');
          }
          var remH = Math.max(20, bodyHpx - drAreaH);
          var shShow = Math.max(2, Math.min(5, Math.ceil(d.shelves / Math.max(1, Math.floor(secN / 2)))));
          for (var pi = 1; pi <= shShow; pi++) {
            var py = bodyY0 + (remH * pi) / (shShow + 1);
            e.push('<line x1="' + (sx + 2).toFixed(1) + '" y1="' + py.toFixed(1) + '" x2="' + (sx + secWpx - 2).toFixed(1) + '" y2="' + py.toFixed(1) + '" stroke="' + bodyPal.stroke + '" stroke-width="1.2"/>');
          }
        }
        e.push('<text x="' + (sx + secWpx / 2).toFixed(1) + '" y="' + (floor2 + 12).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#475569">С' + (si + 1) + ' (' + wA.secW + ')</text>');
      }
      e.push('<text x="' + (ox + w2 / 2).toFixed(1) + '" y="' + (floor2 + 25).toFixed(1) + '" font-size="9" font-weight="800" text-anchor="middle" fill="#0f172a">' + d.wallA + ' мм</text>');
      e.push('</svg>');
      fBox.innerHTML = e.join("");
    }

    // 3. 3D-АКСОНОМЕТРИЯ (с опциональными дверями ниши)
    renderDressing3DSvg(d, res);
  }

  function renderDressing3DSvg(d, res) {
    var el = document.getElementById("dSvg3D");
    if (!el || typeof createIsoEngine !== "function") return;
    var g = res.geo;
    var st = iso3DViewState.dressing;
    var roomW = d.wallA;
    var roomD = (d.layout === "straight") ? g.D : Math.max(g.D + 300, d.wallB, d.layout === "U" ? d.wallC : d.wallB);
    var iso = createIsoEngine(roomW, g.effH, roomD, st);
    var bodyPal = isoPaletteForMat(d.bodyMat, !g.hasFacade ? st.facadeTint : "");
    var facPal = isoPaletteForMat(d.facadeMat, st.facadeTint);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    // Пол гардеробной
    s.push(iso.poly([iso.pt(0, 0, 0), iso.pt(roomW, 0, 0), iso.pt(roomW, roomD, 0), iso.pt(0, roomD, 0)], "rgba(90,103,166,0.06)", "#cbd5e1", 0.9));

    // Задняя стена А — стойки, полки и штанги
    var wA = g.walls[0];
    var secN = wA.secCount;
    var secW = roomW / secN;
    var mezZ = d.topMezzanine ? (g.effH - 420) : g.effH;
    // Задний фон стены А
    s.push(iso.poly([iso.pt(0, 0, 0), iso.pt(roomW, 0, 0), iso.pt(roomW, 0, g.effH), iso.pt(0, 0, g.effH)], "#f8fafc", "#94a3b8", 0.8));
    for (var i = 0; i <= secN; i++) {
      var ux = i * secW;
      s.push(iso.poly([iso.pt(ux, 0, 0), iso.pt(ux, g.D, 0), iso.pt(ux, g.D, mezZ), iso.pt(ux, 0, mezZ)], bodyPal.side, bodyPal.stroke, 0.75));
    }
    if (d.topMezzanine) {
      iso.box(s, 0, 0, mezZ, roomW, g.D, 24, bodyPal, 0.8);
    }
    for (var j = 0; j < secN; j++) {
      var sx = j * secW;
      if (j % 2 === 0) {
        s.push(iso.line(iso.pt(sx + 12, g.D * 0.55, mezZ - 140), iso.pt(sx + secW - 12, g.D * 0.55, mezZ - 140), "#475569", 2.4));
      } else {
        for (var k = 1; k <= 3; k++) {
          var pz = (mezZ * k) / 4;
          s.push(iso.poly([iso.pt(sx + 8, 10, pz), iso.pt(sx + secW - 8, 10, pz), iso.pt(sx + secW - 8, g.D - 10, pz), iso.pt(sx + 8, g.D - 10, pz)], bodyPal.top, bodyPal.stroke, 0.65));
        }
        if (g.totalDrawers > 0) {
          iso.box(s, sx + 12, 30, 20, secW - 24, g.D - 50, 360, { top: "#fdf2f8", front: "#fce7f3", side: "#f5d0fe", stroke: "#9d174d" }, 0.7);
        }
      }
    }

    // Боковая стена Б (L / U)
    if (d.layout === "L" || d.layout === "U") {
      var bLen = Math.max(200, d.wallB - g.D);
      iso.box(s, 0, g.D, 0, g.D, bLen, mezZ, { top: bodyPal.top, front: bodyPal.front, side: bodyPal.side, stroke: bodyPal.stroke }, 0.8);
    }
    // Боковая стена В (U)
    if (d.layout === "U") {
      var cLen = Math.max(200, d.wallC - g.D);
      iso.box(s, roomW - g.D, g.D, 0, g.D, cLen, mezZ, { top: bodyPal.top, front: bodyPal.front, side: bodyPal.side, stroke: bodyPal.stroke }, 0.8);
    }

    // Фасады ниши (раздвижные двери-купе или распашные), если включены и не скрыты кнопкой «Открыть»
    if (g.hasFacade) {
      var fY = roomD;
      var fW = Math.min(roomW, g.facW);
      var fX0 = (roomW - fW) / 2;
      if (!st.openDoors) {
        var dn = Math.max(1, g.facDoors);
        var dw = fW / dn;
        for (var di = 0; di < dn; di++) {
          var dy = (d.facadeMode === "sliding_niche") ? (fY - (di % 2 === 0 ? 4 : 26)) : fY;
          iso.frontFace(s, fX0 + di * dw + 3, dy, 6, dw - 6, g.facH - 12, facPal, { sw: 1.0 });
        }
      } else {
        s.push(iso.poly([iso.pt(fX0, fY, 0), iso.pt(fX0 + fW, fY, 0), iso.pt(fX0 + fW, fY, g.facH), iso.pt(fX0, fY, g.facH)], "none", "#5a67a6", 1.1, 'stroke-dasharray="5,4"'));
      }
    }

    if (st.showDims) {
      var dA0 = iso.pt(0, roomD + 16, 0), dA1 = iso.pt(roomW, roomD + 16, 0);
      s.push(iso.line(dA0, dA1, "#5260a3", 1.0));
      s.push('<text x="' + ((dA0[0] + dA1[0]) / 2).toFixed(1) + '" y="' + ((dA0[1] + dA1[1]) / 2 + 12).toFixed(1) + '" font-size="9.5" font-weight="800" text-anchor="middle" fill="#424f8c">Стена А: ' + roomW + ' мм · H ' + g.effH + '</text>');
    }

    s.push('<text x="16" y="18" font-size="11" font-weight="800" fill="#0f172a">3D-аксонометрия гардеробной (' + esc(DR_LAYOUT_LABELS[d.layout]) + ')</text>');
    s.push('<text x="16" y="31" font-size="9.5" fill="#64748b">' + (g.hasFacade ? (esc(DR_FACADE_MODE_LABELS[d.facadeMode]) + (st.openDoors ? ' · фасады скрыты' : ' · фасады показаны')) : 'Открытая система без фасадов') + '</text>');
    s.push('</svg>');
    el.innerHTML = s.join("");
    if (typeof syncIso3DToolbar === "function") syncIso3DToolbar("dressing", el);
  }

  function buildDressingWaText(dObj) {
    var d = normalizeDressing(dObj || state.curD);
    var r = calcDressing(d);
    var g = r.geo;
    var lines = [
      "Расчёт гардеробной: " + (d.name || "Гардеробная"),
      "• Конфигурация: " + DR_LAYOUT_LABELS[d.layout] + " (" + g.walls.map(function(w) { return w.key + " " + w.len; }).join(" × ") + " мм, h=" + g.effH + ", гл. " + g.D + " мм)",
      "• Наполнение: " + d.rods + " шт. штанг, " + d.shelves + " полок" + (d.shoeShelves ? (", " + d.shoeShelves + " обувн.") : "") + (g.totalDrawers ? (", " + g.totalDrawers + " ящ.") : ""),
      "• Корпус: " + getWardrobeMatRu(d.bodyMat)
    ];
    if (g.hasFacade) {
      lines.push("• Фасады ниши: " + DR_FACADE_MODE_LABELS[d.facadeMode] + " — " + g.facW + "×" + g.facH + " мм, " + g.facDoors + " ств. (" + getWardrobeMatRu(d.facadeMat) + ")");
    } else {
      lines.push("• Фасады: без фасадов (открытая)");
    }
    if (r.deliverySum > 0) lines.push("• " + r.deliveryNote);
    lines.push("• " + r.mountNote);
    lines.push("• Итого: " + fmt(r.rounded));
    return lines.join("\n");
  }

  function renderDressing() {
    var d = normalizeDressing(state.curD);
    var res = calcDressing(d);
    var g = res.geo;

    var valMap = {
      dName: d.name || "", dLayout: d.layout, dWallA: d.wallA, dWallB: d.wallB, dWallC: d.wallC,
      dHeight: d.height, dDepth: d.depth, dRods: d.rods, dShelves: d.shelves, dShoeShelves: d.shoeShelves,
      dDrawersFirmax: d.drawersFirmax, dDrawersBall: d.drawersBall,
      dFacadeMode: d.facadeMode, dFacadeWidth: d.facadeWidth, dFacadeHeight: d.facadeHeight,
      dFacadeDoors: d.facadeDoors, dFacadeMat: d.facadeMat,
      dBodyMat: d.bodyMat, dWaste: d.waste, dCutKerf: d.cutKerf, dCutTrim: d.cutTrim, dCutGrainMode: d.cutGrainMode,
      dDeliveryCustom: d.deliveryCustom, dMountMode: d.mountMode, dMountFix: d.mountFix
    };
    Object.keys(valMap).forEach(function(id) { setValIfIdle(id, valMap[id]); });

    var chkMap = {
      dStretch: d.stretch, dTopMezzanine: d.topMezzanine, dHasUtility: d.hasUtility,
      dLedPerim: d.ledPerim, dHdf: d.hdf, dUseCutInPrice: d.useCutInPrice
    };
    Object.keys(chkMap).forEach(function(id) { var el = document.getElementById(id); if (el) el.checked = !!chkMap[id]; });

    var wbWrap = document.getElementById("dWallBWrap"); if (wbWrap) wbWrap.style.display = d.layout !== "straight" ? "flex" : "none";
    var wcWrap = document.getElementById("dWallCWrap"); if (wcWrap) wcWrap.style.display = d.layout === "U" ? "flex" : "none";
    var facBox = document.getElementById("dFacadeFields"); if (facBox) facBox.style.display = g.hasFacade ? "block" : "none";
    var dcWrap = document.getElementById("dDeliveryCustomWrap"); if (dcWrap) dcWrap.style.display = d.deliveryCity === "__custom__" ? "flex" : "none";
    var mfWrap = document.getElementById("dMountFixWrap"); if (mfWrap) mfWrap.style.display = d.mountMode === "include_fix" ? "flex" : "none";
    populateDeliverySelect("dDeliveryCity", d.deliveryCity || "", true);

    var estBody = document.getElementById("dEstimateBody");
    if (estBody) {
      estBody.innerHTML = res.lines.map(function(l) {
        var isInfo = l.name.indexOf("↳") === 0;
        return '<tr' + (isInfo ? ' class="est-sub-row"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isInfo ? '—' : fmt(l.sum)) + '</td></tr>';
      }).join("") + '<tr style="background:#eef2ff;font-weight:800;"><td colspan="2">Итого (с округлением мебели до 1 000 ₽)</td><td class="num">' + fmt(res.rounded) + '</td></tr>';
    }

    var htVal = document.getElementById("dHeroTotalVal"); if (htVal) htVal.textContent = fmt(res.rounded);
    var htSub = document.getElementById("dHeroTotalSub"); if (htSub) htSub.textContent = DR_LAYOUT_LABELS[d.layout] + " · " + (g.totalLinearMm / 1000).toFixed(2) + " м · " + res.mountNote;
    var alertsEl = document.getElementById("dAlertsBox");
    if (alertsEl) {
      alertsEl.innerHTML = (res.warnings || []).map(function(w) {
        return '<div class="alert-item ' + w.level + '">' + esc(w.text) + '</div>';
      }).join("");
    }

    renderExtrasListDom("dCustomExtrasList", d.customExtras || [], "d-extra");
    renderDressingSvg(d, res);
    renderCuttingSection({ kpis: "dCutKpis", alerts: "dCutAlerts", maps: "dCutMapsBox", tbody: "dPartsTableBody" }, res);
    var cBadge = document.getElementById("dCutMapsBadge");
    if (cBadge && res.cutGroups) {
      cBadge.textContent = res.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0) + " л. · " + res.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.";
      cBadge.className = "acc-badge on";
    }

    var prHdr = document.getElementById("dPrintHeader");
    if (prHdr) {
      prHdr.innerHTML = '<div class="kp-header"><div class="kp-header-top"><h1 class="kp-title">' + esc(d.name || "Гардеробная") + '</h1><div class="kp-date">Дата: ' + new Date().toLocaleDateString("ru-RU") + '</div></div>' +
        '<div class="kp-specs"><div><strong>Конфигурация:</strong> ' + esc(DR_LAYOUT_LABELS[d.layout]) + ' (' + g.walls.map(function(w) { return w.key + ":" + w.len; }).join(" · ") + ' мм)</div><div><strong>Фасады ниши:</strong> ' + esc(DR_FACADE_MODE_LABELS[d.facadeMode]) + '</div></div>' +
        '<div class="kp-total-box"><span class="kp-sum">Итого: ' + fmt(res.rounded) + '</span><span class="kp-mount">' + esc(res.mountNote) + '</span></div></div>';
    }

    if (state.mode === "dressing") updateMobileStickyBar(fmt(res.rounded), "Гардеробная · " + (g.totalLinearMm / 1000).toFixed(1) + " м");
    syncWorkshopNotesUI("d", d);
    renderCalcLeadBrief("dressing");
    recordHistorySnapshot("dressing", d);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function initDressingEvents() {
    var view = document.getElementById("view-dressing");
    if (!view) return;

    function syncD() {
      var d = state.curD;
      d.name = document.getElementById("dName").value;
      d.layout = document.getElementById("dLayout").value;
      d.wallA = Number(document.getElementById("dWallA").value) || 2400;
      d.wallB = Number(document.getElementById("dWallB").value) || 1600;
      d.wallC = Number(document.getElementById("dWallC").value) || 1600;
      d.height = Number(document.getElementById("dHeight").value) || 2500;
      d.depth = Number(document.getElementById("dDepth").value) || 500;
      d.stretch = document.getElementById("dStretch").checked;
      d.rods = Math.max(0, Number(document.getElementById("dRods").value) || 0);
      d.shelves = Math.max(0, Number(document.getElementById("dShelves").value) || 0);
      d.shoeShelves = Math.max(0, Number(document.getElementById("dShoeShelves").value) || 0);
      d.drawersFirmax = Math.max(0, Number(document.getElementById("dDrawersFirmax").value) || 0);
      d.drawersBall = Math.max(0, Number(document.getElementById("dDrawersBall").value) || 0);
      d.topMezzanine = document.getElementById("dTopMezzanine").checked;
      d.hasUtility = document.getElementById("dHasUtility").checked;
      d.ledPerim = document.getElementById("dLedPerim").checked;
      d.hdf = document.getElementById("dHdf").checked;
      d.facadeMode = document.getElementById("dFacadeMode").value;
      d.facadeWidth = Number(document.getElementById("dFacadeWidth").value) || d.wallA;
      d.facadeHeight = Number(document.getElementById("dFacadeHeight").value) || d.height;
      d.facadeDoors = Number(document.getElementById("dFacadeDoors").value) || 2;
      d.facadeMat = document.getElementById("dFacadeMat").value;
      d.bodyMat = document.getElementById("dBodyMat").value;
      d.waste = Number(document.getElementById("dWaste").value);
      d.cutKerf = Number(document.getElementById("dCutKerf").value);
      d.cutTrim = Number(document.getElementById("dCutTrim").value);
      d.cutGrainMode = document.getElementById("dCutGrainMode").value;
      d.useCutInPrice = document.getElementById("dUseCutInPrice").checked;
      d.deliveryCity = document.getElementById("dDeliveryCity").value || "";
      d.deliveryCustom = Math.max(0, Number(document.getElementById("dDeliveryCustom").value) || 0);
      d.mountMode = document.getElementById("dMountMode").value || "separate_10";
      d.mountFix = Math.max(0, Number(document.getElementById("dMountFix").value) || 0);
      renderDressing();
    }

    ["dName", "dLayout", "dWallA", "dWallB", "dWallC", "dHeight", "dDepth", "dStretch",
     "dRods", "dShelves", "dShoeShelves", "dDrawersFirmax", "dDrawersBall", "dTopMezzanine", "dHasUtility", "dLedPerim", "dHdf",
     "dFacadeMode", "dFacadeWidth", "dFacadeHeight", "dFacadeDoors", "dFacadeMat",
     "dBodyMat", "dWaste", "dCutKerf", "dCutTrim", "dCutGrainMode", "dUseCutInPrice",
     "dDeliveryCity", "dDeliveryCustom", "dMountMode", "dMountFix"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", syncD);
      el.addEventListener("change", syncD);
    });

    document.getElementById("dSyncFacadeDimsBtn").addEventListener("click", function() {
      state.curD.facadeWidth = state.curD.wallA;
      state.curD.facadeHeight = Math.max(1500, state.curD.height - (state.curD.stretch ? 100 : 0));
      renderDressing();
      toast("Размеры фасада ниши синхронизированы со стеной А");
    });

    document.getElementById("dAddExtraBtn").addEventListener("click", function() {
      var name = String(document.getElementById("dExtraName").value || "").trim();
      var qty = Math.max(1, Number(document.getElementById("dExtraQty").value) || 1);
      var price = Math.max(0, Number(document.getElementById("dExtraSum").value) || 0);
      if (!name) { toast("Введите название доп. работы"); return; }
      if (!Array.isArray(state.curD.customExtras)) state.curD.customExtras = [];
      state.curD.customExtras.push({ id: uid(), kind: "work", name: name, qty: qty, price: price });
      document.getElementById("dExtraName").value = "";
      renderDressing();
    });
    document.getElementById("dCustomExtrasList").addEventListener("click", function(e) {
      var idx = e.target.getAttribute("data-d-extra-del");
      if (idx != null) { state.curD.customExtras.splice(Number(idx), 1); renderDressing(); }
    });

    document.getElementById("dSaveBtn").addEventListener("click", function() {
      var obj = clone(state.curD); obj.kind = "dressing";
      if (!obj.id) obj.id = uid();
      var i = state.projects.findIndex(function(p) { return p.id === obj.id; });
      stampProjectSave(obj, i >= 0 ? state.projects[i] : null);
      state.curD.id = obj.id; state.curD.updatedAt = obj.updatedAt; state.curD._rev = obj._rev;
      if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
      if (i >= 0) state.projects[i] = obj; else state.projects.unshift(obj);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      syncEstimateToLinkedLead(obj, calcDressing(obj).rounded);
      updateDirtyIndicators(); saveDraftDebounced();
      toast("Гардеробная сохранена");
    });
    document.getElementById("dNewBtn").addEventListener("click", function() {
      state.curD = normalizeDressing(Object.assign(defaultDressing(), { id: uid(), name: "Новая гардеробная" }));
      resetHistoryStack("dressing", state.curD);
      renderDressing();
    });
    document.getElementById("dVariantBtn").addEventListener("click", function() { createProjectVariant("dressing"); });
    document.getElementById("dUndoBtn").addEventListener("click", function() { applyHistoryStep("dressing", "undo"); });
    document.getElementById("dRedoBtn").addEventListener("click", function() { applyHistoryStep("dressing", "redo"); });
    document.getElementById("dCopyBtn").addEventListener("click", function() { copyText(buildDressingWaText(state.curD), "КП по гардеробной скопировано для WA/TG"); });
    document.getElementById("dShareBtn").addEventListener("click", function() { exportOrShareScheme("dressing", true); });
    document.getElementById("dExportPngBtn").addEventListener("click", function() { exportOrShareScheme("dressing", false); });
    document.getElementById("dZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("dressing"); });
    document.getElementById("dPrintBtn").addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("dressing");
      else printWithClass("print-client");
    });
    document.getElementById("dCopyPartsBtn").addEventListener("click", function() {
      var r = calcDressing(state.curD);
      copyText(formatCutPartsText(state.curD.name || "Гардеробная", r.geo.walls.map(function(w) { return w.key + ":" + w.len; }).join("×") + "×" + r.geo.effH + " мм", r, state.curD.workshopNotes), "Деталировка гардеробной скопирована");
    });
    document.getElementById("dPrintCutBtn").addEventListener("click", function() {
      var det = document.getElementById("dPartsDetails"); if (det) det.open = true;
      var acc = document.getElementById("dCutMapsAcc"); if (acc) acc.open = true;
      printWithClass("print-workshop");
    });

    var dSchemeTabs = document.getElementById("dSchemeTabs");
    if (dSchemeTabs) {
      dSchemeTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-d-scheme]");
        if (!btn) return;
        var mode = btn.getAttribute("data-d-scheme");
        dSchemeTabs.querySelectorAll("[data-d-scheme]").forEach(function(b) { b.classList.toggle("active", b === btn); });
        document.getElementById("dSvgPlan").classList.toggle("svg-pane-hidden", mode !== "plan" && mode !== "both");
        document.getElementById("dSvgElev").classList.toggle("svg-pane-hidden", mode !== "elev" && mode !== "both");
        document.getElementById("dSvg3D").classList.toggle("svg-pane-hidden", mode !== "3d");
        var is3d = (mode === "3d");
        document.getElementById("d3DOpenBtn").style.display = is3d ? "inline-flex" : "none";
        document.getElementById("d3DRotateBtn").style.display = is3d ? "inline-flex" : "none";
      });
    }
    document.getElementById("d3DOpenBtn").addEventListener("click", function() {
      iso3DViewState.dressing.openDoors = !iso3DViewState.dressing.openDoors;
      this.textContent = iso3DViewState.dressing.openDoors ? "🚪 Показать фасады" : "🚪 Скрыть фасады";
      this.classList.toggle("btn-primary", iso3DViewState.dressing.openDoors);
      renderDressing3DSvg(state.curD, calcDressing(state.curD));
    });
    document.getElementById("d3DRotateBtn").addEventListener("click", function() {
      iso3DViewState.dressing.flip = !iso3DViewState.dressing.flip;
      renderDressing3DSvg(state.curD, calcDressing(state.curD));
    });
    document.getElementById("dLoadLeadBtn").addEventListener("click", function() {
      var id = document.getElementById("dLeadSelect").value;
      if (!id) { toast("Выберите заявку из списка"); return; }
      applyLeadToCalculator(getLeadById(id), "dressing");
    });
    document.getElementById("dOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  }
