/* =====================================================================
   MebelApp — js/modes.js (v52 modular: Единый реестр 5 режимов калькулятора)
   Централизует метаданные, DOM-идентификаторы, нормализацию, расчёт и рендер
   для всех режимов: kitchen, wardrobe, cabinet, installation, workzone.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var MODE_KEYS = ["kitchen", "wardrobe", "cabinet", "installation", "workzone"];

  var MODES = {
    kitchen: {
      key: "kitchen",
      prefix: "k",
      curKey: "curK",
      label: "Кухня",
      shortLabel: "Кухня",
      badgeText: "Кухни",
      pillCls: "blue",
      themeColor: "#c48035",
      viewId: "view-kitchen",
      btnId: "modeKitchenBtn",
      saveBtnId: "kSaveBtn",
      stepCards: ["kStep1Card", "kStep2Card", "kStep3Card"],
      normalize: function(obj) { return normalizeKitchen(obj); },
      calc: function(obj) { return calcKitchen(obj); },
      render: function() { renderKitchen(); },
      getSvgs: function() { return getActiveKitchenSvgs(); }
    },
    wardrobe: {
      key: "wardrobe",
      prefix: "w",
      curKey: "curW",
      label: "Шкаф",
      shortLabel: "Шкаф",
      badgeText: "Шкафы",
      pillCls: "ok",
      themeColor: "#3a855c",
      viewId: "view-wardrobe",
      btnId: "modeWardrobeBtn",
      saveBtnId: "wSaveBtn",
      stepCards: ["wStep1Card", "wStep2Card"],
      normalize: function(obj) { return normalizeWardrobe(obj); },
      calc: function(obj) { return calcWardrobe(obj); },
      render: function(rebuild) { renderWardrobe(!!rebuild); },
      getSvgs: function() { return getActiveWardrobeSvgs(); }
    },
    cabinet: {
      key: "cabinet",
      prefix: "c",
      curKey: "curC",
      label: "Тумба",
      shortLabel: "Тумба",
      badgeText: "Тумбы",
      pillCls: "indigo",
      themeColor: "#6f63ab",
      viewId: "view-cabinet",
      btnId: "modeCabinetBtn",
      saveBtnId: "cSaveBtn",
      stepCards: ["cStep1Card", "cStep2Card"],
      normalize: function(obj) { return normalizeCabinet(obj); },
      calc: function(obj) { return calcCabinet(obj); },
      render: function(rebuild) { renderCabinet(!!rebuild); },
      getSvgs: function() { return getActiveCabinetSvgs(); }
    },
    installation: {
      key: "installation",
      prefix: "i",
      curKey: "curI",
      label: "Инсталляция",
      shortLabel: "Инст.",
      badgeText: "Инсталляция",
      pillCls: "teal",
      themeColor: "#2d867e",
      viewId: "view-installation",
      btnId: "modeInstBtn",
      saveBtnId: "iSaveBtn",
      stepCards: ["iStep1Card", "iStep2Card"],
      normalize: function(obj) { return normalizeInstallation(obj); },
      calc: function(obj) { return calcInstallation(obj); },
      render: function() { renderInstallation(); },
      getSvgs: function() { return getActiveInstallationSvgs(); }
    },
    workzone: {
      key: "workzone",
      prefix: "z",
      curKey: "curZ",
      label: "Раб. зона",
      shortLabel: "Раб. зона",
      badgeText: "Раб. зона",
      pillCls: "amber",
      themeColor: "#be7418",
      viewId: "view-workzone",
      btnId: "modeWorkzoneBtn",
      saveBtnId: "zSaveBtn",
      stepCards: ["zStep1Card", "zStep2Card"],
      normalize: function(obj) { return normalizeWorkzone(obj); },
      calc: function(obj) { return calcWorkzone(obj); },
      render: function(rebuild) { renderWorkzone(!!rebuild); },
      getSvgs: function() { return getActiveWorkzoneSvgs(); }
    }
  };

  function isValidMode(m) {
    return !!(m && Object.prototype.hasOwnProperty.call(MODES, m));
  }

  function getModeDef(m, fallbackKey) {
    return MODES[m] || MODES[fallbackKey || "kitchen"];
  }

  function getModeByPrefix(pref) {
    for (var i = 0; i < MODE_KEYS.length; i++) {
      var def = MODES[MODE_KEYS[i]];
      if (def.prefix === pref) return def;
    }
    return null;
  }

  function getCurProject(modeKey) {
    if (typeof state === "undefined" || !state) return null;
    var def = getModeDef(modeKey || state.mode, "wardrobe");
    return state[def.curKey] || null;
  }

  function setCurProject(modeKey, obj) {
    if (typeof state === "undefined" || !state) return;
    var def = getModeDef(modeKey || state.mode, "wardrobe");
    state[def.curKey] = obj;
  }

  function renderMode(modeKey, rebuild) {
    var def = getModeDef(modeKey || (typeof state !== "undefined" ? state.mode : "kitchen"), "wardrobe");
    def.render(!!rebuild);
  }

  function openProjectInCalc(proj) {
    if (!proj || proj.kind === "lead") return false;
    var def = getModeDef(proj.kind, "wardrobe");
    var norm = def.normalize(clone(proj));
    state[def.curKey] = norm;
    if (typeof resetHistoryStack === "function") resetHistoryStack(def.key, norm);
    setMode(def.key);
    if (typeof hideCloudUpdateBanner === "function") hideCloudUpdateBanner();
    setTab("calc");
    return true;
  }
