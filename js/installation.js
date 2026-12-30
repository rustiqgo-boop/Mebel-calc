/* =====================================================================
   MebelApp — js/installation.js (v40 modular: Шкаф над инсталляцией)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var INST_THICK = 16;
  var INST_PLINTH_PRESETS = [50, 60, 80, 100, 120, 150];

  var INST_BUILD_LABELS = {
    over_box:    "Над коробом инсталляции",
    floor_penal: "Пенал от пола до потолка"
  };

  var INST_OPENING_LABELS = {
    push:     "Push-to-Open",
    handles:  "С ручками",
    overhang: "Свес фасада (−15 мм)"
  };

  function getInstBaseLabel(inst) {
    if (!inst) return "";
    if (inst.buildKind === "floor_penal") {
      if ((inst.plinthMode || "no_plinth_bottom") === "no_plinth_bottom") return "Без цоколя (полка над коробом)";
      return getPlinthModeRu(inst.plinthMode || "no_plinth_bottom", inst.plinthHeight);
    }
    return inst.hasBottom !== false ? "Над коробом (с дном)" : "Над коробом (без дна)";
  }

  function defaultInstallation() {
    return {
      id: "i_default",
      kind: "installation",
      name: "Шкаф над инсталляцией 900×1400",
      buildKind: "over_box",
      plinthMode: "no_plinth_bottom",
      plinthHeight: 100,
      hasBottom: true,
      width: 900,
      ceiling: 2600,
      stretch: false,
      boxHeight: 1200,
      boxDepth: 220,
      boxGap: 0,
      depth: 220,
      fillerLeft: 0,
      fillerRight: 0,
      fillerTop: 0,
      openNiche: false,
      openNicheH: 300,
      openNicheLed: false,
      antresol: false,
      antresolHeight: 350,
      doors: 2,
      opening: "push",
      shelves: 3,
      shelfSetback: 0,
      hasBoiler: false,
      hasCollector: false,
      pipeCutouts: 0,
      bodyMat: "uvadrev_plain",
      facadeMat: "uvadrev_plain",
      sameColor: true,
      hdf: false,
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

  function normalizeInstallation(inst) {
    var def = defaultInstallation();
    if (!inst || typeof inst !== "object") return def;
    inst.kind = "installation";
    if (!INST_BUILD_LABELS[inst.buildKind]) inst.buildKind = "over_box";
    if (["with_plinth", "no_plinth_bottom", "no_plinth_no_bottom"].indexOf(inst.plinthMode) < 0) inst.plinthMode = "no_plinth_bottom";
    if (inst.plinthHeight == null || !isFinite(Number(inst.plinthHeight))) inst.plinthHeight = 100;
    else inst.plinthHeight = Math.max(30, Math.min(250, Math.round(Number(inst.plinthHeight))));
    inst.hasBottom = (inst.hasBottom !== false);
    inst.width = Math.max(350, Math.min(1800, Math.round(Number(inst.width) || 900)));
    inst.ceiling = Math.max(1800, Math.min(3500, Math.round(Number(inst.ceiling) || 2600)));
    inst.stretch = !!inst.stretch;
    inst.boxHeight = Math.max(850, Math.min(1500, Math.round(Number(inst.boxHeight) || 1200)));
    inst.boxDepth = Math.max(120, Math.min(500, Math.round(Number(inst.boxDepth) || 220)));
    inst.boxGap = (inst.boxGap != null && isFinite(Number(inst.boxGap))) ? Math.max(0, Math.min(150, Math.round(Number(inst.boxGap)))) : 0;
    inst.depth = Math.max(150, Math.min(600, Math.round(Number(inst.depth) || 220)));
    inst.fillerLeft = (inst.fillerLeft != null && isFinite(Number(inst.fillerLeft))) ? Math.max(0, Math.min(200, Math.round(Number(inst.fillerLeft)))) : 0;
    inst.fillerRight = (inst.fillerRight != null && isFinite(Number(inst.fillerRight))) ? Math.max(0, Math.min(200, Math.round(Number(inst.fillerRight)))) : 0;
    inst.fillerTop = (inst.fillerTop != null && isFinite(Number(inst.fillerTop))) ? Math.max(0, Math.min(250, Math.round(Number(inst.fillerTop)))) : 0;
    inst.openNiche = !!inst.openNiche;
    inst.openNicheH = Math.max(150, Math.min(600, Math.round(Number(inst.openNicheH) || 300)));
    inst.openNicheLed = !!inst.openNicheLed;
    inst.antresol = !!inst.antresol;
    inst.antresolHeight = Math.max(220, Math.min(700, Math.round(Number(inst.antresolHeight) || 350)));
    inst.doors = Math.max(1, Math.min(3, Math.floor(Number(inst.doors) || 2)));
    if (!INST_OPENING_LABELS[inst.opening]) inst.opening = "push";
    inst.shelves = Math.max(0, Math.min(8, Math.floor(Number(inst.shelves != null ? inst.shelves : 3))));
    inst.shelfSetback = (inst.shelfSetback != null && isFinite(Number(inst.shelfSetback))) ? Math.max(0, Math.min(300, Math.round(Number(inst.shelfSetback)))) : 0;
    inst.hasBoiler = !!inst.hasBoiler;
    inst.hasCollector = !!inst.hasCollector;
    inst.pipeCutouts = (inst.pipeCutouts != null && isFinite(Number(inst.pipeCutouts))) ? Math.max(0, Math.min(10, Math.floor(Number(inst.pipeCutouts)))) : 0;

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    if (validBody.indexOf(inst.bodyMat) < 0) inst.bodyMat = "uvadrev_plain";
    var validFac = validBody.concat(["film_plain", "film_milled", "enamel_plain", "enamel_milled", "glass_plain", "glass_rib"]);
    if (validFac.indexOf(inst.facadeMat) < 0) inst.facadeMat = inst.bodyMat;
    inst.sameColor = !!inst.sameColor;
    inst.hdf = !!inst.hdf;
    if (inst.waste == null || !isFinite(Number(inst.waste))) inst.waste = 15;
    inst.waste = Math.max(0, Math.min(50, Number(inst.waste)));
    if (inst.cutKerf == null || !isFinite(Number(inst.cutKerf))) inst.cutKerf = 4;
    if (inst.cutTrim == null || !isFinite(Number(inst.cutTrim))) inst.cutTrim = 10;
    if (!inst.cutGrainMode) inst.cutGrainMode = "auto";
    inst.useCutInPrice = !!inst.useCutInPrice;
    if (inst.deliveryCity == null) inst.deliveryCity = "";
    if (!isFinite(Number(inst.deliveryCustom))) inst.deliveryCustom = 0;
    if (!Array.isArray(inst.customExtras)) inst.customExtras = [];
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(inst.mountMode) < 0) inst.mountMode = "separate_10";
    if (!isFinite(Number(inst.mountFix))) inst.mountFix = 5000;
    if (typeof inst.workshopNotes !== "string") inst.workshopNotes = "";
    return inst;
  }

  function installationGeo(inst) {
    normalizeInstallation(inst);
    var isPenal = (inst.buildKind === "floor_penal");
    var effH = Math.max(1500, inst.ceiling - (inst.stretch ? 100 : 0));
    var hasPlinth = isPenal && (inst.plinthMode === "with_plinth");
    var hasBottom = isPenal ? (inst.plinthMode !== "no_plinth_no_bottom") : !!inst.hasBottom;
    var plinthH = hasPlinth ? Math.min(inst.plinthHeight, Math.max(30, effH - 1200)) : 0;

    var W = inst.width;
    var fL = inst.fillerLeft;
    var fR = inst.fillerRight;
    var fT = inst.fillerTop;
    var cabW = Math.max(250, W - fL - fR);
    var D = inst.depth;
    var boxH = inst.boxHeight;
    var boxD = inst.boxDepth;
    var boxGap = inst.boxGap;

    var cabBotZ = boxH + boxGap;
    var cabTopZ = Math.max(cabBotZ + 300, effH - fT);
    var totalCabH = Math.max(300, cabTopZ - cabBotZ);

    var openNicheH = inst.openNiche ? Math.min(inst.openNicheH, Math.max(120, totalCabH - 300)) : 0;
    var upperZoneH = Math.max(200, totalCabH - openNicheH);
    var antH = inst.antresol ? Math.min(inst.antresolHeight, Math.max(220, upperZoneH - 300)) : 0;
    var antClamped = inst.antresol && (inst.antresolHeight > antH);
    var mainH = Math.max(220, upperZoneH - antH);
    var carcassH = openNicheH + mainH; // без отдельной антресоли

    var clearW = Math.max(100, cabW - 2 * INST_THICK);
    var innerCarcassH = Math.max(100, carcassH - (hasBottom ? 2 : 1) * INST_THICK);
    var penalSideH = Math.max(100, (cabTopZ - antH) - plinthH - INST_THICK);
    var innerAntH = inst.antresol ? Math.max(100, antH - 2 * INST_THICK) : 0;

    var shelfSetback = Math.min(Math.max(0, D - 100), inst.shelfSetback);
    var shelfD = Math.max(80, D - 20 - shelfSetback);
    var overhangMm = (inst.opening === "overhang") ? 15 : 0;
    var doorH = Math.max(120, mainH - 4 + overhangMm);
    var doorW = Math.max(100, Math.round(cabW / inst.doors) - 4);
    var facNominalArea = ((cabW * mainH) + (inst.antresol ? (cabW * antH) : 0)) / 1e6;

    var warnings = [];
    if (effH - fT < cabBotZ + 300) {
      warnings.push({ level: "err", text: "Высота до потолка за вычетом верхнего добора (" + (effH - fT) + " мм) недостаточна над коробом (" + cabBotZ + " мм) — верх шкафа выходит выше потолка (" + cabTopZ + " мм). Уменьшите высоту/зазор короба или верхний добор." });
    }
    var rawFillerSideH = isPenal ? (effH - plinthH - fT) : totalCabH;
    if ((fL > 0 || fR > 0) && rawFillerSideH < 100) {
      warnings.push({ level: "warn", text: "Высота боковых доборов (" + rawFillerSideH + " мм) слишком мала и ограничена до 100 мм — проверьте высоту потолка, цоколя и верхнего добора." });
    }
    if (W - fL - fR < 250) {
      warnings.push({ level: "err", text: "Ширина доборов (" + (fL + fR) + " мм) съедает почти всю нишу — корпус ограничен до 250 мм." });
    }
    if (inst.doors === 1 && cabW > 600) {
      warnings.push({ level: "warn", text: "Одна створка шире 600 мм (" + cabW + " мм) — нагрузка на петли и большой радиус открывания. Рекомендуется 2 створки." });
    }
    if (D < 190) {
      warnings.push({ level: "warn", text: "Малая глубина шкафа (" + D + " мм) — проверьте, поместится ли химия/бумага/коллектор." });
    }
    if (inst.hasBoiler && D < 300) {
      warnings.push({ level: "warn", text: "Для встроенного бойлера/водонагревателя обычно нужна глубина от 300–350 мм (сейчас " + D + " мм)." });
    }
    if (inst.hasBoiler && mainH < 650) {
      warnings.push({ level: "warn", text: "Высота основного отсека (" + mainH + " мм) может быть мала под бойлер — уменьшите высоту открытой ниши или антресоли." });
    }
    if (inst.shelfSetback > D - 120) {
      warnings.push({ level: "warn", text: "Отступ полок под трубы (" + inst.shelfSetback + " мм) почти равен глубине шкафа — полки сужены до " + shelfD + " мм." });
    }
    if (antClamped) {
      warnings.push({ level: "warn", text: "Высота антресоли ограничена до " + antH + " мм, чтобы основной отсек остался удобным." });
    }
    if (isPenal && D < boxD) {
      warnings.push({ level: "warn", text: "Пенал от пола мельче короба инсталляции (" + D + " < " + boxD + " мм) — боковины не дойдут до переднего края короба." });
    }
    if (inst.openNiche && inst.opening === "overhang") {
      warnings.push({ level: "ok", text: "Свес фасада 15 мм опускается в верхнюю часть открытой ниши — ручки не требуются, но учтите высоту проёма ниши." });
    }

    return {
      isPenal: isPenal, effH: effH, W: W, cabW: cabW, D: D,
      fL: fL, fR: fR, fT: fT,
      boxH: boxH, boxD: boxD, boxGap: boxGap,
      hasPlinth: hasPlinth, hasBottom: hasBottom, plinthH: plinthH,
      cabBotZ: cabBotZ, cabTopZ: cabTopZ, totalCabH: totalCabH,
      openNiche: inst.openNiche, openNicheH: openNicheH, openNicheLed: inst.openNicheLed,
      hasAnt: inst.antresol, antH: antH, mainH: mainH, carcassH: carcassH,
      clearW: clearW, innerCarcassH: innerCarcassH, penalSideH: penalSideH, innerAntH: innerAntH,
      shelfSetback: shelfSetback, shelfD: shelfD,
      doors: inst.doors, opening: inst.opening, overhangMm: overhangMm,
      doorH: doorH, doorW: doorW, facNominalArea: facNominalArea,
      warnings: warnings
    };
  }

  function buildInstallationParts(inst, g) {
    var bodyParts = [];
    var facParts = [];

    function pushPart(arr, name, shortName, l, width, qty, cat, grainNote) {
      var ll = Math.max(10, Math.round(l));
      var ww = Math.max(10, Math.round(width));
      var q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) {
        arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grainNote });
      }
    }

    // Основной корпус
    pushPart(bodyParts, "Крышка шкафа", "Крышка", g.cabW, g.D, 1, "body", "вдоль ширины");
    if (g.hasBottom) {
      pushPart(bodyParts, g.isPenal ? "Полка над коробом (дно отсека)" : "Дно шкафа (над коробом)", "Дно", g.isPenal ? g.clearW : g.cabW, g.D, 1, "body", "вдоль ширины");
    }
    if (g.isPenal) {
      pushPart(bodyParts, "Боковина пенала (до пола/цоколя)", "Бок.пен.", g.penalSideH, g.D, 2, "body", "вдоль высоты");
      if (g.hasPlinth && g.plinthH > 0) {
        pushPart(bodyParts, "Планка цоколя (перед.)", "Цоколь", g.cabW, g.plinthH, 1, "plinth", "вдоль ширины");
        pushPart(bodyParts, "Опора цоколя (попереч.)", "Оп.цок.", Math.max(100, g.D - 50), g.plinthH, 2, "plinth", "вдоль глубины");
      }
    } else {
      pushPart(bodyParts, "Боковина шкафа", "Бок.", g.innerCarcassH, g.D, 2, "body", "вдоль высоты");
    }

    // Полка-перегородка открытой ниши снизу
    if (g.openNiche && g.openNicheH > 0) {
      pushPart(bodyParts, "Дно отсека над нишей", "Раздел.ниши", g.clearW, g.D, 1, "shelf", "вдоль ширины");
    }

    // Внутренние полки (укороченные на shelfSetback под трубы/стояк)
    if (inst.shelves > 0) {
      var shLbl = g.shelfSetback > 0 ? ("Полка (вычет " + g.shelfSetback + " под трубы)") : "Полка съёмная";
      pushPart(bodyParts, shLbl, "Полка", g.clearW, g.shelfD, inst.shelves, "shelf", "вдоль ширины");
    }

    // Антресоль (отдельный корпус сверху)
    if (g.hasAnt) {
      pushPart(bodyParts, "Дно антресоли", "Дно антр.", g.cabW, g.D, 1, "ant", "вдоль ширины");
      pushPart(bodyParts, "Крышка антресоли", "Кр.антр.", g.cabW, g.D, 1, "ant", "вдоль ширины");
      pushPart(bodyParts, "Боковина антресоли", "Бок.антр.", g.innerAntH, g.D, 2, "ant", "вдоль высоты");
    }

    // Доборы / фальш-планки к плитке
    var fillerSideH = Math.max(100, g.isPenal ? (g.effH - g.plinthH - g.fT) : g.totalCabH);
    if (g.fL > 0) pushPart(bodyParts, "Добор левый (фальш)", "Доб.Л", fillerSideH, g.fL, 1, "filler", "вдоль высоты");
    if (g.fR > 0) pushPart(bodyParts, "Добор правый (фальш)", "Доб.П", fillerSideH, g.fR, 1, "filler", "вдоль высоты");
    if (g.fT > 0) pushPart(bodyParts, "Добор верхний (к потолку)", "Доб.В", g.W, g.fT, 1, "filler", "вдоль ширины");

    // Фасады
    pushPart(facParts, "Фасад осн. (инстал.)", "Фас.осн.", g.doorH, g.doorW, g.doors, "facade", "вдоль высоты");
    if (g.hasAnt) {
      pushPart(facParts, "Фасад антресоли", "Фас.антр.", Math.max(100, g.antH - 4), g.doorW, g.doors, "facade", "вдоль высоты");
    }

    function sumArea(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return {
      bodyParts: bodyParts,
      facParts: facParts,
      bodyArea: sumArea(bodyParts),
      facArea: sumArea(facParts)
    };
  }

  function calcInstallation(inst) {
    normalizeInstallation(inst);
    var wp = state.prices.wardrobe;
    var kex = state.prices.kitchen.extras;
    var g = installationGeo(inst);
    var pList = buildInstallationParts(inst, g);
    var wasteMult = 1 + (inst.waste / 100);
    var kerf = Math.max(0, Math.min(12, isFinite(Number(inst.cutKerf)) ? Number(inst.cutKerf) : 4));
    var trim = Math.max(0, Math.min(30, isFinite(Number(inst.cutTrim)) ? Number(inst.cutTrim) : 10));
    var grainMode = inst.cutGrainMode || "auto";
    var useCutInPrice = !!inst.useCutInPrice;

    var lines = [];
    var total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(inst.facadeMat) >= 0;
    var bodyFmt = getSheetFormat(inst.bodyMat, wp);
    var facFmt = facIsLdsp ? getSheetFormat(inst.facadeMat, wp) : null;

    var cutGroups = [];
    if (facIsLdsp && inst.sameColor && inst.bodyMat === inst.facadeMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), inst.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bodyPack = packSheets2D(pList.bodyParts, inst.bodyMat, bodyFmt, kerf, trim, grainMode);
      bodyPack.groupTitle = "Корпус ЛДСП";
      bodyPack.groupKey = "body";
      cutGroups.push(bodyPack);
      if (facIsLdsp && pList.facParts.length > 0) {
        var facPack = packSheets2D(pList.facParts, inst.facadeMat, facFmt, kerf, trim, grainMode);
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

    if (facIsLdsp && inst.sameColor && inst.bodyMat === inst.facadeMat) {
      var combArea = (pList.bodyArea + pList.facArea) * wasteMult;
      var sc = sheetsWhole(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add(
        "ЛДСП корпус + фасад (" + bodyFmt.label + ")",
        sc.used + " л. (" + combArea.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sc.mapSheets + " л.") + ")",
        sc.used * wp[inst.bodyMat]
      );
    } else {
      var ba = pList.bodyArea * wasteMult;
      var sb = sheetsWhole(cutGroups[0], pList.bodyArea, bodyFmt);
      add(
        "ЛДСП корпус (" + bodyFmt.label + ")",
        sb.used + " л. (" + ba.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sb.mapSheets + " л.") + ")",
        sb.used * wp[inst.bodyMat]
      );
      if (facIsLdsp) {
        var fa = pList.facArea * wasteMult;
        var sf = sheetsWhole(cutGroups[1], pList.facArea, facFmt);
        add(
          "ЛДСП фасад (" + facFmt.label + ")",
          sf.used + " л. (" + fa.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sf.mapSheets + " л.") + ")",
          sf.used * wp[inst.facadeMat]
        );
      } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(inst.facadeMat) >= 0) {
        add("Фасад (" + getWardrobeMatRu(inst.facadeMat) + ")", g.facNominalArea.toFixed(2) + " м²", Math.round(g.facNominalArea * wp[inst.facadeMat]));
      } else if (inst.facadeMat === "glass_plain" || inst.facadeMat === "glass_rib") {
        add("Фасад (" + getWardrobeMatRu(inst.facadeMat) + ")", g.facNominalArea.toFixed(2) + " м²", Math.round(g.facNominalArea * wp[inst.facadeMat]));
        var perimM = g.doors * 2 * ((g.doorW + g.doorH) / 1000);
        if (g.hasAnt) perimM += g.doors * 2 * ((g.doorW + g.antH) / 1000);
        add("Металл. профиль фасада", perimM.toFixed(2) + " м", Math.round(perimM * wp.profilePerM));
      }
    }

    // Петли
    var isGl = (inst.facadeMat === "glass_plain" || inst.facadeMat === "glass_rib");
    var hRate = isGl ? wp.hingeGlass : wp.hingeLdsp;
    var hPerMain = g.mainH >= 1500 ? 4 : (g.mainH >= 900 ? 3 : 2);
    var mainHinges = g.doors * hPerMain;
    add("Петли осн. дверей (" + (isGl ? "стекло" : "ЛДСП") + ", " + hPerMain + " шт/дв)", mainHinges + " шт", mainHinges * hRate);
    if (g.hasAnt) {
      var antHinges = g.doors * 2;
      add("Петли антресоли (2 шт/дв)", antHinges + " шт", antHinges * hRate);
    }

    // Push-to-Open
    if (g.opening === "push") {
      var ptoQty = g.doors + (g.hasAnt ? g.doors : 0);
      var ptoRate = Number(wp.pushToOpen) || 350;
      add("Толкатели Push-to-Open", ptoQty + " шт", ptoQty * ptoRate);
    }

    // LED-подсветка открытой ниши
    if (g.openNiche && g.openNicheLed) {
      var blM = g.cabW / 1000;
      var blRate = Number(kex.backlightPerM) || 4000;
      add("Подсветка открытой ниши (LED)", blM.toFixed(2) + " м", Math.round(blM * blRate));
    }

    // Вырезы под трубы / коммуникации
    if (inst.pipeCutouts > 0) {
      var cutWork = (state.prices.extraWorks || []).find(function(x) { return x.id === "ew_cut_ldsp"; });
      var cutRate = cutWork ? (Number(cutWork.price) || 1500) : 1500;
      add("Вырез ЛДСП под трубы / стояк (прайс)", inst.pipeCutouts + " шт", inst.pipeCutouts * cutRate);
    }

    // Задняя стенка ХДФ (по умолчанию выключена для инсталляции)
    if (inst.hdf) {
      var hdfArea = (g.cabW * g.totalCabH) / 1e6;
      add("Задняя стенка ХДФ", hdfArea.toFixed(2) + " м²", Math.round(hdfArea * wp.hdfPerM2));
    }

    // Справочные строки
    var fDesc = [];
    if (g.fL > 0) fDesc.push("Л:" + g.fL);
    if (g.fR > 0) fDesc.push("П:" + g.fR);
    if (g.fT > 0) fDesc.push("В:" + g.fT);
    add("↳ Конструкция: " + INST_BUILD_LABELS[inst.buildKind] + " · " + getInstBaseLabel(inst) + " · " + INST_OPENING_LABELS[g.opening], g.cabW + "×" + g.totalCabH + "×" + g.D + " мм", 0);
    if (fDesc.length) add("↳ Доборы к плитке: " + fDesc.join(" / ") + " мм (ниша " + g.W + " мм)", "в ЛДСП", 0);
    if (g.shelfSetback > 0) add("↳ Полки укорочены под трубы: вычет " + g.shelfSetback + " мм (гл. полки " + g.shelfD + " мм)", inst.shelves + " шт", 0);
    if (inst.hasBoiler || inst.hasCollector) {
      var eq = [];
      if (inst.hasBoiler) eq.push("бойлер");
      if (inst.hasCollector) eq.push("коллектор / люк");
      add("↳ Внутри шкафа: " + eq.join(", "), "проверить доступ", 0);
    }
    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%" + (cg.unplaced.length ? ", не влезло " + cg.unplaced.length : "") + ")";
    }).join(" · ");
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(inst, lines, total);
    return {
      lines: lines,
      exact: adj.total,
      rounded: adj.rounded,
      furnitureExact: adj.furnitureExact,
      furnitureRounded: adj.furnitureRounded,
      extrasSum: adj.extrasSum,
      mountSum: adj.mountSum,
      mountNote: adj.mountNote,
      deliverySum: adj.deliverySum,
      deliveryNote: adj.deliveryNote,
      geo: g,
      warnings: g.warnings,
      facIsLdsp: facIsLdsp,
      cutGroups: cutGroups,
      partList: pList,
      kerf: kerf,
      trim: trim,
      grainMode: grainMode,
      useCutInPrice: useCutInPrice
    };
  }

  function renderInstallationCutting(inst, res) {
    renderCuttingSection({
      kpis: "iCutKpis",
      alerts: "iCutAlerts",
      maps: "iCutMapsBox",
      tbody: "iPartsTableBody"
    }, res);
    var b = document.getElementById("iCutMapsBadge");
    if (b && res.cutGroups) {
      var totSh = res.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0);
      var totPt = res.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0);
      b.textContent = totSh + " л. · " + totPt + " дет.";
      b.className = "acc-badge on";
    }
  }

  function renderInstallationSvg(inst, res) {
    var fBox = document.getElementById("iSvgFacade");
    var sBox = document.getElementById("iSvgSection");
    if (!fBox || !sBox) return;
    var g = res.geo;

    function drawVDim(arr, x, yT, yB, lbl, col, bold) {
      if (Math.abs(yB - yT) < 8) return;
      var cl = col || "#334155";
      arr.push('<line x1="' + x.toFixed(1) + '" y1="' + yT.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yB.toFixed(1) + '" stroke="' + cl + '" stroke-width="0.9"/>');
      arr.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yT + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yT - 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>');
      arr.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yB + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yB - 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>');
      arr.push('<text x="' + (x + 5).toFixed(1) + '" y="' + ((yT + yB) / 2 + 3).toFixed(1) + '" font-size="8" font-weight="' + (bold ? "800" : "600") + '" fill="' + cl + '">' + lbl + '</text>');
    }

    function drawHDim(arr, xL, xR, y, lbl, col) {
      if (Math.abs(xR - xL) < 10) return;
      var cl = col || "#475569";
      arr.push('<line x1="' + xL.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<line x1="' + xL.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xL.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<line x1="' + xR.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<text x="' + ((xL + xR) / 2).toFixed(1) + '" y="' + (y - 3.5).toFixed(1) + '" font-size="7.6" font-weight="700" text-anchor="middle" fill="' + cl + '">' + lbl + '</text>');
    }

    // ---------- 1. ФАСАД ----------
    var sw = 420;
    var x0 = 26, y0 = 38, rightDim = 88;
    var availW = sw - x0 - rightDim;
    var availH = 290;
    var sc = Math.min(availW / Math.max(450, g.W), availH / Math.max(1500, g.effH));
    var totalWPx = g.W * sc;
    var totalHPx = g.effH * sc;
    var fx = x0 + (availW - totalWPx) / 2;
    var floorY = y0 + totalHPx;
    var sh = floorY + 34;
    var zToY = function(z) { return floorY - z * sc; };

    var f = ['<svg viewBox="0 0 ' + sw + ' ' + sh.toFixed(0) + '" width="' + sw + '" height="' + sh.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    f.push('<text x="' + x0 + '" y="14" font-size="11" font-weight="700" fill="#115e59">Фасад: ' + g.W + '×' + g.effH + ' мм (' + (g.isPenal ? "пенал" : "над коробом") + ')</text>');
    drawHDim(f, fx, fx + totalWPx, y0 - 6, g.W + " мм", "#0f172a");

    // Фон ниши
    f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + totalWPx.toFixed(1) + '" height="' + totalHPx.toFixed(1) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4,2"/>');

    var flPx = g.fL * sc;
    var frPx = g.fR * sc;
    var ftPx = g.fT * sc;
    var cx = fx + flPx;
    var cw = g.cabW * sc;

    // Короб инсталляции (плитка)
    var yBoxTop = zToY(g.boxH);
    f.push('<rect x="' + fx.toFixed(1) + '" y="' + yBoxTop.toFixed(1) + '" width="' + totalWPx.toFixed(1) + '" height="' + (floorY - yBoxTop).toFixed(1) + '" fill="#e2e8f0" stroke="#64748b" stroke-width="1.2"/>');
    // Сетка плитки на коробе
    for (var tx = fx + 24; tx < fx + totalWPx - 4; tx += 24) {
      f.push('<line x1="' + tx.toFixed(1) + '" y1="' + yBoxTop.toFixed(1) + '" x2="' + tx.toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#cbd5e1" stroke-width="0.6"/>');
    }
    for (var ty = yBoxTop + 20; ty < floorY - 4; ty += 20) {
      f.push('<line x1="' + fx.toFixed(1) + '" y1="' + ty.toFixed(1) + '" x2="' + (fx + totalWPx).toFixed(1) + '" y2="' + ty.toFixed(1) + '" stroke="#cbd5e1" stroke-width="0.6"/>');
    }

    // Кнопка смыва
    var btnW = Math.min(34, cw * 0.28), btnH = Math.min(20, (floorY - yBoxTop) * 0.16);
    var midX = cx + cw / 2;
    var yBtn = zToY(Math.min(g.boxH - 130, 1020));
    f.push('<rect x="' + (midX - btnW / 2).toFixed(1) + '" y="' + (yBtn - btnH / 2).toFixed(1) + '" width="' + btnW.toFixed(1) + '" height="' + btnH.toFixed(1) + '" rx="2" fill="#f8fafc" stroke="#334155" stroke-width="1.1"/>');
    f.push('<circle cx="' + (midX - btnW * 0.18).toFixed(1) + '" cy="' + yBtn.toFixed(1) + '" r="' + Math.max(2, btnH * 0.24).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.6"/>');
    f.push('<circle cx="' + (midX + btnW * 0.22).toFixed(1) + '" cy="' + yBtn.toFixed(1) + '" r="' + Math.max(1.5, btnH * 0.16).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.6"/>');

    // Силуэт подвесного унитаза
    var wcW = Math.min(cw * 0.56, 370 * sc);
    var wcTopY = zToY(430);
    var wcBotY = zToY(120);
    var wcH = Math.max(16, wcBotY - wcTopY);
    f.push('<path d="M ' + (midX - wcW / 2).toFixed(1) + ' ' + wcTopY.toFixed(1) + ' L ' + (midX + wcW / 2).toFixed(1) + ' ' + wcTopY.toFixed(1) + ' Q ' + (midX + wcW * 0.52).toFixed(1) + ' ' + (wcTopY + wcH * 0.92).toFixed(1) + ' ' + midX.toFixed(1) + ' ' + wcBotY.toFixed(1) + ' Q ' + (midX - wcW * 0.52).toFixed(1) + ' ' + (wcTopY + wcH * 0.92).toFixed(1) + ' ' + (midX - wcW / 2).toFixed(1) + ' ' + wcTopY.toFixed(1) + ' Z" fill="#ffffff" fill-opacity="0.88" stroke="#64748b" stroke-width="1.2"/>');
    f.push('<ellipse cx="' + midX.toFixed(1) + '" cy="' + (wcTopY + 3).toFixed(1) + '" rx="' + (wcW / 2).toFixed(1) + '" ry="3.2" fill="#f1f5f9" stroke="#64748b" stroke-width="1"/>');

    // Пенал до пола — боковины + цоколь
    if (g.isPenal) {
      var penBotY = zToY(g.plinthH);
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + yBoxTop.toFixed(1) + '" width="4.5" height="' + (penBotY - yBoxTop).toFixed(1) + '" fill="#0d9488" fill-opacity="0.7" stroke="#115e59" stroke-width="0.9"/>');
      f.push('<rect x="' + (cx + cw - 4.5).toFixed(1) + '" y="' + yBoxTop.toFixed(1) + '" width="4.5" height="' + (penBotY - yBoxTop).toFixed(1) + '" fill="#0d9488" fill-opacity="0.7" stroke="#115e59" stroke-width="0.9"/>');
      if (g.hasPlinth) {
        f.push('<rect x="' + (cx + 2).toFixed(1) + '" y="' + penBotY.toFixed(1) + '" width="' + Math.max(4, cw - 4).toFixed(1) + '" height="' + (floorY - penBotY).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>');
      } else if (!g.hasBottom) {
        f.push('<line x1="' + (cx - 4).toFixed(1) + '" y1="' + floorY.toFixed(1) + '" x2="' + (cx + cw + 4).toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#0f172a" stroke-width="1.3" stroke-dasharray="4,2"/>');
      }
    }

    // Доборы слева/справа/сверху
    var fillTopY = y0;
    var fillBotY = g.isPenal ? zToY(g.plinthH) : zToY(g.cabBotZ);
    if (flPx > 0.5) f.push('<rect x="' + fx.toFixed(1) + '" y="' + (y0 + ftPx).toFixed(1) + '" width="' + Math.max(2, flPx).toFixed(1) + '" height="' + Math.max(8, fillBotY - (y0 + ftPx)).toFixed(1) + '" fill="#ccfbf1" stroke="#0d9488" stroke-width="0.9"/>');
    if (frPx > 0.5) f.push('<rect x="' + (cx + cw).toFixed(1) + '" y="' + (y0 + ftPx).toFixed(1) + '" width="' + Math.max(2, frPx).toFixed(1) + '" height="' + Math.max(8, fillBotY - (y0 + ftPx)).toFixed(1) + '" fill="#ccfbf1" stroke="#0d9488" stroke-width="0.9"/>');
    if (ftPx > 0.5) {
      f.push('<rect x="' + fx.toFixed(1) + '" y="' + fillTopY.toFixed(1) + '" width="' + totalWPx.toFixed(1) + '" height="' + Math.max(3, ftPx).toFixed(1) + '" fill="#ccfbf1" stroke="#0d9488" stroke-width="0.9"/>');
      if (ftPx >= 10) f.push('<text x="' + (fx + totalWPx / 2).toFixed(1) + '" y="' + (fillTopY + ftPx / 2 + 2.4).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#115e59">добор ' + g.fT + '</text>');
    }

    // Координаты секций шкафа
    var yCabBot = zToY(g.cabBotZ);
    var yNicheTop = zToY(g.cabBotZ + g.openNicheH);
    var yMainTop = zToY(g.cabBotZ + g.openNicheH + g.mainH);
    var yAntTop = zToY(g.cabTopZ);

    // Открытая ниша снизу
    if (g.openNiche && g.openNicheH > 0) {
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + yNicheTop.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (yCabBot - yNicheTop).toFixed(1) + '" fill="#f1f5f9" stroke="#0f766e" stroke-width="1.3"/>');
      if (g.openNicheLed) {
        f.push('<line x1="' + (cx + 4).toFixed(1) + '" y1="' + (yNicheTop + 3).toFixed(1) + '" x2="' + (cx + cw - 4).toFixed(1) + '" y2="' + (yNicheTop + 3).toFixed(1) + '" stroke="#f59e0b" stroke-width="2.5"/>');
      }
      if (yCabBot - yNicheTop >= 18) {
        f.push('<text x="' + midX.toFixed(1) + '" y="' + ((yNicheTop + yCabBot) / 2 + 2.5).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#475569">ниша' + (g.openNicheLed ? " + LED" : "") + '</text>');
      }
    }

    // Фасады основного отсека
    var isGl = (inst.facadeMat === "glass_plain" || inst.facadeMat === "glass_rib");
    var dFill = isGl ? "#fef3c7" : "#f0fdfa";
    var dwPx = cw / g.doors;
    var overhangPx = g.opening === "overhang" ? Math.max(2, 15 * sc) : 0;
    for (var d = 0; d < g.doors; d++) {
      var dx = cx + d * dwPx;
      f.push('<rect x="' + (dx + 0.6).toFixed(1) + '" y="' + (yMainTop + 0.6).toFixed(1) + '" width="' + Math.max(4, dwPx - 1.2).toFixed(1) + '" height="' + Math.max(8, (yNicheTop - yMainTop) - 0.8 + overhangPx).toFixed(1) + '" fill="' + dFill + '" stroke="' + (isGl ? "#1e293b" : "#0d9488") + '" stroke-width="1.25"/>');
      if (g.opening === "handles" && dwPx >= 14) {
        var hx = (g.doors === 1) ? (dx + dwPx - 6) : (d % 2 === 0 ? (dx + dwPx - 5.5) : (dx + 5.5));
        var hy = (yMainTop + yNicheTop) / 2 + 8;
        f.push('<line x1="' + hx.toFixed(1) + '" y1="' + (hy - 7).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (hy + 7).toFixed(1) + '" stroke="#115e59" stroke-width="1.5" stroke-linecap="round"/>');
      } else if (g.opening === "push" && dwPx >= 16) {
        var px = (g.doors === 1) ? (dx + dwPx - 7) : (d % 2 === 0 ? (dx + dwPx - 7) : (dx + 7));
        f.push('<circle cx="' + px.toFixed(1) + '" cy="' + (yNicheTop - 10).toFixed(1) + '" r="1.8" fill="#0d9488"/>');
      }
      if (g.hasAnt) {
        f.push('<rect x="' + (dx + 0.6).toFixed(1) + '" y="' + (yAntTop + 0.6).toFixed(1) + '" width="' + Math.max(4, dwPx - 1.2).toFixed(1) + '" height="' + Math.max(6, (yMainTop - yAntTop) - 1.2).toFixed(1) + '" fill="#ccfbf1" stroke="#0f766e" stroke-width="1.25"/>');
      }
    }
    if (g.opening === "overhang") {
      f.push('<line x1="' + cx.toFixed(1) + '" y1="' + yNicheTop.toFixed(1) + '" x2="' + (cx + cw).toFixed(1) + '" y2="' + yNicheTop.toFixed(1) + '" stroke="#0f172a" stroke-width="0.9" stroke-dasharray="3,2"/>');
    }

    // Иконки оборудования поверх фасада (полупрозрачные метки)
    if (inst.hasBoiler || inst.hasCollector) {
      var tagTxt = inst.hasBoiler && inst.hasCollector ? "Бойлер + коллект." : (inst.hasBoiler ? "Бойлер внутри" : "Коллектор / люк");
      f.push('<text x="' + midX.toFixed(1) + '" y="' + ((yMainTop + yNicheTop) / 2 + 2.5).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f766e" stroke="#f0fdfa" stroke-width="2" style="paint-order:stroke;">' + tagTxt + '</text>');
    }

    // Пол
    f.push('<line x1="' + (fx - 12).toFixed(1) + '" y1="' + floorY.toFixed(1) + '" x2="' + (fx + totalWPx + 12).toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');

    // Нижняя подпись ширин (доборы + корпус)
    if (flPx > 0.5 || frPx > 0.5) {
      f.push('<text x="' + midX.toFixed(1) + '" y="' + (floorY + 13).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#115e59">' + (g.fL ? ("л." + g.fL + " + ") : "") + g.cabW + (g.fR ? (" + п." + g.fR) : "") + ' мм</text>');
    } else {
      f.push('<text x="' + midX.toFixed(1) + '" y="' + (floorY + 13).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#115e59">' + g.doors + ' ств. по ' + Math.round(g.cabW / g.doors) + ' мм</text>');
    }
    f.push('<text x="' + midX.toFixed(1) + '" y="' + (floorY + 23).toFixed(1) + '" font-size="6.2" text-anchor="middle" fill="#64748b">' + INST_OPENING_LABELS[g.opening] + (g.hasBottom ? "" : " · без дна") + '</text>');

    // Вертикальные размеры справа
    var vx1 = fx + totalWPx + 9, vx2 = fx + totalWPx + 46;
    drawVDim(f, vx1, yBoxTop, floorY, String(g.boxH), "#475569", false);
    if (g.boxGap > 0) drawVDim(f, vx1, yCabBot, yBoxTop, String(g.boxGap), "#0d9488", false);
    if (g.openNiche && g.openNicheH > 0) drawVDim(f, vx1, yNicheTop, yCabBot, String(g.openNicheH), "#64748b", false);
    drawVDim(f, vx1, yMainTop, yNicheTop, String(g.mainH), "#0f766e", true);
    if (g.hasAnt) drawVDim(f, vx1, yAntTop, yMainTop, String(g.antH), "#115e59", false);
    if (g.fT > 0) drawVDim(f, vx1, y0, yAntTop, String(g.fT), "#0d9488", false);
    drawVDim(f, vx2, y0, floorY, String(g.effH), "#0f172a", true);
    f.push('</svg>');
    fBox.innerHTML = f.join("");

    // ---------- 2. РАЗРЕЗ (ВИД СБОКУ) ----------
    var sw2 = 420;
    var wallX = 76;
    var maxSideD = Math.max(g.boxD + 520, g.D + 280, 680);
    var availW2 = sw2 - wallX - 96;
    var sc2 = Math.min(availW2 / maxSideD, availH / Math.max(1500, g.effH));
    var fY2 = y0 + g.effH * sc2;
    var sh2 = fY2 + 34;
    var zY2 = function(z) { return fY2 - z * sc2; };

    var s = ['<svg viewBox="0 0 ' + sw2 + ' ' + sh2.toFixed(0) + '" width="' + sw2 + '" height="' + sh2.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    s.push('<text x="20" y="14" font-size="11" font-weight="700" fill="#115e59">Разрез (вид сбоку): гл. шкафа ' + g.D + ' мм</text>');

    // Несущая стена + пол + потолок
    s.push('<rect x="' + (wallX - 10) + '" y="' + y0 + '" width="10" height="' + (fY2 - y0).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="1"/>');
    s.push('<line x1="' + (wallX - 16) + '" y1="' + fY2.toFixed(1) + '" x2="' + (sw2 - 30) + '" y2="' + fY2.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    s.push('<line x1="' + (wallX - 12) + '" y1="' + y0 + '" x2="' + (sw2 - 80) + '" y2="' + y0 + '" stroke="#94a3b8" stroke-width="1" stroke-dasharray="4,2"/>');

    // Короб инсталляции сбоку
    var bW2 = g.boxD * sc2;
    var bTopY2 = zY2(g.boxH);
    s.push('<rect x="' + wallX + '" y="' + bTopY2.toFixed(1) + '" width="' + bW2.toFixed(1) + '" height="' + (fY2 - bTopY2).toFixed(1) + '" fill="#e2e8f0" stroke="#475569" stroke-width="1.2"/>');
    s.push('<text x="' + (wallX + bW2 / 2).toFixed(1) + '" y="' + ((bTopY2 + fY2) / 2).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#475569" transform="rotate(-90 ' + (wallX + bW2 / 2).toFixed(1) + ' ' + ((bTopY2 + fY2) / 2).toFixed(1) + ')">инсталляция ' + g.boxD + '</text>');

    // Профиль подвесного унитаза
    var wcX0 = wallX + bW2;
    var wcLen = Math.min(500 * sc2, availW2 - bW2 - 4);
    var wcT2 = zY2(430), wcB2 = zY2(130);
    s.push('<path d="M ' + wcX0.toFixed(1) + ' ' + wcT2.toFixed(1) + ' L ' + (wcX0 + wcLen).toFixed(1) + ' ' + wcT2.toFixed(1) + ' Q ' + (wcX0 + wcLen).toFixed(1) + ' ' + wcB2.toFixed(1) + ' ' + (wcX0 + wcLen * 0.25).toFixed(1) + ' ' + wcB2.toFixed(1) + ' L ' + wcX0.toFixed(1) + ' ' + (wcB2 - 4).toFixed(1) + ' Z" fill="#ffffff" stroke="#64748b" stroke-width="1.2"/>');
    s.push('<line x1="' + wcX0.toFixed(1) + '" y1="' + (wcT2 - 3).toFixed(1) + '" x2="' + (wcX0 + wcLen * 0.85).toFixed(1) + '" y2="' + (wcT2 - 3).toFixed(1) + '" stroke="#475569" stroke-width="1.6"/>');

    // Шкаф сбоку
    var cabD2 = g.D * sc2;
    var cBotY2 = zY2(g.cabBotZ);
    var cNicheY2 = zY2(g.cabBotZ + g.openNicheH);
    var cMainY2 = zY2(g.cabBotZ + g.openNicheH + g.mainH);
    var cAntY2 = zY2(g.cabTopZ);

    // Зона труб / стояка сзади (если shelfSetback > 0)
    if (g.shelfSetback > 0) {
      var pipeW2 = g.shelfSetback * sc2;
      s.push('<rect x="' + wallX + '" y="' + cAntY2.toFixed(1) + '" width="' + pipeW2.toFixed(1) + '" height="' + (cBotY2 - cAntY2).toFixed(1) + '" fill="#dbeafe" fill-opacity="0.7" stroke="#2563eb" stroke-width="0.8" stroke-dasharray="3,2"/>');
      s.push('<line x1="' + (wallX + pipeW2 * 0.35).toFixed(1) + '" y1="' + y0 + '" x2="' + (wallX + pipeW2 * 0.35).toFixed(1) + '" y2="' + bTopY2.toFixed(1) + '" stroke="#2563eb" stroke-width="1.6"/>');
      s.push('<line x1="' + (wallX + pipeW2 * 0.72).toFixed(1) + '" y1="' + y0 + '" x2="' + (wallX + pipeW2 * 0.72).toFixed(1) + '" y2="' + bTopY2.toFixed(1) + '" stroke="#dc2626" stroke-width="1.4"/>');
    }

    // Боковина пенала до пола / цоколя (вид сбоку)
    if (g.isPenal) {
      var pBotY2 = zY2(g.plinthH);
      s.push('<rect x="' + wallX + '" y="' + cAntY2.toFixed(1) + '" width="' + cabD2.toFixed(1) + '" height="' + (pBotY2 - cAntY2).toFixed(1) + '" fill="#0d9488" fill-opacity="0.14" stroke="#0f766e" stroke-width="1.2"/>');
      if (g.hasPlinth) {
        s.push('<rect x="' + wallX + '" y="' + pBotY2.toFixed(1) + '" width="' + Math.max(8, cabD2 - 6).toFixed(1) + '" height="' + (fY2 - pBotY2).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>');
      }
    }

    // Контур корпуса (с дном / без дна)
    s.push('<rect x="' + wallX + '" y="' + cAntY2.toFixed(1) + '" width="' + cabD2.toFixed(1) + '" height="' + (cBotY2 - cAntY2).toFixed(1) + '" fill="#f0fdfa" fill-opacity="0.55" stroke="none"/>');
    s.push('<line x1="' + wallX + '" y1="' + cAntY2.toFixed(1) + '" x2="' + (wallX + cabD2).toFixed(1) + '" y2="' + cAntY2.toFixed(1) + '" stroke="#0f766e" stroke-width="1.8"/>');
    s.push('<line x1="' + (wallX + cabD2).toFixed(1) + '" y1="' + cAntY2.toFixed(1) + '" x2="' + (wallX + cabD2).toFixed(1) + '" y2="' + cBotY2.toFixed(1) + '" stroke="#0f766e" stroke-width="1.3"/>');
    if (g.hasBottom) {
      s.push('<line x1="' + wallX + '" y1="' + cBotY2.toFixed(1) + '" x2="' + (wallX + cabD2).toFixed(1) + '" y2="' + cBotY2.toFixed(1) + '" stroke="#0f172a" stroke-width="2"/>');
    } else {
      s.push('<line x1="' + wallX + '" y1="' + cBotY2.toFixed(1) + '" x2="' + (wallX + cabD2).toFixed(1) + '" y2="' + cBotY2.toFixed(1) + '" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,2"/>');
    }

    // Разделитель ниши + LED
    if (g.openNiche && g.openNicheH > 0) {
      s.push('<line x1="' + wallX + '" y1="' + cNicheY2.toFixed(1) + '" x2="' + (wallX + cabD2).toFixed(1) + '" y2="' + cNicheY2.toFixed(1) + '" stroke="#0f766e" stroke-width="1.8"/>');
      if (g.openNicheLed) {
        s.push('<circle cx="' + (wallX + cabD2 - 5).toFixed(1) + '" cy="' + (cNicheY2 + 2.5).toFixed(1) + '" r="2.4" fill="#f59e0b"/>');
      }
    }

    // Внутренние полки (укороченные на shelfSetback)
    var shStartX = wallX + g.shelfSetback * sc2;
    var shEndX = wallX + cabD2 - 3;
    for (var si = 1; si <= inst.shelves; si++) {
      var sy = cNicheY2 - ((cNicheY2 - cMainY2) * si) / (inst.shelves + 1);
      s.push('<line x1="' + shStartX.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + Math.max(shStartX + 4, shEndX).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    }

    // Фасад сбоку (+ свес 15 мм вниз при overhang)
    var facX = wallX + cabD2;
    var ov2 = g.opening === "overhang" ? Math.max(2, 15 * sc2) : 0;
    s.push('<rect x="' + facX.toFixed(1) + '" y="' + cMainY2.toFixed(1) + '" width="3.5" height="' + Math.max(6, cNicheY2 - cMainY2 + ov2).toFixed(1) + '" fill="#0d9488" stroke="#115e59" stroke-width="0.8"/>');
    if (g.hasAnt) {
      s.push('<rect x="' + facX.toFixed(1) + '" y="' + cAntY2.toFixed(1) + '" width="3.5" height="' + Math.max(5, cMainY2 - cAntY2 - 1).toFixed(1) + '" fill="#14b8a6" stroke="#115e59" stroke-width="0.8"/>');
    }

    // Бойлер / коллектор сбоку
    if (inst.hasBoiler) {
      var bH2 = Math.min(cNicheY2 - cMainY2 - 12, 550 * sc2);
      var bD2 = Math.min(cabD2 - g.shelfSetback * sc2 - 8, 300 * sc2);
      if (bH2 > 14 && bD2 > 10) {
        s.push('<rect x="' + (shStartX + 2).toFixed(1) + '" y="' + (cMainY2 + 8).toFixed(1) + '" width="' + bD2.toFixed(1) + '" height="' + bH2.toFixed(1) + '" rx="4" fill="#fef3c7" fill-opacity="0.7" stroke="#d97706" stroke-width="1"/>');
      }
    }

    // Верхний добор до потолка
    if (g.fT > 0) {
      s.push('<rect x="' + (facX - 1).toFixed(1) + '" y="' + y0 + '" width="4.5" height="' + (cAntY2 - y0).toFixed(1) + '" fill="#ccfbf1" stroke="#0d9488" stroke-width="0.9"/>');
    }

    // Размеры сбоку
    drawHDim(s, wallX, wallX + cabD2, y0 - 6, "шк. " + g.D, "#0f766e");
    if (g.shelfSetback > 0) {
      drawHDim(s, wallX, shStartX, cBotY2 + 12, "тр." + g.shelfSetback, "#2563eb");
    }
    var svx = Math.max(wallX + cabD2, wcX0 + wcLen) + 12;
    drawVDim(s, svx, bTopY2, fY2, String(g.boxH), "#475569", false);
    drawVDim(s, svx, cAntY2, cBotY2, String(g.totalCabH), "#0f766e", true);
    s.push('</svg>');
    sBox.innerHTML = s.join("");
  }

  function buildInstallationWaText(iObj) {
    var inst = normalizeInstallation(iObj || state.curI);
    var r = calcInstallation(inst);
    var g = r.geo;
    var lines = [
      "Цена: " + fmt(r.rounded),
      "Шкаф над инсталляцией: " + g.W + "×" + g.totalCabH + "×" + g.D + " мм (" + INST_BUILD_LABELS[inst.buildKind] + ")",
      "Конструктив: " + getInstBaseLabel(inst) + ", " + g.doors + " ств. (" + INST_OPENING_LABELS[g.opening] + ")",
      "Корпус: " + getWardrobeMatRu(inst.bodyMat) + " | Фасад: " + getWardrobeMatRu(inst.facadeMat)
    ];
    if (g.fL || g.fR || g.fT) lines.push("Доборы к плитке: Л" + g.fL + " / П" + g.fR + " / В" + g.fT + " мм");
    var opts = [];
    if (g.openNiche) opts.push("открытая ниша " + g.openNicheH + " мм" + (g.openNicheLed ? " + LED" : ""));
    if (g.hasAnt) opts.push("антресоль " + g.antH + " мм");
    if (g.shelfSetback > 0) opts.push("отступ полок под трубы " + g.shelfSetback + " мм");
    if (inst.hasBoiler) opts.push("место под бойлер");
    if (inst.hasCollector) opts.push("коллекторный узел");
    if (opts.length) lines.push("Опции: " + opts.join(", "));
    lines.push(r.mountNote);
    if (r.deliveryNote) lines.push(r.deliveryNote + " (без грузчиков)");
    return lines.join("\n");
  }

  function renderInstallationPrintHeader(inst, r) {
    var el = document.getElementById("iPrintHeader");
    if (!el) return;
    var g = r.geo;
    var today = new Date().toLocaleDateString("ru-RU");
    el.innerHTML =
      '<div class="kp-header">' +
        '<div class="kp-header-top">' +
          '<div><h1 class="kp-title">' + esc(inst.name || "КП — Шкаф над инсталляцией") + '</h1><div class="mod-meta">Коммерческое предложение на изготовление шкафа для санузла</div></div>' +
          '<div class="kp-date">Дата: ' + today + '<br>Срок действия: 14 дней</div>' +
        '</div>' +
        '<div class="kp-specs">' +
          '<div><strong>Габариты ниши / шкафа:</strong> ' + g.W + ' мм (корп. ' + g.cabW + '×' + g.totalCabH + '×' + g.D + ' мм)</div>' +
          '<div><strong>Тип:</strong> ' + esc(INST_BUILD_LABELS[inst.buildKind] + " · " + getInstBaseLabel(inst)) + '</div>' +
          '<div><strong>Корпус / фасад:</strong> ' + esc(getWardrobeMatRu(inst.bodyMat) + " / " + getWardrobeMatRu(inst.facadeMat)) + '</div>' +
          '<div><strong>Короб инсталляции:</strong> ' + g.boxH + '×' + g.boxD + ' мм (зазор ' + g.boxGap + ' мм)</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(r.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(r.mountNote + (r.deliveryNote ? (' · ' + r.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
  }

  function updateInstallationOutputs(inst) {
    var r = calcInstallation(inst);
    var g = r.geo;

    var effEl = document.getElementById("iEffHeight");
    if (effEl) effEl.value = g.effH + " мм";
    var cabWEl = document.getElementById("iCabWidth");
    if (cabWEl) cabWEl.value = g.cabW + " мм";
    var geoEl = document.getElementById("iGeoSummary");
    if (geoEl) {
      geoEl.textContent = "Корпус: " + g.cabW + "×" + g.totalCabH + "×" + g.D + " мм (от +" + g.cabBotZ + " до +" + g.cabTopZ + " мм)" +
        (g.fL || g.fR || g.fT ? (" · доборы Л" + g.fL + "/П" + g.fR + "/В" + g.fT) : "") +
        (g.shelfSetback > 0 ? (" · полки гл. " + g.shelfD + " мм") : "");
    }

    document.getElementById("iAlertsBox").innerHTML = (r.warnings || []).map(function(wr) {
      return '<div class="alert-item ' + wr.level + '">' + esc(wr.text) + '</div>';
    }).join("");

    document.getElementById("iTotalVal").textContent = fmt(r.rounded);
    document.getElementById("iExactText").textContent = "точно: " + fmt(r.exact) + " · " + r.mountNote;

    var iExB = document.getElementById("iExtrasBadge");
    if (iExB) {
      var p = [];
      if (r.deliverySum > 0) p.push("Дост.");
      if ((inst.customExtras || []).length) p.push("+" + inst.customExtras.length + " доп.");
      if (inst.mountMode === "include_10" || inst.mountMode === "include_fix") p.push("Монтаж вкл.");
      else if (inst.mountMode === "none") p.push("Без монтажа");
      var on = (r.deliverySum > 0 || (inst.customExtras || []).length > 0 || inst.mountMode !== "separate_10");
      iExB.textContent = p.length ? p.join(" · ") : "Монтаж +10%";
      iExB.className = "acc-badge" + (on ? " on" : "");
    }

    document.getElementById("iEstimateBody").innerHTML = r.lines.map(function(l) {
      var isSub = l.name.indexOf("↳") === 0;
      var isZero = (!isSub && Number(l.sum) === 0);
      var trCls = isSub ? ' class="est-sub-row"' : (isZero ? ' class="est-zero-row"' : '');
      return '<tr' + trCls + (isSub ? ' style="color:#475569;font-size:11.5px;background:#f8fafc;"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isSub ? '—' : fmt(l.sum)) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800;background:#f0fdfa;"><td>Итого (округл. мебели + точные допы)</td><td class="num"></td><td class="num">' + fmt(r.rounded) + '</td></tr>';

    setValIfIdle("iCutKerf", r.kerf);
    setValIfIdle("iCutTrim", r.trim);
    var gmEl = document.getElementById("iCutGrainMode");
    if (gmEl) gmEl.value = r.grainMode;
    var ucpEl = document.getElementById("iUseCutInPrice");
    if (ucpEl) ucpEl.checked = !!r.useCutInPrice;

    renderInstallationSvg(inst, r);
    renderInstallationCutting(inst, r);
    renderInstallationPrintHeader(inst, r);

    var s1 = document.getElementById("iStep1Sum");
    if (s1) s1.textContent = g.W + "×" + g.totalCabH + "×" + g.D + " мм · " + INST_BUILD_LABELS[inst.buildKind];
    var s2 = document.getElementById("iStep2Sum");
    if (s2) s2.textContent = g.doors + " ств. · " + INST_OPENING_LABELS[g.opening] + " · " + inst.shelves + " пол.";

    if (typeof syncWorkshopNotesUI === "function") syncWorkshopNotesUI("i", inst);
    document.querySelectorAll('#iDimSteppers [data-preset-target="iCeiling"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(inst.ceiling));
    });
    document.querySelectorAll('#iDimSteppers [data-preset-target="iDepth"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(inst.depth));
    });
    if (state.mode === "installation") {
      updateMobileStickyBar(fmt(r.rounded), g.cabW + "×" + g.totalCabH + " мм ▾");
    }
    renderCalcLeadBrief("installation");
    recordHistorySnapshot("installation", inst);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderInstallation() {
    refreshDynamicPriceLabels();
    var inst = normalizeInstallation(state.curI);
    setValIfIdle("iName", inst.name || "");
    document.getElementById("iBuildKind").value = inst.buildKind;
    var isPenal = (inst.buildKind === "floor_penal");
    document.getElementById("iOverBoxBottomWrap").style.display = isPenal ? "none" : "flex";
    document.getElementById("iPlinthModeWrap").style.display = isPenal ? "flex" : "none";
    document.getElementById("iHasBottom").value = inst.hasBottom ? "1" : "0";
    document.getElementById("iPlinthMode").value = inst.plinthMode;
    document.getElementById("iPlinthCfg").style.display = (isPenal && inst.plinthMode === "with_plinth") ? "flex" : "none";
    setValIfIdle("iPlinthH", inst.plinthHeight);
    document.getElementById("iPlinthPreset").value = INST_PLINTH_PRESETS.indexOf(inst.plinthHeight) >= 0 ? String(inst.plinthHeight) : "custom";

    setValIfIdle("iWidth", inst.width);
    setValIfIdle("iCeiling", inst.ceiling);
    document.getElementById("iStretch").checked = !!inst.stretch;
    setValIfIdle("iBoxHeight", inst.boxHeight);
    setValIfIdle("iBoxDepth", inst.boxDepth);
    setValIfIdle("iBoxGap", inst.boxGap);
    setValIfIdle("iDepth", inst.depth);
    setValIfIdle("iFillerLeft", inst.fillerLeft);
    setValIfIdle("iFillerRight", inst.fillerRight);
    setValIfIdle("iFillerTop", inst.fillerTop);

    document.getElementById("iOpenNiche").checked = !!inst.openNiche;
    document.getElementById("iOpenNicheCfg").style.display = inst.openNiche ? "flex" : "none";
    setValIfIdle("iOpenNicheH", inst.openNicheH);
    document.getElementById("iOpenNicheLed").checked = !!inst.openNicheLed;

    document.getElementById("iAntresol").checked = !!inst.antresol;
    document.getElementById("iAntresolCfg").style.display = inst.antresol ? "flex" : "none";
    setValIfIdle("iAntresolH", inst.antresolHeight);

    document.getElementById("iDoors").value = String(inst.doors);
    document.getElementById("iOpening").value = inst.opening;
    setValIfIdle("iShelves", inst.shelves);
    setValIfIdle("iShelfSetback", inst.shelfSetback);
    document.getElementById("iHasBoiler").checked = !!inst.hasBoiler;
    document.getElementById("iHasCollector").checked = !!inst.hasCollector;
    setValIfIdle("iPipeCutouts", inst.pipeCutouts);

    document.getElementById("iBodyMat").value = inst.bodyMat;
    document.getElementById("iFacadeMat").value = inst.facadeMat;
    document.getElementById("iSameColor").checked = !!inst.sameColor;
    document.getElementById("iHdf").checked = !!inst.hdf;
    setValIfIdle("iWaste", inst.waste);

    populateDeliverySelect("iDeliveryCity", inst.deliveryCity || "", true);
    document.getElementById("iDeliveryCustomWrap").style.display = (inst.deliveryCity === "__custom__") ? "flex" : "none";
    setValIfIdle("iDeliveryCustom", Number(inst.deliveryCustom) || 0);
    if (!document.getElementById("iWorkPresetSelect").options.length) populateExtraWorksSelect("iWorkPresetSelect");
    document.getElementById("iMountMode").value = inst.mountMode || "separate_10";
    document.getElementById("iMountFixWrap").style.display = (inst.mountMode === "include_fix") ? "flex" : "none";
    setValIfIdle("iMountFix", Number(inst.mountFix) || 5000);
    renderExtrasListDom("iExtrasList", inst.customExtras, "i");

    updateInstallationOutputs(inst);
  }

  function syncInstallation(changedId) {
    var inst = normalizeInstallation(state.curI);
    inst.name = document.getElementById("iName").value;
    inst.buildKind = document.getElementById("iBuildKind").value || "over_box";
    inst.hasBottom = (document.getElementById("iHasBottom").value !== "0");
    inst.plinthMode = document.getElementById("iPlinthMode").value || "no_plinth_bottom";
    var ph = parseOptNum(document.getElementById("iPlinthH"));
    if (ph !== null && ph >= 30) inst.plinthHeight = Math.min(250, Math.round(ph));

    var wN = parseOptNum(document.getElementById("iWidth"));
    if (wN !== null && wN >= 350) inst.width = Math.min(1800, Math.round(wN));
    var cN = parseOptNum(document.getElementById("iCeiling"));
    if (cN !== null && cN >= 1800) inst.ceiling = Math.min(3500, Math.round(cN));
    inst.stretch = document.getElementById("iStretch").checked;
    var bhN = parseOptNum(document.getElementById("iBoxHeight"));
    if (bhN !== null && bhN >= 850) inst.boxHeight = Math.min(1500, Math.round(bhN));
    var bdN = parseOptNum(document.getElementById("iBoxDepth"));
    if (bdN !== null && bdN >= 120) inst.boxDepth = Math.min(500, Math.round(bdN));
    var bgN = parseOptNum(document.getElementById("iBoxGap"));
    if (bgN !== null && bgN >= 0) inst.boxGap = Math.min(150, Math.round(bgN));
    var dN = parseOptNum(document.getElementById("iDepth"));
    if (dN !== null && dN >= 150) inst.depth = Math.min(600, Math.round(dN));

    var flN = parseOptNum(document.getElementById("iFillerLeft"));
    if (flN !== null && flN >= 0) inst.fillerLeft = Math.min(200, Math.round(flN));
    var frN = parseOptNum(document.getElementById("iFillerRight"));
    if (frN !== null && frN >= 0) inst.fillerRight = Math.min(200, Math.round(frN));
    var ftN = parseOptNum(document.getElementById("iFillerTop"));
    if (ftN !== null && ftN >= 0) inst.fillerTop = Math.min(250, Math.round(ftN));

    inst.openNiche = document.getElementById("iOpenNiche").checked;
    var onH = parseOptNum(document.getElementById("iOpenNicheH"));
    if (onH !== null && onH >= 150) inst.openNicheH = Math.min(600, Math.round(onH));
    inst.openNicheLed = document.getElementById("iOpenNicheLed").checked;
    inst.antresol = document.getElementById("iAntresol").checked;
    var aH = parseOptNum(document.getElementById("iAntresolH"));
    if (aH !== null && aH >= 220) inst.antresolHeight = Math.min(700, Math.round(aH));

    inst.doors = Math.max(1, Math.min(3, Math.floor(Number(document.getElementById("iDoors").value) || 2)));
    inst.opening = document.getElementById("iOpening").value || "push";
    var shN = parseOptNum(document.getElementById("iShelves"));
    if (shN !== null && shN >= 0) inst.shelves = Math.min(8, Math.floor(shN));
    var sbN = parseOptNum(document.getElementById("iShelfSetback"));
    if (sbN !== null && sbN >= 0) inst.shelfSetback = Math.min(300, Math.round(sbN));
    inst.hasBoiler = document.getElementById("iHasBoiler").checked;
    inst.hasCollector = document.getElementById("iHasCollector").checked;
    var pcN = parseOptNum(document.getElementById("iPipeCutouts"));
    if (pcN !== null && pcN >= 0) inst.pipeCutouts = Math.min(10, Math.floor(pcN));

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    var newBody = document.getElementById("iBodyMat").value;
    var newFac = document.getElementById("iFacadeMat").value;
    var newSame = document.getElementById("iSameColor").checked;
    if (newSame) {
      if (changedId === "iBodyMat" || changedId === "iSameColor") newFac = newBody;
      else if (changedId === "iFacadeMat") {
        if (validBody.indexOf(newFac) >= 0) newBody = newFac;
        else newSame = false;
      }
    }
    inst.bodyMat = newBody;
    inst.facadeMat = newFac;
    inst.sameColor = newSame;
    inst.hdf = document.getElementById("iHdf").checked;
    var waN = parseOptNum(document.getElementById("iWaste"));
    if (waN !== null && waN >= 0) inst.waste = Math.min(50, waN);
    var kerfN = parseOptNum(document.getElementById("iCutKerf"));
    if (kerfN !== null && kerfN >= 0) inst.cutKerf = Math.min(12, kerfN);
    var trimN = parseOptNum(document.getElementById("iCutTrim"));
    if (trimN !== null && trimN >= 0) inst.cutTrim = Math.min(30, trimN);
    inst.cutGrainMode = document.getElementById("iCutGrainMode").value || "auto";
    inst.useCutInPrice = document.getElementById("iUseCutInPrice").checked;

    inst.deliveryCity = document.getElementById("iDeliveryCity").value || "";
    var dcN = parseOptNum(document.getElementById("iDeliveryCustom"));
    if (dcN !== null) inst.deliveryCustom = Math.max(0, Math.round(dcN));
    inst.mountMode = document.getElementById("iMountMode").value || "separate_10";
    var mfN = parseOptNum(document.getElementById("iMountFix"));
    if (mfN !== null) inst.mountFix = Math.max(0, Math.round(mfN));
    renderInstallation();
  }

  function addInstExtra(kind, name, qty, price) {
    normalizeInstallation(state.curI);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curI.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderInstallation();
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }

  function initInstallationEvents() {
    var ids = [
      "iName", "iBuildKind", "iHasBottom", "iPlinthMode", "iPlinthH",
      "iWidth", "iCeiling", "iStretch", "iBoxHeight", "iBoxDepth", "iBoxGap", "iDepth",
      "iFillerLeft", "iFillerRight", "iFillerTop",
      "iOpenNiche", "iOpenNicheH", "iOpenNicheLed", "iAntresol", "iAntresolH",
      "iDoors", "iOpening", "iShelves", "iShelfSetback", "iHasBoiler", "iHasCollector", "iPipeCutouts",
      "iBodyMat", "iFacadeMat", "iSameColor", "iHdf", "iWaste",
      "iCutKerf", "iCutTrim", "iCutGrainMode", "iUseCutInPrice",
      "iDeliveryCity", "iDeliveryCustom", "iMountMode", "iMountFix"
    ];
    ids.forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function() { syncInstallation(id); });
      el.addEventListener("change", function() { syncInstallation(id); });
    });

    var plPre = document.getElementById("iPlinthPreset");
    if (plPre) {
      plPre.addEventListener("change", function() {
        if (this.value === "custom") {
          var inp = document.getElementById("iPlinthH");
          if (inp) { inp.focus(); inp.select(); }
          return;
        }
        state.curI.plinthHeight = Number(this.value) || 100;
        document.getElementById("iPlinthH").value = state.curI.plinthHeight;
        renderInstallation();
      });
    }

    var I_BLUR_RULES = {
      iWidth:        { prop: "width",          def: 900,  min: 350,  max: 1800, isInt: true },
      iCeiling:      { prop: "ceiling",        def: 2600, min: 1800, max: 3500, isInt: true },
      iBoxHeight:    { prop: "boxHeight",      def: 1200, min: 850,  max: 1500, isInt: true },
      iBoxDepth:     { prop: "boxDepth",       def: 220,  min: 120,  max: 500,  isInt: true },
      iBoxGap:       { prop: "boxGap",         def: 0,    min: 0,    max: 150,  isInt: true },
      iDepth:        { prop: "depth",          def: 220,  min: 150,  max: 600,  isInt: true },
      iPlinthH:      { prop: "plinthHeight",   def: 100,  min: 30,   max: 250,  isInt: true },
      iFillerLeft:   { prop: "fillerLeft",     def: 0,    min: 0,    max: 200,  isInt: true },
      iFillerRight:  { prop: "fillerRight",    def: 0,    min: 0,    max: 200,  isInt: true },
      iFillerTop:    { prop: "fillerTop",      def: 0,    min: 0,    max: 250,  isInt: true },
      iOpenNicheH:   { prop: "openNicheH",     def: 300,  min: 150,  max: 600,  isInt: true },
      iAntresolH:    { prop: "antresolHeight", def: 350,  min: 220,  max: 700,  isInt: true },
      iShelves:      { prop: "shelves",        def: 3,    min: 0,    max: 8,    isInt: true },
      iShelfSetback: { prop: "shelfSetback",   def: 0,    min: 0,    max: 300,  isInt: true },
      iPipeCutouts:  { prop: "pipeCutouts",    def: 0,    min: 0,    max: 10,   isInt: true },
      iWaste:        { prop: "waste",          def: 15,   min: 0,    max: 50,   isInt: false },
      iCutKerf:      { prop: "cutKerf",        def: 4,    min: 0,    max: 12,   isInt: false },
      iCutTrim:      { prop: "cutTrim",        def: 10,   min: 0,    max: 30,   isInt: false }
    };
    Object.keys(I_BLUR_RULES).forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("blur", function() {
        var r = I_BLUR_RULES[id];
        var n = parseOptNum(el);
        var v = (n === null) ? r.def : Math.max(r.min, Math.min(r.max, r.isInt ? Math.round(n) : n));
        state.curI[r.prop] = v;
        el.value = v;
        renderInstallation();
      });
    });

    // Переключатель схем (Обе / Фасад / Разрез)
    var iSchemeTabs = document.getElementById("iSchemeTabs");
    if (iSchemeTabs) {
      iSchemeTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-i-scheme]");
        if (!btn) return;
        var mode = btn.getAttribute("data-i-scheme");
        iSchemeTabs.querySelectorAll("[data-i-scheme]").forEach(function(b) { b.classList.toggle("active", b === btn); });
        var duo = document.getElementById("iSvgDuo");
        if (duo) duo.classList.toggle("single-view", mode !== "both");
        document.getElementById("iSvgFacade").classList.toggle("svg-pane-hidden", mode === "section");
        document.getElementById("iSvgSection").classList.toggle("svg-pane-hidden", mode === "facade");
      });
    }

    // Допы
    document.getElementById("iAddExtraBtn").addEventListener("click", function() {
      var kEl = document.getElementById("iExtraKind"), nEl = document.getElementById("iExtraName"),
          qEl = document.getElementById("iExtraQty"), sEl = document.getElementById("iExtraSum");
      addInstExtra(kEl.value, nEl.value, qEl.value, sEl.value);
      nEl.value = ""; qEl.value = "1"; sEl.value = "";
    });
    document.getElementById("iWorkPresetSelect").addEventListener("change", function() {
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === this.value; }, this);
      if (!item) return;
      document.getElementById("iExtraKind").value = "work";
      document.getElementById("iExtraName").value = item.name;
      document.getElementById("iExtraQty").value = document.getElementById("iWorkPresetQty").value || "1";
      document.getElementById("iExtraSum").value = String(item.price || 0);
    });
    document.getElementById("iAddPresetWorkBtn").addEventListener("click", function() {
      var sel = document.getElementById("iWorkPresetSelect");
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === sel.value; });
      if (!item) { toast("Выберите доп. работу из списка"); return; }
      var qEl = document.getElementById("iWorkPresetQty");
      addInstExtra("work", item.name, Math.max(0.1, Number(qEl.value) || 1), item.price);
      sel.value = ""; qEl.value = "1";
      document.getElementById("iExtraName").value = ""; document.getElementById("iExtraSum").value = "";
    });
    document.getElementById("iExtraChips").addEventListener("click", function(e) {
      var nm = e.target.getAttribute("data-i-preset-name");
      if (nm) addInstExtra(e.target.getAttribute("data-i-preset-kind") || "work", nm, 1, e.target.getAttribute("data-i-preset-sum"));
    });
    document.getElementById("iExtrasList").addEventListener("click", function(e) {
      var idx = e.target.getAttribute("data-i-del-extra");
      if (idx != null) {
        state.curI.customExtras.splice(Number(idx), 1);
        renderInstallation();
      }
    });

    // Кнопки управления
    document.getElementById("iSaveBtn").addEventListener("click", function() {
      var obj = clone(state.curI); obj.kind = "installation";
      if (!obj.id) obj.id = uid();
      var i = state.projects.findIndex(function(p) { return p.id === obj.id; });
      stampProjectSave(obj, i >= 0 ? state.projects[i] : null);
      state.curI.id = obj.id;
      state.curI.updatedAt = obj.updatedAt;
      state.curI._rev = obj._rev;
      if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
      if (i >= 0) state.projects[i] = obj; else state.projects.unshift(obj);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      syncEstimateToLinkedLead(obj, calcInstallation(obj).rounded);
      updateDirtyIndicators(); saveDraftDebounced();
      toast("Шкаф над инсталляцией сохранён");
    });
    document.getElementById("iNewBtn").addEventListener("click", function() {
      state.curI = defaultInstallation();
      state.curI.id = uid();
      state.curI.name = "Новый шкаф над инсталляцией";
      resetHistoryStack("installation", state.curI);
      renderInstallation();
    });
    document.getElementById("iVariantBtn").addEventListener("click", function() { createProjectVariant("installation"); });
    document.getElementById("iUndoBtn").addEventListener("click", function() { applyHistoryStep("installation", "undo"); });
    document.getElementById("iRedoBtn").addEventListener("click", function() { applyHistoryStep("installation", "redo"); });
    document.getElementById("iCopyBtn").addEventListener("click", function() { copyText(buildInstallationWaText(state.curI), "Оффер скопирован для WA/TG"); });
    document.getElementById("iShareBtn").addEventListener("click", function() { exportOrShareScheme("installation", true); });
    document.getElementById("iExportPngBtn").addEventListener("click", function() { exportOrShareScheme("installation", false); });
    document.getElementById("iZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("installation"); });
    document.getElementById("iSvgFacade").addEventListener("dblclick", function() { openSvgZoomModal("installation"); });
    document.getElementById("iSvgSection").addEventListener("dblclick", function() { openSvgZoomModal("installation"); });
    document.getElementById("iPrintBtn").addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("installation");
      else printWithClass("print-client");
    });
    document.getElementById("iCopyPartsBtn").addEventListener("click", function() {
      var r = calcInstallation(state.curI);
      copyText(formatCutPartsText(state.curI.name || "Шкаф над инсталляцией", r.geo.cabW + "×" + r.geo.totalCabH + "×" + r.geo.D + " мм", r, state.curI.workshopNotes), "Деталировка и раскрой скопированы");
    });
    document.getElementById("iPrintCutBtn").addEventListener("click", function() {
      var det = document.getElementById("iPartsDetails");
      if (det) det.open = true;
      var acc = document.getElementById("iCutMapsAcc");
      if (acc) acc.open = true;
      printWithClass("print-workshop");
    });
    document.getElementById("iLoadLeadBtn").addEventListener("click", function() {
      var id = document.getElementById("iLeadSelect").value;
      if (!id) { toast("Выберите заявку из списка"); return; }
      applyLeadToCalculator(getLeadById(id), "installation");
    });
    document.getElementById("iOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  }
