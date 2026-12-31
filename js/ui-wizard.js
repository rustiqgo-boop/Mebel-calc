/* =====================================================================
   MebelApp — js/ui-wizard.js (v57 modular: Интерфейс «Полевой мастер»)
   1. Пошаговый мастер формы (Шаг 1 → 2 → 3 / Все) для всех 7 режимов
   2. Чистые вкладки правой колонки (Схема и 3D / Смета / Раскрой / Всё)
   3. Компактный 1-строчный док-переключатель для 3D-редактора кухни
   4. Нижний App-таббар (мобильная навигация) + баннер выхода из «Витрины клиента»
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

var MebelFieldMaster = (function() {
  var STEP_META = {
    kitchen: [
      { id: "kStep1Card", short: "1. Размеры" },
      { id: "kStep2Card", short: "2. Техника" },
      { id: "kStep3Card", short: "3. Материалы" }
    ],
    wardrobe: [
      { id: "wStep1Card", short: "1. Габариты" },
      { id: "wStep2Card", short: "2. Наполнение" }
    ],
    cabinet: [
      { id: "cStep1Card", short: "1. Габариты" },
      { id: "cStep2Card", short: "2. Секции и допы" }
    ],
    installation: [
      { id: "iStep1Card", short: "1. Ниша и короб" },
      { id: "iStep2Card", short: "2. Наполнение" }
    ],
    workzone: [
      { id: "zStep1Card", short: "1. Стена и окно" },
      { id: "zStep2Card", short: "2. Стол и шкафы" }
    ],
    hallway: [
      { id: "hStep1Card", short: "1. Зоны и габариты" },
      { id: "hStep2Card", short: "2. Материалы" }
    ],
    dressing: [
      { id: "dStep1Card", short: "1. Стены и фасады" },
      { id: "dStep2Card", short: "2. Материалы" }
    ]
  };

  // Текущий активный шаг в каждом режиме (0, 1, 2 или "all")
  var activeStep = {
    kitchen: 0, wardrobe: 0, cabinet: 0, installation: 0, workzone: 0, hallway: 0, dressing: 0
  };

  // Текущая вкладка правой колонки на ПК ("scheme" | "estimate" | "cut" | "all")
  var activeRightTab = {
    kitchen: "scheme", wardrobe: "scheme", cabinet: "scheme", installation: "scheme", workzone: "scheme", hallway: "scheme", dressing: "scheme"
  };

  // Текущая открытая вкладка 3D-дока кухни ("none" | "cam" | "style" | "insert" | "walls")
  var activeK3DDock = "none";

  function applyStepView(mode) {
    var steps = STEP_META[mode];
    if (!steps || !steps.length) return;
    var cur = activeStep[mode];
    var isAll = (cur === "all");
    var idx = isAll ? 0 : Math.max(0, Math.min(steps.length - 1, Number(cur) || 0));

    steps.forEach(function(st, i) {
      var card = document.getElementById(st.id);
      if (!card) return;
      card.classList.toggle("fm-step-hidden", !isAll && i !== idx);
      card.classList.remove("mob-collapsed");
    });

    // Обновляем кнопки шагов и прогресс
    var bar = document.getElementById("fmWizBar_" + mode);
    if (bar) {
      bar.querySelectorAll("[data-fm-step]").forEach(function(b) {
        var v = b.getAttribute("data-fm-step");
        b.classList.toggle("active", isAll ? (v === "all") : (Number(v) === idx));
      });
      var fill = bar.querySelector(".fm-wiz-prog-fill");
      if (fill) {
        var pct = isAll ? 100 : Math.round(((idx + 1) / steps.length) * 100);
        fill.style.width = pct + "%";
      }
    }

    // Показываем/скрываем нижний блок ручной правки кухни только на последнем шаге или в режиме "all"
    if (mode === "kitchen") {
      var manDet = document.getElementById("kManualDetails");
      if (manDet) manDet.classList.toggle("fm-step-hidden", !isAll && idx < steps.length - 1);
    }
  }

  function mountStepWizardForMode(mode) {
    var steps = STEP_META[mode];
    if (!steps || !steps.length) return;
    var pref = MODES[mode].prefix;
    var leftCol = document.getElementById(pref + "LeftCol");
    var firstCard = document.getElementById(steps[0].id);
    if (!leftCol || !firstCard || document.getElementById("fmWizBar_" + mode)) return;

    var bar = document.createElement("div");
    bar.id = "fmWizBar_" + mode;
    bar.className = "fm-wizard-bar no-print";
    bar.innerHTML =
      '<div class="fm-wiz-tabs">' +
        steps.map(function(st, i) {
          return '<button class="fm-wiz-tab' + (i === 0 ? ' active' : '') + '" type="button" data-fm-step="' + i + '">' + esc(st.short) + '</button>';
        }).join("") +
        '<button class="fm-wiz-tab fm-wiz-all" type="button" data-fm-step="all" title="Показать все шаги одной лентой">Все</button>' +
      '</div>' +
      '<div class="fm-wiz-prog"><div class="fm-wiz-prog-fill" style="width:' + Math.round(100 / steps.length) + '%;"></div></div>';

    firstCard.parentNode.insertBefore(bar, firstCard);

    bar.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-fm-step]");
      if (!btn) return;
      var val = btn.getAttribute("data-fm-step");
      activeStep[mode] = (val === "all") ? "all" : Number(val);
      applyStepView(mode);
    });

    // Добавляем кнопки «← Назад / Далее →» внутрь каждой карточки-шага
    steps.forEach(function(st, i) {
      var card = document.getElementById(st.id);
      if (!card) return;
      var body = card.querySelector(".mob-sec-body") || card;
      var nav = document.createElement("div");
      nav.className = "fm-step-footer no-print";
      var prevBtn = (i > 0)
        ? '<button class="btn fm-step-prev" type="button" data-fm-go="' + (i - 1) + '">← Назад</button>'
        : '<span></span>';
      var nextBtn = (i < steps.length - 1)
        ? '<button class="btn btn-primary fm-step-next" type="button" data-fm-go="' + (i + 1) + '">Далее: ' + esc(steps[i + 1].short.replace(/^\d+\.\s*/, "")) + ' →</button>'
        : '<button class="btn btn-primary fm-step-next" type="button" data-fm-finish="1">Готово · К схеме и PDF →</button>';
      nav.innerHTML = prevBtn + nextBtn;
      body.appendChild(nav);

      nav.addEventListener("click", function(e) {
        var go = e.target.closest("[data-fm-go]");
        if (go) {
          activeStep[mode] = Number(go.getAttribute("data-fm-go"));
          applyStepView(mode);
          var hdrBar = document.getElementById("fmWizBar_" + mode);
          if (hdrBar && hdrBar.scrollIntoView) hdrBar.scrollIntoView({ behavior: "smooth", block: "nearest" });
          return;
        }
        if (e.target.closest("[data-fm-finish]")) {
          if (document.body.classList.contains("ui-mobile") && typeof applyMobileView === "function") {
            applyMobileView("scheme", true);
          } else {
            activeRightTab[mode] = "scheme";
            applyRightTabView(mode);
            var rCol = document.getElementById(pref + "RightCol");
            if (rCol && rCol.scrollIntoView) rCol.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
    });

    applyStepView(mode);
  }

  function applyRightTabView(mode) {
    var pref = MODES[mode].prefix;
    var tab = activeRightTab[mode] || "scheme";
    var schCard = document.getElementById(pref + "SchemesCard");
    var estCard = document.getElementById(pref + "EstimateCard");
    var cutCard = document.getElementById(pref + "CutCard");
    var bar = document.getElementById("fmRightTabs_" + mode);

    var isAll = (tab === "all");
    if (schCard) schCard.classList.toggle("fm-rtab-hidden", !isAll && tab !== "scheme");
    if (estCard) estCard.classList.toggle("fm-rtab-hidden", !isAll && tab !== "estimate");
    if (cutCard) cutCard.classList.toggle("fm-rtab-hidden", !isAll && tab !== "cut");

    if (bar) {
      bar.querySelectorAll("[data-fm-rtab]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-fm-rtab") === tab);
      });
    }
  }

  function mountRightTabsForMode(mode) {
    var pref = MODES[mode].prefix;
    var rightCol = document.getElementById(pref + "RightCol");
    var schCard = document.getElementById(pref + "SchemesCard");
    var cutCard = document.getElementById(pref + "CutCard");
    if (!rightCol || !schCard || document.getElementById("fmRightTabs_" + mode)) return;

    var hasCut = !!cutCard;
    var bar = document.createElement("div");
    bar.id = "fmRightTabs_" + mode;
    bar.className = "fm-right-tabs no-print";
    bar.innerHTML =
      '<button class="fm-rtab-btn active" type="button" data-fm-rtab="scheme">📐 Схема и 3D</button>' +
      '<button class="fm-rtab-btn" type="button" data-fm-rtab="estimate">🧾 Смета</button>' +
      (hasCut ? '<button class="fm-rtab-btn" type="button" data-fm-rtab="cut">✂ Раскрой</button>' : '') +
      '<button class="fm-rtab-btn fm-rtab-all" type="button" data-fm-rtab="all" title="Показать всё лентой">Всё</button>';

    rightCol.insertBefore(bar, schCard);

    bar.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-fm-rtab]");
      if (!btn) return;
      activeRightTab[mode] = btn.getAttribute("data-fm-rtab") || "scheme";
      applyRightTabView(mode);
      if (activeRightTab[mode] === "cut" && cutCard && cutCard.scrollIntoView) {
        cutCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });

    applyRightTabView(mode);
  }

  // Компактный 1-строчный док-переключатель для 3D-редактора кухни (убирает нагромождение 4 рядов кнопок!)
  function mountCleanK3DDock() {
    var colorBar = document.getElementById("k3DColorBar");
    if (!colorBar || document.getElementById("fmK3DDockBar")) return;

    var dock = document.createElement("div");
    dock.id = "fmK3DDockBar";
    dock.className = "fm-k3d-dock";
    dock.innerHTML =
      '<button class="fm-k3d-tab" type="button" data-k3d-dock="cam">🎥 Ракурс</button>' +
      '<button class="fm-k3d-tab" type="button" data-k3d-dock="style">🎨 Стиль</button>' +
      '<button class="fm-k3d-tab" type="button" data-k3d-dock="insert">＋ Модуль</button>' +
      '<button class="fm-k3d-tab" type="button" data-k3d-dock="walls">📐 Стены</button>' +
      '<button class="fm-k3d-tab fm-k3d-fs-btn" id="fmK3DFsBtn" type="button" title="Открыть 3D-редактор на весь экран без прокрутки">⛶ Во весь экран</button>' +
      '<button class="fm-k3d-tab fm-k3d-collapse" type="button" data-k3d-dock="none" title="Свернуть панель инструментов 3D">▴</button>';

    colorBar.insertBefore(dock, colorBar.firstChild);

    function toggleK3DFullscreen(forceVal) {
      var on = (typeof forceVal === "boolean") ? forceVal : !document.body.classList.contains("k3d-studio-fs");
      document.body.classList.toggle("k3d-studio-fs", on);
      var fsBtn = document.getElementById("fmK3DFsBtn");
      if (fsBtn) {
        fsBtn.classList.toggle("active", on);
        fsBtn.textContent = on ? "✕ Выйти из 3D" : "⛶ Во весь экран";
      }
    }

    var fsBtnInit = document.getElementById("fmK3DFsBtn");
    if (fsBtnInit) {
      fsBtnInit.addEventListener("click", function(e) {
        e.stopPropagation();
        toggleK3DFullscreen();
      });
    }
    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && document.body.classList.contains("k3d-studio-fs")) {
        toggleK3DFullscreen(false);
      }
    });

    function applyK3DDockState() {
      var camBar = document.getElementById("k3DCamBar");
      var styleBar = document.getElementById("k3DStyleBar");
      var barHead = colorBar.querySelector(".k3d-bar-head");
      var swatches = document.getElementById("k3DSwatches");
      var insPanel = document.getElementById("k3DInsertPanel");
      var wallPanel = document.getElementById("k3DWallPanel");

      if (camBar) camBar.style.display = (activeK3DDock === "cam") ? "flex" : "none";
      if (styleBar) styleBar.style.display = (activeK3DDock === "style") ? "flex" : "none";
      if (barHead) barHead.style.display = (activeK3DDock === "style") ? "flex" : "none";
      if (swatches) swatches.style.display = (activeK3DDock === "style") ? "flex" : "none";
      if (insPanel) insPanel.style.display = (activeK3DDock === "insert") ? "block" : "none";
      if (wallPanel) wallPanel.style.display = (activeK3DDock === "walls") ? "block" : "none";
      if (activeK3DDock === "walls" && typeof syncK3DQuickWallPanel === "function") syncK3DQuickWallPanel();

      dock.querySelectorAll("[data-k3d-dock]").forEach(function(b) {
        var dk = b.getAttribute("data-k3d-dock");
        b.classList.toggle("active", dk === activeK3DDock && dk !== "none");
      });
      var clsBtn = dock.querySelector('[data-k3d-dock="none"]');
      if (clsBtn) clsBtn.style.display = (activeK3DDock === "none") ? "none" : "inline-flex";
    }

    dock.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-k3d-dock]");
      if (!btn) return;
      var dk = btn.getAttribute("data-k3d-dock");
      activeK3DDock = (dk === activeK3DDock) ? "none" : dk;
      applyK3DDockState();
    });

    // Скрываем дублирующие внутренние кнопки «＋ Модуль» / «📐 Стены/Остров» внутри camBar, так как они вынесены в док
    var oldIns = document.getElementById("k3DInsertToggleBtn");
    var oldWall = document.getElementById("k3DWallToggleBtn");
    if (oldIns) oldIns.style.display = "none";
    if (oldWall) oldWall.style.display = "none";

    applyK3DDockState();
  }

  // Нижний App-таббар (мобильный) + плашка выхода из Витрины клиента + кнопка PDF в sticky bar
  function initAppChrome() {
    // 1. Нижний App-таббар
    var bNav = document.getElementById("bottomAppNav");
    if (bNav) {
      bNav.addEventListener("click", function(e) {
        var btn = e.target.closest("[data-btab]");
        if (!btn) return;
        var tab = btn.getAttribute("data-btab");
        if (typeof setTab === "function") setTab(tab);
        syncBottomNav();
      });
    }

    // Синхронизируем нижний таббар при клике на верхние #navTabs
    var navTabs = document.getElementById("navTabs");
    if (navTabs) {
      navTabs.addEventListener("click", function() { setTimeout(syncBottomNav, 0); });
    }

    // 2. Кнопка «PDF →» на мобильной нижней плашке
    var msbPdf = document.getElementById("msbPdfBtn");
    if (msbPdf) {
      msbPdf.addEventListener("click", function() {
        if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open(state.mode);
      });
    }

    // 3. Плашка выхода из режима «👁 Витрина для клиента»
    var cvExit = document.getElementById("clientBannerExitBtn");
    if (cvExit) {
      cvExit.addEventListener("click", function() {
        var btn = document.getElementById("clientViewBtn");
        if (btn) btn.click();
      });
    }

    syncBottomNav();
  }

  function syncBottomNav() {
    var bNav = document.getElementById("bottomAppNav");
    if (!bNav) return;
    bNav.querySelectorAll("[data-btab]").forEach(function(b) {
      b.classList.toggle("active", b.getAttribute("data-btab") === (state.tab || "calc"));
    });
    var topBadge = document.getElementById("leadsTabBadge");
    var botBadge = document.getElementById("bottomLeadsBadge");
    if (topBadge && botBadge) {
      botBadge.textContent = topBadge.textContent;
      botBadge.classList.toggle("empty", topBadge.classList.contains("empty"));
    }
  }

  function init() {
    MODE_KEYS.forEach(function(mk) {
      mountStepWizardForMode(mk);
      mountRightTabsForMode(mk);
    });
    mountCleanK3DDock();
    initAppChrome();
  }

  return {
    init: init,
    applyStepView: applyStepView,
    applyRightTabView: applyRightTabView,
    syncBottomNav: syncBottomNav,
    setStep: function(mode, step) { activeStep[mode] = step; applyStepView(mode); },
    setRightTab: function(mode, tab) { activeRightTab[mode] = tab; applyRightTabView(mode); },
    getStep: function(mode) { return activeStep[mode]; },
    getRightTab: function(mode) { return activeRightTab[mode]; }
  };
})();
