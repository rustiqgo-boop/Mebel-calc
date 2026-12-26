/* =====================================================================
   MebelApp — js/workzone.js (v41 modular: Рабочая зона — у окна / у стены)
   Столешница ЛДСП Увадрев / Эггер 32 мм (склейка 2×16 мм, всегда 2+ целых листа)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var WZ_THICK = 16;
  var WZ_PLINTH_PRESETS = [50, 60, 80, 100, 120, 150];

  var WZ_TYPE_LABELS = {
    window: "У окна",
    wall:   "Не у окна (у стены)"
  };

  var WZ_CAB_TYPE_LABELS = {
    shelves:         "Распашной (полки)",
    rod:             "Распашной (штанга + полка)",
    open:            "Открытый стеллаж",
    shelves_drawers: "Полки + выдвижные ящики"
  };

  var WZ_UPPER_LABELS = {
    none:           "Без верхнего яруса",
    wall_cabs:      "Навесные шкафы",
    antresol:       "Антресоль под потолок",
    open_shelves:   "Открытые полки",
    cabs_and_shelf: "Навесные шкафы + открытая полка"
  };

  var WZ_PED_LABELS = {
    none:   "Без тумбы под столом",
    left:   "Тумба слева",
    right:  "Тумба справа",
    both:   "Две тумбы (слева и справа)",
    center: "Тумба по центру (для 2 мест)"
  };

  var WZ_COUNTER32_MAP = {
    ldsp32_uvadrev_plain: "uvadrev_plain",
    ldsp32_uvadrev_wood:  "uvadrev_wood",
    ldsp32_egger_plain:   "egger_plain",
    ldsp32_egger_wood:    "egger_wood"
  };

  var WZ_COUNTER_LABELS = {
    ldsp32_uvadrev_plain: "ЛДСП 32 мм Увадрев однот. (2×16)",
    ldsp32_uvadrev_wood:  "ЛДСП 32 мм Увадрев дерево (2×16)",
    ldsp32_egger_plain:   "ЛДСП 32 мм Эггер однот. (2×16)",
    ldsp32_egger_wood:    "ЛДСП 32 мм Эггер дерево (2×16)",
    skif38:               "Столешница «Скиф» 38 мм",
    compact12_e1:         "Компакт-плита 12 мм — Slotex E1",
    compact12_e2:         "Компакт-плита 12 мм — Slotex E2",
    compact12_e3:         "Компакт-плита 12 мм — Slotex E3",
    compact12_fs:         "Компакт-плита 12 мм — Form & Style",
    stone:                "Искусственный камень (38 мм)"
  };

  function getWzPlinthLabel(z) {
    if (!z) return "";
    return getPlinthModeRu(z.plinthMode || "with_plinth", z.plinthHeight);
  }

  function getWzCounterThickness(counterType) {
    if (WZ_COUNTER32_MAP[counterType]) return 32;
    if (counterType === "skif38" || counterType === "stone") return 38;
    if (String(counterType).indexOf("compact12_") === 0) return 12;
    return 32;
  }

  function defaultWorkzone() {
    return {
      id: "z_default",
      kind: "workzone",
      name: "Рабочая зона у окна 2400",
      zoneType: "window",
      wallWidth: 2400,
      ceiling: 2600,
      stretch: false,
      fillerLeft: 0,
      fillerRight: 0,
      fillerTop: 0,

      winWidth: 1400,
      winAlign: "center",
      winOffsetLeft: 500,
      winSillH: 800,
      winHeight: 1400,
      winSillDepth: 250,
      hasRadiator: true,
      hasVentGrille: true,
      sillFoamWork: true,

      upperMode: "wall_cabs",
      upperGap: 600,
      upperHeight: 720,
      upperDepth: 320,
      upperShelves: 2,
      upperLed: true,

      seats: 1,
      deskHeight: 750,
      deskDepth: 600,
      counterType: "ldsp32_uvadrev_plain",
      counterSyncBody: true,

      leftCabEnabled: true,
      leftCabWidth: 500,
      leftCabType: "shelves",
      leftCabDrawers: 2,
      rightCabEnabled: true,
      rightCabWidth: 500,
      rightCabType: "shelves_drawers",
      rightCabDrawers: 3,
      cabDepth: 550,
      plinthMode: "with_plinth",
      plinthHeight: 100,
      antresolCabs: false,
      antresolHeight: 350,
      opening: "handles",

      pedestalMode: "right",
      pedestalWidth: 400,
      pedestalDrawers: 3,
      drawerBrand: "firmax",
      cableGrommets: 1,

      bodyMat: "uvadrev_plain",
      facadeMat: "uvadrev_plain",
      sameColor: true,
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
      mountFix: 10000
    };
  }

  function normalizeWorkzone(z) {
    var def = defaultWorkzone();
    if (!z || typeof z !== "object") return def;
    z.kind = "workzone";
    if (!WZ_TYPE_LABELS[z.zoneType]) z.zoneType = "window";
    z.wallWidth = Math.max(1000, Math.min(5000, Math.round(Number(z.wallWidth) || 2400)));
    z.ceiling = Math.max(2000, Math.min(3500, Math.round(Number(z.ceiling) || 2600)));
    z.stretch = !!z.stretch;
    z.fillerLeft = (z.fillerLeft != null && isFinite(Number(z.fillerLeft))) ? Math.max(0, Math.min(200, Math.round(Number(z.fillerLeft)))) : 0;
    z.fillerRight = (z.fillerRight != null && isFinite(Number(z.fillerRight))) ? Math.max(0, Math.min(200, Math.round(Number(z.fillerRight)))) : 0;
    z.fillerTop = (z.fillerTop != null && isFinite(Number(z.fillerTop))) ? Math.max(0, Math.min(250, Math.round(Number(z.fillerTop)))) : 0;

    z.winWidth = Math.max(400, Math.min(3200, Math.round(Number(z.winWidth) || 1400)));
    if (["center", "left", "right", "custom"].indexOf(z.winAlign) < 0) z.winAlign = "center";
    z.winOffsetLeft = (z.winOffsetLeft != null && isFinite(Number(z.winOffsetLeft))) ? Math.max(0, Math.min(4000, Math.round(Number(z.winOffsetLeft)))) : 500;
    z.winSillH = Math.max(550, Math.min(1200, Math.round(Number(z.winSillH) || 800)));
    z.winHeight = Math.max(800, Math.min(2200, Math.round(Number(z.winHeight) || 1400)));
    z.winSillDepth = (z.winSillDepth != null && isFinite(Number(z.winSillDepth))) ? Math.max(0, Math.min(500, Math.round(Number(z.winSillDepth)))) : 250;
    z.hasRadiator = !!z.hasRadiator;
    z.hasVentGrille = !!z.hasVentGrille;
    z.sillFoamWork = !!z.sillFoamWork;

    if (!WZ_UPPER_LABELS[z.upperMode]) z.upperMode = "wall_cabs";
    z.upperGap = Math.max(400, Math.min(1200, Math.round(Number(z.upperGap) || 600)));
    z.upperHeight = Math.max(300, Math.min(1400, Math.round(Number(z.upperHeight) || 720)));
    z.upperDepth = Math.max(200, Math.min(500, Math.round(Number(z.upperDepth) || 320)));
    z.upperShelves = (z.upperShelves != null && isFinite(Number(z.upperShelves))) ? Math.max(0, Math.min(4, Math.floor(Number(z.upperShelves)))) : 2;
    z.upperLed = !!z.upperLed;

    z.seats = Number(z.seats) === 2 ? 2 : 1;
    z.deskHeight = Math.max(600, Math.min(900, Math.round(Number(z.deskHeight) || 750)));
    z.deskDepth = Math.max(450, Math.min(900, Math.round(Number(z.deskDepth) || 600)));
    if (!WZ_COUNTER_LABELS[z.counterType]) z.counterType = "ldsp32_uvadrev_plain";
    z.counterSyncBody = (z.counterSyncBody !== false);

    z.leftCabEnabled = !!z.leftCabEnabled;
    z.leftCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.leftCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.leftCabType]) z.leftCabType = "shelves";
    z.leftCabDrawers = (z.leftCabDrawers != null && isFinite(Number(z.leftCabDrawers))) ? Math.max(0, Math.min(5, Math.floor(Number(z.leftCabDrawers)))) : 2;

    z.rightCabEnabled = !!z.rightCabEnabled;
    z.rightCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.rightCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.rightCabType]) z.rightCabType = "shelves_drawers";
    z.rightCabDrawers = (z.rightCabDrawers != null && isFinite(Number(z.rightCabDrawers))) ? Math.max(0, Math.min(5, Math.floor(Number(z.rightCabDrawers)))) : 3;

    z.cabDepth = Math.max(350, Math.min(650, Math.round(Number(z.cabDepth) || 550)));
    if (["with_plinth", "no_plinth_bottom", "no_plinth_no_bottom"].indexOf(z.plinthMode) < 0) z.plinthMode = "with_plinth";
    if (z.plinthHeight == null || !isFinite(Number(z.plinthHeight))) z.plinthHeight = 100;
    else z.plinthHeight = Math.max(30, Math.min(200, Math.round(Number(z.plinthHeight))));
    z.antresolCabs = !!z.antresolCabs;
    z.antresolHeight = Math.max(220, Math.min(700, Math.round(Number(z.antresolHeight) || 350)));
    if (["handles", "push"].indexOf(z.opening) < 0) z.opening = "handles";

    if (!WZ_PED_LABELS[z.pedestalMode]) z.pedestalMode = "right";
    z.pedestalWidth = Math.max(300, Math.min(700, Math.round(Number(z.pedestalWidth) || 400)));
    z.pedestalDrawers = Math.max(1, Math.min(5, Math.floor(Number(z.pedestalDrawers) || 3)));
    if (["ball", "firmax", "blum"].indexOf(z.drawerBrand) < 0) z.drawerBrand = "firmax";
    z.cableGrommets = (z.cableGrommets != null && isFinite(Number(z.cableGrommets))) ? Math.max(0, Math.min(4, Math.floor(Number(z.cableGrommets)))) : 1;

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    if (validBody.indexOf(z.bodyMat) < 0) z.bodyMat = "uvadrev_plain";
    var validFac = validBody.concat(["film_plain", "film_milled", "enamel_plain", "enamel_milled", "glass_plain", "glass_rib"]);
    if (validFac.indexOf(z.facadeMat) < 0) z.facadeMat = z.bodyMat;
    z.sameColor = !!z.sameColor;
    z.hdf = (z.hdf !== false);
    if (z.waste == null || !isFinite(Number(z.waste))) z.waste = 15;
    z.waste = Math.max(0, Math.min(50, Number(z.waste)));
    if (z.cutKerf == null || !isFinite(Number(z.cutKerf))) z.cutKerf = 4;
    if (z.cutTrim == null || !isFinite(Number(z.cutTrim))) z.cutTrim = 10;
    if (!z.cutGrainMode) z.cutGrainMode = "auto";
    z.useCutInPrice = !!z.useCutInPrice;

    if (z.deliveryCity == null) z.deliveryCity = "";
    if (!isFinite(Number(z.deliveryCustom))) z.deliveryCustom = 0;
    if (!Array.isArray(z.customExtras)) z.customExtras = [];
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(z.mountMode) < 0) z.mountMode = "separate_10";
    if (!isFinite(Number(z.mountFix))) z.mountFix = 10000;

    if (z.counterSyncBody && WZ_COUNTER32_MAP[z.counterType]) {
      z.counterType = "ldsp32_" + z.bodyMat;
    }
    return z;
  }

  function workzoneGeo(z) {
    normalizeWorkzone(z);
    var isWin = (z.zoneType === "window");
    var effH = Math.max(1500, z.ceiling - (z.stretch ? 100 : 0));
    var fL = z.fillerLeft, fR = z.fillerRight, fT = z.fillerTop;
    var W = z.wallWidth;
    var usableW = Math.max(500, W - fL - fR);
    var usableH = Math.max(1200, effH - fT);

    var hasPlinth = (z.plinthMode === "with_plinth");
    var hasBottom = (z.plinthMode !== "no_plinth_no_bottom");
    var plinthH = hasPlinth ? Math.min(z.plinthHeight, Math.max(30, usableH - 1200)) : 0;
    var cabTotalH = Math.max(1000, usableH - plinthH);
    var antH = z.antresolCabs ? Math.min(z.antresolHeight, Math.max(220, cabTotalH - 1000)) : 0;
    var mainCabH = Math.max(800, cabTotalH - antH);
    var cabClearH = Math.max(200, mainCabH - (hasBottom ? 2 : 1) * WZ_THICK);
    var innerAntH = z.antresolCabs ? Math.max(100, antH - 2 * WZ_THICK) : 0;

    var lW = z.leftCabEnabled ? z.leftCabWidth : 0;
    var rW = z.rightCabEnabled ? z.rightCabWidth : 0;
    var deskW = usableW - lW - rW;
    var deskClamped = false;
    if (deskW < 500) {
      deskClamped = true;
      deskW = Math.max(400, deskW);
    }
    var deskX0 = fL + lW;
    var deskX1 = deskX0 + Math.max(0, usableW - lW - rW);
    if (deskX1 - deskX0 < 400) deskW = Math.max(400, usableW - lW - rW);

    var topThick = getWzCounterThickness(z.counterType);
    var deskTopZ = z.deskHeight;
    var deskBotZ = Math.max(400, deskTopZ - topThick);
    var deskD = z.deskDepth;
    var cabD = z.cabDepth;

    // Окно
    var winW = Math.min(W, z.winWidth);
    var winX0 = 0;
    if (z.winAlign === "center") winX0 = Math.round((W - winW) / 2);
    else if (z.winAlign === "left") winX0 = 0;
    else if (z.winAlign === "right") winX0 = W - winW;
    else winX0 = Math.max(0, Math.min(W - winW, z.winOffsetLeft));
    var winX1 = winX0 + winW;
    var winTopZ = Math.min(effH - 50, z.winSillH + z.winHeight);
    var winSillDepth = isWin ? z.winSillDepth : 0;
    var effTopDepth = deskD + winSillDepth;

    // Перекрытие окна столешницей (для откосов и вставки в проём)
    var sillSpanStart = Math.max(deskX0, winX0);
    var sillSpanEnd = Math.min(deskX1, winX1);
    var sillInDeskW = (isWin && sillSpanEnd > sillSpanStart) ? (sillSpanEnd - sillSpanStart) : 0;

    // Верхний ярус над столом (только для режима wall)
    var upMode = isWin ? "none" : z.upperMode;
    var upBotZ = deskTopZ + z.upperGap;
    var upCabsH = 0, upTopZ = upBotZ, upShelves = 0;
    if (upMode === "wall_cabs" || upMode === "cabs_and_shelf") {
      upCabsH = Math.min(z.upperHeight, Math.max(250, usableH - (upBotZ - 0)));
      if (upMode === "cabs_and_shelf") {
        upBotZ = Math.min(usableH - 350, upBotZ + 220);
        upCabsH = Math.min(z.upperHeight, Math.max(250, usableH - upBotZ));
        upShelves = Math.max(1, Math.min(2, z.upperShelves || 1));
      }
      upTopZ = Math.min(usableH, upBotZ + upCabsH);
      upCabsH = Math.max(0, upTopZ - upBotZ);
    } else if (upMode === "antresol") {
      upCabsH = Math.max(250, usableH - upBotZ);
      upTopZ = usableH;
    } else if (upMode === "open_shelves") {
      upShelves = Math.max(1, z.upperShelves);
    }

    // Тумбы под столешницей
    var pedList = [];
    var pedH = Math.max(250, deskBotZ - plinthH);
    var pedD = Math.max(300, deskD - 40);
    if (z.pedestalMode === "left") pedList.push({ side: "left", w: Math.min(z.pedestalWidth, Math.max(250, deskW - 350)), x0: deskX0 });
    else if (z.pedestalMode === "right") pedList.push({ side: "right", w: Math.min(z.pedestalWidth, Math.max(250, deskW - 350)), x0: deskX1 - Math.min(z.pedestalWidth, Math.max(250, deskW - 350)) });
    else if (z.pedestalMode === "both") {
      var pwB = Math.min(z.pedestalWidth, Math.floor((deskW - 450) / 2));
      if (pwB >= 240) {
        pedList.push({ side: "left", w: pwB, x0: deskX0 });
        pedList.push({ side: "right", w: pwB, x0: deskX1 - pwB });
      }
    } else if (z.pedestalMode === "center") {
      var pwC = Math.min(z.pedestalWidth, Math.max(250, deskW - 900));
      if (deskW >= 1200) pedList.push({ side: "center", w: pwC, x0: Math.round(deskX0 + (deskW - pwC) / 2) });
    }
    var usedPedW = pedList.reduce(function(s, p) { return s + p.w; }, 0);
    var kneeSpaceW = Math.max(0, deskW - usedPedW);
    var minKneePerSeat = z.seats === 2 ? Math.round(kneeSpaceW / 2) : kneeSpaceW;

    var warnings = [];
    if (W - fL - fR < 500) {
      warnings.push({ level: "err", text: "Доборы (" + (fL + fR) + " мм) съедают почти всю ширину стены — проверьте размеры." });
    }
    if (deskClamped || usableW - lW - rW < 500) {
      warnings.push({ level: "err", text: "Ширина боковых шкафов (" + (lW + rW) + " мм) не оставляет места под стол (" + Math.max(0, usableW - lW - rW) + " мм). Уменьшите ширину пеналов." });
    }
    if (isWin && z.leftCabEnabled && fL + lW > winX0 + 10) {
      warnings.push({ level: "warn", text: "Левый пенал заходит на оконный проём на " + (fL + lW - winX0) + " мм — уменьшите ширину пенала или проверьте отступ окна." });
    }
    if (isWin && z.rightCabEnabled && W - fR - rW < winX1 - 10) {
      warnings.push({ level: "warn", text: "Правый пенал заходит на оконный проём на " + (winX1 - (W - fR - rW)) + " мм — уменьшите ширину пенала." });
    }
    if (isWin && deskTopZ > z.winSillH + 40) {
      warnings.push({ level: "warn", text: "Высота стола (" + deskTopZ + " мм) выше подоконника (" + z.winSillH + " мм) на " + (deskTopZ - z.winSillH) + " мм — створки окна могут упираться в столешницу." });
    }
    if (isWin && z.hasRadiator && !z.hasVentGrille) {
      warnings.push({ level: "warn", text: "Под окном есть радиатор, но вентрешётка выключена — тёплый воздух может запираться под столешницей (рекомендуется решётка)." });
    }
    if (z.seats === 2 && minKneePerSeat < 550) {
      warnings.push({ level: "warn", text: "Для 2 рабочих мест мало свободного пространства под ноги (~" + minKneePerSeat + " мм на место; комфортно от 600 мм)." });
    } else if (z.seats === 1 && kneeSpaceW < 550) {
      warnings.push({ level: "warn", text: "Узкий проём под ноги (" + kneeSpaceW + " мм) — комфортная посадка от 600 мм." });
    }
    if (z.pedestalMode === "center" && deskW < 1200) {
      warnings.push({ level: "warn", text: "Тумба по центру не добавлена: для двух посадочных мест по бокам нужна ширина стола от 1200 мм (сейчас " + deskW + " мм)." });
    }
    if (z.pedestalMode === "both" && pedList.length < 2) {
      warnings.push({ level: "warn", text: "Ширины стола (" + deskW + " мм) не хватает на 2 тумбы с проёмом под ноги — уменьшите ширину тумб или выберите 1 тумбу." });
    }
    if (!isWin && (upMode === "wall_cabs" || upMode === "cabs_and_shelf" || upMode === "antresol") && upCabsH < 280) {
      warnings.push({ level: "warn", text: "Высота верхних шкафов над столом получилась малой (" + upCabsH + " мм) — уменьшите зазор от столешницы." });
    }
    if (WZ_COUNTER32_MAP[z.counterType]) {
      var cFmtW = getSheetFormat(WZ_COUNTER32_MAP[z.counterType], state.prices.wardrobe);
      var maxUsableL = cFmtW.L - 2 * Math.max(0, Number(z.cutTrim) || 10);
      if (deskW > maxUsableL) {
        warnings.push({ level: "warn", text: "Длина столешницы (" + deskW + " мм) превышает рабочую длину листа " + cFmtW.label + " (" + maxUsableL + " мм) — в раскрое разделена на 2 части (понадобится стык)." });
      }
      if (effTopDepth > cFmtW.W - 2 * Math.max(0, Number(z.cutTrim) || 10)) {
        warnings.push({ level: "warn", text: "Суммарная глубина с подоконником (" + effTopDepth + " мм) близка к ширине листа — в раскрое идёт отдельной вставкой." });
      }
    }

    return {
      isWin: isWin, effH: effH, W: W, usableW: usableW, usableH: usableH,
      fL: fL, fR: fR, fT: fT,
      hasPlinth: hasPlinth, hasBottom: hasBottom, plinthH: plinthH,
      cabTotalH: cabTotalH, mainCabH: mainCabH, antH: antH, hasAnt: z.antresolCabs,
      cabClearH: cabClearH, innerAntH: innerAntH, cabD: cabD,
      lW: lW, rW: rW, deskW: Math.max(0, usableW - lW - rW), deskX0: deskX0, deskX1: deskX1,
      topThick: topThick, deskTopZ: deskTopZ, deskBotZ: deskBotZ, deskD: deskD,
      winW: winW, winX0: winX0, winX1: winX1, winSillH: z.winSillH, winTopZ: winTopZ,
      winSillDepth: winSillDepth, effTopDepth: effTopDepth, sillInDeskW: sillInDeskW,
      upMode: upMode, upBotZ: upBotZ, upTopZ: upTopZ, upCabsH: upCabsH, upShelves: upShelves,
      pedList: pedList, pedH: pedH, pedD: pedD, kneeSpaceW: kneeSpaceW, minKneePerSeat: minKneePerSeat,
      warnings: warnings
    };
  }

  function buildWorkzoneParts(z, g) {
    var bodyParts = [];
    var facParts = [];
    var counterLayerParts = []; // ОДИН слой 16 мм (затем считается ×2 листа!)

    function pushPart(arr, name, shortName, l, width, qty, cat, grainNote) {
      var ll = Math.max(10, Math.round(l));
      var ww = Math.max(10, Math.round(width));
      var q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) {
        arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grainNote });
      }
    }

    function addTallCab(sideTag, cabW, cabType, cabDrawers) {
      var clearW = Math.max(100, cabW - 2 * WZ_THICK);
      var shD = Math.max(150, g.cabD - 25);
      // Боковины
      pushPart(bodyParts, "Боковина пенала " + sideTag, "Бок." + sideTag, g.mainCabH, g.cabD, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Крышка пенала " + sideTag, "Кр." + sideTag, clearW, g.cabD, 1, "body", "вдоль ширины");
      if (g.hasBottom) {
        pushPart(bodyParts, "Дно пенала " + sideTag, "Дно." + sideTag, clearW, g.cabD, 1, "body", "вдоль ширины");
      }
      if (g.hasPlinth && g.plinthH > 0) {
        pushPart(bodyParts, "Цоколь пенала " + sideTag, "Цок." + sideTag, cabW, g.plinthH, 1, "plinth", "вдоль ширины");
        pushPart(bodyParts, "Опора цоколя " + sideTag, "Оп." + sideTag, Math.max(100, g.cabD - 50), g.plinthH, 2, "plinth", "вдоль глубины");
      }

      if (cabType === "shelves") {
        pushPart(bodyParts, "Полка пенала " + sideTag, "Пол." + sideTag, clearW, shD, 5, "shelf", "вдоль ширины");
      } else if (cabType === "rod") {
        pushPart(bodyParts, "Полка над/под штангой " + sideTag, "Пол." + sideTag, clearW, shD, 2, "shelf", "вдоль ширины");
      } else if (cabType === "open") {
        pushPart(bodyParts, "Полка стеллажа " + sideTag, "Пол." + sideTag, clearW, shD, 5, "shelf", "вдоль ширины");
      } else if (cabType === "shelves_drawers") {
        pushPart(bodyParts, "Полка пенала " + sideTag, "Пол." + sideTag, clearW, shD, 3, "shelf", "вдоль ширины");
        if (cabDrawers > 0) {
          pushPart(bodyParts, "Разделитель над ящиками " + sideTag, "Разд." + sideTag, clearW, shD, 1, "divider", "вдоль ширины");
          var drBoxW = Math.max(120, clearW - 26);
          var drBoxD = Math.max(250, Math.min(500, g.cabD - 50));
          var drBoxH = 140;
          pushPart(bodyParts, "Боковина ящика пенала " + sideTag, "Б.я." + sideTag, drBoxD, drBoxH, cabDrawers * 2, "drawer", "вдоль глубины");
          pushPart(bodyParts, "Перед./задн. стенка ящ. " + sideTag, "С.я." + sideTag, Math.max(80, drBoxW - 32), drBoxH, cabDrawers * 2, "drawer", "вдоль ширины");
          pushPart(facParts, "Фасад ящика пенала " + sideTag, "Ф.я." + sideTag, 180, Math.max(120, cabW - 4), cabDrawers, "facade", "вдоль ширины");
        }
      }

      var doors = cabW > 600 ? 2 : 1;
      var doorW = Math.max(120, Math.round(cabW / doors) - 4);
      if (cabType !== "open") {
        var drZoneH = (cabType === "shelves_drawers" && cabDrawers > 0) ? (cabDrawers * 185 + 20) : 0;
        var mainDoorH = Math.max(300, g.mainCabH - drZoneH - 4);
        pushPart(facParts, "Фасад пенала " + sideTag, "Фас." + sideTag, mainDoorH, doorW, doors, "facade", "вдоль высоты");
      }

      if (g.hasAnt) {
        pushPart(bodyParts, "Дно антресоли " + sideTag, "Д.ан." + sideTag, cabW, g.cabD, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Крышка антресоли " + sideTag, "К.ан." + sideTag, cabW, g.cabD, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Боковина антресоли " + sideTag, "Б.ан." + sideTag, g.innerAntH, g.cabD, 2, "ant", "вдоль высоты");
        pushPart(facParts, "Фасад антресоли " + sideTag, "Ф.ан." + sideTag, Math.max(120, g.antH - 4), doorW, doors, "facade", "вдоль высоты");
      }
    }

    if (z.leftCabEnabled) addTallCab("Л", z.leftCabWidth, z.leftCabType, z.leftCabDrawers);
    if (z.rightCabEnabled) addTallCab("П", z.rightCabWidth, z.rightCabType, z.rightCabDrawers);

    // Опора стола со стороны без пенала (если нет пенала и нет тумбы на краю)
    var hasLeftSup = z.leftCabEnabled || g.pedList.some(function(p) { return p.side === "left"; });
    var hasRightSup = z.rightCabEnabled || g.pedList.some(function(p) { return p.side === "right"; });
    if (!hasLeftSup) pushPart(bodyParts, "Боковая опора стола (левая)", "Оп.ст.Л", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
    if (!hasRightSup) pushPart(bodyParts, "Боковая опора стола (правая)", "Оп.ст.П", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
    // Царга жёсткости под столом
    if (g.deskW >= 800) {
      pushPart(bodyParts, "Царга жёсткости под столом", "Царга", Math.min(g.deskW, 2000), 180, 1, "body", "вдоль ширины");
    }

    // Тумбы под столом
    g.pedList.forEach(function(ped, pi) {
      var tag = ped.side === "left" ? "ТЛ" : (ped.side === "right" ? "ТП" : "ТЦ");
      var pClearW = Math.max(100, ped.w - 2 * WZ_THICK);
      var pSideH = Math.max(200, g.pedH);
      pushPart(bodyParts, "Боковина тумбы " + tag, "Бок." + tag, pSideH, g.pedD, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Дно тумбы " + tag, "Дно." + tag, pClearW, g.pedD, 1, "body", "вдоль ширины");
      pushPart(bodyParts, "Планка верхн. тумбы " + tag, "Пл." + tag, pClearW, 100, 2, "body", "вдоль ширины");
      if (g.hasPlinth && g.plinthH > 0) {
        pushPart(bodyParts, "Цоколь тумбы " + tag, "Цок." + tag, ped.w, g.plinthH, 1, "plinth", "вдоль ширины");
      }
      var drN = z.pedestalDrawers;
      var drBoxW = Math.max(100, pClearW - 26);
      var drBoxD = Math.max(220, Math.min(500, g.pedD - 50));
      var drFacH = Math.max(80, Math.round(g.pedH / drN) - 4);
      var drBoxH = Math.max(70, Math.min(180, drFacH - 40));
      pushPart(bodyParts, "Боковина ящика " + tag, "Б.я." + tag, drBoxD, drBoxH, drN * 2, "drawer", "вдоль глубины");
      pushPart(bodyParts, "Перед./задн. стенка ящ. " + tag, "С.я." + tag, Math.max(80, drBoxW - 32), drBoxH, drN * 2, "drawer", "вдоль ширины");
      pushPart(facParts, "Фасад ящика " + tag, "Ф.я." + tag, drFacH, Math.max(100, ped.w - 4), drN, "facade", "вдоль ширины");
    });

    // Верхний ярус (режим wall)
    if (!g.isWin && g.deskW >= 350) {
      if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
        var secCnt = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
        var secW = Math.floor(g.deskW / secCnt);
        var uClearW = Math.max(100, secW - 2 * WZ_THICK);
        var uInnerH = Math.max(100, g.upCabsH - 2 * WZ_THICK);
        for (var ui = 0; ui < secCnt; ui++) {
          var ut = "В" + (ui + 1);
          pushPart(bodyParts, "Боковина верхн. шкафа " + ut, "Бок." + ut, uInnerH, z.upperDepth, 2, "ant", "вдоль высоты");
          pushPart(bodyParts, "Дно/крышка верхн. " + ut, "Д/К." + ut, secW, z.upperDepth, 2, "ant", "вдоль ширины");
          if (g.upCabsH >= 550) {
            pushPart(bodyParts, "Полка верхн. шкафа " + ut, "Пол." + ut, uClearW, Math.max(140, z.upperDepth - 25), 1, "shelf", "вдоль ширины");
          }
          var uDoors = secW > 550 ? 2 : 1;
          var uDW = Math.max(120, Math.round(secW / uDoors) - 4);
          pushPart(facParts, "Фасад верхн. шкафа " + ut, "Фас." + ut, Math.max(150, g.upCabsH - 4), uDW, uDoors, "facade", "вдоль высоты");
        }
      }
      if ((g.upMode === "open_shelves" || g.upMode === "cabs_and_shelf") && g.upShelves > 0) {
        pushPart(bodyParts, "Открытая полка над столом", "Отк.пол.", g.deskW, Math.max(180, z.upperDepth - 40), g.upShelves, "shelf", "вдоль ширины");
      }
    }

    // Доборы (фальш-планки)
    if (g.fL > 0) pushPart(bodyParts, "Добор левый (фальш)", "Доб.Л", g.cabTotalH, g.fL, 1, "filler", "вдоль высоты");
    if (g.fR > 0) pushPart(bodyParts, "Добор правый (фальш)", "Доб.П", g.cabTotalH, g.fR, 1, "filler", "вдоль высоты");
    if (g.fT > 0) pushPart(bodyParts, "Добор верхний (к потолку)", "Доб.В", g.W, g.fT, 1, "filler", "вдоль ширины");

    // Столешница ЛДСП 32 мм (ОДИН слой 16 мм; затем в раскрое и смете ×2 целых листа!)
    if (WZ_COUNTER32_MAP[z.counterType] && g.deskW > 0) {
      var cMatK = WZ_COUNTER32_MAP[z.counterType];
      var cFmt = getSheetFormat(cMatK, state.prices.wardrobe);
      var maxLen = Math.max(800, cFmt.L - 2 * Math.max(0, Number(z.cutTrim) || 10));
      var mainSegs = g.deskW > maxLen ? [Math.ceil(g.deskW / 2), Math.floor(g.deskW / 2)] : [g.deskW];
      mainSegs.forEach(function(segL, si) {
        var lbl = mainSegs.length > 1 ? ("Столешница 16 мм (часть " + (si + 1) + "/2)") : "Столешница 16 мм (основная)";
        pushPart(counterLayerParts, lbl, mainSegs.length > 1 ? ("Ст." + (si + 1)) : "Столешн.", segL, g.deskD, 1, "counter32", "вдоль длины");
      });
      if (g.isWin && g.winSillDepth > 0 && g.sillInDeskW > 0) {
        var sillSegs = g.sillInDeskW > maxLen ? [Math.ceil(g.sillInDeskW / 2), Math.floor(g.sillInDeskW / 2)] : [g.sillInDeskW];
        sillSegs.forEach(function(sl, si) {
          pushPart(counterLayerParts, "Вставка в подоконник 16 мм" + (sillSegs.length > 1 ? (" (ч." + (si + 1) + ")") : ""), "Подок.", sl, g.winSillDepth, 1, "counter32", "вдоль длины");
        });
      }
    }

    function sumArea(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return {
      bodyParts: bodyParts,
      facParts: facParts,
      counterLayerParts: counterLayerParts,
      bodyArea: sumArea(bodyParts),
      facArea: sumArea(facParts),
      counterLayerArea: sumArea(counterLayerParts)
    };
  }

  function calcWorkzone(z) {
    normalizeWorkzone(z);
    var wp = state.prices.wardrobe;
    var kex = state.prices.kitchen.extras;
    var g = workzoneGeo(z);
    var pList = buildWorkzoneParts(z, g);
    var wasteMult = 1 + (z.waste / 100);
    var kerf = Math.max(0, Math.min(12, isFinite(Number(z.cutKerf)) ? Number(z.cutKerf) : 4));
    var trim = Math.max(0, Math.min(30, isFinite(Number(z.cutTrim)) ? Number(z.cutTrim) : 10));
    var grainMode = z.cutGrainMode || "auto";
    var useCutInPrice = !!z.useCutInPrice;

    var lines = [], total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(z.facadeMat) >= 0;
    var bodyFmt = getSheetFormat(z.bodyMat, wp);
    var facFmt = facIsLdsp ? getSheetFormat(z.facadeMat, wp) : null;

    var cutGroups = [];
    if (facIsLdsp && z.sameColor && z.bodyMat === z.facadeMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), z.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bodyPack = packSheets2D(pList.bodyParts, z.bodyMat, bodyFmt, kerf, trim, grainMode);
      bodyPack.groupTitle = "Корпус ЛДСП";
      bodyPack.groupKey = "body";
      cutGroups.push(bodyPack);
      if (facIsLdsp && pList.facParts.length > 0) {
        var facPack = packSheets2D(pList.facParts, z.facadeMat, facFmt, kerf, trim, grainMode);
        facPack.groupTitle = "Фасад ЛДСП";
        facPack.groupKey = "facade";
        cutGroups.push(facPack);
      }
    }

    function sheetsWhole(grp, theoArea, fmtInfo) {
      if (theoArea <= 0 && (!grp || grp.partsCount === 0)) return { theoSheets: 0, mapSheets: 0, used: 0 };
      var theoSheets = Math.max(1, Math.ceil((theoArea * wasteMult) / fmtInfo.area));
      var mapSheets = grp ? Math.max(1, grp.sheetCount + (grp.unplaced.length > 0 ? Math.ceil((grp.unplacedArea * wasteMult) / fmtInfo.area) : 0)) : theoSheets;
      return { theoSheets: theoSheets, mapSheets: mapSheets, used: useCutInPrice ? mapSheets : theoSheets };
    }

    // 1. Корпус и фасады (СТРОГО целые листы)
    if (facIsLdsp && z.sameColor && z.bodyMat === z.facadeMat) {
      var combArea = (pList.bodyArea + pList.facArea) * wasteMult;
      var sc = sheetsWhole(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add("ЛДСП корпус + фасад (" + bodyFmt.label + ")", sc.used + " л. (" + combArea.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sc.mapSheets + " л.") + ")", sc.used * wp[z.bodyMat]);
    } else {
      var bAreaW = pList.bodyArea * wasteMult;
      var sb = sheetsWhole(cutGroups[0], pList.bodyArea, bodyFmt);
      add("ЛДСП корпус (" + bodyFmt.label + ")", sb.used + " л. (" + bAreaW.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sb.mapSheets + " л.") + ")", sb.used * wp[z.bodyMat]);
      if (pList.facParts.length > 0) {
        if (facIsLdsp) {
          var fAreaW = pList.facArea * wasteMult;
          var sf = sheetsWhole(cutGroups[1], pList.facArea, facFmt);
          add("ЛДСП фасад (" + facFmt.label + ")", sf.used + " л. (" + fAreaW.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sf.mapSheets + " л.") + ")", sf.used * wp[z.facadeMat]);
        } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(z.facadeMat) >= 0) {
          add("Фасад (" + getWardrobeMatRu(z.facadeMat) + ")", pList.facArea.toFixed(2) + " м²", Math.round(pList.facArea * wp[z.facadeMat]));
        } else if (z.facadeMat === "glass_plain" || z.facadeMat === "glass_rib") {
          add("Фасад (" + getWardrobeMatRu(z.facadeMat) + ")", pList.facArea.toFixed(2) + " м²", Math.round(pList.facArea * wp[z.facadeMat]));
          var perimM = pList.facParts.reduce(function(s, pt) { return s + 2 * ((pt.l + pt.w) / 1000); }, 0);
          add("Металл. профиль фасада", perimM.toFixed(2) + " м", Math.round(perimM * wp.profilePerM));
        }
      }
    }

    // 2. Столешница ЛДСП 32 мм (склейка 2×16 мм — ВСЕГДА считать минимум как 2 целых листа!)
    var isCounter32 = !!WZ_COUNTER32_MAP[z.counterType];
    var counterSheets32 = 0;
    if (isCounter32) {
      var cMatKey = WZ_COUNTER32_MAP[z.counterType];
      var cFmt = getSheetFormat(cMatKey, wp);
      var l1Parts = pList.counterLayerParts.map(function(pt) {
        return { name: pt.name + " [слой 1]", short: pt.short + ".1", l: pt.l, w: pt.w, cat: "counter32", grainNote: pt.grainNote };
      });
      var l2Parts = pList.counterLayerParts.map(function(pt) {
        return { name: pt.name + " [слой 2]", short: pt.short + ".2", l: pt.l, w: pt.w, cat: "counter32", grainNote: pt.grainNote };
      });
      var cPack1 = packSheets2D(l1Parts, cMatKey, cFmt, kerf, trim, grainMode);
      cPack1.groupTitle = "Столешница 32 мм — слой 1 (верх, 16 мм)";
      cPack1.groupKey = "counter32_1";
      var cPack2 = packSheets2D(l2Parts, cMatKey, cFmt, kerf, trim, grainMode);
      cPack2.groupTitle = "Столешница 32 мм — слой 2 (низ, 16 мм)";
      cPack2.groupKey = "counter32_2";
      cutGroups.push(cPack1, cPack2);

      var layerTheoSh = Math.max(1, Math.ceil((pList.counterLayerArea * wasteMult) / cFmt.area));
      var layerMapSh = Math.max(1, cPack1.sheetCount + (cPack1.unplaced.length > 0 ? Math.ceil((cPack1.unplacedArea * wasteMult) / cFmt.area) : 0));
      var usedPerLayer = useCutInPrice ? layerMapSh : layerTheoSh;
      counterSheets32 = usedPerLayer * 2; // склейка двух листов 16 мм!
      add(
        "Столешница ЛДСП 32 мм (" + cFmt.label + ", склейка 2×16 мм)",
        counterSheets32 + " л. (2×" + usedPerLayer + " л., " + (pList.counterLayerArea * 2).toFixed(2) + " м²)",
        counterSheets32 * wp[cMatKey]
      );
      add("↳ Склейка 2 листов 16 мм → толщина 32 мм (кромка ПВХ 2 мм по видимому краю)", g.deskW + "×" + g.effTopDepth + " мм", 0);
    } else if (z.counterType === "skif38") {
      var topOpt = optimizeLinearCut([{ len: g.deskW }], kex.top1500, kex.top3000, kex.top4200, false);
      add("Столешница «Скиф» 38 мм (" + (g.deskW / 1000).toFixed(2) + " м)", topOpt.desc, topOpt.cost);
    } else if (String(z.counterType).indexOf("compact12_") === 0) {
      var ser = z.counterType.replace("compact12_", "");
      var c12Opt = optimizeCompact12Cut([{ len: g.deskW }], ser, kex, false);
      add(WZ_COUNTER_LABELS[z.counterType] + " (" + (g.deskW / 1000).toFixed(2) + " м)", c12Opt.desc, c12Opt.cost);
    } else if (z.counterType === "stone") {
      var stRate = Number(kex.stonePerM) || 25000, lenM = g.deskW / 1000;
      add("Столешница искусственный камень", lenM.toFixed(2) + " м × " + fmt(stRate).replace(" ₽", "") + " ₽", Math.round(lenM * stRate));
    }

    // 3. Петли и Push-to-Open
    var isGl = (z.facadeMat === "glass_plain" || z.facadeMat === "glass_rib");
    var hRate = isGl ? wp.hingeGlass : wp.hingeLdsp;
    var totalHinges = 0, ptoDoors = 0;
    function countCabHinges(cabW, cabType) {
      if (cabType === "open") return;
      var doors = cabW > 600 ? 2 : 1;
      var perD = g.mainCabH >= 2200 ? 5 : (g.mainCabH >= 1500 ? 4 : 3);
      totalHinges += doors * perD;
      ptoDoors += doors;
      if (g.hasAnt) { totalHinges += doors * 2; ptoDoors += doors; }
    }
    if (z.leftCabEnabled) countCabHinges(z.leftCabWidth, z.leftCabType);
    if (z.rightCabEnabled) countCabHinges(z.rightCabWidth, z.rightCabType);
    if (!g.isWin && (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf")) {
      var uSecCnt = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
      var uSecW = Math.floor(g.deskW / uSecCnt);
      var uDoorsTot = uSecCnt * (uSecW > 550 ? 2 : 1);
      totalHinges += uDoorsTot * (g.upCabsH >= 900 ? 3 : 2);
      ptoDoors += uDoorsTot;
    }
    if (totalHinges > 0) {
      add("Петли распашных дверей (" + (isGl ? "стекло" : "ЛДСП") + ")", totalHinges + " шт", totalHinges * hRate);
    }
    if (z.opening === "push" && ptoDoors > 0) {
      var ptoRate = Number(wp.pushToOpen) || 350;
      add("Толкатели Push-to-Open", ptoDoors + " шт", ptoDoors * ptoRate);
    }

    // 4. Ящики (пеналы + тумбы под столом)
    var totalDrawers = 0;
    if (z.leftCabEnabled && z.leftCabType === "shelves_drawers") totalDrawers += z.leftCabDrawers;
    if (z.rightCabEnabled && z.rightCabType === "shelves_drawers") totalDrawers += z.rightCabDrawers;
    totalDrawers += g.pedList.length * z.pedestalDrawers;
    if (totalDrawers > 0) {
      var dRate = z.drawerBrand === "blum" ? (Number(kex.drawerBlum) || 9000) : (z.drawerBrand === "ball" ? (Number(wp.drawerBall) || 500) : (Number(wp.drawerFirmax) || 2500));
      var dName = z.drawerBrand === "blum" ? "Blum" : (z.drawerBrand === "ball" ? "шариковые" : "Firmax скрыт. монтажа");
      add("Ящики " + dName, totalDrawers + " шт", totalDrawers * dRate);
    }

    // 5. Опции окна / стены / ХДФ
    var extraWorksArr = (state.prices && state.prices.extraWorks) || [];
    function ewPrice(id, defP) {
      var f = extraWorksArr.find(function(x) { return x.id === id; });
      return f ? (Number(f.price) || defP) : defP;
    }
    if (g.isWin && z.sillFoamWork) {
      add("Столешница в подоконник + пена (прайс)", "1 шт", ewPrice("ew_sill_top", 3000));
    }
    if (g.isWin && z.hasVentGrille) {
      add("Вырез ЛДСП под вентрешётку (прайс)", "1 шт", ewPrice("ew_cut_ldsp", 1500));
    }
    if (!g.isWin && g.upMode !== "none" && z.upperLed && g.deskW > 0) {
      var blM = g.deskW / 1000;
      add("Подсветка рабочей зоны (LED)", blM.toFixed(2) + " м", Math.round(blM * (Number(kex.backlightPerM) || 4000)));
    }
    if (z.cableGrommets > 0) {
      add("Заглушки / кабель-каналы в столешнице", z.cableGrommets + " шт", z.cableGrommets * 250);
    }
    if (z.hdf) {
      var hdfArea = 0;
      if (z.leftCabEnabled) hdfArea += (z.leftCabWidth * g.cabTotalH) / 1e6;
      if (z.rightCabEnabled) hdfArea += (z.rightCabWidth * g.cabTotalH) / 1e6;
      g.pedList.forEach(function(ped) { hdfArea += (ped.w * g.pedH) / 1e6; });
      if (!g.isWin && (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf")) {
        hdfArea += (g.deskW * g.upCabsH) / 1e6;
      }
      if (hdfArea > 0) add("Задняя стенка ХДФ", hdfArea.toFixed(2) + " м²", Math.round(hdfArea * wp.hdfPerM2));
    }

    // Справочные строки
    add("↳ Планировка: " + WZ_TYPE_LABELS[z.zoneType] + " · " + z.seats + " " + (z.seats === 2 ? "места" : "место") + " · " + getWzPlinthLabel(z), g.W + "×" + g.effH + " мм", 0);
    add("↳ Стол: " + g.deskW + "×" + g.effTopDepth + " мм (h=" + g.deskTopZ + " мм, под ноги " + g.kneeSpaceW + " мм)", WZ_PED_LABELS[z.pedestalMode], 0);
    if (g.isWin) {
      add("↳ Окно: " + g.winW + "×" + z.winHeight + " мм (подоконник " + g.winSillH + " мм, заход " + g.winSillDepth + " мм)", z.hasRadiator ? (z.hasVentGrille ? "радиатор + решётка" : "радиатор") : "без радиатора", 0);
    } else {
      add("↳ Верх над столом: " + WZ_UPPER_LABELS[g.upMode] + (g.upCabsH ? (" (" + g.upCabsH + " мм)") : ""), g.upMode !== "none" && z.upperLed ? "+ LED" : "—", 0);
    }
    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%" + (cg.unplaced.length ? ", не влезло " + cg.unplaced.length : "") + ")";
    }).join(" · ");
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(z, lines, total);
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
      isCounter32: isCounter32,
      counterSheets32: counterSheets32,
      cutGroups: cutGroups,
      partList: pList,
      kerf: kerf,
      trim: trim,
      grainMode: grainMode,
      useCutInPrice: useCutInPrice
    };
  }

  function renderWorkzoneCutting(z, res) {
    renderCuttingSection({
      kpis: "zCutKpis",
      alerts: "zCutAlerts",
      maps: "zCutMapsBox",
      tbody: "zPartsTableBody"
    }, res);
    var b = document.getElementById("zCutMapsBadge");
    if (b && res.cutGroups) {
      var totSh = res.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0);
      var totPt = res.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0);
      b.textContent = totSh + " л. · " + totPt + " дет.";
      b.className = "acc-badge on";
    }
  }

  function renderWorkzoneSvg(z, res) {
    var fBox = document.getElementById("zSvgFacade");
    var pBox = document.getElementById("zSvgPlan");
    var sBox = document.getElementById("zSvgSection");
    if (!fBox || !pBox || !sBox) return;
    var g = res.geo;

    function drawVDim(arr, x, yT, yB, lbl, col, bold) {
      if (Math.abs(yB - yT) < 8) return;
      var cl = col || "#334155";
      arr.push('<line x1="' + x.toFixed(1) + '" y1="' + yT.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yB.toFixed(1) + '" stroke="' + cl + '" stroke-width="0.9"/>');
      arr.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yT + 2).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yT - 2).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>');
      arr.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yB + 2).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yB - 2).toFixed(1) + '" stroke="' + cl + '" stroke-width="1"/>');
      arr.push('<text x="' + (x + 5).toFixed(1) + '" y="' + ((yT + yB) / 2 + 3).toFixed(1) + '" font-size="8" font-weight="' + (bold ? "800" : "600") + '" fill="' + cl + '">' + lbl + '</text>');
    }
    function drawHDim(arr, xL, xR, y, lbl, col) {
      if (Math.abs(xR - xL) < 10) return;
      var cl = col || "#475569";
      arr.push('<line x1="' + xL.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<line x1="' + xL.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xL.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<line x1="' + xR.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + cl + '" stroke-width="0.8"/>');
      arr.push('<text x="' + ((xL + xR) / 2).toFixed(1) + '" y="' + (y - 3.2).toFixed(1) + '" font-size="7.4" font-weight="700" text-anchor="middle" fill="' + cl + '">' + lbl + '</text>');
    }

    // ---------- 1. ФАСАД ----------
    var sw = 540, x0 = 26, y0 = 36, rPad = 70;
    var availW = sw - x0 - rPad, availH = 260;
    var sc = Math.min(availW / Math.max(1000, g.W), availH / Math.max(1800, g.effH));
    var wPx = g.W * sc, hPx = g.effH * sc;
    var fx = x0 + (availW - wPx) / 2;
    var fY = y0 + hPx;
    var sh = fY + 34;
    var zY = function(zt) { return fY - zt * sc; };
    var xM = function(xm) { return fx + xm * sc; };

    var f = ['<svg viewBox="0 0 ' + sw + ' ' + sh.toFixed(0) + '" width="' + sw + '" height="' + sh.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    f.push('<text x="' + x0 + '" y="14" font-size="11" font-weight="700" fill="#92400e">Фасад: ' + g.W + '×' + g.effH + ' мм (' + WZ_TYPE_LABELS[z.zoneType] + ')</text>');
    drawHDim(f, fx, fx + wPx, y0 - 6, g.W + " мм", "#0f172a");
    // Стена
    f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + wPx.toFixed(1) + '" height="' + hPx.toFixed(1) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>');

    // Окно и радиатор (режим window)
    if (g.isWin) {
      var wx = xM(g.winX0), ww = g.winW * sc, wy = zY(g.winTopZ), wh = (g.winTopZ - g.winSillH) * sc;
      f.push('<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + wh.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.4"/>');
      // Импосты окна
      var sashes = g.winW >= 1800 ? 3 : (g.winW >= 1000 ? 2 : 1);
      for (var si = 1; si < sashes; si++) {
        var sx = wx + (ww * si) / sashes;
        f.push('<line x1="' + sx.toFixed(1) + '" y1="' + wy.toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + (wy + wh).toFixed(1) + '" stroke="#0284c7" stroke-width="1.2"/>');
      }
      f.push('<text x="' + (wx + ww / 2).toFixed(1) + '" y="' + (wy + wh / 2 + 3).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#0369a1">ОКНО ' + g.winW + '×' + z.winHeight + '</text>');
      if (z.hasRadiator) {
        var radW = Math.min(ww * 0.78, g.winW * 0.75 * sc);
        var radX = wx + (ww - radW) / 2;
        var radY = zY(Math.min(g.deskBotZ - 40, 620));
        var radH = Math.max(14, zY(120) - radY);
        f.push('<rect x="' + radX.toFixed(1) + '" y="' + radY.toFixed(1) + '" width="' + radW.toFixed(1) + '" height="' + radH.toFixed(1) + '" rx="2" fill="#fee2e2" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="3,2"/>');
        for (var rx = radX + 8; rx < radX + radW - 4; rx += 8) {
          f.push('<line x1="' + rx.toFixed(1) + '" y1="' + (radY + 2).toFixed(1) + '" x2="' + rx.toFixed(1) + '" y2="' + (radY + radH - 2).toFixed(1) + '" stroke="#fca5a5" stroke-width="0.8"/>');
        }
        if (radH > 16) f.push('<text x="' + (radX + radW / 2).toFixed(1) + '" y="' + (radY + radH / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#991b1b">радиатор</text>');
      }
    }

    // Доборы
    if (g.fL > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fL * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="#fef3c7" stroke="#d97706" stroke-width="0.8"/>');
    if (g.fR > 0) f.push('<rect x="' + (xM(g.W - g.fR)).toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fR * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="#fef3c7" stroke="#d97706" stroke-width="0.8"/>');
    if (g.fT > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + wPx.toFixed(1) + '" height="' + Math.max(2.5, g.fT * sc).toFixed(1) + '" fill="#fef3c7" stroke="#d97706" stroke-width="0.8"/>');

    // Боковые пеналы
    function drawCab(xStart, cabW, cabType, cabDrawers) {
      var cx = xM(xStart), cw = cabW * sc;
      var topY = zY(g.usableH), antBotY = zY(g.plinthH + g.mainCabH), botY = zY(g.plinthH);
      if (g.hasPlinth) {
        f.push('<rect x="' + (cx + 1).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="' + Math.max(4, cw - 2).toFixed(1) + '" height="' + (fY - botY).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.8"/>');
      }
      var fillC = cabType === "open" ? "#fffbeb" : "#fef3c7";
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + antBotY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (botY - antBotY).toFixed(1) + '" fill="' + fillC + '" stroke="#b45309" stroke-width="1.2"/>');
      if (cabType === "open") {
        for (var k = 1; k <= 4; k++) {
          var sy = antBotY + ((botY - antBotY) * k) / 5;
          f.push('<line x1="' + (cx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (cx + cw - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#b45309" stroke-width="1"/>');
        }
      } else {
        var drZone = (cabType === "shelves_drawers" && cabDrawers > 0) ? (cabDrawers * 185 + 20) * sc : 0;
        var doorBot = botY - drZone;
        if (cabW > 600) f.push('<line x1="' + (cx + cw / 2).toFixed(1) + '" y1="' + antBotY.toFixed(1) + '" x2="' + (cx + cw / 2).toFixed(1) + '" y2="' + doorBot.toFixed(1) + '" stroke="#b45309" stroke-width="0.9"/>');
        if (cabType === "rod") {
          f.push('<line x1="' + (cx + 6).toFixed(1) + '" y1="' + (antBotY + 26).toFixed(1) + '" x2="' + (cx + cw - 6).toFixed(1) + '" y2="' + (antBotY + 26).toFixed(1) + '" stroke="#475569" stroke-width="1.6"/>');
        }
        if (drZone > 0) {
          for (var d = 0; d < cabDrawers; d++) {
            var dy = doorBot + (drZone * d) / cabDrawers;
            f.push('<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + (dy + 1).toFixed(1) + '" width="' + Math.max(4, cw - 3).toFixed(1) + '" height="' + Math.max(4, drZone / cabDrawers - 2).toFixed(1) + '" fill="#fde68a" stroke="#92400e" stroke-width="0.8"/>');
          }
        }
      }
      if (g.hasAnt) {
        f.push('<rect x="' + cx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (antBotY - topY).toFixed(1) + '" fill="#fde68a" stroke="#92400e" stroke-width="1.2"/>');
      }
      if (cw >= 28) f.push('<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#92400e">' + cabW + '</text>');
    }
    if (z.leftCabEnabled) drawCab(g.fL, z.leftCabWidth, z.leftCabType, z.leftCabDrawers);
    if (z.rightCabEnabled) drawCab(g.W - g.fR - z.rightCabWidth, z.rightCabWidth, z.rightCabType, z.rightCabDrawers);

    // Верхний ярус над столом (режим wall)
    if (!g.isWin && g.deskW > 0) {
      var ux = xM(g.deskX0), uw = g.deskW * sc;
      if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
        var uyT = zY(g.upTopZ), uyB = zY(g.upBotZ);
        var uSec = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
        for (var u = 0; u < uSec; u++) {
          var sx0 = ux + (uw * u) / uSec;
          f.push('<rect x="' + (sx0 + 0.5).toFixed(1) + '" y="' + uyT.toFixed(1) + '" width="' + Math.max(4, uw / uSec - 1).toFixed(1) + '" height="' + Math.max(6, uyB - uyT).toFixed(1) + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/>');
        }
        if (z.upperLed) {
          f.push('<line x1="' + (ux + 3).toFixed(1) + '" y1="' + (uyB + 2).toFixed(1) + '" x2="' + (ux + uw - 3).toFixed(1) + '" y2="' + (uyB + 2).toFixed(1) + '" stroke="#f59e0b" stroke-width="2.5"/>');
        }
      }
      if ((g.upMode === "open_shelves" || g.upMode === "cabs_and_shelf") && g.upShelves > 0) {
        var shBaseZ = z.deskHeight + z.upperGap;
        for (var os = 0; os < g.upShelves; os++) {
          var syZ = g.upMode === "open_shelves" ? (shBaseZ + os * 300) : (shBaseZ + 20);
          var syP = zY(Math.min(g.usableH - 80, syZ));
          f.push('<rect x="' + (ux + 2).toFixed(1) + '" y="' + (syP - 2).toFixed(1) + '" width="' + Math.max(10, uw - 4).toFixed(1) + '" height="4" fill="#d97706" stroke="#78350f" stroke-width="0.6"/>');
        }
      }
    }

    // Столешница (32 мм — двойная линия!)
    var dx0 = xM(g.deskX0), dwPx = g.deskW * sc;
    var dtY = zY(g.deskTopZ), dbY = zY(g.deskBotZ);
    var dtH = Math.max(4.5, dbY - dtY);
    f.push('<rect x="' + dx0.toFixed(1) + '" y="' + dtY.toFixed(1) + '" width="' + Math.max(10, dwPx).toFixed(1) + '" height="' + dtH.toFixed(1) + '" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>');
    if (res.isCounter32) {
      f.push('<line x1="' + dx0.toFixed(1) + '" y1="' + (dtY + dtH / 2).toFixed(1) + '" x2="' + (dx0 + dwPx).toFixed(1) + '" y2="' + (dtY + dtH / 2).toFixed(1) + '" stroke="#78350f" stroke-width="0.6" stroke-dasharray="3,2"/>');
    }

    // Тумбы под столом
    g.pedList.forEach(function(ped) {
      var px = xM(ped.x0), pw = ped.w * sc;
      var pyT = dbY, pyB = zY(g.plinthH);
      if (g.hasPlinth) f.push('<rect x="' + (px + 1).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="' + Math.max(4, pw - 2).toFixed(1) + '" height="' + (fY - pyB).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.7"/>');
      for (var d = 0; d < z.pedestalDrawers; d++) {
        var dy = pyT + ((pyB - pyT) * d) / z.pedestalDrawers;
        f.push('<rect x="' + (px + 0.8).toFixed(1) + '" y="' + (dy + 0.8).toFixed(1) + '" width="' + Math.max(4, pw - 1.6).toFixed(1) + '" height="' + Math.max(4, (pyB - pyT) / z.pedestalDrawers - 1.6).toFixed(1) + '" fill="#fde68a" stroke="#92400e" stroke-width="0.9"/>');
      }
    });

    // Подпись ширины стола и посадочных мест
    f.push('<text x="' + (dx0 + dwPx / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#0f172a">стол ' + g.deskW + ' (' + z.seats + ' м.)</text>');
    f.push('<text x="' + (fx + wPx / 2).toFixed(1) + '" y="' + (fY + 23).toFixed(1) + '" font-size="6.4" text-anchor="middle" fill="#64748b">' + WZ_COUNTER_LABELS[z.counterType] + (res.isCounter32 ? (' · ' + res.counterSheets32 + ' л. ЛДСП') : '') + '</text>');
    f.push('<line x1="' + (fx - 10).toFixed(1) + '" y1="' + fY.toFixed(1) + '" x2="' + (fx + wPx + 10).toFixed(1) + '" y2="' + fY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');

    drawVDim(f, fx + wPx + 8, dtY, fY, String(g.deskTopZ), "#b45309", true);
    drawVDim(f, fx + wPx + 36, y0, fY, String(g.effH), "#0f172a", true);
    f.push('</svg>');
    fBox.innerHTML = f.join("");

    // ---------- 2. ПЛАН СВЕРХУ ----------
    var pW = 540, pPad = 28, pTop = 32;
    var maxD = Math.max(g.effTopDepth, g.cabD, 600);
    var pSc = Math.min((pW - pPad * 2) / Math.max(1000, g.W), 160 / maxD);
    var pwPx = g.W * pSc, phPx = maxD * pSc;
    var px0 = (pW - pwPx) / 2;
    var pH = pTop + phPx + 38;
    var p = ['<svg viewBox="0 0 ' + pW + ' ' + pH.toFixed(0) + '" width="' + pW + '" height="' + pH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    p.push('<text x="20" y="14" font-size="11" font-weight="700" fill="#92400e">План сверху: стол ' + g.deskW + '×' + g.effTopDepth + ' мм' + (g.isWin && g.winSillDepth > 0 ? (' (вкл. подоконник +' + g.winSillDepth + ')') : '') + '</text>');

    var wallLineY = pTop + (g.isWin ? g.winSillDepth * pSc : 0);
    p.push('<line x1="' + px0.toFixed(1) + '" y1="' + wallLineY.toFixed(1) + '" x2="' + (px0 + pwPx).toFixed(1) + '" y2="' + wallLineY.toFixed(1) + '" stroke="#0f172a" stroke-width="3"/>');
    if (g.isWin) {
      var pwx = px0 + g.winX0 * pSc, pww = g.winW * pSc;
      p.push('<rect x="' + pwx.toFixed(1) + '" y="' + pTop + '" width="' + pww.toFixed(1) + '" height="' + Math.max(4, g.winSillDepth * pSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
    }
    if (z.leftCabEnabled) p.push('<rect x="' + (px0 + g.fL * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.leftCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>');
    if (z.rightCabEnabled) p.push('<rect x="' + (px0 + (g.W - g.fR - z.rightCabWidth) * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.rightCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.2"/>');
    p.push('<rect x="' + (px0 + g.deskX0 * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + Math.max(12, g.deskW * pSc).toFixed(1) + '" height="' + (g.deskD * pSc).toFixed(1) + '" fill="#fde68a" stroke="#78350f" stroke-width="1.3"/>');
    if (g.isWin && g.winSillDepth > 0 && g.sillInDeskW > 0) {
      var psx = px0 + Math.max(g.deskX0, g.winX0) * pSc, psw = g.sillInDeskW * pSc;
      p.push('<rect x="' + psx.toFixed(1) + '" y="' + pTop + '" width="' + psw.toFixed(1) + '" height="' + (g.winSillDepth * pSc).toFixed(1) + '" fill="#fde68a" stroke="#78350f" stroke-width="1.2"/>');
      if (z.hasVentGrille && psw >= 24) {
        p.push('<rect x="' + (psx + psw * 0.25).toFixed(1) + '" y="' + (pTop + 4).toFixed(1) + '" width="' + Math.max(16, psw * 0.5).toFixed(1) + '" height="6" fill="#475569" stroke="#0f172a" stroke-width="0.6"/>');
      }
    }
    g.pedList.forEach(function(ped) {
      p.push('<rect x="' + (px0 + ped.x0 * pSc).toFixed(1) + '" y="' + (wallLineY + 2).toFixed(1) + '" width="' + (ped.w * pSc).toFixed(1) + '" height="' + (g.pedD * pSc).toFixed(1) + '" fill="none" stroke="#92400e" stroke-width="1" stroke-dasharray="3,2"/>');
    });
    if (z.cableGrommets > 0 && g.deskW > 200) {
      for (var cg = 0; cg < z.cableGrommets; cg++) {
        var gx = px0 + g.deskX0 * pSc + ((g.deskW * pSc) * (cg + 1)) / (z.cableGrommets + 1);
        p.push('<circle cx="' + gx.toFixed(1) + '" cy="' + (wallLineY + 12).toFixed(1) + '" r="3" fill="#334155"/>');
      }
    }
    drawHDim(p, px0 + g.deskX0 * pSc, px0 + g.deskX1 * pSc, wallLineY + g.deskD * pSc + 18, "стол " + g.deskW + " мм", "#78350f");
    p.push('</svg>');
    pBox.innerHTML = p.join("");

    // ---------- 3. РАЗРЕЗ СБОКУ ----------
    var sW = 360, sWallX = 96, sY0 = 32, sAvH = 230;
    var sMaxD = Math.max(g.deskD + 150, g.cabD + 150, 750);
    var sSc = Math.min((sW - sWallX - 66) / sMaxD, sAvH / Math.max(1800, g.effH));
    var sFY = sY0 + g.effH * sSc;
    var sH = sFY + 34;
    var szY = function(zt) { return sFY - zt * sSc; };
    var s = ['<svg viewBox="0 0 ' + sW + ' ' + sH.toFixed(0) + '" width="' + sW + '" height="' + sH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
    s.push('<text x="16" y="14" font-size="11" font-weight="700" fill="#92400e">Разрез стола: ' + (res.isCounter32 ? '32 мм (2×16)' : (g.topThick + ' мм')) + '</text>');

    s.push('<rect x="' + (sWallX - 8) + '" y="' + sY0 + '" width="8" height="' + (sFY - sY0).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
    s.push('<line x1="' + (sWallX - 14) + '" y1="' + sFY.toFixed(1) + '" x2="' + (sW - 22) + '" y2="' + sFY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    if (g.isWin) {
      var swd = g.winSillDepth * sSc;
      s.push('<rect x="' + (sWallX - Math.max(8, swd)).toFixed(1) + '" y="' + szY(g.winTopZ).toFixed(1) + '" width="' + Math.max(8, swd).toFixed(1) + '" height="' + ((g.winTopZ - g.winSillH) * sSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.1"/>');
      if (z.hasRadiator) {
        s.push('<rect x="' + (sWallX + 4) + '" y="' + szY(620).toFixed(1) + '" width="' + Math.max(12, 100 * sSc).toFixed(1) + '" height="' + (500 * sSc).toFixed(1) + '" fill="#fee2e2" stroke="#dc2626" stroke-width="0.9"/>');
      }
      s.push('<rect x="' + (sWallX - swd).toFixed(1) + '" y="' + szY(g.deskTopZ).toFixed(1) + '" width="' + ((g.deskD + g.winSillDepth) * sSc).toFixed(1) + '" height="' + Math.max(4.5, g.topThick * sSc).toFixed(1) + '" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>');
    } else {
      s.push('<rect x="' + sWallX + '" y="' + szY(g.deskTopZ).toFixed(1) + '" width="' + (g.deskD * sSc).toFixed(1) + '" height="' + Math.max(4.5, g.topThick * sSc).toFixed(1) + '" fill="#f59e0b" stroke="#78350f" stroke-width="1"/>');
      if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
        s.push('<rect x="' + sWallX + '" y="' + szY(g.upTopZ).toFixed(1) + '" width="' + (z.upperDepth * sSc).toFixed(1) + '" height="' + (g.upCabsH * sSc).toFixed(1) + '" fill="#fef3c7" stroke="#b45309" stroke-width="1.1"/>');
      }
    }
    if (res.isCounter32) {
      var midTopY = szY(g.deskTopZ) + Math.max(4.5, g.topThick * sSc) / 2;
      s.push('<line x1="' + (g.isWin ? (sWallX - g.winSillDepth * sSc) : sWallX).toFixed(1) + '" y1="' + midTopY.toFixed(1) + '" x2="' + (sWallX + g.deskD * sSc).toFixed(1) + '" y2="' + midTopY.toFixed(1) + '" stroke="#78350f" stroke-width="0.6" stroke-dasharray="3,2"/>');
    }
    drawHDim(s, sWallX, sWallX + g.deskD * sSc, sFY + 16, "стол " + g.deskD, "#78350f");
    drawVDim(s, sWallX + g.deskD * sSc + 10, szY(g.deskTopZ), sFY, String(g.deskTopZ), "#b45309", true);
    s.push('</svg>');
    sBox.innerHTML = s.join("");
  }

  function buildWorkzoneWaText(zObj) {
    var z = normalizeWorkzone(zObj || state.curZ);
    var r = calcWorkzone(z);
    var g = r.geo;
    var lines = [
      "Цена: " + fmt(r.rounded),
      "Рабочая зона (" + WZ_TYPE_LABELS[z.zoneType] + "): " + g.W + "×" + g.effH + " мм",
      "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (h=" + g.deskTopZ + " мм, " + z.seats + " " + (z.seats === 2 ? "места" : "место") + ")",
      "Столешница: " + WZ_COUNTER_LABELS[z.counterType] + (r.isCounter32 ? (" (" + r.counterSheets32 + " целых листа)") : ""),
      "Корпус: " + getWardrobeMatRu(z.bodyMat) + " | Фасад: " + getWardrobeMatRu(z.facadeMat)
    ];
    var opts = [];
    if (z.leftCabEnabled) opts.push("пенал Л " + z.leftCabWidth + " мм");
    if (z.rightCabEnabled) opts.push("пенал П " + z.rightCabWidth + " мм");
    if (z.pedestalMode !== "none") opts.push(WZ_PED_LABELS[z.pedestalMode] + " (" + z.pedestalDrawers + " ящ.)");
    if (g.isWin && z.sillFoamWork) opts.push("в подоконник + пена");
    if (g.isWin && z.hasVentGrille) opts.push("вентрешётка");
    if (!g.isWin && g.upMode !== "none") opts.push(WZ_UPPER_LABELS[g.upMode] + (z.upperLed ? " + LED" : ""));
    if (opts.length) lines.push("Состав: " + opts.join(", "));
    lines.push(r.mountNote);
    if (r.deliveryNote) lines.push(r.deliveryNote + " (без грузчиков)");
    return lines.join("\n");
  }

  function renderWorkzonePrintHeader(z, r) {
    var el = document.getElementById("zPrintHeader");
    if (!el) return;
    var g = r.geo;
    var today = new Date().toLocaleDateString("ru-RU");
    el.innerHTML =
      '<div class="kp-header">' +
        '<div class="kp-header-top">' +
          '<div><h1 class="kp-title">' + esc(z.name || "КП — Рабочая зона") + '</h1><div class="mod-meta">Коммерческое предложение на изготовление рабочей зоны со шкафами</div></div>' +
          '<div class="kp-date">Дата: ' + today + '<br>Срок действия: 14 дней</div>' +
        '</div>' +
        '<div class="kp-specs">' +
          '<div><strong>Габариты:</strong> ' + g.W + '×' + g.effH + ' мм (' + esc(WZ_TYPE_LABELS[z.zoneType]) + ')</div>' +
          '<div><strong>Столешница:</strong> ' + esc(WZ_COUNTER_LABELS[z.counterType]) + ' (' + g.deskW + '×' + g.effTopDepth + ' мм)</div>' +
          '<div><strong>Корпус / фасад:</strong> ' + esc(getWardrobeMatRu(z.bodyMat) + " / " + getWardrobeMatRu(z.facadeMat)) + '</div>' +
          '<div><strong>Шкафы / тумба:</strong> Л:' + (z.leftCabEnabled ? z.leftCabWidth : "—") + ' / П:' + (z.rightCabEnabled ? z.rightCabWidth : "—") + ' · ' + esc(WZ_PED_LABELS[z.pedestalMode]) + '</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(r.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(r.mountNote + (r.deliveryNote ? (' · ' + r.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
  }

  function updateWorkzoneOutputs(z) {
    var r = calcWorkzone(z);
    var g = r.geo;
    var effEl = document.getElementById("zEffHeight"); if (effEl) effEl.value = g.effH + " мм";
    var deskWEl = document.getElementById("zDeskWidth"); if (deskWEl) deskWEl.value = g.deskW + " мм";
    var geoEl = document.getElementById("zGeoSummary");
    if (geoEl) {
      geoEl.textContent = "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (под ноги " + g.kneeSpaceW + " мм)" +
        (r.isCounter32 ? (" · ЛДСП 32 мм = " + r.counterSheets32 + " цел. л.") : "") +
        (g.isWin ? (" · окно " + g.winW + " мм") : (" · верх: " + WZ_UPPER_LABELS[g.upMode]));
    }
    document.getElementById("zAlertsBox").innerHTML = (r.warnings || []).map(function(wr) {
      return '<div class="alert-item ' + wr.level + '">' + esc(wr.text) + '</div>';
    }).join("");
    document.getElementById("zTotalVal").textContent = fmt(r.rounded);
    document.getElementById("zExactText").textContent = "точно: " + fmt(r.exact) + " · " + r.mountNote;

    var exB = document.getElementById("zExtrasBadge");
    if (exB) {
      var p = [];
      if (r.deliverySum > 0) p.push("Дост.");
      if ((z.customExtras || []).length) p.push("+" + z.customExtras.length + " доп.");
      if (z.mountMode === "include_10" || z.mountMode === "include_fix") p.push("Монтаж вкл.");
      else if (z.mountMode === "none") p.push("Без монтажа");
      var on = (r.deliverySum > 0 || (z.customExtras || []).length > 0 || z.mountMode !== "separate_10");
      exB.textContent = p.length ? p.join(" · ") : "Монтаж +10%";
      exB.className = "acc-badge" + (on ? " on" : "");
    }

    document.getElementById("zEstimateBody").innerHTML = r.lines.map(function(l) {
      var isSub = l.name.indexOf("↳") === 0;
      var isZero = (!isSub && Number(l.sum) === 0);
      var trCls = isSub ? ' class="est-sub-row"' : (isZero ? ' class="est-zero-row"' : '');
      return '<tr' + trCls + (isSub ? ' style="color:#475569;font-size:11.5px;background:#f8fafc;"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isSub ? '—' : fmt(l.sum)) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800;background:#fffbeb;"><td>Итого (округл. мебели + точные допы)</td><td class="num"></td><td class="num">' + fmt(r.rounded) + '</td></tr>';

    setValIfIdle("zCutKerf", r.kerf);
    setValIfIdle("zCutTrim", r.trim);
    var gmEl = document.getElementById("zCutGrainMode"); if (gmEl) gmEl.value = r.grainMode;
    var ucpEl = document.getElementById("zUseCutInPrice"); if (ucpEl) ucpEl.checked = !!r.useCutInPrice;

    renderWorkzoneSvg(z, r);
    renderWorkzoneCutting(z, r);
    renderWorkzonePrintHeader(z, r);

    var s1 = document.getElementById("zStep1Sum");
    if (s1) s1.textContent = WZ_TYPE_LABELS[z.zoneType] + " · " + g.W + "×" + g.effH + " мм · стол " + g.deskW + " мм";
    var s2 = document.getElementById("zStep2Sum");
    if (s2) s2.textContent = (r.isCounter32 ? ("ЛДСП 32мм (" + r.counterSheets32 + "л)") : WZ_COUNTER_LABELS[z.counterType]) + " · " + WZ_PED_LABELS[z.pedestalMode];

    if (state.mode === "workzone") updateMobileStickyBar(fmt(r.rounded), g.deskW + " мм стол ▾");
    renderCalcLeadBrief("workzone");
    recordHistorySnapshot("workzone", z);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderWorkzone() {
    refreshDynamicPriceLabels();
    var z = normalizeWorkzone(state.curZ);
    var isWin = (z.zoneType === "window");
    setValIfIdle("zName", z.name || "");
    document.getElementById("zZoneType").value = z.zoneType;
    setValIfIdle("zWallWidth", z.wallWidth);
    setValIfIdle("zCeiling", z.ceiling);
    document.getElementById("zStretch").checked = !!z.stretch;
    setValIfIdle("zFillerLeft", z.fillerLeft);
    setValIfIdle("zFillerRight", z.fillerRight);
    setValIfIdle("zFillerTop", z.fillerTop);

    document.getElementById("zWindowCfg").style.display = isWin ? "block" : "none";
    document.getElementById("zWallUpperCfg").style.display = isWin ? "none" : "block";
    setValIfIdle("zWinWidth", z.winWidth);
    document.getElementById("zWinAlign").value = z.winAlign;
    document.getElementById("zWinOffsetWrap").style.display = (z.winAlign === "custom") ? "flex" : "none";
    setValIfIdle("zWinOffsetLeft", z.winOffsetLeft);
    setValIfIdle("zWinSillH", z.winSillH);
    setValIfIdle("zWinHeight", z.winHeight);
    setValIfIdle("zWinSillDepth", z.winSillDepth);
    document.getElementById("zHasRadiator").checked = !!z.hasRadiator;
    document.getElementById("zHasVentGrille").checked = !!z.hasVentGrille;
    document.getElementById("zSillFoamWork").checked = !!z.sillFoamWork;

    document.getElementById("zUpperMode").value = z.upperMode;
    setValIfIdle("zUpperGap", z.upperGap);
    setValIfIdle("zUpperHeight", z.upperHeight);
    setValIfIdle("zUpperDepth", z.upperDepth);
    setValIfIdle("zUpperShelves", z.upperShelves);
    document.getElementById("zUpperLed").checked = !!z.upperLed;

    document.getElementById("zSeats").value = String(z.seats);
    setValIfIdle("zDeskHeight", z.deskHeight);
    setValIfIdle("zDeskDepth", z.deskDepth);
    document.getElementById("zCounterType").value = z.counterType;
    document.getElementById("zCounterSyncBody").checked = !!z.counterSyncBody;
    document.getElementById("zCounterSyncWrap").style.display = WZ_COUNTER32_MAP[z.counterType] ? "inline-flex" : "none";

    document.getElementById("zLeftCabEnabled").checked = !!z.leftCabEnabled;
    document.getElementById("zLeftCabRow").style.display = z.leftCabEnabled ? "flex" : "none";
    setValIfIdle("zLeftCabWidth", z.leftCabWidth);
    document.getElementById("zLeftCabType").value = z.leftCabType;
    document.getElementById("zLeftCabDrWrap").style.display = (z.leftCabType === "shelves_drawers") ? "flex" : "none";
    setValIfIdle("zLeftCabDrawers", z.leftCabDrawers);

    document.getElementById("zRightCabEnabled").checked = !!z.rightCabEnabled;
    document.getElementById("zRightCabRow").style.display = z.rightCabEnabled ? "flex" : "none";
    setValIfIdle("zRightCabWidth", z.rightCabWidth);
    document.getElementById("zRightCabType").value = z.rightCabType;
    document.getElementById("zRightCabDrWrap").style.display = (z.rightCabType === "shelves_drawers") ? "flex" : "none";
    setValIfIdle("zRightCabDrawers", z.rightCabDrawers);

    setValIfIdle("zCabDepth", z.cabDepth);
    document.getElementById("zPlinthMode").value = z.plinthMode;
    document.getElementById("zPlinthCfg").style.display = (z.plinthMode === "with_plinth") ? "flex" : "none";
    setValIfIdle("zPlinthH", z.plinthHeight);
    document.getElementById("zPlinthPreset").value = WZ_PLINTH_PRESETS.indexOf(z.plinthHeight) >= 0 ? String(z.plinthHeight) : "custom";
    document.getElementById("zAntresolCabs").checked = !!z.antresolCabs;
    document.getElementById("zAntresolHWrap").style.display = z.antresolCabs ? "flex" : "none";
    setValIfIdle("zAntresolH", z.antresolHeight);
    document.getElementById("zOpening").value = z.opening;

    document.getElementById("zPedestalMode").value = z.pedestalMode;
    document.getElementById("zPedestalCfg").style.display = (z.pedestalMode === "none") ? "none" : "flex";
    setValIfIdle("zPedestalWidth", z.pedestalWidth);
    setValIfIdle("zPedestalDrawers", z.pedestalDrawers);
    document.getElementById("zDrawerBrand").value = z.drawerBrand;
    setValIfIdle("zCableGrommets", z.cableGrommets);

    document.getElementById("zBodyMat").value = z.bodyMat;
    document.getElementById("zFacadeMat").value = z.facadeMat;
    document.getElementById("zSameColor").checked = !!z.sameColor;
    document.getElementById("zHdf").checked = !!z.hdf;
    setValIfIdle("zWaste", z.waste);

    populateDeliverySelect("zDeliveryCity", z.deliveryCity || "", true);
    document.getElementById("zDeliveryCustomWrap").style.display = (z.deliveryCity === "__custom__") ? "flex" : "none";
    setValIfIdle("zDeliveryCustom", Number(z.deliveryCustom) || 0);
    if (!document.getElementById("zWorkPresetSelect").options.length) populateExtraWorksSelect("zWorkPresetSelect");
    document.getElementById("zMountMode").value = z.mountMode || "separate_10";
    document.getElementById("zMountFixWrap").style.display = (z.mountMode === "include_fix") ? "flex" : "none";
    setValIfIdle("zMountFix", Number(z.mountFix) || 10000);
    renderExtrasListDom("zExtrasList", z.customExtras, "z");

    updateWorkzoneOutputs(z);
  }

  function syncWorkzone(changedId) {
    var z = normalizeWorkzone(state.curZ);
    z.name = document.getElementById("zName").value;
    z.zoneType = document.getElementById("zZoneType").value || "window";
    var n;
    n = parseOptNum(document.getElementById("zWallWidth")); if (n !== null && n >= 1000) z.wallWidth = Math.min(5000, Math.round(n));
    n = parseOptNum(document.getElementById("zCeiling")); if (n !== null && n >= 2000) z.ceiling = Math.min(3500, Math.round(n));
    z.stretch = document.getElementById("zStretch").checked;
    n = parseOptNum(document.getElementById("zFillerLeft")); if (n !== null && n >= 0) z.fillerLeft = Math.min(200, Math.round(n));
    n = parseOptNum(document.getElementById("zFillerRight")); if (n !== null && n >= 0) z.fillerRight = Math.min(200, Math.round(n));
    n = parseOptNum(document.getElementById("zFillerTop")); if (n !== null && n >= 0) z.fillerTop = Math.min(250, Math.round(n));

    n = parseOptNum(document.getElementById("zWinWidth")); if (n !== null && n >= 400) z.winWidth = Math.min(3200, Math.round(n));
    z.winAlign = document.getElementById("zWinAlign").value || "center";
    n = parseOptNum(document.getElementById("zWinOffsetLeft")); if (n !== null && n >= 0) z.winOffsetLeft = Math.min(4000, Math.round(n));
    n = parseOptNum(document.getElementById("zWinSillH")); if (n !== null && n >= 550) z.winSillH = Math.min(1200, Math.round(n));
    n = parseOptNum(document.getElementById("zWinHeight")); if (n !== null && n >= 800) z.winHeight = Math.min(2200, Math.round(n));
    n = parseOptNum(document.getElementById("zWinSillDepth")); if (n !== null && n >= 0) z.winSillDepth = Math.min(500, Math.round(n));
    z.hasRadiator = document.getElementById("zHasRadiator").checked;
    z.hasVentGrille = document.getElementById("zHasVentGrille").checked;
    z.sillFoamWork = document.getElementById("zSillFoamWork").checked;

    z.upperMode = document.getElementById("zUpperMode").value || "wall_cabs";
    n = parseOptNum(document.getElementById("zUpperGap")); if (n !== null && n >= 400) z.upperGap = Math.min(1200, Math.round(n));
    n = parseOptNum(document.getElementById("zUpperHeight")); if (n !== null && n >= 300) z.upperHeight = Math.min(1400, Math.round(n));
    n = parseOptNum(document.getElementById("zUpperDepth")); if (n !== null && n >= 200) z.upperDepth = Math.min(500, Math.round(n));
    n = parseOptNum(document.getElementById("zUpperShelves")); if (n !== null && n >= 0) z.upperShelves = Math.min(4, Math.floor(n));
    z.upperLed = document.getElementById("zUpperLed").checked;

    z.seats = Number(document.getElementById("zSeats").value) === 2 ? 2 : 1;
    n = parseOptNum(document.getElementById("zDeskHeight")); if (n !== null && n >= 600) z.deskHeight = Math.min(900, Math.round(n));
    n = parseOptNum(document.getElementById("zDeskDepth")); if (n !== null && n >= 450) z.deskDepth = Math.min(900, Math.round(n));
    var newCounter = document.getElementById("zCounterType").value || "ldsp32_uvadrev_plain";
    var newSyncCnt = document.getElementById("zCounterSyncBody").checked;
    if (changedId === "zCounterType" && WZ_COUNTER32_MAP[newCounter] && WZ_COUNTER32_MAP[newCounter] !== document.getElementById("zBodyMat").value) {
      newSyncCnt = false;
    }
    z.counterType = newCounter;
    z.counterSyncBody = newSyncCnt;

    z.leftCabEnabled = document.getElementById("zLeftCabEnabled").checked;
    n = parseOptNum(document.getElementById("zLeftCabWidth")); if (n !== null && n >= 300) z.leftCabWidth = Math.min(1200, Math.round(n));
    z.leftCabType = document.getElementById("zLeftCabType").value || "shelves";
    n = parseOptNum(document.getElementById("zLeftCabDrawers")); if (n !== null && n >= 0) z.leftCabDrawers = Math.min(5, Math.floor(n));

    z.rightCabEnabled = document.getElementById("zRightCabEnabled").checked;
    n = parseOptNum(document.getElementById("zRightCabWidth")); if (n !== null && n >= 300) z.rightCabWidth = Math.min(1200, Math.round(n));
    z.rightCabType = document.getElementById("zRightCabType").value || "shelves_drawers";
    n = parseOptNum(document.getElementById("zRightCabDrawers")); if (n !== null && n >= 0) z.rightCabDrawers = Math.min(5, Math.floor(n));

    n = parseOptNum(document.getElementById("zCabDepth")); if (n !== null && n >= 350) z.cabDepth = Math.min(650, Math.round(n));
    z.plinthMode = document.getElementById("zPlinthMode").value || "with_plinth";
    n = parseOptNum(document.getElementById("zPlinthH")); if (n !== null && n >= 30) z.plinthHeight = Math.min(200, Math.round(n));
    z.antresolCabs = document.getElementById("zAntresolCabs").checked;
    n = parseOptNum(document.getElementById("zAntresolH")); if (n !== null && n >= 220) z.antresolHeight = Math.min(700, Math.round(n));
    z.opening = document.getElementById("zOpening").value || "handles";

    z.pedestalMode = document.getElementById("zPedestalMode").value || "right";
    n = parseOptNum(document.getElementById("zPedestalWidth")); if (n !== null && n >= 300) z.pedestalWidth = Math.min(700, Math.round(n));
    n = parseOptNum(document.getElementById("zPedestalDrawers")); if (n !== null && n >= 1) z.pedestalDrawers = Math.min(5, Math.floor(n));
    z.drawerBrand = document.getElementById("zDrawerBrand").value || "firmax";
    n = parseOptNum(document.getElementById("zCableGrommets")); if (n !== null && n >= 0) z.cableGrommets = Math.min(4, Math.floor(n));

    var validBody = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"];
    var newBody = document.getElementById("zBodyMat").value;
    var newFac = document.getElementById("zFacadeMat").value;
    var newSame = document.getElementById("zSameColor").checked;
    if (newSame) {
      if (changedId === "zBodyMat" || changedId === "zSameColor") newFac = newBody;
      else if (changedId === "zFacadeMat") {
        if (validBody.indexOf(newFac) >= 0) newBody = newFac;
        else newSame = false;
      }
    }
    z.bodyMat = newBody;
    z.facadeMat = newFac;
    z.sameColor = newSame;
    if (z.counterSyncBody && WZ_COUNTER32_MAP[z.counterType]) {
      z.counterType = "ldsp32_" + z.bodyMat;
    }
    z.hdf = document.getElementById("zHdf").checked;
    n = parseOptNum(document.getElementById("zWaste")); if (n !== null && n >= 0) z.waste = Math.min(50, n);
    n = parseOptNum(document.getElementById("zCutKerf")); if (n !== null && n >= 0) z.cutKerf = Math.min(12, n);
    n = parseOptNum(document.getElementById("zCutTrim")); if (n !== null && n >= 0) z.cutTrim = Math.min(30, n);
    z.cutGrainMode = document.getElementById("zCutGrainMode").value || "auto";
    z.useCutInPrice = document.getElementById("zUseCutInPrice").checked;

    z.deliveryCity = document.getElementById("zDeliveryCity").value || "";
    n = parseOptNum(document.getElementById("zDeliveryCustom")); if (n !== null) z.deliveryCustom = Math.max(0, Math.round(n));
    z.mountMode = document.getElementById("zMountMode").value || "separate_10";
    n = parseOptNum(document.getElementById("zMountFix")); if (n !== null) z.mountFix = Math.max(0, Math.round(n));

    renderWorkzone();
  }

  function addWzExtra(kind, name, qty, price) {
    normalizeWorkzone(state.curZ);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curZ.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderWorkzone();
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }

  function initWorkzoneEvents() {
    var ids = [
      "zName", "zZoneType", "zWallWidth", "zCeiling", "zStretch", "zFillerLeft", "zFillerRight", "zFillerTop",
      "zWinWidth", "zWinAlign", "zWinOffsetLeft", "zWinSillH", "zWinHeight", "zWinSillDepth", "zHasRadiator", "zHasVentGrille", "zSillFoamWork",
      "zUpperMode", "zUpperGap", "zUpperHeight", "zUpperDepth", "zUpperShelves", "zUpperLed",
      "zSeats", "zDeskHeight", "zDeskDepth", "zCounterType", "zCounterSyncBody",
      "zLeftCabEnabled", "zLeftCabWidth", "zLeftCabType", "zLeftCabDrawers",
      "zRightCabEnabled", "zRightCabWidth", "zRightCabType", "zRightCabDrawers",
      "zCabDepth", "zPlinthMode", "zPlinthH", "zAntresolCabs", "zAntresolH", "zOpening",
      "zPedestalMode", "zPedestalWidth", "zPedestalDrawers", "zDrawerBrand", "zCableGrommets",
      "zBodyMat", "zFacadeMat", "zSameColor", "zHdf", "zWaste", "zCutKerf", "zCutTrim", "zCutGrainMode", "zUseCutInPrice",
      "zDeliveryCity", "zDeliveryCustom", "zMountMode", "zMountFix"
    ];
    ids.forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", function() { syncWorkzone(id); });
      el.addEventListener("change", function() { syncWorkzone(id); });
    });

    var plPre = document.getElementById("zPlinthPreset");
    if (plPre) {
      plPre.addEventListener("change", function() {
        if (this.value === "custom") {
          var inp = document.getElementById("zPlinthH");
          if (inp) { inp.focus(); inp.select(); }
          return;
        }
        state.curZ.plinthHeight = Number(this.value) || 100;
        document.getElementById("zPlinthH").value = state.curZ.plinthHeight;
        renderWorkzone();
      });
    }

    var Z_BLUR_RULES = {
      zWallWidth:      { prop: "wallWidth",       def: 2400, min: 1000, max: 5000, isInt: true },
      zCeiling:        { prop: "ceiling",         def: 2600, min: 2000, max: 3500, isInt: true },
      zFillerLeft:     { prop: "fillerLeft",      def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerRight:    { prop: "fillerRight",     def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerTop:      { prop: "fillerTop",       def: 0,    min: 0,    max: 250,  isInt: true },
      zWinWidth:       { prop: "winWidth",        def: 1400, min: 400,  max: 3200, isInt: true },
      zWinOffsetLeft:  { prop: "winOffsetLeft",   def: 500,  min: 0,    max: 4000, isInt: true },
      zWinSillH:       { prop: "winSillH",        def: 800,  min: 550,  max: 1200, isInt: true },
      zWinHeight:      { prop: "winHeight",       def: 1400, min: 800,  max: 2200, isInt: true },
      zWinSillDepth:   { prop: "winSillDepth",    def: 250,  min: 0,    max: 500,  isInt: true },
      zUpperGap:       { prop: "upperGap",        def: 600,  min: 400,  max: 1200, isInt: true },
      zUpperHeight:    { prop: "upperHeight",     def: 720,  min: 300,  max: 1400, isInt: true },
      zUpperDepth:     { prop: "upperDepth",      def: 320,  min: 200,  max: 500,  isInt: true },
      zUpperShelves:   { prop: "upperShelves",    def: 2,    min: 0,    max: 4,    isInt: true },
      zDeskHeight:     { prop: "deskHeight",      def: 750,  min: 600,  max: 900,  isInt: true },
      zDeskDepth:      { prop: "deskDepth",       def: 600,  min: 450,  max: 900,  isInt: true },
      zLeftCabWidth:   { prop: "leftCabWidth",    def: 500,  min: 300,  max: 1200, isInt: true },
      zLeftCabDrawers: { prop: "leftCabDrawers",  def: 2,    min: 0,    max: 5,    isInt: true },
      zRightCabWidth:  { prop: "rightCabWidth",   def: 500,  min: 300,  max: 1200, isInt: true },
      zRightCabDrawers:{ prop: "rightCabDrawers", def: 3,    min: 0,    max: 5,    isInt: true },
      zCabDepth:       { prop: "cabDepth",        def: 550,  min: 350,  max: 650,  isInt: true },
      zPlinthH:        { prop: "plinthHeight",    def: 100,  min: 30,   max: 200,  isInt: true },
      zAntresolH:      { prop: "antresolHeight",  def: 350,  min: 220,  max: 700,  isInt: true },
      zPedestalWidth:  { prop: "pedestalWidth",   def: 400,  min: 300,  max: 700,  isInt: true },
      zPedestalDrawers:{ prop: "pedestalDrawers", def: 3,    min: 1,    max: 5,    isInt: true },
      zCableGrommets:  { prop: "cableGrommets",   def: 1,    min: 0,    max: 4,    isInt: true },
      zWaste:          { prop: "waste",           def: 15,   min: 0,    max: 50,   isInt: false },
      zCutKerf:        { prop: "cutKerf",         def: 4,    min: 0,    max: 12,   isInt: false },
      zCutTrim:        { prop: "cutTrim",         def: 10,   min: 0,    max: 30,   isInt: false }
    };
    Object.keys(Z_BLUR_RULES).forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("blur", function() {
        var r = Z_BLUR_RULES[id];
        var n = parseOptNum(el);
        var v = (n === null) ? r.def : Math.max(r.min, Math.min(r.max, r.isInt ? Math.round(n) : n));
        state.curZ[r.prop] = v;
        el.value = v;
        renderWorkzone();
      });
    });

    // Переключатель схем
    var zSchemeTabs = document.getElementById("zSchemeTabs");
    if (zSchemeTabs) {
      zSchemeTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-z-scheme]");
        if (!btn) return;
        var mode = btn.getAttribute("data-z-scheme");
        zSchemeTabs.querySelectorAll("[data-z-scheme]").forEach(function(b) { b.classList.toggle("active", b === btn); });
        document.getElementById("zSvgFacade").classList.toggle("svg-pane-hidden", mode !== "facade" && mode !== "all");
        document.getElementById("zSvgPlan").classList.toggle("svg-pane-hidden", mode !== "plan" && mode !== "all");
        document.getElementById("zSvgSection").classList.toggle("svg-pane-hidden", mode !== "section" && mode !== "all");
      });
    }

    // Допы
    document.getElementById("zAddExtraBtn").addEventListener("click", function() {
      var kEl = document.getElementById("zExtraKind"), nEl = document.getElementById("zExtraName"),
          qEl = document.getElementById("zExtraQty"), sEl = document.getElementById("zExtraSum");
      addWzExtra(kEl.value, nEl.value, qEl.value, sEl.value);
      nEl.value = ""; qEl.value = "1"; sEl.value = "";
    });
    document.getElementById("zWorkPresetSelect").addEventListener("change", function() {
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === this.value; }, this);
      if (!item) return;
      document.getElementById("zExtraKind").value = "work";
      document.getElementById("zExtraName").value = item.name;
      document.getElementById("zExtraQty").value = document.getElementById("zWorkPresetQty").value || "1";
      document.getElementById("zExtraSum").value = String(item.price || 0);
    });
    document.getElementById("zAddPresetWorkBtn").addEventListener("click", function() {
      var sel = document.getElementById("zWorkPresetSelect");
      var item = (state.prices.extraWorks || []).find(function(x) { return x.id === sel.value; });
      if (!item) { toast("Выберите доп. работу из списка"); return; }
      var qEl = document.getElementById("zWorkPresetQty");
      addWzExtra("work", item.name, Math.max(0.1, Number(qEl.value) || 1), item.price);
      sel.value = ""; qEl.value = "1";
      document.getElementById("zExtraName").value = ""; document.getElementById("zExtraSum").value = "";
    });
    document.getElementById("zExtraChips").addEventListener("click", function(e) {
      var nm = e.target.getAttribute("data-z-preset-name");
      if (nm) addWzExtra(e.target.getAttribute("data-z-preset-kind") || "work", nm, 1, e.target.getAttribute("data-z-preset-sum"));
    });
    document.getElementById("zExtrasList").addEventListener("click", function(e) {
      var idx = e.target.getAttribute("data-z-del-extra");
      if (idx != null) {
        state.curZ.customExtras.splice(Number(idx), 1);
        renderWorkzone();
      }
    });

    // Кнопки управления
    document.getElementById("zSaveBtn").addEventListener("click", function() {
      var obj = clone(state.curZ); obj.kind = "workzone";
      if (!obj.id) obj.id = uid();
      obj.updatedAt = Date.now();
      state.curZ.id = obj.id;
      state.curZ.updatedAt = obj.updatedAt;
      if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
      var i = state.projects.findIndex(function(p) { return p.id === obj.id; });
      if (i >= 0) state.projects[i] = obj; else state.projects.unshift(obj);
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      syncEstimateToLinkedLead(obj, calcWorkzone(obj).rounded);
      updateDirtyIndicators(); saveDraftDebounced();
      toast("Рабочая зона сохранена");
    });
    document.getElementById("zNewBtn").addEventListener("click", function() {
      state.curZ = defaultWorkzone();
      state.curZ.id = uid();
      state.curZ.name = "Новая рабочая зона";
      resetHistoryStack("workzone", state.curZ);
      renderWorkzone();
    });
    document.getElementById("zVariantBtn").addEventListener("click", function() { createProjectVariant("workzone"); });
    document.getElementById("zUndoBtn").addEventListener("click", function() { applyHistoryStep("workzone", "undo"); });
    document.getElementById("zRedoBtn").addEventListener("click", function() { applyHistoryStep("workzone", "redo"); });
    document.getElementById("zCopyBtn").addEventListener("click", function() { copyText(buildWorkzoneWaText(state.curZ), "Оффер скопирован для WA/TG"); });
    document.getElementById("zShareBtn").addEventListener("click", function() { exportOrShareScheme("workzone", true); });
    document.getElementById("zExportPngBtn").addEventListener("click", function() { exportOrShareScheme("workzone", false); });
    document.getElementById("zZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("workzone"); });
    document.getElementById("zSvgFacade").addEventListener("dblclick", function() { openSvgZoomModal("workzone"); });
    document.getElementById("zSvgPlan").addEventListener("dblclick", function() { openSvgZoomModal("workzone"); });
    document.getElementById("zSvgSection").addEventListener("dblclick", function() { openSvgZoomModal("workzone"); });
    document.getElementById("zPrintBtn").addEventListener("click", function() { printWithClass("print-client"); });
    document.getElementById("zCopyPartsBtn").addEventListener("click", function() {
      var r = calcWorkzone(state.curZ);
      copyText(formatCutPartsText(state.curZ.name || "Рабочая зона", r.geo.W + "×" + r.geo.effH + " мм", r), "Деталировка и раскрой скопированы");
    });
    document.getElementById("zPrintCutBtn").addEventListener("click", function() {
      var det = document.getElementById("zPartsDetails"); if (det) det.open = true;
      var acc = document.getElementById("zCutMapsAcc"); if (acc) acc.open = true;
      printWithClass("print-workshop");
    });
    document.getElementById("zLoadLeadBtn").addEventListener("click", function() {
      var id = document.getElementById("zLeadSelect").value;
      if (!id) { toast("Выберите заявку из списка"); return; }
      applyLeadToCalculator(getLeadById(id), "workzone");
    });
    document.getElementById("zOpenLeadsBtn").addEventListener("click", function() { setTab("leads"); });
  }
