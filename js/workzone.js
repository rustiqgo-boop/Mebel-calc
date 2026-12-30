/* =====================================================================
   MebelApp — js/workzone.js (v44 modular: Рабочая зона — единый раскрой по материалу и декору)
   - Опоры стола: Без опор / Боковина ЛДСП / Мебельные опоры / Опоры из металла под заказ
   - Усиливающая планка снизу столешницы (только ЛДСП 16 мм, с выбором высоты и позиции)
   - Отдельные цвета: Ящики в столешнице, Ящики тумбы под столом, Наружн. ящики шкафов
     (+ отдельный целый лист ЛДСП в раскрое и смете, если цвет отличается от всего остального)
   - Открытые и закрытые полки над столом в боковом Г-образном шкафу
   - Редактор внутренностей шкафа (из раздела «Шкафы») для бокового шкафа и прямых пеналов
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
    open_shelves: "Комбинированная (открытые + закрытые полки)",
    closed:       "Полностью закрытая угловая секция",
    none:         "Без угловой секции (шкаф до стола)"
  };

  var WZ_SUPPORT_LABELS = {
    none:         "Без опор (на шкафы / уголки)",
    ldsp_panel:   "Боковина ЛДСП (опора)",
    furn_legs:    "Мебельные опоры (ножки)",
    metal_custom: "Опоры из металла под заказ (лофт)"
  };

  var WZ_STIFFENER_POS_LABELS = {
    back:   "Сзади (у стены)",
    center: "По центру стола",
    front:  "Спереди (под свесом)"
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
    oak_natural: { name: "Дуб натуральный",  fill: "#cfa574", stroke: "#8c6239", text: "#422006", wood: true },
    white:       { name: "Белый матовый",    fill: "#f8fafc", stroke: "#94a3b8", text: "#0f172a", wood: false },
    cashmere:    { name: "Кашемир",          fill: "#d6ccc2", stroke: "#8b7e74", text: "#292524", wood: false },
    grey_silk:   { name: "Серый шёлк",       fill: "#c5c9ce", stroke: "#64748b", text: "#1e293b", wood: false },
    graphite:    { name: "Графит",           fill: "#4b5563", stroke: "#1f2937", text: "#f8fafc", wood: false, dark: true },
    oak_dark:    { name: "Дуб тёмный / Орех",fill: "#7c5438", stroke: "#452a19", text: "#fef3c7", wood: true, dark: true },
    beige:       { name: "Бежевый / Латте",  fill: "#e5d5c3", stroke: "#a08c76", text: "#3f2e21", wood: false },
    sage:        { name: "Шалфей / Олива",   fill: "#b7c4b1", stroke: "#5c6f55", text: "#1c2e19", wood: false },
    navy:        { name: "Синий / Индиго",   fill: "#3b5272", stroke: "#1e2d44", text: "#f1f5f9", wood: false, dark: true },
    black:       { name: "Чёрный матовый",   fill: "#1e293b", stroke: "#0f172a", text: "#f8fafc", wood: false, dark: true }
  };
  var WZ_DECOR_COLOR_KEYS = Object.keys(WZ_DECOR_COLORS);

  var WZ_METAL_COLORS = {
    black_metal:    { name: "Чёрный металл",   fill: "#18181b", stroke: "#09090b" },
    white_metal:    { name: "Белый металл",    fill: "#f1f5f9", stroke: "#64748b" },
    graphite_metal: { name: "Графит металл",   fill: "#52525b", stroke: "#27272a" },
    chrome:         { name: "Хром / Серебро",  fill: "#cbd5e1", stroke: "#64748b" },
    brass:          { name: "Латунь / Золото", fill: "#c8a24a", stroke: "#8a691c" }
  };
  var WZ_METAL_COLOR_KEYS = Object.keys(WZ_METAL_COLORS);

  var wzActiveColorZone = "facade";
  var wzActiveInteriorTarget = "side"; // "side" | "left" | "right"

  function getWzDecor(key) { return WZ_DECOR_COLORS[key] || WZ_DECOR_COLORS.white; }
  function wzBrandOf(matKey) { return String(matKey || "").indexOf("egger") === 0 ? "egger" : "uvadrev"; }
  function wzIsWoodMat(matKey) { return String(matKey || "").indexOf("_wood") >= 0; }
  function wzResolveDrawerMat(baseFacMat, colKey) {
    var br = wzBrandOf(baseFacMat);
    return getWzDecor(colKey).wood ? (br + "_wood") : (br + "_plain");
  }
  function wzMergeMatKey(matA, matB, colKey) {
    var br = wzBrandOf(matA);
    var isWood = wzIsWoodMat(matA) || wzIsWoodMat(matB) || !!getWzDecor(colKey).wood;
    return isWood ? (br + "_wood") : (br + "_plain");
  }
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

  function createWzCabSection(width, opts) {
    opts = opts || {};
    var w = Math.max(250, Math.min(2000, Math.round(Number(width) || 500)));
    return {
      id: opts.id || uid(),
      width: w,
      doors: Math.max(1, Math.min(4, Math.floor(Number(opts.doors) || (w >= 700 ? 2 : 1)))),
      rods: Math.max(0, Math.min(2, Math.floor(Number(opts.rods) || 0))),
      shelves: Math.max(0, Math.min(20, Math.floor(opts.shelves != null ? Number(opts.shelves) : 4))),
      shelfPos: (["auto", "top", "bottom", "both"].indexOf(opts.shelfPos) >= 0) ? opts.shelfPos : "auto",
      drawersExt: Math.max(0, Math.min(6, Math.floor(Number(opts.drawersExt) || 0))),
      drawersInt: Math.max(0, Math.min(12, Math.floor(Number(opts.drawersInt) || 0))),
      drawersPerRow: Math.max(1, Math.min(3, Math.floor(Number(opts.drawersPerRow) || 1))),
      shelvesUnderDrawers: Math.max(0, Math.min(6, Math.floor(Number(opts.shelvesUnderDrawers) || 0))),
      shelfSplitMode: (["auto", "all", "none", "custom"].indexOf(opts.shelfSplitMode) >= 0) ? opts.shelfSplitMode : "auto",
      shelfSplitCols: (Number(opts.shelfSplitCols) === 3) ? 3 : 2,
      shelfSplits: Array.isArray(opts.shelfSplits) ? opts.shelfSplits.slice() : []
    };
  }

  function normalizeWzCabModules(arr, targetW, fallbackBuilder) {
    if (!Array.isArray(arr) || !arr.length) return fallbackBuilder(targetW);
    return arr.slice(0, 6).map(function(m) { return createWzCabSection(m && m.width, m || {}); });
  }

  function buildDefaultSideModules(mainLen, doors, rods, shelves, drExt, drInt) {
    var L = Math.max(400, Math.round(Number(mainLen) || 1600));
    var cnt = L >= 1100 ? 2 : 1;
    if (cnt === 1) {
      return [createWzCabSection(L, { doors: Math.max(1, Math.min(3, doors || 2)), rods: Math.min(2, rods || 0), shelves: shelves != null ? shelves : 4, drawersExt: drExt || 0, drawersInt: drInt || 0 })];
    }
    var w1 = Math.round(L * 0.52 / 10) * 10;
    var w2 = Math.max(300, L - w1);
    var d1 = Math.max(1, Math.min(2, Math.ceil((doors || 3) / 2)));
    var d2 = Math.max(1, Math.min(2, (doors || 3) - d1));
    return [
      createWzCabSection(w1, { doors: d1, rods: rods != null ? Math.min(2, rods) : 1, shelves: 2, shelfPos: "top", drawersExt: drExt || 0, drawersInt: drInt != null ? drInt : 3 }),
      createWzCabSection(w2, { doors: d2, rods: 0, shelves: Math.max(3, (shelves != null ? shelves : 6) - 2), drawersExt: 0, drawersInt: 0 })
    ];
  }

  function buildDefaultPenalModules(cabW, cabType, drExt, drInt) {
    var w = Math.max(300, Math.round(Number(cabW) || 500));
    var isRod = cabType === "rod";
    var isOpen = cabType === "open";
    return [createWzCabSection(w, {
      doors: w > 600 ? 2 : 1,
      rods: isRod ? 1 : 0,
      shelves: isRod ? 2 : (isOpen ? 5 : ((drExt + drInt) > 0 ? 3 : 5)),
      shelfPos: isRod ? "top" : "auto",
      drawersExt: isOpen ? 0 : (drExt || 0),
      drawersInt: isOpen ? 0 : (drInt || 0)
    })];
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
      deskSupportType: "none",
      deskSupportQty: 1,
      furnLegPrice: 600,
      metalLegPrice: 6000,
      deskStiffener: true,
      deskStiffenerH: 100,
      deskStiffenerPos: "back",

      leftCabEnabled: true,
      leftCabWidth: 500,
      leftCabType: "shelves",
      leftCabDrawersExt: 0,
      leftCabDrawersInt: 0,
      leftCabModules: buildDefaultPenalModules(500, "shelves", 0, 0),

      rightCabEnabled: true,
      rightCabWidth: 500,
      rightCabType: "shelves_drawers",
      rightCabDrawersExt: 2,
      rightCabDrawersInt: 2,
      rightCabModules: buildDefaultPenalModules(500, "shelves_drawers", 2, 2),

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
      sideCabCornerOpenCount: 3,
      sideCabCornerClosedCount: 1,
      sideCabCornerBottomDoor: true,
      sideCabModules: buildDefaultSideModules(1600, 3, 1, 6, 0, 3),

      pedestalMode: "right",
      pedestalWidth: 400,
      pedestalDrawers: 3,
      drawerBrand: "firmax",
      cableGrommets: 1,

      colorBody: "oak_natural",
      colorFacade: "grey_silk",
      colorCounter: "oak_natural",
      colorDeskDrawers: "grey_silk",
      colorPedDrawers: "grey_silk",
      colorCabExtDrawers: "grey_silk",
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
    z.deskDrawers = 0;
    z.deskDrawerH = 120;
    z.deskSupportType = "none";
    z.deskStiffener = true;
    z.deskStiffenerH = 100;
    z.deskStiffenerPos = "front";
    z.leftCabEnabled = false;
    z.rightCabEnabled = false;
    z.sideCabEnabled = true;
    z.sideCabSide = "left";
    z.sideCabLength = 2200;
    z.sideCabDepth = 600;
    z.sideCabCornerType = "open_shelves";
    z.sideCabCornerOpenCount = 3;
    z.sideCabCornerClosedCount = 1;
    z.sideCabCornerBottomDoor = true;
    z.sideCabModules = [
      createWzCabSection(800, { doors: 2, rods: 1, shelves: 2, shelfPos: "top", drawersExt: 0, drawersInt: 3 }),
      createWzCabSection(800, { doors: 1, rods: 0, shelves: 5, drawersExt: 2, drawersInt: 0 })
    ];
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
    z.colorDeskDrawers = "grey_silk";
    z.colorPedDrawers = "graphite";
    z.colorCabExtDrawers = "grey_silk";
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
    if (!WZ_SUPPORT_LABELS[z.deskSupportType]) z.deskSupportType = "none";
    z.deskSupportQty = (z.deskSupportQty != null && isFinite(Number(z.deskSupportQty))) ? Math.max(1, Math.min(6, Math.floor(Number(z.deskSupportQty)))) : 1;
    z.furnLegPrice = (z.furnLegPrice != null && isFinite(Number(z.furnLegPrice))) ? Math.max(0, Math.round(Number(z.furnLegPrice))) : 600;
    z.metalLegPrice = (z.metalLegPrice != null && isFinite(Number(z.metalLegPrice))) ? Math.max(0, Math.round(Number(z.metalLegPrice))) : 6000;
    z.deskStiffener = (z.deskStiffener !== false);
    z.deskStiffenerH = (z.deskStiffenerH != null && isFinite(Number(z.deskStiffenerH))) ? Math.max(50, Math.min(250, Math.round(Number(z.deskStiffenerH)))) : 100;
    if (!WZ_STIFFENER_POS_LABELS[z.deskStiffenerPos]) z.deskStiffenerPos = "back";

    // Миграция v41/v42 -> v43
    if (z.leftCabDrawersExt == null && z.leftCabDrawers != null) z.leftCabDrawersExt = z.leftCabDrawers;
    if (z.rightCabDrawersExt == null && z.rightCabDrawers != null) z.rightCabDrawersExt = z.rightCabDrawers;

    z.leftCabEnabled = !!z.leftCabEnabled;
    z.leftCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.leftCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.leftCabType]) z.leftCabType = "shelves";
    z.leftCabDrawersExt = (z.leftCabDrawersExt != null && isFinite(Number(z.leftCabDrawersExt))) ? Math.max(0, Math.min(6, Math.floor(Number(z.leftCabDrawersExt)))) : 0;
    z.leftCabDrawersInt = (z.leftCabDrawersInt != null && isFinite(Number(z.leftCabDrawersInt))) ? Math.max(0, Math.min(12, Math.floor(Number(z.leftCabDrawersInt)))) : 0;
    z.leftCabModules = normalizeWzCabModules(z.leftCabModules, z.leftCabWidth, function(w) {
      return buildDefaultPenalModules(w, z.leftCabType, z.leftCabDrawersExt, z.leftCabDrawersInt);
    });

    z.rightCabEnabled = !!z.rightCabEnabled;
    z.rightCabWidth = Math.max(300, Math.min(1200, Math.round(Number(z.rightCabWidth) || 500)));
    if (!WZ_CAB_TYPE_LABELS[z.rightCabType]) z.rightCabType = "shelves_drawers";
    z.rightCabDrawersExt = (z.rightCabDrawersExt != null && isFinite(Number(z.rightCabDrawersExt))) ? Math.max(0, Math.min(6, Math.floor(Number(z.rightCabDrawersExt)))) : 2;
    z.rightCabDrawersInt = (z.rightCabDrawersInt != null && isFinite(Number(z.rightCabDrawersInt))) ? Math.max(0, Math.min(12, Math.floor(Number(z.rightCabDrawersInt)))) : 0;
    z.rightCabModules = normalizeWzCabModules(z.rightCabModules, z.rightCabWidth, function(w) {
      return buildDefaultPenalModules(w, z.rightCabType, z.rightCabDrawersExt, z.rightCabDrawersInt);
    });

    z.cabDepth = Math.max(350, Math.min(650, Math.round(Number(z.cabDepth) || 550)));
    if (["with_plinth", "no_plinth_bottom", "no_plinth_no_bottom", "legs"].indexOf(z.plinthMode) < 0) z.plinthMode = "with_plinth";
    if (z.plinthHeight == null || !isFinite(Number(z.plinthHeight))) z.plinthHeight = 100;
    else z.plinthHeight = Math.max(30, Math.min(200, Math.round(Number(z.plinthHeight))));
    z.antresolCabs = !!z.antresolCabs;
    z.antresolHeight = Math.max(220, Math.min(700, Math.round(Number(z.antresolHeight) || 350)));
    if (["handles", "push"].indexOf(z.opening) < 0) z.opening = "handles";

    // Боковой шкаф Г-образно + комбинированные открытые/закрытые полки над столом
    z.sideCabEnabled = !!z.sideCabEnabled;
    if (z.sideCabSide !== "left" && z.sideCabSide !== "right") z.sideCabSide = "left";
    z.sideCabLength = Math.max(1000, Math.min(4000, Math.round(Number(z.sideCabLength) || 2200)));
    z.sideCabDepth = Math.max(400, Math.min(650, Math.round(Number(z.sideCabDepth) || 600)));
    if (!WZ_SIDE_CORNER_LABELS[z.sideCabCornerType]) z.sideCabCornerType = "open_shelves";
    if (z.sideCabCornerOpenCount == null && z.sideCabCornerShelves != null) z.sideCabCornerOpenCount = z.sideCabCornerShelves;
    z.sideCabCornerOpenCount = (z.sideCabCornerOpenCount != null && isFinite(Number(z.sideCabCornerOpenCount))) ? Math.max(0, Math.min(6, Math.floor(Number(z.sideCabCornerOpenCount)))) : 3;
    z.sideCabCornerClosedCount = (z.sideCabCornerClosedCount != null && isFinite(Number(z.sideCabCornerClosedCount))) ? Math.max(0, Math.min(6, Math.floor(Number(z.sideCabCornerClosedCount)))) : 1;
    if (z.sideCabCornerOpenCount === 0 && z.sideCabCornerClosedCount === 0) z.sideCabCornerOpenCount = 1;
    z.sideCabCornerBottomDoor = (z.sideCabCornerBottomDoor !== false);

    var estCornerW = (z.sideCabCornerType !== "none") ? Math.min(z.deskDepth, Math.max(350, z.sideCabLength - 500)) : 0;
    var estMainLen = Math.max(400, z.sideCabLength - estCornerW);
    z.sideCabModules = normalizeWzCabModules(z.sideCabModules, estMainLen, function(L) {
      return buildDefaultSideModules(L, z.sideCabDoors, z.sideCabRods, z.sideCabShelves, z.sideCabDrawersExt, z.sideCabDrawersInt);
    });

    if (!WZ_PED_LABELS[z.pedestalMode]) z.pedestalMode = "right";
    z.pedestalWidth = Math.max(300, Math.min(700, Math.round(Number(z.pedestalWidth) || 400)));
    z.pedestalDrawers = Math.max(1, Math.min(5, Math.floor(Number(z.pedestalDrawers) || 3)));
    if (["ball", "firmax", "blum"].indexOf(z.drawerBrand) < 0) z.drawerBrand = "firmax";
    z.cableGrommets = (z.cableGrommets != null && isFinite(Number(z.cableGrommets))) ? Math.max(0, Math.min(4, Math.floor(Number(z.cableGrommets)))) : 1;

    if (!WZ_DECOR_COLORS[z.colorBody]) z.colorBody = "oak_natural";
    if (!WZ_DECOR_COLORS[z.colorFacade]) z.colorFacade = "grey_silk";
    if (!WZ_DECOR_COLORS[z.colorCounter]) z.colorCounter = "oak_natural";
    if (!WZ_DECOR_COLORS[z.colorDeskDrawers]) z.colorDeskDrawers = z.colorFacade;
    if (!WZ_DECOR_COLORS[z.colorPedDrawers]) z.colorPedDrawers = z.colorFacade;
    if (!WZ_DECOR_COLORS[z.colorCabExtDrawers]) z.colorCabExtDrawers = z.colorFacade;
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
    if (typeof z.workshopNotes !== "string") z.workshopNotes = "";

    if (z.counterSyncBody) {
      if (WZ_COUNTER32_MAP[z.counterType]) z.counterType = "ldsp32_" + z.bodyMat;
      else if (WZ_COUNTER16_MAP[z.counterType]) z.counterType = "ldsp16_" + z.bodyMat;
    }
    return z;
  }

  function buildWzCabPlan(mods, innerH, targetW, drBrand, labelPref, isOpenCab) {
    var secPlan = [];
    var curX = 0;
    var drTypeShort = (drBrand === "ball") ? "ball" : "firmax";
    (mods || []).forEach(function(m, idx) {
      var mw = Math.max(250, Math.round(Number(m.width) || 500));
      var md = Math.max(1, Math.min(4, Math.floor(Number(m.doors) || 1)));
      var mr = isOpenCab ? 0 : Math.max(0, Math.min(2, Math.floor(Number(m.rods) || 0)));
      var ms = Math.max(0, Math.min(20, Math.floor(Number(m.shelves) || 0)));
      var mpos = m.shelfPos || "auto";
      var drExt = isOpenCab ? 0 : Math.max(0, Math.min(6, Math.floor(Number(m.drawersExt) || 0)));
      var drInt = isOpenCab ? 0 : Math.max(0, Math.min(12, Math.floor(Number(m.drawersInt) || 0)));
      var drTot = drExt + drInt;
      var drCols = Math.max(1, Math.min(3, Math.floor(Number(m.drawersPerRow) || 1)));
      var underSh = drTot > 0 ? Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0))) : 0;
      var sMode = m.shelfSplitMode || "auto";
      var sCols = (Number(m.shelfSplitCols) === 3) ? 3 : 2;
      var sIdx = Array.isArray(m.shelfSplits) ? m.shelfSplits : [];
      var clearW = Math.max(100, mw - 2 * WZ_THICK);

      var zones = computeSectionZones(innerH, mr, ms, mpos, drTot, drTypeShort, {
        drawersPerRow: drCols,
        shelvesUnderDrawers: underSh,
        clearW: clearW,
        splitMode: sMode,
        splitIndices: sIdx,
        splitCols: sCols
      });
      var effDrCols = zones.drCols;
      var drColClearW = drTot > 0 ? Math.max(80, (clearW - (effDrCols - 1) * WZ_THICK) / effDrCols) : clearW;
      var splitShelves = zones.stiles.length > 0;
      var halfShelfW = splitShelves ? Math.max(50, (clearW - (sCols - 1) * WZ_THICK) / sCols) : clearW;

      secPlan.push({
        idx: idx,
        label: labelPref + (idx + 1),
        xMm: curX,
        wMm: mw,
        doors: md,
        clearW: clearW,
        rods: mr,
        shelves: ms,
        shelvesUnder: underSh,
        shelfPos: mpos,
        drExt: drExt,
        drInt: drInt,
        drCount: drTot,
        drCols: effDrCols,
        drRows: zones.drRows,
        drColClearW: drColClearW,
        drType: drTypeShort,
        shelfSplitMode: sMode,
        shelfSplitCols: sCols,
        splitShelves: splitShelves,
        halfShelfW: halfShelfW,
        zones: zones
      });
      curX += mw;
    });
    return {
      secPlan: secPlan,
      sumW: curX,
      targetW: targetW,
      diffW: targetW - curX,
      totalDoors: secPlan.reduce(function(s, p) { return s + p.doors; }, 0),
      totalRods: secPlan.reduce(function(s, p) { return s + p.rods; }, 0),
      totalDrExt: secPlan.reduce(function(s, p) { return s + p.drExt; }, 0),
      totalDrInt: secPlan.reduce(function(s, p) { return s + p.drInt; }, 0)
    };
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

    var sideLeftActive = z.sideCabEnabled && z.sideCabSide === "left";
    var sideRightActive = z.sideCabEnabled && z.sideCabSide === "right";
    var leftInlineActive = z.leftCabEnabled && !sideLeftActive;
    var rightInlineActive = z.rightCabEnabled && !sideRightActive;

    var lOcc = sideLeftActive ? z.sideCabDepth : (leftInlineActive ? z.leftCabWidth : 0);
    var rOcc = sideRightActive ? z.sideCabDepth : (rightInlineActive ? z.rightCabWidth : 0);

    var rawDeskW = usableW - lOcc - rOcc;
    var deskClamped = (rawDeskW < 500);
    var effDeskW = Math.max(0, rawDeskW);
    var deskX0 = fL + lOcc;
    var deskX1 = deskX0 + effDeskW;

    var topThick = getWzCounterThickness(z.counterType);
    var deskTopZ = z.deskHeight;
    var deskBotZ = Math.max(400, deskTopZ - topThick);
    var deskD = z.deskDepth;
    var cabD = z.cabDepth;

    // Параметры бокового шкафа + угловой комбинированной секции (открытые + закрытые полки над столом)
    var sideCornerW = (z.sideCabEnabled && z.sideCabCornerType !== "none") ? Math.min(deskD, Math.max(350, z.sideCabLength - 500)) : 0;
    var sideMainLen = z.sideCabEnabled ? Math.max(400, z.sideCabLength - sideCornerW) : 0;
    var sideAboveDeskH = Math.max(300, usableH - deskTopZ);
    var scOpenCnt = z.sideCabCornerType === "open_shelves" ? z.sideCabCornerOpenCount : 0;
    var scClosedCnt = z.sideCabCornerType === "open_shelves" ? z.sideCabCornerClosedCount : (z.sideCabCornerType === "closed" ? 4 : 0);
    var scTotalCells = Math.max(1, scOpenCnt + scClosedCnt);
    var sideCornerClosedH = scClosedCnt > 0 ? (scOpenCnt === 0 ? sideAboveDeskH : Math.round(sideAboveDeskH * (scClosedCnt / scTotalCells))) : 0;
    var sideCornerOpenH = Math.max(0, sideAboveDeskH - sideCornerClosedH);

    // Планы внутреннего наполнения (редактор внутренностей из «Шкафов»)
    var sidePlan = z.sideCabEnabled ? buildWzCabPlan(z.sideCabModules, cabClearH, sideMainLen, z.drawerBrand, "Б", false) : null;
    var leftPlan = leftInlineActive ? buildWzCabPlan(z.leftCabModules, cabClearH, z.leftCabWidth, z.drawerBrand, "Л", z.leftCabType === "open") : null;
    var rightPlan = rightInlineActive ? buildWzCabPlan(z.rightCabModules, cabClearH, z.rightCabWidth, z.drawerBrand, "П", z.rightCabType === "open") : null;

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

    // Ящики в столешнице и усиливающая планка (царга ЛДСП 16 мм)
    var deskDrSpans = [];
    var deskBoxH = z.deskDrawers > 0 ? (z.deskDrawerH + WZ_THICK) : 0;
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
    var stiffenerH = z.deskStiffener ? z.deskStiffenerH : 0;
    var stiffenerLen = z.deskStiffener ? Math.max(0, kneeSpaceW > 0 ? kneeSpaceW : effDeskW) : 0;
    var lowObstH = Math.max(deskBoxH, (z.deskStiffener && z.deskStiffenerPos !== "back") ? stiffenerH : 0);
    var kneeClearH = deskBotZ - lowObstH;

    var warnings = [];
    if (W - fL - fR < 500) warnings.push({ level: "err", text: "Доборы (" + (fL + fR) + " мм) съедают почти всю ширину стены — проверьте размеры." });
    if (deskClamped) warnings.push({ level: "err", text: "Боковые шкафы (" + (lOcc + rOcc) + " мм) почти не оставляют места под стол (" + Math.max(0, rawDeskW) + " мм)." });
    if (z.deskSupportType === "none" && kneeSpaceW > 1400 && !z.deskStiffener && z.deskDrawers === 0) {
      warnings.push({ level: "warn", text: "Стол без опор с пролётом " + kneeSpaceW + " мм и без усиливающей планки может прогибаться — включите усиливающую планку ЛДСП 16 мм снизу." });
    }
    if (z.deskSupportType === "none" && lOcc === 0 && rOcc === 0 && pedList.length === 0) {
      warnings.push({ level: "warn", text: "Стол без опор и без боковых шкафов/тумб — потребуется крепление на усиленные кронштейны к стене." });
    }
    if (isWin && lOcc > 0 && fL + lOcc > winX0 + 10) warnings.push({ level: "warn", text: (sideLeftActive ? "Боковой шкаф слева" : "Левый пенал") + " заходит на оконный проём на " + (fL + lOcc - winX0) + " мм." });
    if (isWin && rOcc > 0 && W - fR - rOcc < winX1 - 10) warnings.push({ level: "warn", text: (sideRightActive ? "Боковой шкаф справа" : "Правый пенал") + " заходит на оконный проём на " + (winX1 - (W - fR - rOcc)) + " мм." });
    if (isWin && deskTopZ > z.winSillH + 40) warnings.push({ level: "warn", text: "Высота стола (" + deskTopZ + " мм) выше подоконника (" + z.winSillH + " мм) — створки окна могут упираться в столешницу." });
    if (isWin && z.hasRadiator && !z.hasVentGrille) warnings.push({ level: "warn", text: "Под окном есть радиатор, но вентрешётка выключена — тёплый воздух может запираться под столешницей." });
    if (lowObstH > 0 && kneeClearH < 560) warnings.push({ level: "warn", text: "Малый просвет для ног под столешницей (" + kneeClearH + " мм) — для комфортной посадки лучше от 580 мм." });
    if (z.deskDrawers > 0 && kneeSpaceW < z.deskDrawers * 260) warnings.push({ level: "warn", text: "Узкие ящики в столешнице (~" + Math.round(kneeSpaceW / z.deskDrawers) + " мм/шт)." });
    if (z.seats === 2 && minKneePerSeat < 550) warnings.push({ level: "warn", text: "Для 2 рабочих мест мало места под ноги (~" + minKneePerSeat + " мм на место)." });
    else if (z.seats === 1 && kneeSpaceW < 550) warnings.push({ level: "warn", text: "Узкий проём под ноги (" + kneeSpaceW + " мм) — комфортно от 600 мм." });
    if (sidePlan && Math.abs(sidePlan.diffW) >= 2) warnings.push({ level: "warn", text: "Сумма секций бокового шкафа (" + sidePlan.sumW + " мм) отличается от длины основной части (" + sideMainLen + " мм) — нажмите «Выровнять» в редакторе внутренностей." });
    if (leftPlan && Math.abs(leftPlan.diffW) >= 2) warnings.push({ level: "warn", text: "Сумма секций пенала Л (" + leftPlan.sumW + " мм) отличается от ширины пенала (" + z.leftCabWidth + " мм)." });
    if (rightPlan && Math.abs(rightPlan.diffW) >= 2) warnings.push({ level: "warn", text: "Сумма секций пенала П (" + rightPlan.sumW + " мм) отличается от ширины пенала (" + z.rightCabWidth + " мм)." });
    var cMatLdsp = WZ_COUNTER32_MAP[z.counterType] || WZ_COUNTER16_MAP[z.counterType];
    if (cMatLdsp) {
      var cFmtW = getSheetFormat(cMatLdsp, state.prices.wardrobe);
      var maxUsableL = cFmtW.L - 2 * Math.max(0, Number(z.cutTrim) || 10);
      if (effDeskW > maxUsableL) warnings.push({ level: "warn", text: "Длина столешницы (" + effDeskW + " мм) превышает рабочую длину листа " + cFmtW.label + " (" + maxUsableL + " мм) — в раскрое разделена на 2 части (понадобится стык)." });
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
      sideCornerW: sideCornerW, sideMainLen: sideMainLen,
      scOpenCnt: scOpenCnt, scClosedCnt: scClosedCnt,
      sideCornerClosedH: sideCornerClosedH, sideCornerOpenH: sideCornerOpenH,
      sidePlan: sidePlan, leftPlan: leftPlan, rightPlan: rightPlan,
      deskW: effDeskW, deskX0: deskX0, deskX1: deskX1,
      topThick: topThick, deskTopZ: deskTopZ, deskBotZ: deskBotZ, deskD: deskD,
      deskDrSpans: deskDrSpans, deskBoxH: deskBoxH,
      stiffenerH: stiffenerH, stiffenerLen: stiffenerLen, kneeClearH: kneeClearH,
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
    var deskDrFacParts = [];   // Фасады ящиков В СТОЛЕШНИЦЕ (цвет colorDeskDrawers)
    var pedDrFacParts = [];    // Фасады ящиков ТУМБЫ под столом (цвет colorPedDrawers)
    var cabExtDrFacParts = []; // Фасады НАРУЖНЫХ ящиков пеналов/бок. шкафа (цвет colorCabExtDrawers)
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

    function addPlanCabinetParts(planObj, depthMm, isOpenCab, withAnt, plinthFullW) {
      if (!planObj || !planObj.secPlan.length) return;
      var shD = Math.max(150, depthMm - 25);
      var boxD = Math.max(250, Math.min(500, Math.round((depthMm - 100) / 10) * 10));
      var slideGap = (z.drawerBrand === "ball") ? 26 : 42;

      planObj.secPlan.forEach(function(sp) {
        var tag = sp.label;
        // Корпус модуля
        pushPart(bodyParts, "Крышка " + tag, "Кр." + tag, sp.wMm, depthMm, 1, "body", "вдоль ширины");
        if (g.hasBottom) pushPart(bodyParts, "Дно " + tag, "Дно." + tag, sp.wMm, depthMm, 1, "body", "вдоль ширины");
        pushPart(bodyParts, "Боковина " + tag, "Бок." + tag, g.cabClearH, depthMm, 2, "body", "вдоль высоты");

        // Полки (цельные и разделённые стойками ½ / ⅓ + полки под ящиками + полка между штангами)
        if (sp.zones.solidBoardsCount > 0) {
          pushPart(bodyParts, "Полка цельная (" + tag + ")", "Пол." + tag, Math.round(sp.clearW), shD, sp.zones.solidBoardsCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.splitBoardPiecesCount > 0) {
          var fl = sp.shelfSplitCols === 3 ? "⅓" : "½";
          pushPart(bodyParts, "Полка " + fl + " (" + tag + ")", "Пол" + fl + tag, Math.round(sp.halfShelfW), shD, sp.zones.splitBoardPiecesCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.stiles.length > 0) {
          sp.zones.stiles.forEach(function(st) {
            var divH = Math.max(60, Math.round(st.z1 - st.z0));
            pushPart(bodyParts, "Стойка деления полок (" + tag + ")", "Ст." + tag, divH, shD, Math.max(1, st.cols - 1), "divider", "вдоль высоты");
          });
        }
        if (sp.rods >= 2 && sp.zones.rodSepZ != null) {
          pushPart(bodyParts, "Полка межд. штанг (" + tag + ")", "П.шт." + tag, Math.round(sp.clearW), shD, 1, "shelf", "вдоль ширины");
        }

        // Ящики (наружные + внутренние с поддержкой 1–3 в ряду)
        if (sp.drCount > 0) {
          pushPart(bodyParts, "Крышка блока ящиков (" + tag + ")", "Кр.я." + tag, Math.round(sp.clearW), shD, 1, "drawer", "вдоль ширины");
          if (sp.drCols > 1) {
            pushPart(bodyParts, "Стойка между ящиками (" + tag + ")", "С.я." + tag, Math.max(100, Math.round(sp.zones.drH - WZ_THICK)), shD, sp.drCols - 1, "divider", "вдоль высоты");
          }
          var colW = Math.max(140, Math.round(sp.drColClearW));
          if (sp.drExt > 0) {
            var extW = Math.max(100, colW - slideGap);
            pushPart(bodyParts, "Боковина нар. ящика (" + tag + ")", "Б.ня." + tag, boxD, 150, sp.drExt * 2, "drawer", "вдоль глубины");
            pushPart(bodyParts, "Стенка пер./зад. нар. ящ. (" + tag + ")", "С.ня." + tag, Math.max(80, extW - 32), 150, sp.drExt * 2, "drawer", "вдоль ширины");
            var extFacW = Math.max(110, Math.round(sp.wMm / sp.drCols) - 4);
            pushPart(cabExtDrFacParts, "Фасад нар. ящика (" + tag + ")", "Ф.ня." + tag, extFacW, 180, sp.drExt, "facade", "вдоль ширины");
          }
          if (sp.drInt > 0) {
            var intW = Math.max(100, colW - 50 - slideGap);
            pushPart(bodyParts, "Боковина внутр. ящика (" + tag + ")", "Б.вя." + tag, boxD, 140, sp.drInt * 2, "drawer", "вдоль глубины");
            pushPart(bodyParts, "Стенка пер./зад. внутр. ящ. (" + tag + ")", "С.вя." + tag, Math.max(80, intW - 32), 140, sp.drInt * 2, "drawer", "вдоль ширины");
            pushPart(bodyParts, "Фасад внутр. ящика (" + tag + ")", "Ф.вя." + tag, Math.max(100, colW - 54), 160, sp.drInt, "drawer", "вдоль ширины");
            pushPart(bodyParts, "Фальш-планка под петли (" + tag + ")", "Ф.п." + tag, Math.max(180, Math.ceil(sp.drInt / sp.drCols) * 180), 50, 2, "filler", "вдоль высоты");
          }
        }

        // Фасады дверей модуля (укорачиваются, если есть наружные ящики)
        if (!isOpenCab) {
          var dW = Math.max(120, Math.round(sp.wMm / sp.doors) - 4);
          var extRows = sp.drExt > 0 ? Math.ceil(sp.drExt / sp.drCols) : 0;
          var extZoneH = extRows > 0 ? (extRows * 185 + 20) : 0;
          var mainDoorH = Math.max(300, g.mainCabH - extZoneH - 4);
          pushPart(facParts, "Фасад осн. (" + tag + ")", "Фас." + tag, mainDoorH, dW, sp.doors, "facade", "вдоль высоты");
          if (withAnt) {
            pushPart(bodyParts, "Дно антресоли (" + tag + ")", "Д.ан." + tag, sp.wMm, depthMm, 1, "ant", "вдоль ширины");
            pushPart(bodyParts, "Крышка антресоли (" + tag + ")", "К.ан." + tag, sp.wMm, depthMm, 1, "ant", "вдоль ширины");
            pushPart(bodyParts, "Боковина антресоли (" + tag + ")", "Б.ан." + tag, g.innerAntH, depthMm, 2, "ant", "вдоль высоты");
            pushPart(facParts, "Фасад антресоли (" + tag + ")", "Ф.ан." + tag, Math.max(120, g.antH - 4), dW, sp.doors, "facade", "вдоль высоты");
          }
        }
      });

      if (g.hasPlinth && g.plinthH > 0) {
        var pw = plinthFullW || planObj.sumW;
        pushPart(bodyParts, "Цоколь шкафа (" + planObj.secPlan[0].label + ")", "Цоколь", pw, g.plinthH, 1, "plinth", "вдоль ширины");
        pushPart(bodyParts, "Опора цоколя", "Оп.цок.", Math.max(100, depthMm - 50), g.plinthH, Math.max(2, planObj.secPlan.length + 1), "plinth", "вдоль глубины");
      }
    }

    // 1. Прямые пеналы (из редактора внутренностей)
    if (g.leftInlineActive && g.leftPlan) addPlanCabinetParts(g.leftPlan, g.cabD, z.leftCabType === "open", g.hasAnt, g.leftPlan.sumW);
    if (g.rightInlineActive && g.rightPlan) addPlanCabinetParts(g.rightPlan, g.cabD, z.rightCabType === "open", g.hasAnt, g.rightPlan.sumW);

    // 2. Боковой шкаф Г-образно (основная часть из редактора внутренностей + угловая секция с открытыми/закрытыми полками)
    if (z.sideCabEnabled && g.sidePlan) {
      var sD = z.sideCabDepth;
      addPlanCabinetParts(g.sidePlan, sD, false, g.hasAnt, z.sideCabLength);
      if (g.fT > 0) pushPart(bodyParts, "Верхн. планка бок. шкафа", "Доб.БШ", z.sideCabLength, g.fT, 1, "filler", "вдоль ширины");

      if (z.sideCabCornerType !== "none" && g.sideCornerW > 0) {
        var cW = g.sideCornerW;
        var cClearW = Math.max(150, cW - WZ_THICK);
        var cShD = Math.max(180, sD - 25);
        pushPart(bodyParts, "Боковина угл. секции БШ", "Б.угл.БШ", g.mainCabH, sD, 1, "body", "вдоль высоты");
        pushPart(bodyParts, "Крышка угл. секции БШ", "К.угл.БШ", cClearW, sD, 1, "body", "вдоль ширины");
        if (g.hasBottom) pushPart(bodyParts, "Дно угл. секции БШ", "Д.угл.БШ", cClearW, sD, 1, "body", "вдоль ширины");

        if (z.sideCabCornerType === "open_shelves") {
          // Горизонталь на уровне стола
          pushPart(bodyParts, "Крышка нижн. отсека угл. БШ", "К.н.угл", cClearW, sD, 1, "body", "вдоль ширины");
          if (g.scClosedCnt > 0 && g.scOpenCnt > 0) {
            pushPart(bodyParts, "Разделитель закр./откр. угл. БШ", "Р.угл.БШ", cClearW, sD, 1, "ant", "вдоль ширины");
          }
          if (g.scOpenCnt > 1) {
            pushPart(bodyParts, "Открытая полка над столом (БШ)", "П.отк.БШ", cClearW, cShD, g.scOpenCnt - 1, "shelf", "вдоль ширины");
          }
          if (g.scClosedCnt > 1) {
            pushPart(bodyParts, "Полка в закрытом отсеке (БШ)", "П.зак.БШ", cClearW, cShD, g.scClosedCnt - 1, "shelf", "вдоль ширины");
          }
          if (g.scClosedCnt > 0 && g.sideCornerClosedH >= 140) {
            pushPart(facParts, "Фасад закрытых полок угл. БШ", "Ф.з.угл", Math.max(140, g.sideCornerClosedH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
          }
          if (z.sideCabCornerBottomDoor) {
            pushPart(facParts, "Фасад нижн. отсека под столом", "Ф.н.угл", Math.max(200, g.deskBotZ - g.baseH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
          }
        } else {
          pushPart(bodyParts, "Полка угл. секции БШ", "Пол.угл", cClearW, cShD, 4, "shelf", "вдоль ширины");
          pushPart(facParts, "Фасад угл. секции БШ", "Ф.угл", Math.max(300, g.mainCabH - 4), Math.max(150, cW - 4), 1, "facade", "вдоль высоты");
        }
      }
    }

    // 3. Опоры стола (только если ldsp_panel) + усиливающая планка ЛДСП 16 мм снизу столешницы
    var hasLeftSup = g.lOcc > 0 || g.pedList.some(function(p) { return p.side === "left"; });
    var hasRightSup = g.rOcc > 0 || g.pedList.some(function(p) { return p.side === "right"; });
    if (z.deskSupportType === "ldsp_panel") {
      if (!hasLeftSup) pushPart(bodyParts, "Боковая опора стола (левая)", "Оп.ст.Л", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
      if (!hasRightSup) pushPart(bodyParts, "Боковая опора стола (правая)", "Оп.ст.П", g.deskBotZ, Math.max(300, g.deskD - 50), 1, "body", "вдоль высоты");
    }
    if (z.deskStiffener && g.stiffenerLen >= 250) {
      pushPart(bodyParts, "Усиливающая планка под столом (царга 16 мм)", "Царга", Math.min(g.stiffenerLen, 2700), z.deskStiffenerH, 1, "body", "вдоль ширины");
    }

    // 4. Ящики в столешнице (цвет фасадов: colorDeskDrawers)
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
        pushPart(deskDrFacParts, "Фасад ящика в столешнице " + tag, "Ф.я.ст", Math.max(100, cellW - 4), drH + 12, sp.count, "facade", "вдоль ширины");
      });
    }

    // 5. Тумбы под столом (цвет фасадов: colorPedDrawers)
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
      pushPart(pedDrFacParts, "Фасад ящика тумбы " + tag, "Ф.я." + tag, Math.max(100, ped.w - 4), drFacH, drN, "facade", "вдоль ширины");
    });

    // 6. Верхний ярус (режим wall)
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

    // 7. Доборы
    if (g.fL > 0) pushPart(bodyParts, "Добор левый (фальш)", "Доб.Л", g.cabTotalH, g.fL, 1, "filler", "вдоль высоты");
    if (g.fR > 0) pushPart(bodyParts, "Добор правый (фальш)", "Доб.П", g.cabTotalH, g.fR, 1, "filler", "вдоль высоты");
    if (g.fT > 0) pushPart(bodyParts, "Добор верхний (к потолку)", "Доб.В", g.W, g.fT, 1, "filler", "вдоль ширины");

    // 8. Столешница ЛДСП 16 мм или 32 мм
    var cMatKey = WZ_COUNTER32_MAP[z.counterType] || WZ_COUNTER16_MAP[z.counterType];
    var isC16 = !!WZ_COUNTER16_MAP[z.counterType];
    var counter16InBody = isC16 && wzBrandOf(cMatKey) === wzBrandOf(z.bodyMat) && z.colorCounter === z.colorBody;
    if (cMatKey && g.deskW > 0) {
      var cFmt = getSheetFormat(cMatKey, state.prices.wardrobe);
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
      deskDrFacParts: deskDrFacParts,
      pedDrFacParts: pedDrFacParts,
      cabExtDrFacParts: cabExtDrFacParts,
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
    function sumA(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }

    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(z.facadeMat) >= 0;
    var isCounter16 = !!WZ_COUNTER16_MAP[z.counterType];
    var isCounter32 = !!WZ_COUNTER32_MAP[z.counterType];
    var cMat16Key = isCounter16 ? WZ_COUNTER16_MAP[z.counterType] : null;
    var cMat32Key = isCounter32 ? WZ_COUNTER32_MAP[z.counterType] : null;
    var cBrand = (cMat16Key || cMat32Key) ? wzBrandOf(cMat16Key || cMat32Key) : null;
    var bodyBrand = wzBrandOf(z.bodyMat);
    var facBrand = facIsLdsp ? wzBrandOf(z.facadeMat) : null;

    function sheetsWhole(grp, theoArea, fmtInfo) {
      if (theoArea <= 0 && (!grp || grp.partsCount === 0)) return { theoSheets: 0, mapSheets: 0, used: 0 };
      var theoSheets = Math.max(1, Math.ceil((theoArea * wasteMult) / fmtInfo.area));
      var mapSheets = grp ? Math.max(1, grp.sheetCount + (grp.unplaced.length > 0 ? Math.ceil((grp.unplacedArea * wasteMult) / fmtInfo.area) : 0)) : theoSheets;
      return { theoSheets: theoSheets, mapSheets: mapSheets, used: useCutInPrice ? mapSheets : theoSheets };
    }

    // Единое объединение всех деталей ЛДСП по фактическому листу (бренд + декор)
    // Для древесных декоров (Дуб натуральный / тёмный) автоматически применяется *_wood,
    // чтобы не допустить поворот поперёк текстуры и не плодить лишние листы!
    var sheetPools = {};
    var sheetPoolOrder = [];
    var standalonePoolsCount = 0;
    var standaloneSheetsSum = 0;
    var warningsOut = g.warnings.slice();

    function addPool(roleKey, roleLabel, brand, colKey, matKey, partsArr) {
      if (!partsArr || !partsArr.length) return;
      var pArea = sumA(partsArr);
      var pFmt = getSheetFormat(matKey, wp);
      standalonePoolsCount++;
      var poolOwnSheets = Math.max(1, Math.ceil((pArea * wasteMult) / pFmt.area));
      standaloneSheetsSum += poolOwnSheets;
      var pk = brand + "::" + colKey;
      if (!sheetPools[pk]) {
        sheetPools[pk] = {
          poolKey: pk, brand: brand, colKey: colKey, matKey: matKey,
          parts: [], roleKeys: [], roleLabels: [], indSheetsSum: 0
        };
        sheetPoolOrder.push(pk);
      } else {
        sheetPools[pk].matKey = wzMergeMatKey(sheetPools[pk].matKey, matKey, colKey);
      }
      sheetPools[pk].parts = sheetPools[pk].parts.concat(partsArr);
      sheetPools[pk].indSheetsSum += poolOwnSheets;
      if (sheetPools[pk].roleKeys.indexOf(roleKey) < 0) sheetPools[pk].roleKeys.push(roleKey);
      if (sheetPools[pk].roleLabels.indexOf(roleLabel) < 0) sheetPools[pk].roleLabels.push(roleLabel);
    }

    // Корпус
    addPool("body", "корпус", bodyBrand, z.colorBody, z.bodyMat, pList.bodyParts);
    // Основные фасады (если ЛДСП)
    var nonLdspFacParts = [];
    if (facIsLdsp) {
      addPool("facade", "фасад", facBrand, z.colorFacade, z.facadeMat, pList.facParts);
    } else {
      nonLdspFacParts = pList.facParts.slice();
    }
    // Столешница ЛДСП 16 мм (сразу участвует в общем пуле по бренду и цвету!)
    if (isCounter16 && pList.counterLayerParts.length > 0) {
      addPool("counter16", "столешн. 16 мм", cBrand, z.colorCounter, cMat16Key, pList.counterLayerParts);
    }

    // Фасады ящиков: сначала проверяем, совпадает ли цвет с корпусом/фасадом/столешницей 16 мм или 32 мм
    var counter32DrawerExtras = [];
    var counter32DrawerLabels = [];
    function routeDrawerPool(roleKey, roleLabel, partsArr, colKey) {
      if (!partsArr || !partsArr.length) return;
      if (!facIsLdsp) { nonLdspFacParts = nonLdspFacParts.concat(partsArr); return; }
      var dMat = wzResolveDrawerMat(z.facadeMat, colKey);
      // Если совпадает с body/facade/counter16 по бренду+цвету -> в общий пул (автообъединение!)
      var matchesPool = (bodyBrand === facBrand && colKey === z.colorBody) ||
                        (colKey === z.colorFacade) ||
                        (isCounter16 && cBrand === facBrand && colKey === z.colorCounter);
      if (matchesPool) {
        addPool(roleKey, roleLabel, facBrand, colKey, dMat, partsArr);
      } else if (isCounter32 && cBrand === facBrand && colKey === z.colorCounter) {
        // Совпадает со столешницей 32 мм: попробуем уложить в свободный деловой остаток листов 32 мм!
        counter32DrawerExtras = counter32DrawerExtras.concat(partsArr);
        if (counter32DrawerLabels.indexOf(roleLabel) < 0) counter32DrawerLabels.push(roleLabel);
        standalonePoolsCount++;
        standaloneSheetsSum += 1;
      } else {
        addPool(roleKey, roleLabel, facBrand, colKey, dMat, partsArr);
      }
    }
    routeDrawerPool("desk_dr", "ящ. в столешн.", pList.deskDrFacParts, z.colorDeskDrawers);
    routeDrawerPool("ped_dr", "ящ. тумбы", pList.pedDrFacParts, z.colorPedDrawers);
    routeDrawerPool("cab_ext_dr", "нар. ящ. шкафов", pList.cabExtDrFacParts, z.colorCabExtDrawers);

    // Предупреждение, если один и тот же цвет выбран в разных брендах ЛДСП (Увадрев vs Эггер)
    var brandsByColor = {};
    sheetPoolOrder.forEach(function(pk) {
      var pl = sheetPools[pk];
      if (!brandsByColor[pl.colKey]) brandsByColor[pl.colKey] = [];
      if (brandsByColor[pl.colKey].indexOf(pl.brand) < 0) brandsByColor[pl.colKey].push(pl.brand);
    });
    if (isCounter32) {
      if (!brandsByColor[z.colorCounter]) brandsByColor[z.colorCounter] = [];
      if (brandsByColor[z.colorCounter].indexOf(cBrand) < 0) brandsByColor[z.colorCounter].push(cBrand);
    }
    Object.keys(brandsByColor).forEach(function(ck) {
      if (brandsByColor[ck].length > 1) {
        warningsOut.push({
          level: "warn",
          text: "Цвет «" + getWzDecor(ck).name + "» указан в разных брендах ЛДСП (Увадрев и Эггер) — листы разделены. Выберите один бренд, чтобы объединить раскрой и сэкономить лист."
        });
      }
    });

    var cutGroups = [];
    var extraDrawerColorSheets = 0;
    var counterSheets16 = 0, counterSheets32 = 0;
    var counter16MergedIntoBody = false;

    // 1. Раскрой и смета объединённых пулов ЛДСП (СТРОГО целые листы)
    var actualSheetsSum = 0;
    sheetPoolOrder.forEach(function(pk) {
      var pl = sheetPools[pk];
      var pFmt = getSheetFormat(pl.matKey, wp);
      var pArea = sumA(pl.parts);
      var colName = getWzDecor(pl.colKey).name;
      var hasBody = pl.roleKeys.indexOf("body") >= 0;
      var hasFac = pl.roleKeys.indexOf("facade") >= 0;
      var hasC16 = pl.roleKeys.indexOf("counter16") >= 0;
      var isPureDrawerExtra = !hasBody && !hasFac && !hasC16;
      if (hasC16 && hasBody) counter16MergedIntoBody = true;

      var packed = packSheets2D(pl.parts, pl.matKey, pFmt, kerf, trim, grainMode);
      var titleParts = [];
      if (hasBody) titleParts.push("Корпус");
      if (hasFac) titleParts.push("фасад");
      if (hasC16) titleParts.push("столешн. 16 мм");
      pl.roleLabels.forEach(function(rl) {
        if (rl !== "корпус" && rl !== "фасад" && rl !== "столешн. 16 мм") titleParts.push(rl);
      });
      var capTitle = titleParts.join(" + ");
      capTitle = capTitle.charAt(0).toUpperCase() + capTitle.slice(1);
      if (isPureDrawerExtra) capTitle = "Фасады ящиков (" + titleParts.join(" + ") + ")";
      packed.groupTitle = capTitle + " (" + colName + ")";
      packed.groupKey = hasBody && hasFac ? "combined" : (hasBody ? "body" : (hasC16 ? "counter16" : (hasFac ? "facade" : ("drfac_" + pl.colKey))));

      var sObj = sheetsWhole(packed, pArea, pFmt);
      actualSheetsSum += sObj.used;
      if (pl.roleKeys.length > 1) {
        var indSheets = pl.indSheetsSum || pl.roleKeys.length;
        packed.mergedNote = "объединено (" + pl.roleKeys.length + " гр." + (indSheets > sObj.used ? (" · −" + (indSheets - sObj.used) + " л.") : "") + ")";
      }
      cutGroups.push(packed);

      if (hasC16 && !hasBody && !hasFac) counterSheets16 = sObj.used;
      if (isPureDrawerExtra) extraDrawerColorSheets += sObj.used;

      var lineTitle;
      if (isPureDrawerExtra) {
        lineTitle = "ЛДСП фасады ящиков — отд. цвет «" + colName + "» (" + titleParts.join(", ") + ")";
      } else if (hasC16 && !hasBody && !hasFac) {
        lineTitle = "Столешница ЛДСП 16 мм" + (pl.roleKeys.length > 1 ? (" + " + titleParts.slice(1).join(", ")) : "") + " (" + pFmt.label + ", " + colName + ")";
      } else if (hasBody && hasFac) {
        lineTitle = "ЛДСП корпус + фасад" + (hasC16 ? " + столешн. 16 мм" : "") + " (" + pFmt.label + ", " + colName + ")";
      } else if (hasBody) {
        lineTitle = "ЛДСП корпус" + (pl.roleKeys.length > 1 ? (" + " + titleParts.slice(1).join(", ")) : "") + " (" + pFmt.label + ", " + colName + ")";
      } else {
        lineTitle = "ЛДСП фасад" + (pl.roleKeys.length > 1 ? (" + " + titleParts.slice(1).join(", ")) : "") + " (" + pFmt.label + ", " + colName + ")";
      }
      add(
        lineTitle,
        sObj.used + " л. (" + (pArea * wasteMult).toFixed(2) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sObj.mapSheets + " л.") + ")",
        sObj.used * wp[pl.matKey]
      );
    });

    // Не-ЛДСП фасады (плёнка / эмаль / стекло)
    if (!facIsLdsp && nonLdspFacParts.length > 0) {
      var nfArea = sumA(nonLdspFacParts);
      if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(z.facadeMat) >= 0) {
        add("Фасад (" + getWardrobeMatRu(z.facadeMat) + ")", nfArea.toFixed(2) + " м²", Math.round(nfArea * wp[z.facadeMat]));
      } else if (z.facadeMat === "glass_plain" || z.facadeMat === "glass_rib") {
        add("Фасад (" + getWardrobeMatRu(z.facadeMat) + ")", nfArea.toFixed(2) + " м²", Math.round(nfArea * wp[z.facadeMat]));
        var perimM = nonLdspFacParts.reduce(function(s, pt) { return s + 2 * ((pt.l + pt.w) / 1000); }, 0);
        add("Металл. профиль фасада", perimM.toFixed(2) + " м", Math.round(perimM * wp.profilePerM));
      }
    }

    // 2. Столешница ЛДСП 32 мм (2×16 мм, минимум 2 целых листа) + подкладка совпадающих по цвету ящиков в её остаток!
    if (isCounter32) {
      var cMatKey = cMat32Key;
      var cFmt = getSheetFormat(cMatKey, wp);
      var l1Parts = pList.counterLayerParts.map(function(pt) {
        return { name: pt.name + " [слой 1]", short: pt.short + ".1", l: pt.l, w: pt.w, cat: "counter32", grainNote: pt.grainNote };
      });
      var l2Parts = pList.counterLayerParts.map(function(pt) {
        return { name: pt.name + " [слой 2]", short: pt.short + ".2", l: pt.l, w: pt.w, cat: "counter32", grainNote: pt.grainNote };
      });
      var cPack1 = packSheets2D(l1Parts, cMatKey, cFmt, kerf, trim, grainMode);
      var cPack2 = packSheets2D(l2Parts, cMatKey, cFmt, kerf, trim, grainMode);
      var layerTheoSh = Math.max(1, Math.ceil((pList.counterLayerArea * wasteMult) / cFmt.area));
      var layerMapSh = Math.max(1, cPack1.sheetCount + (cPack1.unplaced.length > 0 ? Math.ceil((cPack1.unplacedArea * wasteMult) / cFmt.area) : 0));
      var usedPerLayer = useCutInPrice ? layerMapSh : layerTheoSh;
      counterSheets32 = usedPerLayer * 2;
      actualSheetsSum += counterSheets32;
      standaloneSheetsSum += counterSheets32;

      var cPack1Note = "";
      var cPack2Note = "";
      var overflowC32 = [];
      if (counter32DrawerExtras.length > 0) {
        var fit1 = tryPackPartsIntoExistingSheets(l1Parts, cPack1, counter32DrawerExtras, cMatKey, cFmt, kerf, trim, grainMode);
        cPack1 = fit1.pack;
        if (fit1.placedExtra.length > 0) cPack1Note = "в ост. доложены " + counter32DrawerLabels.join(", ") + " (" + fit1.placedExtra.length + " дет.)";
        overflowC32 = fit1.overflow;
        if (overflowC32.length > 0) {
          var fit2 = tryPackPartsIntoExistingSheets(l2Parts, cPack2, overflowC32, cMatKey, cFmt, kerf, trim, grainMode);
          cPack2 = fit2.pack;
          if (fit2.placedExtra.length > 0) cPack2Note = "в ост. доложены ящ. (" + fit2.placedExtra.length + " дет.)";
          overflowC32 = fit2.overflow;
        }
      }

      cPack1.groupTitle = "Столешница 32 мм — слой 1 (верх, 16 мм)" + (cPack1Note ? " + ящ." : "");
      cPack1.groupKey = "counter32_1";
      if (cPack1Note) cPack1.mergedNote = cPack1Note;
      cPack2.groupTitle = "Столешница 32 мм — слой 2 (низ, 16 мм)" + (cPack2Note ? " + ящ." : "");
      cPack2.groupKey = "counter32_2";
      if (cPack2Note) cPack2.mergedNote = cPack2Note;
      cutGroups.push(cPack1, cPack2);

      add(
        "Столешница ЛДСП 32 мм (" + cFmt.label + ", склейка 2×16 мм)",
        counterSheets32 + " л. (2×" + usedPerLayer + " л., " + (pList.counterLayerArea * 2).toFixed(2) + " м²)",
        counterSheets32 * wp[cMatKey]
      );
      add("↳ Склейка 2 листов 16 мм → толщина 32 мм · " + getWzDecor(z.colorCounter).name, g.deskW + "×" + g.effTopDepth + " мм", 0);

      if (counter32DrawerExtras.length > 0 && overflowC32.length === 0) {
        add("↳ Фасады ящиков (" + counter32DrawerLabels.join(", ") + " · «" + getWzDecor(z.colorCounter).name + "»): в остаток столешницы 32 мм (экономия 1 л.)", counter32DrawerExtras.length + " дет.", 0);
      } else if (overflowC32.length > 0) {
        var ovArea = sumA(overflowC32);
        var ovPack = packSheets2D(overflowC32, cMatKey, cFmt, kerf, trim, grainMode);
        ovPack.groupTitle = "Фасады ящиков (не влезло в ост. 32 мм · " + getWzDecor(z.colorCounter).name + ")";
        ovPack.groupKey = "drfac_c32_ov";
        cutGroups.push(ovPack);
        var sOv = sheetsWhole(ovPack, ovArea, cFmt);
        extraDrawerColorSheets += sOv.used;
        actualSheetsSum += sOv.used;
        add(
          "ЛДСП фасады ящиков — доп. к столешнице 32 мм «" + getWzDecor(z.colorCounter).name + "»",
          sOv.used + " л. (" + (ovArea * wasteMult).toFixed(2) + " м²)",
          sOv.used * wp[cMatKey]
        );
      }
    } else if (z.counterType === "skif38") {
      var wzDepth = g.deskTotalD || g.deskD || 600;
      var topOpt = (wzDepth > 650 && typeof calcCountertop38ForDepth === "function")
        ? calcCountertop38ForDepth([{ len: g.deskW }], COUNTERTOP_META.skif38, kex, wzDepth)
        : null;
      if (!topOpt || !topOpt.matchedWide) {
        topOpt = optimizeLinearCut([{ len: g.deskW }], kex.top1500, kex.top3000, kex.top4200, false);
      }
      add("Столешница «Скиф» 38 мм (" + (g.deskW / 1000).toFixed(2) + " м" + (topOpt.matchedWide ? (", гл. " + topOpt.depthUsed) : "") + ")", topOpt.desc, topOpt.cost);
    } else if (String(z.counterType).indexOf("compact12_") === 0) {
      var ser = z.counterType.replace("compact12_", "");
      var c12Opt = optimizeCompact12Cut([{ len: g.deskW }], ser, kex, false);
      add(WZ_COUNTER_LABELS[z.counterType] + " (" + (g.deskW / 1000).toFixed(2) + " м)", c12Opt.desc, c12Opt.cost);
    } else if (z.counterType === "stone") {
      var stRate = Number(kex.stonePerM) || 25000, lenM = g.deskW / 1000;
      add("Столешница искусственный камень", lenM.toFixed(2) + " м × " + fmt(stRate).replace(" ₽", "") + " ₽", Math.round(lenM * stRate));
    }

    // 3. Опоры стола и шкафов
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
    function countPlanHinges(planObj, isOpen) {
      if (!planObj || isOpen) return;
      var perD = g.mainCabH >= 2200 ? 5 : (g.mainCabH >= 1500 ? 4 : 3);
      planObj.secPlan.forEach(function(sp) {
        totalHinges += sp.doors * perD;
        ptoDoors += sp.doors;
        if (g.hasAnt) { totalHinges += sp.doors * 2; ptoDoors += sp.doors; }
      });
    }
    if (g.leftInlineActive) countPlanHinges(g.leftPlan, z.leftCabType === "open");
    if (g.rightInlineActive) countPlanHinges(g.rightPlan, z.rightCabType === "open");
    if (z.sideCabEnabled) {
      countPlanHinges(g.sidePlan, false);
      if (z.sideCabCornerType === "open_shelves") {
        if (g.scClosedCnt > 0 && g.sideCornerClosedH >= 140) {
          totalHinges += (g.sideCornerClosedH >= 900 ? 3 : 2);
          ptoDoors += 1;
        }
        if (z.sideCabCornerBottomDoor) { totalHinges += 2; ptoDoors += 1; }
      } else if (z.sideCabCornerType === "closed") {
        totalHinges += (g.mainCabH >= 2200 ? 5 : (g.mainCabH >= 1500 ? 4 : 3));
        ptoDoors += 1;
      }
    }
    if (!g.isWin && (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf")) {
      var uSecCnt = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
      var uSecW = Math.floor(g.deskW / uSecCnt);
      var uDoorsTot = uSecCnt * (uSecW > 550 ? 2 : 1);
      totalHinges += uDoorsTot * (g.upCabsH >= 900 ? 3 : 2);
      ptoDoors += uDoorsTot;
    }
    if (totalHinges > 0) add("Петли распашных дверей (" + (isGl ? "стекло" : "ЛДСП") + ")", totalHinges + " шт", totalHinges * hRate);
    if (z.opening === "push" && ptoDoors > 0) {
      var ptoRate = Number(wp.pushToOpen) || 350;
      add("Толкатели Push-to-Open", ptoDoors + " шт", ptoDoors * ptoRate);
    }

    // 5. Ящики (из планов пеналов/бок. шкафа + тумбы + в столешнице)
    var drExtTotal = (g.leftPlan ? g.leftPlan.totalDrExt : 0) + (g.rightPlan ? g.rightPlan.totalDrExt : 0) + (g.sidePlan ? g.sidePlan.totalDrExt : 0);
    var drIntTotal = (g.leftPlan ? g.leftPlan.totalDrInt : 0) + (g.rightPlan ? g.rightPlan.totalDrInt : 0) + (g.sidePlan ? g.sidePlan.totalDrInt : 0);
    var drPedTotal = g.pedList.length * z.pedestalDrawers;
    var drDeskTotal = g.deskDrSpans.reduce(function(s, sp) { return s + sp.count; }, 0);
    var totalDrawers = drExtTotal + drIntTotal + drPedTotal + drDeskTotal;
    if (totalDrawers > 0) {
      var dRate = z.drawerBrand === "blum" ? (Number(kex.drawerBlum) || 9000) : (z.drawerBrand === "ball" ? (Number(wp.drawerBall) || 500) : (Number(wp.drawerFirmax) || 2500));
      var dName = z.drawerBrand === "blum" ? "Blum" : (z.drawerBrand === "ball" ? "шариковые" : "Firmax скрыт. монтажа");
      var dParts = [];
      if (drDeskTotal > 0) dParts.push("в столешн.: " + drDeskTotal);
      if (drPedTotal > 0) dParts.push("тумбы: " + drPedTotal);
      if (drExtTotal > 0) dParts.push("шкафы нар.: " + drExtTotal);
      if (drIntTotal > 0) dParts.push("шкафы внутр.: " + drIntTotal);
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
      if (!g.isWin && (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf")) hdfArea += (g.deskW * g.upCabsH) / 1e6;
      if (hdfArea > 0) add("Задняя стенка ХДФ", hdfArea.toFixed(2) + " м²", Math.round(hdfArea * wp.hdfPerM2));
    }

    // Справочные строки
    var colLine = "корп. «" + getWzDecor(z.colorBody).name + "» · фас. «" + getWzDecor(z.colorFacade).name + "» · стол «" + getWzDecor(z.colorCounter).name + "»";
    if (z.colorDeskDrawers !== z.colorFacade) colLine += " · ящ.стола «" + getWzDecor(z.colorDeskDrawers).name + "»";
    if (z.colorPedDrawers !== z.colorFacade) colLine += " · ящ.тумбы «" + getWzDecor(z.colorPedDrawers).name + "»";
    if (z.colorCabExtDrawers !== z.colorFacade) colLine += " · ящ.шкаф. «" + getWzDecor(z.colorCabExtDrawers).name + "»";
    colLine += " · металл «" + getWzMetal(z.colorMetal).name + "»";
    add("↳ Цвета: " + colLine, "декоры", 0);
    add("↳ Стол: " + g.deskW + "×" + g.effTopDepth + " мм (толщ. " + g.topThick + " мм, опора: " + WZ_SUPPORT_LABELS[z.deskSupportType] + (z.deskStiffener ? (", царга " + z.deskStiffenerH + " мм") : "") + ")", "под ноги " + g.kneeSpaceW + " мм", 0);
    if (z.sideCabEnabled && z.sideCabCornerType === "open_shelves") {
      add("↳ Угловая секция БШ над столом: " + g.scOpenCnt + " откр. + " + g.scClosedCnt + " закр. полок" + (z.sideCabCornerBottomDoor ? " + дверца снизу" : ""), "в раскрое", 0);
    }
    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%" + (cg.unplaced.length ? ", не влезло " + cg.unplaced.length : "") + ")";
    }).join(" · ");
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0) + " дет.", 0);

    var adj = applyCustomExtrasDiscountMount(z, lines, total);
    var savedSheets = Math.max(0, standaloneSheetsSum - actualSheetsSum);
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
      warnings: warningsOut,
      facIsLdsp: facIsLdsp,
      isCounter16: isCounter16,
      isCounter32: isCounter32,
      counterSheets16: counterSheets16,
      counterSheets32: counterSheets32,
      counter16InBody: counter16MergedIntoBody,
      extraDrawerColorSheets: extraDrawerColorSheets,
      savedSheets: savedSheets,
      totalDrawers: totalDrawers,
      drDeskTotal: drDeskTotal,
      drPedTotal: drPedTotal,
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
      b.textContent = totSh + " л. · " + totPt + " дет." + (res.savedSheets > 0 ? (" · экон. " + res.savedSheets + " л.") : "");
      b.className = "acc-badge on";
    }
  }

  function buildWzWoodDefs(uidPref, mapObj) {
    var parts = [];
    Object.keys(mapObj).forEach(function(k) {
      var dec = mapObj[k];
      if (!dec || !dec.wood) return;
      var lineC = dec.dark ? "#2c1a0e" : "#8c6239";
      parts.push('<pattern id="' + uidPref + k + '" width="20" height="10" patternUnits="userSpaceOnUse"><rect width="20" height="10" fill="' + dec.fill + '"/><path d="M0 2.5 Q10 1.4 20 2.5 M0 6.5 Q10 7.6 20 6.5 M0 9.5 L20 9.5" stroke="' + lineC + '" stroke-width="0.6" stroke-opacity="0.32" fill="none"/></pattern>');
    });
    return parts.length ? ('<defs>' + parts.join("") + '</defs>') : "";
  }

  function renderWorkzoneSvg(z, res) {
    var fBox = document.getElementById("zSvgFacade");
    var pBox = document.getElementById("zSvgPlan");
    var sBox = document.getElementById("zSvgSection");
    var sideBox = document.getElementById("zSvgSide");
    var inBox = document.getElementById("zSvgInner");
    if (!fBox || !pBox || !sBox) return;
    var g = res.geo;

    var decBody = getWzDecor(z.colorBody);
    var decFac = getWzDecor(z.colorFacade);
    var decCnt = getWzDecor(z.colorCounter);
    var decDeskDr = getWzDecor(z.colorDeskDrawers);
    var decPedDr = getWzDecor(z.colorPedDrawers);
    var decCabDr = getWzDecor(z.colorCabExtDrawers);
    var decMet = getWzMetal(z.colorMetal);
    var decMap = { Body: decBody, Fac: decFac, Cnt: decCnt, DDr: decDeskDr, PDr: decPedDr, CDr: decCabDr };
    function fillOf(pref, key) { var d = decMap[key]; return d && d.wood ? ("url(#" + pref + key + ")") : (d ? d.fill : "#f8fafc"); }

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

    var f = ['<svg viewBox="0 0 ' + sw + ' ' + sh.toFixed(0) + '" width="' + sw + '" height="' + sh.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzf", decMap)];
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

    if (g.fL > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fL * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
    if (g.fR > 0) f.push('<rect x="' + (xM(g.W - g.fR)).toFixed(1) + '" y="' + zY(g.usableH).toFixed(1) + '" width="' + Math.max(2, g.fR * sc).toFixed(1) + '" height="' + (g.usableH * sc).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
    if (g.fT > 0) f.push('<rect x="' + fx.toFixed(1) + '" y="' + y0 + '" width="' + wPx.toFixed(1) + '" height="' + Math.max(2.5, g.fT * sc).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');

    function drawSideCabProfile(xStart, depthMm) {
      var cx = xM(xStart), cw = depthMm * sc;
      var topY = zY(g.usableH), botY = zY(g.baseH);
      if (g.hasPlinth) f.push('<rect x="' + cx.toFixed(1) + '" y="' + botY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (fY - botY).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (cx + 4).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (cx + cw - 7.5).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      f.push('<rect x="' + cx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (botY - topY).toFixed(1) + '" fill="' + fillOf("wzf", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="1.2"/>');
      if (z.sideCabCornerType === "open_shelves") {
        var yClosedB = zY(g.usableH - g.sideCornerClosedH);
        var yDeskT = zY(g.deskTopZ), yDeskB = zY(g.deskBotZ);
        if (g.scClosedCnt > 0 && yClosedB > topY + 3) {
          f.push('<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + (topY + 1).toFixed(1) + '" width="' + Math.max(4, cw - 3).toFixed(1) + '" height="' + Math.max(5, yClosedB - topY - 2).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
        }
        if (g.scOpenCnt > 0 && yDeskT > yClosedB + 4) {
          f.push('<rect x="' + (cx + 2).toFixed(1) + '" y="' + yClosedB.toFixed(1) + '" width="' + Math.max(4, cw - 4).toFixed(1) + '" height="' + (yDeskT - yClosedB).toFixed(1) + '" fill="#ffffff" fill-opacity="0.3" stroke="' + decBody.stroke + '" stroke-width="0.8"/>');
          for (var ks = 1; ks < g.scOpenCnt; ks++) {
            var sy = yClosedB + ((yDeskT - yClosedB) * ks) / g.scOpenCnt;
            f.push('<line x1="' + (cx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (cx + cw - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1.3"/>');
          }
        }
        if (z.sideCabCornerBottomDoor) {
          f.push('<rect x="' + (cx + 1.5).toFixed(1) + '" y="' + yDeskB.toFixed(1) + '" width="' + Math.max(4, cw - 3).toFixed(1) + '" height="' + Math.max(6, botY - yDeskB - 1).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
        }
      }
      f.push('<text x="' + (cx + cw / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">БШ ' + depthMm + '</text>');
    }
    if (g.sideLeftActive) drawSideCabProfile(g.fL, z.sideCabDepth);
    if (g.sideRightActive) drawSideCabProfile(g.W - g.fR - z.sideCabDepth, z.sideCabDepth);

    function drawInlineCabPlan(xStart, planObj, isOpen) {
      if (!planObj) return;
      var topY = zY(g.usableH), antBotY = zY(g.baseH + g.mainCabH), botY = zY(g.baseH);
      var totalWpx = planObj.sumW * sc;
      var cx0 = xM(xStart);
      if (g.hasPlinth) f.push('<rect x="' + (cx0 + 1).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="' + Math.max(4, totalWpx - 2).toFixed(1) + '" height="' + (fY - botY).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (cx0 + 4).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (cx0 + totalWpx - 7.5).toFixed(1) + '" y="' + botY.toFixed(1) + '" width="3.5" height="' + (fY - botY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      planObj.secPlan.forEach(function(sp) {
        var cx = xM(xStart + sp.xMm), cw = sp.wMm * sc;
        f.push('<rect x="' + cx.toFixed(1) + '" y="' + antBotY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (botY - antBotY).toFixed(1) + '" fill="' + (isOpen ? fillOf("wzf", "Body") : fillOf("wzf", "Fac")) + '" stroke="' + (isOpen ? decBody.stroke : decFac.stroke) + '" stroke-width="1.15"/>');
        if (isOpen) {
          for (var k = 1; k <= Math.max(1, sp.shelves); k++) {
            var sy = antBotY + ((botY - antBotY) * k) / (sp.shelves + 1);
            f.push('<line x1="' + (cx + 2).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (cx + cw - 2).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1"/>');
          }
        } else {
          var extRows = sp.drExt > 0 ? Math.ceil(sp.drExt / sp.drCols) : 0;
          var extZone = extRows > 0 ? Math.min((botY - antBotY) * 0.55, (extRows * 185 + 20) * sc) : 0;
          var doorBot = botY - extZone;
          for (var dk = 1; dk < sp.doors; dk++) {
            var dxL = cx + (cw * dk) / sp.doors;
            f.push('<line x1="' + dxL.toFixed(1) + '" y1="' + antBotY.toFixed(1) + '" x2="' + dxL.toFixed(1) + '" y2="' + doorBot.toFixed(1) + '" stroke="' + decFac.stroke + '" stroke-width="0.9"/>');
          }
          if (z.opening === "handles" && cw >= 14) {
            var hx = sp.doors > 1 ? (cx + cw / 2 - 4) : (cx + cw - 5);
            f.push('<line x1="' + hx.toFixed(1) + '" y1="' + (doorBot - 36).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (doorBot - 10).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.8" stroke-linecap="round"/>');
          }
          if (sp.drExt > 0) {
            var rowH = extZone / extRows;
            var remE = sp.drExt;
            for (var er = 0; er < extRows; er++) {
              var colsR = Math.min(sp.drCols, remE); remE -= colsR;
              var colW = cw / colsR;
              var dy = doorBot + er * rowH;
              for (var ec = 0; ec < colsR; ec++) {
                var ex = cx + ec * colW;
                f.push('<rect x="' + (ex + 0.8).toFixed(1) + '" y="' + (dy + 0.7).toFixed(1) + '" width="' + Math.max(4, colW - 1.6).toFixed(1) + '" height="' + Math.max(4, rowH - 1.4).toFixed(1) + '" fill="' + fillOf("wzf", "CDr") + '" stroke="' + decCabDr.stroke + '" stroke-width="0.95"/>');
                if (z.opening === "handles") f.push('<line x1="' + (ex + colW * 0.34).toFixed(1) + '" y1="' + (dy + rowH * 0.52).toFixed(1) + '" x2="' + (ex + colW * 0.66).toFixed(1) + '" y2="' + (dy + rowH * 0.52).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
              }
            }
          }
          if (sp.drInt > 0) {
            var intRows = Math.ceil(sp.drInt / sp.drCols);
            var intZone = Math.min(doorBot - antBotY - 12, intRows * 165 * sc);
            var intTop = doorBot - intZone - 3;
            for (var ir = 0; ir < intRows; ir++) {
              var iy = intTop + (intZone * ir) / intRows;
              f.push('<rect x="' + (cx + 4).toFixed(1) + '" y="' + (iy + 1).toFixed(1) + '" width="' + Math.max(4, cw - 8).toFixed(1) + '" height="' + Math.max(3.5, intZone / intRows - 2).toFixed(1) + '" fill="none" stroke="' + decBody.stroke + '" stroke-width="0.8" stroke-dasharray="2.5,2"/>');
            }
          }
        }
        if (g.hasAnt) f.push('<rect x="' + cx.toFixed(1) + '" y="' + topY.toFixed(1) + '" width="' + cw.toFixed(1) + '" height="' + (antBotY - topY).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
      });
      if (totalWpx >= 24) f.push('<text x="' + (cx0 + totalWpx / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">' + planObj.sumW + '</text>');
    }
    if (g.leftInlineActive) drawInlineCabPlan(g.fL, g.leftPlan, z.leftCabType === "open");
    if (g.rightInlineActive) drawInlineCabPlan(g.W - g.fR - z.rightCabWidth, g.rightPlan, z.rightCabType === "open");

    // Верхний ярус над столом (режим wall)
    if (!g.isWin && g.deskW > 0) {
      var ux = xM(g.deskX0), uw = g.deskW * sc;
      if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
        var uyT = zY(g.upTopZ), uyB = zY(g.upBotZ);
        var uSec = Math.max(1, Math.min(4, Math.ceil(g.deskW / 800)));
        for (var u = 0; u < uSec; u++) {
          var sx0 = ux + (uw * u) / uSec;
          f.push('<rect x="' + (sx0 + 0.5).toFixed(1) + '" y="' + uyT.toFixed(1) + '" width="' + Math.max(4, uw / uSec - 1).toFixed(1) + '" height="' + Math.max(6, uyB - uyT).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
        }
        if (z.upperLed) f.push('<line x1="' + (ux + 3).toFixed(1) + '" y1="' + (uyB + 2).toFixed(1) + '" x2="' + (ux + uw - 3).toFixed(1) + '" y2="' + (uyB + 2).toFixed(1) + '" stroke="#f59e0b" stroke-width="2.5"/>');
      }
      if ((g.upMode === "open_shelves" || g.upMode === "cabs_and_shelf") && g.upShelves > 0) {
        var shBaseZ = z.deskHeight + z.upperGap;
        for (var os = 0; os < g.upShelves; os++) {
          var syZ = g.upMode === "open_shelves" ? (shBaseZ + os * 300) : (shBaseZ + 20);
          var syP = zY(Math.min(g.usableH - 80, syZ));
          f.push('<rect x="' + (ux + 2).toFixed(1) + '" y="' + (syP - 2).toFixed(1) + '" width="' + Math.max(10, uw - 4).toFixed(1) + '" height="4" fill="' + fillOf("wzf", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="0.7"/>');
        }
      }
    }

    // Столешница + опора + усиливающая планка + ящики в столешнице + тумбы
    var dx0 = xM(g.deskX0), dwPx = g.deskW * sc;
    var dtY = zY(g.deskTopZ), dbY = zY(g.deskBotZ);
    var dtH = Math.max(3.5, dbY - dtY);

    // Усиливающая планка ЛДСП 16 мм снизу столешницы (на фасаде, если не закрыта ящиками стола)
    if (z.deskStiffener && g.stiffenerLen >= 250 && z.deskDrawers === 0) {
      var stX = xM(g.deskX0 + g.leftPedW), stW = Math.max(8, (g.deskW - g.leftPedW - g.rightPedW) * sc);
      var stH = Math.max(4, z.deskStiffenerH * sc);
      var stOp = (z.deskStiffenerPos === "back") ? ' fill-opacity="0.45" stroke-dasharray="3,2"' : '';
      f.push('<rect x="' + stX.toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="' + stW.toFixed(1) + '" height="' + stH.toFixed(1) + '" fill="' + fillOf("wzf", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="0.8"' + stOp + '/>');
    }

    // Опоры стола (если не "none")
    if (z.deskSupportType !== "none") {
      var hasLeftEdgeSup = g.lOcc > 0 || g.pedList.some(function(p) { return p.side === "left"; });
      var hasRightEdgeSup = g.rOcc > 0 || g.pedList.some(function(p) { return p.side === "right"; });
      function drawDeskLegAt(lxPx) {
        if (z.deskSupportType === "metal_custom") f.push('<rect x="' + (lxPx - 3.2).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="6.4" height="' + (fY - dbY).toFixed(1) + '" fill="' + decMet.fill + '" stroke="' + decMet.stroke + '" stroke-width="0.7"/>');
        else if (z.deskSupportType === "furn_legs") f.push('<rect x="' + (lxPx - 1.8).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="3.6" height="' + (fY - dbY).toFixed(1) + '" fill="' + decMet.fill + '" stroke="' + decMet.stroke + '" stroke-width="0.6"/>');
        else f.push('<rect x="' + (lxPx - 2).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="4" height="' + (fY - dbY).toFixed(1) + '" fill="' + fillOf("wzf", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="0.8"/>');
      }
      if (!hasLeftEdgeSup) drawDeskLegAt(dx0 + 5);
      if (!hasRightEdgeSup) drawDeskLegAt(dx0 + dwPx - 5);
      if (z.deskSupportType === "metal_custom" && z.deskSupportQty >= 2) {
        var kneeL = xM(g.deskX0 + g.leftPedW) + 5;
        var kneeR = xM(g.deskX1 - g.rightPedW) - 5;
        if (hasLeftEdgeSup) drawDeskLegAt(kneeL);
        if (hasRightEdgeSup) drawDeskLegAt(kneeR);
      }
    }

    // Ящики в столешнице (в цвете colorDeskDrawers!)
    g.deskDrSpans.forEach(function(sp) {
      var sx = xM(sp.x0), swP = sp.w * sc;
      var dBoxPx = g.deskBoxH * sc;
      var cellPx = swP / sp.count;
      for (var di = 0; di < sp.count; di++) {
        var bx = sx + di * cellPx;
        f.push('<rect x="' + (bx + 0.8).toFixed(1) + '" y="' + dbY.toFixed(1) + '" width="' + Math.max(4, cellPx - 1.6).toFixed(1) + '" height="' + Math.max(7, dBoxPx).toFixed(1) + '" fill="' + fillOf("wzf", "DDr") + '" stroke="' + decDeskDr.stroke + '" stroke-width="0.95"/>');
        if (z.opening === "handles") f.push('<line x1="' + (bx + cellPx * 0.36).toFixed(1) + '" y1="' + (dbY + Math.max(7, dBoxPx) * 0.52).toFixed(1) + '" x2="' + (bx + cellPx * 0.64).toFixed(1) + '" y2="' + (dbY + Math.max(7, dBoxPx) * 0.52).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
      }
    });

    // Тумбы под столом (в цвете colorPedDrawers!)
    g.pedList.forEach(function(ped) {
      var px = xM(ped.x0), pw = ped.w * sc;
      var pyT = dbY, pyB = zY(g.baseH);
      if (g.hasPlinth) f.push('<rect x="' + (px + 1).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="' + Math.max(4, pw - 2).toFixed(1) + '" height="' + (fY - pyB).toFixed(1) + '" fill="' + fillOf("wzf", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.7"/>');
      else if (g.isLegsBase) {
        f.push('<rect x="' + (px + 4).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="3" height="' + (fY - pyB).toFixed(1) + '" fill="' + decMet.fill + '"/>');
        f.push('<rect x="' + (px + pw - 7).toFixed(1) + '" y="' + pyB.toFixed(1) + '" width="3" height="' + (fY - pyB).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      }
      for (var d = 0; d < z.pedestalDrawers; d++) {
        var dy = pyT + ((pyB - pyT) * d) / z.pedestalDrawers;
        var dh = Math.max(4, (pyB - pyT) / z.pedestalDrawers - 1.4);
        f.push('<rect x="' + (px + 0.8).toFixed(1) + '" y="' + (dy + 0.7).toFixed(1) + '" width="' + Math.max(4, pw - 1.6).toFixed(1) + '" height="' + dh.toFixed(1) + '" fill="' + fillOf("wzf", "PDr") + '" stroke="' + decPedDr.stroke + '" stroke-width="0.9"/>');
        if (z.opening === "handles") f.push('<line x1="' + (px + pw * 0.34).toFixed(1) + '" y1="' + (dy + dh * 0.55).toFixed(1) + '" x2="' + (px + pw * 0.66).toFixed(1) + '" y2="' + (dy + dh * 0.55).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
      }
    });

    f.push('<rect x="' + dx0.toFixed(1) + '" y="' + dtY.toFixed(1) + '" width="' + Math.max(10, dwPx).toFixed(1) + '" height="' + dtH.toFixed(1) + '" fill="' + fillOf("wzf", "Cnt") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
    if (res.isCounter32) f.push('<line x1="' + dx0.toFixed(1) + '" y1="' + (dtY + dtH / 2).toFixed(1) + '" x2="' + (dx0 + dwPx).toFixed(1) + '" y2="' + (dtY + dtH / 2).toFixed(1) + '" stroke="' + decCnt.stroke + '" stroke-width="0.6" stroke-dasharray="3,2"/>');

    f.push('<text x="' + (dx0 + dwPx / 2).toFixed(1) + '" y="' + (fY + 12).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#0f172a">стол ' + g.deskW + ' (' + g.topThick + ' мм' + (z.deskStiffener ? ' + царга' : '') + ')</text>');
    f.push('<text x="' + (fx + wPx / 2).toFixed(1) + '" y="' + (fY + 23).toFixed(1) + '" font-size="6.4" text-anchor="middle" fill="#64748b">Корп: ' + decBody.name + ' · Фас: ' + decFac.name + ' · Стол: ' + decCnt.name + '</text>');
    f.push('<line x1="' + (fx - 10).toFixed(1) + '" y1="' + fY.toFixed(1) + '" x2="' + (fx + wPx + 10).toFixed(1) + '" y2="' + fY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    drawVDim(f, fx + wPx + 8, dtY, fY, String(g.deskTopZ), "#b45309", true);
    drawVDim(f, fx + wPx + 36, y0, fY, String(g.effH), "#0f172a", true);
    f.push('</svg>');
    fBox.innerHTML = f.join("");

    // ---------- 2. ПЛАН СВЕРХУ ----------
    var pW = 540, pPad = 28, pTop = 32;
    var planMaxY = Math.max(g.effTopDepth, g.cabD, z.sideCabEnabled ? (z.sideCabLength + (g.isWin ? g.winSillDepth : 0)) : 0, 700);
    var pSc = Math.min((pW - pPad * 2) / Math.max(1000, g.W), 220 / planMaxY);
    var pwPx = g.W * pSc, phPx = planMaxY * pSc;
    var px0 = (pW - pwPx) / 2;
    var pH = pTop + phPx + 38;
    var p = ['<svg viewBox="0 0 ' + pW + ' ' + pH.toFixed(0) + '" width="' + pW + '" height="' + pH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzp", decMap)];
    p.push('<text x="20" y="14" font-size="10.8" font-weight="700" fill="#0f172a">План сверху: ' + g.W + ' мм · стол ' + g.deskW + '×' + g.effTopDepth + ' мм' + (z.sideCabEnabled ? (' + бок. шкаф ' + z.sideCabLength + '×' + z.sideCabDepth) : '') + '</text>');

    var wallLineY = pTop + (g.isWin ? g.winSillDepth * pSc : 0);
    p.push('<line x1="' + px0.toFixed(1) + '" y1="' + wallLineY.toFixed(1) + '" x2="' + (px0 + pwPx).toFixed(1) + '" y2="' + wallLineY.toFixed(1) + '" stroke="#0f172a" stroke-width="3"/>');
    if (z.sideCabEnabled) {
      var swX = z.sideCabSide === "left" ? px0 : (px0 + pwPx);
      p.push('<line x1="' + swX.toFixed(1) + '" y1="' + wallLineY.toFixed(1) + '" x2="' + swX.toFixed(1) + '" y2="' + (wallLineY + z.sideCabLength * pSc).toFixed(1) + '" stroke="#0f172a" stroke-width="3"/>');
      var scX = z.sideCabSide === "left" ? (px0 + g.fL * pSc) : (px0 + (g.W - g.fR - z.sideCabDepth) * pSc);
      p.push('<rect x="' + scX.toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.sideCabDepth * pSc).toFixed(1) + '" height="' + (z.sideCabLength * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.3"/>');
      if (g.sideCornerW > 0) p.push('<rect x="' + scX.toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.sideCabDepth * pSc).toFixed(1) + '" height="' + (g.sideCornerW * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="1" stroke-dasharray="3,2"/>');
      p.push('<text x="' + (scX + z.sideCabDepth * pSc / 2).toFixed(1) + '" y="' + (wallLineY + z.sideCabLength * pSc * 0.65).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="' + decFac.text + '">БШ ' + z.sideCabLength + '</text>');
    }
    if (g.isWin) {
      var pwx = px0 + g.winX0 * pSc, pww = g.winW * pSc;
      p.push('<rect x="' + pwx.toFixed(1) + '" y="' + pTop + '" width="' + pww.toFixed(1) + '" height="' + Math.max(4, g.winSillDepth * pSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
    }
    if (g.leftInlineActive) p.push('<rect x="' + (px0 + g.fL * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.leftCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.2"/>');
    if (g.rightInlineActive) p.push('<rect x="' + (px0 + (g.W - g.fR - z.rightCabWidth) * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + (z.rightCabWidth * pSc).toFixed(1) + '" height="' + (g.cabD * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.2"/>');
    p.push('<rect x="' + (px0 + g.deskX0 * pSc).toFixed(1) + '" y="' + wallLineY.toFixed(1) + '" width="' + Math.max(12, g.deskW * pSc).toFixed(1) + '" height="' + (g.deskD * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Cnt") + '" stroke="' + decCnt.stroke + '" stroke-width="1.3"/>');
    if (g.isWin && g.winSillDepth > 0 && g.sillInDeskW > 0) {
      var psx = px0 + Math.max(g.deskX0, g.winX0) * pSc, psw = g.sillInDeskW * pSc;
      p.push('<rect x="' + psx.toFixed(1) + '" y="' + pTop + '" width="' + psw.toFixed(1) + '" height="' + (g.winSillDepth * pSc).toFixed(1) + '" fill="' + fillOf("wzp", "Cnt") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
      if (z.hasVentGrille && psw >= 24) p.push('<rect x="' + (psx + psw * 0.25).toFixed(1) + '" y="' + (pTop + 4).toFixed(1) + '" width="' + Math.max(16, psw * 0.5).toFixed(1) + '" height="5.5" fill="' + decMet.fill + '"/>');
    }
    if (z.deskStiffener && g.stiffenerLen >= 250) {
      var stY = wallLineY + (z.deskStiffenerPos === "back" ? 6 : (z.deskStiffenerPos === "center" ? (g.deskD * pSc * 0.5) : (g.deskD * pSc - 8)));
      p.push('<line x1="' + (px0 + (g.deskX0 + g.leftPedW) * pSc).toFixed(1) + '" y1="' + stY.toFixed(1) + '" x2="' + (px0 + (g.deskX1 - g.rightPedW) * pSc).toFixed(1) + '" y2="' + stY.toFixed(1) + '" stroke="#b45309" stroke-width="1.6" stroke-dasharray="4,2"/>');
    }
    g.pedList.forEach(function(ped) {
      p.push('<rect x="' + (px0 + ped.x0 * pSc).toFixed(1) + '" y="' + (wallLineY + 2).toFixed(1) + '" width="' + (ped.w * pSc).toFixed(1) + '" height="' + (g.pedD * pSc).toFixed(1) + '" fill="none" stroke="' + decPedDr.stroke + '" stroke-width="1" stroke-dasharray="3,2"/>');
    });
    g.deskDrSpans.forEach(function(sp) {
      p.push('<rect x="' + (px0 + sp.x0 * pSc + 2).toFixed(1) + '" y="' + (wallLineY + 4).toFixed(1) + '" width="' + Math.max(8, sp.w * pSc - 4).toFixed(1) + '" height="' + (Math.min(500, g.deskD - 50) * pSc).toFixed(1) + '" fill="none" stroke="' + decDeskDr.stroke + '" stroke-width="0.9" stroke-dasharray="2,2"/>');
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
    var s = ['<svg viewBox="0 0 ' + sW + ' ' + sH.toFixed(0) + '" width="' + sW + '" height="' + sH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzs", decMap)];
    s.push('<text x="16" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Разрез стола: ' + (res.isCounter32 ? '32 мм (2×16)' : (g.topThick + ' мм')) + (z.deskStiffener ? (' + царга ' + z.deskStiffenerH) : '') + '</text>');

    s.push('<rect x="' + (sWallX - 8) + '" y="' + sY0 + '" width="8" height="' + (sFY - sY0).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
    s.push('<line x1="' + (sWallX - 14) + '" y1="' + sFY.toFixed(1) + '" x2="' + (sW - 22) + '" y2="' + sFY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
    var topStartX = g.isWin ? (sWallX - g.winSillDepth * sSc) : sWallX;
    var topEndX = sWallX + g.deskD * sSc;
    if (g.isWin) {
      var swd = g.winSillDepth * sSc;
      s.push('<rect x="' + (sWallX - Math.max(8, swd)).toFixed(1) + '" y="' + szY(g.winTopZ).toFixed(1) + '" width="' + Math.max(8, swd).toFixed(1) + '" height="' + ((g.winTopZ - g.winSillH) * sSc).toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.1"/>');
      if (z.hasRadiator) s.push('<rect x="' + (sWallX + 4) + '" y="' + szY(620).toFixed(1) + '" width="' + Math.max(12, 100 * sSc).toFixed(1) + '" height="' + (500 * sSc).toFixed(1) + '" fill="#fee2e2" stroke="#dc2626" stroke-width="0.9"/>');
    } else if (g.upMode === "wall_cabs" || g.upMode === "antresol" || g.upMode === "cabs_and_shelf") {
      s.push('<rect x="' + sWallX + '" y="' + szY(g.upTopZ).toFixed(1) + '" width="' + (z.upperDepth * sSc).toFixed(1) + '" height="' + (g.upCabsH * sSc).toFixed(1) + '" fill="' + fillOf("wzs", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
    }
    var sDbY = szY(g.deskBotZ);
    if (z.deskSupportType === "metal_custom") {
      s.push('<rect x="' + (sWallX + 10).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="' + Math.max(14, g.deskD * sSc - 16).toFixed(1) + '" height="' + (sFY - sDbY).toFixed(1) + '" fill="none" stroke="' + decMet.fill + '" stroke-width="4"/>');
    } else if (z.deskSupportType === "furn_legs") {
      s.push('<rect x="' + (topEndX - 10).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="4" height="' + (sFY - sDbY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
      s.push('<rect x="' + (sWallX + 12).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="4" height="' + (sFY - sDbY).toFixed(1) + '" fill="' + decMet.fill + '"/>');
    }
    if (z.deskStiffener) {
      var stSX = z.deskStiffenerPos === "back" ? (sWallX + 2) : (z.deskStiffenerPos === "center" ? (sWallX + g.deskD * sSc * 0.5) : (topEndX - 10));
      var stSH = Math.max(6, z.deskStiffenerH * sSc);
      s.push('<rect x="' + stSX.toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="4.5" height="' + stSH.toFixed(1) + '" fill="' + fillOf("wzs", "Body") + '" stroke="#b45309" stroke-width="1"/>');
    }
    if (z.deskDrawers > 0) {
      var sBoxW = Math.min(500, g.deskD - 40) * sSc;
      s.push('<rect x="' + (topEndX - sBoxW).toFixed(1) + '" y="' + sDbY.toFixed(1) + '" width="' + sBoxW.toFixed(1) + '" height="' + Math.max(7, g.deskBoxH * sSc).toFixed(1) + '" fill="' + fillOf("wzs", "DDr") + '" stroke="' + decDeskDr.stroke + '" stroke-width="1"/>');
    }
    var sTopH = Math.max(3.5, g.topThick * sSc);
    s.push('<rect x="' + topStartX.toFixed(1) + '" y="' + szY(g.deskTopZ).toFixed(1) + '" width="' + (topEndX - topStartX).toFixed(1) + '" height="' + sTopH.toFixed(1) + '" fill="' + fillOf("wzs", "Cnt") + '" stroke="' + decCnt.stroke + '" stroke-width="1"/>');
    if (res.isCounter32) s.push('<line x1="' + topStartX.toFixed(1) + '" y1="' + (szY(g.deskTopZ) + sTopH / 2).toFixed(1) + '" x2="' + topEndX.toFixed(1) + '" y2="' + (szY(g.deskTopZ) + sTopH / 2).toFixed(1) + '" stroke="' + decCnt.stroke + '" stroke-width="0.6" stroke-dasharray="3,2"/>');
    drawHDim(s, sWallX, topEndX, sFY + 16, "стол " + g.deskD, "#0f172a");
    drawVDim(s, topEndX + 10, szY(g.deskTopZ), sFY, String(g.deskTopZ), "#b45309", true);
    s.push('</svg>');
    sBox.innerHTML = s.join("");

    // ---------- 4. РАЗВЁРТКА БОКОВОГО ШКАФА (ФАСАД Г-ОБРАЗНОЙ СТЕНЫ) ----------
    if (sideBox) {
      if (!z.sideCabEnabled || !g.sidePlan) {
        sideBox.innerHTML = '<div class="notice" style="margin:6px 0;">Боковой шкаф (Г-образно, как в примере) выключен. Включите галочку «Добавить шкаф по боковой стене» в шаге 2 или нажмите «★ Как в примере».</div>';
      } else {
        var bW = 540, bX0 = 26, bY0 = 36, bRPad = 72;
        var bTotalLen = g.sidePlan.sumW + g.sideCornerW;
        var bSc = Math.min((bW - bX0 - bRPad) / Math.max(1000, bTotalLen), 260 / Math.max(1800, g.effH));
        var bwPx = bTotalLen * bSc, bhPx = g.effH * bSc;
        var bfx = bX0 + (bW - bX0 - bRPad - bwPx) / 2;
        var bfY = bY0 + bhPx;
        var bH = bfY + 34;
        var bzY = function(zt) { return bfY - zt * bSc; };
        var b = ['<svg viewBox="0 0 ' + bW + ' ' + bH.toFixed(0) + '" width="' + bW + '" height="' + bH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">' + buildWzWoodDefs("wzb", decMap)];
        b.push('<text x="' + bX0 + '" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Боковой шкаф (' + (z.sideCabSide === "left" ? "левая стена" : "правая стена") + '): ' + bTotalLen + '×' + g.effH + '×' + z.sideCabDepth + ' мм</text>');
        drawHDim(b, bfx, bfx + bwPx, bY0 - 6, bTotalLen + " мм", "#0f172a");

        var cornerOnRight = (z.sideCabSide === "left");
        var cWPx = g.sideCornerW * bSc;
        var mWPx = bwPx - cWPx;
        var mainX0 = cornerOnRight ? bfx : (bfx + cWPx);
        var cornX0 = cornerOnRight ? (bfx + mWPx) : bfx;
        var bTopY = bzY(g.usableH), bAntBotY = bzY(g.baseH + g.mainCabH), bBotY = bzY(g.baseH);

        if (g.fT > 0) b.push('<rect x="' + bfx.toFixed(1) + '" y="' + bY0 + '" width="' + bwPx.toFixed(1) + '" height="' + Math.max(2.5, g.fT * bSc).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');
        if (g.hasPlinth) b.push('<rect x="' + bfx.toFixed(1) + '" y="' + bBotY.toFixed(1) + '" width="' + bwPx.toFixed(1) + '" height="' + (bfY - bBotY).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="0.8"/>');

        g.sidePlan.secPlan.forEach(function(sp) {
          var sx = mainX0 + sp.xMm * bSc, swM = sp.wMm * bSc;
          var extRows = sp.drExt > 0 ? Math.ceil(sp.drExt / sp.drCols) : 0;
          var extZonePx = extRows > 0 ? Math.min((bBotY - bAntBotY) * 0.55, (extRows * 185 + 20) * bSc) : 0;
          var doorBotY = bBotY - extZonePx;
          var dW = swM / sp.doors;
          for (var sd = 0; sd < sp.doors; sd++) {
            var sdx = sx + sd * dW;
            b.push('<rect x="' + (sdx + 0.6).toFixed(1) + '" y="' + bAntBotY.toFixed(1) + '" width="' + Math.max(5, dW - 1.2).toFixed(1) + '" height="' + Math.max(10, doorBotY - bAntBotY).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
            if (z.opening === "handles" && dW >= 15) {
              var shx = (sd % 2 === 0) ? (sdx + dW - 5) : (sdx + 5);
              b.push('<line x1="' + shx.toFixed(1) + '" y1="' + (doorBotY - Math.min(68, (doorBotY - bAntBotY) * 0.35)).toFixed(1) + '" x2="' + shx.toFixed(1) + '" y2="' + (doorBotY - 10).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="2" stroke-linecap="round"/>');
            }
          }
          if (sp.drExt > 0) {
            var rowH = extZonePx / extRows;
            var remE = sp.drExt;
            for (var er = 0; er < extRows; er++) {
              var colsR = Math.min(sp.drCols, remE); remE -= colsR;
              var colW = swM / colsR;
              var dy = doorBotY + er * rowH;
              for (var ec = 0; ec < colsR; ec++) {
                var ex = sx + ec * colW;
                b.push('<rect x="' + (ex + 0.6).toFixed(1) + '" y="' + (dy + 0.7).toFixed(1) + '" width="' + Math.max(4, colW - 1.2).toFixed(1) + '" height="' + Math.max(4, rowH - 1.4).toFixed(1) + '" fill="' + fillOf("wzb", "CDr") + '" stroke="' + decCabDr.stroke + '" stroke-width="0.95"/>');
                if (z.opening === "handles") b.push('<line x1="' + (ex + colW * 0.34).toFixed(1) + '" y1="' + (dy + rowH * 0.52).toFixed(1) + '" x2="' + (ex + colW * 0.66).toFixed(1) + '" y2="' + (dy + rowH * 0.52).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.3"/>');
              }
            }
          }
          if (sp.drInt > 0) {
            var intRows = Math.ceil(sp.drInt / sp.drCols);
            var izPx = Math.min((doorBotY - bAntBotY) * 0.45, intRows * 165 * bSc);
            var izTop = doorBotY - izPx - 4;
            for (var idr = 0; idr < intRows; idr++) {
              var idy = izTop + (izPx * idr) / intRows;
              b.push('<rect x="' + (sx + 4).toFixed(1) + '" y="' + (idy + 1).toFixed(1) + '" width="' + Math.max(4, swM - 8).toFixed(1) + '" height="' + Math.max(4, izPx / intRows - 2).toFixed(1) + '" fill="none" stroke="' + decBody.stroke + '" stroke-width="0.9" stroke-dasharray="2.5,2"/>');
            }
            b.push('<text x="' + (sx + swM / 2).toFixed(1) + '" y="' + (izTop - 3).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="' + decFac.text + '">внутр.×' + sp.drInt + '</text>');
          }
          if (g.hasAnt) b.push('<rect x="' + (sx + 0.6).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + Math.max(5, swM - 1.2).toFixed(1) + '" height="' + (bAntBotY - bTopY).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
          b.push('<text x="' + (sx + swM / 2).toFixed(1) + '" y="' + (bfY + 12).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#0f172a">' + sp.label + ': ' + sp.wMm + '</text>');
        });

        // Угловая секция у стола (открытые + закрытые полки!)
        if (cWPx > 4) {
          var bClosedB = bzY(g.usableH - g.sideCornerClosedH);
          var bDeskT = bzY(g.deskTopZ), bDeskB = bzY(g.deskBotZ);
          if (z.sideCabCornerType === "open_shelves") {
            if (g.scClosedCnt > 0 && bClosedB > bTopY + 3) {
              b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + (bClosedB - bTopY).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
              if (z.opening === "handles") b.push('<line x1="' + (cornX0 + 6).toFixed(1) + '" y1="' + (bClosedB - 18).toFixed(1) + '" x2="' + (cornX0 + 6).toFixed(1) + '" y2="' + (bClosedB - 6).toFixed(1) + '" stroke="' + decMet.fill + '" stroke-width="1.8" stroke-linecap="round"/>');
            }
            if (g.scOpenCnt > 0 && bDeskT > bClosedB + 4) {
              b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bClosedB.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + (bDeskT - bClosedB).toFixed(1) + '" fill="' + fillOf("wzb", "Body") + '" stroke="' + decBody.stroke + '" stroke-width="1.1"/>');
              for (var cs = 1; cs < g.scOpenCnt; cs++) {
                var csy = bClosedB + ((bDeskT - bClosedB) * cs) / g.scOpenCnt;
                b.push('<line x1="' + (cornX0 + 1.5).toFixed(1) + '" y1="' + csy.toFixed(1) + '" x2="' + (cornX0 + cWPx - 1.5).toFixed(1) + '" y2="' + csy.toFixed(1) + '" stroke="' + decBody.stroke + '" stroke-width="1.5"/>');
              }
            }
            if (z.sideCabCornerBottomDoor) {
              b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bDeskB.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + Math.max(6, bBotY - bDeskB).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
            }
            b.push('<rect x="' + cornX0.toFixed(1) + '" y="' + bDeskT.toFixed(1) + '" width="' + cWPx.toFixed(1) + '" height="' + Math.max(3.5, bDeskB - bDeskT).toFixed(1) + '" fill="' + fillOf("wzb", "Cnt") + '" stroke="' + decCnt.stroke + '" stroke-width="1.1"/>');
          } else {
            b.push('<rect x="' + (cornX0 + 0.7).toFixed(1) + '" y="' + bTopY.toFixed(1) + '" width="' + (cWPx - 1.4).toFixed(1) + '" height="' + (bBotY - bTopY).toFixed(1) + '" fill="' + fillOf("wzb", "Fac") + '" stroke="' + decFac.stroke + '" stroke-width="1.1"/>');
          }
          b.push('<text x="' + (cornX0 + cWPx / 2).toFixed(1) + '" y="' + (bfY + 12).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#0f172a">угл.' + g.scOpenCnt + 'о/' + g.scClosedCnt + 'з</text>');
        }
        b.push('<line x1="' + (bfx - 10).toFixed(1) + '" y1="' + bfY.toFixed(1) + '" x2="' + (bfx + bwPx + 10).toFixed(1) + '" y2="' + bfY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
        drawVDim(b, bfx + bwPx + 10, bY0, bfY, String(g.effH), "#0f172a", true);
        b.push('</svg>');
        sideBox.innerHTML = b.join("");
      }
    }

    // ---------- 5. НАПОЛНЕНИЕ ШКАФОВ (КАК В РЕДАКТОРЕ ШКАФОВ) ----------
    if (inBox) {
      var blocks = [];
      if (z.sideCabEnabled && g.sidePlan) blocks.push({ title: "Боковой шкаф (Г-обр.)", plan: g.sidePlan, depth: z.sideCabDepth });
      if (g.leftInlineActive && g.leftPlan) blocks.push({ title: "Пенал Л", plan: g.leftPlan, depth: g.cabD });
      if (g.rightInlineActive && g.rightPlan) blocks.push({ title: "Пенал П", plan: g.rightPlan, depth: g.cabD });

      if (!blocks.length) {
        inBox.innerHTML = '<div class="notice" style="margin:6px 0;">Нет активных шкафов/пеналов — включите боковой шкаф или пенал слева/справа.</div>';
      } else {
        var gapMm = 260;
        var totMmW = blocks.reduce(function(s, bl) { return s + bl.plan.sumW; }, 0) + (blocks.length - 1) * gapMm;
        var iW = 540, iX0 = 24, iY0 = 38, iRPad = 56;
        var iSc = Math.min((iW - iX0 - iRPad) / Math.max(600, totMmW), 255 / Math.max(1200, g.mainCabH));
        var iTopY = iY0, iBotY = iTopY + g.mainCabH * iSc;
        var iH = iBotY + 34;
        var zToIy = function(zm) { return iBotY - 3 - (zm / Math.max(100, g.cabClearH)) * (g.mainCabH * iSc - 6); };

        var n = ['<svg viewBox="0 0 ' + iW + ' ' + iH.toFixed(0) + '" width="' + iW + '" height="' + iH.toFixed(0) + '" xmlns="http://www.w3.org/2000/svg">'];
        n.push('<text x="' + iX0 + '" y="14" font-size="10.8" font-weight="700" fill="#0f172a">Внутреннее наполнение шкафов (h осн. ' + g.mainCabH + ' мм)</text>');

        var curX = iX0 + Math.max(0, ((iW - iX0 - iRPad) - totMmW * iSc) / 2);
        blocks.forEach(function(bl) {
          var blWpx = bl.plan.sumW * iSc;
          n.push('<text x="' + (curX + blWpx / 2).toFixed(1) + '" y="' + (iTopY - 6).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#b45309">' + esc(bl.title + " (" + bl.plan.sumW + " мм)") + '</text>');
          bl.plan.secPlan.forEach(function(sp) {
            var sx = curX + sp.xMm * iSc, swP = sp.wMm * iSc;
            var inL = sx + 2.6, inR = sx + swP - 2.6, inW = Math.max(6, inR - inL), midX = (inL + inR) / 2;
            n.push('<rect x="' + (sx + 0.6).toFixed(1) + '" y="' + iTopY.toFixed(1) + '" width="' + Math.max(5, swP - 1.2).toFixed(1) + '" height="' + (iBotY - iTopY).toFixed(1) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="1.5"/>');
            n.push('<rect x="' + inL.toFixed(1) + '" y="' + (iTopY + 2.5).toFixed(1) + '" width="' + inW.toFixed(1) + '" height="' + (iBotY - iTopY - 5).toFixed(1) + '" fill="#ffffff" stroke="#94a3b8" stroke-width="0.5"/>');

            var zi = sp.zones;
            // Синие вертикальные стойки деления полок
            (zi.stiles || []).forEach(function(st) {
              var y0z = zToIy(st.z1), y1z = zToIy(st.z0);
              var colsS = Math.max(2, st.cols || 2);
              for (var k = 1; k < colsS; k++) {
                var sxSt = inL + (inW * k) / colsS;
                n.push('<line x1="' + sxSt.toFixed(1) + '" y1="' + y0z.toFixed(1) + '" x2="' + sxSt.toFixed(1) + '" y2="' + y1z.toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.4"/>');
              }
            });
            // Полки
            (zi.shelfItems || []).forEach(function(shIt) {
              var sy = zToIy(shIt.z);
              if (shIt.isPartSplit && shIt.cols > 1) {
                for (var c = 0; c < shIt.cols; c++) {
                  var xA = inL + (inW * c) / shIt.cols + (c === 0 ? 0.5 : 1.1);
                  var xB = inL + (inW * (c + 1)) / shIt.cols - (c === shIt.cols - 1 ? 0.5 : 1.1);
                  if (xB > xA) n.push('<line x1="' + xA.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + xB.toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#334155" stroke-width="1.3"/>');
                }
              } else {
                n.push('<line x1="' + (inL + 0.5).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (inR - 0.5).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + (shIt.isCap ? "#0f172a" : "#334155") + '" stroke-width="' + (shIt.isCap ? "1.6" : "1.3") + '"/>');
              }
            });
            if (zi.rodSepZ != null) {
              var rsy = zToIy(zi.rodSepZ);
              n.push('<line x1="' + (inL + 0.5).toFixed(1) + '" y1="' + rsy.toFixed(1) + '" x2="' + (inR - 0.5).toFixed(1) + '" y2="' + rsy.toFixed(1) + '" stroke="#0f172a" stroke-width="1.5"/>');
            }
            // Штанги
            (zi.rodsZ || []).forEach(function(rz) {
              var ry = zToIy(rz);
              n.push('<line x1="' + (inL + 3).toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + (inR - 3).toFixed(1) + '" y2="' + ry.toFixed(1) + '" stroke="#475569" stroke-width="2.4" stroke-linecap="round"/>');
              if (inW >= 26) n.push('<text x="' + midX.toFixed(1) + '" y="' + (ry + 9.5).toFixed(1) + '" font-size="5.8" font-weight="600" text-anchor="middle" fill="#64748b">штанга</text>');
            });
            // Ящики (наружные — цветом colorCabExtDrawers, внутренние — розовым пунктиром как в шкафах)
            if (zi.drawers && zi.drawers.length > 0) {
              var yDrTop = zToIy(zi.drZ1), yDrBot = zToIy(zi.drZ0);
              n.push('<rect x="' + (inL + 0.5).toFixed(1) + '" y="' + yDrTop.toFixed(1) + '" width="' + Math.max(4, inW - 1).toFixed(1) + '" height="' + Math.max(6, yDrBot - yDrTop).toFixed(1) + '" fill="#fdf2f8" stroke="#be185d" stroke-width="0.6"/>');
              n.push('<line x1="' + inL.toFixed(1) + '" y1="' + yDrTop.toFixed(1) + '" x2="' + inR.toFixed(1) + '" y2="' + yDrTop.toFixed(1) + '" stroke="#0f172a" stroke-width="1.7"/>');
              if (zi.drCols > 1) {
                for (var dl = 1; dl < zi.drCols; dl++) {
                  var xd = inL + (inW * dl) / zi.drCols;
                  n.push('<line x1="' + xd.toFixed(1) + '" y1="' + yDrTop.toFixed(1) + '" x2="' + xd.toFixed(1) + '" y2="' + yDrBot.toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.3"/>');
                }
              }
              // Внутренние — верхние drInt шт, наружные — нижние drExt шт
              zi.drawers.forEach(function(dr, dIdx) {
                var isInt = (dIdx < sp.drInt);
                var dyT = zToIy(dr.z1), dyB = zToIy(dr.z0), dhP = Math.max(5, dyB - dyT);
                var cTot = Math.max(1, dr.colsInRow || 1), cW = inW / cTot;
                var colL = inL + dr.col * cW + 1.5, drW = Math.max(4, cW - 3);
                n.push('<rect x="' + colL.toFixed(1) + '" y="' + dyT.toFixed(1) + '" width="' + drW.toFixed(1) + '" height="' + dhP.toFixed(1) + '" rx="1" fill="' + (isInt ? "#fce7f3" : decCabDr.fill) + '" stroke="' + (isInt ? "#db2777" : decCabDr.stroke) + '" stroke-width="1"' + (isInt ? ' stroke-dasharray="2.5,1.5"' : '') + '/>');
                if (drW >= 22 && dhP >= 9) {
                  n.push('<text x="' + (colL + drW / 2).toFixed(1) + '" y="' + (dyT + dhP / 2 + 2.2).toFixed(1) + '" font-size="5.6" font-weight="700" text-anchor="middle" fill="' + (isInt ? "#9d174d" : decCabDr.text) + '">' + (isInt ? "вн." : "нар.") + '</text>');
                }
              });
            }
            n.push('<text x="' + midX.toFixed(1) + '" y="' + (iBotY + 12).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#0f172a">' + sp.label + ' (' + sp.wMm + ')</text>');
          });
          curX += blWpx + gapMm * iSc;
        });
        drawVDim(n, iW - 44, iTopY, iBotY, String(g.mainCabH), "#0f172a", true);
        n.push('</svg>');
        inBox.innerHTML = n.join("");
      }
    }
  }

  function renderWorkzoneColorBar(z) {
    var tabsEl = document.getElementById("zColorZoneTabs");
    var swEl = document.getElementById("zColorSwatches");
    if (!tabsEl || !swEl) return;
    var zones = [
      { key: "body",       lbl: "Корпус",          col: getWzDecor(z.colorBody) },
      { key: "facade",     lbl: "Фасады",          col: getWzDecor(z.colorFacade) },
      { key: "counter",    lbl: "Столешница",      col: getWzDecor(z.colorCounter) },
      { key: "desk_dr",    lbl: "Ящ. в столе",     col: getWzDecor(z.colorDeskDrawers) },
      { key: "ped_dr",     lbl: "Ящ. тумбы",       col: getWzDecor(z.colorPedDrawers) },
      { key: "cab_ext_dr", lbl: "Нар. ящ. шкафов", col: getWzDecor(z.colorCabExtDrawers) },
      { key: "metal",      lbl: "Металл",          col: getWzMetal(z.colorMetal) }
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
      var curKey = wzActiveColorZone === "body" ? z.colorBody
        : (wzActiveColorZone === "counter" ? z.colorCounter
        : (wzActiveColorZone === "desk_dr" ? z.colorDeskDrawers
        : (wzActiveColorZone === "ped_dr" ? z.colorPedDrawers
        : (wzActiveColorZone === "cab_ext_dr" ? z.colorCabExtDrawers : z.colorFacade))));
      swEl.innerHTML = WZ_DECOR_COLOR_KEYS.map(function(dk) {
        var d = WZ_DECOR_COLORS[dk];
        var act = (curKey === dk);
        return '<button class="k3d-swatch-btn' + (act ? ' active' : '') + '" type="button" data-wz-cval="' + dk + '">' +
          '<i class="k3d-sw" style="background:' + d.fill + ';"></i>' + esc(d.name) +
        '</button>';
      }).join("");
    }
  }

  function getWzInteriorCtx(z, g) {
    var avail = [];
    if (z.sideCabEnabled && g.sidePlan) avail.push({ key: "side", lbl: "Боковой шкаф", mods: z.sideCabModules, plan: g.sidePlan, targetW: g.sideMainLen });
    if (g.leftInlineActive && g.leftPlan) avail.push({ key: "left", lbl: "Пенал Л", mods: z.leftCabModules, plan: g.leftPlan, targetW: z.leftCabWidth });
    if (g.rightInlineActive && g.rightPlan) avail.push({ key: "right", lbl: "Пенал П", mods: z.rightCabModules, plan: g.rightPlan, targetW: z.rightCabWidth });
    if (!avail.length) return { avail: [], cur: null };
    var cur = avail.find(function(a) { return a.key === wzActiveInteriorTarget; }) || avail[0];
    wzActiveInteriorTarget = cur.key;
    return { avail: avail, cur: cur };
  }

  function formatWzModMeta(sp, m) {
    if (!sp) return "";
    var parts = ["проём " + Math.round(sp.clearW) + " мм" + (sp.splitShelves ? (" → " + sp.shelfSplitCols + "×" + Math.round(sp.halfShelfW) + " мм") : "")];
    if (sp.rods > 0) parts.push(sp.rods + " шт.");
    if (sp.shelves > 0) parts.push(sp.shelves + " пол.");
    if (sp.shelvesUnder > 0) parts.push(sp.shelvesUnder + " под ящ.");
    if (sp.drExt > 0) parts.push("нар.ящ. " + sp.drExt);
    if (sp.drInt > 0) parts.push("вн.ящ. " + sp.drInt);
    if (sp.drCols > 1) parts.push(sp.drRows + "×" + sp.drCols + " в ряду");
    if (sp.zones && sp.zones.stiles.length > 0) parts.push("стоек: " + (sp.zones.stiles.length * (sp.shelfSplitCols - 1)));
    return parts.join(" · ");
  }

  function renderWzInteriorEditor(z, g, rebuildDom) {
    var tabsEl = document.getElementById("zIntTabs");
    var statEl = document.getElementById("zIntStat");
    var barEl = document.getElementById("zIntBar");
    var listEl = document.getElementById("zIntModulesList");
    var wrapEl = document.getElementById("zIntEditorWrap");
    if (!tabsEl || !listEl || !wrapEl) return;

    var ctx = getWzInteriorCtx(z, g);
    if (!ctx.cur) {
      wrapEl.style.display = "none";
      return;
    }
    wrapEl.style.display = "block";

    tabsEl.innerHTML = ctx.avail.map(function(a) {
      return '<button class="scheme-seg-btn' + (a.key === ctx.cur.key ? ' active' : '') + '" type="button" data-wz-int-tab="' + a.key + '">' + esc(a.lbl + " (" + a.mods.length + ")") + '</button>';
    }).join("");

    var cur = ctx.cur;
    var diff = cur.plan.diffW;
    if (statEl) statEl.textContent = cur.plan.sumW + " / " + cur.targetW + " мм (" + (diff === 0 ? "ровно" : (diff > 0 ? "остаток " + diff + " мм" : "перебор " + Math.abs(diff) + " мм")) + ")";
    if (barEl) {
      barEl.style.width = Math.min(100, Math.round((cur.plan.sumW / Math.max(1, cur.targetW)) * 100)) + "%";
      barEl.className = "bar-fill" + (diff < 0 ? " err" : (diff > 0 ? " warn" : ""));
    }

    if (rebuildDom || listEl.getAttribute("data-wz-int-key") !== cur.key || listEl.querySelectorAll("[data-zm-card]").length !== cur.mods.length) {
      listEl.setAttribute("data-wz-int-key", cur.key);
      listEl.innerHTML = cur.mods.map(function(m, idx) {
        var sp = cur.plan.secPlan[idx];
        var drTot = (m.drawersExt || 0) + (m.drawersInt || 0);
        var showPos = (m.rods > 0 && m.shelves > 0);
        var showDrOpts = (drTot > 0);
        var hasSh = (m.shelves > 0 || (drTot > 0 && m.shelvesUnderDrawers > 0));
        return '<div class="w-mod-card" style="border-color:#fde68a;" data-zm-card="' + idx + '">' +
          '<div class="w-mod-head">' +
            '<div class="w-mod-title" style="color:#92400e;"><span class="w-mod-badge">' + esc(sp ? sp.label : ("С" + (idx + 1))) + '</span><span>Секция ' + (idx + 1) + '</span></div>' +
            '<div class="w-mod-actions">' +
              '<button class="btn btn-sm" type="button" data-zm-move="' + idx + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + '>←</button>' +
              '<button class="btn btn-sm" type="button" data-zm-move="' + idx + '" data-dir="1"' + (idx === cur.mods.length - 1 ? ' disabled' : '') + '>→</button>' +
              '<button class="btn btn-sm" type="button" data-zm-dup="' + idx + '">Копия</button>' +
              '<button class="btn btn-sm btn-danger" type="button" data-zm-del="' + idx + '"' + (cur.mods.length <= 1 ? ' disabled' : '') + '>×</button>' +
            '</div>' +
          '</div>' +
          '<div class="w-mod-grid">' +
            '<div class="field"><label>Ширина</label><input type="number" inputmode="numeric" min="250" max="2000" step="10" data-zm-idx="' + idx + '" data-zm-field="width" value="' + m.width + '"></div>' +
            '<div class="field"><label>Створок</label><select data-zm-idx="' + idx + '" data-zm-field="doors">' + [1,2,3,4].map(function(v){ return '<option value="'+v+'"'+(m.doors===v?' selected':'')+'>'+v+'</option>'; }).join("") + '</select></div>' +
            '<div class="field"><label>Штанг</label><select data-zm-idx="' + idx + '" data-zm-field="rods"><option value="0"'+(m.rods===0?' selected':'')+'>Нет</option><option value="1"'+(m.rods===1?' selected':'')+'>1 шт.</option><option value="2"'+(m.rods===2?' selected':'')+'>2 шт.</option></select></div>' +
            '<div class="field"><label>Полок</label><input type="number" inputmode="numeric" min="0" max="20" step="1" data-zm-idx="' + idx + '" data-zm-field="shelves" value="' + m.shelves + '"></div>' +
            '<div class="field" data-zm-pos-wrap="' + idx + '" style="display:' + (showPos ? 'flex' : 'none') + ';"><label>Где полки</label><select data-zm-idx="' + idx + '" data-zm-field="shelfPos"><option value="auto"'+(m.shelfPos==="auto"?' selected':'')+'>Авто</option><option value="top"'+(m.shelfPos==="top"?' selected':'')+'>Сверху</option><option value="bottom"'+(m.shelfPos==="bottom"?' selected':'')+'>Снизу</option><option value="both"'+(m.shelfPos==="both"?' selected':'')+'>Св.+сн.</option></select></div>' +
            '<div class="field"><label title="Наружные ящики (отдельный цвет)">Нар. ящ.</label><input type="number" inputmode="numeric" min="0" max="6" step="1" data-zm-idx="' + idx + '" data-zm-field="drawersExt" value="' + m.drawersExt + '"></div>' +
            '<div class="field"><label title="Внутренние ящики за фасадом">Внутр. ящ.</label><input type="number" inputmode="numeric" min="0" max="12" step="1" data-zm-idx="' + idx + '" data-zm-field="drawersInt" value="' + m.drawersInt + '"></div>' +
            '<div class="field" data-zm-drcols-wrap="' + idx + '" style="display:' + (showDrOpts ? 'flex' : 'none') + ';"><label>Ящ. в ряду</label><select data-zm-idx="' + idx + '" data-zm-field="drawersPerRow"><option value="1"'+(m.drawersPerRow===1?' selected':'')+'>1 в ряду</option><option value="2"'+(m.drawersPerRow===2?' selected':'')+'>2 в ряду</option><option value="3"'+(m.drawersPerRow===3?' selected':'')+'>3 в ряду</option></select></div>' +
            '<div class="field" data-zm-under-wrap="' + idx + '" style="display:' + (showDrOpts ? 'flex' : 'none') + ';"><label>Под ящ.</label><input type="number" inputmode="numeric" min="0" max="6" step="1" data-zm-idx="' + idx + '" data-zm-field="shelvesUnderDrawers" value="' + m.shelvesUnderDrawers + '"></div>' +
            '<div class="field" data-zm-scols-wrap="' + idx + '" style="display:' + (hasSh ? 'flex' : 'none') + ';"><label>Стойки</label><select data-zm-idx="' + idx + '" data-zm-field="shelfSplitCols"><option value="2"'+(m.shelfSplitCols===2?' selected':'')+'>1 (на 2)</option><option value="3"'+(m.shelfSplitCols===3?' selected':'')+'>2 (на 3)</option></select></div>' +
          '</div>' +
          '<div data-zm-splits-wrap="' + idx + '">' + (typeof renderShelfSplitBarHtml === "function" ? renderShelfSplitBarHtml(sp, "data-zm-split-idx", idx) : "") + '</div>' +
          '<div class="w-mod-meta' + (sp && sp.splitShelves ? ' split' : '') + '" data-zm-meta="' + idx + '">' + esc(formatWzModMeta(sp, m)) + '</div>' +
        '</div>';
      }).join("");
    } else {
      cur.mods.forEach(function(m, idx) {
        var sp = cur.plan.secPlan[idx];
        var drTot = (m.drawersExt || 0) + (m.drawersInt || 0);
        var posW = listEl.querySelector('[data-zm-pos-wrap="' + idx + '"]'); if (posW) posW.style.display = (m.rods > 0 && m.shelves > 0) ? "flex" : "none";
        var dcW = listEl.querySelector('[data-zm-drcols-wrap="' + idx + '"]'); if (dcW) dcW.style.display = drTot > 0 ? "flex" : "none";
        var unW = listEl.querySelector('[data-zm-under-wrap="' + idx + '"]'); if (unW) unW.style.display = drTot > 0 ? "flex" : "none";
        var scW = listEl.querySelector('[data-zm-scols-wrap="' + idx + '"]'); if (scW) scW.style.display = (m.shelves > 0 || (drTot > 0 && m.shelvesUnderDrawers > 0)) ? "flex" : "none";
        var spW = listEl.querySelector('[data-zm-splits-wrap="' + idx + '"]'); if (spW && typeof renderShelfSplitBarHtml === "function") spW.innerHTML = renderShelfSplitBarHtml(sp, "data-zm-split-idx", idx);
        var mEl = listEl.querySelector('[data-zm-meta="' + idx + '"]'); if (mEl) { mEl.textContent = formatWzModMeta(sp, m); mEl.className = "w-mod-meta" + (sp && sp.splitShelves ? " split" : ""); }
      });
    }
  }

  function buildWorkzoneWaText(zObj) {
    var z = normalizeWorkzone(zObj || state.curZ);
    var r = calcWorkzone(z);
    var g = r.geo;
    var lines = [
      "Цена: " + fmt(r.rounded),
      "Рабочая зона (" + WZ_TYPE_LABELS[z.zoneType] + (z.sideCabEnabled ? " · Г-обр. с бок. шкафом" : "") + "): " + g.W + "×" + g.effH + " мм",
      "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (h=" + g.deskTopZ + " мм, толщ. " + g.topThick + " мм, " + WZ_SUPPORT_LABELS[z.deskSupportType] + (z.deskStiffener ? (", усиливающая планка " + z.deskStiffenerH + " мм") : "") + ")",
      "Столешница: " + WZ_COUNTER_LABELS[z.counterType] + " («" + getWzDecor(z.colorCounter).name + "»)" + (r.isCounter32 ? (" — " + r.counterSheets32 + " целых листа") : ""),
      "Корпус: " + getWardrobeMatRu(z.bodyMat) + " («" + getWzDecor(z.colorBody).name + "») | Фасад: " + getWardrobeMatRu(z.facadeMat) + " («" + getWzDecor(z.colorFacade).name + "»)"
    ];
    var drCols = [];
    if (z.colorDeskDrawers !== z.colorFacade && r.drDeskTotal > 0) drCols.push("ящ. в столе: «" + getWzDecor(z.colorDeskDrawers).name + "»");
    if (z.colorPedDrawers !== z.colorFacade && r.drPedTotal > 0) drCols.push("ящ. тумбы: «" + getWzDecor(z.colorPedDrawers).name + "»");
    if (z.colorCabExtDrawers !== z.colorFacade && r.drExtTotal > 0) drCols.push("нар. ящ. шкафов: «" + getWzDecor(z.colorCabExtDrawers).name + "»");
    if (drCols.length) lines.push("Отдельные цвета ящиков: " + drCols.join(", "));
    var opts = [];
    if (z.sideCabEnabled) {
      opts.push("боковой шкаф " + z.sideCabLength + "×" + z.sideCabDepth + " мм (" + (g.sidePlan ? g.sidePlan.totalDoors : 0) + " ств." + (z.sideCabCornerType === "open_shelves" ? (", угол: " + g.scOpenCnt + " откр. + " + g.scClosedCnt + " закр.") : "") + ")");
    }
    if (g.leftInlineActive) opts.push("пенал Л " + z.leftCabWidth + " мм");
    if (g.rightInlineActive) opts.push("пенал П " + z.rightCabWidth + " мм");
    if (r.drDeskTotal > 0) opts.push(r.drDeskTotal + " ящ. в столешнице");
    if (r.drExtTotal > 0) opts.push("наружн. ящ. шкафов: " + r.drExtTotal);
    if (r.drIntTotal > 0) opts.push("внутр. ящ. шкафов: " + r.drIntTotal);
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
          '<div><strong>Габариты:</strong> ' + g.W + '×' + g.effH + ' мм (' + esc(WZ_TYPE_LABELS[z.zoneType]) + (z.sideCabEnabled ? (', бок. шкаф ' + z.sideCabLength + '×' + z.sideCabDepth) : '') + ')</div>' +
          '<div><strong>Столешница:</strong> ' + esc(WZ_COUNTER_LABELS[z.counterType]) + ' · ' + esc(getWzDecor(z.colorCounter).name) + ' (' + g.deskW + '×' + g.effTopDepth + ' мм)</div>' +
          '<div><strong>Корпус / фасад / металл:</strong> ' + esc(getWzDecor(z.colorBody).name + " / " + getWzDecor(z.colorFacade).name + " / " + getWzMetal(z.colorMetal).name) + '</div>' +
          '<div><strong>Опоры / царга / тумба:</strong> ' + esc(WZ_SUPPORT_LABELS[z.deskSupportType] + (z.deskStiffener ? (" · царга " + z.deskStiffenerH + " мм") : "") + " · " + WZ_PED_LABELS[z.pedestalMode]) + '</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(r.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(r.mountNote + (r.deliveryNote ? (' · ' + r.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
  }

  function updateWorkzoneOutputs(z, rebuildInteriorDom) {
    var r = calcWorkzone(z);
    var g = r.geo;
    var effEl = document.getElementById("zEffHeight"); if (effEl) effEl.value = g.effH + " мм";
    var deskWEl = document.getElementById("zDeskWidth"); if (deskWEl) deskWEl.value = g.deskW + " мм";
    var geoEl = document.getElementById("zGeoSummary");
    if (geoEl) {
      geoEl.textContent = "Стол: " + g.deskW + "×" + g.effTopDepth + " мм (толщ. " + g.topThick + " мм, под ноги " + g.kneeSpaceW + " мм" +
        (z.deskStiffener ? (", царга " + z.deskStiffenerH + " мм") : "") + ")" +
        (r.isCounter32 ? (" · 32 мм = " + r.counterSheets32 + " цел. л.") : (r.isCounter16 ? (r.counter16InBody ? " · 16 мм в корпусе" : (" · 16 мм = " + r.counterSheets16 + " л.")) : "")) +
        (r.extraDrawerColorSheets > 0 ? (" · отд. цвета ящ.: +" + r.extraDrawerColorSheets + " л.") : "") +
        (r.savedSheets > 0 ? (" · объед. раскрой: −" + r.savedSheets + " л.") : "");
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
    renderWzInteriorEditor(z, g, !!rebuildInteriorDom);
    renderWorkzoneSvg(z, r);
    renderWorkzoneCutting(z, r);
    renderWorkzonePrintHeader(z, r);

    var sideTabBtn = document.querySelector('#zSchemeTabs [data-z-scheme="side"]');
    if (sideTabBtn) sideTabBtn.style.display = z.sideCabEnabled ? "inline-flex" : "none";

    var s1 = document.getElementById("zStep1Sum");
    if (s1) s1.textContent = WZ_TYPE_LABELS[z.zoneType] + " · " + g.W + "×" + g.effH + " мм · стол " + g.deskW + " мм";
    var s2 = document.getElementById("zStep2Sum");
    if (s2) s2.textContent = g.topThick + " мм · " + WZ_SUPPORT_LABELS[z.deskSupportType] + (z.deskStiffener ? " · царга" : "");

    if (typeof syncWorkshopNotesUI === "function") syncWorkshopNotesUI("z", z);
    document.querySelectorAll('#zDimSteppers [data-preset-target="zCeiling"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(z.ceiling));
    });
    document.querySelectorAll('#zDimSteppers [data-preset-target="zDeskDepth"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(z.deskDepth));
    });
    if (state.mode === "workzone") updateMobileStickyBar(fmt(r.rounded), g.deskW + " мм · " + g.topThick + " мм ▾");
    renderCalcLeadBrief("workzone");
    recordHistorySnapshot("workzone", z);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderWorkzone(rebuildInteriorDom) {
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
    var supPaid = (z.deskSupportType === "furn_legs" || z.deskSupportType === "metal_custom");
    document.getElementById("zDeskSupportQtyWrap").style.display = supPaid ? "flex" : "none";
    document.getElementById("zDeskSupportPriceWrap").style.display = supPaid ? "flex" : "none";
    setValIfIdle("zDeskSupportQty", z.deskSupportQty);
    setValIfIdle("zDeskSupportPrice", z.deskSupportType === "metal_custom" ? z.metalLegPrice : z.furnLegPrice);
    var supPrLbl = document.getElementById("zDeskSupportPriceLbl");
    if (supPrLbl) supPrLbl.textContent = z.deskSupportType === "metal_custom" ? "Цена оп. (₽)" : "Цена ножки (₽)";

    document.getElementById("zDeskStiffener").checked = !!z.deskStiffener;
    document.getElementById("zDeskStiffenerCfg").style.display = z.deskStiffener ? "flex" : "none";
    setValIfIdle("zDeskStiffenerH", z.deskStiffenerH);
    document.getElementById("zDeskStiffenerPos").value = z.deskStiffenerPos;

    // Боковой шкаф Г-образно
    document.getElementById("zSideCabEnabled").checked = !!z.sideCabEnabled;
    document.getElementById("zSideCabCfg").style.display = z.sideCabEnabled ? "block" : "none";
    document.getElementById("zSideCabSide").value = z.sideCabSide;
    setValIfIdle("zSideCabLength", z.sideCabLength);
    setValIfIdle("zSideCabDepth", z.sideCabDepth);
    document.getElementById("zSideCabCornerType").value = z.sideCabCornerType;
    var isComboC = (z.sideCabCornerType === "open_shelves");
    document.getElementById("zSideCabCornerOpenWrap").style.display = isComboC ? "flex" : "none";
    document.getElementById("zSideCabCornerClosedWrap").style.display = isComboC ? "flex" : "none";
    document.getElementById("zSideCabCornerBotWrap").style.display = isComboC ? "inline-flex" : "none";
    setValIfIdle("zSideCabCornerOpenCount", z.sideCabCornerOpenCount);
    setValIfIdle("zSideCabCornerClosedCount", z.sideCabCornerClosedCount);
    document.getElementById("zSideCabCornerBottomDoor").checked = !!z.sideCabCornerBottomDoor;

    // Прямые пеналы
    document.getElementById("zLeftCabEnabled").checked = !!z.leftCabEnabled;
    document.getElementById("zLeftCabEnabled").disabled = sideL;
    document.getElementById("zLeftCabRow").style.display = (z.leftCabEnabled && !sideL) ? "flex" : "none";
    setValIfIdle("zLeftCabWidth", z.leftCabWidth);
    document.getElementById("zLeftCabType").value = z.leftCabType;

    document.getElementById("zRightCabEnabled").checked = !!z.rightCabEnabled;
    document.getElementById("zRightCabEnabled").disabled = sideR;
    document.getElementById("zRightCabRow").style.display = (z.rightCabEnabled && !sideR) ? "flex" : "none";
    setValIfIdle("zRightCabWidth", z.rightCabWidth);
    document.getElementById("zRightCabType").value = z.rightCabType;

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

    updateWorkzoneOutputs(z, !!rebuildInteriorDom);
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
    if (changedId === "zCounterType" && cMapMat && cMapMat !== document.getElementById("zBodyMat").value) newSyncCnt = false;
    z.counterType = newCounter;
    z.counterSyncBody = newSyncCnt;
    z.deskDrawers = Math.max(0, Math.min(3, Math.floor(Number(document.getElementById("zDeskDrawers").value) || 0)));
    n = parseOptNum(document.getElementById("zDeskDrawerH")); if (n !== null && n >= 90) z.deskDrawerH = Math.min(180, Math.round(n));

    var prevSup = z.deskSupportType;
    z.deskSupportType = document.getElementById("zDeskSupportType").value || "none";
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

    z.deskStiffener = document.getElementById("zDeskStiffener").checked;
    n = parseOptNum(document.getElementById("zDeskStiffenerH")); if (n !== null && n >= 50) z.deskStiffenerH = Math.min(250, Math.round(n));
    z.deskStiffenerPos = document.getElementById("zDeskStiffenerPos").value || "back";

    z.sideCabEnabled = document.getElementById("zSideCabEnabled").checked;
    z.sideCabSide = document.getElementById("zSideCabSide").value === "right" ? "right" : "left";
    n = parseOptNum(document.getElementById("zSideCabLength")); if (n !== null && n >= 1000) z.sideCabLength = Math.min(4000, Math.round(n));
    n = parseOptNum(document.getElementById("zSideCabDepth")); if (n !== null && n >= 400) z.sideCabDepth = Math.min(650, Math.round(n));
    z.sideCabCornerType = document.getElementById("zSideCabCornerType").value || "open_shelves";
    n = parseOptNum(document.getElementById("zSideCabCornerOpenCount")); if (n !== null && n >= 0) z.sideCabCornerOpenCount = Math.min(6, Math.floor(n));
    n = parseOptNum(document.getElementById("zSideCabCornerClosedCount")); if (n !== null && n >= 0) z.sideCabCornerClosedCount = Math.min(6, Math.floor(n));
    z.sideCabCornerBottomDoor = document.getElementById("zSideCabCornerBottomDoor").checked;

    var prevLW = z.leftCabWidth, prevRW = z.rightCabWidth;
    var prevLT = z.leftCabType, prevRT = z.rightCabType;
    z.leftCabEnabled = document.getElementById("zLeftCabEnabled").checked;
    n = parseOptNum(document.getElementById("zLeftCabWidth")); if (n !== null && n >= 300) z.leftCabWidth = Math.min(1200, Math.round(n));
    z.leftCabType = document.getElementById("zLeftCabType").value || "shelves";
    if (changedId === "zLeftCabWidth" && z.leftCabWidth !== prevLW && z.leftCabModules.length === 1) z.leftCabModules[0].width = z.leftCabWidth;
    if (changedId === "zLeftCabType" && z.leftCabType !== prevLT) z.leftCabModules = buildDefaultPenalModules(z.leftCabWidth, z.leftCabType, z.leftCabType === "shelves_drawers" ? 2 : 0, 0);

    z.rightCabEnabled = document.getElementById("zRightCabEnabled").checked;
    n = parseOptNum(document.getElementById("zRightCabWidth")); if (n !== null && n >= 300) z.rightCabWidth = Math.min(1200, Math.round(n));
    z.rightCabType = document.getElementById("zRightCabType").value || "shelves_drawers";
    if (changedId === "zRightCabWidth" && z.rightCabWidth !== prevRW && z.rightCabModules.length === 1) z.rightCabModules[0].width = z.rightCabWidth;
    if (changedId === "zRightCabType" && z.rightCabType !== prevRT) z.rightCabModules = buildDefaultPenalModules(z.rightCabWidth, z.rightCabType, z.rightCabType === "shelves_drawers" ? 2 : 0, 0);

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
    if (changedId === "zCounterSyncBody" && z.counterSyncBody) z.colorCounter = z.colorBody;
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

    var needRebuildInt = (changedId === "zSideCabEnabled" || changedId === "zLeftCabEnabled" || changedId === "zRightCabEnabled" || changedId === "zLeftCabType" || changedId === "zRightCabType" || changedId === "zSideCabSide");
    renderWorkzone(needRebuildInt);
  }

  function addWzExtra(kind, name, qty, price) {
    normalizeWorkzone(state.curZ);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curZ.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderWorkzone(false);
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }

  function initWorkzoneEvents() {
    var ids = [
      "zName", "zZoneType", "zWallWidth", "zCeiling", "zStretch", "zFillerLeft", "zFillerRight", "zFillerTop",
      "zWinWidth", "zWinAlign", "zWinOffsetLeft", "zWinSillH", "zWinHeight", "zWinSillDepth", "zHasRadiator", "zHasVentGrille", "zSillFoamWork",
      "zUpperMode", "zUpperGap", "zUpperHeight", "zUpperDepth", "zUpperShelves", "zUpperLed",
      "zSeats", "zDeskHeight", "zDeskDepth", "zCounterType", "zCounterSyncBody", "zDeskDrawers", "zDeskDrawerH",
      "zDeskSupportType", "zDeskSupportQty", "zDeskSupportPrice", "zDeskStiffener", "zDeskStiffenerH", "zDeskStiffenerPos",
      "zSideCabEnabled", "zSideCabSide", "zSideCabLength", "zSideCabDepth", "zSideCabCornerType",
      "zSideCabCornerOpenCount", "zSideCabCornerClosedCount", "zSideCabCornerBottomDoor",
      "zLeftCabEnabled", "zLeftCabWidth", "zLeftCabType",
      "zRightCabEnabled", "zRightCabWidth", "zRightCabType",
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

    var exBtn = document.getElementById("zExamplePresetBtn");
    if (exBtn) {
      exBtn.addEventListener("click", function() {
        state.curZ = buildExampleWorkzonePreset();
        wzActiveInteriorTarget = "side";
        renderWorkzone(true);
        toast("Загружен пресет Г-образной рабочей зоны с боковым шкафом");
      });
    }

    // Палитра цветов (7 зон, включая 3 независимые зоны ящиков)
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
        } else if (wzActiveColorZone === "desk_dr") {
          z.colorDeskDrawers = v;
        } else if (wzActiveColorZone === "ped_dr") {
          z.colorPedDrawers = v;
        } else if (wzActiveColorZone === "cab_ext_dr") {
          z.colorCabExtDrawers = v;
        } else {
          var prevFac = z.colorFacade;
          z.colorFacade = v;
          if (z.colorDeskDrawers === prevFac) z.colorDeskDrawers = v;
          if (z.colorPedDrawers === prevFac) z.colorPedDrawers = v;
          if (z.colorCabExtDrawers === prevFac) z.colorCabExtDrawers = v;
        }
        renderWorkzone(false);
      });
    }

    // Редактор внутренностей шкафа (боковой шкаф + пенал Л + пенал П)
    var intTabs = document.getElementById("zIntTabs");
    if (intTabs) {
      intTabs.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-wz-int-tab]");
        if (!btn) return;
        wzActiveInteriorTarget = btn.getAttribute("data-wz-int-tab") || "side";
        renderWorkzone(true);
      });
    }
    var addSecBtn = document.getElementById("zIntAddModBtn");
    if (addSecBtn) {
      addSecBtn.addEventListener("click", function() {
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur) return;
        if (ctx.cur.mods.length >= 6) { toast("Максимум 6 секций в одном шкафу"); return; }
        ctx.cur.mods.push(createWzCabSection(500, { doors: 1, rods: 0, shelves: 4 }));
        renderWorkzone(true);
      });
    }
    var eqSecBtn = document.getElementById("zIntEqualizeBtn");
    if (eqSecBtn) {
      eqSecBtn.addEventListener("click", function() {
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur || !ctx.cur.mods.length) return;
        var n = ctx.cur.mods.length, tW = ctx.cur.targetW;
        var each = Math.floor(tW / n / 10) * 10, rem = tW - each * n;
        for (var i = 0; i < n; i++) ctx.cur.mods[i].width = each;
        var ix = 0;
        while (rem >= 10) { ctx.cur.mods[ix].width += 10; rem -= 10; ix = (ix + 1) % n; }
        if (rem > 0) ctx.cur.mods[0].width += rem;
        renderWorkzone(true);
        toast("Ширины секций выровнены по " + tW + " мм");
      });
    }
    var autoShBtn = document.getElementById("zIntAutoShelvesBtn");
    if (autoShBtn) {
      autoShBtn.addEventListener("click", function() {
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur) return;
        ctx.cur.mods.forEach(function(m, idx) {
          var sp = ctx.cur.plan.secPlan[idx];
          var drTop = sp && sp.zones ? sp.zones.drZ1 : 0;
          var freeH = Math.max(200, g.cabClearH - drTop);
          if ((Number(m.rods) || 0) === 0) m.shelves = Math.max(1, Math.floor(freeH / 330));
          else if (Number(m.rods) === 1) { m.shelves = freeH >= 1500 ? 2 : 1; m.shelfPos = freeH >= 1500 ? "both" : "top"; }
          else { m.shelves = 1; m.shelfPos = "top"; }
        });
        renderWorkzone(true);
        toast("Полки расставлены автоматически");
      });
    }

    var intListEl = document.getElementById("zIntModulesList");
    if (intListEl) {
      intListEl.addEventListener("input", function(e) {
        var idxStr = e.target.getAttribute("data-zm-idx"), fld = e.target.getAttribute("data-zm-field");
        if (idxStr == null || !fld || e.target.tagName === "SELECT") return;
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur) return;
        var m = ctx.cur.mods[Number(idxStr)]; if (!m) return;
        var num = parseOptNum(e.target);
        if (num !== null) {
          if (fld === "width") { if (num >= 250) m.width = Math.min(2000, Math.round(num)); }
          else if (fld === "shelves") m.shelves = Math.max(0, Math.min(20, Math.floor(num)));
          else if (fld === "drawersExt") m.drawersExt = Math.max(0, Math.min(6, Math.floor(num)));
          else if (fld === "drawersInt") m.drawersInt = Math.max(0, Math.min(12, Math.floor(num)));
          else if (fld === "shelvesUnderDrawers") m.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(num)));
          else return;
        }
        updateWorkzoneOutputs(z, false);
      });
      intListEl.addEventListener("change", function(e) {
        var idxStr = e.target.getAttribute("data-zm-idx"), fld = e.target.getAttribute("data-zm-field");
        if (idxStr == null || !fld) return;
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur) return;
        var m = ctx.cur.mods[Number(idxStr)]; if (!m) return;
        if (fld === "width") { var nw = parseOptNum(e.target); m.width = Math.max(250, Math.min(2000, Math.round(nw === null ? m.width : nw))); e.target.value = m.width; }
        else if (fld === "doors") m.doors = Math.max(1, Math.min(4, Math.floor(Number(e.target.value) || 1)));
        else if (fld === "rods") m.rods = Math.max(0, Math.min(2, Math.floor(Number(e.target.value) || 0)));
        else if (fld === "shelves") { var ns = parseOptNum(e.target); m.shelves = Math.max(0, Math.min(20, Math.floor(ns === null ? m.shelves : ns))); e.target.value = m.shelves; }
        else if (fld === "shelfPos") m.shelfPos = e.target.value;
        else if (fld === "drawersExt") { var ne = parseOptNum(e.target); m.drawersExt = Math.max(0, Math.min(6, Math.floor(ne === null ? m.drawersExt : ne))); e.target.value = m.drawersExt; }
        else if (fld === "drawersInt") { var ni = parseOptNum(e.target); m.drawersInt = Math.max(0, Math.min(12, Math.floor(ni === null ? m.drawersInt : ni))); e.target.value = m.drawersInt; }
        else if (fld === "drawersPerRow") m.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(e.target.value) || 1)));
        else if (fld === "shelvesUnderDrawers") { var nu = parseOptNum(e.target); m.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(nu === null ? m.shelvesUnderDrawers : nu))); e.target.value = m.shelvesUnderDrawers; }
        else if (fld === "shelfSplitCols") m.shelfSplitCols = (Number(e.target.value) === 3) ? 3 : 2;
        updateWorkzoneOutputs(z, false);
      });
      intListEl.addEventListener("click", function(e) {
        var z = normalizeWorkzone(state.curZ), g = workzoneGeo(z), ctx = getWzInteriorCtx(z, g);
        if (!ctx.cur) return;
        var mods = ctx.cur.mods;
        var spIdx = e.target.getAttribute("data-zm-split-idx");
        if (spIdx != null) {
          var m = mods[Number(spIdx)]; if (!m) return;
          var mMode = e.target.getAttribute("data-ws-mode"), mTog = e.target.getAttribute("data-ws-toggle");
          if (mMode) { m.shelfSplitMode = mMode; if (mMode !== "custom") m.shelfSplits = []; updateWorkzoneOutputs(z, false); return; }
          if (mTog != null && typeof toggleSectionShelfSplit === "function") {
            var spCur = ctx.cur.plan.secPlan[Number(spIdx)];
            var nextCfg = toggleSectionShelfSplit({ mode: m.shelfSplitMode || "auto", indices: m.shelfSplits || [] }, spCur, Number(mTog));
            m.shelfSplitMode = nextCfg.mode; m.shelfSplits = nextCfg.indices;
            updateWorkzoneOutputs(z, false); return;
          }
        }
        var mv = e.target.getAttribute("data-zm-move");
        if (mv != null) {
          var i1 = Number(mv), i2 = i1 + Number(e.target.getAttribute("data-dir"));
          if (i2 >= 0 && i2 < mods.length) { var tmp = mods[i1]; mods[i1] = mods[i2]; mods[i2] = tmp; renderWorkzone(true); }
          return;
        }
        var dp = e.target.getAttribute("data-zm-dup");
        if (dp != null) {
          if (mods.length >= 6) { toast("Максимум 6 секций"); return; }
          var cp = clone(mods[Number(dp)]); cp.id = uid(); mods.splice(Number(dp) + 1, 0, cp); renderWorkzone(true); return;
        }
        var dl = e.target.getAttribute("data-zm-del");
        if (dl != null && mods.length > 1) { mods.splice(Number(dl), 1); renderWorkzone(true); }
      });
    }

    var plPre = document.getElementById("zPlinthPreset");
    if (plPre) {
      plPre.addEventListener("change", function() {
        if (this.value === "custom") { var inp = document.getElementById("zPlinthH"); if (inp) { inp.focus(); inp.select(); } return; }
        state.curZ.plinthHeight = Number(this.value) || 100;
        document.getElementById("zPlinthH").value = state.curZ.plinthHeight;
        renderWorkzone(false);
      });
    }

    var Z_BLUR_RULES = {
      zWallWidth:                { prop: "wallWidth",                def: 2400, min: 1000, max: 5000, isInt: true },
      zCeiling:                  { prop: "ceiling",                  def: 2600, min: 2000, max: 3500, isInt: true },
      zFillerLeft:               { prop: "fillerLeft",               def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerRight:              { prop: "fillerRight",              def: 0,    min: 0,    max: 200,  isInt: true },
      zFillerTop:                { prop: "fillerTop",                def: 0,    min: 0,    max: 250,  isInt: true },
      zWinWidth:                 { prop: "winWidth",                 def: 1400, min: 400,  max: 3200, isInt: true },
      zWinOffsetLeft:            { prop: "winOffsetLeft",            def: 500,  min: 0,    max: 4000, isInt: true },
      zWinSillH:                 { prop: "winSillH",                 def: 800,  min: 550,  max: 1200, isInt: true },
      zWinHeight:                { prop: "winHeight",                def: 1400, min: 800,  max: 2200, isInt: true },
      zWinSillDepth:             { prop: "winSillDepth",             def: 250,  min: 0,    max: 500,  isInt: true },
      zUpperGap:                 { prop: "upperGap",                 def: 600,  min: 400,  max: 1200, isInt: true },
      zUpperHeight:              { prop: "upperHeight",              def: 720,  min: 300,  max: 1400, isInt: true },
      zUpperDepth:               { prop: "upperDepth",               def: 320,  min: 200,  max: 500,  isInt: true },
      zUpperShelves:             { prop: "upperShelves",             def: 2,    min: 0,    max: 4,    isInt: true },
      zDeskHeight:               { prop: "deskHeight",               def: 750,  min: 600,  max: 900,  isInt: true },
      zDeskDepth:                { prop: "deskDepth",                def: 600,  min: 450,  max: 900,  isInt: true },
      zDeskDrawerH:              { prop: "deskDrawerH",              def: 120,  min: 90,   max: 180,  isInt: true },
      zDeskSupportQty:           { prop: "deskSupportQty",           def: 1,    min: 1,    max: 6,    isInt: true },
      zDeskStiffenerH:           { prop: "deskStiffenerH",           def: 100,  min: 50,   max: 250,  isInt: true },
      zSideCabLength:            { prop: "sideCabLength",            def: 2200, min: 1000, max: 4000, isInt: true },
      zSideCabDepth:             { prop: "sideCabDepth",             def: 600,  min: 400,  max: 650,  isInt: true },
      zSideCabCornerOpenCount:   { prop: "sideCabCornerOpenCount",   def: 3,    min: 0,    max: 6,    isInt: true },
      zSideCabCornerClosedCount: { prop: "sideCabCornerClosedCount", def: 1,    min: 0,    max: 6,    isInt: true },
      zLeftCabWidth:             { prop: "leftCabWidth",             def: 500,  min: 300,  max: 1200, isInt: true },
      zRightCabWidth:            { prop: "rightCabWidth",            def: 500,  min: 300,  max: 1200, isInt: true },
      zCabDepth:                 { prop: "cabDepth",                 def: 550,  min: 350,  max: 650,  isInt: true },
      zPlinthH:                  { prop: "plinthHeight",             def: 100,  min: 30,   max: 200,  isInt: true },
      zAntresolH:                { prop: "antresolHeight",           def: 350,  min: 220,  max: 700,  isInt: true },
      zPedestalWidth:            { prop: "pedestalWidth",            def: 400,  min: 300,  max: 700,  isInt: true },
      zPedestalDrawers:          { prop: "pedestalDrawers",          def: 3,    min: 1,    max: 5,    isInt: true },
      zCableGrommets:            { prop: "cableGrommets",            def: 1,    min: 0,    max: 4,    isInt: true },
      zWaste:                    { prop: "waste",                    def: 15,   min: 0,    max: 50,   isInt: false },
      zCutKerf:                  { prop: "cutKerf",                  def: 4,    min: 0,    max: 12,   isInt: false },
      zCutTrim:                  { prop: "cutTrim",                  def: 10,   min: 0,    max: 30,   isInt: false }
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
        renderWorkzone(false);
      });
    });

    // Переключатель схем (Фасад / План / Разрез / Бок. шкаф / Наполнение / Все)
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
        var iEl = document.getElementById("zSvgInner");
        if (iEl) iEl.classList.toggle("svg-pane-hidden", mode !== "inner" && mode !== "all");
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
      if (idx != null) { state.curZ.customExtras.splice(Number(idx), 1); renderWorkzone(false); }
    });

    // Кнопки управления
    document.getElementById("zSaveBtn").addEventListener("click", function() {
      var obj = clone(state.curZ); obj.kind = "workzone";
      if (!obj.id) obj.id = uid();
      var i = state.projects.findIndex(function(p) { return p.id === obj.id; });
      stampProjectSave(obj, i >= 0 ? state.projects[i] : null);
      state.curZ.id = obj.id;
      state.curZ.updatedAt = obj.updatedAt;
      state.curZ._rev = obj._rev;
      if (state.deleted && state.deleted[obj.id]) delete state.deleted[obj.id];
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
      renderWorkzone(true);
    });
    document.getElementById("zVariantBtn").addEventListener("click", function() { createProjectVariant("workzone"); });
    document.getElementById("zUndoBtn").addEventListener("click", function() { applyHistoryStep("workzone", "undo"); });
    document.getElementById("zRedoBtn").addEventListener("click", function() { applyHistoryStep("workzone", "redo"); });
    document.getElementById("zCopyBtn").addEventListener("click", function() { copyText(buildWorkzoneWaText(state.curZ), "Оффер скопирован для WA/TG"); });
    document.getElementById("zShareBtn").addEventListener("click", function() { exportOrShareScheme("workzone", true); });
    document.getElementById("zExportPngBtn").addEventListener("click", function() { exportOrShareScheme("workzone", false); });
    document.getElementById("zZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("workzone"); });
    ["zSvgFacade", "zSvgPlan", "zSvgSection", "zSvgSide", "zSvgInner"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("dblclick", function() { openSvgZoomModal("workzone"); });
    });
    document.getElementById("zPrintBtn").addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("workzone");
      else printWithClass("print-client");
    });
    document.getElementById("zCopyPartsBtn").addEventListener("click", function() {
      var r = calcWorkzone(state.curZ);
      copyText(formatCutPartsText(state.curZ.name || "Рабочая зона", r.geo.W + "×" + r.geo.effH + " мм", r, state.curZ.workshopNotes), "Деталировка и раскрой скопированы");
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
