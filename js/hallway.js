/* =====================================================================
   MebelApp — js/hallway.js (v54 modular: 6-й режим — «Прихожая»)
   Шкаф + обувница/банкетка с сидушкой + панель с рейками/крючками + зеркало с LED.
   Включает 2D-фасад, 3D-аксонометрию, 2D-раскрой ЛДСП, смету, WA/TG и PDF.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var HW_THICK = 16;

  var HW_BENCH_LABELS = {
    flap:    "Откидная обувница",
    drawers: "Выдвижные ящики",
    hinged:  "Распашная тумба",
    open:    "Открытые полки для обуви"
  };

  var HW_UPPER_LABELS = {
    antresol: "Антресоль под потолок",
    shelf:    "Открытая полка для шапок",
    none:     "Без верхнего яруса"
  };

  var HW_MIRROR_LABELS = {
    full:    "Зеркало в полный рост",
    console: "Зеркало + подвесная консоль с ящиком"
  };

  function defaultHallway() {
    return {
      id: "h_default",
      kind: "hallway",
      name: "Прихожая 2400×2500",
      width: 2400,
      height: 2500,
      depth: 450,
      stretch: false,
      cabSide: "left",
      hasWardrobe: true,
      cabWidth: 1000,
      cabDoors: 2,
      cabDoorKind: "hinged",
      cabAntresol: true,
      cabAntresolH: 450,
      cabRods: 1,
      cabShelves: 4,
      cabDrawers: 2,
      hasBench: true,
      benchWidth: 900,
      benchHeight: 460,
      benchType: "flap",
      hasCushion: true,
      cushionPrice: 4500,
      hasSlats: true,
      slatsPrice: 6000,
      hooksQty: 5,
      hookPrice: 350,
      benchUpper: "antresol",
      benchLed: true,
      hasMirror: true,
      mirrorWidth: 500,
      mirrorType: "console",
      mirrorLed: true,
      mirrorPrice: 7000,
      bodyMat: "uvadrev_wood",
      facadeMat: "uvadrev_plain",
      sameColor: false,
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
      mountFix: 10000,
      workshopNotes: ""
    };
  }

  function normalizeHallway(h) {
    var def = defaultHallway();
    if (!h || typeof h !== "object") return def;
    h.kind = "hallway";
    h.width = Math.max(900, Math.min(5500, Math.round(Number(h.width) || def.width)));
    h.height = Math.max(1800, Math.min(3400, Math.round(Number(h.height) || def.height)));
    h.depth = Math.max(280, Math.min(700, Math.round(Number(h.depth) || def.depth)));
    h.stretch = !!h.stretch;
    h.cabSide = (h.cabSide === "right") ? "right" : "left";

    h.hasWardrobe = (h.hasWardrobe !== false);
    h.cabWidth = Math.max(400, Math.min(3000, Math.round(Number(h.cabWidth) || def.cabWidth)));
    h.cabDoors = Math.max(1, Math.min(5, Math.floor(Number(h.cabDoors) || 2)));
    h.cabDoorKind = (h.cabDoorKind === "sliding") ? "sliding" : "hinged";
    h.cabAntresol = !!h.cabAntresol;
    h.cabAntresolH = Math.max(250, Math.min(900, Math.round(Number(h.cabAntresolH) || 450)));
    h.cabRods = Math.max(0, Math.min(2, Math.floor(Number(h.cabRods != null ? h.cabRods : 1))));
    h.cabShelves = Math.max(0, Math.min(12, Math.floor(Number(h.cabShelves != null ? h.cabShelves : 4))));
    h.cabDrawers = Math.max(0, Math.min(6, Math.floor(Number(h.cabDrawers != null ? h.cabDrawers : 2))));

    h.hasBench = (h.hasBench !== false);
    h.benchWidth = Math.max(400, Math.min(2400, Math.round(Number(h.benchWidth) || def.benchWidth)));
    h.benchHeight = Math.max(350, Math.min(700, Math.round(Number(h.benchHeight) || 460)));
    if (!HW_BENCH_LABELS[h.benchType]) h.benchType = "flap";
    h.hasCushion = !!h.hasCushion;
    h.cushionPrice = Math.max(0, Math.round(Number(h.cushionPrice != null ? h.cushionPrice : 4500)));
    h.hasSlats = !!h.hasSlats;
    h.slatsPrice = Math.max(0, Math.round(Number(h.slatsPrice != null ? h.slatsPrice : 6000)));
    h.hooksQty = Math.max(0, Math.min(16, Math.floor(Number(h.hooksQty != null ? h.hooksQty : 5))));
    h.hookPrice = Math.max(0, Math.round(Number(h.hookPrice != null ? h.hookPrice : 350)));
    if (!HW_UPPER_LABELS[h.benchUpper]) h.benchUpper = "antresol";
    h.benchLed = !!h.benchLed;

    h.hasMirror = !!h.hasMirror;
    h.mirrorWidth = Math.max(300, Math.min(1200, Math.round(Number(h.mirrorWidth) || 500)));
    if (!HW_MIRROR_LABELS[h.mirrorType]) h.mirrorType = "console";
    h.mirrorLed = !!h.mirrorLed;
    h.mirrorPrice = Math.max(0, Math.round(Number(h.mirrorPrice != null ? h.mirrorPrice : 7000)));

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    if (validBody.indexOf(h.bodyMat) < 0) h.bodyMat = "uvadrev_wood";
    var validFac = validBody.concat(["film_plain", "film_milled", "enamel_plain", "enamel_milled", "glass_plain", "glass_rib", "mirror_sliding"]);
    if (validFac.indexOf(h.facadeMat) < 0) h.facadeMat = h.bodyMat;
    h.sameColor = !!h.sameColor;
    if (["ball", "firmax", "blum"].indexOf(h.drawerBrand) < 0) h.drawerBrand = "firmax";
    h.hdf = (h.hdf !== false);
    if (h.waste == null || !isFinite(Number(h.waste))) h.waste = 15;
    h.waste = Math.max(0, Math.min(50, Number(h.waste)));
    if (h.cutKerf == null || !isFinite(Number(h.cutKerf))) h.cutKerf = 4;
    if (h.cutTrim == null || !isFinite(Number(h.cutTrim))) h.cutTrim = 10;
    if (!h.cutGrainMode) h.cutGrainMode = "auto";
    h.useCutInPrice = !!h.useCutInPrice;
    if (h.deliveryCity == null) h.deliveryCity = "";
    if (!isFinite(Number(h.deliveryCustom))) h.deliveryCustom = 0;
    if (!Array.isArray(h.customExtras)) h.customExtras = [];
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(h.mountMode) < 0) h.mountMode = "separate_10";
    if (!isFinite(Number(h.mountFix))) h.mountFix = 10000;
    if (typeof h.workshopNotes !== "string") h.workshopNotes = "";
    return h;
  }

  function equalizeHallwayZones(h) {
    normalizeHallway(h);
    var active = [];
    if (h.hasWardrobe) active.push("cabWidth");
    if (h.hasBench) active.push("benchWidth");
    if (h.hasMirror) active.push("mirrorWidth");
    if (!active.length) return;
    var curSum = active.reduce(function(s, k) { return s + h[k]; }, 0);
    if (curSum <= 0) return;
    var scale = h.width / curSum;
    var sum = 0;
    active.forEach(function(k, idx) {
      if (idx === active.length - 1) {
        h[k] = Math.max(300, h.width - sum);
      } else {
        var v = Math.max(300, Math.round((h[k] * scale) / 10) * 10);
        h[k] = v;
        sum += v;
      }
    });
  }

  function hallwayGeo(h) {
    normalizeHallway(h);
    var effH = Math.max(1700, h.height - (h.stretch ? 100 : 0));
    var D = h.depth;
    var antH = (h.cabAntresol || h.benchUpper === "antresol") ? Math.min(h.cabAntresolH, Math.max(250, effH - 1300)) : 0;
    var mainH = effH - (h.cabAntresol ? antH : 0);

    var zones = [];
    if (h.hasWardrobe) zones.push({ kind: "wardrobe", w: h.cabWidth, label: "Шкаф" });
    if (h.hasBench)    zones.push({ kind: "bench",    w: h.benchWidth, label: "Вешалка / обувница" });
    if (h.hasMirror)   zones.push({ kind: "mirror",   w: h.mirrorWidth, label: "Зеркало" });
    if (h.cabSide === "right") zones.reverse();

    var curX = 0;
    zones.forEach(function(z) { z.x = curX; curX += z.w; });
    var sumW = curX;
    var W = sumW > 0 ? sumW : h.width;

    var totalHinges = 0;
    var totalDrawers = 0;
    var facArea = 0;
    var glassPerimM = 0;

    if (h.hasWardrobe) {
      facArea += (h.cabWidth * effH) / 1e6;
      if (h.cabDoorKind === "hinged") {
        var perD = mainH >= 2200 ? 5 : (mainH >= 1500 ? 4 : 3);
        totalHinges += h.cabDoors * perD;
        if (h.cabAntresol) totalHinges += h.cabDoors * (antH >= 900 ? 3 : 2);
      }
      var dwW = h.cabWidth / Math.max(1, h.cabDoors);
      glassPerimM += h.cabDoors * 2 * ((mainH + dwW) / 1000);
      if (h.cabAntresol) glassPerimM += h.cabDoors * 2 * ((antH + dwW) / 1000);
      totalDrawers += h.cabDrawers;
    }

    if (h.hasBench) {
      if (h.benchType === "flap") {
        var fCols = h.benchWidth >= 1100 ? 2 : 1;
        totalHinges += fCols * 2;
        facArea += (h.benchWidth * h.benchHeight) / 1e6;
      } else if (h.benchType === "hinged") {
        var bDoors = h.benchWidth >= 700 ? 2 : 1;
        totalHinges += bDoors * 2;
        facArea += (h.benchWidth * h.benchHeight) / 1e6;
      } else if (h.benchType === "drawers") {
        var bDr = h.benchWidth >= 1000 ? 2 : 1;
        totalDrawers += bDr;
        facArea += (h.benchWidth * h.benchHeight) / 1e6;
      }
      if (h.benchUpper === "antresol" && antH > 0) {
        var buDoors = h.benchWidth >= 700 ? 2 : 1;
        totalHinges += buDoors * 2;
        facArea += (h.benchWidth * antH) / 1e6;
      }
    }

    if (h.hasMirror && h.mirrorType === "console") {
      totalDrawers += 1;
      facArea += (h.mirrorWidth * 180) / 1e6;
    }

    var warnings = [];
    if (Math.abs(sumW - h.width) >= 2 && sumW > 0) {
      warnings.push({ level: "warn", text: "Сумма ширин зон (" + sumW + " мм) отличается от общей ширины (" + h.width + " мм) — нажмите «Подогнать под W»." });
    }
    if (h.hasWardrobe && h.cabDoorKind === "sliding" && D < 480) {
      warnings.push({ level: "warn", text: "Для дверей-купе глубина " + D + " мм маловата (направляющие съедают ~90 мм; рекомендуется от 550–600 мм)." });
    }
    if (h.hasWardrobe && h.cabRods > 0 && D < 450) {
      warnings.push({ level: "warn", text: "При глубине " + D + " мм (< 450 мм) используйте выдвижные торцевые штанги вместо поперечной." });
    }
    if (!zones.length) {
      warnings.push({ level: "err", text: "Включите хотя бы одну зону прихожей (шкаф, вешалку или зеркало)." });
    }

    return {
      W: W, requestedW: h.width, effH: effH, mainH: mainH, antH: antH, D: D,
      zones: zones, sumW: sumW, widthMismatch: Math.abs(sumW - h.width) >= 2,
      totalHinges: totalHinges, totalDrawers: totalDrawers,
      facArea: facArea, glassPerimM: glassPerimM, warnings: warnings
    };
  }

  function buildHallwayParts(h, g) {
    var bodyParts = [], facParts = [];
    function pushPart(arr, name, shortName, l, w, qty, cat, grain) {
      var ll = Math.max(10, Math.round(l)), ww = Math.max(10, Math.round(w)), q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grain });
    }

    var D = g.D;
    var shelfD = Math.max(180, D - 24);

    if (h.hasWardrobe) {
      var cw = h.cabWidth;
      var innerW = Math.max(200, cw - 2 * HW_THICK);
      pushPart(bodyParts, "Боковина шкафа прих.", "Бок.шк", g.mainH, D, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Крышка / дно шкафа", "Кр/дн", innerW, D, 2, "body", "вдоль ширины");
      if (cw >= 850) {
        pushPart(bodyParts, "Перегородка шкафа", "Перег.", Math.max(200, g.mainH - 32), shelfD, 1, "divider", "вдоль высоты");
      }
      var shW = cw >= 850 ? Math.round((innerW - HW_THICK) / 2) : innerW;
      if (h.cabShelves > 0) pushPart(bodyParts, "Полка шкафа", "Полка", shW, shelfD, h.cabShelves, "shelf", "вдоль ширины");
      if (h.cabAntresol && g.antH > 0) {
        pushPart(bodyParts, "Боковина антр. шкафа", "Б.антр", g.antH, D, 2, "ant", "вдоль высоты");
        pushPart(bodyParts, "Крышка / дно антр.", "К.антр", innerW, D, 2, "ant", "вдоль ширины");
      }
      if (h.cabDrawers > 0) {
        var boxD = Math.max(220, Math.min(480, D - 80));
        var boxW = Math.max(160, shW - 42);
        pushPart(bodyParts, "Боковина ящика шк.", "Б.ящ", boxD, 140, h.cabDrawers * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Стенка ящика шк.", "С.ящ", Math.max(100, boxW - 32), 140, h.cabDrawers * 2, "drawer", "вдоль ширины");
        pushPart(facParts, "Фасад ящика шк.", "Ф.ящ", Math.max(140, shW - 6), 170, h.cabDrawers, "facade", "вдоль ширины");
      }
      var dw = Math.max(180, Math.round(cw / Math.max(1, h.cabDoors)) - 4);
      pushPart(facParts, "Дверь шкафа прих.", "Дв.шк", Math.max(300, g.mainH - 6), dw, h.cabDoors, "facade", "вдоль высоты");
      if (h.cabAntresol && g.antH > 0) {
        pushPart(facParts, "Фасад антр. шкафа", "Ф.антр", Math.max(150, g.antH - 4), dw, h.cabDoors, "facade", "вдоль высоты");
      }
    }

    if (h.hasBench) {
      var bw = h.benchWidth, bh = h.benchHeight;
      var bInnerW = Math.max(200, bw - 2 * HW_THICK);
      pushPart(bodyParts, "Крышка / дно обувницы", "Кр.об", bw, D, 2, "body", "вдоль ширины");
      pushPart(bodyParts, "Боковина обувницы", "Бок.об", Math.max(120, bh - 32), D, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Полка обувницы", "П.об", bInnerW, shelfD, 1, "shelf", "вдоль ширины");
      if (h.benchType === "flap" || h.benchType === "hinged") {
        var bCols = bw >= (h.benchType === "flap" ? 1100 : 700) ? 2 : 1;
        pushPart(facParts, "Фасад обувницы", "Ф.об", Math.max(120, Math.round(bw / bCols) - 4), Math.max(120, bh - 6), bCols, "facade", "вдоль ширины");
      } else if (h.benchType === "drawers") {
        var bDr = bw >= 1000 ? 2 : 1;
        var bDrW = Math.max(160, Math.round(bInnerW / bDr) - 42);
        pushPart(bodyParts, "Боковина ящ. обувн.", "Б.я.о", Math.max(200, D - 80), 150, bDr * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Стенка ящ. обувн.", "С.я.о", Math.max(100, bDrW - 32), 150, bDr * 2, "drawer", "вдоль ширины");
        pushPart(facParts, "Фасад ящ. обувн.", "Ф.я.о", Math.max(140, Math.round(bw / bDr) - 4), Math.max(120, bh - 6), bDr, "facade", "вдоль ширины");
      }
      // Задний щит вешалки (если без реек или как основа)
      var panelH = Math.max(600, g.effH - bh - (h.benchUpper === "antresol" ? g.antH : 0));
      pushPart(bodyParts, "Щит стеновой вешалки", "Щит.в", panelH, bw, 1, "body", "вдоль высоты");
      if (h.benchUpper === "antresol" && g.antH > 0) {
        pushPart(bodyParts, "Боковина антр. веш.", "Б.а.в", g.antH, D, 2, "ant", "вдоль высоты");
        pushPart(bodyParts, "Крышка/дно антр. веш.", "К.а.в", bInnerW, D, 2, "ant", "вдоль ширины");
        var buCnt = bw >= 700 ? 2 : 1;
        pushPart(facParts, "Фасад антр. вешалки", "Ф.а.в", Math.max(150, g.antH - 4), Math.max(160, Math.round(bw / buCnt) - 4), buCnt, "facade", "вдоль высоты");
      } else if (h.benchUpper === "shelf") {
        pushPart(bodyParts, "Полка верх. для шапок", "П.шап", bw, Math.max(220, D - 40), 1, "shelf", "вдоль ширины");
      }
    }

    if (h.hasMirror && h.mirrorType === "console") {
      var mw = h.mirrorWidth, cd = Math.min(350, D);
      pushPart(bodyParts, "Крышка/дно консоли", "Конс.", mw, cd, 2, "body", "вдоль ширины");
      pushPart(bodyParts, "Боковина консоли", "Б.конс", 148, cd, 2, "body", "вдоль глубины");
      pushPart(facParts, "Фасад ящика консоли", "Ф.конс", Math.max(140, mw - 4), 174, 1, "facade", "вдоль ширины");
    }

    function sumA(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return { bodyParts: bodyParts, facParts: facParts, bodyArea: sumA(bodyParts), facArea: sumA(facParts) };
  }

  function calcHallway(h) {
    normalizeHallway(h);
    var wp = state.prices.wardrobe;
    var kex = state.prices.kitchen.extras;
    var g = hallwayGeo(h);
    var pList = buildHallwayParts(h, g);
    var waste = 1 + (h.waste / 100);
    var kerf = Math.max(0, Math.min(12, Number(h.cutKerf) || 4));
    var trim = Math.max(0, Math.min(30, Number(h.cutTrim) || 10));
    var grainMode = h.cutGrainMode || "auto";
    var useCut = !!h.useCutInPrice;

    var lines = [], total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(h.facadeMat) >= 0;
    var bodyFmt = getSheetFormat(h.bodyMat, wp);
    var facFmt = facIsLdsp ? getSheetFormat(h.facadeMat, wp) : null;
    var cutGroups = [];

    if (facIsLdsp && h.sameColor && h.bodyMat === h.facadeMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), h.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      if (pList.bodyParts.length > 0) {
        var bp = packSheets2D(pList.bodyParts, h.bodyMat, bodyFmt, kerf, trim, grainMode);
        bp.groupTitle = "Корпус ЛДСП";
        bp.groupKey = "body";
        cutGroups.push(bp);
      }
      if (facIsLdsp && pList.facParts.length > 0) {
        var fp = packSheets2D(pList.facParts, h.facadeMat, facFmt, kerf, trim, grainMode);
        fp.groupTitle = "Фасад ЛДСП";
        fp.groupKey = "facade";
        cutGroups.push(fp);
      }
    }

    function sheetsOf(grp, area, fmtInfo) {
      if (area <= 0 && (!grp || grp.partsCount === 0)) return { theo: 0, map: 0, used: 0 };
      var theo = Math.max(1, Math.ceil((area * waste) / fmtInfo.area));
      var map = grp ? Math.max(1, grp.sheetCount + (grp.unplaced.length ? Math.ceil((grp.unplacedArea * waste) / fmtInfo.area) : 0)) : theo;
      return { theo: theo, map: map, used: useCut ? map : theo };
    }

    if (facIsLdsp && h.sameColor && h.bodyMat === h.facadeMat && cutGroups[0]) {
      var sc = sheetsOf(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add("ЛДСП корпус + фасад (" + bodyFmt.label + ")", sc.used + " л. (" + ((pList.bodyArea + pList.facArea) * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sc.map + " л.") + ")", sc.used * wp[h.bodyMat]);
    } else {
      if (pList.bodyParts.length > 0) {
        var sb = sheetsOf(cutGroups[0], pList.bodyArea, bodyFmt);
        add("ЛДСП корпус (" + bodyFmt.label + ")", sb.used + " л. (" + (pList.bodyArea * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sb.map + " л.") + ")", sb.used * wp[h.bodyMat]);
      }
      if (g.facArea > 0) {
        if (facIsLdsp && pList.facParts.length > 0) {
          var fGrp = cutGroups.find(function(c) { return c.groupKey === "facade"; });
          var sf = sheetsOf(fGrp, pList.facArea, facFmt);
          add("ЛДСП фасад (" + facFmt.label + ")", sf.used + " л. (" + (pList.facArea * waste).toFixed(1) + " м²" + (useCut ? ", по раскрою" : ", раскрой: " + sf.map + " л.") + ")", sf.used * wp[h.facadeMat]);
        } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(h.facadeMat) >= 0) {
          add("Фасад (" + getWardrobeMatRu(h.facadeMat) + ")", g.facArea.toFixed(2) + " м²", Math.round(g.facArea * wp[h.facadeMat]));
        } else if (h.facadeMat === "glass_plain" || h.facadeMat === "glass_rib") {
          add("Фасад (" + getWardrobeMatRu(h.facadeMat) + ")", g.facArea.toFixed(2) + " м²", Math.round(g.facArea * wp[h.facadeMat]));
          if (g.glassPerimM > 0) add("Металл. профиль фасада", g.glassPerimM.toFixed(2) + " м", Math.round(g.glassPerimM * wp.profilePerM));
        } else if (h.facadeMat === "mirror_sliding") {
          add("Двери купе (зеркало)", g.facArea.toFixed(2) + " м²", Math.round(g.facArea * wp.mirror_sliding));
        }
      }
    }

    if (h.hasWardrobe && h.cabDoorKind === "sliding" && facIsLdsp) {
      var slArea = (h.cabWidth * g.mainH) / 1e6;
      add("Система купе шкафа (ЛДСП доплата)", slArea.toFixed(2) + " м²", Math.round(slArea * wp.slidingLdspExtra));
    }
    if (g.totalHinges > 0) {
      var isGl = (h.facadeMat === "glass_plain" || h.facadeMat === "glass_rib");
      add("Петли (" + (isGl ? "стекло" : "ЛДСП") + ")", g.totalHinges + " шт", g.totalHinges * (isGl ? wp.hingeGlass : wp.hingeLdsp));
    }
    if (g.totalDrawers > 0) {
      var dRate = h.drawerBrand === "blum" ? (Number(kex.drawerBlum) || 9000) : (h.drawerBrand === "ball" ? (Number(wp.drawerBall) || 500) : (Number(wp.drawerFirmax) || 2500));
      var dLbl = h.drawerBrand === "blum" ? "Blum" : (h.drawerBrand === "ball" ? "шариковые" : "Firmax");
      add("Ящики " + dLbl, g.totalDrawers + " шт", g.totalDrawers * dRate);
    }
    if (h.hasBench && h.hasCushion && h.cushionPrice > 0) {
      add("Мягкая сидушка / подушка на банкетку (" + h.benchWidth + " мм)", "1 шт", h.cushionPrice);
    }
    if (h.hasBench && h.hasSlats && h.slatsPrice > 0) {
      add("Декоративные рейки (баффели) в зоне вешалки", "1 компл.", h.slatsPrice);
    }
    if (h.hasBench && h.hooksQty > 0 && h.hookPrice > 0) {
      add("Крючки для одежды", h.hooksQty + " шт", h.hooksQty * h.hookPrice);
    }
    if (h.hasBench && h.benchLed) {
      var blM = h.benchWidth / 1000;
      add("LED-подсветка зоны вешалки", blM.toFixed(2) + " м", Math.round(blM * (Number(kex.backlightPerM) || 4000)));
    }
    if (h.hasMirror && h.mirrorPrice > 0) {
      add(HW_MIRROR_LABELS[h.mirrorType] + " (" + h.mirrorWidth + " мм" + (h.mirrorLed ? ", LED" : "") + ")", "1 шт", h.mirrorPrice + (h.mirrorLed ? 2500 : 0));
    }
    if (h.hdf && (h.hasWardrobe || h.hasBench)) {
      var hdfA = (((h.hasWardrobe ? h.cabWidth * g.effH : 0) + (h.hasBench ? h.benchWidth * h.benchHeight : 0)) / 1e6);
      add("Задняя стенка ХДФ", hdfA.toFixed(2) + " м²", Math.round(hdfA * wp.hdfPerM2));
    }

    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%)";
    }).join(" · ");
    add("↳ Состав прихожей: " + g.zones.map(function(z) { return z.label + " " + z.w; }).join(" + ") + " мм", g.W + "×" + g.effH + "×" + g.D, 0);
    if (cutBrief) add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, c) { return s + c.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(h, lines, total);
    return {
      lines: lines, exact: adj.total, rounded: adj.rounded,
      furnitureExact: adj.furnitureExact, furnitureRounded: adj.furnitureRounded, extrasSum: adj.extrasSum,
      mountSum: adj.mountSum, mountNote: adj.mountNote, deliverySum: adj.deliverySum, deliveryNote: adj.deliveryNote,
      geo: g, warnings: g.warnings, facIsLdsp: facIsLdsp, cutGroups: cutGroups, partList: pList,
      kerf: kerf, trim: trim, grainMode: grainMode, useCutInPrice: useCut
    };
  }

  function renderHallwaySvg(h, res) {
    var box = document.getElementById("hSvgFacade");
    if (!box) return;
    var g = res.geo;
    var sw = 540, x0 = 28, y0 = 38, rightDim = 54, botPad = 38;
    var maxW = sw - x0 - rightDim;
    var sc = Math.min(maxW / Math.max(800, g.W), 270 / Math.max(1600, g.effH));
    var wPx = g.W * sc, hPx = g.effH * sc;
    var xS = x0 + (maxW - wPx) / 2;
    var sh = y0 + hPx + botPad;
    var floorY = y0 + hPx;
    var bodyPal = isoPaletteForMat(h.bodyMat);
    var facPal = isoPaletteForMat(h.sameColor ? h.bodyMat : h.facadeMat);

    var s = ['<svg viewBox="0 0 ' + sw + ' ' + sh.toFixed(0) + '" width="' + sw + '" height="' + sh.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    s.push('<text x="16" y="16" font-size="11" font-weight="800" fill="#0f172a">Прихожая (фасад): ' + g.W + '×' + g.effH + '×' + g.D + ' мм</text>');
    s.push('<text x="16" y="29" font-size="9" fill="#64748b">' + esc(g.zones.map(function(z) { return z.label + " " + z.w; }).join(" · ")) + '</text>');

    g.zones.forEach(function(z) {
      var zx = xS + z.x * sc, zw = z.w * sc;
      if (z.kind === "wardrobe") {
        var antPx = h.cabAntresol ? g.antH * sc : 0;
        var mainPx = hPx - antPx;
        s.push('<rect x="' + zx.toFixed(1) + '" y="' + y0 + '" width="' + zw.toFixed(1) + '" height="' + hPx.toFixed(1) + '" fill="' + facPal.front + '" stroke="' + facPal.stroke + '" stroke-width="1.3"/>');
        if (antPx > 0) {
          s.push('<line x1="' + zx.toFixed(1) + '" y1="' + (y0 + antPx).toFixed(1) + '" x2="' + (zx + zw).toFixed(1) + '" y2="' + (y0 + antPx).toFixed(1) + '" stroke="' + facPal.stroke + '" stroke-width="1.2"/>');
        }
        var dn = Math.max(1, h.cabDoors);
        for (var i = 1; i < dn; i++) {
          var dx = zx + (zw * i) / dn;
          s.push('<line x1="' + dx.toFixed(1) + '" y1="' + y0 + '" x2="' + dx.toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="' + facPal.stroke + '" stroke-width="0.9"/>');
        }
        for (var di = 0; di < dn; di++) {
          var dcx = zx + (zw * (di + 0.5)) / dn;
          var hx = (di % 2 === 0) ? (zx + (zw * (di + 1)) / dn - 6) : (zx + (zw * di) / dn + 6);
          s.push('<line x1="' + hx.toFixed(1) + '" y1="' + (y0 + antPx + mainPx * 0.42).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (y0 + antPx + mainPx * 0.56).toFixed(1) + '" stroke="#334155" stroke-width="1.6" stroke-linecap="round"/>');
        }
        s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + (y0 + antPx + mainPx * 0.25).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#334155">Шкаф ' + z.w + '</text>');
      } else if (z.kind === "bench") {
        var bhPx = h.benchHeight * sc;
        var bTopY = floorY - bhPx;
        var buPx = (h.benchUpper === "antresol" && g.antH > 0) ? g.antH * sc : 0;
        var panelY0 = y0 + buPx;
        var panelH = Math.max(20, bTopY - panelY0);
        // Задняя панель + рейки
        s.push('<rect x="' + zx.toFixed(1) + '" y="' + panelY0.toFixed(1) + '" width="' + zw.toFixed(1) + '" height="' + panelH.toFixed(1) + '" fill="' + bodyPal.front + '" stroke="' + bodyPal.stroke + '" stroke-width="1"/>');
        if (h.hasSlats) {
          var slatCnt = Math.max(4, Math.min(18, Math.round(z.w / 65)));
          for (var si = 1; si < slatCnt; si++) {
            var slx = zx + (zw * si) / slatCnt;
            s.push('<line x1="' + slx.toFixed(1) + '" y1="' + panelY0.toFixed(1) + '" x2="' + slx.toFixed(1) + '" y2="' + bTopY.toFixed(1) + '" stroke="' + bodyPal.stroke + '" stroke-width="0.9" opacity="0.5"/>');
          }
        }
        if (h.benchLed) {
          s.push('<line x1="' + (zx + 3).toFixed(1) + '" y1="' + (panelY0 + 3).toFixed(1) + '" x2="' + (zx + zw - 3).toFixed(1) + '" y2="' + (panelY0 + 3).toFixed(1) + '" stroke="#f59e0b" stroke-width="2.6"/>');
        }
        // Крючки
        if (h.hooksQty > 0) {
          var hy = panelY0 + Math.min(panelH * 0.34, 52);
          for (var hi = 0; hi < h.hooksQty; hi++) {
            var hkx = zx + (zw * (hi + 0.5)) / h.hooksQty;
            s.push('<circle cx="' + hkx.toFixed(1) + '" cy="' + hy.toFixed(1) + '" r="2.2" fill="#1e293b"/>');
            s.push('<line x1="' + hkx.toFixed(1) + '" y1="' + hy.toFixed(1) + '" x2="' + hkx.toFixed(1) + '" y2="' + (hy + 5).toFixed(1) + '" stroke="#1e293b" stroke-width="1.3"/>');
          }
        }
        // Верхний ярус над вешалкой
        if (h.benchUpper === "antresol" && buPx > 0) {
          s.push('<rect x="' + zx.toFixed(1) + '" y="' + y0 + '" width="' + zw.toFixed(1) + '" height="' + buPx.toFixed(1) + '" fill="' + facPal.front + '" stroke="' + facPal.stroke + '" stroke-width="1.2"/>');
          if (z.w >= 700) s.push('<line x1="' + (zx + zw / 2).toFixed(1) + '" y1="' + y0 + '" x2="' + (zx + zw / 2).toFixed(1) + '" y2="' + (y0 + buPx).toFixed(1) + '" stroke="' + facPal.stroke + '" stroke-width="0.9"/>');
          s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + (y0 + buPx / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#475569">антр.</text>');
        } else if (h.benchUpper === "shelf") {
          s.push('<rect x="' + zx.toFixed(1) + '" y="' + (y0 + 28) + '" width="' + zw.toFixed(1) + '" height="4" fill="' + bodyPal.top + '" stroke="' + bodyPal.stroke + '" stroke-width="0.9"/>');
        }
        // Мягкая сидушка
        var cushPx = h.hasCushion ? Math.max(5, 55 * sc) : 0;
        if (h.hasCushion) {
          s.push('<rect x="' + (zx + 1).toFixed(1) + '" y="' + (bTopY - cushPx).toFixed(1) + '" width="' + Math.max(6, zw - 2).toFixed(1) + '" height="' + cushPx.toFixed(1) + '" rx="3" fill="#d6ccc2" stroke="#57534e" stroke-width="1"/>');
        }
        // Тумба-обувница
        s.push('<rect x="' + zx.toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + zw.toFixed(1) + '" height="' + bhPx.toFixed(1) + '" fill="' + (h.benchType === "open" ? "#f8fafc" : facPal.front) + '" stroke="' + facPal.stroke + '" stroke-width="1.2"/>');
        s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + (bTopY + bhPx / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#334155">' + esc(h.benchType === "open" ? "полки обуви" : "обувница") + '</text>');
      } else if (z.kind === "mirror") {
        var isCons = (h.mirrorType === "console");
        var mirTop = y0 + 24;
        var mirBot = isCons ? (floorY - 780 * sc) : (floorY - 6);
        if (h.mirrorLed) {
          s.push('<rect x="' + (zx + 3).toFixed(1) + '" y="' + (mirTop - 3).toFixed(1) + '" width="' + Math.max(8, zw - 6).toFixed(1) + '" height="' + Math.max(24, mirBot - mirTop + 6).toFixed(1) + '" rx="4" fill="none" stroke="#f59e0b" stroke-width="3" opacity="0.65"/>');
        }
        s.push('<rect x="' + (zx + 6).toFixed(1) + '" y="' + mirTop.toFixed(1) + '" width="' + Math.max(8, zw - 12).toFixed(1) + '" height="' + Math.max(20, mirBot - mirTop).toFixed(1) + '" rx="3" fill="#e0f2fe" stroke="#0369a1" stroke-width="1.2"/>');
        s.push('<line x1="' + (zx + 12).toFixed(1) + '" y1="' + (mirTop + 18).toFixed(1) + '" x2="' + (zx + zw * 0.55).toFixed(1) + '" y2="' + (mirTop + 8).toFixed(1) + '" stroke="#ffffff" stroke-width="2" opacity="0.85"/>');
        s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + ((mirTop + mirBot) / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#0369a1">Зеркало</text>');
        if (isCons) {
          var consY = mirBot + 8, consH = Math.max(14, 180 * sc);
          s.push('<rect x="' + (zx + 2).toFixed(1) + '" y="' + consY.toFixed(1) + '" width="' + Math.max(8, zw - 4).toFixed(1) + '" height="' + consH.toFixed(1) + '" fill="' + facPal.front + '" stroke="' + facPal.stroke + '" stroke-width="1.1"/>');
          s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + (consY + consH / 2 + 2.5).toFixed(1) + '" font-size="6.3" font-weight="700" text-anchor="middle" fill="#334155">консоль</text>');
        }
      }
      // Ширина зоны снизу
      s.push('<text x="' + (zx + zw / 2).toFixed(1) + '" y="' + (floorY + 13).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#334155">' + z.w + '</text>');
    });

    // Пол и общая ширина/высота
    s.push('<line x1="' + (xS - 10).toFixed(1) + '" y1="' + floorY.toFixed(1) + '" x2="' + (xS + wPx + 10).toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    s.push('<text x="' + (xS + wPx / 2).toFixed(1) + '" y="' + (floorY + 27).toFixed(1) + '" font-size="9.5" font-weight="800" text-anchor="middle" fill="#0f172a">Общая ширина: ' + g.W + ' мм</text>');
    s.push('<line x1="' + (xS + wPx + 14).toFixed(1) + '" y1="' + y0 + '" x2="' + (xS + wPx + 14).toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#334155" stroke-width="1"/>');
    s.push('<text x="' + (xS + wPx + 28).toFixed(1) + '" y="' + (y0 + hPx / 2 + 3).toFixed(1) + '" font-size="9" font-weight="800" text-anchor="middle" fill="#0f172a">' + g.effH + '</text>');
    s.push('</svg>');
    box.innerHTML = s.join("");

    renderHallway3DSvg(h, res);
  }

  function renderHallway3DSvg(h, res) {
    var el = document.getElementById("hSvg3D");
    if (!el || typeof createIsoEngine !== "function") return;
    var g = res.geo;
    var st = iso3DViewState.hallway;
    var iso = createIsoEngine(g.W, g.effH, g.D, st);
    var bodyPal = isoPaletteForMat(h.bodyMat);
    var facPal = isoPaletteForMat(h.sameColor ? h.bodyMat : h.facadeMat, st.facadeTint);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    var sh0 = iso.pt(-20, -10, 0), sh1 = iso.pt(g.W + 30, -10, 0), sh2 = iso.pt(g.W + 30, g.D + 50, 0), sh3 = iso.pt(-20, g.D + 50, 0);
    s.push(iso.poly([sh0, sh1, sh2, sh3], "rgba(15,23,42,0.06)", "none", 0));

    g.zones.forEach(function(z) {
      if (z.kind === "wardrobe") {
        iso.box(s, z.x, 0, 0, z.w, g.D - 16, g.effH, bodyPal, 0.9);
        var dn = Math.max(1, h.cabDoors);
        var dw = z.w / dn;
        var mainH = h.cabAntresol ? g.mainH : g.effH;
        if (!st.openDoors) {
          for (var i = 0; i < dn; i++) {
            iso.frontFace(s, z.x + i * dw + 3, g.D, 4, dw - 6, mainH - 8, facPal, { sw: 0.9 });
            if (h.cabAntresol && g.antH > 0) {
              iso.frontFace(s, z.x + i * dw + 3, g.D, mainH + 3, dw - 6, g.antH - 6, facPal, { sw: 0.85 });
            }
          }
        }
      } else if (z.kind === "bench") {
        // Задняя стеновая панель + рейки
        var pTop = (h.benchUpper === "antresol" && g.antH > 0) ? (g.effH - g.antH) : g.effH;
        iso.box(s, z.x, 0, h.benchHeight, z.w, 28, Math.max(200, pTop - h.benchHeight), bodyPal, 0.8);
        if (h.hasSlats) {
          var scnt = Math.max(4, Math.min(14, Math.round(z.w / 75)));
          for (var si = 1; si < scnt; si++) {
            var sx = z.x + (z.w * si) / scnt;
            s.push(iso.line(iso.pt(sx, 30, h.benchHeight + 40), iso.pt(sx, 30, pTop - 10), bodyPal.stroke, 1.0));
          }
        }
        // Тумба-обувница + сидушка
        iso.box(s, z.x, 0, 0, z.w, g.D, h.benchHeight, h.benchType === "open" ? bodyPal : facPal, 0.9);
        if (h.hasCushion) {
          iso.box(s, z.x + 8, 20, h.benchHeight, z.w - 16, g.D - 30, 55, { top: "#e7e0d8", front: "#d6ccc2", side: "#bfb4a8", stroke: "#57534e" }, 0.8);
        }
        if (h.benchUpper === "antresol" && g.antH > 0) {
          iso.box(s, z.x, 0, g.effH - g.antH, z.w, g.D, g.antH, facPal, 0.9);
        } else if (h.benchUpper === "shelf") {
          iso.box(s, z.x, 0, g.effH - 320, z.w, Math.max(200, g.D - 40), 22, bodyPal, 0.8);
        }
      } else if (z.kind === "mirror") {
        var mirZ0 = h.mirrorType === "console" ? 820 : 40;
        var mirH = Math.max(400, g.effH - mirZ0 - 120);
        iso.frontFace(s, z.x + 30, 26, mirZ0, Math.max(120, z.w - 60), mirH, isoPaletteForMat("mirror_sliding"), { sw: 1.1 });
        if (h.mirrorType === "console") {
          iso.box(s, z.x + 10, 0, 620, Math.max(140, z.w - 20), Math.min(340, g.D), 170, facPal, 0.9);
        }
      }
    });

    if (st.showDims) {
      g.zones.forEach(function(z) {
        var zp = iso.pt(z.x + z.w / 2, g.D + 12, 80);
        s.push('<rect x="' + (zp[0] - 20).toFixed(1) + '" y="' + (zp[1] - 8).toFixed(1) + '" width="40" height="13" rx="3" fill="rgba(255,255,255,0.92)" stroke="#b84b62" stroke-width="0.7"/>');
        s.push('<text x="' + zp[0].toFixed(1) + '" y="' + (zp[1] + 2).toFixed(1) + '" font-size="8.5" font-weight="800" text-anchor="middle" fill="#9c3b50">' + Math.round(z.w) + '</text>');
      });
    }

    s.push('<text x="16" y="18" font-size="11" font-weight="800" fill="#0f172a">3D-аксонометрия прихожей: ' + g.W + '×' + g.effH + '×' + g.D + ' мм</text>');
    s.push('<text x="16" y="31" font-size="9.5" fill="#64748b">' + esc(getWardrobeMatRu(h.bodyMat)) + (h.sameColor ? '' : (' / ' + esc(getWardrobeMatRu(h.facadeMat)))) + '</text>');
    s.push('</svg>');
    el.innerHTML = s.join("");
    if (typeof syncIso3DToolbar === "function") syncIso3DToolbar("hallway", el);
  }

  function buildHallwayWaText(hObj) {
    var h = normalizeHallway(hObj || state.curH);
    var r = calcHallway(h);
    var g = r.geo;
    var lines = [
      "Расчёт прихожей: " + (h.name || "Прихожая"),
      "• Габариты: " + g.W + "×" + g.effH + "×" + g.D + " мм",
      "• Состав: " + g.zones.map(function(z) { return z.label + " (" + z.w + " мм)"; }).join(", "),
      "• Материалы: корпус " + getWardrobeMatRu(h.bodyMat) + (h.sameColor ? " (в цвет фасадов)" : (", фасады " + getWardrobeMatRu(h.facadeMat)))
    ];
    if (h.hasBench) {
      var opts = [HW_BENCH_LABELS[h.benchType]];
      if (h.hasCushion) opts.push("мягкая сидушка");
      if (h.hasSlats) opts.push("рейки");
      if (h.hooksQty > 0) opts.push(h.hooksQty + " крючк.");
      if (h.benchLed) opts.push("LED");
      lines.push("• Вешалка и обувница: " + opts.join(", "));
    }
    if (h.hasMirror) lines.push("• Зеркало: " + HW_MIRROR_LABELS[h.mirrorType] + (h.mirrorLed ? " с LED-подсветкой" : ""));
    if (r.deliverySum > 0) lines.push("• " + r.deliveryNote);
    lines.push("• " + r.mountNote);
    lines.push("• Итого: " + fmt(r.rounded));
    return lines.join("\n");
  }

  function renderHallway() {
    var h = normalizeHallway(state.curH);
    var res = calcHallway(h);
    var g = res.geo;

    var valMap = {
      hName: h.name || "", hWidth: h.width, hHeight: h.height, hDepth: h.depth,
      hCabSide: h.cabSide, hCabWidth: h.cabWidth, hCabDoors: h.cabDoors, hCabDoorKind: h.cabDoorKind,
      hCabAntresolH: h.cabAntresolH, hCabRods: h.cabRods, hCabShelves: h.cabShelves, hCabDrawers: h.cabDrawers,
      hBenchWidth: h.benchWidth, hBenchHeight: h.benchHeight, hBenchType: h.benchType,
      hCushionPrice: h.cushionPrice, hSlatsPrice: h.slatsPrice, hHooksQty: h.hooksQty, hHookPrice: h.hookPrice,
      hBenchUpper: h.benchUpper, hMirrorWidth: h.mirrorWidth, hMirrorType: h.mirrorType, hMirrorPrice: h.mirrorPrice,
      hBodyMat: h.bodyMat, hFacadeMat: h.facadeMat, hDrawerBrand: h.drawerBrand, hWaste: h.waste,
      hCutKerf: h.cutKerf, hCutTrim: h.cutTrim, hCutGrainMode: h.cutGrainMode,
      hDeliveryCustom: h.deliveryCustom, hMountMode: h.mountMode, hMountFix: h.mountFix
    };
    Object.keys(valMap).forEach(function(id) { setValIfIdle(id, valMap[id]); });

    var chkMap = {
      hStretch: h.stretch, hHasWardrobe: h.hasWardrobe, hCabAntresol: h.cabAntresol,
      hHasBench: h.hasBench, hHasCushion: h.hasCushion, hHasSlats: h.hasSlats, hBenchLed: h.benchLed,
      hHasMirror: h.hasMirror, hMirrorLed: h.mirrorLed, hSameColor: h.sameColor, hHdf: h.hdf, hUseCutInPrice: h.useCutInPrice
    };
    Object.keys(chkMap).forEach(function(id) { var el = document.getElementById(id); if (el) el.checked = !!chkMap[id]; });

    var wBox = document.getElementById("hWardrobeFields"); if (wBox) wBox.style.display = h.hasWardrobe ? "block" : "none";
    var bBox = document.getElementById("hBenchFields"); if (bBox) bBox.style.display = h.hasBench ? "block" : "none";
    var mBox = document.getElementById("hMirrorFields"); if (mBox) mBox.style.display = h.hasMirror ? "block" : "none";
    var facWrap = document.getElementById("hFacadeMatWrap"); if (facWrap) facWrap.style.display = h.sameColor ? "none" : "flex";
    var dcWrap = document.getElementById("hDeliveryCustomWrap"); if (dcWrap) dcWrap.style.display = h.deliveryCity === "__custom__" ? "flex" : "none";
    var mfWrap = document.getElementById("hMountFixWrap"); if (mfWrap) mfWrap.style.display = h.mountMode === "include_fix" ? "flex" : "none";
    populateDeliverySelect("hDeliveryCity", h.deliveryCity || "", true);

    var estBody = document.getElementById("hEstimateBody");
    if (estBody) {
      estBody.innerHTML = res.lines.map(function(l) {
        var isInfo = l.name.indexOf("↳") === 0;
        return '<tr' + (isInfo ? ' class="est-sub-row"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isInfo ? '—' : fmt(l.sum)) + '</td></tr>';
      }).join("") + '<tr style="background:#fdf2f4;font-weight:800;"><td colspan="2">Итого (с округлением мебели до 1 000 ₽)</td><td class="num">' + fmt(res.rounded) + '</td></tr>';
    }

    var htVal = document.getElementById("hHeroTotalVal"); if (htVal) htVal.textContent = fmt(res.rounded);
    var htSub = document.getElementById("hHeroTotalSub"); if (htSub) htSub.textContent = g.W + "×" + g.effH + "×" + g.D + " мм · " + res.mountNote;
    var alertsEl = document.getElementById("hAlertsBox");
    if (alertsEl) {
      alertsEl.innerHTML = (res.warnings || []).map(function(w) {
        return '<div class="alert-item ' + w.level + '">' + esc(w.text) + '</div>';
      }).join("");
    }

    renderExtrasListDom("hCustomExtrasList", h.customExtras || [], "h-extra");
    renderHallwaySvg(h, res);
    renderCuttingSection({ kpis: "hCutKpis", alerts: "hCutAlerts", maps: "hCutMapsBox", tbody: "hPartsTableBody" }, res);
    var cBadge = document.getElementById("hCutMapsBadge");
    if (cBadge && res.cutGroups) {
      cBadge.textContent = res.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0) + " л. · " + res.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.";
      cBadge.className = "acc-badge on";
    }

    var prHdr = document.getElementById("hPrintHeader");
    if (prHdr) {
      prHdr.innerHTML = '<div class="kp-header"><div class="kp-header-top"><h1 class="kp-title">' + esc(h.name || "Прихожая") + '</h1><div class="kp-date">Дата: ' + new Date().toLocaleDateString("ru-RU") + '</div></div>' +
        '<div class="kp-specs"><div><strong>Габариты:</strong> ' + g.W + '×' + g.effH + '×' + g.D + ' мм</div><div><strong>Материалы:</strong> ' + esc(getWardrobeMatRu(h.bodyMat)) + (h.sameColor ? '' : (' / ' + esc(getWardrobeMatRu(h.facadeMat)))) + '</div></div>' +
        '<div class="kp-total-box"><span class="kp-sum">Итого: ' + fmt(res.rounded) + '</span><span class="kp-mount">' + esc(res.mountNote) + '</span></div></div>';
    }

    if (state.mode === "hallway") updateMobileStickyBar(fmt(res.rounded), "Прихожая · " + g.W + "×" + g.effH);
    syncWorkshopNotesUI("h", h);
    renderCalcLeadBrief("hallway");
    recordHistorySnapshot("hallway", h);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function initHallwayEvents() {
    var view = document.getElementById("view-hallway");
    if (!view) return;

    function syncH() {
      var h = state.curH;
      h.name = document.getElementById("hName").value;
      h.width = Number(document.getElementById("hWidth").value) || 2400;
      h.height = Number(document.getElementById("hHeight").value) || 2500;
      h.depth = Number(document.getElementById("hDepth").value) || 450;
      h.stretch = document.getElementById("hStretch").checked;
      h.cabSide = document.getElementById("hCabSide").value;
      h.hasWardrobe = document.getElementById("hHasWardrobe").checked;
      h.cabWidth = Number(document.getElementById("hCabWidth").value) || 1000;
      h.cabDoors = Number(document.getElementById("hCabDoors").value) || 2;
      h.cabDoorKind = document.getElementById("hCabDoorKind").value;
      h.cabAntresol = document.getElementById("hCabAntresol").checked;
      h.cabAntresolH = Number(document.getElementById("hCabAntresolH").value) || 450;
      h.cabRods = Number(document.getElementById("hCabRods").value) || 0;
      h.cabShelves = Number(document.getElementById("hCabShelves").value) || 0;
      h.cabDrawers = Number(document.getElementById("hCabDrawers").value) || 0;
      h.hasBench = document.getElementById("hHasBench").checked;
      h.benchWidth = Number(document.getElementById("hBenchWidth").value) || 900;
      h.benchHeight = Number(document.getElementById("hBenchHeight").value) || 460;
      h.benchType = document.getElementById("hBenchType").value;
      h.hasCushion = document.getElementById("hHasCushion").checked;
      h.cushionPrice = Math.max(0, Number(document.getElementById("hCushionPrice").value) || 0);
      h.hasSlats = document.getElementById("hHasSlats").checked;
      h.slatsPrice = Math.max(0, Number(document.getElementById("hSlatsPrice").value) || 0);
      h.hooksQty = Math.max(0, Number(document.getElementById("hHooksQty").value) || 0);
      h.hookPrice = Math.max(0, Number(document.getElementById("hHookPrice").value) || 0);
      h.benchUpper = document.getElementById("hBenchUpper").value;
      h.benchLed = document.getElementById("hBenchLed").checked;
      h.hasMirror = document.getElementById("hHasMirror").checked;
      h.mirrorWidth = Number(document.getElementById("hMirrorWidth").value) || 500;
      h.mirrorType = document.getElementById("hMirrorType").value;
      h.mirrorLed = document.getElementById("hMirrorLed").checked;
      h.mirrorPrice = Math.max(0, Number(document.getElementById("hMirrorPrice").value) || 0);
      h.bodyMat = document.getElementById("hBodyMat").value;
      h.facadeMat = document.getElementById("hFacadeMat").value;
      h.sameColor = document.getElementById("hSameColor").checked;
      if (h.sameColor) h.facadeMat = h.bodyMat;
      h.drawerBrand = document.getElementById("hDrawerBrand").value;
      h.hdf = document.getElementById("hHdf").checked;
      h.waste = Number(document.getElementById("hWaste").value);
      h.cutKerf = Number(document.getElementById("hCutKerf").value);
      h.cutTrim = Number(document.getElementById("hCutTrim").value);
      h.cutGrainMode = document.getElementById("hCutGrainMode").value;
      h.useCutInPrice = document.getElementById("hUseCutInPrice").checked;
      h.deliveryCity = document.getElementById("hDeliveryCity").value || "";
      h.deliveryCustom = Math.max(0, Number(document.getElementById("hDeliveryCustom").value) || 0);
      h.mountMode = document.getElementById("hMountMode").value || "separate_10";
      h.mountFix = Math.max(0, Number(document.getElementById("hMountFix").value) || 0);
      renderHallway();
    }

    ["hName", "hWidth", "hHeight", "hDepth", "hStretch", "hCabSide",
     "hHasWardrobe", "hCabWidth", "hCabDoors", "hCabDoorKind", "hCabAntresol", "hCabAntresolH", "hCabRods", "hCabShelves", "hCabDrawers",
     "hHasBench", "hBenchWidth", "hBenchHeight", "hBenchType", "hHasCushion", "hCushionPrice", "hHasSlats", "hSlatsPrice", "hHooksQty", "hHookPrice", "hBenchUpper", "hBenchLed",
     "hHasMirror", "hMirrorWidth", "hMirrorType", "hMirrorLed", "hMirrorPrice",
     "hBodyMat", "hFacadeMat", "hSameColor", "hDrawerBrand", "hHdf", "hWaste", "hCutKerf", "hCutTrim", "hCutGrainMode", "hUseCutInPrice",
     "hDeliveryCity", "hDeliveryCustom", "hMountMode", "hMountFix"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", syncH);
      el.addEventListener("change", syncH);
    });

    document.getElementById("hFitZonesBtn").addEventListener("click", function() {
      equalizeHallwayZones(state.curH);
      renderHallway();
      toast("Ширины зон подогнаны под общую ширину");
    });

    document.getElementById("hAddExtraBtn").addEventListener("click", function() {
      var name = String(document.getElementById("hExtraName").value || "").trim();
      var qty = Math.max(1, Number(document.getElementById("hExtraQty").value) || 1);
      var price = Math.max(0, Number(document.getElementById("hExtraSum").value) || 0);
      if (!name) { toast("Введите название доп. работы"); return; }
      if (!Array.isArray(state.curH.customExtras)) state.curH.customExtras = [];
      state.curH.customExtras.push({ id: uid(), kind: "work", name: name, qty: qty, price: price });
      document.getElementById("hExtraName").value = "";
      renderHallway();
    });
    document.getElementById("hCustomExtrasList").addEventListener("click", function(e) {
      var idx = e.target.getAttribute("data-h-extra-del");
      if (idx != null) { state.curH.customExtras.splice(Number(idx), 1); renderHallway(); }
    });

    document.getElementById("hSaveBtn").addEventListener("click", function() {
      var obj = clone(state.curH); obj.kind = "hallway";
      if (!obj.id) obj.id = uid();
      var i = state.projects.findIndex(function(p) { return p.id === obj.id; });
      stampProjectSave(obj, i >= 0 ? state.projects[i] : null);
      state.curH.id = obj.id; state.curH.updatedAt = obj.updatedAt; state.curH._rev = obj._rev;
      if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
      if (i >= 0) state.projects[i] = obj; else state.projects.unshift(obj);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      syncEstimateToLinkedLead(obj, calcHallway(obj).rounded);
      updateDirtyIndicators(); saveDraftDebounced();
      toast("Прихожая сохранена");
    });
    document.getElementById("hNewBtn").addEventListener("click", function() {
      state.curH = normalizeHallway(Object.assign(defaultHallway(), { id: uid(), name: "Новая прихожая" }));
      resetHistoryStack("hallway", state.curH);
      renderHallway();
    });
    document.getElementById("hVariantBtn").addEventListener("click", function() { createProjectVariant("hallway"); });
    document.getElementById("hUndoBtn").addEventListener("click", function() { applyHistoryStep("hallway", "undo"); });
    document.getElementById("hRedoBtn").addEventListener("click", function() { applyHistoryStep("hallway", "redo"); });
    document.getElementById("hCopyBtn").addEventListener("click", function() { copyText(buildHallwayWaText(state.curH), "КП по прихожей скопировано для WA/TG"); });
    document.getElementById("hShareBtn").addEventListener("click", function() { exportOrShareScheme("hallway", true); });
    document.getElementById("hExportPngBtn").addEventListener("click", function() { exportOrShareScheme("hallway", false); });
    document.getElementById("hZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("hallway"); });
    document.getElementById("hPrintBtn").addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("hallway");
      else printWithClass("print-client");
    });
    document.getElementById("hCopyPartsBtn").addEventListener("click", function() {
      var r = calcHallway(state.curH);
      copyText(formatCutPartsText(state.curH.name || "Прихожая", r.geo.W + "×" + r.geo.effH + "×" + r.geo.D + " мм", r, state.curH.workshopNotes), "Деталировка прихожей скопирована");
    });
    document.getElementById("hPrintCutBtn").addEventListener("click", function() {
      var det = document.getElementById("hPartsDetails"); if (det) det.open = true;
      var acc = document.getElementById("hCutMapsAcc"); if (acc) acc.open = true;
      printWithClass("print-workshop");
    });

    var hSchemeTabs = document.getElementById("hSchemeTabs");
    if (hSchemeTabs) {
      hSchemeTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-h-scheme]");
        if (!btn) return;
        var mode = btn.getAttribute("data-h-scheme");
        hSchemeTabs.querySelectorAll("[data-h-scheme]").forEach(function(b) { b.classList.toggle("active", b === btn); });
        var is3d = (mode === "3d");
        document.getElementById("hSvgFacade").classList.toggle("svg-pane-hidden", is3d);
        document.getElementById("hSvg3D").classList.toggle("svg-pane-hidden", !is3d);
        document.getElementById("h3DOpenBtn").style.display = is3d ? "inline-flex" : "none";
        document.getElementById("h3DRotateBtn").style.display = is3d ? "inline-flex" : "none";
      });
    }
    document.getElementById("h3DOpenBtn").addEventListener("click", function() {
      iso3DViewState.hallway.openDoors = !iso3DViewState.hallway.openDoors;
      this.textContent = iso3DViewState.hallway.openDoors ? "🚪 Закрыть" : "🚪 Открыть";
      this.classList.toggle("btn-primary", iso3DViewState.hallway.openDoors);
      renderHallway3DSvg(state.curH, calcHallway(state.curH));
    });
    document.getElementById("h3DRotateBtn").addEventListener("click", function() {
      iso3DViewState.hallway.flip = !iso3DViewState.hallway.flip;
      renderHallway3DSvg(state.curH, calcHallway(state.curH));
    });
    document.getElementById("hLoadLeadBtn").addEventListener("click", function() {
      var id = document.getElementById("hLeadSelect").value;
      if (!id) { toast("Выберите заявку из списка"); return; }
      applyLeadToCalculator(getLeadById(id), "hallway");
    });
    document.getElementById("hOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  }
