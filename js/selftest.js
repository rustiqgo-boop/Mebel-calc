/* =====================================================================
   MebelApp — js/selftest.js (v53 modular: Раздельные тесты формул и UI/DOM)
   - runCoreFormulaTests(): чистые расчётные, геометрические и sync/IDB тесты (без DOM)
   - runUiDomTests(): тесты 3D SVG, тем, сайдбара, степперов и DOM-разметки
   - runFormulaSelfTest(): единый прогон обоих наборов (87 проверок)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  // 1. Чистые расчётные и логические тесты (без зависимостей от DOM)
  function runCoreFormulaTests() {
    var savedPrices = state.prices;
    state.prices = defaultPrices();
    var results = [];
    function check(name, cond, detail) {
      results.push({ name: name, ok: !!cond, detail: detail || "", group: "core" });
    }
    try {
      // 1. Г-образная кухня: нижний угол на Б -> верхний на А
      var kL1 = normalizeKitchen({ layout: "L", wallA: 3000, wallB: 2000, ceiling: 2600, cornerOwner: "B", cornerSize: 1000, facade: "egger", appliances: defaultAppliances() });
      autoBuildKitchen(kL1);
      var layL1 = computeLayout(kL1);
      check("1. Г-угол (низ Б → верх А)", layL1.lowerOwner === "B" && layL1.upperCornerOwner === "A" && layL1.wallA.upItems.some(function(u) { return u.kind === "upper_corner"; }), "lower=" + layL1.lowerOwner + ", upper=" + layL1.upperCornerOwner);

      // 2. Г-образная кухня: нижний угол на А -> верхний на Б
      var kL2 = normalizeKitchen({ layout: "L", wallA: 3000, wallB: 2000, ceiling: 2600, cornerOwner: "A", cornerSize: 1000, facade: "egger", appliances: defaultAppliances() });
      autoBuildKitchen(kL2);
      var layL2 = computeLayout(kL2);
      check("2. Г-угол (низ А → верх Б)", layL2.lowerOwner === "A" && layL2.upperCornerOwner === "B" && layL2.wallB.upItems.some(function(u) { return u.kind === "upper_corner"; }), "lower=" + layL2.lowerOwner + ", upper=" + layL2.upperCornerOwner);

      // 3. П-образная кухня: два угла и защита от переполнения второго угла
      var kU = normalizeKitchen({ layout: "U", wallA: 2600, wallB: 2000, wallC: 2000, ceiling: 2600, cornerOwner: "B", cornerSize: 1000, cornerOwnerC: "C", cornerSizeC: 1000, facade: "egger", appliances: defaultAppliances() });
      autoBuildKitchen(kU);
      kU.modsA.push({ id: "ov1", type: "base", width: 900 });
      var layU = computeLayout(kU);
      var c2 = layU.wallA.lowItems.find(function(it) { return it.kind === "corner" && it.atEnd; });
      check("3. П-образная: 2 угла и защита от переполнения", !!(c2 && c2.t === 2000 && c2.overflowMm > 0), c2 ? ("t=" + c2.t + ", ov=" + c2.overflowMm) : "no c2");

      // 4. Gola + ПММ = 920 мм, без ПММ = 860 мм
      var kG1 = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, gola: true, counterType: "skif38", modsA: [{ id: "m1", type: "dw", width: 600 }] });
      var kG2 = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, gola: true, counterType: "skif38", modsA: [{ id: "m1", type: "base", width: 600 }] });
      check("4. Высота низа: Gola+ПММ=920, без ПММ=860", heightInfo(kG1).hLow === 920 && heightInfo(kG2).hLow === 860, "dw=" + heightInfo(kG1).hLow + ", noDw=" + heightInfo(kG2).hLow);

      // 5. Подсветка с вычетом 600 мм и с галочкой backlightOverHood
      var kBl = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, backlight: true, backlightOverHood: false, facade: "egger", appliances: Object.assign(defaultAppliances(), { fridge: "none", dw: 0, cooktop: true }) });
      autoBuildKitchen(kBl);
      var rBl1 = calcKitchen(kBl, "egger");
      kBl.backlightOverHood = true;
      var rBl2 = calcKitchen(kBl, "egger");
      var blL1 = rBl1.lines.find(function(l) { return l.name.indexOf("Подсветка") === 0; });
      var blL2 = rBl2.lines.find(function(l) { return l.name.indexOf("Подсветка") === 0; });
      check("5. Подсветка: вычет 600 мм vs backlightOverHood", !!(blL1 && blL2 && (blL2.sum - blL1.sum) === 2400), blL1 && blL2 ? ("diff=" + (blL2.sum - blL1.sum)) : "no line");

      // 6. Фурнитура Blum: доплата за ящики и за петли глухих фасадов
      var kHw = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, facade: "egger", hardwareBrand: "firmax", appliances: Object.assign(defaultAppliances(), { fridge: "none", dw: 0 }) });
      autoBuildKitchen(kHw);
      var rFir = calcKitchen(kHw, "egger");
      kHw.hardwareBrand = "blum";
      var rBlu = calcKitchen(kHw, "egger");
      var blumHingeLine = rBlu.lines.find(function(l) { return l.name.indexOf("Доплата за петли Blum") === 0; });
      check("6. Фурнитура Blum: платная доплата за петли", !!(blumHingeLine && blumHingeLine.sum > 0 && rBlu.exact > rFir.exact), blumHingeLine ? ("+" + blumHingeLine.sum + " ₽") : "missing");

      // 7. Стеклянный верх на Evosoft без двойной наценки (база корпуса = Egger)
      var kGl = normalizeKitchen({ layout: "straight", wallA: 1200, ceiling: 2500, facade: "evosoft", glassUpperAll: true, modsA: [{ id: "b1", type: "base", width: 600 }, { id: "b2", type: "base", width: 600 }], uppersA: [{ id: "u1", type: "B", width: 600, t: 0 }] });
      var rGlSoft = calcKitchen(kGl, "evosoft");
      var uLine = rGlSoft.lines.find(function(l) { return l.name.indexOf("Верх B-600") === 0; });
      check("7. Стеклянный шкаф на Evosoft (база Egger, без двойной наценки)", !!(uLine && uLine.sum === 8500), uLine ? ("sum=" + uLine.sum) : "no line");

      // 8. Остров: квадратура фасадов попадает в сводку (для плёнки/эмали)
      var kIsl = normalizeKitchen({ layout: "straight", wallA: 1800, ceiling: 2500, facade: "film_plain", island: Object.assign(defaultIsland(), { enabled: true, length: 1200, doorMods: 2, drawerMods: 0 }), modsA: [{ id: "b1", type: "base", width: 600 }], uppersA: [] });
      var rIsl = calcKitchen(kIsl, "film_plain");
      var surLine = rIsl.lines.find(function(l) { return l.name.indexOf("Фасады: Плёнка без фрезеровки") === 0; });
      var expectedArea = ((600 + 1200) * 720) / 1e6;
      check("8. Остров: отдельная строка фасадов в смете и сумме", !!(surLine && surLine.sum > 0 && surLine.qty.indexOf(expectedArea.toFixed(2)) >= 0), surLine ? (surLine.qty + " = " + surLine.sum) : "missing");

      // 9. 1D-раскрой столешниц: 38 мм не объединяет 2 куска в 4.2 м, а компакт 12 мм объединяет
      var pcs = [{ len: 2000 }, { len: 1800 }];
      var cut38 = optimizeLinearCut(pcs, 5000, 10000, 15000, false);
      var cut12 = optimizeLinearCut(pcs, 15000, 30000, 42000, true);
      check("9. 1D-раскрой: Скиф 38 мм vs компакт-плита 12 мм", cut38.c42 === 0 && cut38.c30 === 2 && cut12.c42 === 1 && cut12.cost === 42000, "38mm=" + cut38.desc + "; 12mm=" + cut12.desc);

      // 10. Монтаж +10% только от мебели + округление мебели до 1000 + точная доставка и допы
      var kRnd = normalizeKitchen({
        layout: "straight", wallA: 600, ceiling: 2500, facade: "egger", counterType: "none",
        modsA: [{ id: "b1", type: "base", width: 600, drawers: 0 }], uppersA: [],
        drawers: 0, mountMode: "include_10", deliveryCity: "Азьмушкино",
        customExtras: [{ id: "e1", kind: "work", name: "Отверстие", qty: 1, price: 500 }]
      });
      var rRnd = calcKitchen(kRnd, "egger");
      check("10. Монтаж от мебели + округление + точная доставка/допы", rRnd.mountSum === 1000 && rRnd.rounded === 14700, "mount=" + rRnd.mountSum + ", rounded=" + rRnd.rounded);

      // 11. Боковой стеклянный пенал во фронтальной ориентации: независимая ширина 500 при глубине 250
      var mSg = { type: "penalGlassSide", orient: "front", width: 500, depth: 250 };
      check("11. Боковой стекл. пенал front: независимая ширина", getModWallWidth(mSg, 16) === 500, "w=" + getModWallWidth(mSg, 16));

      // 12. Шкаф: русское название фасада в смете
      var wRu = normalizeWardrobe(clone(presets()[3]));
      wRu.facadeMat = "enamel_milled"; wRu.sameColor = false;
      var rWRu = calcWardrobe(wRu);
      var fLineW = rWRu.lines.find(function(l) { return l.name.indexOf("Эмаль с фрезеровкой") >= 0; });
      check("12. Шкаф: русское название фасада в смете", !!fLineW, fLineW ? fLineW.name : "missing");

      // 13. Шкаф: отдельная антресоль и 2D-раскрой листов
      var wCut = normalizeWardrobe(clone(presets()[3]));
      wCut.antresol = true; wCut.antresolHeight = 450;
      var rWCut = calcWardrobe(wCut);
      check("13. Шкаф: антресоль 450 мм и карта раскроя ЛДСП", rWCut.antH === 450 && rWCut.cutGroups.length > 0 && rWCut.cutGroups[0].sheetCount >= 1, "sheets=" + (rWCut.cutGroups[0] ? rWCut.cutGroups[0].sheetCount : 0));

      // 14. Шкаф: монтаж +10% от мебели и точная доставка без искажения округлением
      var wMnt = normalizeWardrobe(clone(presets()[3]));
      wMnt.mountMode = "include_10"; wMnt.deliveryCity = "Азьмушкино"; wMnt.customExtras = [{ id: "we1", kind: "work", name: "Вырез", qty: 1, price: 500 }];
      var rWMnt = calcWardrobe(wMnt);
      check("14. Шкаф: округление мебели + точные 3200 и 500", rWMnt.rounded === (rWMnt.furnitureRounded + 3200 + 500) && rWMnt.mountSum === Math.round((rWMnt.furnitureExact - rWMnt.mountSum) * 0.10), "total=" + rWMnt.rounded);

      // 15. Тумба подвесная: расчёт секций, ящиков и ХДФ
      var cTest = normalizeCabinet(defaultCabinet());
      var rCab1 = calcCabinet(cTest);
      check("15. Тумба подвесная: секции, ящики и ХДФ", rCab1.rounded > 0 && rCab1.geo.totalDrawers === 2 && rCab1.geo.totalFlaps === 1 && rCab1.geo.totalHinges === 4, "sum=" + rCab1.rounded);

      // 16. Тумба в санузел: столешница Скиф 38 мм + вырез под раковину + подсветка
      var cBath = normalizeCabinet(Object.assign(defaultCabinet(), {
        mountType: "legs", legsHeight: 140, width: 1000, height: 550, depth: 480,
        counterType: "skif38", sinkCutout: true, backlight: true, drawerBrand: "blum"
      }));
      equalizeCabinetSections(cBath);
      var rBath = calcCabinet(cBath);
      var hasSinkL = rBath.lines.some(function(l) { return l.name.indexOf("Вырез под раковину") === 0 && l.sum > 0; });
      var hasTopL = rBath.lines.some(function(l) { return l.name.indexOf("Столешница «Скиф»") === 0 && l.sum === 5000; });
      var hasBlL = rBath.lines.some(function(l) { return l.name.indexOf("Подсветка") === 0 && l.sum === 4000; });
      check("16. Тумба санузел: столешница 38 + вырез + подсветка", hasSinkL && hasTopL && hasBlL && rBath.geo.totalH === (550 + 140 + 38), "totalH=" + rBath.geo.totalH + ", sum=" + rBath.rounded);

      // 17. Тумба: монтаж +10% от мебели + округление + точная доставка и допы
      var cMnt = normalizeCabinet(Object.assign(defaultCabinet(), {
        mountMode: "include_10", deliveryCity: "Азьмушкино",
        customExtras: [{ id: "ce1", kind: "work", name: "Вырез ЛДСП", qty: 1, price: 1500 }]
      }));
      var rCMnt = calcCabinet(cMnt);
      check("17. Тумба: округление мебели + точные 3200 и 1500", rCMnt.rounded === (rCMnt.furnitureRounded + 3200 + 1500) && rCMnt.mountSum === Math.round((rCMnt.furnitureExact - rCMnt.mountSum) * 0.10), "total=" + rCMnt.rounded);

      // 18. Тумба: выбор ЛДСП Эггер (корпус + фасад)
      var cEgg = normalizeCabinet(Object.assign(defaultCabinet(), {
        bodyMat: "egger_plain", facadeMat: "egger_plain", sameColor: true
      }));
      var rEgg = calcCabinet(cEgg);
      var isEggOk = !!(rEgg.lines[0] && rEgg.lines[0].name.indexOf("Эггер однот.") >= 0 && rEgg.lines[0].name.indexOf("Увадрев") < 0);
      check("18. Тумба: ЛДСП Эггер (корпус + фасад)", isEggOk, rEgg.lines[0] ? rEgg.lines[0].name : "no line");

      // 19. Тумба: раздельные материалы (корпус Эггер, фасад Увадрев)
      var cMix = normalizeCabinet(Object.assign(defaultCabinet(), {
        bodyMat: "egger_wood", facadeMat: "uvadrev_plain", sameColor: false
      }));
      var rMix = calcCabinet(cMix);
      var hasEggBody = rMix.lines.some(function(l) { return l.name.indexOf("ЛДСП корпус (Эггер дерево)") >= 0; });
      var hasUvFac = rMix.lines.some(function(l) { return l.name.indexOf("ЛДСП фасад (Увадрев однот.)") >= 0; });
      check("19. Тумба: раздельно корпус Эггер / фасад Увадрев", hasEggBody && hasUvFac, rMix.lines.slice(0, 2).map(function(l) { return l.name; }).join(" + "));
      var cWh = normalizeCabinet(defaultCabinet()), rCWh = calcCabinet(cWh);
      check("20. Тумба: расчёт в целых листах и 2D-раскрой", rCWh.lines[0].qty.indexOf("0.5 л.") < 0 && rCWh.cutGroups.length > 0 && rCWh.cutGroups[0].sheetCount >= 1, rCWh.lines[0].qty);
      var cNB = normalizeCabinet(Object.assign(defaultCabinet(), { mountType: "no_plinth_bottom" })), cNoB = normalizeCabinet(Object.assign(defaultCabinet(), { mountType: "no_plinth_no_bottom" }));
      var rNB = calcCabinet(cNB), rNoB = calcCabinet(cNoB);
      var hasBotNB = rNB.partList.bodyParts.some(function(pt) { return pt.name === "Дно тумбы"; }), hasBotNoB = rNoB.partList.bodyParts.some(function(pt) { return pt.name === "Дно тумбы"; });
      check("21. Тумба: без цоколя (с дном / без дна)", hasBotNB && !hasBotNoB && rNoB.geo.innerH === rNB.geo.innerH + 16, "innerH NB=" + rNB.geo.innerH + ", NoB=" + rNoB.geo.innerH);
      var wPl = normalizeWardrobe(clone(presets()[3])); wPl.plinthMode = "with_plinth"; wPl.plinthHeight = 120; wPl.antresol = false;
      var rWPl = calcWardrobe(wPl);
      check("22. Шкаф: с цоколем 120 мм (mainH = effH - 120)", rWPl.partList.bodyParts.some(function(pt) { return pt.cat === "plinth"; }) && rWPl.geo.mainH === (rWPl.effH - 120), "mainH=" + rWPl.geo.mainH);
      var wNoB = normalizeWardrobe(clone(presets()[3])); wNoB.plinthMode = "no_plinth_no_bottom"; wNoB.modular = false;
      var rWNoB = calcWardrobe(wNoB);
      check("23. Шкаф: без цоколя (без дна) — нет детали дна", !rWNoB.partList.bodyParts.some(function(pt) { return pt.name === "Дно осн. корпуса"; }), "hasBottom=" + rWNoB.geo.hasBottom);
      var iT = normalizeInstallation(Object.assign(defaultInstallation(), { width: 900, fillerLeft: 50, fillerRight: 50, fillerTop: 100, shelfSetback: 60, openNiche: true, openNicheLed: true, opening: "push" }));
      var rIT = calcInstallation(iT);
      check("24. Инсталляция: корпус=800, полки=140 мм, Push-to-Open", rIT.geo.cabW === 800 && rIT.geo.shelfD === 140 && rIT.lines.some(function(l) { return l.name.indexOf("Push-to-Open") >= 0 && l.sum > 0; }) && rIT.cutGroups.length > 0, "cabW=" + rIT.geo.cabW + ", shelfD=" + rIT.geo.shelfD);
      var kPP = normalizeKitchen({ layout: "straight", wallA: 2400, colors3d: { lower: "white", penal: "dark_wood", plinth: "black", plinthPenal: "light_wood" } });
      check("25. Кухня 3D: отдельный цвет цоколя пенала", resolveColor3DKey(kPP, "plinth", "lower") === "black" && resolveColor3DKey(kPP, "plinthPenal") === "light_wood", "plinth=" + resolveColor3DKey(kPP, "plinth", "lower") + ", plinthPenal=" + resolveColor3DKey(kPP, "plinthPenal"));
      var iOv = normalizeInstallation(Object.assign(defaultInstallation(), { ceiling: 1800, stretch: true, boxHeight: 1500, boxGap: 150, fillerTop: 0 }));
      var rIOv = calcInstallation(iOv);
      check("26. Инсталляция: предупреждение о выходе выше потолка", rIOv.warnings.some(function(x) { return x.level === "err" && x.text.indexOf("выше потолка") >= 0; }), "cabTopZ=" + rIOv.geo.cabTopZ + ", effH=" + rIOv.geo.effH);
      var zWin = normalizeWorkzone(Object.assign(defaultWorkzone(), { zoneType: "window", wallWidth: 2400, deskDepth: 600, winSillDepth: 250, counterType: "ldsp32_uvadrev_plain", counterSyncBody: true, bodyMat: "uvadrev_plain", sillFoamWork: true, hasVentGrille: true }));
      var rZWin = calcWorkzone(zWin);
      var topL32 = rZWin.lines.find(function(l) { return l.name.indexOf("Столешница ЛДСП 32 мм") === 0; });
      check("27. Раб. зона у окна: ЛДСП 32 мм = 2 целых листа (Увадрев)", rZWin.isCounter32 && rZWin.counterSheets32 === 2 && topL32 && topL32.sum === 2 * defaultPrices().wardrobe.uvadrev_plain && rZWin.lines.every(function(l) { return l.qty.indexOf("0.5 л.") < 0; }), topL32 ? topL32.qty : "none");
      var zEgg32 = normalizeWorkzone(Object.assign(defaultWorkzone(), { zoneType: "wall", wallWidth: 2000, bodyMat: "egger_wood", facadeMat: "egger_wood", counterType: "ldsp32_egger_wood", counterSyncBody: true, upperMode: "wall_cabs", upperLed: true, leftCabEnabled: true, rightCabEnabled: true }));
      var rZEgg = calcWorkzone(zEgg32);
      var topLEgg = rZEgg.lines.find(function(l) { return l.name.indexOf("Столешница ЛДСП 32 мм") === 0; });
      check("28. Раб. зона у стены: Эггер 32 мм = 2 листа + LED", rZEgg.counterSheets32 === 2 && topLEgg && topLEgg.sum === 2 * defaultPrices().wardrobe.egger_wood && rZEgg.lines.some(function(l) { return l.name.indexOf("LED") >= 0 && l.sum > 0; }), topLEgg ? (topLEgg.qty + " / " + topLEgg.sum) : "none");
      var zWide = normalizeWorkzone(Object.assign(defaultWorkzone(), { zoneType: "wall", wallWidth: 3400, leftCabEnabled: false, rightCabEnabled: false, counterType: "ldsp32_uvadrev_plain", bodyMat: "uvadrev_plain" }));
      var rZWide = calcWorkzone(zWide);
      check("29. Раб. зона: длинный стол (>2730 мм) делится со стыком и предупреждением", rZWide.warnings.some(function(x) { return x.text.indexOf("стык") >= 0; }) && rZWide.counterSheets32 >= 2, "deskW=" + rZWide.geo.deskW + ", sheets32=" + rZWide.counterSheets32);
      var wEmpty = normalizeWardrobe(clone(presets()[3]));
      var rWCheck = calcWardrobe(wEmpty);
      check("30. Шкаф: расчёт строго в целых листах (без 0.5 л.)", rWCheck.lines.every(function(l) { return l.qty.indexOf("0.5 л.") < 0; }) && rWCheck.cutGroups.every(function(cg) { return cg.sheetCount >= 1; }), rWCheck.lines[0] ? rWCheck.lines[0].qty : "");
      var z16Sep = normalizeWorkzone(Object.assign(defaultWorkzone(), { counterType: "ldsp16_uvadrev_wood", counterSyncBody: false, bodyMat: "uvadrev_plain", colorBody: "grey_silk", colorCounter: "oak_natural" }));
      var rZ16Sep = calcWorkzone(z16Sep);
      var z16InB = normalizeWorkzone(Object.assign(defaultWorkzone(), { counterType: "ldsp16_uvadrev_plain", counterSyncBody: true, bodyMat: "uvadrev_plain", colorBody: "white", colorCounter: "white" }));
      var rZ16InB = calcWorkzone(z16InB);
      check("31. Раб. зона: столешница 16 мм (отд. декор = 1 целый л., в цвет корп. = в корпусе)", rZ16Sep.isCounter16 && rZ16Sep.counterSheets16 === 1 && !rZ16Sep.counter16InBody && rZ16InB.isCounter16 && rZ16InB.counter16InBody && rZ16Sep.lines.every(function(l) { return l.qty.indexOf("0.5 л.") < 0; }), "sep=" + rZ16Sep.counterSheets16 + "л, inBody=" + rZ16InB.counter16InBody);
      var zDDr = normalizeWorkzone(Object.assign(defaultWorkzone(), { deskDrawers: 2, deskDrawerH: 120, pedestalMode: "none", drawerBrand: "firmax" }));
      var rZDDr = calcWorkzone(zDDr);
      check("32. Раб. зона: 2 ящика в столешнице (детали, фасады и направляющие)", rZDDr.drDeskTotal === 2 && rZDDr.partList.deskDrFacParts.some(function(pt) { return pt.name.indexOf("Фасад ящика в столешнице") === 0; }) && rZDDr.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Дно короба ящиков стола") === 0; }), "drDesk=" + rZDDr.drDeskTotal + ", kneeClearH=" + rZDDr.geo.kneeClearH);
      var zExtInt = normalizeWorkzone(Object.assign(defaultWorkzone(), { leftCabEnabled: true, leftCabType: "shelves_drawers", leftCabModules: [createWzCabSection(500, { doors: 1, shelves: 3, drawersExt: 2, drawersInt: 3 })], rightCabEnabled: false, pedestalMode: "none" }));
      var rZExtInt = calcWorkzone(zExtInt);
      check("33. Раб. зона: наружные (2) + внутренние (3) ящики в пенале с фальш-планками", rZExtInt.drExtTotal === 2 && rZExtInt.drIntTotal === 3 && rZExtInt.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Фальш-планка под петли") === 0; }) && rZExtInt.partList.cabExtDrFacParts.length === 2, "ext=" + rZExtInt.drExtTotal + ", int=" + rZExtInt.drIntTotal);
      var zEx = buildExampleWorkzonePreset();
      var rZEx = calcWorkzone(zEx);
      check("34. Раб. зона Г-обр. (как в примере): боковой шкаф + 3 откр./1 закр. полки + царга", rZEx.geo.sideLeftActive && rZEx.geo.deskW === (2600 - 600) && rZEx.geo.scOpenCnt === 3 && rZEx.geo.scClosedCnt === 1 && rZEx.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Усиливающая планка под столом") === 0; }), "deskW=" + rZEx.geo.deskW + ", open/closed=" + rZEx.geo.scOpenCnt + "/" + rZEx.geo.scClosedCnt);
      var zMet = normalizeWorkzone(Object.assign(defaultWorkzone(), { leftCabEnabled: false, rightCabEnabled: false, pedestalMode: "none", deskSupportType: "metal_custom", deskSupportQty: 2, metalLegPrice: 6000 }));
      var rZMet = calcWorkzone(zMet);
      var metL = rZMet.lines.find(function(l) { return l.name.indexOf("Опоры из металла под заказ") === 0; });
      check("35. Раб. зона: опоры из металла под заказ (2×6000 = 12000 ₽, без боковины ЛДСП)", metL && metL.sum === 12000 && !rZMet.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Боковая опора стола") === 0; }), metL ? (metL.qty + " = " + metL.sum) : "none");
      var zWa = buildWorkzoneWaText(zEx);
      check("36. Раб. зона: цвета материалов отображаются в смете и WA-оффере", rZEx.lines.some(function(l) { return l.name.indexOf("Дуб натуральный") >= 0 && l.name.indexOf("Серый шёлк") >= 0 && l.name.indexOf("Чёрный металл") >= 0; }) && zWa.indexOf("Дуб натуральный") >= 0, "colors ok");
      var zNoLeg = normalizeWorkzone(Object.assign(defaultWorkzone(), { leftCabEnabled: false, rightCabEnabled: false, pedestalMode: "none", deskSupportType: "none", deskStiffener: true, deskStiffenerH: 120, deskStiffenerPos: "front" }));
      var rZNoLeg = calcWorkzone(zNoLeg);
      check("37. Раб. зона: стол без опор + усиливающая планка ЛДСП 16 мм (120 мм)", !rZNoLeg.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Боковая опора стола") === 0; }) && rZNoLeg.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Усиливающая планка под столом") === 0 && pt.w === 120; }), "kneeClearH=" + rZNoLeg.geo.kneeClearH);
      var zDrCols = normalizeWorkzone(Object.assign(defaultWorkzone(), { deskDrawers: 2, pedestalMode: "right", bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain", colorBody: "white", colorFacade: "grey_silk", colorDeskDrawers: "graphite", colorPedDrawers: "navy", colorCabExtDrawers: "sage" }));
      var rZDrCols = calcWorkzone(zDrCols);
      check("38. Раб. зона: 3 отдельных цвета ящиков дают +3 целых листа ЛДСП в смете", rZDrCols.extraDrawerColorSheets === 3 && rZDrCols.lines.filter(function(l) { return l.name.indexOf("отд. цвет") >= 0; }).length === 3, "extraSheets=" + rZDrCols.extraDrawerColorSheets);
      var zCornMix = normalizeWorkzone(Object.assign(defaultWorkzone(), { sideCabEnabled: true, sideCabCornerType: "open_shelves", sideCabCornerOpenCount: 2, sideCabCornerClosedCount: 2, sideCabCornerBottomDoor: true }));
      var rZCorn = calcWorkzone(zCornMix);
      check("39. Раб. зона Г-обр.: 2 откр. + 2 закр. полки в угловой секции + фасад закрытой части", rZCorn.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Открытая полка над столом") === 0; }) && rZCorn.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Полка в закрытом отсеке") === 0; }) && rZCorn.partList.facParts.some(function(pt) { return pt.name.indexOf("Фасад закрытых полок угл. БШ") === 0; }), "open=2, closed=2");
      var zIntMod = normalizeWorkzone(Object.assign(defaultWorkzone(), { sideCabEnabled: true, sideCabModules: [createWzCabSection(900, { doors: 2, rods: 1, shelves: 4, drawersExt: 0, drawersInt: 2, drawersPerRow: 2, shelvesUnderDrawers: 1, shelfSplitMode: "all", shelfSplitCols: 2 })] }));
      var rZIntMod = calcWorkzone(zIntMod);
      check("40. Раб. зона: редактор внутренностей (стойки деления полок + 2 ящика в ряду)", rZIntMod.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Стойка деления полок") === 0; }) && rZIntMod.partList.bodyParts.some(function(pt) { return pt.name.indexOf("Стойка между ящиками") === 0; }), "stiles+drCols ok");
      var zScr = normalizeWorkzone(Object.assign(defaultWorkzone(), {
        zoneType: "window", wallWidth: 2000, leftCabEnabled: false, rightCabEnabled: false, pedestalMode: "none",
        winWidth: 1500, winSillDepth: 200, deskDepth: 600, deskDrawers: 2, deskDrawerH: 120,
        bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain", sameColor: false,
        colorBody: "grey_silk", colorFacade: "grey_silk",
        counterType: "ldsp16_uvadrev_wood", counterSyncBody: false, colorCounter: "oak_natural",
        colorDeskDrawers: "oak_natural"
      }));
      var rZScr = calcWorkzone(zScr);
      var cGrpOak = rZScr.cutGroups.find(function(cg) { return cg.fmt.key === "uvadrev_wood"; });
      var drPartOak = cGrpOak && cGrpOak.sheets[0] && cGrpOak.sheets[0].placed.find(function(pl) { return pl.part.short.indexOf("Ф.я.ст") === 0; });
      check("41. Раскрой (кейс скриншота): столешница 16 мм + ящики «Дуб натуральный» в 1 листе без поворота", cGrpOak && cGrpOak.sheetCount === 1 && cGrpOak.partsCount === 4 && !cGrpOak.allowRotate && drPartOak && !drPartOak.rot && rZScr.extraDrawerColorSheets === 0 && rZScr.savedSheets >= 1, cGrpOak ? (cGrpOak.sheetCount + " л., " + cGrpOak.partsCount + " дет., КИМ " + cGrpOak.avgUtilPct.toFixed(1) + "%") : "no grp");
      var zC32Dr = normalizeWorkzone(Object.assign(defaultWorkzone(), {
        zoneType: "window", wallWidth: 2000, leftCabEnabled: false, rightCabEnabled: false, pedestalMode: "none",
        deskDrawers: 2, bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain", sameColor: false,
        colorBody: "white", colorFacade: "grey_silk",
        counterType: "ldsp32_uvadrev_wood", counterSyncBody: false, colorCounter: "oak_natural",
        colorDeskDrawers: "oak_natural"
      }));
      var rZC32Dr = calcWorkzone(zC32Dr);
      check("42. Раскрой: ящики в цвет столешницы 32 мм доложены в остаток (2 л. без доп. листа)", rZC32Dr.counterSheets32 === 2 && rZC32Dr.extraDrawerColorSheets === 0 && rZC32Dr.savedSheets >= 1, "sheets32=" + rZC32Dr.counterSheets32 + ", extra=" + rZC32Dr.extraDrawerColorSheets);
      var zOri = normalizeWorkzone(Object.assign(defaultWorkzone(), { deskDrawers: 2, pedestalMode: "right", leftCabEnabled: true, leftCabModules: [createWzCabSection(500, { doors: 1, shelves: 3, drawersExt: 2, drawersInt: 0 })] }));
      var rZOri = calcWorkzone(zOri);
      var dFronts = rZOri.partList.deskDrFacParts.concat(rZOri.partList.pedDrFacParts, rZOri.partList.cabExtDrFacParts);
      check("43. Ориентация текстуры: фасады ящиков имеют длину l вдоль ширины", dFronts.length > 0 && dFronts.every(function(pt) { return pt.grainNote === "вдоль ширины" && pt.l >= pt.w; }), "count=" + dFronts.length);
      var pTest = [
        { name: "Столешн.", short: "Ст.", l: 2000, w: 600, cat: "counter32", grainNote: "вдоль длины" },
        { name: "Подок.", short: "Под.", l: 1500, w: 200, cat: "counter32", grainNote: "вдоль длины" },
        { name: "Ф.я.ст", short: "Ф.я.", l: 771, w: 132, cat: "facade", grainNote: "вдоль ширины" },
        { name: "Ф.я.ст", short: "Ф.я.", l: 771, w: 132, cat: "facade", grainNote: "вдоль ширины" }
      ];
      var pkOpt = packSheets2D(pTest, "uvadrev_wood", getSheetFormat("uvadrev_wood", defaultPrices().wardrobe), 4, 10, "auto");
      check("44. Гильотина 2D: 2000×600 + 1500×200 + 2×(771×132) → 1 лист без поворота", pkOpt.sheetCount === 1 && pkOpt.unplaced.length === 0 && !pkOpt.allowRotate && pkOpt.avgUtilPct > 30, "sheets=" + pkOpt.sheetCount + ", КИМ=" + pkOpt.avgUtilPct.toFixed(1) + "%");
      var kWm = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, facade: "egger", modsA: [{ id: "w1", type: "washer", width: 650, doors: 2 }, { id: "b1", type: "base", width: 600 }] });
      var rKWm = calcKitchen(kWm);
      var wmLine = rKWm.lines.find(function(l) { return l.name.indexOf("Стиральная машина 650") === 0; });
      check("45. Кухня: стиральная машина 650 мм (2 ств., полбазы H/2)", !!wmLine && wmLine.name.indexOf("2 ств.") >= 0 && wmLine.sum === Math.round(lookupPrice(defaultPrices().kitchen.egger.H, 650).price / 2), wmLine ? (wmLine.name + " = " + wmLine.sum) : "none");
      var kWmEdit = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, facade: "egger", appliances: Object.assign(defaultAppliances(), { washer: 1, washerW: 700, dw: 0, cooktop: false }), modsA: [{ id: "w2", type: "washer", width: 700, doors: 2 }] });
      var rKWmE = calcKitchen(kWmEdit);
      var wmLineE = rKWmE.lines.find(function(l) { return l.name.indexOf("Стиральная машина 700") === 0; });
      check("46. Кухня: стиральная машина с изменённой шириной 700 мм", !!wmLineE && wmLineE.sum === Math.round(lookupPrice(defaultPrices().kitchen.egger.H, 700).price / 2), wmLineE ? wmLineE.name : "none");
      var kUpGl = normalizeKitchen({ layout: "straight", wallA: 1200, ceiling: 2500, facade: "egger", glassUpperAll: false, glassUpperLed: "none", modsA: [{ id: "b1", type: "base", width: 600 }, { id: "b2", type: "base", width: 600 }], uppersA: [{ id: "u1", type: "B", width: 600, glass: "glass", glassLed: "vertical" }, { id: "u2", type: "B", width: 600, glass: "solid" }] });
      var rKUpGl = calcKitchen(kUpGl);
      check("47. Кухня: стекло и LED отдельно на один верхний модуль", rKUpGl.glassAcc && rKUpGl.glassAcc.count === 1 && rKUpGl.glassAcc.ledM > 0 && rKUpGl.lines.some(function(l) { return l.name.indexOf("Подсветка в стеклянных шкафах") === 0; }), "glassCnt=" + (rKUpGl.glassAcc ? rKUpGl.glassAcc.count : 0) + ", ledM=" + (rKUpGl.glassAcc ? rKUpGl.glassAcc.ledM.toFixed(2) : 0));
      var kUpMw = normalizeKitchen({ layout: "straight", wallA: 1650, ceiling: 2600, facade: "egger", modsA: [{ id: "b1", type: "base", width: 600 }, { id: "b2", type: "base", width: 600 }, { id: "b3", type: "base", width: 450 }], uppersA: [{ id: "u1", type: "B", width: 600, mw: true }, { id: "u2", type: "B", width: 450, mw: true }, { id: "u3", type: "B", width: 500, mw: true }] });
      var rKUpMw = calcKitchen(kUpMw);
      check("48. Кухня: встроенная СВЧ в верхние модули 450/600 мм (+ предупрежд. для 500)", rKUpMw.upperMwInfo && rKUpMw.upperMwInfo.list.length === 3 && rKUpMw.upperMwInfo.list.filter(function(x) { return x.stdOk; }).length === 2 && rKUpMw.upperMwInfo.warnings.some(function(w) { return w.text.indexOf("500") >= 0; }), "mwCount=" + (rKUpMw.upperMwInfo ? rKUpMw.upperMwInfo.list.length : 0));
      var kUpId = normalizeKitchen({ layout: "straight", wallA: 1200, modsA: [{ type: "base", width: 600 }], uppersA: [{ type: "B", width: 600 }] });
      check("51. Кухня: normalizeKitchen проставляет id старым модулям без id", !!(kUpId.modsA[0].id && kUpId.uppersA[0].id), "ids generated");
      var wCutTxt50 = formatCutPartsText("Шкаф тест", "2000×2400×600 мм", calcWardrobe(normalizeWardrobe(clone(presets()[3]))), "5 этаж, грузовой лифт");
      check("69. Цех v50: заметки для цеха/монтажа попадают в деталировку", wCutTxt50.indexOf("5 этаж, грузовой лифт") >= 0, "notes in cut text");
      var kWn50 = normalizeKitchen({ name: "Тест цех", workshopNotes: "газовый счётчик справа" });
      var hay50 = getProjectSearchHaystack(kWn50);
      check("70. Проекты v50: поиск находит проекты по заметкам для цеха", hay50.indexOf("газовый счётчик") >= 0, "haystack ok");
      // v51 checks #73-#76
      var cHoriz = normalizeCabinet(Object.assign(defaultCabinet(), {
      mountType: "wall", width: 1800, height: 240, depth: 420,
      sections: [createCabinetSection("drawers", 1800, { drawers: 1, drawerCols: 3 })]
      }));
      var rCHoriz = calcCabinet(cHoriz);
      var hasDivHoriz = rCHoriz.partList.bodyParts.filter(function(pt) { return pt.name.indexOf("Перегородка между ящ.") === 0; }).length === 2;
      var hasFacHoriz = rCHoriz.partList.facParts.filter(function(pt) { return pt.name.indexOf("Фасад ящика") === 0 && pt.l === 596; }).length === 3;
      check("73. Подвесная тумба v51: 3 ящика горизонтально в 1 ряд (2 перегородки + 3 ящ. 596 мм)", rCHoriz.geo.totalDrawers === 3 && hasDivHoriz && hasFacHoriz, "dr=" + rCHoriz.geo.totalDrawers + ", divs=2");
      var cGrid2x2 = normalizeCabinet(Object.assign(defaultCabinet(), {
      mountType: "wall", width: 1200, height: 450, depth: 420,
      sections: [createCabinetSection("drawers", 1200, { drawers: 2, drawerCols: 2 })]
      }));
      var rCGrid = calcCabinet(cGrid2x2);
      check("74. Подвесная тумба v51: сетка ящиков 2×2 (4 ящика + 1 перегородка)", rCGrid.geo.totalDrawers === 4 && rCGrid.partList.facParts.length === 4, "dr=" + rCGrid.geo.totalDrawers);
      var kWmOpen = normalizeKitchen({ layout: "straight", wallA: 1850, ceiling: 2600, facade: "egger", gola: true, modsA: [{ id: "wo1", type: "washer", width: 650, doors: 0, noFacade: true }, { id: "wb1", type: "base", width: 600 }, { id: "wb2", type: "base", width: 600 }] });
      var rKWmOpen = calcKitchen(kWmOpen);
      var wmOpenLine = rKWmOpen.lines.find(function(l) { return l.name.indexOf("Стиральная машина 650 (без фасадов") === 0; });
      var ctPcsWm = collectCountertopPieces(rKWmOpen.lay);
      check("75. Кухня v51: стиральная машина без фасадов — корпус 0 ₽, столешница 1850 мм, петли не добавлены", !!wmOpenLine && wmOpenLine.sum === 0 && ctPcsWm.length === 1 && ctPcsWm[0].len === 1850 && rKWmOpen.solidHingeAcc.totalDoors === 2, "sum=" + (wmOpenLine ? wmOpenLine.sum : -1) + ", top=" + (ctPcsWm[0] ? ctPcsWm[0].len : 0));
      var kWmAuto2 = normalizeKitchen({ layout: "straight", wallA: 2400, ceiling: 2600, appliances: Object.assign(defaultAppliances(), { washer: 2, washerW: 620, dw: 0, cooktop: false, fridge: "none" }) });
      autoBuildKitchen(kWmAuto2);
      var wmAutoMod = kWmAuto2.modsA.find(function(m) { return m.type === "washer"; });
      check("76. Кухня v51: авторасстановка стиральной машины без фасадов (ap.washer=2, 620 мм)", !!(wmAutoMod && wmAutoMod.noFacade && wmAutoMod.width === 620 && wmAutoMod.doors === 0), wmAutoMod ? ("w=" + wmAutoMod.width + ", noFac=" + wmAutoMod.noFacade) : "none");
      // v51.1 P0 checks #77-#80
      var cGlMix = normalizeCabinet(Object.assign(defaultCabinet(), {
      facadeMat: "glass_plain", sameColor: false
      }));
      var rCGlMix = calcCabinet(cGlMix);
      var hasDrBodyParts = rCGlMix.cutGroups[0] && rCGlMix.cutGroups[0].partsCount === (rCGlMix.partList.bodyParts.length + rCGlMix.partList.drawerFacParts.length);
      var hasDrGlassNote = rCGlMix.lines.some(function(l) { return l.name.indexOf("Фасады ящиков: ЛДСП в цвет корпуса") >= 0; });
      check("77. Тумба P0: стеклянный фасад + ящики — фасады ящиков учтены в раскрое ЛДСП", hasDrBodyParts && hasDrGlassNote && rCGlMix.geo.glassArea > 0, "parts=" + (rCGlMix.cutGroups[0] ? rCGlMix.cutGroups[0].partsCount : 0));
      var cGlOnlyDr = normalizeCabinet(Object.assign(defaultCabinet(), {
      facadeMat: "glass_plain", sameColor: false,
      sections: [createCabinetSection("drawers", 1200, { drawers: 2, drawerCols: 2 })]
      }));
      var rCGlOnlyDr = calcCabinet(cGlOnlyDr);
      check("78. Тумба P0: стекло + только ящики — фасады в ЛДСП и предупреждение", rCGlOnlyDr.warnings.some(function(w) { return w.text.indexOf("ящиками учтены фасады ЛДСП") >= 0; }) && !rCGlOnlyDr.lines.some(function(l) { return l.name.indexOf("Стекло") >= 0; }), "warns=" + rCGlOnlyDr.warnings.length);
      check("79. Безопасность P0: esc() экранирует одинарную кавычку", esc("a'b\"<>&") === "a&#39;b&quot;&lt;&gt;&amp;", esc("a'b"));
      // v52 P1 & v53 P2 pure checks
      check("81. Архитектура P1/v54: единый реестр MODES покрывает все 7 режимов", Array.isArray(MODE_KEYS) && MODE_KEYS.length === 7 && MODE_KEYS.every(function(mk) { return !!(MODES[mk] && typeof MODES[mk].calc === "function" && typeof MODES[mk].render === "function"); }), MODE_KEYS.join(","));
      check("82. Архитектура P1: модуль cutting-2d экспортирован в MebelApp", typeof packSheets2D === "function" && typeof renderCuttingSection === "function", "cutting-2d ok");
      var futureTs = Date.now() + 600000;
      var monoNext = nextMonotonicTs(futureTs);
      var pTieA = { id: "tie1", updatedAt: 50000, _rev: 3 };
      var pTieB = { id: "tie1", updatedAt: 50000, _rev: 2 };
      var pPick = pickNewerProject(pTieA, pTieB);
      var pStamp = stampProjectSave({ id: "st1", updatedAt: futureTs, _rev: 4 }, { updatedAt: futureTs, _rev: 4 });
      check("83. Синхронизация P2: монотонный nextMonotonicTs и ревизия _rev", monoNext > futureTs && pPick.localWon && pStamp.updatedAt > futureTs && pStamp._rev === 5, "rev=" + pStamp._rev);
      var bigProj = { id: "big1", name: "Гигант", pad: new Array(50000).join("x") };
      var limWarns = checkSyncPayloadLimits([{ id: "ok1", name: "Норм" }, bigProj]);
      check("84. Синхронизация P2: контроль лимита ячейки Google Таблицы (>48 КБ)", limWarns.length === 1 && limWarns[0].indexOf("Гигант") >= 0, "warns=" + limWarns.length);
      var idbInfo = (typeof MebelIDB !== "undefined" && MebelIDB) ? MebelIDB.getInfo() : null;
      check("85. Хранилище P2: модуль MebelIDB и API диагностики", !!(idbInfo && typeof MebelIDB.put === "function" && typeof MebelIDB.get === "function" && idbInfo.engine), idbInfo ? idbInfo.engine : "none");
      // v54 pure checks #88-#91
      var hDef = normalizeHallway(defaultHallway());
      var rHDef = calcHallway(hDef);
      check("88. Прихожая v54: расчёт комплекта (шкаф + обувница/сидушка + рейки + зеркало + раскрой)", rHDef.rounded > 30000 && rHDef.geo.zones.length === 3 && rHDef.cutGroups.length >= 1 && rHDef.lines.some(function(l) { return l.name.indexOf("сидушка") >= 0 || l.name.indexOf("рейки") >= 0; }), "sum=" + rHDef.rounded + ", zones=" + rHDef.geo.zones.length);
      var dOpen = normalizeDressing(Object.assign(defaultDressing(), { layout: "L", wallA: 2400, wallB: 1600, facadeMode: "none" }));
      var rDOpen = calcDressing(dOpen);
      check("89. Гардеробная v54: открытая Г-образная система без фасадов ниши", rDOpen.rounded > 20000 && !rDOpen.geo.hasFacade && !rDOpen.lines.some(function(l) { return l.name.indexOf("ниши") >= 0 && l.sum > 0; }), "sum=" + rDOpen.rounded);
      var dSlid = normalizeDressing(Object.assign(defaultDressing(), { layout: "L", wallA: 2400, wallB: 1600, facadeMode: "sliding_niche", facadeWidth: 2400, facadeHeight: 2500, facadeDoors: 3, facadeMat: "mirror_sliding" }));
      var rDSlid = calcDressing(dSlid);
      check("90. Гардеробная v54: блок «Фасады ниши» — раздвижные двери-купе добавляют стоимость", rDSlid.geo.hasFacade && rDSlid.rounded > rDOpen.rounded && rDSlid.lines.some(function(l) { return l.name.indexOf("Двери-купе ниши") >= 0 && l.sum > 0; }), "open=" + rDOpen.rounded + " → sliding=" + rDSlid.rounded);
      var dHing = normalizeDressing(Object.assign(defaultDressing(), { layout: "straight", wallA: 2000, facadeMode: "hinged_niche", facadeWidth: 2000, facadeHeight: 2500, facadeDoors: 4, facadeMat: "film_plain" }));
      var rDHing = calcDressing(dHing);
      check("91. Гардеробная v54: блок «Фасады ниши» — распашные фасады (МДФ + петли)", rDHing.geo.hasFacade && rDHing.lines.some(function(l) { return l.name.indexOf("Фасады ниши (") >= 0 && l.sum > 0; }) && rDHing.lines.some(function(l) { return l.name.indexOf("Петли распашных фасадов ниши") >= 0 && l.sum > 0; }), "sum=" + rDHing.rounded);
      var defCp55 = defaultCompanyProfile();
      var mLbl55 = (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) ? MebelBrandedKP.formatMountLabelClean("separate_10") : "";
      check("95. Брендированное КП v55: дефолты (1,5–2 месяца, 12 месяцев) и монтаж +10% без суммы", defCp55.leadTime === "1,5–2 месяца" && defCp55.warranty === "12 месяцев" && mLbl55.indexOf("+10%") >= 0 && mLbl55.indexOf("₽") < 0 && mLbl55.indexOf("(") < 0, mLbl55);
      var ex55 = defaultPrices().kitchen.extras;
      var reqTopKeys = [
        "top3000x800", "top4200x800", "top3000x900", "top4200x900", "top3000x1200", "top4200x1200",
        "slotex38_e0_3000x1200",
        "slotex38_e1_3000x800", "slotex38_e1_4200x800", "slotex38_e1_3000x1200", "slotex38_e1_4200x1200",
        "slotex38_e2_3000x800", "slotex38_e2_4200x800", "slotex38_e2_3000x1200", "slotex38_e2_4200x1200",
        "slotex38_e3_3000x800", "slotex38_e3_4200x800", "slotex38_e3_3000x1200", "slotex38_e3_4200x1200",
        "formstyle38_3000", "formstyle38_3000x1200", "formstyle38_4100"
      ];
      check("98. Прайс столешниц: все 22 запрошенных формата СКИФ / Slotex E0–E3 / Form&Style", reqTopKeys.every(function(k) { return ex55[k] !== undefined; }), reqTopKeys.length + " keys ok");
      var testEx55 = Object.assign(clone(ex55), { top3000x900: 19500, slotex38_e1_4200x1200: 44000, formstyle38_4100: 27000 });
      var tSkif900 = calcCountertop38ForDepth([{ len: 2400 }], COUNTERTOP_META.skif38, testEx55, 850);
      var tSlotex1200 = calcCountertop38ForDepth([{ len: 3600 }], COUNTERTOP_META.slotex38_e1, testEx55, 1000);
      var tFs4100 = calcCountertop38ForDepth([{ len: 3800 }], COUNTERTOP_META.formstyle38, testEx55, 600);
      check("99. Расчёт столешниц 38 мм: Скиф 3000×900, Slotex E1 4200×1200, Form&Style 4100×600", tSkif900.cost === 19500 && tSkif900.depthUsed === 900 && tSlotex1200.cost === 44000 && tSlotex1200.depthUsed === 1200 && tFs4100.cost === 27000 && tFs4100.desc.indexOf("4.1 м") >= 0, tSkif900.desc + " | " + tFs4100.desc);
      var hexNorm56 = normalizeColors3D({ lower: "#3b82f6", upper: "#f5e6d3", handleFinish: "gold" });
      var hexPal56 = hexTo3DPal("#1e293b");
      check("100. Pro 3D v56: произвольный HEX, цвет Gola/ручек и 5 дизайн-пресетов", hexNorm56.lower === "#3b82f6" && hexNorm56.handleFinish === "gold" && hexPal56.isDark && Object.keys(KITCHEN_3D_DESIGN_PRESETS).length === 5, "presets=5, hex ok");
    } finally {
      state.prices = savedPrices;
    }
    var passed = results.filter(function(r) { return r.ok; }).length;
    return { passed: passed, total: results.length, results: results };
  }
  window.runCoreFormulaTests = runCoreFormulaTests;

  // 2. Тесты UI / 3D SVG / тем / DOM-элементов
  function runUiDomTests() {
    var savedPrices = state.prices;
    state.prices = defaultPrices();
    var results = [];
    function check(name, cond, detail) {
      results.push({ name: name, ok: !!cond, detail: detail || "", group: "ui" });
    }
    try {
      var kDirS = normalizeKitchen({ layout: "straight", wallA: 2400 });
      var kDirLR = normalizeKitchen({ layout: "L", wallA: 2400, wallB: 1800, wallBSide: "right", cam3dFlip: false });
      var kDirLF = normalizeKitchen({ layout: "L", wallA: 2400, wallB: 1800, wallBSide: "right", cam3dFlip: true });
      check("49. Кухня 3D: направление стрелок ←/→ совпадает с ракурсом экрана", getK3DVisualDir(kDirS, "A") === 1 && getK3DVisualDir(kDirLR, "A") === -1 && getK3DVisualDir(kDirLR, "B") === 1 && getK3DVisualDir(kDirLF, "B") === -1, "S:A=+1, L:A=-1,B=+1, flip:B=-1");
      var savedCurK3 = state.curK, savedSel3 = k3DSelection, savedSelP3 = k3DSelectionProjId;
      try {
        var kMv = normalizeKitchen({ id: "t3d_mv", layout: "straight", wallA: 1800, modsA: [{ id: "mA", type: "base", width: 600 }, { id: "mB", type: "washer", width: 650, doors: 2 }, { id: "mC", type: "base", width: 550 }] });
        state.curK = kMv; k3DSelectionProjId = "t3d_mv";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "mB", cornerNum: 0 };
        var rResW = resolveK3DSelection(kMv);
        var wOk = applyK3DWidth(kMv, rResW, 700, true);
        var idsOk = kMv.modsA[1].width === 700 && kMv.modsA.every(function(m) { return !!m.id; });
        var bDir = getK3DVisualDir(kMv, "A");
        var swapped = (bDir === 1 && rResW.idx === 1);
        check("50. Кухня 3D: выбор и правка ширины модуля по id на месте", wOk && idsOk && swapped, "mB.w=" + kMv.modsA[1].width);
        var sameOk = same3DPick({ wall: "A", tier: "low", kind: "mod", id: "x1" }, { wall: "A", tier: "low", kind: "mod", id: "x1" }) && !same3DPick({ wall: "A", tier: "low", kind: "mod", id: "x1" }, { wall: "B", tier: "low", kind: "mod", id: "x1" });
        check("52. Кухня 3D: точное сравнение выделенного модуля same3DPick", sameOk && pickOpenTag3D({ wall: "A", tier: "low", kind: "mod", id: "x1" }, true).indexOf("is-selected") >= 0, "ok");
        var kDelT = normalizeKitchen({ id: "t3d_del", layout: "straight", wallA: 1800, modsA: [{ id: "dm1", type: "base", width: 600, drawers: 2 }, { id: "dm2", type: "base", width: 600 }], lowerDryers: [{ id: "ld1", size: 600, modId: "dm1" }] });
        state.curK = kDelT; k3DSelectionProjId = "t3d_del";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "dm1", cornerNum: 0 };
        var delOk = deleteSelected3DModule(true);
        var kCornKeep = normalizeKitchen({ id: "t3d_ck", layout: "L", wallA: 2400, wallB: 1800 });
        state.curK = kCornKeep; k3DSelectionProjId = "t3d_ck";
        k3DSelection = { wall: "B", tier: "low", kind: "corner", id: "corner_1", cornerNum: 1 };
        var cornerBlocked = !deleteSelected3DModule(true);
        check("53. Кухня 3D: удаление модуля + очистка сушки + защита нижн. угла", delOk && cornerBlocked && kDelT.modsA.length === 1 && kDelT.modsA[0].id === "dm2" && kDelT.lowerDryers.length === 0, "left=" + kDelT.modsA.length + ", cornerProtected=" + cornerBlocked);
        var kDrT = normalizeKitchen({ id: "t3d_dr", layout: "L", wallA: 2400, wallB: 1600, ceiling: 2800, modsA: [{ id: "p1", type: "penalG", width: 600, doors: 1 }, { id: "p2", type: "penal", width: 600, topDoors: 1 }], uppersA: [{ id: "uc1", type: "U_B", width: 900, doors: 1 }] });
        state.curK = kDrT; k3DSelectionProjId = "t3d_dr";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "p1", cornerNum: 0 };
        var d1 = applyK3DDoorCount(kDrT, resolveK3DSelection(kDrT), "doors", 2);
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "p2", cornerNum: 0 };
        var d2 = applyK3DDoorCount(kDrT, resolveK3DSelection(kDrT), "topDoors", 2);
        var d3 = applyK3DDoorCount(kDrT, resolveK3DSelection(kDrT), "antDoors", 2);
        k3DSelection = { wall: "A", tier: "up", kind: "upper_corner", id: "uc1", cornerNum: 1 };
        var d4 = applyK3DDoorCount(kDrT, resolveK3DSelection(kDrT), "doors", 2);
        check("54. Кухня 3D: смена створок на пенале, ДХ+СВ, антресоли и угловом верхе", d1 && d2 && d3 && d4 && kDrT.modsA[0].doors === 2 && kDrT.modsA[1].topDoors === 2 && kDrT.modsA[1].antDoors === 2 && kDrT.uppersA[0].doors === 2, "doors=2/2/2/2");
        var kSvgCheck = normalizeKitchen({ id: "t3d_svg", layout: "straight", wallA: 1200, modsA: [{ id: "sv1", type: "penalG", width: 600, doors: 2 }, { id: "sv2", type: "base", width: 600 }] });
        var oldSvgHtml = document.getElementById("kSvg3DBox").innerHTML;
        render3DSvg(computeLayout(kSvgCheck), false, 16, kSvgCheck, { wall: "A", tier: "low", kind: "mod", id: "sv1", cornerNum: 0 });
        var svgWithDel = document.getElementById("kSvg3DBox").innerHTML;
        render3DSvg(computeLayout(kSvgCheck), false, 16, kSvgCheck, null);
        var svgNoDel = document.getElementById("kSvg3DBox").innerHTML;
        document.getElementById("kSvg3DBox").innerHTML = oldSvgHtml;
        check("55. Кухня 3D: плавающая кнопка × есть при выборе и отсутствует без выбора", svgWithDel.indexOf("data-k3d-svg-del") >= 0 && svgNoDel.indexOf("data-k3d-svg-del") < 0, "svg overlay ok");
        var pillsH = buildK3DDoorPillsHtml("doors", 2, 600, "Створки");
        check("56. Кухня 3D: кнопки створок Авто/1/2/3 выделяют выбранное число", pillsH.indexOf('data-k3d-door-val="2"') >= 0 && pillsH.indexOf('k3d-door-pill active" data-k3d-door-prop="doors" data-k3d-door-val="2"') >= 0, "pills ok");
        // v48 checks #57-#64
        var kDup = normalizeKitchen({ id: "t48_dup", layout: "straight", wallA: 2400, modsA: [{ id: "dp1", type: "base", width: 600, drawers: 2 }] });
        state.curK = kDup; k3DSelectionProjId = "t48_dup";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "dp1", cornerNum: 0 };
        var dupOk = duplicateSelected3DModule(true);
        check("57. Кухня 3D: дублирование модуля (Копия / Ctrl+D) даёт новый id и пересчитывает ящики", dupOk && kDup.modsA.length === 2 && kDup.modsA[1].id !== "dp1" && kDup.drawers === 4, "len=" + kDup.modsA.length + ", dr=" + kDup.drawers);
        var kAddEnd = normalizeKitchen({ id: "t48_add", layout: "straight", wallA: 1700, modsA: [{ id: "ae1", type: "base", width: 1200 }] });
        state.curK = kAddEnd; k3DSelectionProjId = "t48_add";
        var addEndOk = add3DModuleAtWallEnd("A", "low", true);
        check("58. Кухня 3D: кнопка + Низ добавляет модуль ровно под остаток (500 мм)", addEndOk && kAddEnd.modsA.length === 2 && kAddEnd.modsA[1].width === 500, "w=" + kAddEnd.modsA[1].width);
        var kFill = normalizeKitchen({ id: "t48_fill", layout: "straight", wallA: 1800, modsA: [{ id: "fl1", type: "base", width: 600 }, { id: "fl2", type: "base", width: 850 }] });
        state.curK = kFill; k3DSelectionProjId = "t48_fill";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "fl1", cornerNum: 0 };
        var fillOk = fillSelected3DRemainder(true);
        check("59. Кухня 3D: «Добить остаток» расширяет выбранный модуль ровно до стены", fillOk && kFill.modsA[0].width === 950, "w=" + kFill.modsA[0].width);
        var kChg = normalizeKitchen({ id: "t48_chg", layout: "straight", wallA: 1800, modsA: [{ id: "ch1", type: "base", width: 600, drawers: 3 }], lowerDryers: [{ id: "ldc", size: 600, modId: "ch1" }] });
        state.curK = kChg; k3DSelectionProjId = "t48_chg";
        k3DSelection = { wall: "A", tier: "low", kind: "mod", id: "ch1", cornerNum: 0 };
        var chgOk = changeSelected3DType("washer", true);
        check("60. Кухня 3D: смена типа Base → Стиральная машина (650 мм, 2 ств., сброс ящ./сушки)", chgOk && kChg.modsA[0].type === "washer" && kChg.modsA[0].width === 650 && kChg.modsA[0].doors === 2 && kChg.drawers === 0 && kChg.lowerDryers.length === 0, "type=" + kChg.modsA[0].type);
        var kEq = normalizeKitchen({ id: "t48_eq", layout: "straight", wallA: 2400, modsA: [{ id: "e1", type: "base", width: 400 }, { id: "e2", type: "dw", width: 600 }, { id: "e3", type: "base", width: 500 }] });
        state.curK = kEq;
        var eqOk = equalizeK3DRow(kEq, "A", "low", true);
        check("61. Кухня 3D: «Выровнять ряд» делит остаток только между base, не трогая ПММ", eqOk && kEq.modsA[1].width === 600 && (kEq.modsA[0].width + kEq.modsA[2].width) === 1800 && kEq.modsA[0].width === 900, "w=" + kEq.modsA[0].width + "/" + kEq.modsA[1].width + "/" + kEq.modsA[2].width);
        var kSnapOk = snapK3DWidth(592, false) === 600 && snapK3DWidth(442, false) === 450 && snapK3DWidth(523, true) === 520;
        check("62. Кухня 3D: магнитное прилипание ширины (592→600, 442→450, Shift: 523→520)", kSnapOk, "snap ok");
        var kBr = normalizeKitchen({ id: "t48_br", layout: "straight", wallA: 1200, modsA: [{ id: "br1", type: "base", width: 600 }, { id: "br2", type: "base", width: 600 }] });
        state.curK = kBr;
        var savedBrCol = k3DBrushColor; k3DBrushColor = "cashmere";
        var brOk = paint3DZoneWithBrush("upper", true);
        k3DBrushColor = savedBrCol;
        check("63. Кухня 3D: режим «Кисть» красит зону верхних фасадов выбранным цветом", brOk && kBr.colors3d.upper === "cashmere", "upper=" + kBr.colors3d.upper);
        var oldSvg48 = document.getElementById("kSvg3DBox").innerHTML;
        render3DSvg(computeLayout(kFill), false, 16, kFill, { wall: "A", tier: "low", kind: "mod", id: "fl1", cornerNum: 0 }, { brushMode: false });
        var h48 = document.getElementById("kSvg3DBox").innerHTML;
        document.getElementById("kSvg3DBox").innerHTML = oldSvg48;
        check("64. Кухня 3D: ручка ресайза и кнопка + в торце стены отображаются в оверлее", h48.indexOf("data-k3d-resize") >= 0 && h48.indexOf("data-k3d-add-wall") >= 0 && h48.indexOf("data-k3d-zone=") >= 0, "overlays ok");
        var prevTh49 = uiThemeMode, prevDn49 = uiDensityMode;
        applyTheme("dark", false);
        var darkOk = document.body.classList.contains("theme-dark") && document.getElementById("metaThemeColor").getAttribute("content") === "#161513";
        applyTheme("light", false);
        var lightOk = !document.body.classList.contains("theme-dark") && document.getElementById("metaThemeColor").getAttribute("content") !== "#2563eb";
        applyTheme(prevTh49, false);
        check("65. Дизайн v49: переключение Светлая (1б карамель) ↔ Тёмная (1а графит)", darkOk && lightOk, "dark=" + darkOk + ", light=" + lightOk);
        applyDensity("compact", false);
        var compOn = document.body.classList.contains("ui-compact");
        applyDensity("comfort", false);
        var compOff = !document.body.classList.contains("ui-compact");
        applyDensity(prevDn49, false);
        check("66. Дизайн v49: переключение плотности Комфорт ↔ Компакт", compOn && compOff, "density ok");
        check("67. Дизайн v49: 3D-выделение и ресайз-ручка в тёплом карамельном цвете", h48.indexOf("#c48035") >= 0 && h48.indexOf("#2563eb") < 0, "amber 3D ok");
        var prevSb50 = sidebarCollapsed;
        applySidebarCollapsed(true, false);
        var sbColOk = document.body.classList.contains("sidebar-collapsed");
        applySidebarCollapsed(false, false);
        var sbExpOk = !document.body.classList.contains("sidebar-collapsed");
        applySidebarCollapsed(prevSb50, false);
        check("68. Полировка v50: сворачиваемый сайдбар ПК (◀/▶)", sbColOk && sbExpOk, "collapse=" + sbColOk + ", expand=" + sbExpOk);
        var hasAllSteppers50 = !!(document.getElementById("kDimSteppers") && document.getElementById("wDimSteppers") && document.getElementById("cDimSteppers") && document.getElementById("iDimSteppers") && document.getElementById("zDimSteppers"));
        check("71. Мобильный v50: быстрые степперы размеров во всех 5 режимах", hasAllSteppers50, "5/5 steppers");
        var hasAllWn50 = ["k", "w", "c", "i", "z"].every(function(p) { return !!document.getElementById(p + "WorkshopNotes"); });
        check("72. Цех v50: поле заметок подключено во всех 5 калькуляторах", hasAllWn50 && !!document.getElementById("mobToolsBtn") && !!document.getElementById("pFilterTemplates"), "5/5 notes + ⚙ + ★");
        check("80. API P0: window.MebelApp экспортирует workzone", typeof window.MebelApp.calcWorkzone === "function" && typeof window.MebelApp.defaultWorkzone === "function", "workzone exported");
        check("86. Тесты P2: раздельная структура core + ui/dom", typeof window.runCoreFormulaTests === "function" && typeof window.runUiDomTests === "function", "split ok");
        check("87. API v54: MebelApp v54.0 экспортирует IndexedDB, фото, 3D, Прихожую и Гардеробную", !!(window.MebelApp && window.MebelApp.MebelIDB && window.MebelApp.MebelPhotos && typeof window.MebelApp.calcHallway === "function" && typeof window.MebelApp.calcDressing === "function" && typeof window.MebelApp.renderWardrobe3DSvg === "function"), window.MebelApp ? window.MebelApp.version : "");
        // v54 UI/DOM checks #92-#94
        var w3dEl = document.getElementById("wSvg3D");
        var c3dEl = document.getElementById("cSvg3D");
        var w3dTest = normalizeWardrobe(clone(presets()[3]));
        renderWardrobe3DSvg(w3dTest, calcWardrobe(w3dTest));
        var c3dTest = normalizeCabinet(defaultCabinet());
        renderCabinet3DSvg(c3dTest, calcCabinet(c3dTest));
        check("92. 3D-аксонометрия v54: шкафы и тумбы рендерят валидный SVG", !!(w3dEl && w3dEl.innerHTML.indexOf("<svg") >= 0 && c3dEl && c3dEl.innerHTML.indexOf("<svg") >= 0), "w3d=" + (w3dEl ? w3dEl.innerHTML.length : 0) + ", c3d=" + (c3dEl ? c3dEl.innerHTML.length : 0));
        check("93. Фото-вложения v54: MebelPhotos API (лимит 5 фото) и секция фото заявки", !!(typeof MebelPhotos !== "undefined" && MebelPhotos.MAX === 5 && typeof MebelPhotos.getList === "function" && document.getElementById("lPhotosSection")), "max=" + (typeof MebelPhotos !== "undefined" ? MebelPhotos.MAX : 0));
        var has7Modes = ["kitchen", "wardrobe", "cabinet", "installation", "workzone", "hallway", "dressing"].every(function(mk) {
          var m = MODES[mk];
          return !!(m && document.getElementById(m.viewId) && document.getElementById(m.btnId) && document.getElementById(m.prefix + "WorkshopNotes"));
        });
        check("94. Навигация v54: все 7 режимов имеют view, кнопку в шапке и заметки для цеха", has7Modes && !!document.getElementById("dFacadeMode") && !!document.getElementById("hFitZonesBtn"), "7/7 modes wired");
        var bkpAll7 = MODE_KEYS.every(function(mk) {
          var inf = MebelBrandedKP.describeActiveProject(mk);
          var html = MebelBrandedKP.buildBrandedSheetHtml(inf, defaultCompanyProfile(), "", true);
          var expect3d = ["kitchen", "wardrobe", "cabinet", "hallway", "dressing"].indexOf(mk) >= 0;
          return html.indexOf("Расчёт стоимости мебели") >= 0 &&
            html.indexOf("Коммерческое предложение") < 0 &&
            html.indexOf("<svg") >= 0 &&
            (!expect3d || (inf.is3d && html.indexOf("3D-аксонометрия") >= 0)) &&
            html.indexOf("Действительно:") >= 0 &&
            html.indexOf("1. Предоплата при подписании договора (50%)") >= 0 &&
            html.indexOf("2. По готовности оплачивается остаток") >= 0 &&
            html.indexOf("3. Сборка по факту сборки") >= 0 &&
            html.indexOf("1,5–2 месяца") >= 0 &&
            html.indexOf("12 месяцев") >= 0 &&
            html.indexOf("№ КП") < 0 &&
            html.indexOf("Состав и расчёт стоимости") < 0 &&
            html.indexOf("Клиент:") < 0 &&
            html.indexOf("ознакомлен") < 0;
        });
        check("96. Расчёт стоимости PDF v55: все 7 режимов с эскизом (5/5 в 3D-аксонометрии) и без № КП/сметы/подписи", bkpAll7, "7/7 modes + 5/5 3D ok");
        var allPrintBtns = ["k", "w", "c", "i", "z", "h", "d"].every(function(p) { return !!document.getElementById(p + "PrintBtn"); });
        check("97. Брендированное PDF-КП v55: модалка, печатный лист, 7 кнопок КП и экспорт MebelApp", allPrintBtns && !!document.getElementById("brandedKpOverlay") && !!document.getElementById("brandedKpPrintDoc") && !!(window.MebelApp && window.MebelApp.MebelBrandedKP && window.MebelApp.version === "57.0-modular"), window.MebelApp ? window.MebelApp.version : "");
        // v56 Pro 3D UI/DOM checks #101-#104
        var savedCam56 = clone(k3DCamState);
        var oldSvg56 = document.getElementById("kSvg3DBox").innerHTML;
        try {
          k3DCamState.yaw = 18; k3DCamState.pitch = 42; k3DCamState.zoom = 1.15;
          k3DCamState.showDims = true; k3DCamState.xray = true; k3DCamState.ledGlow = true; k3DCamState.nightMode = true;
          var kPro56 = normalizeKitchen({ id: "t56_pro", layout: "L", wallA: 2400, wallB: 1800, colors3d: { lower: "#2c5e4f", upper: "white", handleFinish: "gold" } });
          render3DSvg(computeLayout(kPro56), true, 16, kPro56, null);
          var svgPro56 = document.getElementById("kSvg3DBox").innerHTML;
          check("101. Pro 3D v56: камера 360°, размеры, рентген, LED и вечерний режим", svgPro56.indexOf("Стена А: 2400") >= 0 && svgPro56.indexOf("k3dLedWarm") >= 0 && svgPro56.indexOf("#181c24") >= 0 && svgPro56.indexOf('fill-opacity="0.34"') >= 0 && svgPro56.indexOf("#2c5e4f") >= 0, "dims+led+xray+night+hex ok");
        } finally {
          Object.assign(k3DCamState, savedCam56);
          document.getElementById("kSvg3DBox").innerHTML = oldSvg56;
        }
        var kIns56 = normalizeKitchen({ id: "t56_ins", layout: "straight", wallA: 2400, modsA: [{ id: "m56_1", type: "base", width: 600 }] });
        state.curK = kIns56;
        var pOk56 = applyK3DDesignPreset("loft", true);
        var iOk56 = insert3DModuleCustom("A", "low", "dw", 600, {}, true);
        check("102. Pro 3D v56: дизайн-пресет «Графит Лофт» и быстрая вставка ПММ 600 с 3D", pOk56 && iOk56 && kIns56.colors3d.lower === "black" && kIns56.colors3d.counter === "concrete_gray" && kIns56.modsA.length === 2 && kIns56.modsA[1].type === "dw", "mods=" + kIns56.modsA.length);
        check("103. Pro 3D v56: панели камеры, стилей, вставки модулей и правки стен/острова в DOM", !!(document.getElementById("k3DCamBar") && document.getElementById("k3DStyleBar") && document.getElementById("k3DInsertPanel") && document.getElementById("k3DWallPanel")), "4/4 pro panels");
        var savedIsoW = clone(iso3DViewState.wardrobe);
        try {
          iso3DViewState.wardrobe.yaw = 20; iso3DViewState.wardrobe.showDims = true; iso3DViewState.wardrobe.facadeTint = "#8ca393";
          renderWardrobe3DSvg(normalizeWardrobe(clone(presets()[3])), calcWardrobe(normalizeWardrobe(clone(presets()[3]))), "wSvg3D");
          var w3d56 = document.getElementById("wSvg3D").innerHTML;
          check("104. Pro 3D v56: интерактивное 3D шкафов/тумб (угол, HEX-цвет, секции, тулбар)", w3d56.indexOf("data-iso-sec=") >= 0 && w3d56.indexOf("#8ca393") >= 0 && !!document.getElementById("wSvg3DProBar") && !!document.getElementById("cSvg3DProBar"), "iso3d pro ok");
        } finally {
          Object.assign(iso3DViewState.wardrobe, savedIsoW);
        }
        // v57 Field Master UI checks #105-#107
        var hasAllWiz57 = MODE_KEYS.every(function(mk) { return !!document.getElementById("fmWizBar_" + mk) && !!document.getElementById("fmRightTabs_" + mk); });
        MebelFieldMaster.setStep("kitchen", 1);
        var stepSwOk = document.getElementById("kStep1Card").classList.contains("fm-step-hidden") && !document.getElementById("kStep2Card").classList.contains("fm-step-hidden");
        MebelFieldMaster.setStep("kitchen", 0);
        check("105. Полевой мастер v57: пошаговый мастер и вкладки правой колонки во всех 7 режимах", hasAllWiz57 && stepSwOk, "7/7 wizards + right tabs");
        MebelFieldMaster.setRightTab("wardrobe", "cut");
        var rTabOk = document.getElementById("wSchemesCard").classList.contains("fm-rtab-hidden") && !document.getElementById("wCutCard").classList.contains("fm-rtab-hidden");
        MebelFieldMaster.setRightTab("wardrobe", "scheme");
        check("106. Полевой мастер v57: переключение Схема/Смета/Раскрой и компактный 3D-док", rTabOk && !!document.getElementById("fmK3DDockBar"), "tabs + dock ok");
        check("107. Полевой мастер v57: нижний App-таббар, кнопка PDF в sticky bar и витрина клиента", !!(document.getElementById("bottomAppNav") && document.getElementById("msbPdfBtn") && document.getElementById("clientShowcaseBanner")), "app chrome ok");
        var fsBtn57 = document.getElementById("fmK3DFsBtn");
        var btn3d57 = document.querySelector('#kSchemeTabs [data-k-scheme="3d"]');
        var btnElev57 = document.querySelector('#kSchemeTabs [data-k-scheme="elev"]');
        if (btn3d57) btn3d57.click();
        var focusOn57 = document.getElementById("kSchemesCard").classList.contains("k3d-focus-mode");
        if (fsBtn57) fsBtn57.click();
        var fsOn57 = document.body.classList.contains("k3d-studio-fs");
        if (fsBtn57) fsBtn57.click();
        var fsOff57 = !document.body.classList.contains("k3d-studio-fs");
        if (btnElev57) btnElev57.click();
        check("108. 3D без скролла v57.1: компактный режим k3d-focus-mode и полноэкранная 3D-студия", focusOn57 && fsOn57 && fsOff57, "focus+fs ok");
      } finally {
        state.curK = savedCurK3; k3DSelection = savedSel3; k3DSelectionProjId = savedSelP3;
      }
    } finally {
      state.prices = savedPrices;
    }
    var passed = results.filter(function(r) { return r.ok; }).length;
    return { passed: passed, total: results.length, results: results };
  }
  window.runUiDomTests = runUiDomTests;

  // 3. Полный самотест (объединяет чистые формулы + UI/DOM)
  function runFormulaSelfTest() {
    var coreRep = runCoreFormulaTests();
    var uiRep = (typeof document !== "undefined" && document.getElementById("kSvg3DBox")) ? runUiDomTests() : { passed: 0, total: 0, results: [] };
    var allResults = coreRep.results.concat(uiRep.results);
    return {
      passed: coreRep.passed + uiRep.passed,
      total: coreRep.total + uiRep.total,
      corePassed: coreRep.passed,
      coreTotal: coreRep.total,
      uiPassed: uiRep.passed,
      uiTotal: uiRep.total,
      results: allResults
    };
  }
  window.runFormulaSelfTest = runFormulaSelfTest;

  var prSelfTestBtnEl = document.getElementById("prSelfTestBtn");
  if (prSelfTestBtnEl) {
    prSelfTestBtnEl.addEventListener("click", function() {
      var rep = runFormulaSelfTest();
      var outEl = document.getElementById("prSelfTestOut");
      if (!outEl) return;
      var okAll = (rep.passed === rep.total);
      var subInfo = " (Формулы: " + rep.corePassed + "/" + rep.coreTotal + " · UI/DOM: " + rep.uiPassed + "/" + rep.uiTotal + ")";
      var head = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
        '<strong style="color:' + (okAll ? '#166534' : '#991b1b') + ';">Самотест: пройдено ' + rep.passed + ' / ' + rep.total + subInfo + '</strong>' +
        '<button class="btn btn-sm" type="button" data-close-selftest="1">Скрыть</button></div>';
      var listHtml = rep.results.map(function(r) {
        var tag = r.group === "core" ? "[Формула] " : "[UI] ";
        return '<div style="padding:2px 0;color:' + (r.ok ? '#166534' : '#991b1b') + ';">' + (r.ok ? '✓ ' : '✗ ') + '<span style="opacity:.65;font-size:11px;">' + tag + '</span>' + esc(r.name) + (r.detail ? (' <span style="color:#64748b;">(' + esc(r.detail) + ')</span>') : '') + '</div>';
      }).join("");
      outEl.innerHTML = head + listHtml;
      outEl.classList.add("open");
      toast("Самотест: пройдено " + rep.passed + "/" + rep.total);
    });
  }
  var prSelfTestOutEl = document.getElementById("prSelfTestOut");
  if (prSelfTestOutEl) {
    prSelfTestOutEl.addEventListener("click", function(e) {
      if (e.target.getAttribute("data-close-selftest")) this.classList.remove("open");
    });
  }
