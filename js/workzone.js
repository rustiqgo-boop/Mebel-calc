/* =====================================================================
   MebelApp — js/workzone.js (v42 modular: Рабочая зона — у окна / у стены / Г-обр.)
   - Столешница ЛДСП 16 мм (1+ лист) и 32 мм (2×16 мм, всегда 2+ целых листа)
   - Ящики в столешнице, наружные и внутренние ящики в пеналах и боковом шкафу
   - Боковой шкаф Г-образно (как в примере) с угловой секцией полок у стола
   - Мебельные опоры и опоры из металла под заказ + палитра цветов материалов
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
    rod:             "Распашной (штанга + полки)",
    open:            "Открытый стеллаж",
    shelves_drawers: "Полки + ящики"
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

  var WZ_SIDE_CORNER_LABELS = {
    open_shelves: "Полки над столом + антр. + дверца снизу",
    closed:       "Закрытая угловая секция",
    none:         "Без угловой секции (шкаф до стола)"
  };

  var WZ_SUPPORT_LABELS = {
    ldsp_panel:   "Боковина ЛДСП (опора)",
    furn_legs:    "Мебельные опоры (ножки)",
    metal_custom: "Опоры из металла под заказ (лофт)"
  };

  var WZ_COUNTER16_MAP = {
    ldsp16_uvadrev_plain: "uvadrev_plain",
    ldsp16_uvadrev_wood:  "uvadrev_wood",
    ldsp16_egger_plain:   "egger_plain",
    ldsp16_egger_wood:    "egger_wood"
  };

  var WZ_COUNTER32_MAP = {
    ldsp32_uvadrev_plain: "uvadrev_plain",
    ldsp32_uvadrev_wood:  "uvadrev_wood",
    ldsp32_egger_plain:   "egger_plain",
    ldsp32_egger_wood:    "egger_wood"
  };

  var WZ_COUNTER_LABELS = {
    ldsp16_uvadrev_plain: "ЛДСП 16 мм Увадрев однот.",
    ldsp16_uvadrev_wood:  "ЛДСП 16 мм Увадрев дерево",
    ldsp16_egger_plain:   "ЛДСП 16 мм Эггер однот.",
    ldsp16_egger_wood:    "ЛДСП 16 мм Эггер дерево",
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

  var WZ_DECOR_COLORS = {
    oak_natural: { name: "Дуб натуральный", fill: "#cfa574", stroke: "#8c6239", text: "#422006", wood: true },
    white:       { name: "Белый матовый",   fill: "#f8fafc", stroke: "#94a3b8", text: "#0f172a", wood: false },
    cashmere:    { name: "Кашемир",         fill: "#d6ccc2", stroke: "#8b7e74", text: "#292524", wood: false },
    grey_silk:   { name: "Серый шёлк",      fill: "#c5c9ce", stroke: "#64748b", text: "#1e293b", wood: false },
    graphite:    { name: "Графит",          fill: "#4b5563", stroke: "#1f2937", text: "#f8fafc", wood: false, dark: true },
    oak_dark:    { name: "Дуб тёмный / Орех", fill: "#7c5438", stroke: "#452a19", text: "#fef3c7", wood: true, dark: true },
    beige:       { name: "Бежевый / Латте", fill: "#e5d5c3", stroke: "#a08c76", text: "#3f2e21", wood: false },
    sage:        { name: "Шалфей / Олива",  fill: "#b7c4b1", stroke: "#5c6f55", text: "#1c2e19", wood: false },
    navy:        { name: "Синий / Индиго",  fill: "#3b5272", stroke: "#1e2d44", text: "#f1f5f9", wood: false, dark: true },
    black:       { name: "Чёрный матовый",  fill: "#1e293b", stroke: "#0f172a", text: "#f8fafc", wood: false, dark: true }
  };
  var WZ_DECOR_COLOR_KEYS = Object.keys(WZ_DECOR_COLORS);

  var WZ_METAL_COLORS = {
    black_metal:    { name: "Чёрный металл",  fill: "#18181b", stroke: "#09090b" },
    white_metal:    { name: "Белый металл",   fill: "#f1f5f9", stroke: "#64748b" },
    graphite_metal: { name: "Графит металл",  fill: "#52525b", stroke: "#27272a" },
    chrome:         { name: "Хром / Серебро", fill: "#cbd5e1", stroke: "#64748b" },
    brass:          { name: "Латунь / Золото",fill: "#c8a24a", stroke: "#8a691c" }
  };
  var WZ_METAL_COLOR_KEYS = Object.keys(WZ_METAL_COLORS);

  var wzActiveColorZone = "facade";

  function getWzDecor(key) { return WZ_DECOR_COLORS[key] || WZ_DECOR_COLORS.white; }
  function getWzMetal(key) { return WZ_METAL_COLORS[key] || WZ_METAL_COLORS.black_metal; }

  function getWzPlinthLabel(z) {
    if (!z) return "";
    if (z.plinthMode === "legs") return "На мебельных опорах (" + (Math.round(Number(z.plinthHeight) || 100)) + " мм)";
    return getPlinthModeRu(z.plinthMode || "with_plinth", z.plinthHeight);
  }

  function getWzCounterThickness(counterType) {
    if (WZ_COUNTER16_MAP[counterType]) return 16;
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
      deskDrawers: 0,
      deskDrawerH: 120,
      deskSupportType: "ldsp_panel",
      deskSupportQty: 1,
      furnLegPrice: 600,
      metalLegPrice: 6000,

      leftCabEnabled: true,
      leftCabWidth: 500,
      leftCabType: "shelves",
      leftCabDrawersExt: 0,
      leftCabDrawersInt: 0,
      rightCabEnabled: true,
      rightCabWidth: 500,
      rightCabType: "shelves_drawers",
      rightCabDrawersExt: 2,
      rightCabDrawersInt: 2,
      cabDepth: 550,
      plinthMode: "with_plinth",
      plinthHeight: 100,
      antresolCabs: false,
      antresolHeight: 350,
      opening: "handles",

      sideCabEnabled: false,
      sideCabSide: "left",
      sideCabLength: 2200,
      sideCabDepth: 600,
      sideCabCornerType: "open_shelves",
      sideCabCornerShelves: 3,
      sideCabDoors: 3,
      sideCabRods: 1,
      sideCabShelves: 6,
      sideCabDrawersExt: 0,
      sideCabDrawersInt: 3,

      pedestalMode: "right",
      pedestalWidth: 400,
      pedestalDrawers: 3,
      drawerBrand: "firmax",
      cableGrommets: 1,

      colorBody: "oak_natural",
      colorFacade: "grey_silk",
      colorCounter: "oak_natural",
      colorMetal: "black_metal",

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

  function buildExampleWorkzonePreset() {
    var z = defaultWorkzone();
    z.id = state.curZ && state.curZ.id ? state.curZ.id : uid();
    z.name = "Рабочая зона у окна + боковой шкаф (Г-обр.)";
    z.zoneType = "window";
    z.wallWidth = 2600;
    z.ceiling = 2600;
    z.fillerTop = 60;
    z.winWidth = 1500;
    z.winAlign = "right";
    z.winSillH = 800;
    z.winHeight = 1450;
    z.winSillDepth = 200;
    z.hasRadiator = true;
    z.hasVentGrille = false;
    z.sillFoamWork = false;
    z.seats = 1;
    z.deskHeight = 750;
    z.deskDepth = 600;
    z.counterType = "ldsp16_uvadrev_wood";
    z.counterSyncBody = false;
    z.deskDrawers = 2;
    z.deskDrawerH = 120;
    z.deskSupportType = "metal_custom";
    z.deskSupportQty = 2;
    z.metalLegPrice = 6000;
    z.leftCabEnabled = false;
    z.rightCabEnabled = false;
    z.sideCabEnabled = true;
    z.sideCabSide = "left";
    z.sideCabLength = 2200;
    z.sideCabDepth = 600;
    z.sideCabCornerType = "open_shelves";
    z.sideCabCornerShelves = 3;
    z.sideCabDoors = 3;
    z.sideCabRods = 1;
    z.sideCabShelves = 6;
    z.sideCabDrawersExt = 2;
    z.sideCabDrawersInt = 3;
    z.pedestalMode = "right";
    z.pedestalWidth = 450;
    z.pedestalDrawers = 4;
    z.drawerBrand = "firmax";
    z.plinthMode = "with_plinth";
    z.plinthHeight = 80;
    z.bodyMat = "uvadrev_wood";
    z.facadeMat = "uvadrev_plain";
    z.sameColor = false;
    z.colorBody = "oak_natural";
    z.colorFacade = "grey_silk";
    z.colorCounter = "oak_natural";
    z.colorMetal = "black_metal";
    return normalizeWorkzone(z);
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
    z.deskDrawers = (z.deskDrawers != null && isFinite(Number(z.deskDrawers))) ? Math.max(0, Math.min(3, Math.floor(Number(z.deskDrawers)))) : 0;
    z.deskDrawerH = Math.max(90, Math.min(180, Math.round(Number(z.deskDrawerH) || 120)));
    if (!WZ_SUPPORT_LABELS[z.deskSupportType]) z.deskSupportType = "ldsp_panel";
    z.deskSupportQty = (z.deskSupportQty != null && isFinite(Number(z.deskSupportQty))) ? Math.max(1, Math.min(6, Math.floor(Number(z.deskSupportQty)))) : 1;
    z.furnLegPrice = (z.furnLegPrice != null && isFinite(Number(z.furnLegPrice))) ? Math.max(0, Math.round(Number(z.furnLegPrice))) : 600;
    z.metalLegPrice = (z.metalLegPrice != null && isFinite(Number(z.metalLegPrice))) ? Math.max(0, Math.round(Number(z.metalLegPrice))) : 6000;

    // Миграция v41 -> v42 для наружных/внутренних ящиков пеналов
    if (z.leftCabDrawersExt == null && z.leftCabDrawers != null) z.leftCabDrawersExt = z.leftCabDrawers;
    if (z.rightCabDrawersExt == null && z.rightCabDrawers != null) z.rightCabDrawersExt = z.rightCabDrawers;

    z.leftCabEnabled = !!z.leftCabEnabled;
    z.leftCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.leftCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.leftCabType]) z.leftCabType = "shelves";
    z.leftCabDrawersExt = (z.leftCabDrawersExt != null && isFinite(Number(z.leftCabDrawersExt))) ? Math.max(0, Math.min(5, Math.floor(Number(z.leftCabDrawersExt)))) : 0;
    z.leftCabDrawersInt = (z.leftCabDrawersInt != null && isFinite(Number(z.leftCabDrawersInt))) ? Math.max(0, Math.min(5, Math.floor(Number(z.leftCabDrawersInt)))) : 0;

    z.rightCabEnabled = !!z.rightCabEnabled;
    z.rightCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.rightCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.rightCabType]) z.rightCabType = "shelves_drawers";
    z.rightCabDrawersExt = (z.rightCabDrawersExt != null && isFinite(Number(z.rightCabDrawersExt))) ? Math.max(0, Math.min(5, Math.floor(Number(z.rightCabDrawersExt)))) : 2;
    z.rightCabDrawersInt = (z.rightCabDrawersInt != null && isFinite(Number(z.rightCabDrawersInt))) ? Math.max(0, Math.min(5, Math.floor(Number(z.rightCabDrawersInt)))) : 0;

    z.cabDepth = Math.max(350, Math.min(650, Math.round(Number(z.cabDepth) || 550)));
    if (["with_plinth", "no_plinth_bottom", "no_plinth_no_bottom", "legs"].indexOf(z.plinthMode) < 0) z.plinthMode = "with_plinth";
    if (z.plinthHeight == null || !isFinite(Number(z.plinthHeight))) z.plinthHeight = 100;
    else z.plinthHeight = Math.max(30, Math.min(200, Math.round(Number(z.plinthHeight))));
    z.antresolCabs = !!z.antresolCabs;
    z.antresolHeight = Math.max(220, Math.min(700, Math.round(Number(z.antresolHeight) || 350)));
    if (["handles", "push"].indexOf(z.opening) < 0) z.opening = "handles";

    // Боковой шкаф Г-образно
    z.sideCabEnabled = !!z.sideCabEnabled;
    if (z.sideCabSide !== "left" && z.sideCabSide !== "right") z.sideCabSide = "left";
    z.sideCabLength = Math.max(1000, Math.min(4000, Math.round(Number(z.sideCabLength) || 2200)));
    z.sideCabDepth = Math.max(400, Math.min(650, Math.round(Number(z.sideCabDepth) || 600)));
    if (!WZ_SIDE_CORNER_LABELS[z.sideCabCornerType]) z.sideCabCornerType = "open_shelves";
    z.sideCabCornerShelves = (z.sideCabCornerShelves != null && isFinite(Number(z.sideCabCornerShelves))) ? Math.max(2, Math.min(5, Math.floor(Number(z.sideCabCornerShelves)))) : 3;
    z.sideCabDoors = (z.sideCabDoors != null && isFinite(Number(z.sideCabDoors))) ? Math.max(1, Math.min(6, Math.floor(Number(z.sideCabDoors)))) : 3;
    z.sideCabRods = (z.sideCabRods != null && isFinite(Number(z.sideCabRods))) ? Math.max(0, Math.min(3, Math.floor(Number(z.sideCabRods)))) : 1;
    z.sideCabShelves = (z.sideCabShelves != null && isFinite(Number(z.sideCabShelves))) ? Math.max(0, Math.min(16, Math.floor(Number(z.sideCabShelves)))) : 6;
    z.sideCabDrawersExt = (z.sideCabDrawersExt != null && isFinite(Number(z.sideCabDrawersExt))) ? Math.max(0, Math.min(6, Math.floor(Number(z.sideCabDrawersExt)))) : 0;
    z.sideCabDrawersInt = (z.sideCabDrawersInt != null && isFinite(Number(z.sideCabDrawersInt))) ? Math.max(0, Math.min(6, Math.floor(Number(z.sideCabDrawersInt)))) : 3;

    if (!WZ_PED_LABELS[z.pedestalMode]) z.pedestalMode = "right";
    z.pedestalWidth = Math.max(300, Math.min(700, Math.round(Number(z.pedestalWidth) || 400)));
    z.pedestalDrawers = Math.max(1, Math.min(5, Math.floor(Number(z.pedestalDrawers) || 3)));
    if (["ball", "firmax", "blum"].indexOf(z.drawerBrand) < 0) z.drawerBrand = "firmax";
    z.cableGrommets = (z.cableGrommets != null && isFinite(Number(z.cableGrommets))) ? Math.max(0, Math.min(4, Math.floor(Number(z.cableGrommets)))) : 1;

    if (!WZ_DECOR_COLORS[z.colorBody]) z.colorBody = "oak_natural";
    if (!WZ_DECOR_COLORS[z.colorFacade]) z.colorFacade = "grey_silk";
    if (!WZ_DECOR_COLORS[z.colorCounter]) z.colorCounter = "oak_natural";
    if (!WZ_METAL_COLORS[z.colorMetal]) z.colorMetal = "black_metal";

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

    if (z.counterSyncBody) {
      if (WZ_COUNTER32_MAP[z.counterType]) z.counterType = "ldsp32_" + z.bodyMat;
      else if (WZ_COUNTER16_MAP[z.counterType]) z.counterType = "ldsp16_" + z.bodyMat;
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
    var isLegsBase = (z.plinthMode === "legs");
    var hasBottom = (z.plinthMode !== "no_plinth_no_bottom");
    var baseH = (hasPlinth || isLegsBase) ? Math.min(z.plinthHeight, Math.max(30, usableH - 1200)) : 0;
    var plinthH = hasPlinth ? baseH : 0;
    var cabTotalH = Math.max(1000, usableH - baseH);
    var antH = z.antresolCabs ? Math.min(z.antresolHeight, Math.max(220, cabTotalH - 1000)) : 0;
    var mainCabH = Math.max(800, cabTotalH - antH);
    var cabClearH = Math.max(200, mainCabH - (hasBottom ? 2 : 1) * WZ_THICK);
    var innerAntH = z.antresolCabs ? Math.max(100, antH - 2 * WZ_THICK) : 0;

    // Боковой шкаф Г-образно занимает сторону на величину sideCabDepth (вместо прямого пенала с той же стороны)
    var sideLeftActive = z.sideCabEnabled && z.sideCabSide === "left";
    var sideRightActive = z.sideCabEnabled && z.sideCabSide === "right";
    var leftInlineActive = z.leftCabEnabled && !sideLeftActive;
    var rightInlineActive = z.rightCabEnabled && !sideRightActive;

    var lOcc = sideLeftActive ? z.sideCabDepth : (leftInlineActive ? z.leftCabWidth : 0);
    var rOcc = sideRightActive ? z.sideCabDepth : (rightInlineActive ? z.rightCabWidth : 0);

    var rawDeskW = usableW - lOcc - rOcc;
    var deskClamped = (rawDeskW < 500);
    var deskW = Math.max(400, rawDeskW);
    var deskX0 = fL + lOcc;
    var deskX1 = deskX0 + Math.max(0, rawDeskW);

    var topThick = getWzCounterThickness(z.counterType);
    var deskTopZ = z.deskHeight;
    var deskBotZ = Math.max(400, deskTopZ - topThick);
    var deskD = z.deskDepth;
    var cabD = z.cabDepth;

    // Параметры бокового шкафа
    var sideCornerW = (z.sideCabEnabled && z.sideCabCornerType !== "none") ? Math.min(deskD, Math.max(350, z.sideCabLength - 500)) : 0;
    var sideMainLen = z.sideCabEnabled ? Math.max(400, z.sideCabLength - sideCornerW) : 0;
    var sideCornerUpperH = z.sideCabEnabled ? Math.max(250, Math.min(450, Math.round((usableH - deskTopZ) * 0.24))) : 0;
    var sideCornerNicheH = z.sideCabEnabled ? Math.max(250, (usableH - sideCornerUpperH) - deskTopZ) : 0;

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

    var sillSpanStart = Math.max(deskX0, winX0);
    var sillSpanEnd = Math.min(deskX1, winX1);
    var sillInDeskW = (isWin && sillSpanEnd > sillSpanStart) ? (sillSpanEnd - sillSpanStart) : 0;

    // Верхний ярус над столом (режим wall)
    var upMode = isWin ? "none" : z.upperMode;
    var upBotZ = deskTopZ + z.upperGap;
    var upCabsH = 0, upTopZ = upBotZ, upShelves = 0;
    if (upMode === "wall_cabs" || upMode === "cabs_and_shelf") {
      upCabsH = Math.min(z.upperHeight, Math.max(250, usableH - upBotZ));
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
    var pedH = Math.max(250, deskBotZ - baseH);
    var pedD = Math.max(300, deskD - 40);
    var effDeskW = Math.max(0, rawDeskW);
    if (z.pedestalMode === "left") {
      var pwL = Math.min(z.pedestalWidth, Math.max(250, effDeskW - 350));
      pedList.push({ side: "left", w: pwL, x0: deskX0 });
    } else if (z.pedestalMode === "right") {
      var pwR = Math.min(z.pedestalWidth, Math.max(250, effDeskW - 350));
      pedList.push({ side: "right", w: pwR, x0: deskX1 - pwR });
    } else if (z.pedestalMode === "both") {
      var pwB = Math.min(z.pedestalWidth, Math.floor((effDeskW - 450) / 2));
      if (pwB >= 240) {
        pedList.push({ side: "left", w: pwB, x0: deskX0 });
        pedList.push({ side: "right", w: pwB, x0: deskX1 - pwB });
      }
    } else if (z.pedestalMode === "center") {
      var pwC = Math.min(z.pedestalWidth, Math.max(250, effDeskW - 900));
      if (effDeskW >= 1200) pedList.push({ side: "center", w: pwC, x0: Math.round(deskX0 + (effDeskW - pwC) / 2) });
    }

    var leftPedW = pedList.filter(function(p) { return p.side === "left"; }).reduce(function(s, p) { return s + p.w; }, 0);
    var rightPedW = pedList.filter(function(p) { return p.side === "right"; }).reduce(function(s, p) { return s + p.w; }, 0);
    var usedPedW = pedList.reduce(function(s, p) { return s + p.w; }, 0);
    var kneeSpaceW = Math.max(0, effDeskW - usedPedW);
    var minKneePerSeat = z.seats === 2 ? Math.round(kneeSpaceW / 2) : kneeSpaceW;

    // Зона подстольных ящиков (ящики в столешнице)
    var deskDrSpans = [];
    var deskBoxH = z.deskDrawers > 0 ? (z.deskDrawerH + WZ_THICK) : 0;
    var kneeClearH = deskBotZ - deskBoxH;
    if (z.deskDrawers > 0 && kneeSpaceW >= 260) {
      if (z.pedestalMode === "center" && pedList.length === 1) {
        var cPed = pedList[0];
        var leftSp = cPed.x0 - deskX0;
        var rightSp = deskX1 - (cPed.x0 + cPed.w);
        if (leftSp >= 260) deskDrSpans.push({ x0: deskX0, w: leftSp, count: Math.max(1, Math.ceil(z.deskDrawers / 2)) });
        if (rightSp >= 260) deskDrSpans.push({ x0: cPed.x0 + cPed.w, w: rightSp, count: Math.max(1, Math.floor(z.deskDrawers / 2)) });
      } else {
        deskDrSpans.push({ x0: deskX0 + leftPedW, w: Math.max(0, effDeskW - leftPedW - rightPedW), count: z.deskDrawers });
      }
    }

    var warnings = [];
    if (W - fL - fR < 500) {
      warnings.push({ level: "err", text: "Доборы (" + (fL + fR) + " мм) съедают почти всю ширину стены — проверьте размеры." });
    }
    if (deskClamped) {
      warnings.push({ level: "err", text: "Боковые шкафы (" + (lOcc + rOcc) + " мм) почти не оставляют места под стол (" + Math.max(0, rawDeskW) + " мм). Уменьшите ширину/глубину шкафов." });
    }
    if (isWin && lOcc > 0 && fL + lOcc > winX0 + 10) {
      warnings.push({ level: "warn", text: (sideLeftActive ? "Боковой шкаф слева" : "Левый пенал") + " заходит на оконный проём на " + (fL + lOcc - winX0) + " мм — проверьте ширину/отступ окна." });
    }
    if (isWin && rOcc > 0 && W - fR - rOcc < winX1 - 10) {
      warnings.push({ level: "warn", text: (sideRightActive ? "Боковой шкаф справа" : "Правый пенал") + " заходит на оконный проём на " + (winX1 - (W - fR - rOcc)) + " мм." });
    }
    if (isWin && deskTopZ > z.winSillH + 40) {
      warnings.push({ level: "warn", text: "Высота стола (" + deskTopZ + " мм) выше подоконника (" + z.winSillH + " мм) — створки окна могут упираться в столешницу." });
    }
    if (isWin && z.hasRadiator && !z.hasVentGrille) {
      warnings.push({ level: "warn", text: "Под окном есть радиатор, но вентрешётка выключена — тёплый воздух может запираться под столешницей." });
    }
    if (z.deskDrawers > 0 && kneeClearH < 560) {
      warnings.push({ level: "warn", text: "Просвет под ящиками в столешнице мал (" + kneeClearH + " мм) — для комфортной посадки лучше от 580 мм (поднимите стол или уменьшите высоту ящиков)." });
    }
    if (z.deskDrawers > 0 && kneeSpaceW < z.deskDrawers * 260) {
      warnings.push({ level: "warn", text: "Узкие ящики в столешнице (~" + Math.round(kneeSpaceW / z.deskDrawers) + " мм/шт) — уменьшите число ящиков или ширину тумб." });
    }
    if (z.seats === 2 && minKneePerSeat < 550) {
      warnings.push({ level: "warn", text: "Для 2 рабочих мест мало места под ноги (~" + minKneePerSeat + " мм на место; комфортно от 600 мм)." });
    } else if (z.seats === 1 && kneeSpaceW < 550) {
      warnings.push({ level: "warn", text: "Узкий проём под ноги (" + kneeSpaceW + " мм) — комфортная посадка от 600 мм." });
    }
    if (z.pedestalMode === "center" && effDeskW < 1200) {
      warnings.push({ level: "warn", text: "Тумба по центру не добавлена: для 2 мест по бокам нужна ширина стола от 1200 мм (сейчас " + effDeskW + " мм)." });
    }
    if (z.pedestalMode === "both" && pedList.length < 2) {
      warnings.push({ level: "warn", text: "Ширины стола (" + effDeskW + " мм) не хватает на 2 тумбы с проёмом под ноги." });
    }
    if (!isWin && (upMode === "wall_cabs" || upMode === "cabs_and_shelf" || upMode === "antresol") && upCabsH < 280) {
      warnings.push({ level: "warn", text: "Высота верхних шкафов над столом получилась малой (" + upCabsH + " мм)." });
    }
    var cMatLdsp = WZ_COUNTER32_MAP[z.counterType] || WZ_COUNTER16_MAP[z.counterType];
    if (cMatLdsp) {
      var cFmtW = getSheetFormat(cMatLdsp, state.prices.wardrobe);
      var maxUsableL = cFmtW.L - 2 * Math.max(0, Number(z.cutTrim) || 10);
      if (effDeskW > maxUsableL) {
        warnings.push({ level: "warn", text: "Длина столешницы (" + effDeskW + " мм) превышает рабочую длину листа " + cFmtW.label + " (" + maxUsableL + " мм) — в раскрое разделена на 2 части (понадобится стык)." });
      }
    }

    return {
      isWin: isWin, effH: effH, W: W, usableW: usableW, usableH: usableH,
      fL: fL, fR: fR, fT: fT,
      hasPlinth: hasPlinth, isLegsBase: isLegsBase, hasBottom: hasBottom, baseH: baseH, plinthH: plinthH,
      cabTotalH: cabTotalH, mainCabH: mainCabH, antH: antH, hasAnt: z.antresolCabs,
      cabClearH: cabClearH, innerAntH: innerAntH, cabD: cabD,
      sideLeftActive: sideLeftActive, sideRightActive: sideRightActive,
      leftInlineActive: leftInlineActive, rightInlineActive: rightInlineActive,
      lOcc: lOcc, rOcc: rOcc,
      sideCornerW: sideCornerW, sideMainLen: sideMainLen, sideCornerUpperH: sideCornerUpperH, sideCornerNicheH: sideCornerNicheH,
      deskW: effDeskW, deskX0: deskX0, deskX1: deskX1,
      topThick: topThick, deskTopZ: deskTopZ, deskBotZ: deskBotZ, deskD: deskD,
      deskDrSpans: deskDrSpans, deskBoxH: deskBoxH, kneeClearH: kneeClearH,
      winW: winW, winX0: winX0, winX1: winX1, winSillH: z.winSillH, winTopZ: winTopZ,
      winSillDepth: winSillDepth, effTopDepth: effTopDepth, sillInDeskW: sillInDeskW,
      upMode: upMode, upBotZ: upBotZ, upTopZ: upTopZ, upCabsH: upCabsH, upShelves: upShelves,
      pedList: pedList, leftPedW: leftPedW, rightPedW: rightPedW, pedH: pedH, pedD: pedD,
      kneeSpaceW: kneeSpaceW, minKneePerSeat: minKneePerSeat,
      warnings: warnings
    };
  }

  function buildWorkzoneParts(z, g) {
    var bodyParts = [];
    var facParts = [];
    var counterLayerParts = [];

    function pushPart(arr, name, shortName, l, width, qty, cat, grainNote) {
      var ll = Math.max(10, Math.round(l));
      var ww = Math.max(10, Math.round(width));
      var q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) {
        arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grainNote });
      }
    }

    function addDrawerParts(tag, boxClearW, boxDepth, extCount, intCount, facWidth) {
      var drBoxD = Math.max(250, Math.min(500, boxDepth - 50));
      if (extCount > 0) {
        var extBoxW = Math.max(120, boxClearW - 26);
        pushPart(bodyParts, "Боковина нар. ящика " + tag, "Б.н.я." + tag, drBoxD, 140, extCount * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Перед./задн. ст. нар. ящ. " + tag, "С.н.я." + tag, Math.max(80, extBoxW - 32), 140, extCount * 2, "drawer", "вдоль ширины");
        pushPart(facParts, "Фасад нар. ящика " + tag, "Ф.н.я." + tag, 180, Math.max(120, facWidth - 4), extCount, "facade", "вдоль ширины");
      }
      if (intCount > 0) {
        var intBoxW = Math.max(120, boxClearW - 76); // вычет 50 мм под фальш-планки петель + 26 мм направл.
        pushPart(bodyParts, "Боковина внутр. ящика " + tag, "Б.в.я." + tag, drBoxD, 130, intCount * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Перед./задн. ст. внутр. ящ. " + tag, "С.в.я." + tag, Math.max(80, intBoxW - 32), 130, intCount * 2, "drawer", "вдоль ширины");
        pushPart(bodyParts, "Фасад внутр. ящика (корп.) " + tag, "Ф.в.я." + tag, 150, Math.max(100, boxClearW - 54), intCount, "drawer", "вдоль ширины");
        pushPart(bodyParts, "Фальш-планка под петли " + tag, "Ф.пет." + tag, Math.max(180, intCount * 180), 50, 2, "filler", "вдоль высоты");
      }
    }

    function addTallCab(sideTag, cabW, cabType, drExt, drInt) {
      var clearW = Math.max(100, cabW - 2 * WZ_THICK);
      var shD = Math.max(150, g.cabD - 25);
      var effExt = (cabType === "open") ? 0 : drExt;
      var effInt = (cabType === "open") ? 0 : drInt;
      pushPart(bodyParts, "Боковина пенала " + sideTag, "Бок." + sideTag, g.mainCabH, g.cabD, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Крышка пенала " + sideTag, "Кр." + sideTag, clearW, g.cabD, 1, "body", "вдоль ширины");
      if (g.hasBottom) pushPart(bodyParts, "Дно пенала " + sideTag, "Дно." + sideTag, clearW, g.cabD, 1, "body", "вдоль ширины");
      if (g.hasPlinth && g.plinthH > 0) {
        pushPart(bodyParts, "Цоколь пенала " + sideTag, "Цок." + sideTag, cabW, g.plinthH, 1, "plinth", "вдоль ширины");
        pushPart(bodyParts, "Опора цоколя " + sideTag, "Оп." + sideTag, Math.max(100, g.cabD - 50), g.plinthH, 2, "plinth", "вдоль глубины");
      }

      var shCount = cabType === "rod" ? 2 : (cabType === "open" ? 5 : ((effExt + effInt) > 0 ? 3 : 5));
      pushPart(bodyParts, (cabType === "open" ? "Полка стеллажа " : "Полка пенала ") + sideTag, "Пол." + sideTag, clearW, shD, shCount, "shelf", "вдоль ширины");
      if (effExt > 0 || effInt > 0) {
        pushPart(bodyParts, "Разделитель над ящиками " + sideTag, "Разд." + sideTag, clearW, shD, 1, "divider", "вдоль ширины");
        addDrawerParts(sideTag, clearW, g.cabD, effExt, effInt, cabW);
      }

      var doors = cabW > 600 ? 2 : 1;
      var doorW = Math.max(120, Math.round(cabW / doors) - 4);
      if (cabType !== "open") {
        var extZoneH = effExt > 0 ? (effExt * 185 + 20) : 0;
        var mainDoorH = Math.max(300, g.mainCabH - extZoneH - 4);
        pushPart(facParts, "Фасад пенала " + sideTag, "Фас." + sideTag, mainDoorH, doorW, doors, "facade", "вдоль высоты");
      }

      if (g.hasAnt) {
        pushPart(bodyParts, "Дно антресоли " + sideTag, "Д.ан." + sideTag, cabW, g.cabD, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Крышка антресоли " + sideTag, "К.ан." + sideTag, cabW, g.cabD, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Боковина антресоли " + sideTag, "Б.ан." + sideTag, g.innerAntH, g.cabD, 2, "ant", "вдоль высоты");
        pushPart(facParts, "Фасад антресоли " + sideTag, "Ф.ан." + sideTag, Math.max(120, g.antH - 4), doorW, doors, "facade", "вдоль высоты");
      }
    }

    if (g.leftInlineActive) addTallCab("Л", z.leftCabWidth, z.leftCabType, z.leftCabDrawersExt, z.leftCabDrawersInt);
    if (g.rightInlineActive) addTallCab("П", z.rightCabWidth, z.rightCabType, z.rightCabDrawersExt, z.rightCabDrawersInt);

    // Боковой шкаф Г-образно (как в примере)
    if (z.sideCabEnabled) {
      var sD = z.sideCabDepth;
      var sShD = Math.max(200, sD - 25);
      var sMainL = g.sideMainLen;
      var sSecCnt = Math.max(1, Math.min(3, Math.ceil(z.sideCabDoors / 2)));
      var sSecClearW = Math.max(200, Math.round((sMainL - (sSecCnt + 1) * WZ_THICK) / sSecCnt));

      pushPart(bodyParts, "Боковина бок. шкафа", "Бок.БШ", g.mainCabH, sD, 2, "body", "вдоль высоты");
      if (sSecCnt > 1) pushPart(bodyParts, "Перегородка бок. шкафа", "Пер.БШ", g.cabClearH, sD, sSecCnt - 1, "divider", "вдоль высоты");
      pushPart(bodyParts, "Крышка бок. шкафа", "Кр.БШ", Math.max(200, sMainL - 2 * WZ_THICK), sD, 1, "body", "вдоль ширины");
      if (g.hasBottom) pushPart(bodyParts, "Дно бок. шкафа", "Дно.БШ", Math.max(200, sMainL - 2 * WZ_THICK), sD, 1, "body", "вдоль ширины");
      if (g.hasPlinth && g.plinthH > 0) {
        pushPart(bodyParts, "Цоколь бок. шкафа", "Цок.БШ", z.sideCabLength, g.plinthH, 1, "plinth", "вдоль ширины");
        pushPart(bodyParts, "Опора цоколя бок. шкафа", "Оп.БШ", Math.max(120, sD - 50), g.plinthH, Math.max(2, sSecCnt + 1), "plinth", "вдоль глубины");
      }
      if (z.sideCabShelves > 0) {
        pushPart(bodyParts, "Полка бок. шкафа", "Пол.БШ", sSecClearW, sShD, z.sideCabShelves, "shelf", "вдоль ширины");
      }
      if (z.sideCabDrawersExt > 0 || z.sideCabDrawersInt > 0) {
        addDrawerParts("БШ", sSecClearW, sD, z.sideCabDrawersExt, z.sideCabDrawersInt, Math.round(sMainL / sSecCnt));
      }
      var sDoorW = Math.max(200, Math.round(sMainL / z.sideCabDoors) - 4);
      var extDoorsCount = z.sideCabDrawersExt > 0 ? Math.min(z.sideCabDoors, Math.max(1, Math.round(z.sideCabDoors / sSecCnt))) : 0;
      var fullDoorsCount = z.sideCabDoors - extDoorsCount;
      if (fullDoorsCount > 0) {
        pushPart(facParts, "Фасад бок. шкафа (полн.)", "Фас.БШ", Math.max(300, g.mainCabH - 4), sDoorW, fullDoorsCount, "facade", "вдоль высоты");
      }
      if (extDoorsCount > 0) {
        var shortH = Math.max(300, g.mainCabH - (z.sideCabDrawersExt * 185 + 20) - 4);
        pushPart(facParts, "Фасад бок. шкафа (над ящ.)", "Ф.БШ.к", shortH, sDoorW, extDoorsCount, "facade", "вдоль высоты");
      }
      if (g.fT > 0) pushPart(bodyParts, "Верхн. планка бок. шкафа", "Доб.БШ", z.sideCabLength, g.fT, 1, "filler", "вдоль ширины");

      // Угловая / примыкающая секция у стола (полки над столом + антресоль + дверца снизу)
      if (z.sideCabCornerType !== "none" && g.sideCornerW > 0) {
        var cW = g.sideCornerW;
        var cClearW = Math.max(150, cW - WZ_THICK);
        pushPart(bodyParts, "Боковина угл. секции БШ", "Б.угл.БШ", g.mainCabH, sD, 1, "body", "вдоль высоты");
        pushPart(bodyParts, "Крышка угл. секции БШ", "К.угл.БШ", cClearW, sD, 1, "body", "вдоль ширины");
        if (g.hasBottom) pushPart(bodyParts, "Дно угл. секции БШ", "Д.угл.БШ", cClearW, sD, 1, "body", "вдоль ширины");
        if (z.sideCabCornerType === "open_shelves") {
          pushPart(bodyParts, "Дно верхн. отсека угл. секции", "Д.в.угл", cClearW, sD, 1, "ant", "вдоль ширины");
          pushPart(bodyParts, "Крышка нижн. отсека угл. секции", "К.н.угл", cClearW, sD, 1, "body", "вдоль ширины");
          pushPart(bodyParts, "Полка стеллажа над столом (БШ)", "Пол.угл", cClearW, Math.max(180, sD - 30), z.sideCabCornerShelves, "shelf", "вдоль ширины");
          pushPart(facParts, "Фасад верхн. отсека угл. БШ", "Ф.в.угл", Math.max(150, g.sideCornerUpperH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
          pushPart(facParts, "Фасад нижн. отсека под столом", "Ф.н.угл", Math.max(200, g.deskBotZ - g.baseH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
        } else {
          pushPart(bodyParts, "Полка угл. секции БШ", "Пол.угл", cClearW, sShD, 4, "shelf", "вдоль ширины");
          pushPart(facParts, "Фасад угл. секции БШ", "Ф.угл", Math.max(300, g.mainCabH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
        }
      }
    }

    // Опора стола из ЛДСП (только если выбран тип ldsp_panel и край свободен от шкафа/тумбы)
    var hasLeftSup = g.lOcc > 0 || g.pedList.some(function(p) { return p.side === "left"; });
    var hasRightSup = g.rOcc > 0 || g.pedList.some(function(p) { return p.side === "right"; });
    if (z.deskSupportType === "ldsp_panel") {
      if (!hasLeftSup) pushPart(bodyParts, "Боковая опора стола (левая)", "Оп.ст.Л", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
      if (!hasRightSup) pushPart(bodyParts, "Боковая опора стола (правая)", "Оп.ст.П", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
    }
    if (g.deskW >= 800 && z.deskDrawers === 0) {
      pushPart(bodyParts, "Царга жёсткости под столом", "Царга", Math.min(g.deskW, 2000), 180, 1, "body", "вдоль ширины");
    }

    // Ящики в столешнице (подстольный короб)
    if (z.deskDrawers > 0 && g.deskDrSpans.length > 0) {
      var boxD = Math.max(300, Math.min(520, g.deskD - 40));
      var drH = z.deskDrawerH;
      var innerDrH = Math.max(60, drH - 34);
      g.deskDrSpans.forEach(function(sp, spi) {
        var tag = g.deskDrSpans.length > 1 ? ("С" + (spi + 1)) : "Ст";
        pushPart(bodyParts, "Дно короба ящиков стола " + tag, "Д.я.ст", sp.w, boxD, 1, "body", "вдоль ширины");
        pushPart(bodyParts, "Стойка/перег. ящиков стола " + tag, "П.я.ст", boxD, drH, sp.count + 1, "divider", "вдоль глубины");
        var cellW = Math.max(120, Math.round(sp.w / sp.count));
        var cellClearW = Math.max(100, cellW - WZ_THICK);
        var dBoxD = Math.max(250, boxD - 40);
        pushPart(bodyParts, "Боковина ящика в столешн. " + tag, "Б.я.ст", dBoxD, innerDrH, sp.count * 2, "drawer", "вдоль глубины");
        pushPart(bodyParts, "Перед./задн. ст. ящ. в столешн. " + tag, "С.я.ст", Math.max(80, cellClearW - 26 - 32), innerDrH, sp.count * 2, "drawer", "вдоль ширины");
        pushPart(facParts, "Фасад ящика в столешнице " + tag, "Ф.я.ст", drH + 12, Math.max(100, cellW - 4), sp.count, "facade", "вдоль ширины");
      });
    }

    // Тумбы под столом
    g.pedList.forEach(function(ped) {
      var tag = ped.side === "left" ? "ТЛ" : (ped.side === "right" ? "ТП" : "ТЦ");
      var pClearW = Math.max(100, ped.w - 2 * WZ_THICK);
      var pSideH = Math.max(200, g.pedH);
      pushPart(bodyParts, "Боковина тумбы " + tag, "Бок." + tag, pSideH, g.pedD, 2, "body", "вдоль высоты");
      pushPart(bodyParts, "Дно тумбы " + tag, "Дно." + tag, pClearW, g.pedD, 1, "body", "вдоль ширины");
      pushPart(bodyParts, "Планка верхн. тумбы " + tag, "Пл." + tag, pClearW, 100, 2, "body", "вдоль ширины");
      if (g.hasPlinth && g.plinthH > 0) pushPart(bodyParts, "Цоколь тумбы " + tag, "Цок." + tag, ped.w, g.plinthH, 1, "plinth", "вдоль ширины");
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
          if (g.upCabsH >= 550) pushPart(bodyParts, "Полка верхн. шкафа " + ut, "Пол." + ut, uClearW, Math.max(140, z.upperDepth - 25), 1, "shelf", "вдоль ширины");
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

    // Столешница ЛДСП 16 мм или 32 мм (один слой 16 мм)
    var cMatKey = WZ_COUNTER32_MAP[z.counterType] || WZ_COUNTER16_MAP[z.counterType];
    var isC16 = !!WZ_COUNTER16_MAP[z.counterType];
    var counter16InBody = isC16 && cMatKey === z.bodyMat && z.counterSyncBody && z.colorCounter === z.colorBody;
    if (cMatKey && g.deskW > 0) {
      var cFmt = getSheetFormat(cMatKey, state.prices.wardrobe);
      var maxLen = Math.max(800, cFmt.L - 2 * Math.max(0, Number(z.cutTrim) || 10));
      var mainSegs = g.deskW > maxLen ? [Math.ceil(g.deskW / 2), Math.floor(g.deskW / 2)] : [g.deskW];
      var targetArr = counter16InBody ? bodyParts : counterLayerParts;
      mainSegs.forEach(function(segL, si) {
        var lbl = mainSegs.length > 1 ? ("Столешница 16 мм (часть " + (si + 1) + "/2)") : "Столешница 16 мм (основная)";
        pushPart(targetArr, lbl, mainSegs.length > 1 ? ("Ст." + (si + 1)) : "Столешн.", segL, g.deskD, 1, "counter32", "вдоль длины");
      });
      if (g.isWin && g.winSillDepth > 0 && g.sillInDeskW > 0) {
        var sillSegs = g.sillInDeskW > maxLen ? [Math.ceil(g.sillInDeskW / 2), Math.floor(g.sillInDeskW / 2)] : [g.sillInDeskW];
        sillSegs.forEach(function(sl, si) {
          pushPart(targetArr, "Вставка в подоконник 16 мм" + (sillSegs.length > 1 ? (" (ч." + (si + 1) + ")") : ""), "Подок.", sl, g.winSillDepth, 1, "counter32", "вдоль длины");
        });
      }
    }

    function sumArea(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    return {
      bodyParts: bodyParts,
      facParts: facParts,
      counterLayerParts: counterLayerParts,
      counter16InBody: counter16InBody,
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
    var combineBodyFac = facIsLdsp && z.sameColor && z.bodyMat === z.facadeMat && z.colorBody === z.colorFacade;

    var cutGroups = [];
    if (combineBodyFac) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), z.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bodyPack = packSheets2D(pList.bodyParts, z.bodyMat, bodyFmt, kerf, trim, grainMode);
      bodyPack.groupTitle = "Корпус ЛДСП (" + getWzDecor(z.colorBody).name + ")";
      bodyPack.groupKey = "body";
      cutGroups.push(bodyPack);
      if (facIsLdsp && pList.facParts.length > 0) {
        var facPack = packSheets2D(pList.facParts, z.facadeMat, facFmt, kerf, trim, grainMode);
        facPack.groupTitle = "Фасад ЛДСП (" + getWzDecor(z.colorFacade).name + ")";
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
    var c16Note = pList.counter16InBody ? ", вкл. столешн. 16 мм" : "";
    if (combineBodyFac) {
      var combArea = (pList.bodyArea + pList.facArea) * wasteMult;
      var sc = sheetsWhole(cutGroups[0], pList.bodyArea + pList.facArea, bodyFmt);
      add("ЛДСП корпус + фасад (" + bodyFmt.label + c16Note + ")", sc.used + " л. (" + combArea.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sc.mapSheets + " л.") + ")", sc.used * wp[z.bodyMat]);
    } else {
      var bAreaW = pList.bodyArea * wasteMult;
      var sb = sheetsWhole(cutGroups[0], pList.bodyArea, bodyFmt);
      add("ЛДСП корпус (" + bodyFmt.label + c16Note + ")", sb.used + " л. (" + bAreaW.toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sb.mapSheets + " л.") + ")", sb.used * wp[z.bodyMat]);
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

    // 2. Столешница: ЛДСП 16 мм (целые листы, 1+ л.) ИЛИ ЛДСП 32 мм (склейка 2×16 мм, 2+ целых листа) ИЛИ Скиф/Компакт/Камень
    var isCounter16 = !!WZ_COUNTER16_MAP[z.counterType];
    var isCounter32 = !!WZ_COUNTER32_MAP[z.counterType];
    var counterSheets16 = 0;
    var counterSheets32 = 0;

    if (isCounter16) {
      var cMat16 = WZ_COUNTER16_MAP[z.counterType];
      var cFmt16 = getSheetFormat(cMat16, wp);
      if (pList.counter16InBody) {
        add("↳ Столешница ЛДСП 16 мм (" + cFmt16.label + " · " + getWzDecor(z.colorCounter).name + "): в общем раскрое корпуса", g.deskW + "×" + g.effTopDepth + " мм", 0);
      } else if (pList.counterLayerParts.length > 0) {
        var cPack16 = packSheets2D(pList.counterLayerParts, cMat16, cFmt16, kerf, trim, grainMode);
        cPack16.groupTitle = "Столешница ЛДСП 16 мм (" + getWzDecor(z.colorCounter).name + ")";
        cPack16.groupKey = "counter16";
        cutGroups.push(cPack16);
        var s16 = sheetsWhole(cPack16, pList.counterLayerArea, cFmt16);
        counterSheets16 = s16.used;
        add(
          "Столешница ЛДСП 16 мм (" + cFmt16.label + ", " + getWzDecor(z.colorCounter).name + ")",
          s16.used + " л. (" + (pList.counterLayerArea * wasteMult).toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + s16.mapSheets + " л.") + ")",
          s16.used * wp[cMat16]
        );
      }
    } else if (isCounter32) {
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
      counterSheets32 = usedPerLayer * 2;
      add(
        "Столешница ЛДСП 32 мм (" + cFmt.label + ", склейка 2×16 мм)",
        counterSheets32 + " л. (2×" + usedPerLayer + " л., " + (pList.counterLayerArea * 2).toFixed(2) + " м²)",
        counterSheets32 * wp[cMatKey]
      );
      add("↳ Склейка 2 листов 16 мм → толщина 32 мм · " + getWzDecor(z.colorCounter).name, g.deskW + "×" + g.effTopDepth + " мм", 0);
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

    // 3. Опоры стола (мебельные опоры / опоры из металла под заказ) + ножки шкафов
    if (z.deskSupportType === "furn_legs") {
      add("Мебельные опоры стола (" + getWzMetal(z.colorMetal).name + ")", z.deskSupportQty + " шт × " + fmt(z.furnLegPrice).replace(" ₽", "") + " ₽", z.deskSupportQty * z.furnLegPrice);
    } else if (z.deskSupportType === "metal_custom") {
      add("Опоры из металла под заказ (" + getWzMetal(z.colorMetal).name + ")", z.deskSupportQty + " шт × " + fmt(z.metalLegPrice).replace(" ₽", "") + " ₽", z.deskSupportQty * z.metalLegPrice);
    }
    if (g.isLegsBase) {
      var baseUnits = (g.leftInlineActive ? 1 : 0) + (g.rightInlineActive ? 1 : 0) + g.pedList.length + (z.sideCabEnabled ? Math.max(2, Math.ceil(z.sideCabLength / 900)) : 0);
      var cabLegsQty = Math.max(4, baseUnits * 4);
      add("Мебельные опоры шкафов/тумб (h=" + g.baseH + " мм)", cabLegsQty + " шт × 250 ₽", cabLegsQty * 250);
    }

    // 4. Петли и Push-to-Open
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
    if (g.leftInlineActive) countCabHinges(z.leftCabWidth, z.leftCabType);
    if (g.rightInlineActive) countCabHinges(z.rightCabWidth, z.rightCabType);
    if (z.sideCabEnabled) {
      var perSideD = g.mainCabH >= 2200 ? 5 : (g.mainCabH >= 1500 ? 4 : 3);
      totalHinges += z.sideCabDoors * perSideD;
      ptoDoors += z.sideCabDoors;
      if (z.sideCabCornerType === "open_shelves") { totalHinges += 4; ptoDoors += 2; }
      else if (z.sideCabCornerType === "closed") { totalHinges += perSideD; ptoDoors += 1; }
    }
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

    // 5. Ящики: пеналы (наружн. + внутр.) + боковой шкаф (наружн. + внутр.) + тумбы + в столешнице
    var drExtTotal = 0, drIntTotal = 0;
    if (g.leftInlineActive && z.leftCabType !== "open") { drExtTotal += z.leftCabDrawersExt; drIntTotal += z.leftCabDrawersInt; }
    if (g.rightInlineActive && z.rightCabType !== "open") { drExtTotal += z.rightCabDrawersExt; drIntTotal += z.rightCabDrawersInt; }
    if (z.sideCabEnabled) { drExtTotal += z.sideCabDrawersExt; drIntTotal += z.sideCabDrawersInt; }
    var drPedTotal = g.pedList.length * z.pedestalDrawers;
    var drDeskTotal = g.deskDrSpans.reduce(function(s, sp) { return s + sp.count; }, 0);
    var totalDrawers = drExtTotal + drIntTotal + drPedTotal + drDeskTotal;
    if (totalDrawers > 0) {
      var dRate = z.drawerBrand === "blum" ? (Number(kex.drawerBlum) || 9000) : (z.drawerBrand === "ball" ? (Number(wp.drawerBall) || 500) : (Number(wp.drawerFirmax) || 2500));
      var dName = z.drawerBrand === "blum" ? "Blum" : (z.drawerBrand === "ball" ? "шариковые" : "Firmax скрыт. монтажа");
      var dParts = [];
      if (drDeskTotal > 0) dParts.push("в столешн.: " + drDeskTotal);
      if (drPedTotal > 0) dParts.push("тумбы: " + drPedTotal);
      if (drExtTotal > 0) dParts.push("пеналы нар.: " + drExtTotal);
      if (drIntTotal > 0) dParts.push("пеналы внутр.: " + drIntTotal);
      add("Ящики " + dName + " (" + dParts.join(", ") + ")", totalDrawers + " шт", totalDrawers * dRate);
    }

    // 6. Опции окна / стены / ХДФ
    var extraWorksArr = (state.prices && state.prices.extraWorks) || [];
    function ewPrice(id, defP) {
      var f = extraWorksArr.find(function(x) { return x.id === id; });
      return f ? (Number(f.price) || defP) : defP;
    }
    if (g.isWin && z.sillFoamWork) add("Столешница в подоконник + пена (прайс)", "1 шт", ewPrice("ew_sill_top", 3000));
    if (g.isWin && z.hasVentGrille) add("Вырез ЛДСП под вентрешётку (прайс)", "1 шт", ewPrice("ew_cut_ldsp", 1500));
    if (!g.isWin && g.upMode !== "none" && z.upperLed && g.deskW > 0) {
      var blM = g.deskW / 1000;
      add("Подсветка рабочей зоны (LED)", blM.toFixed(2) + " м", Math.round(blM * (Number(kex.backlightPerM) || 4000)));
    }
    if (z.cableGrommets > 0) add("Заглушки / кабель-каналы в столешнице", z.cableGrommets + " шт", z.cableGrommets * 250);
    if (z.hdf) {
      var hdfArea = 0;
      if (g.leftInlineActive) hdfArea += (z.leftCabWidth * g.cabTotalH) / 1e6;
      if (g.rightInlineActive) hdfArea += (z.rightCabWidth * g.cabTotalH) / 1e6;
      if (z.sideCabEnabled) hdfArea += (z.sideCabLength * g.cabTotalH) / 1e6;
      g.pedList.forEach(function(ped) { hdfArea += (ped.w * g.pedH) / 1e6; });
      if (!g.isWin && (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf")) {
        hdfArea += (g.deskW * g.upCabsH) / 1e6;
      }
      if (hdfArea > 0) add("Задняя стенка ХДФ", hdfArea.toFixed(2) + " м²", Math.round(hdfArea * wp.hdfPerM2));
    }

    // Справочные строки (цвета, планировка, боковой шкаф, раскрой)
    add("↳ Цвета: корпус «" + getWzDecor(z.colorBody).name + "» · фасады «" + getWzDecor(z.colorFacade).name + "» · столешн. «" + getWzDecor(z.colorCounter).name + "» · металл «" + getWzMetal(z.colorMetal).name + "»", "декоры", 0);
    add("↳ Планировка: " + WZ_TYPE_LABELS[z.zoneType] + (z.sideCabEnabled ? (" + Г-обр. бок. шкаф " + z.sideCabLength + "×" + z.sideCabDepth + " мм") : "") + " · " + getWzPlinthLabel(z), g.W + "×" + g.effH + " мм", 0);
    add("↳ Стол: " + g.deskW + "×" + g.effTopDepth + " мм (h=" + g.deskTopZ + " мм, толщ. " + g.topThick + " мм, опора: " + WZ_SUPPORT_LABELS[z.deskSupportType] + ")", "под ноги " + g.kneeSpaceW + " мм", 0);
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
      isCounter16: isCounter16,
      isCounter32: isCounter32,
      counterSheets16: counterSheets16,
      counterSheets32: counterSheets32,
      counter16InBody: pList.counter16InBody,
      totalDrawers: totalDrawers,
      drDeskTotal: drDeskTotal,
      drExtTotal: drExtTotal,
      drIntTotal: drIntTotal,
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

  function buildWzWoodDefs(uidPref, decBody, decFac, decCnt) {
    function pat(id, dec) {
      if (!dec || !dec.wood) return "";
      var lineC = dec.dark ? "#2c1a0e" : "#8c6239";
      return '<pattern id="' + uidPref + id + '" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="' + dec.fill + '"/><path d="M0 2.5 Q10 1.4 20 2.5 M0 6.5 Q10 7.6 20 6.5 M0 9.5 L20 9.5" stroke="' + lineC + '" stroke-width="0.6" stroke-opacity="0.32" fill="none"/></pattern>';
    }
    var p = pat("Body", decBody) + pat("Fac", decFac) + pat("Cnt", decCnt);
    return p ? ('<defs>' + p + '</defs>') : "";
  }

  function renderWorkzoneSvg(z, res) {
    var fBox = document.getElementById("zSvgFacade");
    var pBox = document.getElementById("zSvgPlan");
    var sBox = document.getElementById("zSvgSection");
    var sideBox = document.getElementById("zSvgSide");
    if (!fBox || !pBox || !sBox) return;
    var g = res.geo;

    var decBody = getWzDecor(z.colorBody);
    var decFac = getWzDecor(z.colorFacade);
    var decCnt = getWzDecor(z.colorCounter);
    var decMet = getWzMetal(z.colorMetal);

    var fillBody = function(pref) { return decBody.wood ? ("url(#" + pref + "Body)") : decBody.fill; };
    var fillFac  = function(pref) { return decFac.wood  ? ("url(#" + pref + "Fac)")  : decFac.fill; };
    var fillCnt  = function(pref) { return decCnt.wood  ? ("url(#" + pref + "Cnt)")  : decCnt.fill; };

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

    // ---------- 1. ФАСАД ОСНОВНОЙ СТЕНЫ ----------
    var sw = 540, x0 = 26, y0 = 36, rPad = 72;
    var availW = sw - x0 - rPad, availH = 260;
    var sc = Math.min(availW / Math.max(1000, g.W), availH / Math.max(1800, g.effH));
    var wPx = g.W * sc, hPx = g.effH * sc;
    var fx = x0 + (availW - wPx) / 2;
    var fY = y0 + hPx;
    var sh = fY + 36;
    var zY = function(zt) { return fY - zt * sc; };
    var xM = function(xm) { return fx + xm * sc; };

    var f = ['<svg viewBox="0 0 ' + sw + ' ' + sh.toFixed(0) + '" width="' + sw + '" height="' + sh.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzf", decBody, decFac, decCnt)];
    f.push('<text x="' + x0 + '" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Фасад: ' + g.W + '×' + g.effH + ' мм (' + WZ_TYPE_LABELS[z.zoneType] + (z.sideCabEnabled ? ' · Г-обр.' : '') + ')</text>');
    drawHDim(f, fx, fx + wPx, y0 - 6, g.W + " мм", "#0f172a");
    f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + wPx.toFixed(1) + '" height="' + hPx.toFixed(1) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="1"/>');

    if (g.isWin) {
      var wx = xM(g.winX0), ww = g.winW * sc, wy = zY(g.winTopZ), wh = (g.winTopZ - g.winSillH) * sc;
      f.push('<rect x="' + wx.toFixed(1) + '" y="' + wy.toFixed(1) + '" width="' + ww.toFixed(1) + '" height="' + wh.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.3"/>');
      var sashes = g.winW >= 1800 ? 3 : (g.winW >= 1000 ? 2 : 1);
      for (var si = 1; si < sashes; si++) {
        var sx = wx + (ww * si) / sashes;
        f.push('<line x1="' + sx.toFixed(1) + '" y1="' + wy.toFixed(1) + '" x2="' + sx.toFixed(1) + '" y2="' + (wy + wh).toFixed(1) + '" stroke="#0284c7" stroke-width="1.1"/>');
      }
      f.push('<text x="' + (wx + ww / 2).toFixed(1) + '" y="' + (wy + wh / 2 + 3).toFixed(1) + '" font-size="7.8" font-weight="700" text-anchor="middle" fill="#0369a1">ОКНО ' + g.winW + '×' + z.winHeight + '</text>');
      if (z.hasRadiator) {
        var radW = Math.min(ww * 0.72, g.winW * 0.72 * sc);
        var radX = wx + (ww - radW) / 2;
        var radY = zY(Math.min(g.deskBotZ - 40, 620));
        var radH = Math.max(14, zY(120) - radY);
        f.push('<rect x="' + radX.toFixed(1) + '" y="' + radY.toFixed(1) + '" width="' + radW.toFixed(1) + '" height="' + radH.toFixed(1) + '" rx="2" fill="#fee2e2" stroke="#dc2626" stroke-width="0.9" stroke-dasharray="3,2"/>');
        if (radH > 16) f.push('<text x="' + (radX + radW / 2).toFixed(1) + '" y="' + (radY + radH / 2 + 2.5).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#991b1b">радиатор</text>');
      }
    }

    // Доборы
    if (g.fL > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fL * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
    if (g.fR > 0) f.push('<rect x="' + (xM(g.W - g.fR)).toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fR * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
    if (g.fT > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + wPx.toFixed(1) + '" height="' + Math.max(2.5, g.fT * sc).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');

    // Профиль бокового шкафа (если включён Г-образно)
    function drawSideCabProfile(xStart, depthMm) {
      var cx = xM(xStart), cw = depthMm * sc;
      var topY = zY(g.usableH), botY = zY(g.baseH);
      if (g.hasPlinth) f.push('<rect x="' + cx.toFixed(1) + '" y="' + botY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (fY - botY).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (cx + 4).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (cx + cw - 7.5).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      // Торцевой корпус (в цвет корпуса)
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (botY - topY).toFixed(1) + '" fill="' + fillBody("wzf") + '" stroke="' + decBody.stroke + '" stroke-width="1.2"/>');
      // Если угловая секция с открытыми полками — показываем полки над столом + верхний фасад + нижний фасад
      if (z.sideCabCornerType === "open_shelves") {
        var yUpB = zY(g.usableH - g.sideCornerUpperH);
        var yDeskT = zY(g.deskTopZ);
        var yDeskB = zY(g.deskBotZ);
        f.push('<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + (topY + 1).toFixed(1) + '" width="' + Math.max(4, cw - 3).toFixed(1) + '" height="' + Math.max(6, yUpB - topY - 2).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
        // Открытая ниша с полками
        f.push('<rect x="' + (cx + 2).toFixed(1) + '" y="' + yUpB.toFixed(1) + '" width="' + Math.max(4, cw - 4).toFixed(1) + '" height="' + Math.max(8, yDeskT - yUpB).toFixed(1) + '" fill="#ffffff" fill-opacity="0.35" stroke="' + decBody.stroke + '" stroke-width="0.8"/>');
        for (var ks = 1; ks <= z.sideCabCornerShelves; ks++) {
          var sy = yUpB + ((yDeskT - yUpB) * ks) / (z.sideCabCornerShelves + 1);
          f.push('<line x1="' + (cx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (cx + cw - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1.3"/>');
        }
        // Нижняя закрытая дверца под столом
        f.push('<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + yDeskB.toFixed(1) + '" width="' + Math.max(4, cw - 3).toFixed(1) + '" height="' + Math.max(6, botY - yDeskB - 1).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
      }
      f.push('<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">БШ ' + depthMm + '</text>');
    }
    if (g.sideLeftActive) drawSideCabProfile(g.fL, z.sideCabDepth);
    if (g.sideRightActive) drawSideCabProfile(g.W - g.fR - z.sideCabDepth, z.sideCabDepth);

    // Прямые боковые пеналы
    function drawCab(xStart, cabW, cabType, drExt, drInt) {
      var cx = xM(xStart), cw = cabW * sc;
      var topY = zY(g.usableH), antBotY = zY(g.baseH + g.mainCabH), botY = zY(g.baseH);
      if (g.hasPlinth) f.push('<rect x="' + (cx + 1).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="' + Math.max(4, cw - 2).toFixed(1) + '" height="' + (fY - botY).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (cx + 4).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (cx + cw - 7.5).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      var isOp = (cabType === "open");
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + antBotY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (botY - antBotY).toFixed(1) + '" fill="' + (isOp ? fillBody("wzf") : fillFac("wzf")) + '" stroke="' + (isOp ? decBody.stroke : decFac.stroke) + '" stroke-width="1.2"/>');
      if (isOp) {
        for (var k = 1; k <= 4; k++) {
          var sy = antBotY + ((botY - antBotY) * k) / 5;
          f.push('<line x1="' + (cx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (cx + cw - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1"/>');
        }
      } else {
        var extZone = drExt > 0 ? (drExt * 185 + 20) * sc : 0;
        var doorBot = botY - extZone;
        if (cabW > 600) f.push('<line x1="' + (cx + cw / 2).toFixed(1) + '" y1="' + antBotY.toFixed(1) + '" x2="' + (cx + cw / 2).toFixed(1) + '" y2="' + doorBot.toFixed(1) + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
        if (z.opening === "handles" && cw >= 16) {
          var hx = cabW > 600 ? (cx + cw / 2 - 4) : (cx + cw - 5);
          f.push('<line x1="' + hx.toFixed(1) + '" y1="' + (doorBot - 36).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (doorBot - 10).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.8" stroke-linecap="round"/>');
        }
        if (drExt > 0) {
          for (var d = 0; d < drExt; d++) {
            var dy = doorBot + (extZone * d) / drExt;
            var dh = Math.max(4, extZone / drExt - 1.5);
            f.push('<rect x="' + (cx + 1.2).toFixed(1) + '" y="' + (dy + 0.8).toFixed(1) + '" width="' + Math.max(4, cw - 2.4).toFixed(1) + '" height="' + dh.toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
            if (z.opening === "handles") f.push('<line x1="' + (cx + cw * 0.35).toFixed(1) + '" y1="' + (dy + dh * 0.5).toFixed(1) + '" x2="' + (cx + cw * 0.65).toFixed(1) + '" y2="' + (dy + dh * 0.5).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
          }
        }
        // Внутренние ящики за фасадом (пунктир)
        if (drInt > 0) {
          var intZone = Math.min(doorBot - antBotY - 12, drInt * 170 * sc);
          var intTop = doorBot - intZone - 3;
          for (var di = 0; di < drInt; di++) {
            var iy = intTop + (intZone * di) / drInt;
            f.push('<rect x="' + (cx + 4).toFixed(1) + '" y="' + (iy + 1).toFixed(1) + '" width="' + Math.max(4, cw - 8).toFixed(1) + '" height="' + Math.max(3.5, intZone / drInt - 2).toFixed(1) + '" fill="none" stroke="' + decBody.stroke + '" stroke-width="0.8" stroke-dasharray="2.5,2"/>');
          }
          if (cw >= 24) f.push('<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (intTop - 2.5).toFixed(1) + '" font-size="6" font-weight="700" text-anchor="middle" fill="' + decFac.text + '">вн.×' + drInt + '</text>');
        }
      }
      if (g.hasAnt) f.push('<rect x="' + cx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (antBotY - topY).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
      if (cw >= 24) f.push('<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">' + cabW + '</text>');
    }
    if (g.leftInlineActive) drawCab(g.fL, z.leftCabWidth, z.leftCabType, z.leftCabDrawersExt, z.leftCabDrawersInt);
    if (g.rightInlineActive) drawCab(g.W - g.fR - z.rightCabWidth, z.rightCabWidth, z.rightCabType, z.rightCabDrawersExt, z.rightCabDrawersInt);

    // Верхний ярус над столом (режим wall)
    if (!g.isWin && g.deskW > 0) {
      var ux = xM(g.deskX0), uw = g.deskW * sc;
      if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
        var uyT = zY(g.upTopZ), uyB = zY(g.upBotZ);
        var uSec = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
        for (var u = 0; u < uSec; u++) {
          var sx0 = ux + (uw * u) / uSec;
          f.push('<rect x="' + (sx0 + 0.5).toFixed(1) + '" y="' + uyT.toFixed(1) + '" width="' + Math.max(4, uw / uSec - 1).toFixed(1) + '" height="' + Math.max(6, uyB - uyT).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
        }
        if (z.upperLed) f.push('<line x1="' + (ux + 3).toFixed(1) + '" y1="' + (uyB + 2).toFixed(1) + '" x2="' + (ux + uw - 3).toFixed(1) + '" y2="' + (uyB + 2).toFixed(1) + '" stroke="#f59e0b" stroke-width="2.5"/>');
      }
      if ((g.upMode === "open_shelves" || g.upMode === "cabs_and_shelf") && g.upShelves > 0) {
        var shBaseZ = z.deskHeight + z.upperGap;
        for (var os = 0; os < g.upShelves; os++) {
          var syZ = g.upMode === "open_shelves" ? (shBaseZ + os * 300) : (shBaseZ + 20);
          var syP = zY(Math.min(g.usableH - 80, syZ));
          f.push('<rect x="' + (ux + 2).toFixed(1) + '" y="' + (syP - 2).toFixed(1) + '" width="' + Math.max(10, uw - 4).toFixed(1) + '" height="4" fill="' + fillBody("wzf") + '" stroke="' + decBody.stroke + '" stroke-width="0.7"/>');
        }
      }
    }

    // Столешница + опора стола + ящики в столешнице + тумбы
    var dx0 = xM(g.deskX0), dwPx = g.deskW * sc;
    var dtY = zY(g.deskTopZ), dbY = zY(g.deskBotZ);
    var dtH = Math.max(3.5, dbY - dtY);

    // Опоры стола (металл под заказ / мебельные ножки / боковина ЛДСП)
    var hasLeftEdgeSup = g.lOcc > 0 || g.pedList.some(function(p) { return p.side === "left"; });
    var hasRightEdgeSup = g.rOcc > 0 || g.pedList.some(function(p) { return p.side === "right"; });
    function drawDeskLegAt(lxPx) {
      if (z.deskSupportType === "metal_custom") {
        f.push('<rect x="' + (lxPx - 3.2).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="6.4" height="' + (fY - dbY).toFixed(1) + '" fill="' + decMet.fill + '" stroke="' + decMet.stroke + '" stroke-width="0.7"/>');
      } else if (z.deskSupportType === "furn_legs") {
        f.push('<rect x="' + (lxPx - 1.8).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="3.6" height="' + (fY - dbY).toFixed(1) + '" fill="' + decMet.fill + '" stroke="' + decMet.stroke + '" stroke-width="0.6"/>');
      } else {
        f.push('<rect x="' + (lxPx - 2).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="4" height="' + (fY - dbY).toFixed(1) + '" fill="' + fillBody("wzf") + '" stroke="' + decBody.stroke + '" stroke-width="0.8"/>');
      }
    }
    if (!hasLeftEdgeSup) drawDeskLegAt(dx0 + 5);
    if (!hasRightEdgeSup) drawDeskLegAt(dx0 + dwPx - 5);
    // Если выбраны металлические/мебельные опоры и кол-во >= 2, показываем раму по краям зоны ног (как на примере)
    if (z.deskSupportType === "metal_custom" && z.deskSupportQty >= 2) {
      var kneeL = xM(g.deskX0 + g.leftPedW) + 5;
      var kneeR = xM(g.deskX1 - g.rightPedW) - 5;
      if (hasLeftEdgeSup) drawDeskLegAt(kneeL);
      if (hasRightEdgeSup) drawDeskLegAt(kneeR);
    }

    // Ящики в столешнице
    g.deskDrSpans.forEach(function(sp) {
      var sx = xM(sp.x0), swP = sp.w * sc;
      var dBoxPx = g.deskBoxH * sc;
      var cellPx = swP / sp.count;
      for (var di = 0; di < sp.count; di++) {
        var bx = sx + di * cellPx;
        f.push('<rect x="' + (bx + 0.8).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="' + Math.max(4, cellPx - 1.6).toFixed(1) + '" height="' + Math.max(7, dBoxPx).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.95"/>');
        if (z.opening === "handles") {
          f.push('<line x1="' + (bx + cellPx * 0.36).toFixed(1) + '" y1="' + (dbY + Math.max(7, dBoxPx) * 0.52).toFixed(1) + '" x2="' + (bx + cellPx * 0.64).toFixed(1) + '" y2="' + (dbY + Math.max(7, dBoxPx) * 0.52).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
        }
      }
    });

    // Тумбы под столом
    g.pedList.forEach(function(ped) {
      var px = xM(ped.x0), pw = ped.w * sc;
      var pyT = dbY, pyB = zY(g.baseH);
      if (g.hasPlinth) f.push('<rect x="' + (px + 1).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="' + Math.max(4, pw - 2).toFixed(1) + '" height="' + (fY - pyB).toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.7"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (px + 4).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="3" height="' + (fY - pyB).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (px + pw - 7).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="3" height="' + (fY - pyB).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      for (var d = 0; d < z.pedestalDrawers; d++) {
        var dy = pyT + ((pyB - pyT) * d) / z.pedestalDrawers;
        var dh = Math.max(4, (pyB - pyT) / z.pedestalDrawers - 1.4);
        f.push('<rect x="' + (px + 0.8).toFixed(1) + '" y="' + (dy + 0.7).toFixed(1) + '" width="' + Math.max(4, pw - 1.6).toFixed(1) + '" height="' + dh.toFixed(1) + '" fill="' + fillFac("wzf") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
        if (z.opening === "handles") f.push('<line x1="' + (px + pw * 0.34).toFixed(1) + '" y1="' + (dy + dh * 0.55).toFixed(1) + '" x2="' + (px + pw * 0.66).toFixed(1) + '" y2="' + (dy + dh * 0.55).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
      }
    });

    // Сама столешница поверх опор/тумб
    f.push('<rect x="' + dx0.toFixed(1) + '" y="' + dtY.toFixed(1) + '" width="' + Math.max(10, dwPx).toFixed(1) + '" height="' + dtH.toFixed(1) + '" fill="' + fillCnt("wzf") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
    if (res.isCounter32) {
      f.push('<line x1="' + dx0.toFixed(1) + '" y1="' + (dtY + dtH / 2).toFixed(1) + '" x2="' + (dx0 + dwPx).toFixed(1) + '" y2="' + (dtY + dtH / 2).toFixed(1) + '" stroke="' + decCnt.stroke + '" stroke-width="0.6" stroke-dasharray="3,2"/>');
    }

    f.push('<text x="' + (dx0 + dwPx / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#0f172a">стол ' + g.deskW + ' (' + g.topThick + ' мм)</text>');
    f.push('<text x="' + (fx + wPx / 2).toFixed(1) + '" y="' + (fY + 23).toFixed(1) + '" font-size="6.4" text-anchor="middle" fill="#64748b">Корп: ' + decBody.name + ' · Фас: ' + decFac.name + ' · Стол: ' + decCnt.name + '</text>');
    f.push('<line x1="' + (fx - 10).toFixed(1) + '" y1="' + fY.toFixed(1) + '" x2="' + (fx + wPx + 10).toFixed(1) + '" y2="' + fY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');

    drawVDim(f, fx + wPx + 8, dtY, fY, String(g.deskTopZ), "#b45309", true);
    drawVDim(f, fx + wPx + 36, y0, fY, String(g.effH), "#0f172a", true);
    f.push('</svg>');
    fBox.innerHTML = f.join("");

    // ---------- 2. ПЛАН СВЕРХУ (с поддержкой Г-образного бокового шкафа) ----------
    var pW = 540, pPad = 28, pTop = 32;
    var planMaxY = Math.max(g.effTopDepth, g.cabD, z.sideCabEnabled ? (z.sideCabLength + (g.isWin ? g.winSillDepth : 0)) : 0, 700);
    var pSc = Math.min((pW - pPad * 2) / Math.max(1000, g.W), 220 / planMaxY);
    var pwPx = g.W * pSc, phPx = planMaxY * pSc;
    var px0 = (pW - pwPx) / 2;
    var pH = pTop + phPx + 38;
    var p = ['<svg viewBox="0 0 ' + pW + ' ' + pH.toFixed(0) + '" width="' + pW + '" height="' + pH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzp", decBody, decFac, decCnt)];
    p.push('<text x="20" y="14" font-size="10.8" font-weight="700" fill="#0f172a">План сверху: ' + g.W + ' мм · стол ' + g.deskW + '×' + g.effTopDepth + ' мм' + (z.sideCabEnabled ? (' + бок. шкаф ' + z.sideCabLength + '×' + z.sideCabDepth) : '') + '</text>');

    var wallLineY = pTop + (g.isWin ? g.winSillDepth * pSc : 0);
    p.push('<line x1="' + px0.toFixed(1) + '" y1="' + wallLineY.toFixed(1) + '" x2="' + (px0 + pwPx).toFixed(1) + '" y2="' + wallLineY.toFixed(1) + '" stroke="#0f172a" stroke-width="3"/>');
    if (z.sideCabEnabled) {
      var swX = z.sideCabSide === "left" ? px0 : (px0 + pwPx);
      p.push('<line x1="' + swX.toFixed(1) + '" y1="' + wallLineY.toFixed(1) + '" x2="' + swX.toFixed(1) + '" y2="' + (wallLineY + z.sideCabLength * pSc).toFixed(1) + '" stroke="#0f172a" stroke-width="3"/>');
      var scX = z.sideCabSide === "left" ? (px0 + g.fL * pSc) : (px0 + (g.W - g.fR - z.sideCabDepth) * pSc);
      p.push('<rect x="' + scX.toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.sideCabDepth * pSc).toFixed(1) + '" height="' + (z.sideCabLength * pSc).toFixed(1) + '" fill="' + fillFac("wzp") + '" stroke="' + decFac.stroke + '" stroke-width="1.3"/>');
      if (g.sideCornerW > 0) {
        p.push('<rect x="' + scX.toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.sideCabDepth * pSc).toFixed(1) + '" height="' + (g.sideCornerW * pSc).toFixed(1) + '" fill="' + fillBody("wzp") + '" stroke="' + decBody.stroke + '" stroke-width="1" stroke-dasharray="3,2"/>');
      }
      p.push('<text x="' + (scX + z.sideCabDepth * pSc / 2).toFixed(1) + '" y="' + (wallLineY + z.sideCabLength * pSc * 0.65).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="' + decFac.text + '">БШ ' + z.sideCabLength + '</text>');
    }
    if (g.isWin) {
      var pwx = px0 + g.winX0 * pSc, pww = g.winW * pSc;
      p.push('<rect x="' + pwx.toFixed(1) + '" y="' + pTop + '" width="' + pww.toFixed(1) + '" height="' + Math.max(4, g.winSillDepth * pSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
    }
    if (g.leftInlineActive) p.push('<rect x="' + (px0 + g.fL * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.leftCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="' + fillFac("wzp") + '" stroke="' + decFac.stroke + '" stroke-width="1.2"/>');
    if (g.rightInlineActive) p.push('<rect x="' + (px0 + (g.W - g.fR - z.rightCabWidth) * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.rightCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="' + fillFac("wzp") + '" stroke="' + decFac.stroke + '" stroke-width="1.2"/>');
    p.push('<rect x="' + (px0 + g.deskX0 * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + Math.max(12, g.deskW * pSc).toFixed(1) + '" height="' + (g.deskD * pSc).toFixed(1) + '" fill="' + fillCnt("wzp") + '" stroke="' + decCnt.stroke + '" stroke-width="1.3"/>');
    if (g.isWin && g.winSillDepth > 0 && g.sillInDeskW > 0) {
      var psx = px0 + Math.max(g.deskX0, g.winX0) * pSc, psw = g.sillInDeskW * pSc;
      p.push('<rect x="' + psx.toFixed(1) + '" y="' + pTop + '" width="' + psw.toFixed(1) + '" height="' + (g.winSillDepth * pSc).toFixed(1) + '" fill="' + fillCnt("wzp") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
      if (z.hasVentGrille && psw >= 24) p.push('<rect x="' + (psx + psw * 0.25).toFixed(1) + '" y="' + (pTop + 4).toFixed(1) + '" width="' + Math.max(16, psw * 0.5).toFixed(1) + '" height="5.5" fill="' + decMet.fill + '"/>');
    }
    g.pedList.forEach(function(ped) {
      p.push('<rect x="' + (px0 + ped.x0 * pSc).toFixed(1) + '" y="' + (wallLineY + 2).toFixed(1) + '" width="' + (ped.w * pSc).toFixed(1) + '" height="' + (g.pedD * pSc).toFixed(1) + '" fill="none" stroke="' + decFac.stroke + '" stroke-width="1" stroke-dasharray="3,2"/>');
    });
    g.deskDrSpans.forEach(function(sp) {
      p.push('<rect x="' + (px0 + sp.x0 * pSc + 2).toFixed(1) + '" y="' + (wallLineY + 4).toFixed(1) + '" width="' + Math.max(8, sp.w * pSc - 4).toFixed(1) + '" height="' + (Math.min(500, g.deskD - 50) * pSc).toFixed(1) + '" fill="none" stroke="' + decMet.fill + '" stroke-width="0.9" stroke-dasharray="2,2"/>');
    });
    if (z.cableGrommets > 0 && g.deskW > 200) {
      for (var cg = 0; cg < z.cableGrommets; cg++) {
        var gx = px0 + g.deskX0 * pSc + ((g.deskW * pSc) * (cg + 1)) / (z.cableGrommets + 1);
        p.push('<circle cx="' + gx.toFixed(1) + '" cy="' + (wallLineY + 11).toFixed(1) + '" r="2.8" fill="' + decMet.fill + '"/>');
      }
    }
    drawHDim(p, px0 + g.deskX0 * pSc, px0 + g.deskX1 * pSc, wallLineY + g.deskD * pSc + 16, "стол " + g.deskW + " мм", "#0f172a");
    p.push('</svg>');
    pBox.innerHTML = p.join("");

    // ---------- 3. РАЗРЕЗ СБОКУ ----------
    var sW = 360, sWallX = 96, sY0 = 32, sAvH = 230;
    var sMaxD = Math.max(g.deskD + 150, g.cabD + 150, 750);
    var sSc = Math.min((sW - sWallX - 66) / sMaxD, sAvH / Math.max(1800, g.effH));
    var sFY = sY0 + g.effH * sSc;
    var sH = sFY + 34;
    var szY = function(zt) { return sFY - zt * sSc; };
    var s = ['<svg viewBox="0 0 ' + sW + ' ' + sH.toFixed(0) + '" width="' + sW + '" height="' + sH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzs", decBody, decFac, decCnt)];
    s.push('<text x="16" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Разрез стола: ' + (res.isCounter32 ? '32 мм (2×16)' : (g.topThick + ' мм')) + (z.deskDrawers > 0 ? (' · просвет ' + g.kneeClearH + ' мм') : '') + '</text>');

    s.push('<rect x="' + (sWallX - 8) + '" y="' + sY0 + '" width="8" height="' + (sFY - sY0).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
    s.push('<line x1="' + (sWallX - 14) + '" y1="' + sFY.toFixed(1) + '" x2="' + (sW - 22) + '" y2="' + sFY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    var topStartX = g.isWin ? (sWallX - g.winSillDepth * sSc) : sWallX;
    var topEndX = sWallX + g.deskD * sSc;
    if (g.isWin) {
      var swd = g.winSillDepth * sSc;
      s.push('<rect x="' + (sWallX - Math.max(8, swd)).toFixed(1) + '" y="' + szY(g.winTopZ).toFixed(1) + '" width="' + Math.max(8, swd).toFixed(1) + '" height="' + ((g.winTopZ - g.winSillH) * sSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.1"/>');
      if (z.hasRadiator) s.push('<rect x="' + (sWallX + 4) + '" y="' + szY(620).toFixed(1) + '" width="' + Math.max(12, 100 * sSc).toFixed(1) + '" height="' + (500 * sSc).toFixed(1) + '" fill="#fee2e2" stroke="#dc2626" stroke-width="0.9"/>');
    } else if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
      s.push('<rect x="' + sWallX + '" y="' + szY(g.upTopZ).toFixed(1) + '" width="' + (z.upperDepth * sSc).toFixed(1) + '" height="' + (g.upCabsH * sSc).toFixed(1) + '" fill="' + fillFac("wzs") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
    }
    // Опора стола в разрезе
    var sDbY = szY(g.deskBotZ);
    if (z.deskSupportType === "metal_custom") {
      s.push('<rect x="' + (sWallX + 10).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="' + Math.max(14, g.deskD * sSc - 16).toFixed(1) + '" height="' + (sFY - sDbY).toFixed(1) + '" fill="none" stroke="' + decMet.fill + '" stroke-width="4"/>');
    } else if (z.deskSupportType === "furn_legs") {
      s.push('<rect x="' + (topEndX - 10).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="4" height="' + (sFY - sDbY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      s.push('<rect x="' + (sWallX + 12).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="4" height="' + (sFY - sDbY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
    }
    // Ящик в столешнице в разрезе
    if (z.deskDrawers > 0) {
      var sBoxW = Math.min(500, g.deskD - 40) * sSc;
      s.push('<rect x="' + (topEndX - sBoxW).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="' + sBoxW.toFixed(1) + '" height="' + Math.max(7, g.deskBoxH * sSc).toFixed(1) + '" fill="' + fillFac("wzs") + '" stroke="' + decFac.stroke + '" stroke-width="1"/>');
    }
    var sTopH = Math.max(3.5, g.topThick * sSc);
    s.push('<rect x="' + topStartX.toFixed(1) + '" y="' + szY(g.deskTopZ).toFixed(1) + '" width="' + (topEndX - topStartX).toFixed(1) + '" height="' + sTopH.toFixed(1) + '" fill="' + fillCnt("wzs") + '" stroke="' + decCnt.stroke + '" stroke-width="1"/>');
    if (res.isCounter32) {
      s.push('<line x1="' + topStartX.toFixed(1) + '" y1="' + (szY(g.deskTopZ) + sTopH / 2).toFixed(1) + '" x2="' + topEndX.toFixed(1) + '" y2="' + (szY(g.deskTopZ) + sTopH / 2).toFixed(1) + '" stroke="' + decCnt.stroke + '" stroke-width="0.6" stroke-dasharray="3,2"/>');
    }
    drawHDim(s, sWallX, topEndX, sFY + 16, "стол " + g.deskD, "#0f172a");
    drawVDim(s, topEndX + 10, szY(g.deskTopZ), sFY, String(g.deskTopZ), "#b45309", true);
    s.push('</svg>');
    sBox.innerHTML = s.join("");

    // ---------- 4. РАЗВЁРТКА БОКОВОГО ШКАФА (Г-ОБРАЗНАЯ СТЕНА) ----------
    if (sideBox) {
      if (!z.sideCabEnabled) {
        sideBox.innerHTML = '<div class="notice" style="margin:6px 0;">Боковой шкаф (Г-образно, как в примере) сейчас выключен. Включите галочку «Боковой шкаф (Г-обр.)» в шаге 2 или нажмите кнопку «Как в примере».</div>';
      } else {
        var bW = 540, bX0 = 26, bY0 = 36, bRPad = 72;
        var bSc = Math.min((bW - bX0 - bRPad) / Math.max(1000, z.sideCabLength), 260 / Math.max(1800, g.effH));
        var bwPx = z.sideCabLength * bSc, bhPx = g.effH * bSc;
        var bfx = bX0 + (bW - bX0 - bRPad - bwPx) / 2;
        var bfY = bY0 + bhPx;
        var bH = bfY + 34;
        var bzY = function(zt) { return bfY - zt * bSc; };
        var b = ['<svg viewBox="0 0 ' + bW + ' ' + bH.toFixed(0) + '" width="' + bW + '" height="' + bH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzb", decBody, decFac, decCnt)];
        b.push('<text x="' + bX0 + '" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Боковой шкаф (' + (z.sideCabSide === "left" ? "левая стена" : "правая стена") + '): ' + z.sideCabLength + '×' + g.effH + '×' + z.sideCabDepth + ' мм</text>');
        drawHDim(b, bfx, bfx + bwPx, bY0 - 6, z.sideCabLength + " мм", "#0f172a");

        // Если шкаф слева — при взгляде на левую стену окно/стол СПРАВА; если справа — стол СЛЕВА
        var cornerOnRight = (z.sideCabSide === "left");
        var cWPx = g.sideCornerW * bSc;
        var mWPx = bwPx - cWPx;
        var mainX0 = cornerOnRight ? bfx : (bfx + cWPx);
        var cornX0 = cornerOnRight ? (bfx + mWPx) : bfx;
        var bTopY = bzY(g.usableH), bBotY = bzY(g.baseH);

        if (g.fT > 0) b.push('<rect x="' + bfx.toFixed(1) + '" y="' + bY0 + '" width="' + bwPx.toFixed(1) + '" height="' + Math.max(2.5, g.fT * bSc).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
        if (g.hasPlinth) b.push('<rect x="' + bfx.toFixed(1) + '" y="' + bBotY.toFixed(1) + '" width="' + bwPx.toFixed(1) + '" height="' + (bfY - bBotY).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');

        // Основная часть: створки + наружные/внутренние ящики
        var dW = mWPx / z.sideCabDoors;
        var extZonePx = z.sideCabDrawersExt > 0 ? Math.min((bBotY - bTopY) * 0.55, (z.sideCabDrawersExt * 185 + 20) * bSc) : 0;
        var extDoorIdx = 0;
        for (var sd = 0; sd < z.sideCabDoors; sd++) {
          var sdx = mainX0 + sd * dW;
          var hasExtHere = (z.sideCabDrawersExt > 0 && sd === extDoorIdx);
          var doorBotY = hasExtHere ? (bBotY - extZonePx) : bBotY;
          b.push('<rect x="' + (sdx + 0.7).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + Math.max(5, dW - 1.4).toFixed(1) + '" height="' + Math.max(10, doorBotY - bTopY).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="1.15"/>');
          if (z.opening === "handles" && dW >= 16) {
            var shx = (sd % 2 === 0) ? (sdx + dW - 5.5) : (sdx + 5.5);
            b.push('<line x1="' + shx.toFixed(1) + '" y1="' + (doorBotY - Math.min(72, (doorBotY - bTopY) * 0.36)).toFixed(1) + '" x2="' + shx.toFixed(1) + '" y2="' + (doorBotY - 10).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="2" stroke-linecap="round"/>');
          }
          if (hasExtHere) {
            for (var ed = 0; ed < z.sideCabDrawersExt; ed++) {
              var edy = doorBotY + (extZonePx * ed) / z.sideCabDrawersExt;
              var edh = Math.max(4, extZonePx / z.sideCabDrawersExt - 1.4);
              b.push('<rect x="' + (sdx + 0.7).toFixed(1) + '" y="' + (edy + 0.7).toFixed(1) + '" width="' + Math.max(5, dW - 1.4).toFixed(1) + '" height="' + edh.toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="0.95"/>');
              if (z.opening === "handles") b.push('<line x1="' + (sdx + dW * 0.34).toFixed(1) + '" y1="' + (edy + edh * 0.52).toFixed(1) + '" x2="' + (sdx + dW * 0.66).toFixed(1) + '" y2="' + (edy + edh * 0.52).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
            }
          }
          if (z.sideCabDrawersInt > 0 && sd === Math.min(1, z.sideCabDoors - 1)) {
            var izPx = Math.min((bBotY - bTopY) * 0.45, z.sideCabDrawersInt * 170 * bSc);
            var izTop = bBotY - izPx - 4;
            for (var idr = 0; idr < z.sideCabDrawersInt; idr++) {
              var idy = izTop + (izPx * idr) / z.sideCabDrawersInt;
              b.push('<rect x="' + (sdx + 4).toFixed(1) + '" y="' + (idy + 1).toFixed(1) + '" width="' + Math.max(4, dW - 8).toFixed(1) + '" height="' + Math.max(4, izPx / z.sideCabDrawersInt - 2).toFixed(1) + '" fill="none" stroke="' + decBody.stroke + '" stroke-width="0.9" stroke-dasharray="2.5,2"/>');
            }
            b.push('<text x="' + (sdx + dW / 2).toFixed(1) + '" y="' + (izTop - 3).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="' + decFac.text + '">внутр.×' + z.sideCabDrawersInt + '</text>');
          }
        }

        // Угловая секция у стола
        if (cWPx > 4) {
          var bUpB = bzY(g.usableH - g.sideCornerUpperH);
          var bDeskT = bzY(g.deskTopZ);
          var bDeskB = bzY(g.deskBotZ);
          if (z.sideCabCornerType === "open_shelves") {
            b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + Math.max(6, bUpB - bTopY).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
            b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bUpB.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + Math.max(8, bDeskT - bUpB).toFixed(1) + '" fill="' + fillBody("wzb") + '" stroke="' + decBody.stroke + '" stroke-width="1.1"/>');
            for (var cs = 1; cs <= z.sideCabCornerShelves; cs++) {
              var csy = bUpB + ((bDeskT - bUpB) * cs) / (z.sideCabCornerShelves + 1);
              b.push('<line x1="' + (cornX0 + 1.5).toFixed(1) + '" y1="' + csy.toFixed(1) + '" x2="' + (cornX0 + cWPx - 1.5).toFixed(1) + '" y2="' + csy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1.4"/>');
            }
            b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bDeskB.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + Math.max(6, bBotY - bDeskB).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
            // Торцевой срез столешницы, примыкающей к этой секции
            b.push('<rect x="' + cornX0.toFixed(1) + '" y="' + bDeskT.toFixed(1) + '" width="' + cWPx.toFixed(1) + '" height="' + Math.max(3.5, bDeskB - bDeskT).toFixed(1) + '" fill="' + fillCnt("wzb") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
          } else {
            b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + (bBotY - bTopY).toFixed(1) + '" fill="' + fillFac("wzb") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
          }
          b.push('<text x="' + (cornX0 + cWPx / 2).toFixed(1) + '" y="' + (bfY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">угл. ' + g.sideCornerW + '</text>');
        }
        b.push('<text x="' + (mainX0 + mWPx / 2).toFixed(1) + '" y="' + (bfY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">осн. ' + g.sideMainLen + ' (' + z.sideCabDoors + ' ств.)</text>');
        b.push('<line x1="' + (bfx - 10).toFixed(1) + '" y1="' + bfY.toFixed(1) + '" x2="' + (bfx + bwPx + 10).toFixed(1) + '" y2="' + bfY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
        drawVDim(b, bfx + bwPx + 10, bY0, bfY, String(g.effH), "#0f172a", true);
        b.push('</svg>');
        sideBox.innerHTML = b.join("");
      }
    }
  }

  function renderWorkzoneColorBar(z) {
    var tabsEl = document.getElementById("zColorZoneTabs");
    var swEl = document.getElementById("zColorSwatches");
    if (!tabsEl || !swEl) return;
    var zones = [
      { key: "body",    lbl: "Корпус",     col: getWzDecor(z.colorBody) },
      { key: "facade",  lbl: "Фасады",     col: getWzDecor(z.colorFacade) },
      { key: "counter", lbl: "Столешница", col: getWzDecor(z.colorCounter) },
      { key: "metal",   lbl: "Металл/опоры", col: getWzMetal(z.colorMetal) }
    ];
    tabsEl.innerHTML = zones.map(function(zn) {
      var act = (wzActiveColorZone === zn.key);
      return '<button class="k3d-zone-btn' + (act ? ' active' : '') + '" type="button" data-wz-czone="' + zn.key + '">' +
        '<i class="k3d-dot" style="background:' + zn.col.fill + ';"></i>' + esc(zn.lbl + ": " + zn.col.name) +
      '</button>';
    }).join("");

    if (wzActiveColorZone === "metal") {
      swEl.innerHTML = WZ_METAL_COLOR_KEYS.map(function(mk) {
        var m = WZ_METAL_COLORS[mk];
        var act = (z.colorMetal === mk);
        return '<button class="k3d-swatch-btn' + (act ? ' active' : '') + '" type="button" data-wz-cval="' + mk + '">' +
          '<i class="k3d-sw" style="background:' + m.fill + ';"></i>' + esc(m.name) +
        '</button>';
      }).join("");
    } else {
      var curKey = wzActiveColorZone === "body" ? z.colorBody : (wzActiveColorZone === "counter" ? z.colorCounter : z.colorFacade);
      swEl.innerHTML = WZ_DECOR_COLOR_KEYS.map(function(dk) {
        var d = WZ_DECOR_COLORS[dk];
        var act = (curKey === dk);
        return '<button class="k3d-swatch-btn' + (act ? ' active' : '') + '" type="button" data-wz-cval="' + dk + '">' +
          '<i class="k3d-sw" style="background:' + d.fill + ';"></i>' + esc(d.name) +
        '</button>';
      }).join("");
    }
  }

  function buildWorkzoneWaText(zObj) {
    var z = normalizeWorkzone(zObj || state.curZ);
    var r = calcWorkzone(z);
    var g = r.geo;
    var lines = [
      "Цена: " + fmt(r.rounded),
      "Рабочая зона (" + WZ_TYPE_LABELS[z.zoneType] + (z.sideCabEnabled ? " · Г-обр. с бок. шкафом" : "") + "): " + g.W + "×" + g.effH + " мм",
      "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (h=" + g.deskTopZ + " мм, толщ. " + g.topThick + " мм, " + z.seats + " " + (z.seats === 2 ? "места" : "место") + ")",
      "Столешница: " + WZ_COUNTER_LABELS[z.counterType] + " (" + getWzDecor(z.colorCounter).name + ")" + (r.isCounter32 ? (" — " + r.counterSheets32 + " целых листа") : ""),
      "Корпус: " + getWardrobeMatRu(z.bodyMat) + " («" + getWzDecor(z.colorBody).name + "») | Фасад: " + getWardrobeMatRu(z.facadeMat) + " («" + getWzDecor(z.colorFacade).name + "»)"
    ];
    var opts = [];
    if (z.sideCabEnabled) opts.push("боковой шкаф " + z.sideCabLength + "×" + z.sideCabDepth + " мм (" + z.sideCabDoors + " ств.)");
    if (g.leftInlineActive) opts.push("пенал Л " + z.leftCabWidth + " мм");
    if (g.rightInlineActive) opts.push("пенал П " + z.rightCabWidth + " мм");
    if (z.deskDrawers > 0) opts.push(z.deskDrawers + " ящ. в столешнице");
    if (r.drExtTotal > 0) opts.push("наружн. ящ. в пеналах: " + r.drExtTotal);
    if (r.drIntTotal > 0) opts.push("внутр. ящ. в пеналах: " + r.drIntTotal);
    if (z.pedestalMode !== "none") opts.push(WZ_PED_LABELS[z.pedestalMode] + " (" + z.pedestalDrawers + " ящ.)");
    if (z.deskSupportType !== "ldsp_panel") opts.push(WZ_SUPPORT_LABELS[z.deskSupportType] + " (" + z.deskSupportQty + " шт, " + getWzMetal(z.colorMetal).name + ")");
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
          '<div><strong>Габариты:</strong> ' + g.W + '×' + g.effH + ' мм (' + esc(WZ_TYPE_LABELS[z.zoneType]) + (z.sideCabEnabled ? (', бок. шкаф ' + z.sideCabLength + '×' + z.sideCabDepth) : '') + ')</div>' +
          '<div><strong>Столешница:</strong> ' + esc(WZ_COUNTER_LABELS[z.counterType]) + ' · ' + esc(getWzDecor(z.colorCounter).name) + ' (' + g.deskW + '×' + g.effTopDepth + ' мм)</div>' +
          '<div><strong>Корпус / фасад / металл:</strong> ' + esc(getWzDecor(z.colorBody).name + " / " + getWzDecor(z.colorFacade).name + " / " + getWzMetal(z.colorMetal).name) + '</div>' +
          '<div><strong>Опоры / тумба:</strong> ' + esc(WZ_SUPPORT_LABELS[z.deskSupportType] + " · " + WZ_PED_LABELS[z.pedestalMode]) + '</div>' +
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
      geoEl.textContent = "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (толщ. " + g.topThick + " мм, под ноги " + g.kneeSpaceW + " мм)" +
        (r.isCounter32 ? (" · 32 мм = " + r.counterSheets32 + " цел. л.") : (r.isCounter16 ? (r.counter16InBody ? " · 16 мм в корпусе" : (" · 16 мм = " + r.counterSheets16 + " л.")) : "")) +
        (z.sideCabEnabled ? (" · Г-обр. БШ " + z.sideCabLength + "×" + z.sideCabDepth) : "");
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

    renderWorkzoneColorBar(z);
    renderWorkzoneSvg(z, r);
    renderWorkzoneCutting(z, r);
    renderWorkzonePrintHeader(z, r);

    var sideTabBtn = document.querySelector('#zSchemeTabs [data-z-scheme="side"]');
    if (sideTabBtn) sideTabBtn.style.display = z.sideCabEnabled ? "inline-flex" : "none";

    var s1 = document.getElementById("zStep1Sum");
    if (s1) s1.textContent = WZ_TYPE_LABELS[z.zoneType] + " · " + g.W + "×" + g.effH + " мм · стол " + g.deskW + " мм";
    var s2 = document.getElementById("zStep2Sum");
    if (s2) s2.textContent = g.topThick + " мм · " + WZ_SUPPORT_LABELS[z.deskSupportType] + " · " + getWzDecor(z.colorFacade).name;

    if (state.mode === "workzone") updateMobileStickyBar(fmt(r.rounded), g.deskW + " мм · " + g.topThick + " мм ▾");
    renderCalcLeadBrief("workzone");
    recordHistorySnapshot("workzone", z);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderWorkzone() {
    refreshDynamicPriceLabels();
    var z = normalizeWorkzone(state.curZ);
    var isWin = (z.zoneType === "window");
    var isLdspTop = !!(WZ_COUNTER16_MAP[z.counterType] || WZ_COUNTER32_MAP[z.counterType]);
    var sideL = z.sideCabEnabled && z.sideCabSide === "left";
    var sideR = z.sideCabEnabled && z.sideCabSide === "right";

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
    document.getElementById("zCounterSyncWrap").style.display = isLdspTop ? "inline-flex" : "none";
    document.getElementById("zDeskDrawers").value = String(z.deskDrawers);
    document.getElementById("zDeskDrawerHWrap").style.display = z.deskDrawers > 0 ? "flex" : "none";
    setValIfIdle("zDeskDrawerH", z.deskDrawerH);

    document.getElementById("zDeskSupportType").value = z.deskSupportType;
    var supPaid = (z.deskSupportType !== "ldsp_panel");
    document.getElementById("zDeskSupportQtyWrap").style.display = supPaid ? "flex" : "none";
    document.getElementById("zDeskSupportPriceWrap").style.display = supPaid ? "flex" : "none";
    setValIfIdle("zDeskSupportQty", z.deskSupportQty);
    setValIfIdle("zDeskSupportPrice", z.deskSupportType === "metal_custom" ? z.metalLegPrice : z.furnLegPrice);
    var supPrLbl = document.getElementById("zDeskSupportPriceLbl");
    if (supPrLbl) supPrLbl.textContent = z.deskSupportType === "metal_custom" ? "Цена оп. (₽)" : "Цена ножки (₽)";

    // Боковой шкаф Г-образно
    document.getElementById("zSideCabEnabled").checked = !!z.sideCabEnabled;
    document.getElementById("zSideCabCfg").style.display = z.sideCabEnabled ? "block" : "none";
    document.getElementById("zSideCabSide").value = z.sideCabSide;
    setValIfIdle("zSideCabLength", z.sideCabLength);
    setValIfIdle("zSideCabDepth", z.sideCabDepth);
    document.getElementById("zSideCabCornerType").value = z.sideCabCornerType;
    document.getElementById("zSideCabCornerShWrap").style.display = (z.sideCabCornerType === "open_shelves") ? "flex" : "none";
    setValIfIdle("zSideCabCornerShelves", z.sideCabCornerShelves);
    setValIfIdle("zSideCabDoors", z.sideCabDoors);
    setValIfIdle("zSideCabRods", z.sideCabRods);
    setValIfIdle("zSideCabShelves", z.sideCabShelves);
    setValIfIdle("zSideCabDrawersExt", z.sideCabDrawersExt);
    setValIfIdle("zSideCabDrawersInt", z.sideCabDrawersInt);

    // Прямые пеналы (скрываем, если сторона занята боковым шкафом)
    document.getElementById("zLeftCabEnabled").checked = !!z.leftCabEnabled;
    document.getElementById("zLeftCabEnabled").disabled = sideL;
    document.getElementById("zLeftCabRow").style.display = (z.leftCabEnabled && !sideL) ? "flex" : "none";
    setValIfIdle("zLeftCabWidth", z.leftCabWidth);
    document.getElementById("zLeftCabType").value = z.leftCabType;
    document.getElementById("zLeftCabDrExtWrap").style.display = (z.leftCabType !== "open") ? "flex" : "none";
    document.getElementById("zLeftCabDrIntWrap").style.display = (z.leftCabType !== "open") ? "flex" : "none";
    setValIfIdle("zLeftCabDrawersExt", z.leftCabDrawersExt);
    setValIfIdle("zLeftCabDrawersInt", z.leftCabDrawersInt);

    document.getElementById("zRightCabEnabled").checked = !!z.rightCabEnabled;
    document.getElementById("zRightCabEnabled").disabled = sideR;
    document.getElementById("zRightCabRow").style.display = (z.rightCabEnabled && !sideR) ? "flex" : "none";
    setValIfIdle("zRightCabWidth", z.rightCabWidth);
    document.getElementById("zRightCabType").value = z.rightCabType;
    document.getElementById("zRightCabDrExtWrap").style.display = (z.rightCabType !== "open") ? "flex" : "none";
    document.getElementById("zRightCabDrIntWrap").style.display = (z.rightCabType !== "open") ? "flex" : "none";
    setValIfIdle("zRightCabDrawersExt", z.rightCabDrawersExt);
    setValIfIdle("zRightCabDrawersInt", z.rightCabDrawersInt);

    setValIfIdle("zCabDepth", z.cabDepth);
    document.getElementById("zPlinthMode").value = z.plinthMode;
    document.getElementById("zPlinthCfg").style.display = (z.plinthMode === "with_plinth" || z.plinthMode === "legs") ? "flex" : "none";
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
    var cMapMat = WZ_COUNTER32_MAP[newCounter] || WZ_COUNTER16_MAP[newCounter];
    if (changedId === "zCounterType" && cMapMat && cMapMat !== document.getElementById("zBodyMat").value) {
      newSyncCnt = false;
    }
    z.counterType = newCounter;
    z.counterSyncBody = newSyncCnt;
    z.deskDrawers = Math.max(0, Math.min(3, Math.floor(Number(document.getElementById("zDeskDrawers").value) || 0)));
    n = parseOptNum(document.getElementById("zDeskDrawerH")); if (n !== null && n >= 90) z.deskDrawerH = Math.min(180, Math.round(n));

    var prevSup = z.deskSupportType;
    z.deskSupportType = document.getElementById("zDeskSupportType").value || "ldsp_panel";
    n = parseOptNum(document.getElementById("zDeskSupportQty")); if (n !== null && n >= 1) z.deskSupportQty = Math.min(6, Math.floor(n));
    if (changedId === "zDeskSupportPrice") {
      n = parseOptNum(document.getElementById("zDeskSupportPrice"));
      if (n !== null && n >= 0) {
        if (z.deskSupportType === "metal_custom") z.metalLegPrice = Math.round(n);
        else z.furnLegPrice = Math.round(n);
      }
    } else if (changedId === "zDeskSupportType" && prevSup !== z.deskSupportType) {
      var prEl = document.getElementById("zDeskSupportPrice");
      if (prEl) prEl.value = z.deskSupportType === "metal_custom" ? z.metalLegPrice : z.furnLegPrice;
    }

    z.sideCabEnabled = document.getElementById("zSideCabEnabled").checked;
    z.sideCabSide = document.getElementById("zSideCabSide").value === "right" ? "right" : "left";
    n = parseOptNum(document.getElementById("zSideCabLength")); if (n !== null && n >= 1000) z.sideCabLength = Math.min(4000, Math.round(n));
    n = parseOptNum(document.getElementById("zSideCabDepth")); if (n !== null && n >= 400) z.sideCabDepth = Math.min(650, Math.round(n));
    z.sideCabCornerType = document.getElementById("zSideCabCornerType").value || "open_shelves";
    n = parseOptNum(document.getElementById("zSideCabCornerShelves")); if (n !== null && n >= 2) z.sideCabCornerShelves = Math.min(5, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabDoors")); if (n !== null && n >= 1) z.sideCabDoors = Math.min(6, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabRods")); if (n !== null && n >= 0) z.sideCabRods = Math.min(3, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabShelves")); if (n !== null && n >= 0) z.sideCabShelves = Math.min(16, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabDrawersExt")); if (n !== null && n >= 0) z.sideCabDrawersExt = Math.min(6, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabDrawersInt")); if (n !== null && n >= 0) z.sideCabDrawersInt = Math.min(6, Math.floor(n));

    z.leftCabEnabled = document.getElementById("zLeftCabEnabled").checked;
    n = parseOptNum(document.getElementById("zLeftCabWidth")); if (n !== null && n >= 300) z.leftCabWidth = Math.min(1200, Math.round(n));
    z.leftCabType = document.getElementById("zLeftCabType").value || "shelves";
    n = parseOptNum(document.getElementById("zLeftCabDrawersExt")); if (n !== null && n >= 0) z.leftCabDrawersExt = Math.min(5, Math.floor(n));
    n = parseOptNum(document.getElementById("zLeftCabDrawersInt")); if (n !== null && n >= 0) z.leftCabDrawersInt = Math.min(5, Math.floor(n));

    z.rightCabEnabled = document.getElementById("zRightCabEnabled").checked;
    n = parseOptNum(document.getElementById("zRightCabWidth")); if (n !== null && n >= 300) z.rightCabWidth = Math.min(1200, Math.round(n));
    z.rightCabType = document.getElementById("zRightCabType").value || "shelves_drawers";
    n = parseOptNum(document.getElementById("zRightCabDrawersExt")); if (n !== null && n >= 0) z.rightCabDrawersExt = Math.min(5, Math.floor(n));
    n = parseOptNum(document.getElementById("zRightCabDrawersInt")); if (n !== null && n >= 0) z.rightCabDrawersInt = Math.min(5, Math.floor(n));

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
    if (changedId === "zCounterSyncBody" && z.counterSyncBody) {
      z.colorCounter = z.colorBody;
    }
    if (z.counterSyncBody) {
      if (WZ_COUNTER32_MAP[z.counterType]) z.counterType = "ldsp32_" + z.bodyMat;
      else if (WZ_COUNTER16_MAP[z.counterType]) z.counterType = "ldsp16_" + z.bodyMat;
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
      "zSeats", "zDeskHeight", "zDeskDepth", "zCounterType", "zCounterSyncBody", "zDeskDrawers", "zDeskDrawerH",
      "zDeskSupportType", "zDeskSupportQty", "zDeskSupportPrice",
      "zSideCabEnabled", "zSideCabSide", "zSideCabLength", "zSideCabDepth", "zSideCabCornerType", "zSideCabCornerShelves",
      "zSideCabDoors", "zSideCabRods", "zSideCabShelves", "zSideCabDrawersExt", "zSideCabDrawersInt",
      "zLeftCabEnabled", "zLeftCabWidth", "zLeftCabType", "zLeftCabDrawersExt", "zLeftCabDrawersInt",
      "zRightCabEnabled", "zRightCabWidth", "zRightCabType", "zRightCabDrawersExt", "zRightCabDrawersInt",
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

    // Пресет «Как в примере (Г-обр. у окна)»
    var exBtn = document.getElementById("zExamplePresetBtn");
    if (exBtn) {
      exBtn.addEventListener("click", function() {
        state.curZ = buildExampleWorkzonePreset();
        renderWorkzone();
        toast("Загружен пресет Г-образной рабочей зоны с боковым шкафом");
      });
    }

    // Палитра цветов
    var cTabs = document.getElementById("zColorZoneTabs");
    if (cTabs) {
      cTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-wz-czone]");
        if (!btn) return;
        wzActiveColorZone = btn.getAttribute("data-wz-czone") || "facade";
        renderWorkzoneColorBar(state.curZ);
      });
    }
    var cSw = document.getElementById("zColorSwatches");
    if (cSw) {
      cSw.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-wz-cval]");
        if (!btn) return;
        var v = btn.getAttribute("data-wz-cval");
        var z = normalizeWorkzone(state.curZ);
        if (wzActiveColorZone === "metal") z.colorMetal = v;
        else if (wzActiveColorZone === "body") {
          z.colorBody = v;
          if (z.counterSyncBody) z.colorCounter = v;
        } else if (wzActiveColorZone === "counter") {
          z.colorCounter = v;
          if (v !== z.colorBody) z.counterSyncBody = false;
        } else {
          z.colorFacade = v;
        }
        renderWorkzone();
      });
    }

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
      zWallWidth:          { prop: "wallWidth",            def: 2400, min: 1000, max: 5000, isInt: true },
      zCeiling:            { prop: "ceiling",              def: 2600, min: 2000, max: 3500, isInt: true },
      zFillerLeft:         { prop: "fillerLeft",           def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerRight:        { prop: "fillerRight",          def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerTop:          { prop: "fillerTop",            def: 0,    min: 0,    max: 250,  isInt: true },
      zWinWidth:           { prop: "winWidth",             def: 1400, min: 400,  max: 3200, isInt: true },
      zWinOffsetLeft:      { prop: "winOffsetLeft",        def: 500,  min: 0,    max: 4000, isInt: true },
      zWinSillH:           { prop: "winSillH",             def: 800,  min: 550,  max: 1200, isInt: true },
      zWinHeight:          { prop: "winHeight",            def: 1400, min: 800,  max: 2200, isInt: true },
      zWinSillDepth:       { prop: "winSillDepth",         def: 250,  min: 0,    max: 500,  isInt: true },
      zUpperGap:           { prop: "upperGap",             def: 600,  min: 400,  max: 1200, isInt: true },
      zUpperHeight:        { prop: "upperHeight",          def: 720,  min: 300,  max: 1400, isInt: true },
      zUpperDepth:         { prop: "upperDepth",           def: 320,  min: 200,  max: 500,  isInt: true },
      zUpperShelves:       { prop: "upperShelves",         def: 2,    min: 0,    max: 4,    isInt: true },
      zDeskHeight:         { prop: "deskHeight",           def: 750,  min: 600,  max: 900,  isInt: true },
      zDeskDepth:          { prop: "deskDepth",            def: 600,  min: 450,  max: 900,  isInt: true },
      zDeskDrawerH:        { prop: "deskDrawerH",          def: 120,  min: 90,   max: 180,  isInt: true },
      zDeskSupportQty:     { prop: "deskSupportQty",       def: 1,    min: 1,    max: 6,    isInt: true },
      zSideCabLength:      { prop: "sideCabLength",        def: 2200, min: 1000, max: 4000, isInt: true },
      zSideCabDepth:       { prop: "sideCabDepth",         def: 600,  min: 400,  max: 650,  isInt: true },
      zSideCabCornerShelves:{ prop: "sideCabCornerShelves",def: 3,    min: 2,    max: 5,    isInt: true },
      zSideCabDoors:       { prop: "sideCabDoors",         def: 3,    min: 1,    max: 6,    isInt: true },
      zSideCabRods:        { prop: "sideCabRods",          def: 1,    min: 0,    max: 3,    isInt: true },
      zSideCabShelves:     { prop: "sideCabShelves",       def: 6,    min: 0,    max: 16,   isInt: true },
      zSideCabDrawersExt:  { prop: "sideCabDrawersExt",    def: 0,    min: 0,    max: 6,    isInt: true },
      zSideCabDrawersInt:  { prop: "sideCabDrawersInt",    def: 3,    min: 0,    max: 6,    isInt: true },
      zLeftCabWidth:       { prop: "leftCabWidth",         def: 500,  min: 300,  max: 1200, isInt: true },
      zLeftCabDrawersExt:  { prop: "leftCabDrawersExt",    def: 0,    min: 0,    max: 5,    isInt: true },
      zLeftCabDrawersInt:  { prop: "leftCabDrawersInt",    def: 0,    min: 0,    max: 5,    isInt: true },
      zRightCabWidth:      { prop: "rightCabWidth",        def: 500,  min: 300,  max: 1200, isInt: true },
      zRightCabDrawersExt: { prop: "rightCabDrawersExt",   def: 2,    min: 0,    max: 5,    isInt: true },
      zRightCabDrawersInt: { prop: "rightCabDrawersInt",   def: 0,    min: 0,    max: 5,    isInt: true },
      zCabDepth:           { prop: "cabDepth",             def: 550,  min: 350,  max: 650,  isInt: true },
      zPlinthH:            { prop: "plinthHeight",         def: 100,  min: 30,   max: 200,  isInt: true },
      zAntresolH:          { prop: "antresolHeight",       def: 350,  min: 220,  max: 700,  isInt: true },
      zPedestalWidth:      { prop: "pedestalWidth",        def: 400,  min: 300,  max: 700,  isInt: true },
      zPedestalDrawers:    { prop: "pedestalDrawers",      def: 3,    min: 1,    max: 5,    isInt: true },
      zCableGrommets:      { prop: "cableGrommets",        def: 1,    min: 0,    max: 4,    isInt: true },
      zWaste:              { prop: "waste",                def: 15,   min: 0,    max: 50,   isInt: false },
      zCutKerf:            { prop: "cutKerf",              def: 4,    min: 0,    max: 12,   isInt: false },
      zCutTrim:            { prop: "cutTrim",              def: 10,   min: 0,    max: 30,   isInt: false }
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

    // Переключатель схем (Фасад / План / Разрез / Бок. шкаф / Все)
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
        var sEl = document.getElementById("zSvgSide");
        if (sEl) sEl.classList.toggle("svg-pane-hidden", mode !== "side" && !(mode === "all" && state.curZ && state.curZ.sideCabEnabled));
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
    ["zSvgFacade", "zSvgPlan", "zSvgSection", "zSvgSide"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("dblclick", function() { openSvgZoomModal("workzone"); });
    });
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
