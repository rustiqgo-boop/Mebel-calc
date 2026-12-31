/* =====================================================================
   MebelApp — js/ui.js (v52 modular: Ядро UI, навигация, история, экспорт PNG, темы, PWA и запуск)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  function updateMobileStickyBar(valText, subText) {
    var bar = document.getElementById("mobileStickyBar");
    if (!bar) return;
    bar.classList.toggle("visible", state.tab === "calc");
    if (valText != null) document.getElementById("msbVal").textContent = valText;
    if (subText != null) document.getElementById("msbSub").textContent = subText;
  }

  function getSortedDeliveryCities() {
    var d = (state.prices && state.prices.delivery) || {};
    return Object.keys(d).sort(function(a, b) { return a.localeCompare(b, "ru"); });
  }

  function populateDeliverySelect(selId, curVal, allowCustom) {
    var el = document.getElementById(selId);
    if (!el) return;
    var d = (state.prices && state.prices.delivery) || {};
    var cities = getSortedDeliveryCities();
    var opts = ['<option value="">— Без доставки (0 ₽) —</option>'];
    cities.forEach(function(c) {
      opts.push('<option value="' + esc(c) + '">' + esc(c) + ' — ' + fmt(d[c]) + '</option>');
    });
    if (allowCustom) opts.push('<option value="__custom__">Другой адрес (вручную ₽)</option>');
    el.innerHTML = opts.join("");
    if (curVal && (curVal === "__custom__" || d[curVal] != null)) el.value = curVal;
    else el.value = "";
  }

  function populateExtraWorksSelect(selId) {
    var el = document.getElementById(selId);
    if (!el) return;
    var prev = el.value;
    var list = (state.prices && Array.isArray(state.prices.extraWorks)) ? state.prices.extraWorks : [];
    var byCat = {};
    var catOrder = [];
    list.forEach(function(item) {
      var cat = item.cat || "Прочие работы";
      if (!byCat[cat]) { byCat[cat] = []; catOrder.push(cat); }
      byCat[cat].push(item);
    });
    var html = '<option value="">— Выберите работу из прайса (' + list.length + ') —</option>';
    catOrder.forEach(function(cat) {
      html += '<optgroup label="' + esc(cat) + '">';
      byCat[cat].forEach(function(it) {
        var unitTxt = it.unit ? ("/" + it.unit) : "";
        html += '<option value="' + esc(it.id) + '">' + esc(it.name) + ' — ' + fmt(it.price) + unitTxt + '</option>';
      });
      html += '</optgroup>';
    });
    el.innerHTML = html;
    if (prev && list.some(function(x) { return x.id === prev; })) el.value = prev;
  }

  function refreshDeliveryAndWorkSelects() {
    populateDeliverySelect("kDeliveryCity", state.curK ? state.curK.deliveryCity : "", true);
    populateDeliverySelect("wDeliveryCity", state.curW ? state.curW.deliveryCity : "", true);
    populateDeliverySelect("cDeliveryCity", state.curC ? state.curC.deliveryCity : "", true);
    populateDeliverySelect("iDeliveryCity", state.curI ? state.curI.deliveryCity : "", true);
    populateDeliverySelect("zDeliveryCity", state.curZ ? state.curZ.deliveryCity : "", true);
    populateDeliverySelect("hDeliveryCity", state.curH ? state.curH.deliveryCity : "", true);
    populateDeliverySelect("dDeliveryCity", state.curD ? state.curD.deliveryCity : "", true);
    populateDeliverySelect("lDeliveryCity", state.curLead ? state.curLead.deliveryCity : "", false);
    populateExtraWorksSelect("kWorkPresetSelect");
    populateExtraWorksSelect("wWorkPresetSelect");
    populateExtraWorksSelect("cWorkPresetSelect");
    populateExtraWorksSelect("iWorkPresetSelect");
    populateExtraWorksSelect("zWorkPresetSelect");
  }

  function refreshDynamicPriceLabels() {
    var exD = state.prices && state.prices.kitchen && state.prices.kitchen.extras;
    var apUdSel = document.getElementById("apUpperDryer");
    if (apUdSel && exD) {
      var curV = apUdSel.value || "auto";
      apUdSel.innerHTML =
        '<option value="auto">Авто (ровный 500–900 над мойкой)</option>' +
        DRYER_SIZES.map(function(sz) { return '<option value="' + sz + '">' + sz + ' мм (' + fmt(getUpperDryerPrice(sz, exD)) + ')</option>'; }).join("") +
        '<option value="none">Без верхней сушки</option>';
      apUdSel.value = curV;
    }
    var kp = state.prices.kitchen;
    var ex = kp.extras;
    var wp = state.prices.wardrobe;
    var fmtShortK = function(v) {
      var n = Number(v) || 0;
      return (n >= 1000 && n % 1000 === 0) ? ((n / 1000) + "к") : fmt(n).replace(" ₽", "");
    };

    var elBl = document.getElementById("kBacklightLbl");
    if (elBl) elBl.textContent = "Подсветка (" + fmt(ex.backlightPerM) + "/м, −600 мм вытяжка)";
    var elGl = document.getElementById("kGolaLbl");
    if (elGl) elGl.textContent = "Профиль Gola низ (" + fmt(ex.golaPerM) + "/м)";
    var elGlU = document.getElementById("kGolaUpperLbl");
    if (elGlU) elGlU.textContent = "Профиль Gola верх (" + fmt(ex.golaUpperPerM || 5000) + "/м)";
    var gHint = document.getElementById("kGlassRatesHint");
    if (gHint) {
      gHint.textContent = "Стекло: " + fmt(ex.glassPlainM2 || 6000) + " / " + fmt(ex.glassRibM2 || 10000) + " м² + проф. " + fmt(ex.glassProfilePerM || 2500) + "/м · чёрн. петли " + fmt(ex.glassHingeBlack || 500) + "/шт · LED " + fmt(ex.glassLedPerM || 2500) + "/м.";
    }
    var avSel = document.getElementById("kAventosType");
    if (avSel && avSel.options.length >= 2) {
      avSel.options[0].textContent = "Аналог (" + fmt(ex.aventosAnalog) + ")";
      avSel.options[1].textContent = "Оригинал (" + fmt(ex.aventosOrig) + ")";
    }
    var hwSel = document.getElementById("kHardwareBrand");
    if (hwSel && hwSel.options.length >= 2) {
      hwSel.options[0].textContent = "Firmax (" + fmt(ex.drawerFirmax) + ")";
      hwSel.options[1].textContent = "Blum (" + fmt(ex.drawerBlum || 9000) + ")";
    }
    var hintEl = document.getElementById("kPanelRatesHint");
    if (hintEl) {
      hintEl.innerHTML = "Планки/боковины: <strong>Эггер (16 мм) — " + fmt(kp.egger.panelM2).replace(" ₽", "") + "</strong>, <strong>Эвоглосс (18 мм) — " + fmt(kp.evogloss.panelM2).replace(" ₽", "") + "</strong>, <strong>Эвософт (18 мм) — " + fmt(kp.evosoft.panelM2).replace(" ₽", "") + "</strong>, <strong>Плёнка (18 мм) — " + fmt(ex.film_panel_m2).replace(" ₽", "") + "</strong>, <strong>Эмаль (18 мм) — " + fmt(ex.enamel_panel_m2).replace(" ₽", "") + " ₽/м²</strong>.";
    }
    var tMap = {
      kTitleFilmPlain: "Плёнка б/ф (+" + fmtShortK(ex.film_plain_m2) + "/м²)",
      kTitleFilmMilled: "Плёнка фр. (+" + fmtShortK(ex.film_milled_m2) + "/м²)",
      kTitleEnamelPlain: "Эмаль б/ф (+" + fmtShortK(ex.enamel_plain_m2) + "/м²)",
      kTitleEnamelMilled: "Эмаль фр. (+" + fmtShortK(ex.enamel_milled_m2) + "/м²)"
    };
    Object.keys(tMap).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.textContent = tMap[id];
    });

    var wHdfL = document.getElementById("wHdfLbl");
    if (wHdfL) wHdfL.textContent = "Задняя стенка ХДФ (" + fmt(wp.hdfPerM2) + "/м²)";
    var wBody = document.getElementById("wBodyMat");
    if (wBody && wBody.options.length >= 4) {
      wBody.options[0].textContent = "Увадрев однотонный (" + fmt(wp.uvadrev_plain) + "/л.)";
      wBody.options[1].textContent = "Увадрев под дерево (" + fmt(wp.uvadrev_wood) + "/л.)";
      wBody.options[2].textContent = "Эггер однотонный (" + fmt(wp.egger_plain) + "/л.)";
      wBody.options[3].textContent = "Эггер под дерево (" + fmt(wp.egger_wood) + "/л.)";
    }
    var wFac = document.getElementById("wFacadeMat");
    if (wFac) {
      var wFacMap = {
        film_plain: "Плёнка без фрезеровки (" + fmt(wp.film_plain) + "/м²)",
        film_milled: "Плёнка с фрезеровкой (" + fmt(wp.film_milled) + "/м²)",
        enamel_plain: "Эмаль без фрезеровки (" + fmt(wp.enamel_plain) + "/м²)",
        enamel_milled: "Эмаль с фрезеровкой (" + fmt(wp.enamel_milled) + "/м²)",
        glass_plain: "Стекло в мет. профиле (" + fmt(wp.glass_plain) + "/м² + профиль)",
        glass_rib: "Рифлёное стекло в профиле (" + fmt(wp.glass_rib) + "/м² + профиль)",
        mirror_sliding: "Купе: зеркало (" + fmt(wp.mirror_sliding) + "/м²)"
      };
      Array.prototype.forEach.call(wFac.options, function(opt) {
        if (wFacMap[opt.value]) opt.textContent = wFacMap[opt.value];
      });
    }

    var cHdfL = document.getElementById("cHdfLbl");
    if (cHdfL) cHdfL.textContent = "Задняя стенка ХДФ (" + fmt(wp.hdfPerM2) + "/м²)";
    var cBlL = document.getElementById("cBacklightLbl");
    if (cBlL) cBlL.textContent = "Подсветка снизу / в нише (" + fmt(ex.backlightPerM) + "/м)";
    var cDrB = document.getElementById("cDrawerBrand");
    if (cDrB && cDrB.options.length >= 3) {
      cDrB.options[0].textContent = "Шариковые (" + fmt(wp.drawerBall) + ")";
      cDrB.options[1].textContent = "Firmax (" + fmt(wp.drawerFirmax) + ")";
      cDrB.options[2].textContent = "Blum (" + fmt(ex.drawerBlum || 9000) + ")";
    }
    var cBody = document.getElementById("cBodyMat");
    if (cBody && cBody.options.length >= 4) {
      cBody.options[0].textContent = "Увадрев однотонный (" + fmt(wp.uvadrev_plain) + "/л.)";
      cBody.options[1].textContent = "Увадрев под дерево (" + fmt(wp.uvadrev_wood) + "/л.)";
      cBody.options[2].textContent = "Эггер однотонный (" + fmt(wp.egger_plain) + "/л.)";
      cBody.options[3].textContent = "Эггер под дерево (" + fmt(wp.egger_wood) + "/л.)";
    }
    var cFacMap = Object.assign({
      uvadrev_plain: "ЛДСП Увадрев однот. (" + fmt(wp.uvadrev_plain) + "/л.)",
      uvadrev_wood: "ЛДСП Увадрев дерево (" + fmt(wp.uvadrev_wood) + "/л.)",
      egger_plain: "ЛДСП Эггер однот. (" + fmt(wp.egger_plain) + "/л.)",
      egger_wood: "ЛДСП Эггер дерево (" + fmt(wp.egger_wood) + "/л.)"
    }, wFacMap);
    var cFac = document.getElementById("cFacadeMat");
    if (cFac) { Array.prototype.forEach.call(cFac.options, function(opt) { if (cFacMap[opt.value]) opt.textContent = cFacMap[opt.value]; }); }
    var iHdfL = document.getElementById("iHdfLbl"); if (iHdfL) iHdfL.textContent = "Задняя стенка ХДФ (" + fmt(wp.hdfPerM2) + "/м²)";
    var iBody = document.getElementById("iBodyMat");
    if (iBody && iBody.options.length >= 4) {
      iBody.options[0].textContent = "Увадрев однотонный (" + fmt(wp.uvadrev_plain) + "/л.)";
      iBody.options[1].textContent = "Увадрев под дерево (" + fmt(wp.uvadrev_wood) + "/л.)";
      iBody.options[2].textContent = "Эггер однотонный (" + fmt(wp.egger_plain) + "/л.)";
      iBody.options[3].textContent = "Эггер под дерево (" + fmt(wp.egger_wood) + "/л.)";
    }
    var iFac = document.getElementById("iFacadeMat");
    if (iFac) { Array.prototype.forEach.call(iFac.options, function(opt) { if (cFacMap[opt.value]) opt.textContent = cFacMap[opt.value]; }); }
    var iOp = document.getElementById("iOpening"); if (iOp && iOp.options.length >= 1) iOp.options[0].textContent = "Push-to-Open (" + fmt(wp.pushToOpen || 350) + "/шт)";
  }

  function renderExtrasListDom(listId, arr, attrPrefix) {
    var el = document.getElementById(listId);
    if (!el) return;
    if (!arr || !arr.length) { el.innerHTML = ""; return; }
    el.innerHTML = arr.map(function(it, idx) {
      var kind = (it.kind === "work") ? "work" : "cost";
      var badge = kind === "work"
        ? '<span class="extra-badge work">Работа</span>'
        : '<span class="extra-badge cost">Затраты</span>';
      var qty = (it.qty != null && Number(it.qty) > 0) ? Number(it.qty) : 1;
      var unitP = (it.price != null && isFinite(Number(it.price))) ? Number(it.price) : (Number(it.sum) || 0);
      var rowSum = Math.round(qty * unitP);
      var qtyNote = qty !== 1 ? (' <span class="mod-meta">(' + qty + ' × ' + fmt(unitP).replace(" ₽", "") + ')</span>') : '';
      return '<div class="extra-item"><span>' + badge + '<strong>' + esc(it.name) + '</strong>' + qtyNote + '</span><span style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;"><strong>' + fmt(rowSum) + '</strong><button class="btn btn-sm btn-danger" type="button" data-' + attrPrefix + '-del-extra="' + idx + '">×</button></span></div>';
    }).join("");
  }


  function fillSelects() {
    var mOpts = Object.keys(MODULE_TYPES).map(function(k) { return '<option value="' + k + '">' + MODULE_TYPES[k].label + '</option>'; }).join("");
    document.getElementById("kAddTypeA").innerHTML = mOpts;
    document.getElementById("kAddTypeB").innerHTML = mOpts;
    document.getElementById("kAddTypeC").innerHTML = mOpts;
    var uOpts = Object.keys(UPPER_TYPES).map(function(k) { return '<option value="' + k + '">' + UPPER_TYPES[k].label + '</option>'; }).join("");
    document.getElementById("kAddUpperTypeA").innerHTML = uOpts;
    document.getElementById("kAddUpperTypeB").innerHTML = uOpts;
    document.getElementById("kAddUpperTypeC").innerHTML = uOpts;

    var matOpts = KITCHEN_MAT_KEYS.map(function(mk) {
      var inf = KITCHEN_MATERIALS[mk];
      return '<option value="' + mk + '">' + inf.name + ' (' + inf.thickness + ' мм)</option>';
    }).join("");
    ["zmLower", "zmUpper", "zmAntresol", "zmPenal", "zmFridgeSides"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = matOpts;
    });
    var autoMap = { zmFalsh: "По зоне ниже (авто)", zmSideLow: "Как низ (авто)", zmSideUp: "Как верх (авто)", zmSideTall: "Как пенал (авто)" };
    Object.keys(autoMap).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '<option value="auto">' + autoMap[id] + '</option>' + matOpts;
    });
  }


  function parseOptNum(el) {
    if (!el) return null;
    var s = String(el.value == null ? "" : el.value).trim();
    if (s === "") return null;
    var n = Number(s.replace(",", "."));
    return isFinite(n) ? n : null;
  }

  function setValIfIdle(id, val) {
    var el = document.getElementById(id);
    if (el && document.activeElement !== el) el.value = val;
  }


  /* =====================================================================
     СОБЫТИЯ И НАВИГАЦИЯ
     ===================================================================== */
  /* Open UI Interaction Helpers (21ar/open-ui: Snippets 047, Shots 1601, Shots 1686) */
  function ouiMovePill(containerId, pillId) {
    var box = document.getElementById(containerId);
    var pill = document.getElementById(pillId);
    if (!box || !pill) return;
    var active = box.querySelector("button.active");
    if (!active || active.offsetWidth <= 0) return;
    var isVert = false;
    try { isVert = window.getComputedStyle(box).flexDirection === "column"; } catch (e) {}
    if (isVert) {
      pill.style.width = active.offsetWidth + "px";
      pill.style.height = active.offsetHeight + "px";
      pill.style.transform = "translate3d(" + active.offsetLeft + "px, " + active.offsetTop + "px, 0)";
    } else {
      pill.style.height = "";
      pill.style.width = active.offsetWidth + "px";
      pill.style.transform = "translate3d(" + active.offsetLeft + "px, 0, 0)";
    }
    if (!box.classList.contains("oui-ready")) {
      requestAnimationFrame(function() { box.classList.add("oui-ready"); });
    }
  }

  function ouiSyncAllPills() {
    ouiMovePill("modeSwitch", "modePillIndicator");
    ouiMovePill("navTabs", "navPillIndicator");
  }

  function ouiPulseFade(el) {
    if (!el) return;
    el.classList.remove("oui-fade-shift");
    void el.offsetWidth;
    el.classList.add("oui-fade-shift");
  }

  function ouiTriggerAccordion(el) {
    if (!el) return;
    el.classList.remove("oui-accordion-reveal");
    void el.offsetWidth;
    el.classList.add("oui-accordion-reveal");
  }

  function setMode(m) {
    if (!isValidMode(m)) m = "kitchen";
    state.mode = m;
    var activeDef = MODES[m];
    MODE_KEYS.forEach(function(mk) {
      var def = MODES[mk];
      var isAct = (mk === m);
      document.body.classList.toggle("mode-" + mk, isAct);
      var btn = document.getElementById(def.btnId);
      if (btn) {
        btn.classList.toggle("active", isAct);
        btn.setAttribute("aria-selected", isAct ? "true" : "false");
      }
      var vw = document.getElementById(def.viewId);
      if (vw) vw.style.display = isAct ? "block" : "none";
    });
    updateThemeMetaColor(m);
    document.getElementById("brandBadge").textContent = activeDef.badgeText;
    ouiPulseFade(document.getElementById(activeDef.viewId));
    activeDef.render(true);
    ouiSyncAllPills();
  }

  function setTab(t) {
    state.tab = t;
    armedDeleteProjId = null;
    document.querySelectorAll(".tab-btn").forEach(function(b) {
      var act = b.getAttribute("data-tab") === t;
      b.classList.toggle("active", act);
      b.setAttribute("aria-selected", act ? "true" : "false");
    });
    document.querySelectorAll(".panel").forEach(function(p) { p.classList.remove("active"); });
    document.getElementById("panel-" + t).classList.add("active");
    if (t === "leads") { renderLeadsTab(); if (typeof renderClientCard === "function") renderClientCard(); }
    if (t === "projects") renderProjects();
    if (t === "prices") renderPrices();
    if (t === "calc") { refreshCalcLeadSelectors(); renderMode(state.mode, false); }
    updateMobileStickyBar(null, null);
    ouiSyncAllPills();
    if (typeof MebelFieldMaster !== "undefined" && MebelFieldMaster) MebelFieldMaster.syncBottomNav();
  }

  MODE_KEYS.forEach(function(mk) {
    var btn = document.getElementById(MODES[mk].btnId);
    if (btn) btn.addEventListener("click", function() { setMode(mk); setTab("calc"); });
  });
  document.querySelectorAll(".tab-btn").forEach(function(b) { b.addEventListener("click", function() { setTab(b.getAttribute("data-tab")); }); });

  // Клавиатурная навигация (← / →) для segmented-переключателей (AI.md Accessibility)
  function bindTablistArrows(containerId) {
    var box = document.getElementById(containerId);
    if (!box) return;
    box.addEventListener("keydown", function(e) {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      var btns = Array.prototype.slice.call(box.querySelectorAll('button[role="tab"]'));
      var idx = btns.indexOf(document.activeElement);
      if (idx < 0) return;
      e.preventDefault();
      var nextIdx = (idx + (e.key === "ArrowRight" ? 1 : -1) + btns.length) % btns.length;
      btns[nextIdx].focus();
      btns[nextIdx].click();
    });
  }
  bindTablistArrows("modeSwitch");
  bindTablistArrows("navTabs");
  window.addEventListener("resize", ouiSyncAllPills);


  function printWithClass(cls) {
    document.body.classList.remove("print-client", "print-workshop", "print-bundle", "print-branded");
    if (cls) document.body.classList.add(cls);
    var cleanup = function() {
      document.body.classList.remove("print-client", "print-workshop", "print-bundle", "print-branded");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  }

  /* =====================================================================
     v32: ИСТОРИЯ ДЕЙСТВИЙ (UNDO / REDO), ВАРИАНТЫ, PNG-ЭКСПОРТ И ПОДЕЛИТЬСЯ
     ===================================================================== */
  var historyStacks = {
    kitchen: { undo: [], redo: [], lastJson: "", timer: null },
    wardrobe: { undo: [], redo: [], lastJson: "", timer: null },
    cabinet: { undo: [], redo: [], lastJson: "", timer: null },
    installation: { undo: [], redo: [], lastJson: "", timer: null },
    workzone: { undo: [], redo: [], lastJson: "", timer: null },
    hallway: { undo: [], redo: [], lastJson: "", timer: null },
    dressing: { undo: [], redo: [], lastJson: "", timer: null }
  };
  var HISTORY_LIMIT = 25;
  var _isApplyingHistory = false;

  function updateHistoryButtons() {
    MODE_KEYS.forEach(function(mk) {
      var pref = MODES[mk].prefix;
      var uBtn = document.getElementById(pref + "UndoBtn"), rBtn = document.getElementById(pref + "RedoBtn");
      var st = historyStacks[mk];
      if (uBtn && st) uBtn.disabled = st.undo.length === 0;
      if (rBtn && st) rBtn.disabled = st.redo.length === 0;
    });
    var msbU = document.getElementById("msbUndoBtn");
    if (msbU) msbU.disabled = (historyStacks[state.mode] ? historyStacks[state.mode].undo.length : 0) === 0;
  }

  function resetHistoryStack(kind, obj) {
    var st = historyStacks[kind];
    if (!st) return;
    if (st.timer) { clearTimeout(st.timer); st.timer = null; }
    st.undo = [];
    st.redo = [];
    try { st.lastJson = obj ? JSON.stringify(obj) : ""; } catch (e) { st.lastJson = ""; }
    updateHistoryButtons();
  }

  function commitHistorySnapshot(kind, snap) {
    var st = historyStacks[kind];
    if (!st || !snap) return;
    if (!st.lastJson) {
      st.lastJson = snap;
      updateHistoryButtons();
      return;
    }
    if (snap !== st.lastJson) {
      st.undo.push(st.lastJson);
      if (st.undo.length > HISTORY_LIMIT) st.undo.shift();
      st.lastJson = snap;
      st.redo = [];
      updateHistoryButtons();
    }
  }

  function recordHistorySnapshot(kind, obj) {
    if (_isApplyingHistory || !obj) return;
    var st = historyStacks[kind];
    if (!st) return;
    var snap;
    try { snap = JSON.stringify(obj); } catch (e) { return; }
    if (!st.lastJson) {
      st.lastJson = snap;
      updateHistoryButtons();
      return;
    }
    if (snap === st.lastJson) return;
    var ae = document.activeElement;
    var isTypingText = !!(ae && (ae.tagName === "TEXTAREA" || (ae.tagName === "INPUT" && ["text", "search", "url", "tel", "number"].indexOf((ae.type || "text").toLowerCase()) >= 0)));
    if (isTypingText) {
      if (st.timer) clearTimeout(st.timer);
      st.timer = setTimeout(function() {
        st.timer = null;
        var cur = getCurProject(kind);
        try { commitHistorySnapshot(kind, JSON.stringify(cur)); } catch (e) {}
      }, 650);
    } else {
      if (st.timer) { clearTimeout(st.timer); st.timer = null; }
      commitHistorySnapshot(kind, snap);
    }
  }

  function applyHistoryStep(kind, dir) {
    var st = historyStacks[kind];
    if (!st) return;
    var srcStack = dir === "undo" ? st.undo : st.redo;
    var dstStack = dir === "undo" ? st.redo : st.undo;
    if (!srcStack.length) return;
    var targetJson = srcStack.pop();
    if (st.lastJson) {
      dstStack.push(st.lastJson);
      if (dstStack.length > HISTORY_LIMIT) dstStack.shift();
    }
    st.lastJson = targetJson;
    _isApplyingHistory = true;
    try {
      var parsed = JSON.parse(targetJson);
      var hDef = getModeDef(kind, "wardrobe");
      state[hDef.curKey] = hDef.normalize(parsed);
      hDef.render(true);
    } catch (e) {}
    _isApplyingHistory = false;
    updateHistoryButtons();
    toast(dir === "undo" ? "Действие отменено" : "Действие повторено");
  }

  document.getElementById("kUndoBtn").addEventListener("click", function() { applyHistoryStep("kitchen", "undo"); });
  document.getElementById("kRedoBtn").addEventListener("click", function() { applyHistoryStep("kitchen", "redo"); });
  document.getElementById("wUndoBtn").addEventListener("click", function() { applyHistoryStep("wardrobe", "undo"); });
  document.getElementById("wRedoBtn").addEventListener("click", function() { applyHistoryStep("wardrobe", "redo"); });

  document.addEventListener("keydown", function(e) {
    if (state.tab !== "calc") return;
    if (!(e.ctrlKey || e.metaKey) || e.altKey) return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable)) return;
    var key = String(e.key || "").toLowerCase();
    var code = String(e.code || "");
    if ((key === "z" || key === "я" || code === "KeyZ") && !e.shiftKey) {
      e.preventDefault();
      applyHistoryStep(state.mode, "undo");
    } else if (key === "y" || key === "н" || code === "KeyY" || ((key === "z" || key === "я" || code === "KeyZ") && e.shiftKey)) {
      e.preventDefault();
      applyHistoryStep(state.mode, "redo");
    }
  });

  function createProjectVariant(kind) {
    var vDef = getModeDef(kind, "wardrobe");
    var cur = vDef.normalize(state[vDef.curKey]);
    var isSaved = state.projects.some(function(p) { return p.id === cur.id; });
    if (!isSaved) {
      var orig = clone(cur);
      orig.kind = kind;
      if (!orig.id) orig.id = uid();
      orig.updatedAt = Date.now();
      cur.id = orig.id;
      cur.updatedAt = orig.updatedAt;
      state.projects.unshift(orig);
    }
    var baseName = String(cur.name || vDef.label).replace(/\s*\(вар\.\s*\d+\)\s*$/i, "").trim();
    var num = 2;
    while (state.projects.some(function(p) { return p.name === (baseName + " (вар. " + num + ")"); })) {
      num++;
    }
    var copy = clone(cur);
    copy.id = uid();
    copy.kind = kind;
    copy.name = baseName + " (вар. " + num + ")";
    copy.updatedAt = Date.now();
    if (state.deleted && state.deleted[copy.id]) delete state.deleted[copy.id];
    state.projects.unshift(copy);
    state[vDef.curKey] = vDef.normalize(clone(copy));
    resetHistoryStack(vDef.key, state[vDef.curKey]);
    vDef.render(vDef.key !== "workzone");
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    updateDirtyIndicators();
    saveDraftDebounced();
    toast("Создан вариант: «" + copy.name + "»");
  }

  document.getElementById("kVariantBtn").addEventListener("click", function() { createProjectVariant("kitchen"); });
  document.getElementById("wVariantBtn").addEventListener("click", function() { createProjectVariant("wardrobe"); });


  function sanitizeFilename(name) {
    var clean = String(name || "scheme").replace(/[\\/:*?"<>|]+/g, "_").replace(/\s+/g, "_").replace(/_+/g, "_").replace(/^_|_$/g, "");
    return clean.slice(0, 60) || "scheme";
  }

  function renderSvgsToPngBlob(svgEls, titleLine, footerLine, cb) {
    var svgs = (svgEls || []).filter(function(s) { return !!s; });
    if (!svgs.length) { toast("Нет схемы для экспорта"); return; }

    var items = svgs.map(function(svgEl) {
      var vb = svgEl.getAttribute("viewBox");
      var w = Number(svgEl.getAttribute("width")) || 680;
      var h = Number(svgEl.getAttribute("height")) || 440;
      if (vb) {
        var parts = vb.trim().split(/[\s,]+/).map(Number);
        if (parts.length === 4 && parts[2] > 0 && parts[3] > 0) {
          var ratio = parts[3] / parts[2];
          if (!svgEl.getAttribute("height")) h = Math.round(w * ratio);
        }
      }
      var cloned = svgEl.cloneNode(true);
      if (cloned.querySelectorAll) {
        cloned.querySelectorAll(".k3d-sel-overlay").forEach(function(n) { if (n.parentNode) n.parentNode.removeChild(n); });
      }
      cloned.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      cloned.setAttribute("width", String(w));
      cloned.setAttribute("height", String(h));
      var xml = new XMLSerializer().serializeToString(cloned);
      var b64 = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(xml)));
      return { w: w, h: h, src: b64, img: null };
    });

    var loaded = 0;
    var failed = false;
    items.forEach(function(it) {
      var img = new Image();
      img.onload = function() {
        it.img = img;
        loaded++;
        if (loaded === items.length && !failed) drawComposite();
      };
      img.onerror = function() {
        if (!failed) { failed = true; toast("Не удалось сформировать PNG"); }
      };
      img.src = it.src;
    });

    function drawComposite() {
      var maxW = Math.max.apply(null, items.map(function(it) { return it.w; }));
      var scale = Math.max(2, Math.min(3, Math.round(1600 / Math.max(360, maxW))));
      var pad = 22;
      var headH = titleLine ? 34 : 0;
      var footH = footerLine ? 28 : 0;
      var gap = 16;
      var innerW = maxW;
      var innerH = items.reduce(function(s, it) { return s + it.h; }, 0) + gap * (items.length - 1);
      var totalW = innerW + pad * 2;
      var totalH = headH + innerH + footH + pad * 2;

      var canvas = document.createElement("canvas");
      canvas.width = Math.round(totalW * scale);
      canvas.height = Math.round(totalH * scale);
      var ctx = canvas.getContext("2d");
      ctx.scale(scale, scale);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, totalW, totalH);

      var curY = pad;
      if (titleLine) {
        ctx.fillStyle = "#0f172a";
        ctx.font = "700 15px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif";
        ctx.fillText(titleLine, pad, curY + 18, innerW);
        ctx.strokeStyle = "#e2e8f0";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, curY + 26);
        ctx.lineTo(totalW - pad, curY + 26);
        ctx.stroke();
        curY += headH;
      }

      items.forEach(function(it, idx) {
        var drawX = pad + Math.round((innerW - it.w) / 2);
        ctx.drawImage(it.img, drawX, curY, it.w, it.h);
        curY += it.h + (idx < items.length - 1 ? gap : 0);
      });

      if (footerLine) {
        ctx.fillStyle = "#475569";
        ctx.font = "600 12px -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Arial, sans-serif";
        ctx.fillText(footerLine, pad, totalH - pad + 4, innerW);
      }

      if (canvas.toBlob) {
        canvas.toBlob(function(blob) {
          if (blob) cb(blob);
          else toast("Не удалось сохранить PNG");
        }, "image/png");
      } else {
        try {
          var dataUrl = canvas.toDataURL("image/png");
          var bin = atob(dataUrl.split(",")[1]);
          var arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          cb(new Blob([arr], { type: "image/png" }));
        } catch (e) { toast("Экспорт PNG не поддерживается браузером"); }
      }
    }
  }

  function downloadBlob(blob, filename) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
  }

  function getActiveKitchenSvgs() {
    var actBtn = document.querySelector("#kSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-k-scheme") : "elev";
    var list = [];
    if (mode === "3d") {
      list.push(document.querySelector("#kSvg3DBox svg"));
    } else if (mode === "plan") {
      list.push(document.querySelector("#kSvgPlanBox svg"));
    } else if (mode === "all") {
      list.push(document.querySelector("#kSvg3DBox svg"), document.querySelector("#kSvgElevBox svg"), document.querySelector("#kSvgPlanBox svg"));
    } else {
      list.push(document.querySelector("#kSvgElevBox svg"));
    }
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function getActiveWardrobeSvgs() {
    var actBtn = document.querySelector("#wSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-w-scheme") : "both";
    var list = [];
    if (mode === "3d") list.push(document.querySelector("#wSvg3D svg"));
    else if (mode === "facade") list.push(document.querySelector("#wSvgFacade svg"));
    else if (mode === "inner") list.push(document.querySelector("#wSvgInner svg"));
    else list.push(document.querySelector("#wSvgFacade svg"), document.querySelector("#wSvgInner svg"));
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function getActiveCabinetSvgs() {
    var actBtn = document.querySelector("#cSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-c-scheme") : "facade";
    var el = document.querySelector(mode === "3d" ? "#cSvg3D svg" : "#cSvgFacade svg");
    return { mode: mode, svgs: el ? [el] : [] };
  }

  function getActiveInstallationSvgs() {
    var actBtn = document.querySelector("#iSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-i-scheme") : "both";
    var list = [];
    if (mode === "facade") list.push(document.querySelector("#iSvgFacade svg"));
    else if (mode === "section") list.push(document.querySelector("#iSvgSection svg"));
    else list.push(document.querySelector("#iSvgFacade svg"), document.querySelector("#iSvgSection svg"));
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function getActiveWorkzoneSvgs() {
    var actBtn = document.querySelector("#zSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-z-scheme") : "facade";
    var list = [];
    if (mode === "plan") list.push(document.querySelector("#zSvgPlan svg"));
    else if (mode === "section") list.push(document.querySelector("#zSvgSection svg"));
    else if (mode === "side") list.push(document.querySelector("#zSvgSide svg"));
    else if (mode === "inner") list.push(document.querySelector("#zSvgInner svg"));
    else if (mode === "all") {
      list.push(document.querySelector("#zSvgFacade svg"), document.querySelector("#zSvgPlan svg"), document.querySelector("#zSvgSection svg"));
      if (state.curZ && state.curZ.sideCabEnabled) list.push(document.querySelector("#zSvgSide svg"));
      list.push(document.querySelector("#zSvgInner svg"));
    } else list.push(document.querySelector("#zSvgFacade svg"));
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function getActiveHallwaySvgs() {
    var actBtn = document.querySelector("#hSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-h-scheme") : "facade";
    var el = document.querySelector(mode === "3d" ? "#hSvg3D svg" : "#hSvgFacade svg");
    return { mode: mode, svgs: el ? [el] : [] };
  }

  function getActiveDressingSvgs() {
    var actBtn = document.querySelector("#dSchemeTabs .scheme-seg-btn.active");
    var mode = actBtn ? actBtn.getAttribute("data-d-scheme") : "both";
    var list = [];
    if (mode === "3d") list.push(document.querySelector("#dSvg3D svg"));
    else if (mode === "plan") list.push(document.querySelector("#dSvgPlan svg"));
    else if (mode === "elev") list.push(document.querySelector("#dSvgElev svg"));
    else list.push(document.querySelector("#dSvgPlan svg"), document.querySelector("#dSvgElev svg"));
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function exportOrShareScheme(kind, doShare) {
    var mDef = getModeDef(kind, "wardrobe");
    var curObj = mDef.normalize(state[mDef.curKey]);
    var res = mDef.calc(curObj);
    var active = mDef.getSvgs();
    if (!active.svgs.length) { toast("Схема не найдена"); return; }

    var modeNames = { elev: "развертка", "3d": "3D", plan: "план", all: "все_схемы", both: "схема", facade: "фасад", inner: "наполнение", section: "разрез", side: "бок_шкаф" };
    var fname = sanitizeFilename((curObj.name || mDef.key) + "_" + (modeNames[active.mode] || "scheme")) + ".png";
    var titleLine = (curObj.name || mDef.label) + " — " + fmt(res.rounded);
    var footLine = (mDef.key === "kitchen")
      ? ((curObj.splitMaterials ? formatZoneMatSummary(curObj) : (FACADE_NAMES[curObj.facade] || "Эггер")) + " · " + res.mountNote)
      : (res.mountNote || "");
    var shareText = mDef.key === "kitchen" ? buildKitchenWaText(curObj)
      : (mDef.key === "cabinet" ? buildCabinetWaText(curObj)
      : (mDef.key === "installation" ? buildInstallationWaText(curObj)
      : (mDef.key === "workzone" ? buildWorkzoneWaText(curObj)
      : (mDef.key === "hallway" ? buildHallwayWaText(curObj)
      : (mDef.key === "dressing" ? buildDressingWaText(curObj) : buildWardrobeWaText(curObj))))));

    renderSvgsToPngBlob(active.svgs, titleLine, footLine, function(blob) {
      if (doShare) {
        try {
          var file = new File([blob], fname, { type: "image/png" });
          if (navigator.share && navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.share({ title: curObj.name || "Расчёт мебели", text: shareText, files: [file] })
              .then(function() { toast("Отправлено"); })
              .catch(function(err) {
                if (err && err.name === "AbortError") return;
                downloadBlob(blob, fname);
                copyText(shareText, "PNG сохранён и текст скопирован");
              });
            return;
          }
        } catch (e) {}
        downloadBlob(blob, fname);
        copyText(shareText, "PNG сохранён и текст скопирован для WA/TG");
      } else {
        downloadBlob(blob, fname);
        toast("Картинка сохранена: " + fname);
      }
    });
  }

  document.getElementById("kExportPngBtn").addEventListener("click", function() { exportOrShareScheme("kitchen", false); });
  document.getElementById("kShareBtn").addEventListener("click", function() { exportOrShareScheme("kitchen", true); });
  document.getElementById("wExportPngBtn").addEventListener("click", function() { exportOrShareScheme("wardrobe", false); });
  document.getElementById("wShareBtn").addEventListener("click", function() { exportOrShareScheme("wardrobe", true); });


  /* =====================================================================
     PWA: РЕГИСТРАЦИЯ SERVICE WORKER, КНОПКА УСТАНОВКИ И ОФЛАЙН-ИНДИКАТОР
     ===================================================================== */
  var deferredInstallPrompt = null;
  var pwaInstallBtn = document.getElementById("pwaInstallBtn");
  var pwaOfflineBadge = document.getElementById("pwaOfflineBadge");

  function updateOnlineStatus() {
    if (!pwaOfflineBadge) return;
    pwaOfflineBadge.classList.toggle("visible", navigator.onLine === false);
  }
  window.addEventListener("online", function() { updateOnlineStatus(); updateSyncUI(); toast("Подключение восстановлено"); if (isSyncConfigured() && (syncCfg.autoSync || syncCfg.pending)) scheduleCloudSync(800); });
  window.addEventListener("offline", function() { updateOnlineStatus(); updateSyncUI(); toast("Офлайн-режим: все расчёты работают локально"); });
  updateOnlineStatus();

  window.addEventListener("beforeinstallprompt", function(e) {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (pwaInstallBtn) pwaInstallBtn.classList.add("visible");
  });

  if (pwaInstallBtn) {
    pwaInstallBtn.addEventListener("click", function() {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      deferredInstallPrompt.userChoice.then(function(choice) {
        if (choice && choice.outcome === "accepted") {
          toast("Приложение устанавливается...");
        }
        deferredInstallPrompt = null;
        pwaInstallBtn.classList.remove("visible");
      });
    });
  }

  window.addEventListener("appinstalled", function() {
    deferredInstallPrompt = null;
    if (pwaInstallBtn) pwaInstallBtn.classList.remove("visible");
    toast("Приложение установлено на главный экран");
  });

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    var hadSwController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", function() {
      if (hadSwController) {
        toast("Доступно обновление приложения — перезагрузите страницу", 5000);
      }
      hadSwController = true;
    });
    window.addEventListener("load", function() {
      navigator.serviceWorker.register("./sw.js").catch(function() {});
    });
  }

  document.getElementById("msbSaveBtn").addEventListener("click", function() {
    var sBtn = document.getElementById(getModeDef(state.mode, "wardrobe").saveBtnId);
    if (sBtn) sBtn.click();
  });
  document.getElementById("msbShareBtn").addEventListener("click", function() {
    exportOrShareScheme(state.mode, true);
  });
  document.getElementById("msbUndoBtn").addEventListener("click", function() {
    applyHistoryStep(state.mode, "undo");
  });
  window.addEventListener("beforeunload", function(e) {
    if (MODE_KEYS.some(function(mk) { return isProjectDirty(state[MODES[mk].curKey]); })) {
      e.preventDefault();
      e.returnValue = "";
    }
  });


  /* =====================================================================
     v33: РЕЖИМ ТЕЛЕФОН / ПК, УМНАЯ ШАПКА, 3 ЭКРАНА, ШТОРКА МАТЕРИАЛОВ И ЗУМ
     ===================================================================== */
  var LS_UI_MODE_KEY = "mebel_calc_2026_uimode_v1";
  var uiModePref = "auto";
  try {
    var savedUiM = window.localStorage.getItem(LS_UI_MODE_KEY);
    if (savedUiM === "mobile" || savedUiM === "desktop" || savedUiM === "auto") uiModePref = savedUiM;
  } catch (e) {}
  var activeMobView = "input";

  function isMobileUiActive() {
    if (uiModePref === "mobile") return true;
    if (uiModePref === "desktop") return false;
    return window.innerWidth <= 900;
  }

  function applyUiMode(showToast) {
    var isMob = isMobileUiActive();
    document.body.classList.toggle("ui-mobile", isMob);
    document.body.classList.toggle("ui-desktop", !isMob);
    var hdr = document.querySelector("header");
    if (hdr && !isMob) { hdr.classList.remove("mob-hidden"); document.body.classList.remove("mob-hdr-hidden"); }
    var sw = document.getElementById("uiModeSwitch");
    if (sw) {
      sw.querySelectorAll("[data-ui-mode]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-ui-mode") === uiModePref);
      });
    }
    applyMobileView(activeMobView, false);
    updateHistoryButtons();
    requestAnimationFrame(ouiSyncAllPills);
  if (typeof hydrateFromIndexedDB === "function") hydrateFromIndexedDB();
    if (showToast) {
      var lbl = uiModePref === "mobile" ? "Мобильная версия" : (uiModePref === "desktop" ? "Версия для ПК" : "Авто (по экрану)");
      toast("Режим: " + lbl);
    }
  }

  function applyMobileView(viewKey, doScroll) {
    activeMobView = (viewKey === "scheme" || viewKey === "estimate") ? viewKey : "input";
    document.body.classList.remove("mview-input", "mview-scheme", "mview-estimate");
    document.body.classList.add("mview-" + activeMobView);
    var vBar = document.getElementById("mobileViewBar");
    if (vBar) {
      vBar.querySelectorAll("[data-mview]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-mview") === activeMobView);
      });
    }
    var stBtn = document.getElementById("msbSchemeToggleBtn");
    if (stBtn) {
      stBtn.textContent = (activeMobView === "scheme") ? "Ввод" : "Схема";
      stBtn.classList.toggle("btn-primary", activeMobView === "scheme");
    }
    if (doScroll) {
      var hdr = document.querySelector("header");
      if (hdr) hdr.classList.remove("mob-hidden");
      document.body.classList.remove("mob-hdr-hidden");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  var uiModeSw = document.getElementById("uiModeSwitch");
  if (uiModeSw) {
    uiModeSw.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-ui-mode]");
      if (!btn) return;
      uiModePref = btn.getAttribute("data-ui-mode") || "auto";
      try { window.localStorage.setItem(LS_UI_MODE_KEY, uiModePref); } catch (ex) {}
      applyUiMode(true);
    });
  }
  window.addEventListener("resize", function() {
    if (uiModePref === "auto") applyUiMode(false);
    else requestAnimationFrame(ouiSyncAllPills);
  });

  var mobViewBar = document.getElementById("mobileViewBar");
  if (mobViewBar) {
    mobViewBar.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-mview]");
      if (!btn) return;
      applyMobileView(btn.getAttribute("data-mview"), true);
    });
  }
  var msbSchemeToggleBtn = document.getElementById("msbSchemeToggleBtn");
  if (msbSchemeToggleBtn) {
    msbSchemeToggleBtn.addEventListener("click", function() {
      applyMobileView(activeMobView === "scheme" ? "input" : "scheme", true);
    });
  }

  // Умная шапка: прячется при прокрутке вниз на телефоне и появляется при прокрутке вверх
  var _lastScrollY = 0;
  window.addEventListener("scroll", function() {
    if (!document.body.classList.contains("ui-mobile")) return;
    var hdr = document.querySelector("header");
    if (!hdr) return;
    var matOpen = document.getElementById("matSheetOverlay").classList.contains("open");
    var zoomOpen = document.getElementById("svgZoomModal").classList.contains("open");
    var toolsOpen = !!(document.getElementById("hdrToolsBox") && document.getElementById("hdrToolsBox").classList.contains("mob-open"));
    if (matOpen || zoomOpen || toolsOpen) { hdr.classList.remove("mob-hidden"); return; }
    var y = window.scrollY || window.pageYOffset || 0;
    if (y < 60) {
      hdr.classList.remove("mob-hidden");
      document.body.classList.remove("mob-hdr-hidden");
    } else if (y - _lastScrollY > 14 && y > 90) {
      hdr.classList.add("mob-hidden");
      document.body.classList.add("mob-hdr-hidden");
    } else if (_lastScrollY - y > 10) {
      hdr.classList.remove("mob-hidden");
      document.body.classList.remove("mob-hdr-hidden");
    }
    _lastScrollY = y;
  }, { passive: true });

  // Сворачиваемые главные разделы + живые сводки
  function updateKitchenMobileSummaries(k, act) {
    var hi = act.lay.hi;
    var isU = k.layout === "U", isL = k.layout === "L" || isU;
    var s1 = document.getElementById("kStep1Sum");
    if (s1) {
      var dimS = isU ? ("П-обр. " + k.wallA + "×" + k.wallB + "×" + k.wallC) : (isL ? ("Г-обр. " + k.wallA + "×" + k.wallB) : ("Прямая " + k.wallA));
      var parts1 = [dimS + " мм", "h" + hi.effH];
      if (isL) parts1.push("угол " + wallLabelRu(act.lay.lowerOwner) + " " + act.lay.cs);
      if (act.lay.island) parts1.push("+ остров " + act.lay.island.length);
      s1.textContent = parts1.join(" · ");
    }
    var stepBRow = document.getElementById("kStepWallBRow");
    var stepCRow = document.getElementById("kStepWallCRow");
    if (stepBRow) stepBRow.style.display = isL ? "flex" : "none";
    if (stepCRow) stepCRow.style.display = isU ? "flex" : "none";

    var s2 = document.getElementById("kStep2Sum");
    if (s2) {
      var ap = k.appliances || {};
      var p2 = [];
      if (ap.fridge === "freestanding") p2.push("ХЛ " + (ap.fridgeW || 600));
      else if (ap.fridge === "builtin") p2.push("ХЛ встр.");
      if (ap.cooktop) p2.push("Варка " + (ap.cooktopW || 600));
      if (ap.penalOven) p2.push("Пенал ДХ");
      if (Number(ap.dw) > 0) p2.push("ПММ " + ap.dw);
      if (Number(ap.washer) > 0) p2.push("СМ " + (ap.washerW || 650) + (Number(ap.washer) === 2 ? " б/ф" : ""));
      if (ap.penalStorage) p2.push("Пенал 600");
      if (ap.penalGlassSide) p2.push("Витр. бок");
      var gCnt = (k.upperGaps || []).length;
      if (gCnt > 0) p2.push("Окон/проб.: " + gCnt);
      s2.textContent = p2.length ? p2.join(" · ") : "Базовая комплектация без техники";
    }

    var s3 = document.getElementById("kStep3Sum");
    if (s3) {
      var p3 = [k.splitMaterials ? "Комбо по зонам" : (FACADE_NAMES[k.facade] || "Эггер")];
      p3.push((COUNTERTOP_META[k.counterType] || COUNTERTOP_META.skif38).short.split(" ")[0]);
      p3.push(k.hardwareBrand === "blum" ? "Blum" : "Firmax");
      if (Number(k.drawers) > 0) p3.push(k.drawers + " ящ.");
      if (k.gola) p3.push("Gola");
      if (k.backlight) p3.push("Подсветка");
      if (act.glassAcc && act.glassAcc.count > 0) p3.push("Стекло " + act.glassAcc.doors + " ств.");
      s3.textContent = p3.join(" · ");
    }

    // Подсветка активных пресет-чипов потолка и ящиков
    document.querySelectorAll('#kDimSteppers [data-preset-target="kCeiling"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(k.ceiling));
    });
    document.querySelectorAll('[data-preset-target="kDrawers"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(k.drawers));
    });
  }

  function updateWardrobeMobileSummaries(w, res) {
    var g = res.geo;
    var s1 = document.getElementById("wStep1Sum");
    if (s1) {
      var p1 = [w.doorKind === "sliding" ? "Купе" : "Распашной", g.W + "×" + res.effH + "×" + g.D + " мм", getPlinthModeRu(g.plinthMode, g.plinthH)];
      if (g.hasAnt) p1.push("антр. " + res.antH);
      s1.textContent = p1.join(" · ");
    }
    var s2 = document.getElementById("wStep2Sum");
    if (s2) {
      var p2 = g.isModular
        ? ["Модульный: " + g.secPlan.length + " мод."]
        : [w.sections + " секц.", w.doors + " ств.", w.rods + " шт.", w.shelves + " пол."];
      var drTot = (Number(w.drawersBall) || 0) + (Number(w.drawersFirmax) || 0);
      if (drTot > 0 && !g.isModular) p2.push(drTot + " ящ.");
      s2.textContent = p2.join(" · ");
    }
    document.querySelectorAll('#wDimSteppers [data-preset-target="wHeight"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(w.height));
    });
    document.querySelectorAll('#wDimSteppers [data-preset-target="wDepth"]').forEach(function(b) {
      b.classList.toggle("active", Number(b.getAttribute("data-preset-val")) === Number(w.depth));
    });
  }

  document.addEventListener("click", function(e) {
    // Сворачивание карточки по клику на h2 (кроме кликов по кнопкам внутри h2)
    var togH2 = e.target.closest("[data-mob-toggle]");
    if (togH2 && document.body.classList.contains("ui-mobile")) {
      if (e.target.closest("button, input, select, a")) return;
      var cardEl = document.getElementById(togH2.getAttribute("data-mob-toggle"));
      if (cardEl) cardEl.classList.toggle("mob-collapsed");
      return;
    }
    var colAll = e.target.closest("[data-mob-collapse-all]");
    if (colAll) {
      var grpC = colAll.getAttribute("data-mob-collapse-all");
      getModeDef(grpC, "kitchen").stepCards.forEach(function(id) { var el = document.getElementById(id); if (el) el.classList.add("mob-collapsed"); });
      return;
    }
    var expAll = e.target.closest("[data-mob-expand-all]");
    if (expAll) {
      var grpE = expAll.getAttribute("data-mob-expand-all");
      getModeDef(grpE, "kitchen").stepCards.forEach(function(id) { var el = document.getElementById(id); if (el) el.classList.remove("mob-collapsed"); });
      return;
    }

    // Кнопки-степперы (−100, −50, +50, +100)
    var stBtn = e.target.closest("[data-step-target]");
    if (stBtn) {
      var tid = stBtn.getAttribute("data-step-target");
      var delta = Number(stBtn.getAttribute("data-step-delta")) || 0;
      var inp = document.getElementById(tid);
      if (inp) {
        var curV = Number(inp.value) || 0;
        var minV = inp.min !== "" ? Number(inp.min) : -Infinity;
        var maxV = inp.max !== "" ? Number(inp.max) : Infinity;
        var nextV = Math.max(minV, Math.min(maxV, curV + delta));
        inp.value = nextV;
        inp.dispatchEvent(new Event("input", { bubbles: true }));
        inp.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }

    // Чипы типовых значений (Потолок, Ящики, Высота, Глубина)
    var prBtn = e.target.closest("[data-preset-target]");
    if (prBtn) {
      var ptid = prBtn.getAttribute("data-preset-target");
      var pval = prBtn.getAttribute("data-preset-val");
      var pinp = document.getElementById(ptid);
      if (pinp) {
        pinp.value = pval;
        pinp.dispatchEvent(new Event("input", { bubbles: true }));
        pinp.dispatchEvent(new Event("change", { bubbles: true }));
      }
      return;
    }
  });

  // Выезжающая шторка сравнения материалов (тап по цене в нижней панели)
  var matOverlay = document.getElementById("matSheetOverlay");
  function closeMatSheet() {
    if (matOverlay) matOverlay.classList.remove("open");
  }
  function openMatSheet() {
    if (!matOverlay) return;
    var titleEl = document.getElementById("matSheetTitle");
    var listEl = document.getElementById("matSheetList");
    if (state.mode === "kitchen") {
      var k = normalizeKitchen(state.curK);
      titleEl.textContent = "Сравнение фасадов (выбор в 1 тап)";
      var items = [
        { key: "egger",         name: "Эггер (16 мм)",            sub: "ЛДСП, базовый прайс" },
        { key: "evogloss",      name: "Эвоглосс (18 мм)",         sub: "МДФ глянец / матовый" },
        { key: "evosoft",       name: "Эвософт (18 мм)",          sub: "МДФ софт-тач" },
        { key: "film_plain",    name: "Плёнка без фрезеровки",    sub: "МДФ 18 мм + квадратура" },
        { key: "film_milled",   name: "Плёнка с фрезеровкой",     sub: "МДФ 18 мм + фрезеровка" },
        { key: "enamel_plain",  name: "Эмаль без фрезеровки",     sub: "МДФ 18 мм + эмаль" },
        { key: "enamel_milled", name: "Эмаль с фрезеровкой",      sub: "МДФ 18 мм + эмаль фр." },
        { key: "combo",         name: "Комбо (разные по зонам)",  sub: formatZoneMatSummary(k) }
      ];
      var comboRes = calcKitchen(Object.assign(clone(k), { splitMaterials: true }), null);
      listEl.innerHTML = items.map(function(it) {
        var r = (it.key === "combo") ? comboRes : calcKitchen(k, it.key);
        var isSel = (it.key === "combo") ? !!k.splitMaterials : (!k.splitMaterials && k.facade === it.key);
        return '<button class="mat-sheet-item' + (isSel ? ' selected' : '') + '" type="button" data-sheet-facade="' + it.key + '">' +
          '<span><span class="msi-name">' + esc(it.name) + '</span><span class="msi-sub">' + esc(it.sub) + ' · точно ' + fmt(r.exact) + '</span></span>' +
          '<span class="msi-val">' + fmt(r.rounded) + '</span>' +
        '</button>';
      }).join("");
    } else if (state.mode === "installation") {
      var iObj = normalizeInstallation(state.curI), ri = calcInstallation(iObj);
      titleEl.textContent = "Инсталляция · " + fmt(ri.rounded);
      listEl.innerHTML = '<div class="mod-meta" style="margin-bottom:6px;">' + ri.geo.cabW + '×' + ri.geo.totalCabH + '×' + ri.geo.D + ' мм · точно: ' + fmt(ri.exact) + ' · ' + esc(ri.mountNote) + '</div><div style="display:flex;gap:8px;"><button class="btn btn-sm" id="matSheetICopy" type="button" style="flex:1;">Оффер клиенту</button><button class="btn btn-sm btn-primary" id="matSheetIPrint" type="button" style="flex:1;">КП (PDF)</button></div>';
      var ic = document.getElementById("matSheetICopy"), ipBtn = document.getElementById("matSheetIPrint");
      if (ic) ic.addEventListener("click", function() { closeMatSheet(); document.getElementById("iCopyBtn").click(); });
      if (ipBtn) ipBtn.addEventListener("click", function() { closeMatSheet(); document.getElementById("iPrintBtn").click(); });
    } else if (state.mode === "workzone") {
      var zObj = normalizeWorkzone(state.curZ), rz = calcWorkzone(zObj);
      titleEl.textContent = "Рабочая зона · " + fmt(rz.rounded);
      listEl.innerHTML = '<div class="mod-meta" style="margin-bottom:6px;">' + rz.geo.W + '×' + rz.geo.effH + ' мм · стол ' + rz.geo.deskW + ' мм · точно: ' + fmt(rz.exact) + ' · ' + esc(rz.mountNote) + '</div><div style="display:flex;gap:8px;"><button class="btn btn-sm" id="matSheetZCopy" type="button" style="flex:1;">Оффер клиенту</button><button class="btn btn-sm btn-primary" id="matSheetZPrint" type="button" style="flex:1;">КП (PDF)</button></div>';
      var zc = document.getElementById("matSheetZCopy"), zpBtn = document.getElementById("matSheetZPrint");
      if (zc) zc.addEventListener("click", function() { closeMatSheet(); document.getElementById("zCopyBtn").click(); });
      if (zpBtn) zpBtn.addEventListener("click", function() { closeMatSheet(); document.getElementById("zPrintBtn").click(); });
    } else if (state.mode === "cabinet") {
      var cObj = normalizeCabinet(state.curC);
      var rc = calcCabinet(cObj);
      titleEl.textContent = "Тумба · " + fmt(rc.rounded);
      listEl.innerHTML =
        '<div class="mod-meta" style="margin-bottom:6px;">' + rc.geo.W + '×' + rc.geo.H + '×' + rc.geo.D + ' мм · точно: ' + fmt(rc.exact) + ' · ' + esc(rc.mountNote) + '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button class="btn btn-sm" id="matSheetCCopy" type="button" style="flex:1;">Оффер клиенту</button>' +
          '<button class="btn btn-sm btn-primary" id="matSheetCPrint" type="button" style="flex:1;">КП (PDF)</button>' +
        '</div>';
      var cc = document.getElementById("matSheetCCopy"), cpBtn = document.getElementById("matSheetCPrint");
      if (cc) cc.addEventListener("click", function() { closeMatSheet(); document.getElementById("cCopyBtn").click(); });
      if (cpBtn) cpBtn.addEventListener("click", function() { closeMatSheet(); document.getElementById("cPrintBtn").click(); });
    } else {
      var w = normalizeWardrobe(state.curW);
      var rw = calcWardrobe(w);
      titleEl.textContent = "Шкаф · " + fmt(rw.rounded);
      var bodyOpts = document.getElementById("wBodyMat").innerHTML;
      var facOpts = document.getElementById("wFacadeMat").innerHTML;
      listEl.innerHTML =
        '<div class="field" style="margin-bottom:6px;"><label>Корпус (ЛДСП)</label><select id="matSheetWBody">' + bodyOpts + '</select></div>' +
        '<div class="field" style="margin-bottom:8px;"><label>Фасад</label><select id="matSheetWFacade">' + facOpts + '</select></div>' +
        '<div class="mod-meta" style="margin-bottom:6px;">Точно: ' + fmt(rw.exact) + ' · ' + esc(rw.mountNote) + '</div>' +
        '<div style="display:flex;gap:8px;">' +
          '<button class="btn btn-sm" id="matSheetWCopy" type="button" style="flex:1;">Текст в WA/TG</button>' +
          '<button class="btn btn-sm btn-primary" id="matSheetWPrint" type="button" style="flex:1;">КП (PDF)</button>' +
        '</div>';
      var sb = document.getElementById("matSheetWBody"), sf = document.getElementById("matSheetWFacade");
      if (sb) {
        sb.value = w.bodyMat;
        sb.addEventListener("change", function() {
          document.getElementById("wBodyMat").value = this.value;
          document.getElementById("wBodyMat").dispatchEvent(new Event("change", { bubbles: true }));
          openMatSheet();
        });
      }
      if (sf) {
        sf.value = w.facadeMat;
        sf.addEventListener("change", function() {
          document.getElementById("wFacadeMat").value = this.value;
          document.getElementById("wFacadeMat").dispatchEvent(new Event("change", { bubbles: true }));
          openMatSheet();
        });
      }
      var wc = document.getElementById("matSheetWCopy"), wp = document.getElementById("matSheetWPrint");
      if (wc) wc.addEventListener("click", function() { closeMatSheet(); document.getElementById("wCopyBtn").click(); });
      if (wp) wp.addEventListener("click", function() { closeMatSheet(); document.getElementById("wPrintBtn").click(); });
    }
    matOverlay.classList.add("open");
  }

  document.getElementById("msbPriceBtn").addEventListener("click", openMatSheet);
  document.getElementById("matSheetCloseBtn").addEventListener("click", closeMatSheet);
  matOverlay.addEventListener("click", function(e) {
    if (e.target === matOverlay) { closeMatSheet(); return; }
    var btn = e.target.closest("[data-sheet-facade]");
    if (!btn) return;
    var fk = btn.getAttribute("data-sheet-facade");
    var k = normalizeKitchen(state.curK);
    if (fk === "combo") {
      k.splitMaterials = true;
    } else {
      k.splitMaterials = false;
      k.facade = fk;
    }
    renderKitchen();
    closeMatSheet();
    toast("Материал: " + (fk === "combo" ? "Комбо по зонам" : (FACADE_NAMES[fk] || fk)));
  });

  // Полноэкранный просмотр схем с зумом, перетаскиванием и щипком (pinch-to-zoom)
  var szmModal = document.getElementById("svgZoomModal");
  var szmViewport = document.getElementById("szmViewport");
  var szmStage = document.getElementById("szmStage");
  var szmState = { kind: "kitchen", mode: "elev", scale: 1, tx: 0, ty: 0, dragging: false, sx: 0, sy: 0, pinchDist: 0, pinchScale: 1, lastTap: 0 };

  function applyZoomTransform() {
    szmStage.style.transform = "translate(" + szmState.tx.toFixed(1) + "px, " + szmState.ty.toFixed(1) + "px) scale(" + szmState.scale.toFixed(3) + ")";
    var rBtn = document.getElementById("szmZoomResetBtn");
    if (rBtn) rBtn.textContent = Math.round(szmState.scale * 100) + "%";
  }

  function cloneSvgWithUniqueIds(svgEl, suffix) {
    var cl = svgEl.cloneNode(true);
    var idMap = {};
    cl.querySelectorAll("[id]").forEach(function(node) {
      var oldId = node.getAttribute("id");
      if (!oldId) return;
      var newId = oldId + suffix;
      idMap[oldId] = newId;
      node.setAttribute("id", newId);
    });
    var oldKeys = Object.keys(idMap);
    if (oldKeys.length) {
      cl.querySelectorAll("*").forEach(function(el) {
        ["fill", "stroke", "clip-path", "mask", "filter"].forEach(function(attr) {
          var val = el.getAttribute(attr);
          if (val && val.indexOf("url(#") >= 0) {
            var upd = val.replace(/url\(#([^)]+)\)/g, function(m, idRef) {
              return idMap[idRef] ? ("url(#" + idMap[idRef] + ")") : m;
            });
            if (upd !== val) el.setAttribute(attr, upd);
          }
        });
      });
    }
    return cl;
  }

  function populateZoomModalContent(kind) {
    var mDef = getModeDef(kind, "wardrobe");
    var isK = (mDef.key === "kitchen"), isC = (mDef.key === "cabinet"), isI = (mDef.key === "installation"), isZ = (mDef.key === "workzone"), isH = (mDef.key === "hallway"), isD = (mDef.key === "dressing");
    var active = mDef.getSvgs();
    szmState.kind = mDef.key; szmState.mode = active.mode; szmStage.innerHTML = "";
    active.svgs.forEach(function(svgEl, idx) { szmStage.appendChild(cloneSvgWithUniqueIds(svgEl, "_zoom_" + idx)); });
    var modeRu = { elev: "Развёртки", "3d": "3D-аксонометрия", plan: "План сверху", all: "Все схемы", both: "Обе схемы", facade: "Фасад", inner: "Наполнение", section: "Разрез", side: "Боковой шкаф" };
    var curObj = state[mDef.curKey];
    document.getElementById("szmTitle").textContent = ((curObj && curObj.name) || mDef.label) + " · " + (modeRu[active.mode] || "Схема");
    var rotBtn = document.getElementById("szmRotate3DBtn"); if (rotBtn) rotBtn.style.display = (isK && (active.mode === "3d" || active.mode === "all")) ? "inline-flex" : "none";
    var swBox = document.getElementById("szmViewSwitch");
    if (swBox) {
      var opts = isK ? [{ k: "elev", l: "Развёртки" }, { k: "3d", l: "3D" }, { k: "plan", l: "План" }]
        : (isC ? [{ k: "facade", l: "Фасад" }, { k: "3d", l: "3D" }]
        : (isH ? [{ k: "facade", l: "Фасад" }, { k: "3d", l: "3D" }]
        : (isD ? [{ k: "both", l: "Обе" }, { k: "plan", l: "План" }, { k: "elev", l: "Стена" }, { k: "3d", l: "3D" }]
        : (isI ? [{ k: "facade", l: "Фасад" }, { k: "section", l: "Разрез" }, { k: "both", l: "Обе" }]
        : (isZ ? (state.curZ && state.curZ.sideCabEnabled ? [{ k: "facade", l: "Фасад" }, { k: "plan", l: "План" }, { k: "section", l: "Разрез" }, { k: "side", l: "Бок. шкаф" }, { k: "inner", l: "Наполнение" }] : [{ k: "facade", l: "Фасад" }, { k: "plan", l: "План" }, { k: "section", l: "Разрез" }, { k: "inner", l: "Наполнение" }])
        : [{ k: "facade", l: "Фасад" }, { k: "inner", l: "Наполнение" }, { k: "both", l: "Обе" }, { k: "3d", l: "3D" }])))));
      swBox.innerHTML = opts.map(function(o) {
        return '<button class="szm-view-btn' + (active.mode === o.k ? ' active' : '') + '" type="button" data-szm-view="' + o.k + '">' + o.l + '</button>';
      }).join("");
    }
  }

  function openSvgZoomModal(kind) {
    populateZoomModalContent(kind);
    if (!szmStage.children.length) { toast("Нет схемы для просмотра"); return; }
    szmState.scale = 1;
    szmState.tx = 0;
    szmState.ty = 0;
    applyZoomTransform();
    szmModal.classList.add("open");
  }

  function closeSvgZoomModal() {
    szmModal.classList.remove("open");
    szmStage.innerHTML = "";
  }

  document.getElementById("kZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("kitchen"); });
  document.getElementById("wZoomSchemeBtn").addEventListener("click", function() { openSvgZoomModal("wardrobe"); });
  document.getElementById("szmCloseBtn").addEventListener("click", closeSvgZoomModal);
  document.getElementById("szmZoomInBtn").addEventListener("click", function() {
    szmState.scale = Math.min(4, szmState.scale * 1.25);
    applyZoomTransform();
  });
  document.getElementById("szmZoomOutBtn").addEventListener("click", function() {
    szmState.scale = Math.max(0.5, szmState.scale / 1.25);
    applyZoomTransform();
  });
  document.getElementById("szmZoomResetBtn").addEventListener("click", function() {
    szmState.scale = 1; szmState.tx = 0; szmState.ty = 0;
    applyZoomTransform();
  });
  document.getElementById("szmRotate3DBtn").addEventListener("click", function() {
    var k = normalizeKitchen(state.curK);
    k.cam3dFlip = !k.cam3dFlip;
    renderKitchen();
    populateZoomModalContent("kitchen");
  });
  document.getElementById("szmPngBtn").addEventListener("click", function() {
    exportOrShareScheme(szmState.kind, false);
  });

  // Клик по иконке ⛶ прямо на карточке схемы (добавляем лёгкую кнопку в каждый svg-box при двойном клике)
  ["kSvgPlanBox", "kSvgElevBox", "kSvg3DBox"].forEach(function(id) {
    var box = document.getElementById(id);
    if (box) box.addEventListener("dblclick", function(e) {
      if (id === "kSvg3DBox" && e && e.target && e.target.closest && (e.target.closest("[data-k3d-pick]") || e.target.closest("[data-k3d-svg-del]") || e.target.closest("[data-k3d-add-wall]") || e.target.closest("[data-k3d-resize]") || k3DBrushMode)) return;
      openSvgZoomModal("kitchen");
    });
  });
  ["wSvgFacade", "wSvgInner"].forEach(function(id) {
    var box = document.getElementById(id);
    if (box) box.addEventListener("dblclick", function() { openSvgZoomModal("wardrobe"); });
  });

  // Жесты зума и перетаскивания внутри полноэкранного просмотра
  szmViewport.addEventListener("wheel", function(e) {
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.15 : (1 / 1.15);
    szmState.scale = Math.max(0.5, Math.min(4, szmState.scale * factor));
    applyZoomTransform();
  }, { passive: false });

  szmViewport.addEventListener("mousedown", function(e) {
    szmState.dragging = true;
    szmState.sx = e.clientX - szmState.tx;
    szmState.sy = e.clientY - szmState.ty;
  });
  window.addEventListener("mousemove", function(e) {
    if (!szmState.dragging) return;
    szmState.tx = e.clientX - szmState.sx;
    szmState.ty = e.clientY - szmState.sy;
    applyZoomTransform();
  });
  window.addEventListener("mouseup", function() { szmState.dragging = false; });

  szmViewport.addEventListener("touchstart", function(e) {
    if (e.touches.length === 2) {
      szmState.dragging = false;
      szmState.pinchDist = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      szmState.pinchScale = szmState.scale;
    } else if (e.touches.length === 1) {
      var now = Date.now();
      if (now - szmState.lastTap < 280) {
        szmState.scale = szmState.scale > 1.3 ? 1 : 2;
        if (szmState.scale === 1) { szmState.tx = 0; szmState.ty = 0; }
        applyZoomTransform();
        szmState.lastTap = 0;
        return;
      }
      szmState.lastTap = now;
      szmState.dragging = true;
      szmState.sx = e.touches[0].clientX - szmState.tx;
      szmState.sy = e.touches[0].clientY - szmState.ty;
    }
  }, { passive: true });

  szmViewport.addEventListener("touchmove", function(e) {
    if (e.touches.length === 2 && szmState.pinchDist > 10) {
      e.preventDefault();
      var d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY);
      szmState.scale = Math.max(0.5, Math.min(4, szmState.pinchScale * (d / szmState.pinchDist)));
      applyZoomTransform();
    } else if (e.touches.length === 1 && szmState.dragging) {
      e.preventDefault();
      szmState.tx = e.touches[0].clientX - szmState.sx;
      szmState.ty = e.touches[0].clientY - szmState.sy;
      applyZoomTransform();
    }
  }, { passive: false });

  szmViewport.addEventListener("touchend", function(e) {
    if (e.touches.length < 2) szmState.pinchDist = 0;
    if (e.touches.length === 0) szmState.dragging = false;
  });

  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") {
      if (szmModal.classList.contains("open")) closeSvgZoomModal();
      if (matOverlay.classList.contains("open")) closeMatSheet();
    }
  });

  applyUiMode(false);
  /* =====================================================================
     v35: КЛИЕНТСКИЙ РЕЖИМ, ОБЛАЧНЫЙ БАННЕР, СРАВНЕНИЕ КП, ИНДЕКСАЦИЯ И САМОТЕСТ
     ===================================================================== */

  // 1. Плашка «Проект обновлён в облаке»
  function showCloudUpdateBanner(cloudProj) {
    var b = document.getElementById("cloudUpdateBanner");
    var t = document.getElementById("cloudUpdateText");
    if (!b || !cloudProj) return;
    if (t) t.textContent = "Проект «" + (cloudProj.name || "Без названия") + "» обновлён в облаке (" + formatShortTime(cloudProj.updatedAt) + ") — загрузить свежую версию?";
    b.classList.add("visible");
  }
  function hideCloudUpdateBanner() {
    syncRuntime.pendingCloudProject = null;
    var b = document.getElementById("cloudUpdateBanner");
    if (b) b.classList.remove("visible");
  }
  document.getElementById("cloudUpdateLoadBtn").addEventListener("click", function() {
    var cp = syncRuntime.pendingCloudProject;
    if (!cp) { hideCloudUpdateBanner(); return; }
    if (cp.kind === "wardrobe") {
      state.curW = normalizeWardrobe(clone(cp));
      resetHistoryStack("wardrobe", state.curW);
      renderWardrobe(true);
    } else if (cp.kind === "cabinet") {
      state.curC = normalizeCabinet(clone(cp));
      resetHistoryStack("cabinet", state.curC);
      renderCabinet(true);
    } else if (cp.kind === "installation") {
      state.curI = normalizeInstallation(clone(cp));
      resetHistoryStack("installation", state.curI);
      renderInstallation();
    } else if (cp.kind === "workzone") {
      state.curZ = normalizeWorkzone(clone(cp));
      resetHistoryStack("workzone", state.curZ);
      renderWorkzone();
    } else {
      state.curK = normalizeKitchen(clone(cp));
      resetHistoryStack("kitchen", state.curK);
      renderKitchen();
    }
    hideCloudUpdateBanner();
    toast("Загружена свежая версия из облака");
  });
  document.getElementById("cloudUpdateKeepBtn").addEventListener("click", function() {
    hideCloudUpdateBanner();
    toast("Оставлена текущая локальная версия");
  });

  // 1b. Тема оформления (☀️ Светлая 1б с карамельным акцентом / 🌙 Тёмная «Тёплый графит») и плотность
  var LS_THEME_KEY = "mebel_calc_2026_theme_v1";
  var LS_DENSITY_KEY = "mebel_calc_2026_density_v1";
  var uiThemeMode = "light";
  var uiDensityMode = "comfort";
  try {
    var stTh = window.localStorage.getItem(LS_THEME_KEY);
    if (stTh === "dark" || stTh === "light") uiThemeMode = stTh;
    var stDn = window.localStorage.getItem(LS_DENSITY_KEY);
    if (stDn === "compact" || stDn === "comfort") uiDensityMode = stDn;
  } catch (e) {}

  function updateThemeMetaColor(modeKey) {
    var tcMeta = document.getElementById("metaThemeColor");
    if (!tcMeta) return;
    if (document.body.classList.contains("theme-dark")) {
      tcMeta.setAttribute("content", "#161513");
      return;
    }
    var m = modeKey || state.mode || "kitchen";
    tcMeta.setAttribute("content", getModeDef(m, "kitchen").themeColor);
  }

  function applyTheme(theme, showToast) {
    uiThemeMode = (theme === "dark") ? "dark" : "light";
    var isDark = (uiThemeMode === "dark");
    document.body.classList.toggle("theme-dark", isDark);
    var sw = document.getElementById("themeSwitch");
    if (sw) {
      sw.querySelectorAll("[data-theme-val]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-theme-val") === uiThemeMode);
      });
    }
    var mb = document.getElementById("themeMobBtn");
    if (mb) {
      mb.textContent = isDark ? "☀️" : "🌙";
      mb.title = isDark ? "Включить светлую тему" : "Включить тёмную тему";
    }
    updateThemeMetaColor(state.mode);
    try { window.localStorage.setItem(LS_THEME_KEY, uiThemeMode); } catch (e) {}
    if (showToast) toast(isDark ? "Тёмная тема «Тёплый графит»" : "Светлая тема «Спокойный минимализм»");
  }

  function applyDensity(mode, showToast) {
    uiDensityMode = (mode === "compact") ? "compact" : "comfort";
    var isComp = (uiDensityMode === "compact");
    document.body.classList.toggle("ui-compact", isComp);
    var dBtn = document.getElementById("densityBtn");
    if (dBtn) {
      dBtn.classList.toggle("active", isComp);
      dBtn.textContent = isComp ? "Компакт: ВКЛ" : "Компакт";
    }
    try { window.localStorage.setItem(LS_DENSITY_KEY, uiDensityMode); } catch (e) {}
    requestAnimationFrame(ouiSyncAllPills);
  if (typeof hydrateFromIndexedDB === "function") hydrateFromIndexedDB();
    if (showToast) toast(isComp ? "Компактный режим (больше полей на экране)" : "Комфортный режим (больше воздуха)");
  }

  var themeSwEl = document.getElementById("themeSwitch");
  if (themeSwEl) {
    themeSwEl.addEventListener("click", function(e) {
      var b = e.target.closest("[data-theme-val]");
      if (!b) return;
      applyTheme(b.getAttribute("data-theme-val"), true);
    });
  }
  var themeMobEl = document.getElementById("themeMobBtn");
  if (themeMobEl) {
    themeMobEl.addEventListener("click", function() {
      applyTheme(uiThemeMode === "dark" ? "light" : "dark", true);
    });
  }
  var densityBtnEl = document.getElementById("densityBtn");
  if (densityBtnEl) {
    densityBtnEl.addEventListener("click", function() {
      applyDensity(uiDensityMode === "compact" ? "comfort" : "compact", true);
    });
  }
  applyTheme(uiThemeMode, false);
  applyDensity(uiDensityMode, false);

  // 2. Режим «Показ клиенту» (👁 Клиент)
  var LS_CLIENT_VIEW_KEY = "mebel_calc_2026_client_view_v1";
  function setClientViewMode(enabled) {
    var on = !!enabled;
    document.body.classList.toggle("client-view", on);
    var btn = document.getElementById("clientViewBtn");
    if (btn) {
      btn.classList.toggle("active", on);
      btn.textContent = on ? "👁 Клиент: ВКЛ" : "👁 Клиент";
    }
    var mBtn = document.getElementById("clientMobBtn");
    if (mBtn) {
      mBtn.classList.toggle("active", on);
      mBtn.title = on ? "Выйти из режима показа клиенту" : "Режим показа клиенту";
    }
    try { window.localStorage.setItem(LS_CLIENT_VIEW_KEY, on ? "1" : "0"); } catch (e) {}
  }
  document.getElementById("clientViewBtn").addEventListener("click", function() {
    var next = !document.body.classList.contains("client-view");
    setClientViewMode(next);
    toast(next ? "Режим «Показ клиенту» включён" : "Обычный режим редактирования");
  });
  try {
    if (window.localStorage.getItem(LS_CLIENT_VIEW_KEY) === "1") setClientViewMode(true);
  } catch (e) {}


  // v50: Сворачиваемый сайдбар ПК, мобильное меню ⚙, свайпы (Ввод↔Схема↔Смета) и заметки цеха
  var LS_SB_COLLAPSED_KEY = "mebel_calc_2026_sb_collapsed_v1";
  var sidebarCollapsed = false;
  try { sidebarCollapsed = (window.localStorage.getItem(LS_SB_COLLAPSED_KEY) === "1"); } catch (e) {}

  function applySidebarCollapsed(collapsed, showToast) {
    sidebarCollapsed = !!collapsed;
    document.body.classList.toggle("sidebar-collapsed", sidebarCollapsed);
    var sbBtn = document.getElementById("sidebarCollapseBtn");
    if (sbBtn) {
      sbBtn.textContent = sidebarCollapsed ? "▶" : "◀";
      sbBtn.title = sidebarCollapsed ? "Развернуть боковое меню" : "Свернуть боковое меню";
    }
    try { window.localStorage.setItem(LS_SB_COLLAPSED_KEY, sidebarCollapsed ? "1" : "0"); } catch (e) {}
    setTimeout(ouiSyncAllPills, 230);
    if (showToast) toast(sidebarCollapsed ? "Меню свёрнуто (шире 3D и смета)" : "Боковое меню развёрнуто");
  }
  var sbColBtn = document.getElementById("sidebarCollapseBtn");
  if (sbColBtn) sbColBtn.addEventListener("click", function() { applySidebarCollapsed(!sidebarCollapsed, true); });
  applySidebarCollapsed(sidebarCollapsed, false);

  var clientMobBtnEl = document.getElementById("clientMobBtn");
  if (clientMobBtnEl) {
    clientMobBtnEl.addEventListener("click", function() {
      var next = !document.body.classList.contains("client-view");
      setClientViewMode(next);
      toast(next ? "Режим «Показ клиенту» включён" : "Обычный режим редактирования");
    });
  }

  function setMobToolsOpen(open) {
    var box = document.getElementById("hdrToolsBox");
    var btn = document.getElementById("mobToolsBtn");
    if (!box || !btn) return;
    var on = !!open;
    box.classList.toggle("mob-open", on);
    btn.classList.toggle("active", on);
    btn.setAttribute("aria-expanded", on ? "true" : "false");
    if (on) {
      var hdr = document.querySelector("header");
      if (hdr) hdr.classList.remove("mob-hidden");
      document.body.classList.remove("mob-hdr-hidden");
    }
  }
  var mobToolsBtnEl = document.getElementById("mobToolsBtn");
  if (mobToolsBtnEl) {
    mobToolsBtnEl.addEventListener("click", function(e) {
      e.stopPropagation();
      var box = document.getElementById("hdrToolsBox");
      setMobToolsOpen(!(box && box.classList.contains("mob-open")));
    });
  }
  document.addEventListener("click", function(e) {
    var box = document.getElementById("hdrToolsBox");
    if (!box || !box.classList.contains("mob-open")) return;
    if (e.target && e.target.closest && (e.target.closest("#hdrToolsBox") || e.target.closest("#mobToolsBtn"))) return;
    setMobToolsOpen(false);
  });
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape") setMobToolsOpen(false);
  });

  // Свайпы влево/вправо на телефоне для переключения Ввод ↔ Схема ↔ Смета
  var _mobSwipe = null;
  var panelCalcEl = document.getElementById("panel-calc");
  if (panelCalcEl) {
    panelCalcEl.addEventListener("touchstart", function(e) {
      if (!document.body.classList.contains("ui-mobile")) return;
      if (!e.touches || e.touches.length !== 1) { _mobSwipe = null; return; }
      var tgt = e.target;
      if (tgt && tgt.closest && tgt.closest(".svg-box, .mq-row, .k3d-swatches, .k3d-zone-tabs, .k3d-tool-btns, table, input, select, textarea, [data-k3d-pick], [data-k3d-resize]")) {
        _mobSwipe = null; return;
      }
      _mobSwipe = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: Date.now() };
    }, { passive: true });
    panelCalcEl.addEventListener("touchend", function(e) {
      if (!_mobSwipe || !e.changedTouches || !e.changedTouches.length) { _mobSwipe = null; return; }
      var dx = e.changedTouches[0].clientX - _mobSwipe.x;
      var dy = e.changedTouches[0].clientY - _mobSwipe.y;
      var dt = Date.now() - _mobSwipe.t;
      _mobSwipe = null;
      if (dt > 550 || Math.abs(dx) < 68 || Math.abs(dx) < Math.abs(dy) * 1.65) return;
      var order = ["input", "scheme", "estimate"];
      var curI = order.indexOf(activeMobView);
      if (curI < 0) curI = 0;
      var nextI = dx < 0 ? Math.min(order.length - 1, curI + 1) : Math.max(0, curI - 1);
      if (nextI !== curI) applyMobileView(order[nextI], true);
    }, { passive: true });
  }

  // Заметки для цеха и монтажа (единая логика для всех 5 режимов)
  function getCurObjByPrefix(pref) {
    var def = getModeByPrefix(pref);
    return def ? state[def.curKey] : null;
  }

  function syncWorkshopNotesUI(pref, obj) {
    var txt = (obj && typeof obj.workshopNotes === "string") ? obj.workshopNotes : "";
    var ta = document.getElementById(pref + "WorkshopNotes");
    if (ta && document.activeElement !== ta && ta.value !== txt) ta.value = txt;
    var trimmed = txt.trim();
    var badge = document.getElementById(pref + "WorkshopNotesBadge");
    if (badge) {
      badge.textContent = trimmed ? "Есть" : "Нет";
      badge.className = "acc-badge" + (trimmed ? " on" : "");
    }
    var prBox = document.getElementById(pref + "WorkshopNotesPrint");
    if (prBox) {
      if (trimmed) {
        prBox.innerHTML = '<strong>Заметки для цеха и монтажа:</strong> ' + esc(trimmed).replace(/\n/g, "<br>");
        prBox.classList.add("has-notes");
      } else {
        prBox.innerHTML = "";
        prBox.classList.remove("has-notes");
      }
    }
    if (typeof MebelPhotos !== "undefined" && MebelPhotos) MebelPhotos.syncCalcPhotos(pref, obj);
  }

  ["k", "w", "c", "i", "z", "h", "d"].forEach(function(pref) {
    var ta = document.getElementById(pref + "WorkshopNotes");
    if (!ta) return;
    ta.addEventListener("input", function() {
      var obj = getCurObjByPrefix(pref);
      if (!obj) return;
      obj.workshopNotes = ta.value;
      syncWorkshopNotesUI(pref, obj);
      updateDirtyIndicators();
      saveDraftDebounced();
    });
  });

  document.addEventListener("click", function(e) {
    var chip = e.target && e.target.closest ? e.target.closest("[data-wn-chip]") : null;
    if (!chip) return;
    var pref = chip.getAttribute("data-wn-target");
    var addTxt = chip.getAttribute("data-wn-chip") || "";
    var obj = getCurObjByPrefix(pref);
    var ta = document.getElementById(pref + "WorkshopNotes");
    if (!obj || !ta || !addTxt) return;
    var cur = String(ta.value || "").trim();
    ta.value = cur ? (cur + (cur.slice(-1) === "." ? " " : "; ") + addTxt) : addTxt;
    obj.workshopNotes = ta.value;
    syncWorkshopNotesUI(pref, obj);
    updateDirtyIndicators();
    saveDraftDebounced();
    ta.focus();
  });

  // 3. Переключение вида внутри полноэкранного зума
  var szmViewSw = document.getElementById("szmViewSwitch");
  if (szmViewSw) {
    szmViewSw.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-szm-view]");
      if (!btn) return;
      var v = btn.getAttribute("data-szm-view");
      var zDef = getModeDef(szmState.kind, "wardrobe");
      var tabBtn = document.querySelector('#' + zDef.prefix + 'SchemeTabs [data-' + zDef.prefix + '-scheme="' + v + '"]');
      if (tabBtn) tabBtn.click();
      szmState.scale = 1; szmState.tx = 0; szmState.ty = 0;
      applyZoomTransform();
      populateZoomModalContent(szmState.kind);
    });
  }


  initCabinetEvents();
  initInstallationEvents();
  initWorkzoneEvents();
  initHallwayEvents();
  initDressingEvents();
  initBundleKpEvents();
  if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.init();
  var kPrintBtnEl = document.getElementById("kPrintBtn");
  if (kPrintBtnEl) {
    kPrintBtnEl.addEventListener("click", function() {
      if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("kitchen");
      else printWithClass("print-client");
    });
  }
  initClientCardEvents();
  if (typeof MebelFieldMaster !== "undefined" && MebelFieldMaster) MebelFieldMaster.init();
  fillSelects();
  refreshDeliveryAndWorkSelects();
  fillLeadForm(defaultLead());
  updateLeadsTabBadge();
  refreshCalcLeadSelectors();
  fillSyncForm();
  refreshDynamicPriceLabels();

  // 7. Обработка URLSearchParams (ярлыки PWA shortcuts: ?mode=kitchen|wardrobe&tab=calc|leads|projects|prices)
  var initMode = state.mode || "kitchen";
  var initTab = "calc";
  try {
    var sp = new URLSearchParams(window.location.search || "");
    var qMode = sp.get("mode");
    var qTab = sp.get("tab");
    if (isValidMode(qMode)) initMode = qMode;
    if (["calc", "leads", "projects", "prices"].indexOf(qTab) >= 0) initTab = qTab;
  } catch (e) {}
  setMode(initMode);
  if (initTab !== "calc") setTab(initTab);
  MODE_KEYS.forEach(function(mk) { resetHistoryStack(mk, state[MODES[mk].curKey]); });
  requestAnimationFrame(ouiSyncAllPills);
  if (typeof hydrateFromIndexedDB === "function") hydrateFromIndexedDB();
  document.addEventListener("visibilitychange", function() {
    if (document.visibilityState === "visible" && isSyncConfigured() && syncCfg.autoSync && navigator.onLine !== false && (Date.now() - (syncCfg.lastSyncAt || 0) > 60000)) {
      scheduleCloudSync(500);
    }
  });
  if (isSyncConfigured() && syncCfg.autoSync && navigator.onLine !== false) {
    scheduleCloudSync(400);
  }

