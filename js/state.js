/* =====================================================================
   MebelApp — js/state.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     КОНСТАНТЫ ГЕОМЕТРИИ (мм)
     ===================================================================== */
  var D_LOW = 600;         // Глубина нижних баз, пеналов и стыка угла
  var D_UP = 340;          // Глубина верхних шкафчиков вместе с фасадом
  var D_FRIDGE_UP = 600;   // Глубина шкафчика над холодильником (вровень с пеналом и ХЛ 600 мм)
  var FRIDGE_GAP = 20;     // Зазор над отдельностоящим холодильником
  var H_LOW_STD = 860;     // Стандарт: цоколь 102 + корпус 720 + столешница 38
  var H_LOW_GOLA_DW = 920; // Gola + ПММ: цоколь 102 + корпус 780 + столешница 38
  var H_COUNTER = 38;      // Толщина столешницы (влагостойкая 38 мм)
  var H_PLINTH = 102;      // Высота цоколя
  var H_APRON = 600;       // Высота фартука
  var H_GOLA_GAP = 42;     // Видимая высота паза профиля Gola на схемах (мм)
  var H_GOLA_UP = 32;      // Видимая высота врезного профиля Gola в верхних базах (мм)
  var H_ANT_G = 360;       // Антресоль Г (2601–2700)
  var H_ANT_G9 = 460;      // Антресоль Г9 (>2700)
  var LS_KEY = "mebel_calc_2026_pro_v10";
  var LS_PREV_KEY = "mebel_calc_2026_pro_v9";
  var LS_SYNC_KEY = "mebel_calc_2026_sync_v1";
  var LS_DRAFT_KEY = "mebel_calc_2026_draft_v1";
  var H_COUNTER_COMPACT = 12; // Компакт-плита 12 мм (Slotex / Form & Style)

  var memStore = null;
  var lastStorageWarnAt = 0;
  var idbOverflowNotified = false;
  var storeSavedAtFromLS = 0;
  var storeNeedsIdbHydration = false;
  function readStore() {
    try {
      var r = window.localStorage.getItem(LS_KEY);
      if (r) {
        var parsed = JSON.parse(r);
        if (parsed && parsed._idbOnly) {
          storeNeedsIdbHydration = true;
          return memStore;
        }
        storeSavedAtFromLS = Number(parsed && parsed._savedAt) || 0;
        return parsed;
      }
      var prev = window.localStorage.getItem(LS_PREV_KEY);
      if (prev) return JSON.parse(prev);
      return memStore;
    } catch (e) { return memStore; }
  }
  function writeStore(o) {
    if (!o || typeof o !== "object") return false;
    o._savedAt = Date.now();
    memStore = o;
    var serialized;
    try { serialized = JSON.stringify(o); } catch (e) { return false; }
    var hasIdb = (typeof MebelIDB !== "undefined" && MebelIDB && MebelIDB.isSupported());
    if (hasIdb) {
      MebelIDB.put("store", o).then(function(ok) {
        if (!ok && MebelIDB.getInfo().lsOverflow) {
          var now2 = Date.now();
          if (now2 - lastStorageWarnAt > 8000) {
            lastStorageWarnAt = now2;
            toast("⚠ Не удалось сохранить базу в IndexedDB! Выгрузите JSON-бэкап в разделе «Проекты».", 6000);
          }
        }
      });
    }
    try {
      window.localStorage.setItem(LS_KEY, serialized);
      storeSavedAtFromLS = o._savedAt;
      if (hasIdb) MebelIDB.setLsOverflow(false);
      return true;
    } catch (e) {
      // Пробуем освободить место, удалив устаревший ключ предыдущей версии
      try {
        window.localStorage.removeItem(LS_PREV_KEY);
        window.localStorage.setItem(LS_KEY, serialized);
        storeSavedAtFromLS = o._savedAt;
        if (hasIdb) MebelIDB.setLsOverflow(false);
        return true;
      } catch (e2) {
        if (hasIdb) {
          MebelIDB.setLsOverflow(true);
          try {
            window.localStorage.setItem(LS_KEY, JSON.stringify({ _idbOnly: true, _savedAt: o._savedAt }));
          } catch (e3) {}
          if (!idbOverflowNotified) {
            idbOverflowNotified = true;
            toast("База >5 МБ сохраняется в IndexedDB (лимит localStorage снят)", 4000);
          }
          return true;
        }
        var now = Date.now();
        if (now - lastStorageWarnAt > 8000) {
          lastStorageWarnAt = now;
          toast("⚠ Память браузера заполнена! Сохраните JSON-бэкап в разделе «Проекты».", 6000);
        }
        return false;
      }
    }
  }
  function fmt(n) { return Math.round(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " ₽"; }
  function round1000(n) { return Math.round((n || 0) / 1000) * 1000; }
  function uid() { return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function toast(msg, durationMs) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function() { el.classList.remove("show"); }, Math.max(1200, Number(durationMs) || 2200));
  }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }

  /* =====================================================================
     ПРАЙСЫ 2026
     ===================================================================== */
  function defaultPrices() {
    return {
      kitchen: {
        egger: {
          H: { 150: 6000, 200: 6000, 300: 6800, 400: 7700, 500: 8700, 600: 10000, 700: 10800, 800: 11800 },
          U: { 900: 8500, 1000: 9500, 1100: 11000, 1200: 12000 },
          B: { 200: 4500, 300: 5500, 400: 6500, 500: 7000, 600: 8500, 700: 9500, 800: 10500 },
          B9: { 200: 5800, 300: 7500, 400: 8500, 500: 9500, 600: 10500, 700: 12000, 800: 13500 },
          G: { 500: 4500, 600: 4800, 700: 5200, 800: 5600 },
          G9: { 500: 5500, 600: 5800, 700: 6200, 800: 6600 },
          P_DX_24: 21000, P_DX_27: 23500, P_600_24: 30000, P_600_27: 32500, XL_24: 16500, XL_27: 19000,
          panelM2: 2000,
          sideLow: 3000, sideUp: 2500, sideTall: 7500
        },
        evogloss: {
          H: { 150: 6500, 200: 6500, 300: 7700, 400: 8800, 500: 10000, 600: 12000, 700: 13000, 800: 14500 },
          U: { 900: 9500, 1000: 10500, 1100: 12500, 1200: 14000 },
          B: { 200: 5000, 300: 6500, 400: 7500, 500: 8500, 600: 10500, 700: 11500, 800: 12500 },
          B9: { 200: 6800, 300: 9000, 400: 10500, 500: 12000, 600: 13500, 700: 15000, 800: 16500 },
          G: { 500: 5500, 600: 5900, 700: 6300, 800: 6800 },
          G9: { 500: 6500, 600: 6900, 700: 7300, 800: 7800 },
          P_DX_24: 24000, P_DX_27: 26500, P_600_24: 35000, P_600_27: 37500, XL_24: 22000, XL_27: 24500,
          panelM2: 3000,
          sideLow: 4000, sideUp: 3500, sideTall: 10000
        },
        evosoft: {
          H: { 150: 8200, 200: 8200, 300: 8800, 400: 10500, 500: 12000, 600: 14000, 700: 15400, 800: 17300 },
          U: { 900: 10500, 1000: 12000, 1100: 14500, 1200: 16500 },
          B: { 200: 6000, 300: 7500, 400: 9000, 500: 10500, 600: 13000, 700: 14000, 800: 15500 },
          B9: { 200: 7800, 300: 10500, 400: 12500, 500: 14500, 600: 16500, 700: 18500, 800: 21200 },
          G: { 500: 6200, 600: 6800, 700: 7400, 800: 8400 },
          G9: { 500: 7200, 600: 7800, 700: 8400, 800: 9400 },
          P_DX_24: 27000, P_DX_27: 29500, P_600_24: 42000, P_600_27: 44500, XL_24: 28500, XL_27: 31000,
          panelM2: 4000,
          sideLow: 5000, sideUp: 4500, sideTall: 12500
        },
        extras: {
          drawerFirmax: 5000, drawerBlum: 9000, hingeFirmax: 250, hingeBlum: 600, bottle: 5000, golaPerM: 3000, golaUpperPerM: 5000, golaVertPerM: 3500, falshPerM: 2500, backlightPerM: 4000,
          film_plain_m2: 5000, film_milled_m2: 7000, enamel_plain_m2: 10000, enamel_milled_m2: 12000,
          film_panel_m2: 5000, enamel_panel_m2: 10000,
          aventosOrig: 24000, aventosAnalog: 14000,
          top3000: 10000, top1500: 5000, top4200: 15000,
          top3000x800: 0, top4200x800: 0, top3000x900: 0, top4200x900: 0, top3000x1200: 0, top4200x1200: 0,
          slotex38_e0_1500: 0, slotex38_e0_3000: 0, slotex38_e0_4200: 0, slotex38_e0_3000x1200: 0,
          slotex38_e1_1500: 0, slotex38_e1_3000: 0, slotex38_e1_4200: 0, slotex38_e1_3000x800: 0, slotex38_e1_4200x800: 0, slotex38_e1_3000x1200: 0, slotex38_e1_4200x1200: 0,
          slotex38_e2_1500: 0, slotex38_e2_3000: 0, slotex38_e2_4200: 0, slotex38_e2_3000x800: 0, slotex38_e2_4200x800: 0, slotex38_e2_3000x1200: 0, slotex38_e2_4200x1200: 0,
          slotex38_e3_1500: 0, slotex38_e3_3000: 0, slotex38_e3_4200: 0, slotex38_e3_3000x800: 0, slotex38_e3_4200x800: 0, slotex38_e3_3000x1200: 0, slotex38_e3_4200x1200: 0,
          formstyle38_1500: 0, formstyle38_3000: 0, formstyle38_4100: 0, formstyle38_4200: 0, formstyle38_3000x1200: 0,
          c12_e1_3050x1320: 90000, c12_e1_3050x650: 54000, c12_e1_1520x1320: 60000, c12_e1_1520x650: 32000,
          c12_e1_4200x1320: 125000, c12_e1_4200x650: 75000, c12_e1_2100x1320: 80000, c12_e1_2100x650: 44000,
          c12_e2_3050x1320: 108000, c12_e2_3050x650: 64000, c12_e2_1520x1320: 66000, c12_e2_1520x650: 38000,
          c12_e2_4200x1320: 148000, c12_e2_4200x650: 88000, c12_e2_2100x1320: 90000, c12_e2_2100x650: 52000,
          c12_e3_3050x1320: 116000, c12_e3_3050x650: 70000, c12_e3_1520x1320: 74000, c12_e3_1520x650: 42000,
          c12_e3_4200x1320: 160000, c12_e3_4200x650: 96000, c12_e3_2100x1320: 100000, c12_e3_2100x650: 56000,
          c12_fs_3050x1320: 102000, c12_fs_3050x650: 56000, c12_fs_1520x1320: 56000, c12_fs_1520x650: 35000,
          c12_fs_4200x1320: 142000, c12_fs_4200x650: 78000, c12_fs_2100x1320: 78000, c12_fs_2100x650: 48000,
          compact3000: 54000, compact1500: 32000, compact4200: 75000,
          stonePerM: 25000,
          panel3000: 8000, panel1500: 4000, panel4200: 15000,
          glassPlainM2: 6000, glassRibM2: 10000, glassProfilePerM: 2500, glassHingeBlack: 500, glassLedPerM: 2500, penalGlassSideBase: 14000,
          dryerUp500: 2500, dryerUp600: 3000, dryerUp700: 3500, dryerUp800: 4000, dryerUp900: 5000,
          dryerLow500: 10000, dryerLow600: 12000, dryerLow700: 13000, dryerLow800: 14000, dryerLow900: 15000
        }
      },
      wardrobe: {
        uvadrev_plain: 10000, uvadrev_wood: 15000, egger_plain: 15000, egger_wood: 20000,
        sheetAreaUvadrev: 5.03, sheetAreaEgger: 5.80,
        sheetLUvadrev: 2750, sheetWUvadrev: 1830, sheetLEgger: 2800, sheetWEgger: 2070,
        film_plain: 9000, film_milled: 14000, enamel_plain: 14000, enamel_milled: 23000,
        glass_plain: 6000, glass_rib: 10000, profilePerM: 2500,
        slidingLdspExtra: 6000, mirror_sliding: 8000,
        hingeLdsp: 200, hingeGlass: 500, drawerBall: 500, drawerFirmax: 2500, pushToOpen: 350, hdfPerM2: 500
      },
      delivery: {"Агрыз": 12000, "Азнакаево": 11500, "Азьмушкино": 3200, "Аксубаево": 16000, "Актаныш": 11200, "Альметьевск": 10000, "Аэропорт": 4000, "Б. Шильна": 3000, "Бегишево село": 5500, "Белоус": 4200, "Бетьки": 4000, "Бизяки": 5700, "Биклянь": 3500, "Биюргань": 6000, "Бугульма": 13600, "Бурды": 5000, "Бурдыбаш": 4700, "Верх. Суксы": 3700, "Вят. Поляны": 13600, "Джалиль": 9000, "Дурт. Мунча": 6600, "Елабуга": 5500, "Елабуга ОЭЗ": 6000, "Енабердино": 6000, "Заинск": 6600, "Зеленодольск": 23000, "Игенче": 4000, "Ижевск": 16000, "Ильбухтино": 3700, "Иштеряково": 5200, "Й. Ола": 32000, "Казань": 20000, "Казиле": 4500, "Калинино": 4200, "Калмаш": 4000, "Калмия": 4500, "Кам. Поляны": 8000, "Комсомолец": 3800, "Костенеево": 7000, "Кот. пос. Алан": 4000, "Кот. пос. Алтын": 3900, "Кр. Поле": 3500, "Кувады": 3800, "Кузембетьево": 4500, "Кузкеево": 5500, "Кукмор": 12800, "Кумыс": 4000, "Куперле": 4500, "Кырныш": 5500, "Лекарево": 6600, "Лениногорск": 12800, "Луговой": 4500, "М. Шильна": 3700, "Мальцевой": 4200, "Мамадыш": 8000, "Мелекес": 4000, "Менделеевск": 5500, "Мензелинск": 6600, "Можга": 9600, "Мус. Завод": 4500, "Муслюмово": 9000, "Нефтебаза": 4000, "Ниж. Камск": 6600, "Ниж. Суксы": 3500, "Нов. Ерыклы": 4000, "Нов. Муссабай": 4000, "Новотроицк": 3500, "Новый": 4000, "Нурлат": 17600, "Октябрьский": 15200, "Подсолнухи": 3200, "Поспелово": 3800, "Сарманово": 6600, "Семекеево": 4000, "Ст. Ерыклы": 3500, "Стар. Абдулино": 5500, "Стар. Дрюш": 4700, "Суровка": 3000, "Тарловка": 4000, "Тлянче Тамак": 5500, "Тогаево": 3200, "Усаево": 4500, "Черемшан": 14400, "Чистополь": 12000, "Шигаево": 5500, "Шильнебаш": 4000, "Шукрале": 4500, "Юлтимирово": 6600, "Яна Буляк": 6000},
      extraWorks: [{"id": "ew_dem_sink", "cat": "Мойка и сантехника", "name": "Демонтаж старой мойки", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_cut_sink", "cat": "Мойка и сантехника", "name": "Вырез под мойку с установкой", "price": 2000, "unit": "шт", "note": ""}, {"id": "ew_hole_faucet", "cat": "Мойка и сантехника", "name": "Отверстие под смеситель", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_hole_disp", "cat": "Мойка и сантехника", "name": "Отверстие под дозатор", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_faucet", "cat": "Мойка и сантехника", "name": "Смеситель (установка, подключение)", "price": 1500, "unit": "шт", "note": ""}, {"id": "ew_filter", "cat": "Мойка и сантехника", "name": "Подключение фильтра", "price": 2000, "unit": "шт", "note": ""}, {"id": "ew_osmos", "cat": "Мойка и сантехника", "name": "Подключение фильтра (обратный осмос)", "price": 3000, "unit": "шт", "note": ""}, {"id": "ew_disposer", "cat": "Мойка и сантехника", "name": "Установка и подключение измельчителя", "price": 4500, "unit": "шт", "note": ""}, {"id": "ew_cut_hob", "cat": "Вырезы, столешница и фартук", "name": "Вырез под варочную поверхность", "price": 2000, "unit": "шт", "note": ""}, {"id": "ew_cut_ldsp", "cat": "Вырезы, столешница и фартук", "name": "Вырез ЛДСП", "price": 1500, "unit": "шт", "note": ""}, {"id": "ew_euro_500", "cat": "Вырезы, столешница и фартук", "name": "Еврозапил 1 стык (500 ₽)", "price": 500, "unit": "стык", "note": "500/1000"}, {"id": "ew_euro_1000", "cat": "Вырезы, столешница и фартук", "name": "Еврозапил 1 стык (1000 ₽)", "price": 1000, "unit": "стык", "note": "500/1000"}, {"id": "ew_sill_top", "cat": "Вырезы, столешница и фартук", "name": "Столешница в подоконник + пена", "price": 3000, "unit": "шт", "note": "3000–5000 от сложности"}, {"id": "ew_sock_6", "cat": "Вырезы, столешница и фартук", "name": "Вырезка под розетку в фартуке 6 мм", "price": 250, "unit": "шт", "note": ""}, {"id": "ew_sock_16", "cat": "Вырезы, столешница и фартук", "name": "Вырезка под розетку в фартуке 16 мм", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_sock_comp", "cat": "Вырезы, столешница и фартук", "name": "Вырезка под розетку в фартуке (компакт-плита)", "price": 2500, "unit": "шт", "note": ""}, {"id": "ew_sock_move", "cat": "Вырезы, столешница и фартук", "name": "Перенос розетки с выпилом", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_wall_sock", "cat": "Вырезы, столешница и фартук", "name": "Вырез отверстия в стеновой панели под розетку", "price": 400, "unit": "шт", "note": ""}, {"id": "ew_drill_tile", "cat": "Вырезы, столешница и фартук", "name": "Сверлить плитку (1 отверстие)", "price": 200, "unit": "отв.", "note": ""}, {"id": "ew_hood_bi", "cat": "Бытовая техника", "name": "Установка встроенной вытяжки", "price": 2500, "unit": "шт", "note": ""}, {"id": "ew_hood_dome", "cat": "Бытовая техника", "name": "Установка купольной вытяжки", "price": 3000, "unit": "шт", "note": ""}, {"id": "ew_hood_ceil", "cat": "Бытовая техника", "name": "Установка потолочной вытяжки", "price": 4000, "unit": "шт", "note": ""}, {"id": "ew_dw_wash", "cat": "Бытовая техника", "name": "Посудомойка / встр. стир. машинка с установкой", "price": 2500, "unit": "шт", "note": ""}, {"id": "ew_oven", "cat": "Бытовая техника", "name": "Духовой шкаф (установка)", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_mw", "cat": "Бытовая техника", "name": "СВЧ встроенная (установка)", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_freezer", "cat": "Бытовая техника", "name": "Встроенный морозильник (установка)", "price": 2500, "unit": "шт", "note": "2500/3500"}, {"id": "ew_fridge_bi", "cat": "Бытовая техника", "name": "Встроенный холодильник (установка)", "price": 2500, "unit": "шт", "note": "2500/3500"}, {"id": "ew_fridge_door", "cat": "Бытовая техника", "name": "Перенавеска двери холодильника (право/лево)", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_led_conn", "cat": "Подсветка, электрика и зеркала", "name": "Подсветка подключение", "price": 2000, "unit": "шт", "note": ""}, {"id": "ew_led_corner", "cat": "Подсветка, электрика и зеркала", "name": "Подсветка угловая", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_led_shelf", "cat": "Подсветка, электрика и зеркала", "name": "Подсветка на каждую полку", "price": 500, "unit": "полка", "note": ""}, {"id": "ew_led_mount_m", "cat": "Подсветка, электрика и зеркала", "name": "Монтаж подсветки (кабель, лента, трансф., свет-ки)", "price": 1000, "unit": "м", "note": "1000 ₽/метр"}, {"id": "ew_sock_bi", "cat": "Подсветка, электрика и зеркала", "name": "Встроенная розетка", "price": 1500, "unit": "шт", "note": ""}, {"id": "ew_sock_pop", "cat": "Подсветка, электрика и зеркала", "name": "Установка выдвижной розетки в столешнице", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_sock_m_d", "cat": "Подсветка, электрика и зеркала", "name": "Монтаж / демонтаж электророзетки", "price": 200, "unit": "шт", "note": ""}, {"id": "ew_mirror_led", "cat": "Подсветка, электрика и зеркала", "name": "Зеркало с подсветкой (1500/м² + 500 ₽)", "price": 2000, "unit": "шт", "note": "1500 ₽/кв.м + 500 ₽"}, {"id": "ew_mirror_noled", "cat": "Подсветка, электрика и зеркала", "name": "Зеркало без подсветки", "price": 1500, "unit": "шт", "note": ""}, {"id": "ew_vent_gofra", "cat": "Вентиляция и фурнитура", "name": "Монтаж вентиляции (гофра)", "price": 500, "unit": "шт", "note": ""}, {"id": "ew_vent_box", "cat": "Вентиляция и фурнитура", "name": "Монтаж вентиляции (короба)", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_vent_cab", "cat": "Вентиляция и фурнитура", "name": "Монтаж вентиляции через навесные шкафы (с прорезями)", "price": 1500, "unit": "шт", "note": ""}, {"id": "ew_rail_mount", "cat": "Вентиляция и фурнитура", "name": "Рейлинги / кронштейны / сушка (1 крепёжный)", "price": 150, "unit": "креп.", "note": ""}, {"id": "ew_handle_1", "cat": "Вентиляция и фурнитура", "name": "Установка ручки (1 отверстие)", "price": 100, "unit": "отв.", "note": ""}, {"id": "ew_handle_knob", "cat": "Вентиляция и фурнитура", "name": "Разметка, сверловка / установка ручки — кнопка (отд.)", "price": 100, "unit": "шт", "note": ""}, {"id": "ew_handle_bar", "cat": "Вентиляция и фурнитура", "name": "Разметка, сверловка / установка ручки — скоба (отд.)", "price": 200, "unit": "шт", "note": ""}, {"id": "ew_handle_300", "cat": "Вентиляция и фурнитура", "name": "Разметка, сверловка / установка ручки от 300 мм (отд.)", "price": 300, "unit": "шт", "note": ""}, {"id": "ew_dry_bottle", "cat": "Вентиляция и фурнитура", "name": "Установка сушки, бутылочницы и т.д.", "price": 1000, "unit": "шт", "note": ""}, {"id": "ew_pull_col", "cat": "Вентиляция и фурнитура", "name": "Установка выдвижной колонны с полками", "price": 2000, "unit": "шт", "note": ""}, {"id": "ew_trip_km", "cat": "Выезд и минимальная сборка", "name": "Выезд сборщика за пределы г. Набережные Челны", "price": 40, "unit": "км", "note": "40 ₽/км"}, {"id": "ew_min_wardrobe", "cat": "Выезд и минимальная сборка", "name": "Сборка корпусной мебели (шкафы и т.п.), мин. стоимость", "price": 5000, "unit": "усл.", "note": "минималка"}, {"id": "ew_min_kitchen", "cat": "Выезд и минимальная сборка", "name": "Сборка кухни, минимальная стоимость", "price": 10000, "unit": "усл.", "note": "минималка"}]
    };
  }

  var KITCHEN_MATERIALS = {
    egger:         { name: "Эггер",                 short: "Эггер",       baseKey: "egger",    surchargeKey: null,            panelKind: "base",   thickness: 16, isMdf: false },
    evogloss:      { name: "Эвоглосс",              short: "Эвоглосс",    baseKey: "evogloss", surchargeKey: null,            panelKind: "base",   thickness: 18, isMdf: false },
    evosoft:       { name: "Эвософт",               short: "Эвософт",     baseKey: "evosoft",  surchargeKey: null,            panelKind: "base",   thickness: 18, isMdf: false },
    film_plain:    { name: "Плёнка без фрезеровки", short: "Плёнка б/ф",  baseKey: "evogloss", surchargeKey: "film_plain",    panelKind: "film",   thickness: 18, isMdf: true },
    film_milled:   { name: "Плёнка с фрезеровкой",  short: "Плёнка фр.",  baseKey: "evogloss", surchargeKey: "film_milled",   panelKind: "film",   thickness: 18, isMdf: true },
    enamel_plain:  { name: "Эмаль без фрезеровки",  short: "Эмаль б/ф",   baseKey: "evogloss", surchargeKey: "enamel_plain",  panelKind: "enamel", thickness: 18, isMdf: true },
    enamel_milled: { name: "Эмаль с фрезеровкой",   short: "Эмаль фр.",   baseKey: "evogloss", surchargeKey: "enamel_milled", panelKind: "enamel", thickness: 18, isMdf: true }
  };
  var KITCHEN_MAT_KEYS = ["egger", "evogloss", "evosoft", "film_plain", "film_milled", "enamel_plain", "enamel_milled"];
  var FACADE_NAMES = {};
  KITCHEN_MAT_KEYS.forEach(function(mk) { FACADE_NAMES[mk] = KITCHEN_MATERIALS[mk].name; });

  function getMatInfo(matKey) {
    return KITCHEN_MATERIALS[matKey] || KITCHEN_MATERIALS.egger;
  }

  function defaultZoneMats(baseMat) {
    var m = KITCHEN_MATERIALS[baseMat] ? baseMat : "egger";
    return {
      lower: m,
      upper: m,
      antresol: m,
      penal: m,
      fridgeSides: m,
      falsh: "auto",
      sideLow: "auto",
      sideUp: "auto",
      sideTall: "auto"
    };
  }

  function normalizePrices(pr) {
    var def = defaultPrices();
    if (!pr || typeof pr !== "object") return def;
    if (!pr.kitchen || typeof pr.kitchen !== "object") pr.kitchen = def.kitchen;
    ["egger", "evogloss", "evosoft"].forEach(function(bk) {
      if (!pr.kitchen[bk] || typeof pr.kitchen[bk] !== "object") pr.kitchen[bk] = def.kitchen[bk];
      if (pr.kitchen[bk].panelM2 == null || !isFinite(Number(pr.kitchen[bk].panelM2))) {
        pr.kitchen[bk].panelM2 = def.kitchen[bk].panelM2;
      }
    });
    if (!pr.kitchen.extras || typeof pr.kitchen.extras !== "object") pr.kitchen.extras = def.kitchen.extras;
    Object.keys(def.kitchen.extras).forEach(function(ek) {
      if (pr.kitchen.extras[ek] == null || !isFinite(Number(pr.kitchen.extras[ek]))) {
        pr.kitchen.extras[ek] = def.kitchen.extras[ek];
      }
    });
    if (!pr.wardrobe || typeof pr.wardrobe !== "object") {
      pr.wardrobe = def.wardrobe;
    } else {
      Object.keys(def.wardrobe).forEach(function(wk) {
        if (pr.wardrobe[wk] == null || !isFinite(Number(pr.wardrobe[wk]))) {
          pr.wardrobe[wk] = def.wardrobe[wk];
        }
      });
    }
    if (!pr.delivery || typeof pr.delivery !== "object") {
      pr.delivery = def.delivery;
    } else {
      Object.keys(def.delivery).forEach(function(city) {
        if (pr.delivery[city] == null || !isFinite(Number(pr.delivery[city]))) pr.delivery[city] = def.delivery[city];
      });
    }
    if (!Array.isArray(pr.extraWorks) || !pr.extraWorks.length) {
      pr.extraWorks = def.extraWorks;
    }
    if (pr.companyProfile && typeof pr.companyProfile === "object") {
      pr.companyProfile = {
        name: String(pr.companyProfile.name || "").trim(),
        subtitle: String(pr.companyProfile.subtitle != null ? pr.companyProfile.subtitle : "Изготовление корпусной мебели по индивидуальным размерам").trim(),
        phone: String(pr.companyProfile.phone || "").trim(),
        telegram: String(pr.companyProfile.telegram || "").trim(),
        leadTime: String(pr.companyProfile.leadTime != null ? pr.companyProfile.leadTime : "1,5–2 месяца").trim(),
        warranty: String(pr.companyProfile.warranty != null ? pr.companyProfile.warranty : "12 месяцев").trim(),
        validDays: String(pr.companyProfile.validDays != null ? pr.companyProfile.validDays : "14 дней").trim(),
        accentColor: String(pr.companyProfile.accentColor || "#c48035").trim()
      };
    }
    return pr;
  }

  var COUNTERTOP_META = {
    skif38:       { label: "Столешница «Скиф» 38 мм",          short: "38 мм «Скиф»",              thick: 38, kind: "38",  pfx: "top",          longLen: 4200, formats38: { 600: [1500, 3000, 4200], 800: [3000, 4200], 900: [3000, 4200], 1200: [3000, 4200] } },
    slotex38_e0:  { label: "Столешница Slotex E0 (38 мм)",     short: "38 мм Slotex E0",           thick: 38, kind: "38",  pfx: "slotex38_e0_", longLen: 4200, formats38: { 600: [1500, 3000, 4200], 1200: [3000] } },
    slotex38_e1:  { label: "Столешница Slotex E1 (38 мм)",     short: "38 мм Slotex E1",           thick: 38, kind: "38",  pfx: "slotex38_e1_", longLen: 4200, formats38: { 600: [1500, 3000, 4200], 800: [3000, 4200], 1200: [3000, 4200] } },
    slotex38_e2:  { label: "Столешница Slotex E2 (38 мм)",     short: "38 мм Slotex E2",           thick: 38, kind: "38",  pfx: "slotex38_e2_", longLen: 4200, formats38: { 600: [1500, 3000, 4200], 800: [3000, 4200], 1200: [3000, 4200] } },
    slotex38_e3:  { label: "Столешница Slotex E3 (38 мм)",     short: "38 мм Slotex E3",           thick: 38, kind: "38",  pfx: "slotex38_e3_", longLen: 4200, formats38: { 600: [1500, 3000, 4200], 800: [3000, 4200], 1200: [3000, 4200] } },
    formstyle38:  { label: "Столешница Form & Style (38 мм)",  short: "38 мм Form & Style",        thick: 38, kind: "38",  pfx: "formstyle38_", longLen: 4100, formats38: { 600: [1500, 3000, 4100], 1200: [3000] } },
    compact12_e1: { label: "Компакт-плита 12 мм — Slotex E1",  short: "компакт 12 мм Slotex E1",   thick: 12, kind: "c12", c12Series: "e1" },
    compact12_e2: { label: "Компакт-плита 12 мм — Slotex E2",  short: "компакт 12 мм Slotex E2",   thick: 12, kind: "c12", c12Series: "e2" },
    compact12_e3: { label: "Компакт-плита 12 мм — Slotex E3",  short: "компакт 12 мм Slotex E3",   thick: 12, kind: "c12", c12Series: "e3" },
    compact12_fs: { label: "Компакт-плита 12 мм — Form & Style", short: "компакт 12 мм Form & Style", thick: 12, kind: "c12", c12Series: "fs" },
    compact12:    { label: "Компакт-плита 12 мм — Slotex E1",  short: "компакт 12 мм Slotex E1",   thick: 12, kind: "c12", c12Series: "e1" },
    stone:        { label: "Столешница искусственный камень",  short: "искусственный камень",      thick: 38, kind: "stone" },
    none:         { label: "Без столешницы",                   short: "без столешницы",            thick: 0,  kind: "none" }
  };


  var KITCHEN_3D_COLORS = {
    white:      { name: "Белый",          swatch: "#ffffff", top: "#f8fafc", front: "#ffffff", side: "#e2e8f0", stroke: "#0f172a", seam: "#475569", isDark: false, wood: null },
    black:      { name: "Чёрный",         swatch: "#1f232a", top: "#343a44", front: "#22262e", side: "#15181e", stroke: "#64748b", seam: "#94a3b8", isDark: true,  wood: null },
    gray:       { name: "Серый",          swatch: "#7b8491", top: "#9aa3b0", front: "#7b8491", side: "#5e6673", stroke: "#1e293b", seam: "#cbd5e1", isDark: true,  wood: null },
    light_gray: { name: "Светло-серый",   swatch: "#cbd2da", top: "#dde2e8", front: "#cbd2da", side: "#aeb7c2", stroke: "#1e293b", seam: "#475569", isDark: false, wood: null },
    taupe:      { name: "Тауп",           swatch: "#9c8d80", top: "#b4a69a", front: "#9c8d80", side: "#817265", stroke: "#29231f", seam: "#4a4038", isDark: false, wood: null },
    cashmere:   { name: "Кашемир",        swatch: "#cfc5b9", top: "#dfd7cd", front: "#cfc5b9", side: "#b5aa9d", stroke: "#2e2924", seam: "#574f47", isDark: false, wood: null },
    beige:      { name: "Бежевый",        swatch: "#e5d5bc", top: "#f0e4d0", front: "#e5d5bc", side: "#cdb99b", stroke: "#362d22", seam: "#6b5b47", isDark: false, wood: null },
    eucalyptus: { name: "Эвкалипт",       swatch: "#8ca393", top: "#a4b8aa", front: "#8ca393", side: "#708777", stroke: "#1e2e24", seam: "#3d5244", isDark: false, wood: null },
    blue:       { name: "Голубой",        swatch: "#8eb2cc", top: "#a9c7dc", front: "#8eb2cc", side: "#7195b0", stroke: "#1b2c3b", seam: "#3b576e", isDark: false, wood: null },
    light_wood: { name: "Светлое дерево", swatch: "linear-gradient(135deg,#e5c89b,#b88e54)", top: "#e5c89b", front: "#d5b17e", side: "#ba925c", stroke: "#422c14", seam: "#6b4a26", isDark: false, wood: "light" },
    dark_wood:  { name: "Тёмное дерево",  swatch: "linear-gradient(135deg,#775239,#462b1b)", top: "#775239", front: "#5e3d28", side: "#462b1b", stroke: "#24140b", seam: "#b89578", isDark: true,  wood: "dark" }
  };
  var KITCHEN_3D_COLOR_KEYS = [
    "white", "black", "gray", "light_gray", "taupe", "cashmere", "beige", "eucalyptus", "blue", "light_wood", "dark_wood"
  ];

  var KITCHEN_3D_COUNTER_COLORS = {
    auto:          { name: "Светлый камень (станд.)", swatch: "#e2e8f0", top: "#e2e8f0", front: "#cbd5e1", side: "#94a3b8", topFlat: "#e2e8f0", stroke: "#0f172a", seam: "#475569", isDark: false, pat: null },
    white_marble:  { name: "Белый мрамор",            swatch: "linear-gradient(135deg,#ffffff,#e2e8f0 55%,#cbd5e1)", top: "url(#k3dMarbleWTop)", front: "#e5e9ef", side: "#cbd2dc", topFlat: "#f8fafc", stroke: "#334155", seam: "#64748b", isDark: false, pat: "marble_w" },
    black_marble:  { name: "Чёрный мрамор",           swatch: "linear-gradient(135deg,#2d323b,#14171d 60%,#475569)", top: "url(#k3dMarbleBTop)", front: "#222730", side: "#12151a", topFlat: "#1f242c", stroke: "#64748b", seam: "#cbd5e1", isDark: true,  pat: "marble_b" },
    concrete_gray: { name: "Серый бетон",             swatch: "#949ca6", top: "url(#k3dConcreteTop)", front: "#7b838e", side: "#616873", topFlat: "#949ca6", stroke: "#1e293b", seam: "#cbd5e1", isDark: true,  pat: "concrete" },
    beige_stone:   { name: "Бежевый камень",          swatch: "#e4d5be", top: "#e4d5be", front: "#cbb89c", side: "#b19c7e", topFlat: "#e4d5be", stroke: "#3b3024", seam: "#6b5a46", isDark: false, pat: null },
    white:         { name: "Белый",                   swatch: "#ffffff", top: "#ffffff", front: "#e2e8f0", side: "#cbd5e1", topFlat: "#ffffff", stroke: "#0f172a", seam: "#475569", isDark: false, pat: null },
    black:         { name: "Чёрный матовый",          swatch: "#1f232a", top: "#2b303a", front: "#1d2129", side: "#11141a", topFlat: "#2b303a", stroke: "#64748b", seam: "#94a3b8", isDark: true,  pat: null },
    light_wood:    { name: "Светлое дерево",          swatch: "linear-gradient(135deg,#e5c89b,#b88e54)", top: "url(#k3dWoodLTop)", front: "url(#k3dWoodLFront)", side: "url(#k3dWoodLSide)", topFlat: "#e5c89b", stroke: "#422c14", seam: "#6b4a26", isDark: false, pat: "wood_l" },
    dark_wood:     { name: "Тёмное дерево",           swatch: "linear-gradient(135deg,#775239,#462b1b)", top: "url(#k3dWoodDTop)", front: "url(#k3dWoodDFront)", side: "url(#k3dWoodDSide)", topFlat: "#775239", stroke: "#24140b", seam: "#b89578", isDark: true,  pat: "wood_d" }
  };
  var KITCHEN_3D_COUNTER_KEYS = ["auto", "white_marble", "black_marble", "concrete_gray", "beige_stone", "white", "black", "light_wood", "dark_wood"];

  var KITCHEN_3D_APRON_COLORS = {
    auto:          { name: "Стандарт (светлый)", swatch: "#f1f5f9", fill: null, stroke: "#94a3b8" },
    match_counter: { name: "В цвет столешницы",  swatch: "linear-gradient(135deg,#cbd5e1,#94a3b8)", fill: null, stroke: "#64748b" },
    white_marble:  { name: "Белый мрамор",       swatch: "linear-gradient(135deg,#ffffff,#e2e8f0 55%,#cbd5e1)", fill: "url(#k3dMarbleWApron)", stroke: "#94a3b8" },
    black_marble:  { name: "Чёрный мрамор",      swatch: "linear-gradient(135deg,#2d323b,#14171d 60%,#475569)", fill: "url(#k3dMarbleBApron)", stroke: "#475569" },
    white_tile:    { name: "Белая плитка",       swatch: "repeating-linear-gradient(0deg,#ffffff 0 5px,#cbd5e1 5px 6px)", fill: "url(#k3dTileW)", stroke: "#94a3b8" },
    beige_stone:   { name: "Бежевый камень",     swatch: "#e7dac6", fill: "#e7dac6", stroke: "#a8977e" },
    concrete_gray: { name: "Серый бетон",        swatch: "#9ba3ad", fill: "url(#k3dConcreteTop)", stroke: "#64748b" },
    light_wood:    { name: "Светлое дерево",     swatch: "linear-gradient(135deg,#e5c89b,#b88e54)", fill: "url(#k3dWoodLFront)", stroke: "#8a6639" },
    dark_wood:     { name: "Тёмное дерево",      swatch: "linear-gradient(135deg,#775239,#462b1b)", fill: "url(#k3dWoodDFront)", stroke: "#3b2213" },
    cashmere:      { name: "Кашемир",            swatch: "#d6cdc2", fill: "#d6cdc2", stroke: "#8c8175" },
    eucalyptus:    { name: "Эвкалипт",           swatch: "#9ab0a1", fill: "#9ab0a1", stroke: "#5c7363" },
    black:         { name: "Чёрный",             swatch: "#1f232a", fill: "#232730", stroke: "#475569" }
  };
  var KITCHEN_3D_APRON_KEYS = ["auto", "match_counter", "white_marble", "black_marble", "white_tile", "beige_stone", "concrete_gray", "light_wood", "dark_wood", "cashmere", "eucalyptus", "black"];

  var KITCHEN_3D_HANDLE_FINISHES = {
    black:  { name: "Чёрный мат",     swatch: "#1e293b", golaFill: "#1e293b", golaStroke: "#0f172a", handle: "#1e293b" },
    gold:   { name: "Латунь / золото",swatch: "#c89d46", golaFill: "#b8892d", golaStroke: "#7a5815", handle: "#c89d46" },
    chrome: { name: "Алюминий / хром",swatch: "#cbd5e1", golaFill: "#94a3b8", golaStroke: "#475569", handle: "#94a3b8" },
    white:  { name: "Белый мат",      swatch: "#ffffff", golaFill: "#f1f5f9", golaStroke: "#94a3b8", handle: "#f8fafc" }
  };
  var KITCHEN_3D_HANDLE_KEYS = ["black", "gold", "chrome", "white"];

  var KITCHEN_3D_DESIGN_PRESETS = {
    scandi:   { name: "Сканди",      lower: "light_wood", upper: "white",      antresol: "white",      penal: "white",      plinth: "auto", counter: "white",         apron: "white_tile",    handleFinish: "black" },
    cashmere: { name: "Кашемир",     lower: "cashmere",   upper: "cashmere",   antresol: "auto",       penal: "cashmere",   plinth: "auto", counter: "white_marble",  apron: "match_counter", handleFinish: "gold" },
    loft:     { name: "Графит Лофт", lower: "black",      upper: "dark_wood",  antresol: "black",      penal: "black",      plinth: "auto", counter: "concrete_gray", apron: "black_marble",  handleFinish: "black" },
    euc:      { name: "Эвкалипт",    lower: "eucalyptus", upper: "white",      antresol: "auto",       penal: "eucalyptus", plinth: "auto", counter: "light_wood",    apron: "white_tile",    handleFinish: "gold" },
    warm:     { name: "Тёплый беж",  lower: "taupe",      upper: "beige",      antresol: "beige",      penal: "taupe",      plinth: "auto", counter: "beige_stone",   apron: "match_counter", handleFinish: "chrome" }
  };

  function isValidHexColor(val) {
    return typeof val === "string" && /^#[0-9a-fA-F]{6}$/.test(val.trim());
  }

  function shiftHexColor(hex, delta) {
    var h = String(hex || "#ffffff").replace("#", "");
    var r = Math.max(0, Math.min(255, parseInt(h.slice(0, 2), 16) + delta));
    var g = Math.max(0, Math.min(255, parseInt(h.slice(2, 4), 16) + delta));
    var b = Math.max(0, Math.min(255, parseInt(h.slice(4, 6), 16) + delta));
    return "#" + [r, g, b].map(function(v) { return (v < 16 ? "0" : "") + v.toString(16); }).join("");
  }

  function hexLuminance(hex) {
    var h = String(hex || "#ffffff").replace("#", "");
    var r = parseInt(h.slice(0, 2), 16) || 0;
    var g = parseInt(h.slice(2, 4), 16) || 0;
    var b = parseInt(h.slice(4, 6), 16) || 0;
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  }

  function hexTo3DPal(hex) {
    var clean = String(hex || "#ffffff").trim().toLowerCase();
    var lum = hexLuminance(clean);
    var isDark = lum < 0.44;
    return {
      key: clean,
      name: clean.toUpperCase(),
      swatch: clean,
      top: shiftHexColor(clean, isDark ? 20 : 14),
      front: clean,
      side: shiftHexColor(clean, -24),
      topFlat: shiftHexColor(clean, isDark ? 20 : 14),
      stroke: isDark ? "#64748b" : "#1e293b",
      seam: isDark ? "#94a3b8" : "#475569",
      isDark: isDark,
      wood: null
    };
  }

  function getColor3DMeta(key) {
    if (KITCHEN_3D_COLORS[key]) return KITCHEN_3D_COLORS[key];
    if (isValidHexColor(key)) return hexTo3DPal(key);
    return KITCHEN_3D_COLORS.white;
  }

  function defaultColors3D() {
    return { lower: "white", upper: "white", fridgeUp: "auto", antresol: "auto", penal: "auto", falsh: "auto", falshFridge: "auto", falshPenal: "auto", plinth: "auto", plinthPenal: "auto", counter: "auto", apron: "auto", handleFinish: "black" };
  }

  function normalizeColors3D(c) {
    var def = defaultColors3D();
    if (!c || typeof c !== "object") return def;
    var out = {};
    out.lower = (KITCHEN_3D_COLORS[c.lower] || isValidHexColor(c.lower)) ? c.lower : "white";
    out.upper = (KITCHEN_3D_COLORS[c.upper] || isValidHexColor(c.upper)) ? c.upper : "white";
    ["fridgeUp", "antresol", "penal", "falsh", "falshFridge", "falshPenal", "plinth", "plinthPenal"].forEach(function(zk) {
      out[zk] = (c[zk] === "auto" || KITCHEN_3D_COLORS[c[zk]] || isValidHexColor(c[zk])) ? c[zk] : "auto";
    });
    out.counter = KITCHEN_3D_COUNTER_COLORS[c.counter] ? c.counter : "auto";
    out.apron = KITCHEN_3D_APRON_COLORS[c.apron] ? c.apron : "auto";
    out.handleFinish = KITCHEN_3D_HANDLE_FINISHES[c.handleFinish] ? c.handleFinish : "black";
    return out;
  }

  function resolveColor3DKey(k, zone, fallbackZone) {
    var c = normalizeColors3D(k && k.colors3d);
    if (zone === "lower") return c.lower;
    if (zone === "upper") return c.upper;
    if (zone === "fridgeUp") return c.fridgeUp === "auto" ? c.upper : c.fridgeUp;
    if (zone === "antresol") return c.antresol === "auto" ? c.upper : c.antresol;
    if (zone === "penal") return c.penal === "auto" ? c.lower : c.penal;
    if (zone === "plinth") return c.plinth === "auto" ? c.lower : c.plinth;
    if (zone === "plinthPenal") {
      if (c.plinthPenal !== "auto") return c.plinthPenal;
      if (c.plinth !== "auto") return c.plinth;
      return resolveColor3DKey(k, "penal");
    }
    if (zone === "counter") return c.counter;
    if (zone === "apron") return c.apron;
    if (zone === "falshFridge") {
      if (c.falshFridge !== "auto") return c.falshFridge;
      if (c.falsh !== "auto") return c.falsh;
      return resolveColor3DKey(k, "fridgeUp");
    }
    if (zone === "falshPenal") {
      if (c.falshPenal !== "auto") return c.falshPenal;
      if (c.falsh !== "auto") return c.falsh;
      return resolveColor3DKey(k, "penal");
    }
    if (zone === "falsh") {
      if (c.falsh !== "auto") return c.falsh;
      if (fallbackZone) return resolveColor3DKey(k, fallbackZone);
      return c.upper;
    }
    return c.lower;
  }

  function resolveCounter3DPal(k) {
    var key = resolveColor3DKey(k, "counter");
    var c = KITCHEN_3D_COUNTER_COLORS[key] || KITCHEN_3D_COUNTER_COLORS.auto;
    return { key: key, top: c.top, front: c.front, side: c.side, topFlat: c.topFlat, stroke: c.stroke, seam: c.seam, isDark: !!c.isDark };
  }

  function resolveApron3DStyle(k, hasWallPanel) {
    var aKey = resolveColor3DKey(k, "apron");
    if (aKey === "match_counter") {
      var cKey = resolveColor3DKey(k, "counter");
      if (cKey === "white_marble") return { fill: "url(#k3dMarbleWApron)", stroke: "#94a3b8" };
      if (cKey === "black_marble") return { fill: "url(#k3dMarbleBApron)", stroke: "#475569" };
      if (cKey === "light_wood") return { fill: "url(#k3dWoodLFront)", stroke: "#8a6639" };
      if (cKey === "dark_wood") return { fill: "url(#k3dWoodDFront)", stroke: "#3b2213" };
      var cp = KITCHEN_3D_COUNTER_COLORS[cKey] || KITCHEN_3D_COUNTER_COLORS.auto;
      return { fill: cp.top, stroke: cp.stroke || "#94a3b8" };
    }
    var ac = KITCHEN_3D_APRON_COLORS[aKey];
    if (ac && ac.fill) return { fill: ac.fill, stroke: ac.stroke || "#94a3b8" };
    return { fill: hasWallPanel ? "#eef2f6" : "#f8fafc", stroke: "#94a3b8" };
  }

  var active3DColorZone = "all";

  var DRYER_SIZES = [500, 600, 700, 800, 900];
  var DEF_DRYER_UP = { 500: 2500, 600: 3000, 700: 3500, 800: 4000, 900: 5000 };
  var DEF_DRYER_LOW = { 500: 10000, 600: 12000, 700: 13000, 800: 14000, 900: 15000 };

  function isStandardDryerSize(w) {
    return DRYER_SIZES.indexOf(Math.round(Number(w) || 0)) >= 0;
  }

  function snapDryerSize(w) {
    var v = Math.round(Number(w) || 600);
    if (DRYER_SIZES.indexOf(v) >= 0) return v;
    for (var i = DRYER_SIZES.length - 1; i >= 0; i--) {
      if (DRYER_SIZES[i] <= v) return DRYER_SIZES[i];
    }
    return 500;
  }

  function getUpperDryerPrice(size, ex) {
    var sz = snapDryerSize(size);
    var key = "dryerUp" + sz;
    if (ex && ex[key] != null && isFinite(Number(ex[key]))) return Number(ex[key]);
    return DEF_DRYER_UP[sz] || 3000;
  }

  function getLowerDryerPrice(size, ex) {
    var sz = snapDryerSize(size);
    var key = "dryerLow" + sz;
    if (ex && ex[key] != null && isFinite(Number(ex[key]))) return Number(ex[key]);
    return DEF_DRYER_LOW[sz] || 12000;
  }

  function normalizeKitchen(k) {
    if (!k) return k;
    if (!KITCHEN_MATERIALS[k.facade]) k.facade = "egger";
    k.splitMaterials = !!k.splitMaterials;
    var defZ = defaultZoneMats(k.facade);
    if (!k.zoneMats || typeof k.zoneMats !== "object") {
      k.zoneMats = defZ;
    } else {
      ["lower", "upper", "antresol", "penal", "fridgeSides"].forEach(function(zk) {
        if (!KITCHEN_MATERIALS[k.zoneMats[zk]]) k.zoneMats[zk] = k.facade;
      });
      ["falsh", "sideLow", "sideUp", "sideTall"].forEach(function(zk) {
        var v = k.zoneMats[zk];
        if (v !== "auto" && !KITCHEN_MATERIALS[v]) k.zoneMats[zk] = "auto";
      });
    }
    k.golaUpper = !!k.golaUpper;
    if (k.glassType !== "plain" && k.glassType !== "rib") k.glassType = "plain";
    k.glassUpperAll = !!k.glassUpperAll;
    if (["none", "vertical", "shelves"].indexOf(k.glassUpperLed) < 0) k.glassUpperLed = "none";
    k.glassAntAll = !!k.glassAntAll;
    if (["none", "vertical", "shelves"].indexOf(k.glassAntLed) < 0) k.glassAntLed = "none";
    k.glassPenalOvenTop = !!k.glassPenalOvenTop;
    if (["none", "vertical", "shelves"].indexOf(k.glassPenalOvenLed) < 0) k.glassPenalOvenLed = "none";
    if (k.counterType === "compact12") k.counterType = "compact12_e1";
    if (!COUNTERTOP_META[k.counterType]) k.counterType = "skif38";
    if (k.hardwareBrand !== "blum") k.hardwareBrand = "firmax";
    if (k.deliveryCity == null) k.deliveryCity = "";
    if (!isFinite(Number(k.deliveryCustom))) k.deliveryCustom = 0;
    if (!Array.isArray(k.customExtras)) k.customExtras = [];
    k.backlightOverHood = !!k.backlightOverHood;
    if (["separate_10", "include_10", "include_fix", "none"].indexOf(k.mountMode) < 0) k.mountMode = "separate_10";
    if (!isFinite(Number(k.mountFix))) k.mountFix = 15000;
    if (["straight", "L", "U"].indexOf(k.layout) < 0) k.layout = "L";
    if (!isFinite(Number(k.wallC)) || Number(k.wallC) < 600) k.wallC = 2000;
    if (k.cornerOwnerC !== "A" && k.cornerOwnerC !== "C") k.cornerOwnerC = "C";
    if (!isFinite(Number(k.cornerSize)) || Number(k.cornerSize) < 750) k.cornerSize = 1000;
    else k.cornerSize = Math.min(1600, Math.round(Number(k.cornerSize)));
    if (!isFinite(Number(k.cornerSizeC)) || Number(k.cornerSizeC) < 750) k.cornerSizeC = 1000;
    else k.cornerSizeC = Math.min(1600, Math.round(Number(k.cornerSizeC)));
    var nUcs = Number(k.upperCornerSize);
    k.upperCornerSize = (isFinite(nUcs) && nUcs >= 500) ? Math.min(1400, Math.round(nUcs)) : 0;
    var nUcsC = Number(k.upperCornerSizeC);
    k.upperCornerSizeC = (isFinite(nUcsC) && nUcsC >= 500) ? Math.min(1400, Math.round(nUcsC)) : 0;
    if (!Array.isArray(k.modsA)) k.modsA = [];
    if (!Array.isArray(k.modsB)) k.modsB = [];
    if (!Array.isArray(k.modsC)) k.modsC = [];
    if (!Array.isArray(k.uppersA)) k.uppersA = [];
    if (!Array.isArray(k.uppersB)) k.uppersB = [];
    if (!Array.isArray(k.uppersC)) k.uppersC = [];
    [k.modsA, k.modsB, k.modsC, k.uppersA, k.uppersB, k.uppersC].forEach(function(arr) {
      arr.forEach(function(item) { if (item && typeof item === "object" && !item.id) item.id = uid(); });
    });
    if (!Array.isArray(k.upperGaps)) k.upperGaps = [];
    k.upperGaps = k.upperGaps.filter(function(g) { return g && typeof g === "object"; }).map(function(g) {
      var wKey = (g.wall === "B" || g.wall === "C") ? g.wall : "A";
      var kind = (g.kind === "gap") ? "gap" : "window";
      var from = Math.max(0, Math.round(Number(g.from) || 0));
      var width = Math.max(100, Math.min(6000, Math.round(Number(g.width) || 1000)));
      return { id: g.id || uid(), wall: wKey, kind: kind, from: from, width: width };
    });
    if (!Array.isArray(k.lowerDryers)) k.lowerDryers = [];
    k.lowerDryers = k.lowerDryers.filter(function(ld) { return ld && typeof ld === "object"; }).map(function(ld) {
      return { id: ld.id || uid(), size: snapDryerSize(ld.size || 600), modId: ld.modId ? String(ld.modId) : "" };
    });
    if (k.appliances && typeof k.appliances === "object") {
      var udv = String(k.appliances.upperDryer || "none");
      if (["auto", "none", "500", "600", "700", "800", "900"].indexOf(udv) < 0) udv = "auto";
      k.appliances.upperDryer = udv;
      var dwWVal = String(k.appliances.dwWall || "auto");
      if (["auto", "A", "B", "C"].indexOf(dwWVal) < 0) dwWVal = "auto";
      k.appliances.dwWall = dwWVal;
      var wRawVal = Number(k.appliances.washer);
      k.appliances.washer = (wRawVal === 2) ? 2 : ((wRawVal > 0 || k.appliances.washer === true) ? 1 : 0);
      var washWN = Number(k.appliances.washerW);
      k.appliances.washerW = (isFinite(washWN) && washWN >= 500) ? Math.min(1000, Math.round(washWN)) : 650;
      var washWVal = String(k.appliances.washerWall || "auto");
      if (["auto", "A", "B", "C"].indexOf(washWVal) < 0) washWVal = "auto";
      k.appliances.washerWall = washWVal;
    }
    k.colors3d = normalizeColors3D(k.colors3d);
    k.cam3dFlip = !!k.cam3dFlip;
    k.antresolDepth = (Number(k.antresolDepth) === 600) ? 600 : 340;
    k.island = normalizeIsland(k.island);
    if (typeof k.workshopNotes !== "string") k.workshopNotes = "";
    return k;
  }

  var K_ISLAND_LEG_PRESETS = [0, 200, 250, 300, 350, 400];

  function defaultIsland() {
    return {
      enabled: false,
      length: 1800,
      topDepth: 900,
      legroom: 300,
      doorMods: 2,
      doorLeaves: 0,
      drawerMods: 1,
      drawersPerMod: 3,
      sidePanels: true,
      backPanel: true
    };
  }

  function normalizeIsland(isl) {
    var def = defaultIsland();
    if (!isl || typeof isl !== "object") return def;
    var len = Math.max(600, Math.min(4500, Math.round(Number(isl.length) || def.length)));
    var topD = Math.max(500, Math.min(1300, Math.round(Number(isl.topDepth) || def.topDepth)));
    var rawLeg = (isl.legroom != null && isl.legroom !== "" && isFinite(Number(isl.legroom))) ? Math.round(Number(isl.legroom)) : def.legroom;
    var leg = Math.max(0, Math.min(Math.max(0, topD - 250), rawLeg));
    var dMods = (isl.doorMods != null && isFinite(Number(isl.doorMods))) ? Math.max(0, Math.min(8, Math.floor(Number(isl.doorMods)))) : def.doorMods;
    var dLeaves = (isl.doorLeaves != null && isFinite(Number(isl.doorLeaves))) ? Math.max(0, Math.min(3, Math.floor(Number(isl.doorLeaves)))) : 0;
    var drMods = (isl.drawerMods != null && isFinite(Number(isl.drawerMods))) ? Math.max(0, Math.min(8, Math.floor(Number(isl.drawerMods)))) : def.drawerMods;
    var drPer = (isl.drawersPerMod != null && isFinite(Number(isl.drawersPerMod))) ? Math.max(1, Math.min(4, Math.floor(Number(isl.drawersPerMod)))) : def.drawersPerMod;
    return {
      enabled: !!isl.enabled,
      length: len,
      topDepth: topD,
      legroom: leg,
      doorMods: dMods,
      doorLeaves: dLeaves,
      drawerMods: drMods,
      drawersPerMod: drPer,
      sidePanels: isl.sidePanels !== false,
      backPanel: isl.backPanel !== false
    };
  }

  function normalizeWardrobe(w) {
    if (!w) return w;
    if (!w.antresolHeight) w.antresolHeight = 450;
    if (w.antresolModular == null) w.antresolModular = true;
    if (!w.shelfWithRods) w.shelfWithRods = "no_rods";
    if (!w.drawerSection) w.drawerSection = "auto";
    w.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(w.drawersPerRow) || 1)));
    w.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(Number(w.shelvesUnderDrawers) || 0)));
    w.shelfSplitCols = (Number(w.shelfSplitCols) === 3) ? 3 : 2;
    if (!w.secShelfSplits || typeof w.secShelfSplits !== "object") w.secShelfSplits = {};
    if (!Array.isArray(w.modules)) w.modules = [];
    w.modules.forEach(function(m) {
      if (!m || typeof m !== "object") return;
      m.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(m.drawersPerRow) || 1)));
      m.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0)));
      if (["auto", "all", "none", "custom"].indexOf(m.shelfSplitMode) < 0) m.shelfSplitMode = "auto";
      m.shelfSplitCols = (Number(m.shelfSplitCols) === 3) ? 3 : 2;
      if (!Array.isArray(m.shelfSplits)) m.shelfSplits = [];
    });
    if (["with_plinth", "no_plinth_bottom", "no_plinth_no_bottom"].indexOf(w.plinthMode) < 0) {
      w.plinthMode = (w.build === "builtin") ? "no_plinth_no_bottom" : "no_plinth_bottom";
    }
    if (w.plinthHeight == null || !isFinite(Number(w.plinthHeight))) w.plinthHeight = 100;
    else w.plinthHeight = Math.max(30, Math.min(250, Math.round(Number(w.plinthHeight))));
    if (w.cutKerf == null) w.cutKerf = 4;
    if (w.cutTrim == null) w.cutTrim = 10;
    if (!w.cutGrainMode) w.cutGrainMode = "auto";
    if (w.deliveryCity == null) w.deliveryCity = "";
    if (!isFinite(Number(w.deliveryCustom))) w.deliveryCustom = 0;
    if (!Array.isArray(w.customExtras)) w.customExtras = [];

    if (["separate_10", "include_10", "include_fix", "none"].indexOf(w.mountMode) < 0) w.mountMode = "separate_10";
    if (!isFinite(Number(w.mountFix))) w.mountFix = 10000;
    if (typeof w.workshopNotes !== "string") w.workshopNotes = "";
    return w;
  }

  var MODULE_TYPES = {
    base:    { label: "Нижняя база (H)", short: "База", hasUpper: true, isTall: false, isPenal: false },
    cooktop: { label: "Варочная без духовки (H)", short: "Варка", hasUpper: true, hood: true, isTall: false, isPenal: false },
    oven:    { label: "Варочная + духовка (H/2)", short: "ДХ+варка", hasUpper: true, hood: true, isTall: false, isPenal: false },
    dw:      { label: "ПММ (полбазы H/2)", short: "ПММ", hasUpper: true, isTall: false, isPenal: false },
    washer:  { label: "Стиральная машина (650, с/без фас.)", short: "СМ", hasUpper: true, isTall: false, isPenal: false },
    bottle:  { label: "Бутылочница (база H-150/200 + 5 000)", short: "Бут", hasUpper: true, isTall: false, isPenal: false },
    penal:   { label: "Пенал П+ДХ+СВ (600)", short: "П+ДХ+СВ", hasUpper: false, isTall: true, isPenal: true },
    penalG:  { label: "Пенал 600 (глухой / стекло)", short: "Пенал", hasUpper: false, isTall: true, isPenal: true },
    penalGlassSide: { label: "Боковой стекл. пенал (200–400)", short: "Витр.бок", hasUpper: false, isTall: true, isPenal: true },
    xl:      { label: "Встроенный хол-к XL (600)", short: "ХЛ встр", hasUpper: false, isTall: true, isPenal: true },
    fridge:  { label: "Хол-к отдельностоящий", short: "ХЛ отд", hasUpper: false, isTall: true, isPenal: false },
    dobor:   { label: "Добор (0 ₽)", short: "Добор", hasUpper: false, isTall: false, isPenal: false }
  };

  var UPPER_TYPES = {
    B:    { label: "Верх 70–90 см (B)", tier: "B", isCorner: false },
    B9:   { label: "Верх 90–120 см (B9)", tier: "B9", isCorner: false },
    U_B:  { label: "Верх угловой 70–90 см (B(у))", tier: "B", isCorner: true },
    U_B9: { label: "Верх угловой 90–120 см (B(у)9)", tier: "B9", isCorner: true },
    G:    { label: "Антресоль h36 (Г)", tier: "G", isCorner: false },
    G9:   { label: "Антресоль h46 (Г9)", tier: "G9", isCorner: false },
    GAP:  { label: "Пробел / пусто (0 ₽)", tier: "GAP", isCorner: false, isGap: true }
  };

  function defaultAppliances() {
    return {
      fridge: "freestanding", fridgeW: 600, fridgeH: 2000, fridgeWall: "auto",
      fridgeSides: "none", fridgeUpper: true, xlOpening: "handles",
      penalOven: false, penalWall: "auto", penalLower: "1drawer", penalHasMw: true,
      penalStorage: false, penalStorageWall: "auto", penalStorageGlass: "solid", penalStorageLed: "none",
      penalGlassSide: false, penalGlassSideWall: "auto", penalGlassSideDepth: 300, penalGlassSideWidth: 400,
      penalGlassSideOrient: "side", penalGlassSideLed: "vertical", penalGlassSideShelves: 5,
      cooktop: true, cooktopW: 600, cooktopWall: "auto", ovenDrawer: "bottom",
      dw: 600, dwWall: "auto",
      washer: 0, washerW: 650, washerWall: "auto",
      bottle: "none",
      sinkPos: "corner",
      upperDryer: "none",
      upperMode: "both"
    };
  }

  function copyText(txt, okMsg) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = txt;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      document.body.removeChild(ta);
      if (ok) toast(okMsg || "Текст скопирован");
      else prompt("Скопируйте текст:", txt);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function() { toast(okMsg || "Текст скопирован"); }, fallback);
    } else {
      fallback();
    }
  }