/* Экспорт публичного API в единое пространство имён window.MebelApp */
window.MebelApp = Object.assign(window.MebelApp || {}, {
  version: "57.0-modular",
  MebelIDB: MebelIDB,
  MebelPhotos: MebelPhotos,
  MebelBrandedKP: MebelBrandedKP,
  MebelFieldMaster: MebelFieldMaster,
  k3DCamState: k3DCamState,
  applyK3DDesignPreset: applyK3DDesignPreset,
  insert3DModuleCustom: insert3DModuleCustom,
  iso3DViewState: iso3DViewState,
  renderWardrobe3DSvg: renderWardrobe3DSvg,
  renderCabinet3DSvg: renderCabinet3DSvg,
  defaultHallway: defaultHallway,
  normalizeHallway: normalizeHallway,
  calcHallway: calcHallway,
  renderHallway: renderHallway,
  defaultDressing: defaultDressing,
  normalizeDressing: normalizeDressing,
  calcDressing: calcDressing,
  renderDressing: renderDressing,
  hydrateFromIndexedDB: hydrateFromIndexedDB,
  nextMonotonicTs: nextMonotonicTs,
  stampProjectSave: stampProjectSave,
  pickNewerProject: pickNewerProject,
  checkSyncPayloadLimits: checkSyncPayloadLimits,
  MODES: MODES,
  MODE_KEYS: MODE_KEYS,
  getModeDef: getModeDef,
  openProjectInCalc: openProjectInCalc,
  packSheets2D: packSheets2D,
  renderCuttingSection: renderCuttingSection,
  formatCutPartsText: formatCutPartsText,
  openBundleKpModal: openBundleKpModal,
  openKpCompareModal: openKpCompareModal,
  renderClientCard: renderClientCard,
  calcBundleKp: calcBundleKp,
  buildBundleKpWaText: buildBundleKpWaText,
  getCompanyProfile: getCompanyProfile,
  saveCompanyProfile: saveCompanyProfile,
  defaultCabinet: defaultCabinet,
  normalizeCabinet: normalizeCabinet,
  calcCabinet: calcCabinet,
  renderCabinet: renderCabinet,
  defaultInstallation: defaultInstallation,
  normalizeInstallation: normalizeInstallation,
  calcInstallation: calcInstallation,
  renderInstallation: renderInstallation,
  defaultWorkzone: defaultWorkzone,
  normalizeWorkzone: normalizeWorkzone,
  calcWorkzone: calcWorkzone,
  renderWorkzone: renderWorkzone,
  state: state,
  syncCfg: syncCfg,
  syncRuntime: syncRuntime,
  fmt: fmt,
  round1000: round1000,
  uid: uid,
  clone: clone,
  toast: toast,
  esc: esc,
  copyText: copyText,
  defaultPrices: defaultPrices,
  normalizeKitchen: normalizeKitchen,
  normalizeWardrobe: normalizeWardrobe,
  autoBuildKitchen: autoBuildKitchen,
  computeLayout: computeLayout,
  calcKitchen: calcKitchen,
  calcWardrobe: calcWardrobe,
  renderKitchen: renderKitchen,
  renderWardrobe: renderWardrobe,
  renderProjects: renderProjects,
  renderPrices: renderPrices,
  renderLeadsTab: renderLeadsTab,
  runCloudSync: runCloudSync,
  setMode: setMode,
  setTab: setTab,
  runCoreFormulaTests: runCoreFormulaTests,
  runUiDomTests: runUiDomTests,
  runFormulaSelfTest: runFormulaSelfTest
});
