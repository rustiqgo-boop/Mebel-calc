/* =====================================================================
   MebelApp — js/ui.js (v36 modular)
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

  function renderKitchenPrintHeader(k, act) {
    var el = document.getElementById("kPrintHeader");
    if (!el) return;
    var hi = act.lay.hi;
    var today = new Date().toLocaleDateString("ru-RU");
    var dims = k.layout === "U"
      ? ("П-образная: " + k.wallA + " × " + k.wallB + " × " + k.wallC + " мм, высота " + hi.effH + " мм")
      : (k.layout === "L"
        ? ("Г-образная: " + k.wallA + " × " + k.wallB + " мм, высота " + hi.effH + " мм")
        : ("Прямая: " + k.wallA + " мм, высота " + hi.effH + " мм"));
    if (act.lay.island) {
      dims += " + Остров " + act.lay.island.length + "×" + act.lay.island.topDepth + " мм (свес " + act.lay.island.legroom + " мм)";
    }
    var matTxt = k.splitMaterials ? ("Комбо: " + formatZoneMatSummary(k)) : (FACADE_NAMES[k.facade] || "Эггер");
    var cMeta = COUNTERTOP_META[k.counterType] || COUNTERTOP_META.skif38;
    var hwTxt = (k.hardwareBrand === "blum" ? "Blum" : "Firmax") + " с доводчиками";
    el.innerHTML =
      '<div class="kp-header">' +
        '<div class="kp-header-top">' +
          '<div><h1 class="kp-title">' + esc(k.name || "Коммерческое предложение — Кухня") + '</h1><div class="mod-meta">Коммерческое предложение на изготовление кухни</div></div>' +
          '<div class="kp-date">Дата: ' + today + '<br>Срок действия: 14 дней</div>' +
        '</div>' +
        '<div class="kp-specs">' +
          '<div><strong>Габариты:</strong> ' + esc(dims) + '</div>' +
          '<div><strong>Фасады:</strong> ' + esc(matTxt) + '</div>' +
          '<div><strong>Столешница:</strong> ' + esc(cMeta.short) + '</div>' +
          '<div><strong>Фурнитура:</strong> ' + esc(hwTxt) + '</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(act.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(act.mountNote + (act.deliveryNote ? (' · ' + act.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
  }

  function renderWardrobePrintHeader(w, res) {
    var el = document.getElementById("wPrintHeader");
    if (!el) return;
    var g = res.geo;
    var today = new Date().toLocaleDateString("ru-RU");
    var facOpt = document.getElementById("wFacadeMat");
    var facTxt = (facOpt && facOpt.selectedOptions && facOpt.selectedOptions[0]) ? facOpt.selectedOptions[0].textContent : w.facadeMat;
    var bodyOpt = document.getElementById("wBodyMat");
    var bodyTxt = (bodyOpt && bodyOpt.selectedOptions && bodyOpt.selectedOptions[0]) ? bodyOpt.selectedOptions[0].textContent : w.bodyMat;
    el.innerHTML =
      '<div class="kp-header">' +
        '<div class="kp-header-top">' +
          '<div><h1 class="kp-title">' + esc(w.name || "Коммерческое предложение — Шкаф") + '</h1><div class="mod-meta">Коммерческое предложение на изготовление шкафа</div></div>' +
          '<div class="kp-date">Дата: ' + today + '<br>Срок действия: 14 дней</div>' +
        '</div>' +
        '<div class="kp-specs">' +
          '<div><strong>Габариты:</strong> ' + g.W + ' × ' + res.effH + ' × ' + g.D + ' мм (' + (w.doorKind === "sliding" ? "купе" : "распашной") + ')</div>' +
          '<div><strong>Корпус:</strong> ' + esc(bodyTxt) + '</div>' +
          '<div><strong>Фасад:</strong> ' + esc(facTxt) + '</div>' +
          '<div><strong>Наполнение:</strong> ' + (g.isModular ? (g.sec + ' отд. модулей') : (g.sec + ' секц.')) + ', ' + g.doors + ' дв., ' + g.rods + ' шт., ' + g.shelfLevels + ' пол. · ' + esc(getPlinthModeRu(g.plinthMode, g.plinthH)) + '</div>' +
        '</div>' +
        '<div class="kp-total-box">' +
          '<span class="kp-sum">Итого: ' + fmt(res.rounded) + '</span>' +
          '<span class="kp-mount">' + esc(res.mountNote + (res.deliveryNote ? (' · ' + res.deliveryNote + ' (без грузчиков)') : '')) + '</span>' +
        '</div>' +
      '</div>';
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

  function renderManualWall(wallKey, wObj, mods, uppers) {
    var frSideT = getFridgeSideThickness(state.curK);
    document.getElementById("kLabel" + wallKey).textContent = wObj.len;
    var used = (mods || []).reduce(function(s, m) { return s + getModWallWidth(m, frSideT); }, 0) + wObj.reserve + (wObj.reserve2 || 0);
    var diff = wObj.len - used;
    document.getElementById("kStat" + wallKey + "Low").textContent = used + " / " + wObj.len + " мм (" + (diff === 0 ? "ровно" : (diff > 0 ? "остаток " + diff + " мм" : "перебор " + Math.abs(diff) + " мм")) + ")";
    var bar = document.getElementById("kBar" + wallKey + "Low");
    bar.style.width = Math.min(100, Math.round(used / Math.max(1, wObj.len) * 100)) + "%";
    bar.className = "bar-fill" + (diff < 0 ? " err" : (diff > 0 ? " warn" : ""));

    var html = "";
    if (wObj.reserve > 0) {
      var cNum1 = (wallKey === "C") ? "2" : "1";
      var cDoor1 = wObj.reserve - D_LOW;
      var cCtrl1 = wObj.isLowerOwner
        ? ('<div class="mod-controls"><span class="mod-meta">Ш:</span><input type="number" inputmode="numeric" class="mod-w-input" list="kCornerSizeList" min="750" max="1600" step="10" data-edit-corner="' + cNum1 + '" value="' + wObj.reserve + '" title="Ширина нижнего углового модуля (мм)"></div>')
        : ('<button class="btn btn-sm" data-move-corner="' + wallKey + '" type="button">Перенести угол сюда</button>');
      html += '<div class="mod-item reserve"><div><strong>' + (wObj.isLowerOwner ? "Угл-" + wObj.reserve + " (дв. " + cDoor1 + " мм)" : "Стык угла " + wObj.reserve + " мм") + '</strong><div class="mod-meta">' + (wObj.isLowerOwner ? "Нижний угловой модуль · глухая часть 600 мм" : "Занято глухой стороной смежного угла") + '</div></div>' + cCtrl1 + '</div>';
    }
    (mods || []).forEach(function(m, idx) {
      var lbl = MODULE_TYPES[m.type] ? MODULE_TYPES[m.type].label : m.type;
      var fh = "";
      if (m.type === "fridge") {
        var fsVal = m.fridgeSides || "none";
        fh = '<span class="mod-meta">В:</span><input type="number" class="mod-w-input" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" data-edit-field="height" value="' + (m.height || 2000) + '">' +
          '<select class="mod-d-input" data-edit-mod-opt="fridgeSides" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Боковины холодильника">' +
          '<option value="none"' + (fsVal === "none" ? ' selected' : '') + '>Без бок.</option>' +
          '<option value="left"' + (fsVal === "left" ? ' selected' : '') + '>Бок. Л</option>' +
          '<option value="right"' + (fsVal === "right" ? ' selected' : '') + '>Бок. П</option>' +
          '<option value="both"' + (fsVal === "both" ? ' selected' : '') + '>Бок. Л+П</option></select>' +
          '<select class="mod-d-input" style="width:94px !important;" data-edit-mod-bool="hasUpper" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Шкаф над холодильником">' +
          '<option value="1"' + (m.hasUpper !== false ? ' selected' : '') + '>Шкаф над ХЛ</option>' +
          '<option value="0"' + (m.hasUpper === false ? ' selected' : '') + '>Без шкафа</option></select>';
      } else if (m.type === "oven") {
        var odVal = m.ovenDrawer || "bottom";
        fh = '<select class="mod-d-input" style="width:112px !important;" data-edit-mod-opt="ovenDrawer" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Расположение ящика у духовки">' +
          '<option value="bottom"' + (odVal === "bottom" ? ' selected' : '') + '>Ящ. под ДХ</option>' +
          '<option value="top"' + (odVal === "top" ? ' selected' : '') + '>Ящ. над ДХ</option>' +
          '<option value="none"' + (odVal === "none" ? ' selected' : '') + '>Без ящ.</option></select>';
      } else if (m.type === "penal") {
        var plVal = m.penalLower || "1drawer";
        var ptGl = m.topGlass || "auto";
        var pMwOn = isPenalOvenHasMw(m, state.curK);
        fh = '<select class="mod-d-input" style="width:88px !important;" data-edit-mod-opt="penalLower" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Наполнение под духовкой в пенале">' +
          '<option value="1drawer"' + (plVal === "1drawer" ? ' selected' : '') + '>1 ящик</option>' +
          '<option value="2drawers"' + (plVal === "2drawers" ? ' selected' : '') + '>2 ящика</option>' +
          '<option value="door"' + (plVal === "door" ? ' selected' : '') + '>Дверь</option></select>' +
          '<select class="mod-d-input" style="width:80px !important;" data-edit-mod-bool="hasMw" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Встроенная СВЧ над духовкой">' +
          '<option value="1"' + (pMwOn ? ' selected' : '') + '>С СВЧ</option>' +
          '<option value="0"' + (!pMwOn ? ' selected' : '') + '>Без СВЧ</option></select>' +
          '<select class="mod-d-input" style="width:96px !important;" data-edit-mod-opt="topGlass" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Фасад над духовкой/СВЧ в пенале">' +
          '<option value="auto"' + (ptGl === "auto" ? ' selected' : '') + '>Верх: общ.</option>' +
          '<option value="glass"' + (ptGl === "glass" ? ' selected' : '') + '>Верх: стекло</option>' +
          '<option value="solid"' + (ptGl === "solid" ? ' selected' : '') + '>Верх: глухой</option></select>' +
          ((ptGl === "glass" || (ptGl === "auto" && state.curK.glassPenalOvenTop)) ? (
            '<select class="mod-d-input" style="width:92px !important;" data-edit-mod-opt="topGlassLed" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Подсветка верха пенала ДХ+СВ">' +
            '<option value="auto"' + ((!m.topGlassLed || m.topGlassLed === "auto") ? ' selected' : '') + '>LED: общ.</option>' +
            '<option value="none"' + (m.topGlassLed === "none" ? ' selected' : '') + '>Без LED</option>' +
            '<option value="vertical"' + (m.topGlassLed === "vertical" ? ' selected' : '') + '>Верт. LED</option>' +
            '<option value="shelves"' + (m.topGlassLed === "shelves" ? ' selected' : '') + '>LED полки</option></select>'
          ) : '') +
          '<select class="mod-d-input" style="width:76px !important;" data-edit-mod-doors="topDoors" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Створки верхнего фасада над СВЧ">' + buildDoorsSelectOpts(m.topDoors, m.width) + '</select>';
      } else if (m.type === "penalG") {
        var pgGl = m.penalGlass || "solid";
        var pgLd = m.glassLed || "none";
        fh = '<select class="mod-d-input" style="width:92px !important;" data-edit-mod-opt="penalGlass" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Фасад пенала 600">' +
          '<option value="solid"' + (pgGl === "solid" ? ' selected' : '') + '>Глухой</option>' +
          '<option value="glass"' + (pgGl === "glass" ? ' selected' : '') + '>Стекло</option></select>' +
          (pgGl === "glass" ? ('<select class="mod-d-input" style="width:92px !important;" data-edit-mod-opt="glassLed" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Подсветка витрины">' +
          '<option value="none"' + (pgLd === "none" ? ' selected' : '') + '>Без LED</option>' +
          '<option value="vertical"' + (pgLd === "vertical" ? ' selected' : '') + '>Верт. LED</option>' +
          '<option value="shelves"' + (pgLd === "shelves" ? ' selected' : '') + '>LED полки</option></select>') : '') +
          '<select class="mod-d-input" style="width:76px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Количество створок в ряду пенала">' + buildDoorsSelectOpts(m.doors, m.width) + '</select>';
      } else if (m.type === "penalGlassSide") {
        var sgOrE = m.orient || "side";
        var sgLdE = m.glassLed || "vertical";
        var sgFrontWInput = (sgOrE === "front")
          ? ('<span class="mod-meta">Ш:</span><input type="number" class="mod-w-input" min="250" max="600" step="10" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" data-edit-field="width" value="' + getSideGlassWidth(m, state.curK) + '">')
          : '';
        fh = sgFrontWInput + '<span class="mod-meta">Гл:</span><input type="number" class="mod-w-input" min="200" max="400" step="10" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" data-edit-field="depth" value="' + (m.depth || 300) + '">' +
          '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-opt="orient" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Ориентация бокового пенала">' +
          '<option value="side"' + (sgOrE === "side" ? ' selected' : '') + '>Вбок 600</option>' +
          '<option value="front"' + (sgOrE === "front" ? ' selected' : '') + '>Вперёд</option></select>' +
          '<select class="mod-d-input" style="width:88px !important;" data-edit-mod-opt="glassLed" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Подсветка бокового пенала">' +
          '<option value="vertical"' + (sgLdE === "vertical" ? ' selected' : '') + '>Верт. LED</option>' +
          '<option value="shelves"' + (sgLdE === "shelves" ? ' selected' : '') + '>LED полки</option>' +
          '<option value="none"' + (sgLdE === "none" ? ' selected' : '') + '>Без LED</option></select>' +
          '<select class="mod-d-input" style="width:76px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Количество створок витрины в ряду">' + buildDoorsSelectOpts(m.doors, sgOrE === "side" ? D_LOW : m.width) + '</select>';
      } else if (m.type === "xl") {
        var xlVal = m.xlOpening || "handles";
        fh = '<select class="mod-d-input" style="width:104px !important;" data-edit-mod-opt="xlOpening" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Способ открывания встроенного холодильника">' +
          '<option value="handles"' + (xlVal === "handles" ? ' selected' : '') + '>Ручки</option>' +
          '<option value="gola_vert"' + (xlVal === "gola_vert" ? ' selected' : '') + '>Верт. Gola</option></select>';
      } else if (m.type === "washer") {
        var wmNoF = !!m.noFacade;
        var wmDoorsCur = (Number(m.doors) > 0) ? m.doors : 2;
        fh = '<select class="mod-d-input" style="width:108px !important;" data-edit-mod-bool="noFacade" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="С фасадами (полбазы H/2) или без фасадов (корпус не считается)">' +
          '<option value="0"' + (!wmNoF ? ' selected' : '') + '>С фасадами</option>' +
          '<option value="1"' + (wmNoF ? ' selected' : '') + '>Без фас. (0 ₽)</option></select>' +
          (!wmNoF ? ('<select class="mod-d-input" style="width:80px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Количество створок модуля под стиральную машину">' + buildDoorsSelectOpts(wmDoorsCur, m.width) + '</select>') : '');
      }
      var drSel = "";
      if (canHaveDrawers(m.type)) {
        var dc = Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0)));
        drSel = '<select class="mod-d-input" data-edit-drawers-wall="' + wallKey + '" data-edit-drawers-idx="' + idx + '" title="Количество выдвижных ящиков">' +
          [0, 1, 2, 3, 4].map(function(v) {
            return '<option value="' + v + '"' + (dc === v ? ' selected' : '') + '>' + (v === 0 ? 'Без ящ.' : v + ' ящ.') + '</option>';
          }).join("") + '</select>';
        if (dc === 0) {
          drSel += '<select class="mod-d-input" style="width:76px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" title="Количество створок модуля">' + buildDoorsSelectOpts(m.doors, m.width) + '</select>';
        }
      }
      var toBotBtn = (m.type === "dobor" && Number(m.width) >= 140 && Number(m.width) <= 320)
        ? '<button class="btn btn-sm" data-dobor-bottle-wall="' + wallKey + '" data-dobor-bottle-idx="' + idx + '" type="button" title="Заменить добор на бутылочницу (база H-150/200 + механизм)">→ Бут.</button>'
        : '';
      var fOccExtra = (m.type === "fridge" && countFridgeSides(m.fridgeSides || "none") > 0)
        ? (' <span class="pill">ниша ' + getModWallWidth(m, frSideT) + ' мм</span>') : '';
      var xferBtns = "";
      if (isLayoutLOrU(state.curK)) {
        var otherWalls = (isLayoutU(state.curK) ? ["A", "B", "C"] : ["A", "B"]).filter(function(wk) { return wk !== wallKey; });
        xferBtns = otherWalls.map(function(tw) {
          return '<button class="btn btn-sm" data-xfer-from="' + wallKey + '" data-xfer-idx="' + idx + '" data-xfer-to="' + tw + '" type="button" title="Перенести на стену ' + wallLabelRu(tw) + ' (с авто-освобождением места)">→' + wallLabelRu(tw) + '</button>';
        }).join("");
      }
      html += '<div class="mod-item"><div><strong>' + lbl + '</strong>' + (m.note ? ' <span class="pill blue">' + m.note + '</span>' : '') + fOccExtra + '</div><div class="mod-controls">' + toBotBtn + '<input type="number" class="mod-w-input" data-edit-wall="' + wallKey + '" data-edit-idx="' + idx + '" data-edit-field="width" value="' + m.width + '">' + fh + drSel + xferBtns + '<button class="btn btn-sm" data-move-wall="' + wallKey + '" data-move-idx="' + idx + '" data-dir="-1" type="button" title="Ближе к углу">↑</button><button class="btn btn-sm" data-move-wall="' + wallKey + '" data-move-idx="' + idx + '" data-dir="1" type="button" title="Дальше от угла">↓</button><button class="btn btn-sm btn-danger" data-del-wall="' + wallKey + '" data-del-idx="' + idx + '" type="button">×</button></div></div>';
    });
    if (wObj.reserve2 > 0) {
      var cDoor2 = wObj.reserve2 - D_LOW;
      var cCtrl2 = wObj.isLowerOwner2
        ? ('<div class="mod-controls"><span class="mod-meta">Ш:</span><input type="number" inputmode="numeric" class="mod-w-input" list="kCornerSizeList" min="750" max="1600" step="10" data-edit-corner="2" value="' + wObj.reserve2 + '" title="Ширина нижнего углового модуля А–В (мм)"></div>')
        : ('<button class="btn btn-sm" data-move-corner="A2" type="button">Перенести угол сюда</button>');
      html += '<div class="mod-item reserve"><div><strong>' + (wObj.isLowerOwner2 ? "Угл 2 (А–В): " + wObj.reserve2 + " (дв. " + cDoor2 + " мм)" : "Стык угла А–В: " + wObj.reserve2 + " мм") + '</strong><div class="mod-meta">' + (wObj.isLowerOwner2 ? "Нижний угловой модуль А–В · глухая часть 600 мм" : "Занято глухой стороной угла стены В") + '</div></div>' + cCtrl2 + '</div>';
    }
    document.getElementById("kList" + wallKey).innerHTML = html;

    var uHtml = (uppers && uppers.length) ? "" : '<div class="mod-meta">Верхние шкафы отсутствуют (нажмите «Перестроить верх по низу» или добавьте вручную).</div>';
    (uppers || []).forEach(function(u, idx) {
      var uMetaRow = UPPER_TYPES[u.type] || UPPER_TYPES.B;
      var isGapRow = !!uMetaRow.isGap;
      var uSel = '<select class="mod-d-input" style="width:142px !important;" data-edit-up-type-wall="' + wallKey + '" data-edit-up-type-idx="' + idx + '">' +
        Object.keys(UPPER_TYPES).map(function(uk) {
          return '<option value="' + uk + '"' + (u.type === uk ? ' selected' : '') + '>' + UPPER_TYPES[uk].label + '</option>';
        }).join("") + '</select>';
      var extraCtrl = "";
      if (!isGapRow) {
        var uGlVal = u.glass || "auto";
        var uGlActive = isUpperGlass(u, state.curK);
        var uLedVal = u.glassLed || "auto";
        var uGlSel = '<select class="mod-d-input" style="width:88px !important;" data-edit-up-glass-wall="' + wallKey + '" data-edit-up-glass-idx="' + idx + '" title="Фасад верхнего шкафа: глухой или стекло">' +
          '<option value="auto"' + (uGlVal === "auto" ? ' selected' : '') + '>Общ.</option>' +
          '<option value="glass"' + (uGlVal === "glass" ? ' selected' : '') + '>Стекло</option>' +
          '<option value="solid"' + (uGlVal === "solid" ? ' selected' : '') + '>Глух.</option></select>' +
          (uGlActive ? ('<select class="mod-d-input" style="width:90px !important;" data-edit-up-glassled-wall="' + wallKey + '" data-edit-up-glassled-idx="' + idx + '" title="Подсветка в этом стеклянном шкафу">' +
            '<option value="auto"' + (uLedVal === "auto" ? ' selected' : '') + '>LED: общ.</option>' +
            '<option value="none"' + (uLedVal === "none" ? ' selected' : '') + '>Без LED</option>' +
            '<option value="vertical"' + (uLedVal === "vertical" ? ' selected' : '') + '>Верт. LED</option>' +
            '<option value="shelves"' + (uLedVal === "shelves" ? ' selected' : '') + '>LED полки</option></select>') : '');
        var uAntGlVal = u.antGlass || "auto";
        var uAntGlSel = (heightInfo(state.curK).hasAnt && (uMetaRow.tier === "B" || uMetaRow.tier === "B9"))
          ? ('<select class="mod-d-input" style="width:94px !important;" data-edit-up-antglass-wall="' + wallKey + '" data-edit-up-antglass-idx="' + idx + '" title="Фасад антресоли: глухой или стекло">' +
             '<option value="auto"' + (uAntGlVal === "auto" ? ' selected' : '') + '>Ант: общ.</option>' +
             '<option value="glass"' + (uAntGlVal === "glass" ? ' selected' : '') + '>Ант: стекло</option>' +
             '<option value="solid"' + (uAntGlVal === "solid" ? ' selected' : '') + '>Ант: глух.</option></select>')
          : '';
        var uFrontWRow = uMetaRow.isCorner ? Math.max(0, (Number(u.width) || 600) - D_UP) : (Number(u.width) || 600);
        var uDoorsSel = '<select class="mod-d-input" style="width:78px !important;" data-edit-up-doors-wall="' + wallKey + '" data-edit-up-doors-idx="' + idx + '" title="Количество створок верхнего шкафа">' + buildDoorsSelectOpts(u.doors, uFrontWRow) + '</select>';
        var uAntDoorsSel = (heightInfo(state.curK).hasAnt && (uMetaRow.tier === "B" || uMetaRow.tier === "B9"))
          ? ('<select class="mod-d-input" style="width:82px !important;" data-edit-up-antdoors-wall="' + wallKey + '" data-edit-up-antdoors-idx="' + idx + '" title="Количество створок антресоли">' + buildDoorsSelectOpts(u.antDoors, uFrontWRow) + '</select>')
          : '';
        extraCtrl = uGlSel + uDoorsSel + uAntGlSel + uAntDoorsSel;
      }
      var dryerBtn = (!isGapRow && !uMetaRow.isCorner)
        ? ('<button class="btn btn-sm' + (u.note === "сушка" ? ' btn-primary' : '') + '" data-toggle-up-dryer-wall="' + wallKey + '" data-toggle-up-dryer-idx="' + idx + '" type="button" title="Поставить/убрать сушку (ровный размер 500–900)">Сушка</button>' +
           '<button class="btn btn-sm' + (u.mw ? ' btn-primary' : '') + '" data-toggle-up-mw-wall="' + wallKey + '" data-toggle-up-mw-idx="' + idx + '" type="button" title="Встроенная СВЧ в верхний модуль (стандарт 450 и 600 мм)">СВЧ</button>')
        : '';
      var mvBtns = '<button class="btn btn-sm" data-move-up-wall="' + wallKey + '" data-move-up-idx="' + idx + '" data-dir="-1" type="button" title="Ближе к углу">↑</button>' +
        '<button class="btn btn-sm" data-move-up-wall="' + wallKey + '" data-move-up-idx="' + idx + '" data-dir="1" type="button" title="Дальше от угла">↓</button>';
      var upCornerDoorMeta = uMetaRow.isCorner ? (' <span class="mod-meta">(дв. ' + Math.max(0, (Number(u.width) || 0) - D_UP) + ' мм)</span>') : '';
      var upListAttr = uMetaRow.isCorner ? ' list="kUpperCornerSizeList"' : '';
      var mwPill = (!isGapRow && u.mw) ? ' <span class="pill" style="background:#fef3c7;color:#92400e;">СВЧ</span>' : '';
      uHtml += '<div class="mod-item ' + (isGapRow ? 'gap-item' : 'upper-item') + '"><div>' + uSel + (!isGapRow && u.note && !(u.mw && u.note === "СВЧ") ? ' <span class="pill' + (u.note === "сушка" ? ' blue' : '') + '">' + u.note + '</span>' : '') + mwPill + upCornerDoorMeta + '</div><div class="mod-controls">' + dryerBtn + extraCtrl + '<input type="number" inputmode="numeric" class="mod-w-input"' + upListAttr + ' min="' + (uMetaRow.isCorner ? '500' : '50') + '" max="4000" step="10" data-edit-up-wall="' + wallKey + '" data-edit-up-idx="' + idx + '" value="' + u.width + '">' + mvBtns + '<button class="btn btn-sm btn-danger" data-del-up-wall="' + wallKey + '" data-del-up-idx="' + idx + '" type="button">×</button></div></div>';
    });
    document.getElementById("kUpperList" + wallKey).innerHTML = uHtml;
  }

  function getKitchenWallLen(k, wKey) {
    if (wKey === "B") return Math.max(600, Number(k.wallB) || 1550);
    if (wKey === "C") return Math.max(600, Number(k.wallC) || 2000);
    return Math.max(600, Number(k.wallA) || 1800);
  }

  function renderUpperGapsBox(k) {
    var isL = isLayoutLOrU(k), isU = isLayoutU(k);
    var gwSel = document.getElementById("kGapWall");
    if (gwSel) {
      gwSel.options[1].disabled = !isL;
      gwSel.options[1].style.display = isL ? "" : "none";
      gwSel.options[2].disabled = !isU;
      gwSel.options[2].style.display = isU ? "" : "none";
      if (!isL && gwSel.value !== "A") gwSel.value = "A";
      if (!isU && gwSel.value === "C") gwSel.value = "A";
    }
    var fromLbl = document.getElementById("kGapFromLbl");
    if (fromLbl) fromLbl.textContent = isL ? "От угла (мм)" : "От лев. края";

    var gaps = (k.upperGaps || []).filter(function(g) {
      return g.wall === "A" || (g.wall === "B" && isL) || (g.wall === "C" && isU);
    });
    var cntEl = document.getElementById("kUpperGapsCount");
    if (cntEl) {
      cntEl.textContent = gaps.length ? (gaps.length + " " + pluralRu(gaps.length, "зона", "зоны", "зон")) : "Нет";
      cntEl.className = "acc-badge" + (gaps.length ? " on" : "");
    }

    var listEl = document.getElementById("kUpperGapsList");
    if (!listEl) return;
    if (!gaps.length) { listEl.innerHTML = ""; return; }
    var wallOpts = function(curW) {
      return '<option value="A"' + (curW === "A" ? ' selected' : '') + '>А</option>' +
        (isL ? '<option value="B"' + (curW === "B" ? ' selected' : '') + '>Б</option>' : '') +
        (isU ? '<option value="C"' + (curW === "C" ? ' selected' : '') + '>В</option>' : '');
    };
    listEl.innerHTML = (k.upperGaps || []).map(function(g, idx) {
      if ((g.wall === "B" && !isL) || (g.wall === "C" && !isU)) return "";
      var isWin = g.kind !== "gap";
      var wLen = getKitchenWallLen(k, g.wall);
      var t0 = Math.max(0, Math.min(wLen, Math.round(Number(g.from) || 0)));
      var t1 = Math.min(wLen, t0 + Math.round(Number(g.width) || 0));
      return '<div class="gap-row' + (isWin ? '' : ' is-empty') + '">' +
        '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">' +
          '<span class="gap-badge ' + (isWin ? 'win' : 'gap') + '">' + (isWin ? 'Окно' : 'Пробел') + '</span>' +
          '<strong>Стена ' + wallLabelRu(g.wall) + '</strong>' +
          '<span class="mod-meta">' + t0 + '–' + t1 + ' мм</span>' +
        '</div>' +
        '<div class="gap-controls">' +
          '<select data-gap-idx="' + idx + '" data-gap-field="wall" title="Стена">' + wallOpts(g.wall) + '</select>' +
          '<select data-gap-idx="' + idx + '" data-gap-field="kind" title="Тип">' +
            '<option value="window"' + (isWin ? ' selected' : '') + '>Окно</option>' +
            '<option value="gap"' + (!isWin ? ' selected' : '') + '>Пробел</option>' +
          '</select>' +
          '<span class="mod-meta">от:</span><input type="number" inputmode="numeric" min="0" max="' + wLen + '" step="50" data-gap-idx="' + idx + '" data-gap-field="from" value="' + g.from + '" title="Отступ от угла/края (мм)">' +
          '<span class="mod-meta">ш:</span><input type="number" inputmode="numeric" min="100" max="' + wLen + '" step="50" data-gap-idx="' + idx + '" data-gap-field="width" value="' + g.width + '" title="Ширина (мм)">' +
          '<button class="btn btn-sm" type="button" data-gap-align="start" data-gap-idx="' + idx + '" title="В начало стены (к углу / левому краю)">0</button>' +
          '<button class="btn btn-sm" type="button" data-gap-align="center" data-gap-idx="' + idx + '" title="По центру стены">Центр</button>' +
          '<button class="btn btn-sm" type="button" data-gap-align="end" data-gap-idx="' + idx + '" title="К внешнему краю стены">Край</button>' +
          '<button class="btn btn-sm btn-danger" type="button" data-gap-del="' + idx + '" title="Удалить">×</button>' +
        '</div>' +
      '</div>';
    }).join("");
  }

  function renderKitchen() {
    var k = normalizeKitchen(state.curK);
    var ap = k.appliances || (k.appliances = defaultAppliances());
    var isU = k.layout === "U";
    var isL = (k.layout === "L" || isU);
    if (!k._prevLayout) k._prevLayout = k.layout;

    refreshDynamicPriceLabels();
    setValIfIdle("kName", k.name || "");
    document.getElementById("kLayout").value = k.layout;
    setValIfIdle("kWallA", k.wallA);
    setValIfIdle("kWallB", k.wallB);
    setValIfIdle("kWallC", k.wallC || 2000);
    setValIfIdle("kCeiling", k.ceiling);
    document.getElementById("kStretch").checked = !!k.stretch;
    var antDWrap = document.getElementById("kAntresolDepthWrap");
    var antDSel = document.getElementById("kAntresolDepth");
    var hiPreAnt = heightInfo(k);
    if (antDWrap) antDWrap.classList.toggle("visible", !!hiPreAnt.hasAnt);
    if (antDSel) antDSel.value = String((Number(k.antresolDepth) === 600) ? 600 : 340);
    document.getElementById("kWallBSide").value = k.wallBSide || "right";
    document.getElementById("kWallBSideLbl").textContent = isU ? "Стена Б (В — напротив)" : "Стена Б расположена";
    document.getElementById("kCornerOwner").value = k.cornerOwner || "B";
    setValIfIdle("kCornerSize", k.cornerSize || 1000);
    setValIfIdle("kUpperCornerSize", k.upperCornerSize > 0 ? k.upperCornerSize : "");
    document.getElementById("kCornerOwnerC").value = k.cornerOwnerC || "C";
    setValIfIdle("kCornerSizeC", k.cornerSizeC || 1000);
    setValIfIdle("kUpperCornerSizeC", k.upperCornerSizeC > 0 ? k.upperCornerSizeC : "");

    var islCfg = normalizeIsland(k.island);
    document.getElementById("kIslandEnabled").checked = !!islCfg.enabled;
    document.getElementById("kIslandCfg").style.display = islCfg.enabled ? "block" : "none";
    setValIfIdle("kIslandLen", islCfg.length);
    setValIfIdle("kIslandDepth", islCfg.topDepth);
    setValIfIdle("kIslandLegroom", islCfg.legroom);
    document.getElementById("kIslandLegroomPreset").value = K_ISLAND_LEG_PRESETS.indexOf(islCfg.legroom) >= 0 ? String(islCfg.legroom) : "custom";
    setValIfIdle("kIslandDoorMods", islCfg.doorMods);
    document.getElementById("kIslandDoorLeaves").value = String(islCfg.doorLeaves || 0);
    setValIfIdle("kIslandDrawerMods", islCfg.drawerMods);
    document.getElementById("kIslandDrawersPerMod").value = String(islCfg.drawersPerMod);
    document.getElementById("kIslandSides").checked = !!islCfg.sidePanels;
    document.getElementById("kIslandBackPanel").checked = !!islCfg.backPanel;

    document.getElementById("apFridge").value = ap.fridge;
    document.getElementById("apFridgeWall").value = ap.fridgeWall;
    setValIfIdle("apFridgeW", ap.fridgeW);
    setValIfIdle("apFridgeH", ap.fridgeH);
    document.getElementById("apFridgeSides").value = ap.fridgeSides || "none";
    document.getElementById("apFridgeUpper").checked = ap.fridgeUpper !== false;
    document.getElementById("apXlOpening").value = ap.xlOpening || "handles";
    document.getElementById("apCooktop").checked = !!ap.cooktop;
    document.getElementById("apCooktopW").value = ap.cooktopW;
    document.getElementById("apCooktopWall").value = ap.cooktopWall;
    document.getElementById("apOvenDrawer").value = ap.ovenDrawer || "bottom";
    document.getElementById("apPenalOven").checked = !!ap.penalOven;
    document.getElementById("apPenalWall").value = ap.penalWall;
    document.getElementById("apPenalLower").value = ap.penalLower || "1drawer";
    var pHasMwUI = (ap.penalHasMw !== false);
    var pTopGlUI = !!k.glassPenalOvenTop;
    var apPTG = document.getElementById("apPenalTopGlass");
    if (apPTG) apPTG.value = pTopGlUI ? (pHasMwUI ? "glass_mw" : "glass_only") : (pHasMwUI ? "solid_mw" : "solid_only");
    var apPTL = document.getElementById("apPenalTopLed");
    if (apPTL) apPTL.value = k.glassPenalOvenLed || "none";
    document.getElementById("apPenalStorage").checked = !!ap.penalStorage;
    document.getElementById("apPenalStorageWall").value = ap.penalStorageWall;
    document.getElementById("apPenalStorageGlass").value = ap.penalStorageGlass || "solid";
    document.getElementById("apPenalStorageLed").value = ap.penalStorageLed || "none";
    document.getElementById("apPenalGlassSide").checked = !!ap.penalGlassSide;
    document.getElementById("apPenalGlassSideWall").value = ap.penalGlassSideWall || "auto";
    document.getElementById("apPenalGlassSideDepth").value = String(ap.penalGlassSideDepth || 300);
    document.getElementById("apPenalGlassSideOrient").value = ap.penalGlassSideOrient || "side";
    setValIfIdle("apPenalGlassSideWidth", ap.penalGlassSideWidth || 400);
    document.getElementById("apPenalGlassSideLed").value = ap.penalGlassSideLed || "vertical";
    setValIfIdle("apPenalGlassSideShelves", ap.penalGlassSideShelves || 5);
    document.getElementById("apDw").value = ap.dw;
    var apDwWEl = document.getElementById("apDwWall");
    if (apDwWEl) apDwWEl.value = ap.dwWall || "auto";
    var apWashEl = document.getElementById("apWasher");
    if (apWashEl) apWashEl.value = (Number(ap.washer) === 2) ? "2" : ((Number(ap.washer) > 0 || ap.washer === true) ? "1" : "0");
    setValIfIdle("apWasherW", Number(ap.washerW) || 650);
    var apWashWallEl = document.getElementById("apWasherWall");
    if (apWashWallEl) apWashWallEl.value = ap.washerWall || "auto";
    document.getElementById("apBottle").value = ap.bottle;
    document.getElementById("apSinkPos").value = isL ? ap.sinkPos : "A";
    var apUdEl = document.getElementById("apUpperDryer");
    if (apUdEl) apUdEl.value = ap.upperDryer || "none";
    document.getElementById("apUpperMode").value = isL ? ap.upperMode : (ap.upperMode === "none" ? "none" : "A");
    renderUpperGapsBox(k);

    document.getElementById("kCounterType").value = k.counterType || "skif38";
    document.getElementById("kHardwareBrand").value = k.hardwareBrand || "firmax";
    document.getElementById("kDrawersLbl").textContent = k.hardwareBrand === "blum" ? "Ящики Blum" : "Ящики Firmax";
    document.getElementById("kBacklight").checked = !!k.backlight;
    var blOhEl = document.getElementById("kBacklightOverHood");
    if (blOhEl) blOhEl.checked = !!k.backlightOverHood;
    var blOhWrap = document.getElementById("kBacklightOverHoodWrap");
    if (blOhWrap) blOhWrap.style.display = k.backlight ? "inline-flex" : "none";
    document.getElementById("kWallPanel").checked = !!k.wallPanel;
    document.getElementById("kGola").checked = !!k.gola;
    document.getElementById("kGolaUpper").checked = !!k.golaUpper;
    document.getElementById("kGlassType").value = k.glassType || "plain";
    document.getElementById("kGlassUpperAll").checked = !!k.glassUpperAll;
    document.getElementById("kGlassUpperLed").value = k.glassUpperLed || "none";
    document.getElementById("kGlassAntAll").checked = !!k.glassAntAll;
    document.getElementById("kGlassAntLed").value = k.glassAntLed || "none";
    document.getElementById("kGlassPenalOvenTop").checked = !!k.glassPenalOvenTop;
    document.getElementById("kGlassPenalOvenLed").value = k.glassPenalOvenLed || "none";
    setValIfIdle("kAventosQty", k.aventosQty || 0);
    document.getElementById("kAventosType").value = k.aventosType || "analog";
    setValIfIdle("kDrawers", k.drawers || 0);
    document.getElementById("kFalsh").checked = !!k.falsh;
    document.getElementById("kFalshCfg").style.display = k.falsh ? "flex" : "none";
    var curFalshH = Number(k.falshHeight) || 100;
    setValIfIdle("kFalshH", curFalshH);
    document.getElementById("kFalshPreset").value = K_FALSH_PRESETS.indexOf(curFalshH) >= 0 ? String(curFalshH) : "custom";
    setValIfIdle("kSideLowQty", Number(k.sideLowQty) || 0);
    setValIfIdle("kSideUpQty", Number(k.sideUpQty) || 0);
    setValIfIdle("kSideTallQty", Number(k.sideTallQty) || 0);
    populateDeliverySelect("kDeliveryCity", k.deliveryCity || "", true);
    document.getElementById("kDeliveryCustomWrap").style.display = (k.deliveryCity === "__custom__") ? "flex" : "none";
    setValIfIdle("kDeliveryCustom", Number(k.deliveryCustom) || 0);
    if (!document.getElementById("kWorkPresetSelect").options.length) populateExtraWorksSelect("kWorkPresetSelect");
    document.getElementById("kMountMode").value = k.mountMode || "separate_10";
    document.getElementById("kMountFixWrap").style.display = k.mountMode === "include_fix" ? "flex" : "none";
    setValIfIdle("kMountFix", Number(k.mountFix) || 15000);
    renderExtrasListDom("kExtrasList", k.customExtras, "k");

    document.getElementById("kSplitMaterials").checked = !!k.splitMaterials;
    document.getElementById("kZoneMatsBox").style.display = k.splitMaterials ? "grid" : "none";
    document.getElementById("kMatSummaryNote").textContent = k.splitMaterials
      ? ("Комбинированный расчёт: " + formatZoneMatSummary(k))
      : ("Единый материал: " + formatZoneMatSummary(k) + ". Включите галочку, чтобы задать разные материалы для низа, верха, антресолей, пеналов и боковин.");
    document.getElementById("zmLower").value = k.zoneMats.lower;
    document.getElementById("zmUpper").value = k.zoneMats.upper;
    document.getElementById("zmAntresol").value = k.zoneMats.antresol;
    document.getElementById("zmPenal").value = k.zoneMats.penal;
    document.getElementById("zmFridgeSides").value = k.zoneMats.fridgeSides;
    document.getElementById("zmFalsh").value = k.zoneMats.falsh;
    document.getElementById("zmSideLow").value = k.zoneMats.sideLow;
    document.getElementById("zmSideUp").value = k.zoneMats.sideUp;
    document.getElementById("zmSideTall").value = k.zoneMats.sideTall;

    // Показать/скрыть элементы для прямой / Г-образной / П-образной кухни
    document.getElementById("kWallBWrap").style.display = isL ? "flex" : "none";
    document.getElementById("kWallCWrap").style.display = isU ? "flex" : "none";
    document.getElementById("kCornerCfg").style.display = isL ? "block" : "none";
    document.getElementById("kCorner2Row").style.display = isU ? "flex" : "none";
    document.getElementById("kEditorBWrap").style.display = isL ? "block" : "none";
    document.getElementById("kEditorCWrap").style.display = isU ? "block" : "none";
    ["apFridgeWall", "apCooktopWall", "apPenalWall", "apPenalStorageWall", "apPenalGlassSideWall", "apDwWall", "apWasherWall"].forEach(function(id) {
      var sEl = document.getElementById(id);
      if (sEl && sEl.options.length >= 4) sEl.options[3].disabled = !isU;
    });
    document.getElementById("apFridgeDims").style.display = ap.fridge === "freestanding" ? "flex" : "none";
    document.getElementById("apFridgeSidesWrap").style.display = ap.fridge === "freestanding" ? "flex" : "none";
    document.getElementById("apFridgeUpperWrap").style.display = ap.fridge === "freestanding" ? "flex" : "none";
    document.getElementById("apXlOpeningWrap").style.display = ap.fridge === "builtin" ? "flex" : "none";
    document.getElementById("apFridgeWallWrap").style.display = (isL && ap.fridge !== "none") ? "flex" : "none";
    document.getElementById("apCooktopOpts").style.display = ap.cooktop ? "flex" : "none";
    document.getElementById("apOvenDrawerWrap").style.display = (ap.cooktop && !ap.penalOven) ? "flex" : "none";
    document.getElementById("apCooktopWallWrap").style.display = isL ? "flex" : "none";
    var apDwWrap = document.getElementById("apDwWallWrap");
    if (apDwWrap) apDwWrap.style.display = (isL && Number(ap.dw) > 0) ? "flex" : "none";
    var hasWmOn = (Number(ap.washer) > 0 || ap.washer === true);
    var apWmWWrap = document.getElementById("apWasherWWrap");
    if (apWmWWrap) apWmWWrap.style.display = hasWmOn ? "flex" : "none";
    var apWmWallWrap = document.getElementById("apWasherWallWrap");
    if (apWmWallWrap) apWmWallWrap.style.display = (isL && hasWmOn) ? "flex" : "none";
    document.getElementById("apPenalWall").style.display = (isL && ap.penalOven) ? "block" : "none";
    document.getElementById("apPenalLowerWrap").style.display = ap.penalOven ? "flex" : "none";
    var apPTWrap = document.getElementById("apPenalTopWrap");
    if (apPTWrap) apPTWrap.style.display = ap.penalOven ? "flex" : "none";
    var apPTLedW = document.getElementById("apPenalTopLedWrap");
    if (apPTLedW) apPTLedW.style.display = (ap.penalOven && !!k.glassPenalOvenTop) ? "flex" : "none";
    document.getElementById("apPenalStorageWall").style.display = (isL && ap.penalStorage) ? "block" : "none";
    document.getElementById("apPenalStorageGlassWrap").style.display = ap.penalStorage ? "flex" : "none";
    document.getElementById("apPenalStorageLedWrap").style.display = (ap.penalStorage && ap.penalStorageGlass === "glass") ? "flex" : "none";
    document.getElementById("apPenalGlassSideWall").style.display = (isL && ap.penalGlassSide) ? "block" : "none";
    document.getElementById("apPenalGlassSideCfg").style.display = ap.penalGlassSide ? "block" : "none";
    var sgWWrap = document.getElementById("apPenalGlassSideWidthWrap");
    if (sgWWrap) sgWWrap.style.display = (ap.penalGlassSide && (ap.penalGlassSideOrient || "side") === "front") ? "flex" : "none";
    var sinkEl = document.getElementById("apSinkPos");
    sinkEl.options[0].disabled = !isL; // corner A-B
    sinkEl.options[1].disabled = !isU; // corner A-C
    sinkEl.options[3].disabled = !isL; // B
    sinkEl.options[4].disabled = !isU; // C
    var upEl = document.getElementById("apUpperMode");
    upEl.options[0].disabled = !isL; // both
    upEl.options[1].disabled = !isU; // AB
    upEl.options[2].disabled = !isU; // AC
    upEl.options[4].disabled = !isL; // B
    upEl.options[5].disabled = !isU; // C

    var rMap = {
      egger: calcKitchen(k, "egger"),
      evogloss: calcKitchen(k, "evogloss"),
      evosoft: calcKitchen(k, "evosoft"),
      film_plain: calcKitchen(k, "film_plain"),
      film_milled: calcKitchen(k, "film_milled"),
      enamel_plain: calcKitchen(k, "enamel_plain"),
      enamel_milled: calcKitchen(k, "enamel_milled")
    };
    var rCombo = k.splitMaterials ? calcKitchen(k, null) : null;
    var act = k.splitMaterials ? rCombo : (rMap[k.facade] || rMap.egger);
    var hi = act.lay.hi;

    document.getElementById("kEffHeight").value = hi.effH + " мм";
    var upC1Txt = act.lay.upCornerW > 0 ? (" " + act.lay.upCornerW + " мм (дв. " + Math.max(0, act.lay.upCornerW - D_UP) + ")") : " (гл. 340 мм)";
    var cornerTxt = isU
      ? (" · Угол А–Б: низ " + wallLabelRu(act.lay.lowerOwner) + " (" + act.lay.cs + ", дв. " + (act.lay.cs - D_LOW) + ") → верх " + wallLabelRu(act.lay.upperCornerOwner) + upC1Txt + "; угол А–В: низ " + wallLabelRu(act.lay.lowerOwnerC) + " (" + act.lay.csC + ", дв. " + (act.lay.csC - D_LOW) + ") → верх " + wallLabelRu(act.lay.upperCornerOwnerC) + ".")
      : (isL ? (" · Нижний угол: " + wallLabelRu(act.lay.lowerOwner) + " (" + act.lay.cs + " мм, дв. " + (act.lay.cs - D_LOW) + ") → Верхний угол: " + wallLabelRu(act.lay.upperCornerOwner) + upC1Txt + ".") : " · Прямая кухня.");
    if (act.lay.island) {
      var ip = act.lay.island;
      document.getElementById("kIslandCabDepth").value = ip.cabDepth + " мм";
      document.getElementById("kIslandSummary").textContent =
        "Корпуса: гл. " + ip.cabDepth + " мм · " + ip.totalMods + " мод." + (ip.mods.length ? (" (" + ip.mods.map(function(m) { return m.width; }).join("+") + " мм)") : "") +
        " · расп. " + ip.doorMods + ", с ящ. " + ip.drawerMods + (ip.totalDrawers ? (" (" + ip.totalDrawers + " ящ.)") : "") +
        (ip.legroom > 0 ? (" · свес " + ip.legroom + " мм (~" + ip.seats + " мест)") : " · без свеса для ног") + (ip.sidePanels ? (" · бок. гл. " + ip.topDepth + " мм") : "");
      cornerTxt += " · Остров " + ip.length + "×" + ip.topDepth + " мм.";
    }
    var actGaps = (k.upperGaps || []).filter(function(g) { return g.wall === "A" || (g.wall === "B" && isL) || (g.wall === "C" && isU); });
    if (actGaps.length) {
      cornerTxt += " · Пробелы верха: " + actGaps.map(function(g) { return (g.kind === "window" ? "окно " : "пробел ") + g.width + " (" + wallLabelRu(g.wall) + ")"; }).join(", ") + ".";
    }
    document.getElementById("kRuleSummary").textContent = hi.desc + cornerTxt;

    var falshInfoEl = document.getElementById("kFalshInfoLine");
    if (falshInfoEl && hi.hasFalsh) {
      var fLenM = (act.falshLenMm / 1000).toFixed(2);
      var fAreaStr = act.falshArea.toFixed(2);
      falshInfoEl.textContent = "Общая длина планок (верх + ХЛ + пеналы): " + fLenM + " м × " + (hi.falshH / 1000).toFixed(2) + " м = " + fAreaStr + " м². Толщина: Эггер 16 мм, Эвоглосс/Эвософт/Плёнка/Эмаль 18 мм.";
    }

    var cardIdMap = {
      egger: ["kSumEgger", "kExactEgger"],
      evogloss: ["kSumEvogloss", "kExactEvogloss"],
      evosoft: ["kSumEvosoft", "kExactEvosoft"],
      film_plain: ["kSumFilmPlain", "kExactFilmPlain"],
      film_milled: ["kSumFilmMilled", "kExactFilmMilled"],
      enamel_plain: ["kSumEnamelPlain", "kExactEnamelPlain"],
      enamel_milled: ["kSumEnamelMilled", "kExactEnamelMilled"]
    };
    Object.keys(cardIdMap).forEach(function(mk) {
      var ids = cardIdMap[mk];
      document.getElementById(ids[0]).textContent = fmt(rMap[mk].rounded);
      document.getElementById(ids[1]).textContent = "точно: " + fmt(rMap[mk].exact);
    });
    document.getElementById("kSumCombo").textContent = k.splitMaterials ? fmt(rCombo.rounded) : "Вкл. зоны";
    document.getElementById("kExactCombo").textContent = k.splitMaterials ? ("точно: " + fmt(rCombo.exact)) : "разные материалы";

    document.querySelectorAll(".price-box[data-facade]").forEach(function(b) {
      var df = b.getAttribute("data-facade");
      var isSel = k.splitMaterials ? (df === "combo") : (df === k.facade);
      b.classList.toggle("selected", isSel);
      b.setAttribute("aria-checked", isSel ? "true" : "false");
    });

    var kEstLbl = k.splitMaterials ? "Комбо по зонам" : (FACADE_NAMES[k.facade] || "Эггер");
    document.getElementById("kEstFacadeName").textContent = kEstLbl;
    var kHMat = document.getElementById("kHeroMat");
    var kHVal = document.getElementById("kHeroVal");
    var kHSub = document.getElementById("kHeroSub");
    if (kHMat) kHMat.textContent = "Итого · " + kEstLbl;
    if (kHVal) kHVal.textContent = fmt(act.rounded);
    if (kHSub) kHSub.textContent = "точно: " + fmt(act.exact) + " · " + act.mountNote;

    // Живые бейджи сворачиваемых секций (чтобы состояние было видно с одного взгляда)
    function setAccBadge(id, txt, isOn) {
      var el = document.getElementById(id);
      if (!el) return;
      el.textContent = txt;
      el.className = "acc-badge" + (isOn ? " on" : "");
    }
    var gAccObj = act.glassAcc;
    if (gAccObj && gAccObj.count > 0) {
      setAccBadge("kGlassBadge", gAccObj.doors + " ств. · " + gAccObj.areaM2.toFixed(1) + " м²", true);
    } else {
      setAccBadge("kGlassBadge", "Нет", false);
    }
    var gUpQuickEl = document.getElementById("kGlassUppersQuickBox");
    var mwQuickEl = document.getElementById("kUpperMwQuickBox");
    var gUpCards = [], mwCards = [];
    [["A", k.uppersA, "А"], ["B", isL ? k.uppersB : [], "Б"], ["C", isU ? k.uppersC : [], "В"]].forEach(function(pair) {
      var wkQ = pair[0], uArrQ = pair[1] || [], wlQ = pair[2];
      uArrQ.forEach(function(uQ, idxQ) {
        var metaQ = UPPER_TYPES[uQ.type] || UPPER_TYPES.B;
        if (metaQ.isGap) return;
        var glOnQ = isUpperGlass(uQ, k);
        var glValQ = uQ.glass || "auto";
        var ledValQ = uQ.glassLed || "auto";
        var lblQ = (metaQ.isCorner ? "В.Угл " : "Верх ") + uQ.width + " мм (" + wlQ + ")";
        var noteQ = uQ.mw ? "встр. СВЧ" : (uQ.note || (glOnQ ? "стекло" : "глухой"));
        gUpCards.push(
          '<div class="drawer-card' + (glOnQ ? ' active' : '') + '"' + (glOnQ ? ' style="border-color:#f59e0b;background:#fffbeb;"' : '') + '>' +
            '<div class="d-info"><span class="d-name">' + esc(lblQ) + '</span><span class="d-sub">' + esc(noteQ) + '</span></div>' +
            '<div style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;">' +
              '<select class="mod-d-input" style="width:82px !important;" data-edit-up-glass-wall="' + wkQ + '" data-edit-up-glass-idx="' + idxQ + '">' +
                '<option value="auto"' + (glValQ === "auto" ? ' selected' : '') + '>Общ.</option>' +
                '<option value="glass"' + (glValQ === "glass" ? ' selected' : '') + '>Стекло</option>' +
                '<option value="solid"' + (glValQ === "solid" ? ' selected' : '') + '>Глух.</option></select>' +
              (glOnQ ? ('<select class="mod-d-input" style="width:82px !important;" data-edit-up-glassled-wall="' + wkQ + '" data-edit-up-glassled-idx="' + idxQ + '">' +
                '<option value="auto"' + (ledValQ === "auto" ? ' selected' : '') + '>LED: общ.</option>' +
                '<option value="none"' + (ledValQ === "none" ? ' selected' : '') + '>Без LED</option>' +
                '<option value="vertical"' + (ledValQ === "vertical" ? ' selected' : '') + '>Верт.</option>' +
                '<option value="shelves"' + (ledValQ === "shelves" ? ' selected' : '') + '>Полки</option></select>') : '') +
            '</div>' +
          '</div>'
        );
        if (!metaQ.isCorner) {
          var stdMwQ = isStandardUpperMwSize(uQ.width);
          var subMwQ = uQ.mw ? (stdMwQ ? "встроена (станд.)" : "нестанд. шир.!") : (stdMwQ ? "подходит под СВЧ" : "нестанд. (лучше 450/600)");
          mwCards.push(
            '<div class="drawer-card' + (uQ.mw ? ' active' : '') + '"' + (uQ.mw ? ' style="border-color:#d97706;background:#fffbeb;"' : '') + '>' +
              '<div class="d-info"><span class="d-name">' + esc(lblQ) + '</span><span class="d-sub">' + esc(subMwQ) + '</span></div>' +
              '<button class="btn btn-sm' + (uQ.mw ? ' btn-primary' : '') + '" type="button" data-toggle-up-mw-wall="' + wkQ + '" data-toggle-up-mw-idx="' + idxQ + '">' + (uQ.mw ? "✓ СВЧ" : "+ СВЧ") + '</button>' +
            '</div>'
          );
        }
      });
    });
    if (gUpQuickEl) gUpQuickEl.innerHTML = gUpCards.length ? gUpCards.join("") : '<div class="mod-meta">Верхних модулей пока нет.</div>';
    if (mwQuickEl) mwQuickEl.innerHTML = mwCards.length ? mwCards.join("") : '<div class="mod-meta">Нет прямых верхних модулей (добавьте 450 или 600 мм).</div>';
    var fsParts = [];
    if (hi.hasFalsh) fsParts.push("Фальш " + hi.falshH);
    var sideSumK = (Number(k.sideLowQty) || 0) + (Number(k.sideUpQty) || 0) + (Number(k.sideTallQty) || 0);
    if (sideSumK > 0) fsParts.push("Бок: " + sideSumK);
    setAccBadge("kFalshSidesBadge", fsParts.length ? fsParts.join(" · ") : "Нет", fsParts.length > 0);
    var drTotB = Number(k.drawers) || 0;
    setAccBadge("kDrawersBadge", drTotB > 0 ? (drTotB + " шт") : "Нет", drTotB > 0);
    var dInf = act.dryerInfo || { upperList: [], lowerList: [], warnings: [] };
    var dBParts = [];
    if (dInf.upperList.length) dBParts.push("Верх " + dInf.upperList.map(function(u) { return u.size; }).join("+"));
    if (dInf.lowerList.length) dBParts.push("Низ: " + dInf.lowerList.length + " шт");
    setAccBadge("kDryersBadge", dBParts.length ? dBParts.join(" · ") : "Нет", dBParts.length > 0);

    var kpEx = state.prices.kitchen.extras;
    var udInfEl = document.getElementById("kUpperDryerInfo");
    if (udInfEl) {
      if (dInf.upperList.length) {
        udInfEl.innerHTML = "Верхняя сушка в проекте: <strong>" + dInf.upperList.map(function(u) {
          return u.size + " мм (" + u.wallLbl + ", " + fmt(u.price) + ")";
        }).join(", ") + "</strong> · размер задаётся в шаге 2 или в ручной корректировке.";
      } else {
        udInfEl.textContent = (ap.upperDryer === "none")
          ? "Верхняя сушка отключена (можно включить в шаге 2 или добавить сушку в нижний ящик ниже)."
          : "Верхний модуль с сушкой не установлен — выберите размер в шаге 2 или добавьте сушку в нижний ящик ниже.";
      }
    }
    var ldSzEl = document.getElementById("kLowerDryerSize");
    if (ldSzEl) {
      var prevSz = ldSzEl.value || "600";
      ldSzEl.innerHTML = DRYER_SIZES.map(function(sz) {
        return '<option value="' + sz + '"' + (String(sz) === String(prevSz) ? ' selected' : '') + '>' + sz + ' мм — ' + fmt(getLowerDryerPrice(sz, kpEx)) + '</option>';
      }).join("");
    }
    var ldModEl = document.getElementById("kLowerDryerMod");
    if (ldModEl) {
      var prevMod = ldModEl.value || "";
      var modOptsH = '<option value="">Любой нижний ящик</option>';
      [["A", k.modsA], ["B", isL ? k.modsB : []], ["C", isU ? k.modsC : []]].forEach(function(pair) {
        var wl = wallLabelRu(pair[0]);
        (pair[1] || []).forEach(function(m) {
          if (m && canHaveDrawers(m.type)) {
            var lblM = (m.type === "cooktop" ? "Варка " : "База ") + m.width + " мм (" + wl + (Number(m.drawers) > 0 ? (", " + m.drawers + " ящ.") : "") + ")";
            modOptsH += '<option value="' + esc(m.id) + '" data-w="' + m.width + '"' + (prevMod === m.id ? ' selected' : '') + '>' + esc(lblM) + '</option>';
          }
        });
      });
      ldModEl.innerHTML = modOptsH;
    }
    var ldHintEl = document.getElementById("kDryerRatesHint");
    if (ldHintEl) {
      ldHintEl.textContent = "Верх: " + DRYER_SIZES.map(function(s) { return s + " (" + getUpperDryerPrice(s, kpEx) + ")"; }).join(", ") + " ₽ · Нижние ящики: " + DRYER_SIZES.map(function(s) { return s + " (" + getLowerDryerPrice(s, kpEx) + ")"; }).join(", ") + " ₽.";
    }
    var ldListEl = document.getElementById("kLowerDryersList");
    if (ldListEl) {
      var lds = k.lowerDryers || [];
      if (!lds.length) {
        ldListEl.innerHTML = "";
      } else {
        ldListEl.innerHTML = lds.map(function(ld, idx) {
          var lItemInfo = dInf.lowerList[idx] || { size: ld.size, price: getLowerDryerPrice(ld.size, kpEx), refTag: "" };
          var szOpts = DRYER_SIZES.map(function(sz) {
            return '<option value="' + sz + '"' + (Number(ld.size) === sz ? ' selected' : '') + '>' + sz + ' мм</option>';
          }).join("");
          return '<div class="extra-item"><div><span class="extra-badge cost">Нижн. ящик</span><strong>Сушка ' + ld.size + ' мм</strong>' + esc(lItemInfo.refTag) + '</div><div style="display:flex;align-items:center;gap:6px;"><select style="width:82px;padding:3px 5px;font-size:12px;" data-ld-size-idx="' + idx + '">' + szOpts + '</select><strong>' + fmt(lItemInfo.price) + '</strong><button class="btn btn-sm btn-danger" type="button" data-ld-del-idx="' + idx + '">×</button></div></div>';
        }).join("");
      }
    }
    var dBadgeParts = [];
    if (act.solidHingeAcc && act.solidHingeAcc.totalDoors > 0) dBadgeParts.push(act.solidHingeAcc.totalDoors + " глух.");
    if (gAccObj && gAccObj.doors > 0) dBadgeParts.push(gAccObj.doors + " стекл.");
    var dChanged = (act.solidHingeAcc && act.solidHingeAcc.deltaDoors !== 0) || (gAccObj && gAccObj.doors > 0);
    setAccBadge("kDoorsBadge", dBadgeParts.length ? dBadgeParts.join(" · ") : "Авто", !!dChanged);
    var kExParts = [];
    if (act.deliverySum > 0) kExParts.push("Дост.");
    var kExCnt = (k.customExtras || []).length;
    if (kExCnt > 0) kExParts.push("+" + kExCnt + " доп.");
    if (k.mountMode === "include_10" || k.mountMode === "include_fix") kExParts.push("Монтаж вкл.");
    else if (k.mountMode === "none") kExParts.push("Без монтажа");
    var kExOn = (act.deliverySum > 0 || kExCnt > 0 || k.mountMode !== "separate_10");
    setAccBadge("kExtrasBadge", kExParts.length ? kExParts.join(" · ") : "Монтаж +10%", kExOn);
    document.getElementById("kEstimateBody").innerHTML = act.lines.map(function(l) {
      var isSub = l.name.indexOf("↳") === 0;
      var isZero = (!isSub && Number(l.sum) === 0);
      var trCls = isSub ? ' class="est-sub-row"' : (isZero ? ' class="est-zero-row"' : '');
      return '<tr' + trCls + (isSub ? ' style="color:#475569;font-size:11.5px;background:#f8fafc;"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isSub ? '—' : fmt(l.sum)) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800;background:#f8fafc;"><td>Итого (округл. мебели + точные допы)</td><td class="num"></td><td class="num">' + fmt(act.rounded) + '</td></tr>';

    // Предупреждения эргономики, компоновки и переполнения второго угла П-образной кухни
    var warns = (k.autoWarnings || []).slice();
    if (act.lay && act.lay.isU && act.lay.wallA && act.lay.wallA.lowItems) {
      var c2Item = act.lay.wallA.lowItems.find(function(it) { return it.kind === "corner" && it.atEnd && it.overflowMm > 0; });
      if (c2Item) {
        warns.unshift({ level: "err", text: "Стена А (П-образная): модули выходят за пределы второго угла А–В на " + c2Item.overflowMm + " мм — уменьшите ширину баз или увеличьте длину стены А." });
      }
    }
    var aEl = document.getElementById("kAlertsBox");
    if (warns.length) {
      aEl.innerHTML = warns.map(function(w) { return '<div class="alert-item ' + w.level + '">' + esc(w.text) + '</div>'; }).join("");
    } else {
      aEl.innerHTML = '<div class="alert-item ok">Компоновка ровная: без пересечений и зазоров. Верхний угол перпендикулярен нижнему.</div>';
    }

    // Информационная плашка Gola + ПММ = 920 мм
    var gNote = document.getElementById("kGolaDwNote");
    if (hi.isGolaDw) {
      gNote.style.display = "block";
      gNote.textContent = "Профиль Gola + посудомоечная машина: высота нижних модулей со столешницей увеличена до 920 мм (цоколь 102 + корпус 780 + столешница 38), фартук 600 мм, верх от 1520 мм. На модулях с 3 ящиками профиль Gola размещается над 1-м ящиком (L) и между 2-м и 3-м (C).";
    } else if (hi.useGola) {
      gNote.style.display = "block";
      gNote.textContent = "Профиль Gola активен (без ПММ высота низа стандартная: 860 мм). На модулях с 3 ящиками: L-профиль над 1-м ящиком, C-профиль между 2-м и 3-м.";
    } else {
      gNote.style.display = "none";
    }

    // Компактная панель выбора выдвижных ящиков прямо на модулях (включая духовку в базе и пенал ДХ+СВ)
    var drItems = [];
    function collectDr(arr, wKey, wLbl) {
      (arr || []).forEach(function(m, idx) {
        if (canHaveDrawers(m.type) || m.type === "oven" || m.type === "penal") {
          drItems.push({ wall: wKey, wLbl: wLbl, idx: idx, m: m });
        }
      });
    }
    collectDr(k.modsA, "A", "А");
    if (isL) collectDr(k.modsB, "B", "Б");
    if (isU) collectDr(k.modsC, "C", "В");
    var modSum = sumModuleDrawers(k);
    var syncInfo = document.getElementById("kDrawersSyncInfo");
    var totD = Number(k.drawers) || 0;
    syncInfo.textContent = totD === modSum
      ? ("Всего на модулях: " + modSum + " шт")
      : ("На модулях: " + modSum + " шт · В смете: " + totD + " шт" + (totD > modSum ? " (+" + (totD - modSum) + " доп.)" : ""));

    var dBox = document.getElementById("kModuleDrawersBox");
    if (!drItems.length) {
      dBox.innerHTML = '<div class="mod-meta">Нет подходящих баз (База / Варочная / Духовка / Пенал) — добавьте модуль в ручной корректировке.</div>';
    } else {
      dBox.innerHTML = drItems.map(function(item) {
        var m = item.m;
        if (m.type === "oven") {
          var od = m.ovenDrawer || "bottom";
          var hasD = (od === "bottom" || od === "top");
          var oSub = od === "bottom" ? "ящик под духовкой (1 шт)" : (od === "top" ? "ящик над духовкой (1 шт)" : "без ящика");
          var oOpts = '<option value="bottom"' + (od === "bottom" ? ' selected' : '') + '>Ящ. под ДХ</option>' +
                      '<option value="top"' + (od === "top" ? ' selected' : '') + '>Ящ. над ДХ</option>' +
                      '<option value="none"' + (od === "none" ? ' selected' : '') + '>Без ящ.</option>';
          return '<div class="drawer-card' + (hasD ? ' active' : '') + '"><div class="d-info"><span class="d-name">' + esc("Духовка " + m.width + " (" + item.wLbl + ")") + '</span><span class="d-sub">' + esc(oSub) + '</span></div><select class="mod-d-input" style="width:104px !important;" data-edit-mod-opt="ovenDrawer" data-edit-wall="' + item.wall + '" data-edit-idx="' + item.idx + '">' + oOpts + '</select></div>';
        }
        if (m.type === "penal") {
          var pl = m.penalLower || "1drawer";
          var pCnt = pl === "2drawers" ? 2 : (pl === "1drawer" ? 1 : 0);
          var pSub = pl === "2drawers" ? (hi.useGola ? "2 ящ. = фасад (Gola L+C)" : "2 ящика (выс. как фасад)") : (pl === "1drawer" ? (hi.useGola ? "1 ящ. ½ фасада (Gola L, ДХ ниже)" : "1 ящик (полфасада, ДХ ниже)") : "распашная дверь");
          var pOpts = '<option value="door"' + (pl === "door" ? ' selected' : '') + '>Дверь</option>' +
                      '<option value="1drawer"' + (pl === "1drawer" ? ' selected' : '') + '>1 ящик</option>' +
                      '<option value="2drawers"' + (pl === "2drawers" ? ' selected' : '') + '>2 ящика</option>';
          return '<div class="drawer-card' + (pCnt > 0 ? ' active' : '') + '"><div class="d-info"><span class="d-name">' + esc("Пенал ДХ+СВ (" + item.wLbl + ")") + '</span><span class="d-sub' + (hi.useGola && pl === "2drawers" ? ' gola-tag' : '') + '">' + esc(pSub) + '</span></div><select class="mod-d-input" data-edit-mod-opt="penalLower" data-edit-wall="' + item.wall + '" data-edit-idx="' + item.idx + '">' + pOpts + '</select></div>';
        }
        var dc = Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0)));
        var tName = (m.type === "cooktop" ? "Варка " : "База ") + m.width + " (" + item.wLbl + ")";
        var sub = m.note === "мойка" ? "ориентир мойки" : (hi.useGola && dc === 3 ? "Gola L+C: нижн. ½, верх.+ср. ½" : (dc === 3 ? "нижн. ½ фасада, верх.+ср. ½" : (hi.useGola && dc === 2 ? "Gola: над 1 и между 1–2" : (hi.useGola && dc === 4 ? "Gola: L+3×C (узкие фасады)" : (hi.useGola && dc === 1 ? "Gola: L над ящиком" : "обычное открывание")))));
        var opts = [0, 1, 2, 3, 4].map(function(v) {
          return '<option value="' + v + '"' + (dc === v ? ' selected' : '') + '>' + (v === 0 ? 'Дверца' : v + ' ящ.') + '</option>';
        }).join("");
        var boundLD = (k.lowerDryers || []).find(function(ld) { return ld.modId === m.id; });
        var ldQuickBtn = (dc > 0)
          ? ('<button class="btn btn-sm' + (boundLD ? ' btn-primary' : '') + '" type="button" data-toggle-mod-ld="' + esc(m.id) + '" data-mod-w="' + m.width + '" title="Добавить или убрать сушку в нижний ящик для этого модуля">' + (boundLD ? ('Сушка ' + boundLD.size) : '+ Сушка') + '</button>')
          : '';
        return '<div class="drawer-card' + (dc > 0 ? ' active' : '') + '"><div class="d-info"><span class="d-name">' + esc(tName) + '</span><span class="d-sub' + (hi.useGola && dc === 3 ? ' gola-tag' : '') + '">' + esc(sub) + '</span></div><div style="display:flex;align-items:center;gap:4px;">' + ldQuickBtn + '<select class="mod-d-input" data-edit-drawers-wall="' + item.wall + '" data-edit-drawers-idx="' + item.idx + '">' + opts + '</select></div></div>';
      }).join("");
    }

    // Компактная панель выбора количества створок на модулях и стеклянных фасадах
    var doorCards = [];
    function collectDoorCards(wKey) {
      var wLbl = wallLabelRu(wKey);
      var mList = getModsByWall(k, wKey);
      mList.forEach(function(m, idx) {
        if (canHaveDrawers(m.type) && Math.floor(Number(m.drawers) || 0) === 0) {
          var dAct = resolveKitchenDoors(m.doors, m.width);
          var hCnt = dAct * glassHingesPerDoor(hi.hCarcass);
          var tNm = (m.type === "cooktop" ? "Варка " : (m.note === "мойка" ? "Мойка " : "База ")) + m.width + " (" + wLbl + ")";
          doorCards.push({
            active: Number(m.doors) > 0, isGlass: false,
            title: tNm, sub: "низ · " + dAct + " ств. · " + hCnt + " пет.",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wKey + '" data-edit-idx="' + idx + '">' + buildDoorsSelectOpts(m.doors, m.width) + '</select>'
          });
        } else if (m.type === "penal") {
          var topGl = isPenalOvenTopGlass(m, k);
          var dTop = resolveKitchenDoors(m.topDoors, m.width);
          doorCards.push({
            active: Number(m.topDoors) > 0 || topGl, isGlass: topGl,
            title: "Пенал ДХ верх " + m.width + " (" + wLbl + ")",
            sub: (topGl ? "стекло · " : "глухой · ") + dTop + " ств.",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-doors="topDoors" data-edit-wall="' + wKey + '" data-edit-idx="' + idx + '">' + buildDoorsSelectOpts(m.topDoors, m.width) + '</select>'
          });
        } else if (m.type === "penalG") {
          var pgGlC = isPenalStorageGlass(m, k);
          var dPg = resolveKitchenDoors(m.doors, m.width);
          doorCards.push({
            active: Number(m.doors) > 0 || pgGlC, isGlass: pgGlC,
            title: (pgGlC ? "Пенал-витр. " : "Пенал ") + m.width + " (" + wLbl + ")",
            sub: (pgGlC ? "стекло (2 яруса) · " : "глухой (2 яруса) · ") + dPg + " ств./ряд",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wKey + '" data-edit-idx="' + idx + '">' + buildDoorsSelectOpts(m.doors, m.width) + '</select>'
          });
        } else if (m.type === "washer" && !m.noFacade) {
          var wmExp = (Number(m.doors) > 0) ? m.doors : 2;
          var wmAct = resolveKitchenDoors(wmExp, m.width);
          var wmH = wmAct * glassHingesPerDoor(hi.hCarcass);
          doorCards.push({
            active: true, isGlass: false,
            title: "Стиралка " + m.width + " (" + wLbl + ")",
            sub: "СМ · " + wmAct + " ств. · " + wmH + " пет.",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wKey + '" data-edit-idx="' + idx + '">' + buildDoorsSelectOpts(wmExp, m.width) + '</select>'
          });
        } else if (m.type === "penalGlassSide") {
          var sgOrC = getSideGlassOrient(m, k);
          var sgFW = (sgOrC === "side") ? D_LOW : Math.max(250, Number(m.width) || 300);
          var dSg = resolveKitchenDoors(m.doors, sgFW);
          doorCards.push({
            active: true, isGlass: true,
            title: "Бок. витрина " + sgFW + " (" + wLbl + ")",
            sub: "стекло (2 яруса) · " + dSg + " ств./ряд",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-mod-doors="doors" data-edit-wall="' + wKey + '" data-edit-idx="' + idx + '">' + buildDoorsSelectOpts(m.doors, sgFW) + '</select>'
          });
        }
      });
      var uList = getUppersByWall(k, wKey);
      uList.forEach(function(u, idx) {
        var metaU = UPPER_TYPES[u.type] || UPPER_TYPES.B;
        if (metaU.isGap) return;
        var uFW = metaU.isCorner ? Math.max(0, (Number(u.width) || 600) - D_UP) : (Number(u.width) || 600);
        var uGl = isUpperGlass(u, k);
        var dU = resolveKitchenDoors(u.doors, uFW);
        var hU = dU * glassHingesPerDoor(hi.upH);
        var uLbl = (metaU.isCorner ? "В.Угл " : "Верх ") + u.width + (u.note ? (" (" + u.note + ")") : "") + " (" + wLbl + ")";
        var uGlSelCard = '<select class="mod-d-input" style="width:76px !important;" data-edit-up-glass-wall="' + wKey + '" data-edit-up-glass-idx="' + idx + '" title="Стекло или глухой фасад">' +
          '<option value="auto"' + ((u.glass || "auto") === "auto" ? ' selected' : '') + '>Общ.</option>' +
          '<option value="glass"' + (u.glass === "glass" ? ' selected' : '') + '>Стекло</option>' +
          '<option value="solid"' + (u.glass === "solid" ? ' selected' : '') + '>Глух.</option></select>';
        doorCards.push({
          active: Number(u.doors) > 0 || uGl, isGlass: uGl,
          title: uLbl,
          sub: (u.mw ? "СВЧ · " : "") + (uGl ? "стекло · " : "глухой · ") + dU + " ств. · " + hU + " пет.",
          selHtml: '<div style="display:flex;gap:4px;align-items:center;">' + uGlSelCard + '<select class="mod-d-input" style="width:82px !important;" data-edit-up-doors-wall="' + wKey + '" data-edit-up-doors-idx="' + idx + '">' + buildDoorsSelectOpts(u.doors, uFW) + '</select></div>'
        });
        if (hi.hasAnt && (metaU.tier === "B" || metaU.tier === "B9")) {
          var aGl = isAntGlass(u, k);
          var dA = resolveKitchenDoors(u.antDoors, uFW);
          var hA = dA * glassHingesPerDoor(hi.antH);
          doorCards.push({
            active: Number(u.antDoors) > 0 || aGl, isGlass: aGl,
            title: "Антр. " + u.width + " (" + wLbl + ")",
            sub: (aGl ? "стекло · " : "глухая · ") + dA + " ств. · " + hA + " пет.",
            selHtml: '<select class="mod-d-input" style="width:86px !important;" data-edit-up-antdoors-wall="' + wKey + '" data-edit-up-antdoors-idx="' + idx + '">' + buildDoorsSelectOpts(u.antDoors, uFW) + '</select>'
          });
        }
      });
    }
    collectDoorCards("A");
    if (isL) collectDoorCards("B");
    if (isU) collectDoorCards("C");

    var doorsInfoParts = [];
    if (act.solidHingeAcc && act.solidHingeAcc.totalDoors > 0) {
      doorsInfoParts.push("Глухих: " + act.solidHingeAcc.totalDoors + " ств. (" + act.solidHingeAcc.totalHinges + " пет.)");
    }
    if (act.glassAcc && act.glassAcc.count > 0) {
      doorsInfoParts.push("Стекло: " + act.glassAcc.doors + " ств. (" + act.glassAcc.areaM2.toFixed(2) + " м², проф. " + act.glassAcc.perimM.toFixed(2) + " м, " + act.glassAcc.hinges + " чёрн. пет.)");
    }
    document.getElementById("kDoorsSyncInfo").textContent = doorsInfoParts.join(" · ");

    var doorsBox = document.getElementById("kModuleDoorsBox");
    if (!doorCards.length) {
      doorsBox.innerHTML = '<div class="mod-meta">Нет распашных модулей или верхних шкафов.</div>';
    } else {
      doorsBox.innerHTML = doorCards.map(function(dc) {
        return '<div class="drawer-card' + (dc.active ? ' active' : '') + '"' + (dc.isGlass ? ' style="border-color:#f59e0b;background:#fffbeb;"' : '') + '>' +
          '<div class="d-info"><span class="d-name">' + esc(dc.title) + '</span><span class="d-sub"' + (dc.isGlass ? ' style="color:#92400e;font-weight:700;"' : '') + '>' + esc(dc.sub) + '</span></div>' +
          dc.selHtml + '</div>';
      }).join("");
    }

    // Доп. предупреждения для Gola + 4 ящика
    var extraWarns = [];
    if (hi.useGola) {
      drItems.forEach(function(item) {
        if (Number(item.m.drawers) === 4) {
          extraWarns.push({ level: "warn", text: "Стена " + item.wLbl + " (" + item.m.width + " мм): 4 ящика с профилем Gola оставляют малую высоту фасадов (~" + Math.round((hi.hCarcass - 4 * H_GOLA_GAP) / 4) + " мм на ящик)." });
        }
      });
    }
    // Проверка соответствия тарифа верхних шкафов (B: 70–90 см, B9: 90–120 см) фактической высоте верха hi.upH
    if (act.lay.island && act.lay.island.warnings.length) {
      act.lay.island.warnings.forEach(function(iw) { extraWarns.push(iw); });
    }
    if (act.dryerInfo && act.dryerInfo.warnings.length) {
      act.dryerInfo.warnings.forEach(function(dw) { extraWarns.push(dw); });
    }
    if (act.upperMwInfo && act.upperMwInfo.warnings.length) {
      act.upperMwInfo.warnings.forEach(function(mw) { extraWarns.push(mw); });
    }
    if (act.washerWarnings && act.washerWarnings.length) {
      act.washerWarnings.forEach(function(ww) { extraWarns.push(ww); });
    }
    [["A", k.uppersA, "А"], ["B", isL ? k.uppersB : [], "Б"], ["C", isU ? k.uppersC : [], "В"]].forEach(function(pair) {
      var mismatchB = pair[1].some(function(u) {
        return (u.type === "B" || u.type === "U_B") && hi.upH > 920;
      });
      if (mismatchB) {
        extraWarns.push({ level: "warn", text: "Стена " + pair[2] + ": высота верхних шкафов " + hi.upH + " мм (> 900 мм), но часть модулей стоит по тарифу B (70–90 см). Для расчёта 90–120 см выберите B9 в ручной корректировке или нажмите «Перестроить верх по низу»." });
      }
    });
    if (extraWarns.length) {
      var aEl2 = document.getElementById("kAlertsBox");
      if (warns.length === 0) aEl2.innerHTML = "";
      aEl2.innerHTML += extraWarns.map(function(w) { return '<div class="alert-item ' + w.level + '">' + esc(w.text) + '</div>'; }).join("");
    }
    // Поддерживаем актуальный тир в выпадающем списке «+ Верх» при смене высоты
    if (k._lastUpTier !== hi.upTier) {
      var selUA = document.getElementById("kAddUpperTypeA");
      var selUB = document.getElementById("kAddUpperTypeB");
      var selUC = document.getElementById("kAddUpperTypeC");
      if (selUA) selUA.value = hi.upTier;
      if (selUB) selUB.value = hi.upTier;
      if (selUC) selUC.value = hi.upTier;
      k._lastUpTier = hi.upTier;
    }

    renderManualWall("A", act.lay.wallA, k.modsA, k.uppersA);
    if (isL && act.lay.wallB) renderManualWall("B", act.lay.wallB, k.modsB, k.uppersB);
    if (isU && act.lay.wallC) renderManualWall("C", act.lay.wallC, k.modsC, k.uppersC);
    var frSideT = getMatInfo(getZoneMat(k, "fridgeSides")).thickness;
    renderPlanSvg(act.lay, frSideT, k);
    renderElevationsSvg(act.lay, !!k.wallPanel, frSideT, k);
    renderKitchen3DColorsUI(k);
    syncK3DSelectionForProject(k);
    var activeK3DSel = resolveK3DSelection(k);
    render3DSvg(act.lay, !!k.wallPanel, frSideT, k, activeK3DSel ? activeK3DSel.sel : null, { brushMode: !!k3DBrushMode });
    syncK3DToolButtons();
    renderK3DEditBar(k, act.lay, false);
    renderKitchenPrintHeader(k, act);
    updateKitchenMobileSummaries(k, act);
    if (state.mode === "kitchen") {
      var subLbl = (k.splitMaterials ? "Комбо" : (FACADE_NAMES[k.facade] || "Эггер")) + " ▾";
      updateMobileStickyBar(fmt(act.rounded), subLbl);
    }
    // Подсветка активного пресета комплектации (если все опции точно совпадают)
    document.querySelectorAll('#kPresetBar [data-k-preset]').forEach(function(pb) {
      var pk = pb.getAttribute("data-k-preset");
      var isMatch = false;
      if (!k.splitMaterials) {
        if (pk === "standard") isMatch = (k.facade === "egger" && k.counterType === "skif38" && k.hardwareBrand === "firmax" && !k.gola && !k.golaUpper && !k.backlight);
        else if (pk === "optimum") isMatch = (k.facade === "evogloss" && k.counterType === "skif38" && k.hardwareBrand === "firmax" && !!k.gola && !k.golaUpper && !!k.backlight);
        else if (pk === "premium") isMatch = (k.facade === "evosoft" && String(k.counterType).indexOf("compact12") === 0 && k.hardwareBrand === "blum" && !!k.gola && !!k.golaUpper && !!k.backlight);
      }
      pb.classList.toggle("active", isMatch);
    });
    syncWorkshopNotesUI("k", k);
    renderCalcLeadBrief("kitchen");
    recordHistorySnapshot("kitchen", k);
    updateDirtyIndicators();
    saveDraftDebounced();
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

  function renderShelfSplitBarHtml(sp, targetAttr, targetVal) {
    if (!sp || !sp.zones || !sp.zones.shelfItems || !sp.zones.shelfItems.length) return "";
    var mode = sp.shelfSplitMode || "auto";
    var items = sp.zones.shelfItems;
    var chips = items.map(function(it) {
      return '<button type="button" class="w-shelf-chip' + (it.isSplit ? ' on' : '') + '" ' + targetAttr + '="' + targetVal + '" data-ws-toggle="' + it.idx + '" title="' + (it.isSplit ? 'Делится стойкой — нажмите, чтобы сделать цельной' : 'Цельная полка — нажмите, чтобы разделить стойкой') + '">' + esc(it.label) + (it.isSplit ? ' ¦' : '') + '</button>';
    }).join("");
    return '<div class="w-split-bar">' +
      '<span class="wsb-lbl">Стойки полок (' + sp.label + '):</span>' +
      '<button type="button" class="w-shelf-chip act' + (mode === "auto" ? ' sel' : '') + '" ' + targetAttr + '="' + targetVal + '" data-ws-mode="auto" title="Автоматически (>600 мм)">Авто</button>' +
      '<button type="button" class="w-shelf-chip act' + (mode === "all" ? ' sel' : '') + '" ' + targetAttr + '="' + targetVal + '" data-ws-mode="all" title="Разделить все полки">Все</button>' +
      '<button type="button" class="w-shelf-chip act' + (mode === "none" ? ' sel' : '') + '" ' + targetAttr + '="' + targetVal + '" data-ws-mode="none" title="Все полки цельные (без стоек)">Нет</button>' +
      chips +
    '</div>';
  }

  function formatWardrobeModMeta(sp, m) {
    var pos = m.shelfPos || "auto";
    var dt = m.drawerType === "ball" ? "ball" : "firmax";
    var dr = Math.max(0, Math.min(12, Math.floor(Number(m.drawers) || 0)));
    var rd = Math.max(0, Math.min(2, Math.floor(Number(m.rods) || 0)));
    var sh = Math.max(0, Math.min(20, Math.floor(Number(m.shelves) || 0)));
    var underSh = dr > 0 ? Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0))) : 0;
    var metaParts = [];
    if (sp) {
      metaParts.push("проём " + Math.round(sp.clearW) + " мм" + (sp.splitShelves ? (" → " + sp.shelfSplitCols + "×" + Math.round(sp.halfShelfW) + " мм") : ""));
      if (rd > 0) metaParts.push(rd + " шт.");
      if (sh > 0) metaParts.push(sh + " пол." + (rd > 0 ? (pos === "top" ? " (верх)" : (pos === "bottom" ? " (низ)" : " (верх+низ)")) : ""));
      if (underSh > 0) metaParts.push(underSh + " под ящ.");
      if (dr > 0) {
        var gridTxt = sp.drCols > 1 ? (" (" + sp.drRows + " ряд. × " + sp.drCols + ", ш. " + Math.round(sp.drColClearW) + " мм)") : "";
        metaParts.push(dr + " ящ." + gridTxt + " " + (dt === "firmax" ? "Firmax" : "шар."));
      }
      if (sp.zones && sp.zones.stiles.length > 0) {
        metaParts.push("стоек: " + (sp.zones.stiles.length * (sp.shelfSplitCols - 1)));
      }
    }
    return metaParts.join(" · ");
  }

  // Полная пересборка карточек модулей (вызывается ТОЛЬКО при структурных изменениях: +/×/копия/порядок/режим/двери)
  function rebuildWardrobeModulesDom(w, g) {
    var mods = w.modules || [];
    var showHinged = (w.doorKind === "hinged");

    var listHtml = mods.map(function(m, idx) {
      var sp = g.secPlan[idx];
      var pos = m.shelfPos || "auto";
      var dt = m.drawerType === "ball" ? "ball" : "firmax";
      var dr = Math.max(0, Math.min(12, Math.floor(Number(m.drawers) || 0)));
      var drCols = Math.max(1, Math.min(3, Math.floor(Number(m.drawersPerRow) || 1)));
      var underSh = Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0)));
      var rd = Math.max(0, Math.min(2, Math.floor(Number(m.rods) || 0)));
      var sh = Math.max(0, Math.min(20, Math.floor(Number(m.shelves) || 0)));
      var sCols = (Number(m.shelfSplitCols) === 3) ? 3 : 2;
      var dw = Math.max(1, Math.min(4, Math.floor(Number(m.doors) || 1)));
      var mw = Math.round(Number(m.width) || 600);
      var showPos = (rd > 0 && sh > 0);
      var showDrOpts = (dr > 0);
      var hasAnyShelves = (sh > 0 || (dr > 0 && underSh > 0));

      var doorField = showHinged
        ? ('<div class="field"><label>Створок</label><select data-wm-idx="' + idx + '" data-wm-field="doors">' +
           [1, 2, 3, 4].map(function(v) { return '<option value="' + v + '"' + (dw === v ? ' selected' : '') + '>' + v + '</option>'; }).join("") + '</select></div>')
        : '';

      return '<div class="w-mod-card" data-wm-card="' + idx + '">' +
        '<div class="w-mod-head">' +
          '<div class="w-mod-title"><span class="w-mod-badge">М' + (idx + 1) + '</span><span>Модуль ' + (idx + 1) + '</span></div>' +
          '<div class="w-mod-actions">' +
            '<button class="btn btn-sm" type="button" data-wm-move="' + idx + '" data-dir="-1" title="Влево"' + (idx === 0 ? ' disabled' : '') + '>←</button>' +
            '<button class="btn btn-sm" type="button" data-wm-move="' + idx + '" data-dir="1" title="Вправо"' + (idx === mods.length - 1 ? ' disabled' : '') + '>→</button>' +
            '<button class="btn btn-sm" type="button" data-wm-dup="' + idx + '" title="Дублировать модуль">Копия</button>' +
            '<button class="btn btn-sm btn-danger" type="button" data-wm-del="' + idx + '" title="Удалить модуль"' + (mods.length <= 1 ? ' disabled' : '') + '>×</button>' +
          '</div>' +
        '</div>' +
        '<div class="w-mod-grid">' +
          '<div class="field"><label>Ширина (мм)</label><input type="number" inputmode="numeric" min="250" max="2000" step="10" data-wm-idx="' + idx + '" data-wm-field="width" value="' + mw + '"></div>' +
          doorField +
          '<div class="field"><label>Штанг</label><select data-wm-idx="' + idx + '" data-wm-field="rods">' +
            '<option value="0"' + (rd === 0 ? ' selected' : '') + '>Нет</option>' +
            '<option value="1"' + (rd === 1 ? ' selected' : '') + '>1 штанга</option>' +
            '<option value="2"' + (rd === 2 ? ' selected' : '') + '>2 штанги</option></select></div>' +
          '<div class="field"><label>Полок</label><input type="number" inputmode="numeric" min="0" max="20" step="1" data-wm-idx="' + idx + '" data-wm-field="shelves" value="' + sh + '"></div>' +
          '<div class="field" data-wm-pos-wrap="' + idx + '" style="display:' + (showPos ? 'flex' : 'none') + ';"><label>Где полки</label><select data-wm-idx="' + idx + '" data-wm-field="shelfPos">' +
            '<option value="auto"' + (pos === "auto" ? ' selected' : '') + '>Авто</option>' +
            '<option value="top"' + (pos === "top" ? ' selected' : '') + '>Сверху</option>' +
            '<option value="bottom"' + (pos === "bottom" ? ' selected' : '') + '>Снизу</option>' +
            '<option value="both"' + (pos === "both" ? ' selected' : '') + '>Св.+сн.</option></select></div>' +
          '<div class="field"><label>Ящиков</label><input type="number" inputmode="numeric" min="0" max="12" step="1" data-wm-idx="' + idx + '" data-wm-field="drawers" value="' + dr + '"></div>' +
          '<div class="field" data-wm-drcols-wrap="' + idx + '" style="display:' + (showDrOpts ? 'flex' : 'none') + ';"><label>Ящ. в ряду</label><select data-wm-idx="' + idx + '" data-wm-field="drawersPerRow">' +
            '<option value="1"' + (drCols === 1 ? ' selected' : '') + '>1 в ряду</option>' +
            '<option value="2"' + (drCols === 2 ? ' selected' : '') + '>2 в ряду</option>' +
            '<option value="3"' + (drCols === 3 ? ' selected' : '') + '>3 в ряду</option></select></div>' +
          '<div class="field" data-wm-under-wrap="' + idx + '" style="display:' + (showDrOpts ? 'flex' : 'none') + ';"><label>Полок под ящ.</label><input type="number" inputmode="numeric" min="0" max="6" step="1" data-wm-idx="' + idx + '" data-wm-field="shelvesUnderDrawers" value="' + underSh + '"></div>' +
          '<div class="field" data-wm-drtype-wrap="' + idx + '" style="display:' + (showDrOpts ? 'flex' : 'none') + ';"><label>Тип ящиков</label><select data-wm-idx="' + idx + '" data-wm-field="drawerType">' +
            '<option value="firmax"' + (dt === "firmax" ? ' selected' : '') + '>Firmax</option>' +
            '<option value="ball"' + (dt === "ball" ? ' selected' : '') + '>Шарик.</option></select></div>' +
          '<div class="field" data-wm-scols-wrap="' + idx + '" style="display:' + (hasAnyShelves ? 'flex' : 'none') + ';"><label>Деление</label><select data-wm-idx="' + idx + '" data-wm-field="shelfSplitCols">' +
            '<option value="2"' + (sCols === 2 ? ' selected' : '') + '>1 стойка (на 2)</option>' +
            '<option value="3"' + (sCols === 3 ? ' selected' : '') + '>2 стойки (на 3)</option></select></div>' +
        '</div>' +
        '<div data-wm-splits-wrap="' + idx + '">' + renderShelfSplitBarHtml(sp, "data-wm-split-idx", idx) + '</div>' +
        '<div class="w-mod-meta' + (sp && sp.splitShelves ? ' split' : '') + '" data-wm-meta="' + idx + '">' + esc(formatWardrobeModMeta(sp, m)) + '</div>' +
      '</div>';
    }).join("");

    document.getElementById("wModulesList").innerHTML = listHtml;
  }

  // Лёгкое обновление модулей без пересборки DOM (сохраняет фокус, курсор и клавиатуру на телефоне!)
  function updateWardrobeModulesMeta(w, g) {
    var mods = w.modules || [];
    var sumW = mods.reduce(function(s, m) { return s + (Math.round(Number(m.width) || 0)); }, 0);
    var targetW = Math.max(300, Number(w.width) || sumW || 2000);
    var diff = targetW - sumW;
    document.getElementById("wModStat").textContent = sumW + " / " + targetW + " мм (" + (diff === 0 ? "ровно" : (diff > 0 ? "остаток " + diff + " мм" : "перебор " + Math.abs(diff) + " мм")) + ")";
    var bar = document.getElementById("wModBar");
    bar.style.width = Math.min(100, Math.round((sumW / Math.max(1, targetW)) * 100)) + "%";
    bar.className = "bar-fill" + (diff < 0 ? " err" : (diff > 0 ? " warn" : ""));

    var showHinged = (w.doorKind === "hinged");
    document.getElementById("wSlidingDoorsRow").style.display = showHinged ? "none" : "flex";
    if (!showHinged) setValIfIdle("wSlidingDoors", Number(w.doors) || 2);

    var listEl = document.getElementById("wModulesList");
    mods.forEach(function(m, idx) {
      var sp = g.secPlan[idx];
      var rd = Math.max(0, Math.min(2, Math.floor(Number(m.rods) || 0)));
      var sh = Math.max(0, Math.min(20, Math.floor(Number(m.shelves) || 0)));
      var dr = Math.max(0, Math.min(12, Math.floor(Number(m.drawers) || 0)));
      var underSh = Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0)));
      var posWrap = listEl.querySelector('[data-wm-pos-wrap="' + idx + '"]');
      if (posWrap) posWrap.style.display = (rd > 0 && sh > 0) ? "flex" : "none";
      var drColsWrap = listEl.querySelector('[data-wm-drcols-wrap="' + idx + '"]');
      if (drColsWrap) drColsWrap.style.display = (dr > 0) ? "flex" : "none";
      var underWrap = listEl.querySelector('[data-wm-under-wrap="' + idx + '"]');
      if (underWrap) underWrap.style.display = (dr > 0) ? "flex" : "none";
      var drTypeWrap = listEl.querySelector('[data-wm-drtype-wrap="' + idx + '"]');
      if (drTypeWrap) drTypeWrap.style.display = (dr > 0) ? "flex" : "none";
      var scolsWrap = listEl.querySelector('[data-wm-scols-wrap="' + idx + '"]');
      if (scolsWrap) scolsWrap.style.display = (sh > 0 || (dr > 0 && underSh > 0)) ? "flex" : "none";
      var splitsWrap = listEl.querySelector('[data-wm-splits-wrap="' + idx + '"]');
      if (splitsWrap) splitsWrap.innerHTML = renderShelfSplitBarHtml(sp, "data-wm-split-idx", idx);
      var metaEl = listEl.querySelector('[data-wm-meta="' + idx + '"]');
      if (metaEl) {
        metaEl.textContent = formatWardrobeModMeta(sp, m);
        metaEl.className = "w-mod-meta" + (sp && sp.splitShelves ? " split" : "");
      }
    });

    var totDrTxt = [];
    if (g.dFirmaxTotal > 0) totDrTxt.push(g.dFirmaxTotal + " Firmax");
    if (g.dBallTotal > 0) totDrTxt.push(g.dBallTotal + " шарик.");
    document.getElementById("wModTotalsLine").textContent =
      "Итого по модулям: " + g.sec + " корп. (" + g.W + " мм) · " + g.doors + " дв. · " +
      g.rods + " шт. · " + g.shelfLevels + " пол. (" + g.totalShelfParts + " дет.)" +
      (totDrTxt.length ? (" · ящики: " + totDrTxt.join(", ")) : " · без ящиков");
  }

  function updateWardrobeOutputs(w) {
    var r = calcWardrobe(w);
    var g = r.geo;

    if (g.isModular) {
      updateWardrobeModulesMeta(w, g);
    } else {
      var sBox = document.getElementById("wSingleShelfSplitBox");
      if (sBox) {
        var bars = g.secPlan.map(function(sp) { return renderShelfSplitBarHtml(sp, "data-ws-sec", sp.idx); }).filter(Boolean);
        sBox.innerHTML = bars.join("");
      }
    }

    document.getElementById("wEffHeight").value = r.effH + " мм";
    document.getElementById("wMainHeight").value = r.mainH + " мм";
    var sumParts = [];
    if (g.isModular) {
      sumParts.push("Модульный шкаф: " + g.sec + " отд. корпусов (" + g.secPlan.map(function(sp) { return sp.wMm; }).join(" + ") + " = " + g.W + " мм)");
      if (w.build === "builtin") sumParts.push("каждый модуль с собственными стенками");
    } else if (g.hasAnt) {
      sumParts.push("Осн. корпус: " + g.mainH + " мм + антресоль (отд. корпус): " + g.antH + " мм");
    } else {
      sumParts.push("Один корпус: " + g.mainH + " мм (без антресоли)");
    }
    if (g.hasAnt && g.isModular) {
      sumParts.push(g.antModular ? ("Антресоли: " + g.sec + " отд. мод. по " + g.antH + " мм") : ("Антресоль: общая " + g.W + "×" + g.antH + " мм"));
    }
    if (g.splitShelves) {
      sumParts.push("Полки разделены стойками (всего " + g.totalShelfParts + " дет., +" + g.totalStilesCount + " стоек)");
    }
    sumParts.push(getPlinthModeRu(g.plinthMode, g.plinthH));
    document.getElementById("wGeoSummary").textContent = sumParts.join(" · ");

    document.getElementById("wAlertsBox").innerHTML = (r.warnings || []).map(function(wr) {
      return '<div class="alert-item ' + wr.level + '">' + esc(wr.text) + '</div>';
    }).join("");
    document.getElementById("wManualNote").style.display = r.manualFacade ? "block" : "none";
    document.getElementById("wTotalVal").textContent = fmt(r.rounded);
    document.getElementById("wExactText").textContent = "точно: " + fmt(r.exact) + " · " + r.mountNote;
    var wExBadge = document.getElementById("wExtrasBadge");
    if (wExBadge) {
      var wExP = [];
      if (r.deliverySum > 0) wExP.push("Дост.");
      var wExC = (w.customExtras || []).length;
      if (wExC > 0) wExP.push("+" + wExC + " доп.");
      if (w.mountMode === "include_10" || w.mountMode === "include_fix") wExP.push("Монтаж вкл.");
      else if (w.mountMode === "none") wExP.push("Без монтажа");
      var wExOn = (r.deliverySum > 0 || wExC > 0 || w.mountMode !== "separate_10");
      wExBadge.textContent = wExP.length ? wExP.join(" · ") : "Монтаж +10%";
      wExBadge.className = "acc-badge" + (wExOn ? " on" : "");
    }
    var wCutB = document.getElementById("wCutMapsBadge");
    if (wCutB && r.cutGroups) {
      var totShC = r.cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0);
      var totPtC = r.cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0);
      wCutB.textContent = totShC + " л. · " + totPtC + " дет.";
      wCutB.className = "acc-badge on";
    }
    document.getElementById("wEstimateBody").innerHTML = r.lines.map(function(l) {
      var isSub = l.name.indexOf("↳") === 0;
      var isZero = (!isSub && Number(l.sum) === 0);
      var trCls = isSub ? ' class="est-sub-row"' : (isZero ? ' class="est-zero-row"' : '');
      return '<tr' + trCls + (isSub ? ' style="color:#475569;font-size:11.5px;background:#f8fafc;"' : '') + '><td>' + esc(l.name) + '</td><td class="num">' + esc(l.qty) + '</td><td class="num">' + (isSub ? '—' : fmt(l.sum)) + '</td></tr>';
    }).join("") + '<tr style="font-weight:800;background:#ecfdf5;"><td>Итого (округл. мебели + точные допы)</td><td class="num"></td><td class="num">' + fmt(r.rounded) + '</td></tr>';

    setValIfIdle("wCutKerf", r.kerf);
    setValIfIdle("wCutTrim", r.trim);
    document.getElementById("wCutGrainMode").value = r.grainMode;
    document.getElementById("wUseCutInPrice").checked = !!r.useCutInPrice;

    renderWardrobeSvg(w, r);
    renderWardrobeCutting(w, r);
    renderWardrobePrintHeader(w, r);
    updateWardrobeMobileSummaries(w, r);
    if (state.mode === "wardrobe") {
      updateMobileStickyBar(fmt(r.rounded), r.geo.W + "×" + r.effH + " мм ▾");
    }
    renderCalcLeadBrief("wardrobe");
    recordHistorySnapshot("wardrobe", w);
    updateDirtyIndicators();
    saveDraftDebounced();
  }

  function renderWardrobe(rebuildMods) {
    refreshDynamicPriceLabels();
    var w = normalizeWardrobe(state.curW);
    if (!Array.isArray(w.modules)) w.modules = [];
    if (w.antresolModular == null) w.antresolModular = true;
    if (!w.shelfWithRods) w.shelfWithRods = "no_rods";
    if (!w.drawerSection) w.drawerSection = "auto";
    if (w.modular && !w.modules.length) w.modules = convertSingleToModules(w);

    setValIfIdle("wName", w.name || "");
    document.getElementById("wDoorKind").value = w.doorKind;
    document.getElementById("wBuild").value = w.build;
    setValIfIdle("wWidth", w.width);
    setValIfIdle("wHeight", w.height);
    setValIfIdle("wDepth", w.depth);

    var curPlinthMode = w.plinthMode || ((w.build === "builtin") ? "no_plinth_no_bottom" : "no_plinth_bottom");
    var curPlinthH = Math.max(30, Math.min(250, Math.round(Number(w.plinthHeight) || 100)));
    var wPmEl = document.getElementById("wPlinthMode"); if (wPmEl) wPmEl.value = curPlinthMode;
    var wPpWrap = document.getElementById("wPlinthPresetWrap"), wPhWrap = document.getElementById("wPlinthHWrap");
    if (wPpWrap) wPpWrap.style.display = (curPlinthMode === "with_plinth") ? "flex" : "none";
    if (wPhWrap) wPhWrap.style.display = (curPlinthMode === "with_plinth") ? "flex" : "none";
    var wPpEl = document.getElementById("wPlinthPreset"); if (wPpEl) wPpEl.value = W_PLINTH_PRESETS.indexOf(curPlinthH) >= 0 ? String(curPlinthH) : "custom";
    setValIfIdle("wPlinthH", curPlinthH);
    var curAntH = Number(w.antresolHeight) || 450;
    document.getElementById("wStretch").checked = !!w.stretch;
    document.getElementById("wAntresol").checked = !!w.antresol;
    document.getElementById("wAntresolCfg").style.display = w.antresol ? "flex" : "none";
    setValIfIdle("wAntresolH", curAntH);
    document.getElementById("wAntresolPreset").value = W_ANT_PRESETS.indexOf(curAntH) >= 0 ? String(curAntH) : "custom";

    document.getElementById("wSameColor").checked = !!w.sameColor;
    document.getElementById("wHdf").checked = !!w.hdf;
    document.getElementById("wBodyMat").value = w.bodyMat;
    document.getElementById("wFacadeMat").value = w.facadeMat;
    setValIfIdle("wWaste", w.waste);
    populateDeliverySelect("wDeliveryCity", w.deliveryCity || "", true);
    document.getElementById("wDeliveryCustomWrap").style.display = (w.deliveryCity === "__custom__") ? "flex" : "none";
    setValIfIdle("wDeliveryCustom", Number(w.deliveryCustom) || 0);
    if (!document.getElementById("wWorkPresetSelect").options.length) populateExtraWorksSelect("wWorkPresetSelect");
    document.getElementById("wMountMode").value = w.mountMode || "separate_10";
    document.getElementById("wMountFixWrap").style.display = w.mountMode === "include_fix" ? "flex" : "none";
    setValIfIdle("wMountFix", Number(w.mountFix) || 10000);
    renderExtrasListDom("wExtrasList", w.customExtras, "w");

    var isMod = !!w.modular;
    document.getElementById("wModular").checked = isMod;
    document.getElementById("wAntresolModularWrap").style.display = (isMod && w.antresol) ? "inline-flex" : "none";
    document.getElementById("wAntresolModular").checked = w.antresolModular !== false;
    document.getElementById("wSingleFillWrap").style.display = isMod ? "none" : "block";
    document.getElementById("wModularWrap").style.display = isMod ? "block" : "none";
    document.getElementById("wModeHint").textContent = isMod
      ? "Модульный режим: каждый модуль имеет свои боковины (16 мм), дно и крышку. Полки можно оставлять в любом модуле со штангами и ящиками."
      : "Единый корпус с общими перегородками. Нажмите «Разбить на модули», чтобы задать независимые корпуса, полки и ящики.";

    if (!isMod) {
      setValIfIdle("wSections", w.sections);
      setValIfIdle("wDoors", w.doors);
      setValIfIdle("wRods", w.rods);
      setValIfIdle("wShelves", w.shelves);
      setValIfIdle("wDrawersBall", w.drawersBall);
      setValIfIdle("wDrawersFirmax", w.drawersFirmax);
      document.getElementById("wDrawersPerRow").value = String(w.drawersPerRow || 1);
      setValIfIdle("wShelvesUnderDrawers", w.shelvesUnderDrawers || 0);
      document.getElementById("wShelfSplitCols").value = String(w.shelfSplitCols || 2);
      document.getElementById("wShelfWithRods").value = w.shelfWithRods || "no_rods";
      var secCnt = Math.max(1, Math.min(8, Math.floor(Number(w.sections) || 3)));
      var dsEl = document.getElementById("wDrawerSection");
      if (dsEl.getAttribute("data-sec-cnt") !== String(secCnt)) {
        var optsDs = '<option value="auto">Авто</option>';
        for (var si = 1; si <= secCnt; si++) optsDs += '<option value="' + si + '">Секция ' + si + '</option>';
        dsEl.innerHTML = optsDs;
        dsEl.setAttribute("data-sec-cnt", String(secCnt));
      }
      dsEl.value = (w.drawerSection && Number(w.drawerSection) <= secCnt) ? String(w.drawerSection) : "auto";
    } else {
      var listEl = document.getElementById("wModulesList");
      var needRebuild = (rebuildMods === true) ||
        (listEl.children.length !== w.modules.length) ||
        (listEl.getAttribute("data-door-kind") !== w.doorKind) ||
        (listEl.getAttribute("data-proj-id") !== (w.id || ""));
      if (needRebuild) {
        var gPre = wardrobeGeo(w);
        rebuildWardrobeModulesDom(w, gPre);
        listEl.setAttribute("data-door-kind", w.doorKind);
        listEl.setAttribute("data-proj-id", w.id || "");
      }
    }

    syncWorkshopNotesUI("w", w);
    updateWardrobeOutputs(w);
  }

  var armedDeleteProjId = null;

  function getProjectSearchHaystack(p) {
    var parts = [String(p.name || ""), String(p.workshopNotes || "")];
    if (p.leadId && typeof getLeadById === "function") {
      var ld = getLeadById(p.leadId);
      if (ld) parts.push(ld.clientName || "", ld.phone || "", ld.address || "");
    }
    return parts.join(" ").toLowerCase();
  }

  function renderProjects() {
    updateSyncUI();
    ["All", "Templates", "Kitchen", "Wardrobe", "Cabinet", "Installation", "Workzone"].forEach(function(k) {
      var btn = document.getElementById("pFilter" + k);
      if (btn) btn.classList.toggle("btn-primary", state.projFilter === k.toLowerCase());
    });
    var qEl = document.getElementById("pSearchInput");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var sortEl = document.getElementById("pSortSelect");
    var sortBy = sortEl ? sortEl.value : "updated_desc";
    var allNonLead = state.projects.filter(function(p) { return p.kind !== "lead"; });
    var list = allNonLead.filter(function(p) {
      if (state.projFilter === "templates") { if (!p.isTemplate) return false; }
      else if (state.projFilter !== "all" && p.kind !== state.projFilter) return false;
      if (q && getProjectSearchHaystack(p).indexOf(q) < 0) return false;
      return true;
    }).slice();
    list.sort(function(a, b) {
      var ta = a.isTemplate ? 1 : 0, tb = b.isTemplate ? 1 : 0;
      if (ta !== tb && sortBy === "updated_desc") return tb - ta;
      if (sortBy === "name_asc") return String(a.name || "").localeCompare(String(b.name || ""), "ru");
      if (sortBy === "sum_desc") return calcProjectSum(b) - calcProjectSum(a);
      if (sortBy === "sum_asc") return calcProjectSum(a) - calcProjectSum(b);
      return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0);
    });
    var cntPill = document.getElementById("projCountPill");
    if (cntPill) {
      cntPill.textContent = (list.length === allNonLead.length) ? String(allNonLead.length) : (list.length + " из " + allNonLead.length);
    }
    if (armedDeleteProjId && !list.some(function(p) { return p.id === armedDeleteProjId; })) {
      armedDeleteProjId = null;
    }
    compareSelectedIds = (compareSelectedIds || []).filter(function(cid) {
      return state.projects.some(function(p) { return p.id === cid && p.kind !== "lead"; });
    });
    updateCompareButtonUI();
    document.getElementById("projList").innerHTML = list.map(function(p) {
      var sum = calcProjectSum(p);
      var ldRef = (p.leadId && typeof getLeadById === "function") ? getLeadById(p.leadId) : null;
      var metaParts = [];
      if (p.isTemplate) metaParts.push("★ шаблон");
      if (ldRef && ldRef.clientName) metaParts.push("клиент: " + ldRef.clientName);
      if (p.updatedAt && Number(p.updatedAt) > 1000) metaParts.push(formatShortTime(Number(p.updatedAt)));
      else if (!p.isTemplate) metaParts.push("базовый");
      var upd = '<div class="proj-meta">' + esc(metaParts.join(" · ")) + '</div>';
      var wnPreview = String(p.workshopNotes || "").trim();
      var wnHtml = wnPreview ? ('<div class="proj-wn-note">📝 ' + esc(wnPreview.length > 72 ? (wnPreview.slice(0, 72) + "…") : wnPreview) + '</div>') : '';
      var isArmed = (armedDeleteProjId === p.id);
      var isCmp = compareSelectedIds.indexOf(p.id) >= 0;
      var delCtrl = isArmed
        ? ('<span class="oui-del-confirm-pill" role="group" aria-label="Подтверждение удаления">' +
            '<button class="oui-del-confirm-btn" data-del-confirm-id="' + p.id + '" type="button">Удалить?</button>' +
            '<button class="oui-del-cancel-btn" data-del-cancel-id="' + p.id + '" type="button" title="Отмена">Отмена</button>' +
          '</span>')
        : ('<button class="btn btn-sm btn-danger" data-del-arm-id="' + p.id + '" type="button">Удалить</button>');
      return '<div class="proj-card' + (isArmed ? ' oui-armed' : '') + (isCmp ? ' cmp-selected' : '') + (p.isTemplate ? ' is-template' : '') + '">' +
        '<div class="head">' +
          '<label class="proj-cmp-chk" title="Выбрать для сравнения (2–3) или комплектного КП (2+)"><input type="checkbox" data-cmp-id="' + esc(p.id) + '"' + (isCmp ? ' checked' : '') + '><span>' + esc(p.name) + '</span></label>' +
          '<span class="pill ' + (p.kind === "kitchen" ? "blue" : (p.kind === "cabinet" ? "indigo" : (p.kind === "installation" ? "teal" : (p.kind === "workzone" ? "amber" : "ok")))) + '">' + (p.kind === "kitchen" ? "Кухня" : (p.kind === "cabinet" ? "Тумба" : (p.kind === "installation" ? "Инст." : (p.kind === "workzone" ? "Раб. зона" : "Шкаф")))) + '</span>' +
        '</div>' +
        '<div style="font-size:18px;font-weight:800;">' + fmt(sum) + '</div>' + upd + wnHtml +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;"><button class="btn btn-sm btn-primary" data-open-id="' + p.id + '" type="button">Открыть</button><button class="btn btn-sm" data-dup-id="' + p.id + '" type="button">Копия</button><button class="btn btn-sm' + (p.isTemplate ? ' btn-primary' : '') + '" data-tpl-id="' + p.id + '" type="button" title="' + (p.isTemplate ? 'Убрать из шаблонов' : 'Закрепить как шаблон вверху списка') + '">' + (p.isTemplate ? '★' : '☆') + '</button><span class="oui-del-wrap">' + delCtrl + '</span></div>' +
      '</div>';
    }).join("") || '<div class="notice">Подходящих проектов не найдено.</div>';
  }

  function filterPriceRows(containerId, query) {
    var box = document.getElementById(containerId);
    if (!box) return;
    var q = String(query || "").trim().toLowerCase();
    box.querySelectorAll("tbody tr").forEach(function(tr) {
      if (!q) { tr.style.display = ""; return; }
      var txt = (tr.textContent || "").toLowerCase();
      tr.style.display = txt.indexOf(q) >= 0 ? "" : "none";
    });
  }

  function renderPrices() {
    var kp = state.prices.kitchen;
    var prevKSearch = (document.getElementById("prKitchenSearch") || {}).value || "";
    var prevWSearch = (document.getElementById("prWardrobeSearch") || {}).value || "";
    var kHtml = '<div class="row no-print" style="margin-bottom:8px;"><div class="field"><input type="search" id="prKitchenSearch" placeholder="Поиск по прайсу кухонь (например: H-600, Blum, Gola, стекло, сушка)..." value="' + esc(prevKSearch) + '" autocomplete="off"></div></div><div class="price-grid">';
    ["egger", "evogloss", "evosoft"].forEach(function(fac) {
      kHtml += '<div class="card" style="margin-bottom:0;"><h3>' + FACADE_NAMES[fac] + '</h3><table><thead><tr><th>Модуль / размер</th><th class="num">₽</th></tr></thead><tbody>';
      ["H", "U", "B", "B9", "G", "G9"].forEach(function(grp) {
        Object.keys(kp[fac][grp]).sort(function(a, b) { return Number(a) - Number(b); }).forEach(function(sz) {
          kHtml += '<tr><td>' + grp + '-' + sz + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pg="' + grp + '" data-pk="' + sz + '" value="' + kp[fac][grp][sz] + '"></td></tr>';
        });
      });
      var thickLbl = fac === "egger" ? "16 мм" : "18 мм";
      var defPanel = fac === "egger" ? 2000 : (fac === "evogloss" ? 3000 : 4000);
      ["P_DX_24", "P_DX_27", "P_600_24", "P_600_27", "XL_24", "XL_27"].forEach(function(key) {
        kHtml += '<tr><td>' + key + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pk="' + key + '" value="' + kp[fac][key] + '"></td></tr>';
      });
      kHtml += '<tr style="background:#eff6ff;"><td><strong>Планка/бок. ₽/м² (' + thickLbl + ')</strong></td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pk="panelM2" value="' + (kp[fac].panelM2 != null ? kp[fac].panelM2 : defPanel) + '"></td></tr>';
      kHtml += '</tbody></table></div>';
    });
    var exLabels = {
      film_plain_m2: "Фасады плёнка б/ф (+к Эвоглосс, ₽/м²)",
      film_milled_m2: "Фасады плёнка фр. (+к Эвоглосс, ₽/м²)",
      enamel_plain_m2: "Фасады эмаль б/ф (+к Эвоглосс, ₽/м²)",
      enamel_milled_m2: "Фасады эмаль фр. (+к Эвоглосс, ₽/м²)",
      film_panel_m2: "Планка/бок. плёнка 18 мм (₽/м²)",
      enamel_panel_m2: "Планка/бок. эмаль 18 мм (₽/м²)",
      drawerFirmax: "Ящик Firmax (₽/шт)",
      drawerBlum: "Ящик Blum (₽/шт)",
      hingeFirmax: "Петля глухих фасадов Firmax (₽/шт)",
      hingeBlum: "Петля глухих фасадов Blum (₽/шт)",
      bottle: "Механизм бутылочницы (₽)",
      golaPerM: "Профиль Gola низ (₽/м)",
      golaUpperPerM: "Профиль Gola верхние базы (₽/м)",
      golaVertPerM: "Верт. Gola ХЛ (₽/м)",
      backlightPerM: "Подсветка (₽/м)",
      aventosOrig: "Авентос оригинал (₽)",
      aventosAnalog: "Авентос аналог (₽)",
      top1500: "Столешница «Скиф» 38 мм 1.5 м (₽)",
      top3000: "Столешница «Скиф» 38 мм 3.0 м (₽)",
      top4200: "Столешница «Скиф» 38 мм 4.2 м (₽)",
      slotex38_e0_1500: "Slotex E0 (38 мм) — 1.5 м (₽)", slotex38_e0_3000: "Slotex E0 (38 мм) — 3.0 м (₽)", slotex38_e0_4200: "Slotex E0 (38 мм) — 4.2 м (₽)",
      slotex38_e1_1500: "Slotex E1 (38 мм) — 1.5 м (₽)", slotex38_e1_3000: "Slotex E1 (38 мм) — 3.0 м (₽)", slotex38_e1_4200: "Slotex E1 (38 мм) — 4.2 м (₽)",
      slotex38_e2_1500: "Slotex E2 (38 мм) — 1.5 м (₽)", slotex38_e2_3000: "Slotex E2 (38 мм) — 3.0 м (₽)", slotex38_e2_4200: "Slotex E2 (38 мм) — 4.2 м (₽)",
      slotex38_e3_1500: "Slotex E3 (38 мм) — 1.5 м (₽)", slotex38_e3_3000: "Slotex E3 (38 мм) — 3.0 м (₽)", slotex38_e3_4200: "Slotex E3 (38 мм) — 4.2 м (₽)",
      formstyle38_1500: "Form & Style (38 мм) — 1.5 м (₽)", formstyle38_3000: "Form & Style (38 мм) — 3.0 м (₽)", formstyle38_4200: "Form & Style (38 мм) — 4.2 м (₽)",
      c12_e1_3050x1320: "Компакт 12 Slotex E1 — 3050×1320 (лист)", c12_e1_3050x650: "Компакт 12 Slotex E1 — 3050×650",
      c12_e1_1520x1320: "Компакт 12 Slotex E1 — 1520×1320", c12_e1_1520x650: "Компакт 12 Slotex E1 — 1520×650",
      c12_e1_4200x1320: "Компакт 12 Slotex E1 — 4200×1320 (лист)", c12_e1_4200x650: "Компакт 12 Slotex E1 — 4200×650",
      c12_e1_2100x1320: "Компакт 12 Slotex E1 — 2100×1320", c12_e1_2100x650: "Компакт 12 Slotex E1 — 2100×650",
      c12_e2_3050x1320: "Компакт 12 Slotex E2 — 3050×1320 (лист)", c12_e2_3050x650: "Компакт 12 Slotex E2 — 3050×650",
      c12_e2_1520x1320: "Компакт 12 Slotex E2 — 1520×1320", c12_e2_1520x650: "Компакт 12 Slotex E2 — 1520×650",
      c12_e2_4200x1320: "Компакт 12 Slotex E2 — 4200×1320 (лист)", c12_e2_4200x650: "Компакт 12 Slotex E2 — 4200×650",
      c12_e2_2100x1320: "Компакт 12 Slotex E2 — 2100×1320", c12_e2_2100x650: "Компакт 12 Slotex E2 — 2100×650",
      c12_e3_3050x1320: "Компакт 12 Slotex E3 — 3050×1320 (лист)", c12_e3_3050x650: "Компакт 12 Slotex E3 — 3050×650",
      c12_e3_1520x1320: "Компакт 12 Slotex E3 — 1520×1320", c12_e3_1520x650: "Компакт 12 Slotex E3 — 1520×650",
      c12_e3_4200x1320: "Компакт 12 Slotex E3 — 4200×1320 (лист)", c12_e3_4200x650: "Компакт 12 Slotex E3 — 4200×650",
      c12_e3_2100x1320: "Компакт 12 Slotex E3 — 2100×1320", c12_e3_2100x650: "Компакт 12 Slotex E3 — 2100×650",
      c12_fs_3050x1320: "Компакт 12 Form & Style — 3050×1320 (лист)", c12_fs_3050x650: "Компакт 12 Form & Style — 3050×650",
      c12_fs_1520x1320: "Компакт 12 Form & Style — 1520×1320", c12_fs_1520x650: "Компакт 12 Form & Style — 1520×650",
      c12_fs_4200x1320: "Компакт 12 Form & Style — 4200×1320 (лист)", c12_fs_4200x650: "Компакт 12 Form & Style — 4200×650",
      c12_fs_2100x1320: "Компакт 12 Form & Style — 2100×1320", c12_fs_2100x650: "Компакт 12 Form & Style — 2100×650",
      stonePerM: "Искусственный камень (₽/м)",
      panel1500: "Стеновая панель 1.5 м (₽)",
      panel3000: "Стеновая панель 3.0 м (₽)",
      panel4200: "Стеновая панель 4.2 м (₽)",
      glassPlainM2: "Стекло обычное/тонир. в профиле (₽/м²)",
      glassRibM2: "Стекло рифлёное в профиле (₽/м²)",
      glassProfilePerM: "Металл. профиль витрин (₽/м периметра)",
      glassHingeBlack: "Чёрные петли для стекла (₽/шт)",
      glassLedPerM: "Подсветка в стекл. шкафах (₽/м)",
      penalGlassSideBase: "Корпус бокового стекл. пенала 200–400 (₽)",
      dryerUp500: "Сушка в верхний модуль 500 мм (₽)",
      dryerUp600: "Сушка в верхний модуль 600 мм (₽)",
      dryerUp700: "Сушка в верхний модуль 700 мм (₽)",
      dryerUp800: "Сушка в верхний модуль 800 мм (₽)",
      dryerUp900: "Сушка в верхний модуль 900 мм (₽)",
      dryerLow500: "Сушка в нижний ящик 500 мм (₽)",
      dryerLow600: "Сушка в нижний ящик 600 мм (₽)",
      dryerLow700: "Сушка в нижний ящик 700 мм (₽)",
      dryerLow800: "Сушка в нижний ящик 800 мм (₽)",
      dryerLow900: "Сушка в нижний ящик 900 мм (₽)"
    };
    kHtml += '<div class="card" style="margin-bottom:0;"><h3>Эмаль, плёнка, допы и столешницы</h3><table><thead><tr><th>Позиция</th><th class="num">₽</th></tr></thead><tbody>';
    Object.keys(exLabels).forEach(function(key) {
      var val = kp.extras[key] != null ? kp.extras[key] : 0;
      kHtml += '<tr' + (key.indexOf("_m2") > 0 ? ' style="background:#eff6ff;"' : '') + '><td>' + exLabels[key] + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="extras" data-pk="' + key + '" value="' + val + '"></td></tr>';
    });
    kHtml += '</tbody></table></div></div>';
    document.getElementById("prKitchenBox").innerHTML = kHtml;
    if (prevKSearch) filterPriceRows("prKitchenBox", prevKSearch);

    var wp = state.prices.wardrobe;
    var wLabels = {
      uvadrev_plain: "ЛДСП Увадрев однотонный (₽/лист)",
      uvadrev_wood: "ЛДСП Увадрев дерево (₽/лист)",
      egger_plain: "ЛДСП Эггер однотонный (₽/лист)",
      egger_wood: "ЛДСП Эггер дерево (₽/лист)",
      sheetAreaUvadrev: "Площадь листа Увадрев (м²)",
      sheetAreaEgger: "Площадь листа Эггер (м²)",
      sheetLUvadrev: "Длина листа Увадрев (мм)",
      sheetWUvadrev: "Ширина листа Увадрев (мм)",
      sheetLEgger: "Длина листа Эггер (мм)",
      sheetWEgger: "Ширина листа Эггер (мм)",
      film_plain: "Фасад плёнка без фрезеровки (₽/м²)",
      film_milled: "Фасад плёнка с фрезеровкой (₽/м²)",
      enamel_plain: "Фасад эмаль без фрезеровки (₽/м²)",
      enamel_milled: "Фасад эмаль с фрезеровкой (₽/м²)",
      glass_plain: "Фасад стекло в профиле (₽/м²)",
      glass_rib: "Фасад рифлёное стекло (₽/м²)",
      profilePerM: "Металлический профиль стекла (₽/м)",
      slidingLdspExtra: "Система купе для ЛДСП (₽/м²)",
      mirror_sliding: "Двери купе зеркало (₽/м²)",
      hingeLdsp: "Петля для ЛДСП (₽/шт)",
      hingeGlass: "Петля для стекла (₽/шт)",
      drawerBall: "Ящик шариковый (₽/шт)",
      drawerFirmax: "Ящик Firmax скрыт. монтажа (₽/шт)",
      pushToOpen: "Толкатель Push-to-Open (₽/шт)",
      hdfPerM2: "Задняя стенка ХДФ (₽/м²)"
    };
    var wHtml = '<div class="row no-print" style="margin-bottom:8px;"><div class="field"><input type="search" id="prWardrobeSearch" placeholder="Поиск по прайсу шкафов (например: Эггер, зеркало, петли, ящик)..." value="' + esc(prevWSearch) + '" autocomplete="off"></div></div><table><thead><tr><th>Позиция (шкафы)</th><th class="num">Значение / ₽</th></tr></thead><tbody>';
    Object.keys(wp).forEach(function(key) {
      wHtml += '<tr><td>' + esc(wLabels[key] || key) + '</td><td class="num"><input type="number" step="0.01" style="width:120px;text-align:right;" data-pg="wardrobe" data-pk="' + key + '" value="' + wp[key] + '"></td></tr>';
    });
    document.getElementById("prWardrobeBox").innerHTML = wHtml + '</tbody></table>';
    if (prevWSearch) filterPriceRows("prWardrobeBox", prevWSearch);
    renderDeliveryPrices();
    renderWorksPrices();
  }

  function renderDeliveryPrices() {
    var box = document.getElementById("prDeliveryBox");
    if (!box) return;
    var qEl = document.getElementById("prDelSearch");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var delMap = (state.prices && state.prices.delivery) || {};
    var cities = getSortedDeliveryCities();
    var filtered = q ? cities.filter(function(c) { return c.toLowerCase().indexOf(q) >= 0; }) : cities;
    var rows = filtered.map(function(city) {
      return '<tr><td><strong>' + esc(city) + '</strong></td>' +
        '<td class="num"><input type="number" style="width:104px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="delivery" data-pk="' + esc(city) + '" value="' + (Number(delMap[city]) || 0) + '"></td>' +
        '<td class="num"><button class="btn btn-sm btn-danger" type="button" data-del-city="' + esc(city) + '" title="Удалить">×</button></td></tr>';
    }).join("");
    if (!qEl) {
      box.innerHTML =
        '<div class="notice" style="margin-top:0;">Прайс доставки до подъезда (<span id="prDelCount">' + cities.length + '</span> населённых пунктов). В компании грузчиков нет — грузчик согласовывается с водителем перед доставкой (~2–3 тыс. ₽/час).</div>' +
        '<div class="row" style="margin-bottom:8px;">' +
          '<div class="field"><label>Поиск населённого пункта</label><input type="search" id="prDelSearch" placeholder="Начните вводить название..." autocomplete="off"></div>' +
          '<div class="field"><label>Добавить новый пункт</label><input type="text" id="prNewCityName" placeholder="Название нас. пункта"></div>' +
          '<div class="field sm"><label>Цена (₽)</label><input type="number" inputmode="numeric" id="prNewCityPrice" step="100" placeholder="4000"></div>' +
          '<div class="field xs" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn btn-sm btn-primary" id="prAddCityBtn" type="button">+ Добавить</button></div>' +
        '</div>' +
        '<div style="max-height:540px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">' +
          '<table><thead><tr><th>Населённый пункт</th><th class="num">Доставка (₽)</th><th class="num" style="width:42px;"></th></tr></thead><tbody id="prDelTbody">' + rows + '</tbody></table>' +
        '</div>';
    } else {
      var cntEl = document.getElementById("prDelCount");
      if (cntEl) cntEl.textContent = String(cities.length);
      var tb = document.getElementById("prDelTbody");
      if (tb) tb.innerHTML = rows || '<tr><td colspan="3" class="mod-meta">Ничего не найдено</td></tr>';
    }
  }

  function renderWorksPrices() {
    var box = document.getElementById("prWorksBox");
    if (!box) return;
    var qEl = document.getElementById("prWorksSearch");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var list = (state.prices && Array.isArray(state.prices.extraWorks)) ? state.prices.extraWorks : [];
    var filtered = q ? list.filter(function(it) {
      return (String(it.name || "") + " " + String(it.cat || "")).toLowerCase().indexOf(q) >= 0;
    }) : list;
    var rows = filtered.map(function(it) {
      return '<tr><td><span class="mod-meta">' + esc(it.cat || "") + '</span><br><strong>' + esc(it.name) + '</strong>' + (it.note ? (' <span class="pill">' + esc(it.note) + '</span>') : '') + '</td>' +
        '<td>' + esc(it.unit || "шт") + '</td>' +
        '<td class="num"><input type="number" style="width:96px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="extraWorks" data-pk="' + esc(it.id) + '" value="' + (Number(it.price) || 0) + '"></td>' +
        '<td class="num"><button class="btn btn-sm btn-danger" type="button" data-del-work="' + esc(it.id) + '" title="Удалить">×</button></td></tr>';
    }).join("");
    if (!qEl) {
      box.innerHTML =
        '<div class="notice" style="margin-top:0;">Рекомендованные цены на доп. работы, не входящие в стоимость монтажа (<span id="prWorksCount">' + list.length + '</span> поз.). Без размеров техники заказ в работу не запускается.</div>' +
        '<div class="row" style="margin-bottom:8px;">' +
          '<div class="field"><label>Поиск работы</label><input type="search" id="prWorksSearch" placeholder="Например: мойка, розетка, вытяжка..." autocomplete="off"></div>' +
          '<div class="field"><label>Добавить работу в прайс</label><input type="text" id="prNewWorkName" placeholder="Название работы"></div>' +
          '<div class="field xs"><label>Ед.</label><input type="text" id="prNewWorkUnit" value="шт"></div>' +
          '<div class="field sm"><label>Цена (₽)</label><input type="number" inputmode="numeric" id="prNewWorkPrice" step="100" placeholder="1000"></div>' +
          '<div class="field xs" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn btn-sm btn-primary" id="prAddWorkBtn" type="button">+ Добавить</button></div>' +
        '</div>' +
        '<div style="max-height:540px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">' +
          '<table><thead><tr><th>Работа</th><th>Ед.</th><th class="num">Цена (₽)</th><th class="num" style="width:42px;"></th></tr></thead><tbody id="prWorksTbody">' + rows + '</tbody></table>' +
        '</div>';
    } else {
      var wCntEl = document.getElementById("prWorksCount");
      if (wCntEl) wCntEl.textContent = String(list.length);
      var tb = document.getElementById("prWorksTbody");
      if (tb) tb.innerHTML = rows || '<tr><td colspan="4" class="mod-meta">Ничего не найдено</td></tr>';
    }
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
    if (m !== "wardrobe" && m !== "cabinet" && m !== "installation" && m !== "workzone") m = "kitchen";
    state.mode = m;
    document.body.classList.toggle("mode-kitchen", m === "kitchen");
    document.body.classList.toggle("mode-wardrobe", m === "wardrobe");
    document.body.classList.toggle("mode-cabinet", m === "cabinet");
    document.body.classList.toggle("mode-installation", m === "installation");
    document.body.classList.toggle("mode-workzone", m === "workzone");
    updateThemeMetaColor(m);
    document.getElementById("brandBadge").textContent = m === "wardrobe" ? "Шкафы" : (m === "cabinet" ? "Тумбы" : (m === "installation" ? "Инсталляция" : (m === "workzone" ? "Раб. зона" : "Кухни")));
    var kb = document.getElementById("modeKitchenBtn"), wb = document.getElementById("modeWardrobeBtn"), cb = document.getElementById("modeCabinetBtn"), ib = document.getElementById("modeInstBtn"), zb = document.getElementById("modeWorkzoneBtn");
    kb.classList.toggle("active", m === "kitchen");
    wb.classList.toggle("active", m === "wardrobe");
    if (cb) cb.classList.toggle("active", m === "cabinet");
    if (ib) ib.classList.toggle("active", m === "installation");
    if (zb) zb.classList.toggle("active", m === "workzone");
    kb.setAttribute("aria-selected", m === "kitchen" ? "true" : "false");
    wb.setAttribute("aria-selected", m === "wardrobe" ? "true" : "false");
    if (cb) cb.setAttribute("aria-selected", m === "cabinet" ? "true" : "false");
    if (ib) ib.setAttribute("aria-selected", m === "installation" ? "true" : "false");
    if (zb) zb.setAttribute("aria-selected", m === "workzone" ? "true" : "false");
    var vk = document.getElementById("view-kitchen"), vw = document.getElementById("view-wardrobe"), vc = document.getElementById("view-cabinet"), vi = document.getElementById("view-installation"), vz = document.getElementById("view-workzone");
    vk.style.display = m === "kitchen" ? "block" : "none";
    vw.style.display = m === "wardrobe" ? "block" : "none";
    if (vc) vc.style.display = m === "cabinet" ? "block" : "none";
    if (vi) vi.style.display = m === "installation" ? "block" : "none";
    if (vz) vz.style.display = m === "workzone" ? "block" : "none";
    ouiPulseFade(m === "kitchen" ? vk : (m === "cabinet" ? vc : (m === "installation" ? vi : (m === "workzone" ? vz : vw))));
    if (m === "kitchen") renderKitchen();
    else if (m === "cabinet") renderCabinet(true);
    else if (m === "installation") renderInstallation();
    else if (m === "workzone") renderWorkzone(true);
    else renderWardrobe(true);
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
    if (t === "calc") { refreshCalcLeadSelectors(); if (state.mode === "kitchen") renderKitchen(); else if (state.mode === "cabinet") renderCabinet(false); else if (state.mode === "installation") renderInstallation(); else if (state.mode === "workzone") renderWorkzone(); else renderWardrobe(); }
    updateMobileStickyBar(null, null);
    ouiSyncAllPills();
  }

  document.getElementById("modeKitchenBtn").addEventListener("click", function() { setMode("kitchen"); setTab("calc"); });
  document.getElementById("modeWardrobeBtn").addEventListener("click", function() { setMode("wardrobe"); setTab("calc"); });
  document.getElementById("modeCabinetBtn").addEventListener("click", function() { setMode("cabinet"); setTab("calc"); });
  document.getElementById("modeInstBtn").addEventListener("click", function() { setMode("installation"); setTab("calc"); });
  document.getElementById("modeWorkzoneBtn").addEventListener("click", function() { setMode("workzone"); setTab("calc"); });
  document.querySelectorAll(".tab-btn").forEach(function(b) { b.addEventListener("click", function() { setTab(b.getAttribute("data-tab")); }); });
  function activateFacadeCard(df) {
    normalizeKitchen(state.curK);
    var wasCombo = !!state.curK.splitMaterials;
    if (df === "combo") {
      state.curK.splitMaterials = true;
      renderKitchen();
      var box = document.getElementById("kZoneMatsBox");
      if (box) {
        if (!wasCombo) ouiTriggerAccordion(box);
        box.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else {
      state.curK.splitMaterials = false;
      state.curK.facade = df;
      renderKitchen();
    }
    ouiPulseFade(document.getElementById("kEstimateBody"));
    ouiPulseFade(document.getElementById("kEstFacadeName"));
  }

  var facadeCards = Array.prototype.slice.call(document.querySelectorAll(".price-box[data-facade]"));
  facadeCards.forEach(function(b, idx) {
    b.addEventListener("click", function() { activateFacadeCard(b.getAttribute("data-facade")); });
    b.addEventListener("keydown", function(e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activateFacadeCard(b.getAttribute("data-facade"));
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        var nxt = facadeCards[(idx + 1) % facadeCards.length];
        nxt.focus();
        activateFacadeCard(nxt.getAttribute("data-facade"));
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        var prv = facadeCards[(idx - 1 + facadeCards.length) % facadeCards.length];
        prv.focus();
        activateFacadeCard(prv.getAttribute("data-facade"));
      }
    });
  });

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

  document.getElementById("kSplitMaterials").addEventListener("change", function() {
    normalizeKitchen(state.curK);
    if (this.checked && !state.curK.splitMaterials) {
      var cur = state.curK.facade || "egger";
      state.curK.zoneMats = defaultZoneMats(cur);
    }
    state.curK.splitMaterials = this.checked;
    renderKitchen();
    if (this.checked) ouiTriggerAccordion(document.getElementById("kZoneMatsBox"));
    ouiPulseFade(document.getElementById("kEstimateBody"));
  });
  var zoneSelectMap = {
    zmLower: "lower", zmUpper: "upper", zmAntresol: "antresol", zmPenal: "penal",
    zmFridgeSides: "fridgeSides", zmFalsh: "falsh", zmSideLow: "sideLow",
    zmSideUp: "sideUp", zmSideTall: "sideTall"
  };
  Object.keys(zoneSelectMap).forEach(function(id) {
    var zKey = zoneSelectMap[id];
    document.getElementById(id).addEventListener("change", function() {
      normalizeKitchen(state.curK);
      state.curK.zoneMats[zKey] = this.value;
      renderKitchen();
    });
  });

  function updateUpperTiersInPlace(k) {
    var hi = heightInfo(k);
    var normTier = hi.upTier; // "B" or "B9"
    [k.uppersA || [], k.uppersB || [], k.uppersC || []].forEach(function(arr) {
      arr.forEach(function(u) {
        if (u.type === "B" || u.type === "B9") u.type = normTier;
        else if (u.type === "U_B" || u.type === "U_B9") u.type = (normTier === "B9" ? "U_B9" : "U_B");
      });
    });
  }

  function syncKitchen(rebuildAuto, forceRebuild) {
    var k = normalizeKitchen(state.curK);
    var ap = k.appliances || (k.appliances = defaultAppliances());
    var prevGeomSnap = (rebuildAuto && !forceRebuild && k._manualEdited) ? {
      layout: k.layout, prevLayout: k._prevLayout, wallA: k.wallA, wallB: k.wallB, wallC: k.wallC,
      wallBSide: k.wallBSide, cornerOwner: k.cornerOwner, cornerSize: k.cornerSize, upperCornerSize: k.upperCornerSize,
      cornerOwnerC: k.cornerOwnerC, cornerSizeC: k.cornerSizeC, upperCornerSizeC: k.upperCornerSizeC,
      ap: clone(ap)
    } : null;
    k.name = document.getElementById("kName").value;
    k.layout = document.getElementById("kLayout").value;
    var nWallA = parseOptNum(document.getElementById("kWallA"));
    if (nWallA !== null && nWallA >= 600) k.wallA = Math.min(10000, Math.round(nWallA));
    var nWallB = parseOptNum(document.getElementById("kWallB"));
    if (nWallB !== null && nWallB >= 600) k.wallB = Math.min(10000, Math.round(nWallB));
    var nWallC = parseOptNum(document.getElementById("kWallC"));
    if (nWallC !== null && nWallC >= 600) k.wallC = Math.min(10000, Math.round(nWallC));
    var nCeil = parseOptNum(document.getElementById("kCeiling"));
    if (nCeil !== null && nCeil >= 1800) k.ceiling = Math.min(3500, Math.round(nCeil));
    k.stretch = document.getElementById("kStretch").checked;
    var antDSelS = document.getElementById("kAntresolDepth");
    if (antDSelS) k.antresolDepth = (Number(antDSelS.value) === 600) ? 600 : 340;
    k.wallBSide = document.getElementById("kWallBSide").value;
    k.cornerOwner = document.getElementById("kCornerOwner").value;
    var nCs = parseOptNum(document.getElementById("kCornerSize"));
    if (nCs !== null && nCs >= 750) k.cornerSize = Math.min(1600, Math.round(nCs));
    var nUcs = parseOptNum(document.getElementById("kUpperCornerSize"));
    if (nUcs === null || nUcs <= 0) k.upperCornerSize = 0;
    else if (nUcs >= 500) k.upperCornerSize = Math.min(1400, Math.round(nUcs));
    k.cornerOwnerC = document.getElementById("kCornerOwnerC").value || "C";
    var nCsC = parseOptNum(document.getElementById("kCornerSizeC"));
    if (nCsC !== null && nCsC >= 750) k.cornerSizeC = Math.min(1600, Math.round(nCsC));
    var nUcsC = parseOptNum(document.getElementById("kUpperCornerSizeC"));
    if (nUcsC === null || nUcsC <= 0) k.upperCornerSizeC = 0;
    else if (nUcsC >= 500) k.upperCornerSizeC = Math.min(1400, Math.round(nUcsC));

    var islCur = normalizeIsland(k.island);
    islCur.enabled = document.getElementById("kIslandEnabled").checked;
    var nILen = parseOptNum(document.getElementById("kIslandLen"));
    if (nILen !== null && nILen >= 600) islCur.length = Math.min(4500, Math.round(nILen));
    var nIDep = parseOptNum(document.getElementById("kIslandDepth"));
    if (nIDep !== null && nIDep >= 500) islCur.topDepth = Math.min(1300, Math.round(nIDep));
    var nILeg = parseOptNum(document.getElementById("kIslandLegroom"));
    if (nILeg !== null && nILeg >= 0) islCur.legroom = Math.min(Math.max(0, islCur.topDepth - 250), Math.round(nILeg));
    var nIDoor = parseOptNum(document.getElementById("kIslandDoorMods"));
    if (nIDoor !== null && nIDoor >= 0) islCur.doorMods = Math.min(8, Math.floor(nIDoor));
    islCur.doorLeaves = Math.max(0, Math.min(3, Math.floor(Number(document.getElementById("kIslandDoorLeaves").value) || 0)));
    var nIDraw = parseOptNum(document.getElementById("kIslandDrawerMods"));
    if (nIDraw !== null && nIDraw >= 0) islCur.drawerMods = Math.min(8, Math.floor(nIDraw));
    islCur.drawersPerMod = Math.max(1, Math.min(4, Math.floor(Number(document.getElementById("kIslandDrawersPerMod").value) || 3)));
    islCur.sidePanels = document.getElementById("kIslandSides").checked;
    islCur.backPanel = document.getElementById("kIslandBackPanel").checked;
    k.island = islCur;

    ap.fridge = document.getElementById("apFridge").value;
    ap.fridgeWall = document.getElementById("apFridgeWall").value;
    var nFw = parseOptNum(document.getElementById("apFridgeW"));
    if (nFw !== null && nFw >= 450) ap.fridgeW = Math.min(1200, Math.round(nFw));
    var nFh = parseOptNum(document.getElementById("apFridgeH"));
    if (nFh !== null && nFh >= 1000) ap.fridgeH = Math.min(2600, Math.round(nFh));
    ap.fridgeSides = document.getElementById("apFridgeSides").value || "none";
    ap.fridgeUpper = document.getElementById("apFridgeUpper").checked;
    ap.xlOpening = document.getElementById("apXlOpening").value || "handles";
    ap.cooktop = document.getElementById("apCooktop").checked;
    ap.cooktopW = Number(document.getElementById("apCooktopW").value) || 600;
    ap.cooktopWall = document.getElementById("apCooktopWall").value;
    ap.ovenDrawer = document.getElementById("apOvenDrawer").value || "bottom";
    ap.penalOven = document.getElementById("apPenalOven").checked;
    ap.penalWall = document.getElementById("apPenalWall").value;
    ap.penalLower = document.getElementById("apPenalLower").value || "1drawer";
    ap.penalStorage = document.getElementById("apPenalStorage").checked;
    ap.penalStorageWall = document.getElementById("apPenalStorageWall").value;
    ap.penalStorageGlass = document.getElementById("apPenalStorageGlass").value || "solid";
    ap.penalStorageLed = document.getElementById("apPenalStorageLed").value || "none";
    ap.penalGlassSide = document.getElementById("apPenalGlassSide").checked;
    ap.penalGlassSideWall = document.getElementById("apPenalGlassSideWall").value || "auto";
    ap.penalGlassSideDepth = Math.max(200, Math.min(400, Number(document.getElementById("apPenalGlassSideDepth").value) || 300));
    ap.penalGlassSideOrient = document.getElementById("apPenalGlassSideOrient").value || "side";
    var nSgW = parseOptNum(document.getElementById("apPenalGlassSideWidth"));
    if (nSgW !== null) ap.penalGlassSideWidth = Math.max(250, Math.min(600, Math.round(nSgW)));
    ap.penalGlassSideLed = document.getElementById("apPenalGlassSideLed").value || "vertical";
    var nSgSh = parseOptNum(document.getElementById("apPenalGlassSideShelves"));
    if (nSgSh !== null) ap.penalGlassSideShelves = Math.max(1, Math.min(10, Math.floor(nSgSh)));
    ap.dw = Number(document.getElementById("apDw").value) || 0;
    var apDwWElS = document.getElementById("apDwWall");
    if (apDwWElS) ap.dwWall = apDwWElS.value || "auto";
    var apWashElS = document.getElementById("apWasher");
    if (apWashElS) { var wvS = Number(apWashElS.value) || 0; ap.washer = (wvS === 2) ? 2 : (wvS > 0 ? 1 : 0); }
    var nWashW = parseOptNum(document.getElementById("apWasherW"));
    if (nWashW !== null && nWashW >= 500) ap.washerW = Math.min(1000, Math.round(nWashW));
    var apWashWallS = document.getElementById("apWasherWall");
    if (apWashWallS) ap.washerWall = apWashWallS.value || "auto";
    if (k.layout === "L" && ap.washerWall === "C") ap.washerWall = "auto";
    if (k.layout === "L" && ap.dwWall === "C") ap.dwWall = "auto";
    ap.bottle = document.getElementById("apBottle").value;
    var switchedFromStraight = ((k.layout === "L" || k.layout === "U") && k._prevLayout === "straight");
    if (k.layout === "L" || k.layout === "U") {
      if (switchedFromStraight) {
        ap.sinkPos = "corner";
        ap.upperMode = "both";
      } else {
        ap.sinkPos = document.getElementById("apSinkPos").value || "corner";
        ap.upperMode = document.getElementById("apUpperMode").value || "both";
        if (k.layout === "L") {
          if (ap.sinkPos === "cornerC" || ap.sinkPos === "C") ap.sinkPos = "corner";
          if (ap.upperMode === "AB" || ap.upperMode === "AC" || ap.upperMode === "C") ap.upperMode = "both";
        }
      }
    } else {
      ap.upperMode = document.getElementById("apUpperMode").value === "none" ? "none" : "A";
    }
    var apUdS = document.getElementById("apUpperDryer");
    if (apUdS) ap.upperDryer = apUdS.value || "auto";
    k._prevLayout = k.layout;

    k.counterType = document.getElementById("kCounterType").value || "skif38";
    k.hardwareBrand = document.getElementById("kHardwareBrand").value || "firmax";
    k.backlight = document.getElementById("kBacklight").checked;
    var blOhChk = document.getElementById("kBacklightOverHood");
    if (blOhChk) k.backlightOverHood = blOhChk.checked;
    k.wallPanel = document.getElementById("kWallPanel").checked;
    k.gola = document.getElementById("kGola").checked;
    k.golaUpper = document.getElementById("kGolaUpper").checked;
    k.glassType = document.getElementById("kGlassType").value || "plain";
    k.glassUpperAll = document.getElementById("kGlassUpperAll").checked;
    k.glassUpperLed = document.getElementById("kGlassUpperLed").value || "none";
    k.glassAntAll = document.getElementById("kGlassAntAll").checked;
    k.glassAntLed = document.getElementById("kGlassAntLed").value || "none";
    k.glassPenalOvenTop = document.getElementById("kGlassPenalOvenTop").checked;
    k.glassPenalOvenLed = document.getElementById("kGlassPenalOvenLed").value || "none";
    var nAv = parseOptNum(document.getElementById("kAventosQty"));
    if (nAv !== null) k.aventosQty = Math.max(0, Math.min(20, Math.floor(nAv)));
    k.aventosType = document.getElementById("kAventosType").value;
    var nDr = parseOptNum(document.getElementById("kDrawers"));
    if (nDr !== null) k.drawers = Math.max(0, Math.min(20, Math.floor(nDr)));
    k.falsh = document.getElementById("kFalsh").checked;
    var nFh2 = parseOptNum(document.getElementById("kFalshH"));
    if (nFh2 !== null && nFh2 >= 20) k.falshHeight = Math.min(300, Math.round(nFh2));
    var nSL = parseOptNum(document.getElementById("kSideLowQty"));
    if (nSL !== null) k.sideLowQty = Math.max(0, Math.min(10, Math.floor(nSL)));
    var nSU = parseOptNum(document.getElementById("kSideUpQty"));
    if (nSU !== null) k.sideUpQty = Math.max(0, Math.min(10, Math.floor(nSU)));
    var nST = parseOptNum(document.getElementById("kSideTallQty"));
    if (nST !== null) k.sideTallQty = Math.max(0, Math.min(10, Math.floor(nST)));
    k.deliveryCity = document.getElementById("kDeliveryCity").value || "";
    var nDelC = parseOptNum(document.getElementById("kDeliveryCustom"));
    if (nDelC !== null) k.deliveryCustom = Math.max(0, Math.round(nDelC));
    k.mountMode = document.getElementById("kMountMode").value || "separate_10";
    var nMFix = parseOptNum(document.getElementById("kMountFix"));
    if (nMFix !== null) k.mountFix = Math.max(0, Math.round(nMFix));

    if (rebuildAuto) {
      if (!forceRebuild && k._manualEdited) {
        var ok = window.confirm("У кухни есть ручные правки модулей. Перестроить расстановку автоматически?\n\n«ОК» — перестроить с нуля\n«Отмена» — сохранить ваши ручные модули");
        if (ok) {
          k._manualEdited = false;
          autoBuildKitchen(k);
        } else {
          if (prevGeomSnap) {
            k.layout = prevGeomSnap.layout;
            k._prevLayout = prevGeomSnap.prevLayout;
            k.wallA = prevGeomSnap.wallA;
            k.wallB = prevGeomSnap.wallB;
            k.wallC = prevGeomSnap.wallC;
            k.wallBSide = prevGeomSnap.wallBSide;
            k.cornerOwner = prevGeomSnap.cornerOwner;
            k.cornerSize = prevGeomSnap.cornerSize;
            k.upperCornerSize = prevGeomSnap.upperCornerSize;
            k.cornerOwnerC = prevGeomSnap.cornerOwnerC;
            k.cornerSizeC = prevGeomSnap.cornerSizeC;
            k.upperCornerSizeC = prevGeomSnap.upperCornerSizeC;
            k.appliances = prevGeomSnap.ap;
          }
          updateUpperTiersInPlace(k);
        }
      } else {
        k._manualEdited = false;
        autoBuildKitchen(k);
      }
    } else {
      updateUpperTiersInPlace(k);
    }
    renderKitchen();
  }

  // Безопасная нормализация числовых полей кухни на blur (чтобы на телефоне можно было спокойно стереть 0)
  var K_BLUR_RULES = {
    kWallA:       { prop: "wallA",       def: 3000, min: 600,  max: 10000, isInt: true },
    kWallB:       { prop: "wallB",       def: 1800, min: 600,  max: 10000, isInt: true },
    kWallC:       { prop: "wallC",       def: 2000, min: 600,  max: 10000, isInt: true },
    kCeiling:     { prop: "ceiling",     def: 2600, min: 1800, max: 3500,  isInt: true },
    kCornerSize:  { prop: "cornerSize",  def: 1000, min: 750,  max: 1600,  isInt: true },
    kCornerSizeC: { prop: "cornerSizeC", def: 1000, min: 750,  max: 1600,  isInt: true },
    kAventosQty:  { prop: "aventosQty",  def: 0,    min: 0,    max: 20,    isInt: true },
    kDrawers:     { prop: "drawers",     def: 0,    min: 0,    max: 20,    isInt: true },
    kFalshH:      { prop: "falshHeight", def: 100,  min: 20,   max: 300,   isInt: true },
    kSideLowQty:  { prop: "sideLowQty",  def: 0,    min: 0,    max: 10,    isInt: true },
    kSideUpQty:   { prop: "sideUpQty",   def: 0,    min: 0,    max: 10,    isInt: true },
    kSideTallQty: { prop: "sideTallQty", def: 0,    min: 0,    max: 10,    isInt: true },
    kMountFix:    { prop: "mountFix",    def: 15000,min: 0,    max: 500000, isInt: true }
  };
  Object.keys(K_BLUR_RULES).forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("blur", function() {
      var r = K_BLUR_RULES[id];
      var n = parseOptNum(el);
      var v = (n === null) ? r.def : Math.max(r.min, Math.min(r.max, r.isInt ? Math.round(n) : n));
      state.curK[r.prop] = v;
      el.value = v;
      renderKitchen();
    });
  });

  // Поля, которые пересчитывают смету БЕЗ сброса ручных правок модулей (включая потолок и натяжной!)
  ["kName", "kCeiling", "kStretch", "kAntresolDepth", "kIslandEnabled", "kIslandLen", "kIslandDepth", "kIslandLegroom", "kIslandDoorMods", "kIslandDoorLeaves", "kIslandDrawerMods", "kIslandDrawersPerMod", "kIslandSides", "kIslandBackPanel", "kCounterType", "kHardwareBrand",
   "kBacklight", "kWallPanel", "kGola", "kGolaUpper", "kGlassType", "kGlassUpperAll", "kGlassUpperLed", "kGlassAntAll", "kGlassAntLed", "kGlassPenalOvenTop", "kGlassPenalOvenLed", "kAventosQty", "kAventosType", "kDrawers",
   "kFalsh", "kFalshH", "kSideLowQty", "kSideUpQty", "kSideTallQty",
   "kBacklightOverHood", "kDeliveryCity", "kDeliveryCustom", "kMountMode", "kMountFix"].forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", function() { syncKitchen(false); });
    el.addEventListener("change", function() { syncKitchen(false); });
  });
  document.getElementById("kIslandLegroomPreset").addEventListener("change", function() {
    if (this.value === "custom") {
      document.getElementById("kIslandLegroom").focus();
      document.getElementById("kIslandLegroom").select();
      return;
    }
    var islC = normalizeIsland(state.curK.island);
    islC.legroom = Math.min(Math.max(0, islC.topDepth - 250), Math.max(0, Number(this.value) || 0));
    state.curK.island = islC;
    document.getElementById("kIslandLegroom").value = islC.legroom;
    renderKitchen();
  });
  document.getElementById("kFalshPreset").addEventListener("change", function() {
    if (this.value === "custom") {
      document.getElementById("kFalshH").focus();
      document.getElementById("kFalshH").select();
      return;
    }
    state.curK.falshHeight = Number(this.value) || 100;
    document.getElementById("kFalshH").value = state.curK.falshHeight;
    renderKitchen();
  });
  document.getElementById("kAutoSidesBtn").addEventListener("click", function() {
    var res = autoDetectVisibleSides(state.curK);
    state.curK.sideLowQty = res.low;
    state.curK.sideUpQty = res.up;
    state.curK.sideTallQty = res.tall;
    renderKitchen();
    toast("Видные боковины: низ " + res.low + ", верх " + res.up + ", пенал " + res.tall);
  });

  // Произвольные доп. работы и доп. затраты кухни (добавление, быстрые чипы, удаление)
  function addKitchenExtra(kind, name, qty, price) {
    normalizeKitchen(state.curK);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curK.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderKitchen();
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }
  function submitKitchenExtraForm() {
    var kEl = document.getElementById("kExtraKind"), nEl = document.getElementById("kExtraName"),
        qEl = document.getElementById("kExtraQty"), sEl = document.getElementById("kExtraSum");
    addKitchenExtra(kEl.value, nEl.value, qEl.value, sEl.value);
    nEl.value = ""; qEl.value = "1"; sEl.value = "";
  }
  document.getElementById("kAddExtraBtn").addEventListener("click", submitKitchenExtraForm);
  ["kExtraName", "kExtraQty", "kExtraSum"].forEach(function(id) {
    document.getElementById(id).addEventListener("keydown", function(e) {
      if (e.key === "Enter") { e.preventDefault(); submitKitchenExtraForm(); }
    });
  });
  document.getElementById("kWorkPresetSelect").addEventListener("change", function() {
    var wid = this.value;
    if (!wid) return;
    var item = (state.prices.extraWorks || []).find(function(x) { return x.id === wid; });
    if (!item) return;
    document.getElementById("kExtraKind").value = "work";
    document.getElementById("kExtraName").value = item.name;
    document.getElementById("kExtraQty").value = document.getElementById("kWorkPresetQty").value || "1";
    document.getElementById("kExtraSum").value = String(item.price || 0);
  });
  document.getElementById("kAddPresetWorkBtn").addEventListener("click", function() {
    var sel = document.getElementById("kWorkPresetSelect");
    var wid = sel.value;
    if (!wid) { toast("Выберите доп. работу из списка"); return; }
    var item = (state.prices.extraWorks || []).find(function(x) { return x.id === wid; });
    if (!item) return;
    var qEl = document.getElementById("kWorkPresetQty");
    var q = Math.max(0.1, Number(qEl.value) || 1);
    var nm = item.unit === "км" ? (item.name + " (" + q + " км)") : item.name;
    addKitchenExtra("work", nm, q, item.price);
    sel.value = ""; qEl.value = "1";
    document.getElementById("kExtraName").value = ""; document.getElementById("kExtraSum").value = "";
  });
  document.getElementById("kExtraChips").addEventListener("click", function(e) {
    var nm = e.target.getAttribute("data-k-preset-name");
    if (nm) addKitchenExtra(e.target.getAttribute("data-k-preset-kind") || "cost", nm, 1, e.target.getAttribute("data-k-preset-sum"));
  });
  document.getElementById("kExtrasList").addEventListener("click", function(e) {
    var idx = e.target.getAttribute("data-k-del-extra");
    if (idx != null) {
      state.curK.customExtras.splice(Number(idx), 1);
      renderKitchen();
    }
  });

  // Опции конкретных модулей (боковины ХЛ, открывание XL, ящик у ДХ, ящики в пенале)
  function syncModPropsInPlace(propName, modType, val, updateDrawers) {
    var all = (state.curK.modsA || []).concat(state.curK.modsB || [], state.curK.modsC || []);
    all.forEach(function(m) {
      if (m.type === modType) m[propName] = val;
    });
    if (updateDrawers) state.curK.drawers = sumModuleDrawers(state.curK);
  }
  document.getElementById("apFridgeSides").addEventListener("change", function() {
    state.curK.appliances.fridgeSides = this.value;
    syncModPropsInPlace("fridgeSides", "fridge", this.value, false);
    if (!state.curK._manualEdited) autoBuildKitchen(state.curK);
    renderKitchen();
  });
  document.getElementById("apXlOpening").addEventListener("change", function() {
    state.curK.appliances.xlOpening = this.value;
    syncModPropsInPlace("xlOpening", "xl", this.value, false);
    renderKitchen();
  });
  document.getElementById("apOvenDrawer").addEventListener("change", function() {
    state.curK.appliances.ovenDrawer = this.value;
    syncModPropsInPlace("ovenDrawer", "oven", this.value, true);
    renderKitchen();
  });
  document.getElementById("apPenalLower").addEventListener("change", function() {
    state.curK.appliances.penalLower = this.value;
    syncModPropsInPlace("penalLower", "penal", this.value, true);
    renderKitchen();
  });
  document.getElementById("apPenalTopGlass").addEventListener("change", function() {
    var v = this.value || "solid_mw";
    var k = normalizeKitchen(state.curK);
    var hasMw = (v === "solid_mw" || v === "glass_mw");
    var isGl = (v === "glass_mw" || v === "glass_only");
    k.appliances.penalHasMw = hasMw;
    k.glassPenalOvenTop = isGl;
    syncModPropsInPlace("hasMw", "penal", hasMw, false);
    syncModPropsInPlace("topGlass", "penal", "auto", false);
    renderKitchen();
  });
  document.getElementById("apPenalTopLed").addEventListener("change", function() {
    var k = normalizeKitchen(state.curK);
    k.glassPenalOvenLed = this.value || "none";
    syncModPropsInPlace("topGlassLed", "penal", "auto", false);
    renderKitchen();
  });
  document.getElementById("apFridgeUpper").addEventListener("change", function() {
    state.curK.appliances.fridgeUpper = this.checked;
    syncModPropsInPlace("hasUpper", "fridge", this.checked, false);
    renderKitchen();
  });
  document.getElementById("apPenalStorageGlass").addEventListener("change", function() {
    state.curK.appliances.penalStorageGlass = this.value;
    syncModPropsInPlace("penalGlass", "penalG", this.value, false);
    renderKitchen();
  });
  document.getElementById("apPenalStorageLed").addEventListener("change", function() {
    state.curK.appliances.penalStorageLed = this.value;
    syncModPropsInPlace("glassLed", "penalG", this.value, false);
    renderKitchen();
  });
  document.getElementById("apPenalGlassSideLed").addEventListener("change", function() {
    state.curK.appliances.penalGlassSideLed = this.value;
    syncModPropsInPlace("glassLed", "penalGlassSide", this.value, false);
    renderKitchen();
  });
  document.getElementById("apPenalGlassSideShelves").addEventListener("input", function() {
    var v = Math.max(1, Math.min(10, Math.floor(Number(this.value) || 5)));
    state.curK.appliances.penalGlassSideShelves = v;
    syncModPropsInPlace("shelves", "penalGlassSide", v, false);
    renderKitchen();
  });

  // Размеры стен, геометрия угла и техника — при смене перестраивают кухню (с защитой ручных правок!)
  var AP_WALL_KEY_MAP = {
    apFridgeWall: "fridge", apPenalWall: "penalOven", apPenalStorageWall: "penalStorage",
    apPenalGlassSideWall: "penalGlassSide", apDwWall: "dw", apWasherWall: "washer", apCooktopWall: "cooktop", apSinkPos: "sink"
  };
  ["kLayout", "kWallA", "kWallB", "kWallC", "kWallBSide", "kCornerOwner", "kCornerSize", "kCornerOwnerC", "kCornerSizeC",
   "apFridge", "apFridgeWall", "apFridgeW", "apFridgeH", "apCooktop", "apCooktopW", "apCooktopWall",
   "apPenalOven", "apPenalWall", "apPenalStorage", "apPenalStorageWall", "apPenalGlassSide", "apPenalGlassSideWall", "apPenalGlassSideDepth", "apPenalGlassSideWidth", "apPenalGlassSideOrient", "apDw", "apDwWall", "apWasher", "apWasherW", "apWasherWall", "apBottle", "apSinkPos", "apUpperMode"].forEach(function(id) {
    var el = document.getElementById(id);
    el.addEventListener("change", function() {
      if (state.curK) state.curK._lastMovedAp = AP_WALL_KEY_MAP[id] || "";
      syncKitchen(true, false);
    });
  });

  document.getElementById("kAutoBuildBtn").addEventListener("click", function() {
    syncKitchen(true, true);
    toast("Кухня пересчитана и расставлена");
  });
  [
    { id: "kUpperCornerSize", prop: "upperCornerSize", label: "Верхний угол 1" },
    { id: "kUpperCornerSizeC", prop: "upperCornerSizeC", label: "Верхний угол 2" }
  ].forEach(function(cfg) {
    var el = document.getElementById(cfg.id);
    if (!el) return;
    function applyUpCornerSize(normalizeField) {
      var k = normalizeKitchen(state.curK);
      var raw = String(el.value == null ? "" : el.value).trim();
      var prev = Number(k[cfg.prop]) || 0;
      if (!raw) {
        k[cfg.prop] = 0;
      } else {
        var n = parseOptNum(el);
        if (n === null || n <= 0) {
          k[cfg.prop] = 0;
          if (normalizeField) el.value = "";
        } else {
          var v = Math.max(500, Math.min(1400, Math.round(n)));
          k[cfg.prop] = v;
          if (normalizeField) el.value = v;
        }
      }
      if (k[cfg.prop] !== prev || normalizeField) {
        rebuildUppersOnly(k);
        renderKitchen();
        if (!normalizeField) {
          toast(cfg.label + ": " + (k[cfg.prop] > 0 ? (k[cfg.prop] + " мм (дв. " + (k[cfg.prop] - D_UP) + " мм)") : "авто"));
        }
      }
    }
    el.addEventListener("change", function() { applyUpCornerSize(false); });
    el.addEventListener("blur", function() { applyUpCornerSize(true); });
  });

  document.getElementById("apUpperDryer").addEventListener("change", function() {
    var k = normalizeKitchen(state.curK);
    var ap = k.appliances || (k.appliances = defaultAppliances());
    ap.upperDryer = this.value || "auto";
    rebuildUppersOnly(k);
    renderKitchen();
    toast(ap.upperDryer === "none" ? "Верхняя сушка отключена" : ("Верхняя сушка: " + (ap.upperDryer === "auto" ? "авто (ровный размер)" : (ap.upperDryer + " мм"))));
  });

  document.getElementById("kLowerDryerMod").addEventListener("change", function() {
    var opt = this.options[this.selectedIndex];
    var mw = opt ? Number(opt.getAttribute("data-w")) : 0;
    if (mw > 0) {
      document.getElementById("kLowerDryerSize").value = String(snapDryerSize(mw));
    }
  });

  document.getElementById("kAddLowerDryerBtn").addEventListener("click", function() {
    var k = normalizeKitchen(state.curK);
    var sz = snapDryerSize(document.getElementById("kLowerDryerSize").value || 600);
    var modId = document.getElementById("kLowerDryerMod").value || "";
    k.lowerDryers.push({ id: uid(), size: sz, modId: modId });
    renderKitchen();
    toast("Добавлена сушка в нижний ящик " + sz + " мм (" + fmt(getLowerDryerPrice(sz, state.prices.kitchen.extras)) + ")");
  });

  document.getElementById("kLowerDryersList").addEventListener("change", function(e) {
    var idxStr = e.target.getAttribute("data-ld-size-idx");
    if (idxStr == null) return;
    var k = normalizeKitchen(state.curK);
    var ld = k.lowerDryers[Number(idxStr)];
    if (!ld) return;
    ld.size = snapDryerSize(e.target.value || 600);
    renderKitchen();
  });

  document.getElementById("kLowerDryersList").addEventListener("click", function(e) {
    var delStr = e.target.getAttribute("data-ld-del-idx");
    if (delStr == null) return;
    var k = normalizeKitchen(state.curK);
    k.lowerDryers.splice(Number(delStr), 1);
    renderKitchen();
  });

  document.getElementById("kRebuildUppersBtn").addEventListener("click", function() {
    rebuildUppersOnly(state.curK);
    renderKitchen();
    toast("Верхние шкафы перестроены по нижнему ряду");
  });
  document.getElementById("kAutoDrawersBtn").addEventListener("click", function() {
    assignDefaultDrawers(state.curK, true);
    renderKitchen();
    toast("Автоящики: " + sumModuleDrawers(state.curK) + " на модуле (в смете " + state.curK.drawers + " шт)");
  });

  function createManualMod(t, w) {
    var ap = state.curK.appliances || defaultAppliances();
    var m = { id: uid(), type: t, width: Number(w) || 600, drawers: 0 };
    if (t === "fridge") { m.height = ap.fridgeH || 2000; m.fridgeSides = ap.fridgeSides || "none"; m.hasUpper = ap.fridgeUpper !== false; }
    if (t === "oven") m.ovenDrawer = ap.ovenDrawer || "bottom";
    if (t === "penal") { m.penalLower = ap.penalLower || "1drawer"; m.hasMw = (ap.penalHasMw !== false); }
    if (t === "penalG") { m.penalGlass = ap.penalStorageGlass || "solid"; m.glassLed = ap.penalStorageLed || "none"; m.shelves = 5; }
    if (t === "penalGlassSide") {
      var d = Math.max(200, Math.min(400, Number(ap.penalGlassSideDepth) || 300));
      var orSg = ap.penalGlassSideOrient || "side";
      var fwSg = Math.max(250, Math.min(600, Number(w) || Number(ap.penalGlassSideWidth) || 400));
      m.depth = d; m.width = (orSg === "front") ? fwSg : d; m.orient = orSg;
      m.glassLed = ap.penalGlassSideLed || "vertical"; m.shelves = ap.penalGlassSideShelves || 5;
    }
    if (t === "xl") m.xlOpening = ap.xlOpening || "handles";
    if (t === "washer") { var wmNF = (Number(ap.washer) === 2); m.width = Number(w) || Number(ap.washerW) || 650; m.noFacade = wmNF; m.doors = wmNF ? 0 : 2; }
    return m;
  }
  [["kAddTypeA", "kAddWidthA"], ["kAddTypeB", "kAddWidthB"], ["kAddTypeC", "kAddWidthC"]].forEach(function(pair) {
    var selT = document.getElementById(pair[0]), inpW = document.getElementById(pair[1]);
    if (selT && inpW) selT.addEventListener("change", function() {
      if (selT.value === "washer") inpW.value = String((state.curK && state.curK.appliances && Number(state.curK.appliances.washerW)) || 650);
    });
  });
  document.getElementById("kAddBtnA").addEventListener("click", function() {
    state.curK.modsA.push(createManualMod(document.getElementById("kAddTypeA").value, document.getElementById("kAddWidthA").value)); state.curK._manualEdited = true;
    state.curK.drawers = sumModuleDrawers(state.curK);
    renderKitchen();
  });
  document.getElementById("kAddBtnB").addEventListener("click", function() {
    state.curK.modsB.push(createManualMod(document.getElementById("kAddTypeB").value, document.getElementById("kAddWidthB").value)); state.curK._manualEdited = true;
    state.curK.drawers = sumModuleDrawers(state.curK);
    renderKitchen();
  });
  document.getElementById("kAddBtnC").addEventListener("click", function() {
    getModsByWall(state.curK, "C").push(createManualMod(document.getElementById("kAddTypeC").value, document.getElementById("kAddWidthC").value)); state.curK._manualEdited = true;
    state.curK.drawers = sumModuleDrawers(state.curK);
    renderKitchen();
  });
  document.getElementById("kAddUpperBtnA").addEventListener("click", function() {
    state.curK.uppersA.push({ id: uid(), type: document.getElementById("kAddUpperTypeA").value, width: Number(document.getElementById("kAddUpperWidthA").value) || 600 }); state.curK._manualEdited = true;
    renderKitchen();
  });
  document.getElementById("kAddUpperBtnB").addEventListener("click", function() {
    state.curK.uppersB.push({ id: uid(), type: document.getElementById("kAddUpperTypeB").value, width: Number(document.getElementById("kAddUpperWidthB").value) || 600 }); state.curK._manualEdited = true;
    renderKitchen();
  });
  document.getElementById("kAddUpperBtnC").addEventListener("click", function() {
    getUppersByWall(state.curK, "C").push({ id: uid(), type: document.getElementById("kAddUpperTypeC").value, width: Number(document.getElementById("kAddUpperWidthC").value) || 600 }); state.curK._manualEdited = true;
    renderKitchen();
  });

  document.getElementById("kFillA").addEventListener("click", function() {
    var k = state.curK, r = computeLayout(k).wallA;
    var fT = getFridgeSideThickness(k);
    var used = k.modsA.reduce(function(s, m) { return s + getModWallWidth(m, fT); }, 0) + r.reserve + (r.reserve2 || 0);
    if (k.wallA - used > 0) { k.modsA.push({ id: uid(), type: "dobor", width: k.wallA - used }); k._manualEdited = true; renderKitchen(); }
  });
  document.getElementById("kFillB").addEventListener("click", function() {
    var k = state.curK, r = computeLayout(k).wallB;
    var fT = getFridgeSideThickness(k);
    var used = k.modsB.reduce(function(s, m) { return s + getModWallWidth(m, fT); }, 0) + r.reserve;
    if (k.wallB - used > 0) { k.modsB.push({ id: uid(), type: "dobor", width: k.wallB - used }); k._manualEdited = true; renderKitchen(); }
  });
  document.getElementById("kFillC").addEventListener("click", function() {
    var k = state.curK, r = computeLayout(k).wallC;
    if (!r) return;
    var fT = getFridgeSideThickness(k);
    var mc = getModsByWall(k, "C");
    var used = mc.reduce(function(s, m) { return s + getModWallWidth(m, fT); }, 0) + r.reserve;
    if (k.wallC - used > 0) { mc.push({ id: uid(), type: "dobor", width: k.wallC - used }); k._manualEdited = true; renderKitchen(); }
  });

  document.getElementById("view-kitchen").addEventListener("change", function(e) {
    var drw = e.target.getAttribute("data-edit-drawers-wall");
    if (drw) {
      var dList = getModsByWall(state.curK, drw);
      var dItem = dList[Number(e.target.getAttribute("data-edit-drawers-idx"))];
      if (dItem) {
        dItem.drawers = Math.max(0, Math.min(4, Math.floor(Number(e.target.value) || 0)));
        state.curK.drawers = sumModuleDrawers(state.curK);
        renderKitchen();
      }
      return;
    }
    var modBool = e.target.getAttribute("data-edit-mod-bool");
    var ew = e.target.getAttribute("data-edit-wall");
    if (modBool && ew) {
      var bList = getModsByWall(state.curK, ew);
      var bItem = bList[Number(e.target.getAttribute("data-edit-idx"))];
      if (bItem) {
        bItem[modBool] = (e.target.value === "1");
        if (modBool === "hasUpper" && state.curK.appliances) state.curK.appliances.fridgeUpper = bItem[modBool];
        if (modBool === "hasMw" && state.curK.appliances) state.curK.appliances.penalHasMw = bItem[modBool];
        if (modBool === "noFacade" && bItem.type === "washer") {
          bItem.doors = bItem.noFacade ? 0 : (bItem.doors || 2);
          if (state.curK.appliances && Number(state.curK.appliances.washer) > 0) state.curK.appliances.washer = bItem.noFacade ? 2 : 1;
        }
        renderKitchen();
      }
      return;
    }
    var modOpt = e.target.getAttribute("data-edit-mod-opt");
    if (modOpt && ew) {
      var oList = getModsByWall(state.curK, ew);
      var oItem = oList[Number(e.target.getAttribute("data-edit-idx"))];
      if (oItem) {
        oItem[modOpt] = e.target.value;
        if (oItem.type === "penalGlassSide" && modOpt === "orient") {
          if (e.target.value === "front") {
            oItem.width = Math.max(250, Math.min(600, Number(state.curK.appliances && state.curK.appliances.penalGlassSideWidth) || Number(oItem.width) || 400));
          } else {
            oItem.width = Math.max(200, Math.min(400, Number(oItem.depth) || 300));
          }
        }
        if (modOpt === "ovenDrawer" || modOpt === "penalLower") {
          state.curK.drawers = sumModuleDrawers(state.curK);
        }
        renderKitchen();
      }
      return;
    }
    var modDoorsProp = e.target.getAttribute("data-edit-mod-doors");
    if (modDoorsProp && ew) {
      var mdList = getModsByWall(state.curK, ew);
      var mdItem = mdList[Number(e.target.getAttribute("data-edit-idx"))];
      if (mdItem) {
        mdItem[modDoorsProp] = Math.max(0, Math.min(3, Math.floor(Number(e.target.value) || 0)));
        state.curK._manualEdited = true;
        renderKitchen();
      }
      return;
    }
    if (ew) {
      var list = getModsByWall(state.curK, ew);
      var it = list[Number(e.target.getAttribute("data-edit-idx"))];
      if (it) {
        var fld = e.target.getAttribute("data-edit-field");
        var nv = Number(e.target.value) || 100;
        if (it.type === "penalGlassSide" && fld === "depth") {
          nv = Math.max(200, Math.min(400, Math.round(nv)));
          it.depth = nv;
          if (it.orient !== "front") it.width = nv;
        } else if (it.type === "penalGlassSide" && fld === "width") {
          nv = Math.max(250, Math.min(600, Math.round(nv)));
          it.width = nv;
        } else {
          it[fld] = nv;
        }
        state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var ecNum = e.target.getAttribute("data-edit-corner");
    if (ecNum) {
      var kC = normalizeKitchen(state.curK);
      var nCw = parseOptNum(e.target);
      var cwVal = (nCw === null) ? 1000 : Math.max(750, Math.min(1600, Math.round(nCw)));
      if (ecNum === "2") kC.cornerSizeC = cwVal;
      else kC.cornerSize = cwVal;
      e.target.value = cwVal;
      kC._manualEdited = true;
      renderKitchen();
      toast("Нижний угол " + ecNum + ": " + cwVal + " мм (дв. " + (cwVal - D_LOW) + " мм)");
      return;
    }
    var euw = e.target.getAttribute("data-edit-up-wall");
    if (euw) {
      var ul = getUppersByWall(state.curK, euw);
      var ui = ul[Number(e.target.getAttribute("data-edit-up-idx"))];
      if (ui) {
        var uMetaE = UPPER_TYPES[ui.type] || UPPER_TYPES.B;
        var rawUw = Number(e.target.value) || (uMetaE.isCorner ? 840 : 150);
        if (uMetaE.isCorner) {
          rawUw = Math.max(500, Math.min(1400, Math.round(rawUw)));
          e.target.value = rawUw;
          if (euw === "C" || ui.atEnd) state.curK.upperCornerSizeC = rawUw;
          else state.curK.upperCornerSize = rawUw;
        }
        ui.width = rawUw;
        state.curK._manualEdited = true;
        // Сбрасываем сохранённые t при ручном редактировании ширины, чтобы шкафы перераспределились без наложения
        ul.forEach(function(x) { delete x.t; });
        renderKitchen();
      }
    }
    var eutw = e.target.getAttribute("data-edit-up-type-wall");
    if (eutw) {
      var ult = getUppersByWall(state.curK, eutw);
      var uit = ult[Number(e.target.getAttribute("data-edit-up-type-idx"))];
      if (uit) {
        uit.type = e.target.value; state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var eugw = e.target.getAttribute("data-edit-up-glass-wall");
    if (eugw) {
      var ulg = getUppersByWall(state.curK, eugw);
      var uig = ulg[Number(e.target.getAttribute("data-edit-up-glass-idx"))];
      if (uig) {
        uig.glass = e.target.value; state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var euglw = e.target.getAttribute("data-edit-up-glassled-wall");
    if (euglw) {
      var ulgl = getUppersByWall(state.curK, euglw);
      var uigl = ulgl[Number(e.target.getAttribute("data-edit-up-glassled-idx"))];
      if (uigl) {
        uigl.glassLed = e.target.value; state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var euagw = e.target.getAttribute("data-edit-up-antglass-wall");
    if (euagw) {
      var ulag = getUppersByWall(state.curK, euagw);
      var uiag = ulag[Number(e.target.getAttribute("data-edit-up-antglass-idx"))];
      if (uiag) {
        uiag.antGlass = e.target.value; state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var eudw = e.target.getAttribute("data-edit-up-doors-wall");
    if (eudw) {
      var uld = getUppersByWall(state.curK, eudw);
      var uidItem = uld[Number(e.target.getAttribute("data-edit-up-doors-idx"))];
      if (uidItem) {
        uidItem.doors = Math.max(0, Math.min(3, Math.floor(Number(e.target.value) || 0)));
        state.curK._manualEdited = true;
        renderKitchen();
      }
      return;
    }
    var euadw = e.target.getAttribute("data-edit-up-antdoors-wall");
    if (euadw) {
      var ulad = getUppersByWall(state.curK, euadw);
      var uiadItem = ulad[Number(e.target.getAttribute("data-edit-up-antdoors-idx"))];
      if (uiadItem) {
        uiadItem.antDoors = Math.max(0, Math.min(3, Math.floor(Number(e.target.value) || 0)));
        state.curK._manualEdited = true;
        renderKitchen();
      }
      return;
    }
  });

  document.getElementById("view-kitchen").addEventListener("click", function(e) {
    var dw = e.target.getAttribute("data-del-wall");
    if (dw) { var arrDel = getModsByWall(state.curK, dw); var remMod = arrDel.splice(Number(e.target.getAttribute("data-del-idx")), 1)[0]; state.curK._manualEdited = true; if (remMod && getModDrawerCount(remMod, state.curK.appliances) > 0) state.curK.drawers = sumModuleDrawers(state.curK); renderKitchen(); }
    var du = e.target.getAttribute("data-del-up-wall");
    if (du) {
      var ul = getUppersByWall(state.curK, du);
      ul.splice(Number(e.target.getAttribute("data-del-up-idx")), 1); state.curK._manualEdited = true;
      ul.forEach(function(x) { delete x.t; });
      renderKitchen();
    }
    var tudw = e.target.getAttribute("data-toggle-up-dryer-wall");
    if (tudw) {
      var uldT = getUppersByWall(state.curK, tudw);
      var uItT = uldT[Number(e.target.getAttribute("data-toggle-up-dryer-idx"))];
      if (uItT) {
        uItT.note = (uItT.note === "сушка") ? "" : "сушка";
        if (uItT.note === "сушка") uItT.mw = false;
        state.curK._manualEdited = true;
        renderKitchen();
      }
      return;
    }
    var tumww = e.target.getAttribute("data-toggle-up-mw-wall");
    if (tumww) {
      var ulmwT = getUppersByWall(state.curK, tumww);
      var uItMw = ulmwT[Number(e.target.getAttribute("data-toggle-up-mw-idx"))];
      if (uItMw) {
        uItMw.mw = !uItMw.mw;
        if (uItMw.mw) {
          if (uItMw.note === "сушка" || uItMw.note === "вытяжка") uItMw.note = "";
          if (!isStandardUpperMwSize(uItMw.width)) {
            toast("СВЧ добавлена в шкаф " + uItMw.width + " мм (стандарт: 450 и 600 мм)");
          } else {
            toast("Встроенная СВЧ добавлена в верхний модуль " + uItMw.width + " мм");
          }
        } else {
          toast("СВЧ убрана из верхнего модуля " + uItMw.width + " мм");
        }
        state.curK._manualEdited = true;
        renderKitchen();
      }
      return;
    }
    var tmld = e.target.getAttribute("data-toggle-mod-ld");
    if (tmld) {
      var kLD = normalizeKitchen(state.curK);
      var exIdx = kLD.lowerDryers.findIndex(function(ld) { return ld.modId === tmld; });
      if (exIdx >= 0) {
        kLD.lowerDryers.splice(exIdx, 1);
        toast("Сушка из нижнего ящика убрана");
      } else {
        var mwLD = snapDryerSize(e.target.getAttribute("data-mod-w") || 600);
        kLD.lowerDryers.push({ id: uid(), size: mwLD, modId: tmld });
        toast("Добавлена сушка в нижний ящик " + mwLD + " мм");
      }
      renderKitchen();
      return;
    }
    var muw = e.target.getAttribute("data-move-up-wall");
    if (muw) {
      var ulm = getUppersByWall(state.curK, muw);
      var ui1 = Number(e.target.getAttribute("data-move-up-idx"));
      var ui2 = ui1 + Number(e.target.getAttribute("data-dir"));
      if (ui2 >= 0 && ui2 < ulm.length) {
        var tmpU = ulm[ui1]; ulm[ui1] = ulm[ui2]; ulm[ui2] = tmpU;
        ulm.forEach(function(x) { delete x.t; });
        state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var xfFrom = e.target.getAttribute("data-xfer-from");
    if (xfFrom) {
      var xfIdx = Number(e.target.getAttribute("data-xfer-idx"));
      var xfTo = e.target.getAttribute("data-xfer-to");
      moveModToWall(state.curK, xfFrom, xfIdx, xfTo);
      return;
    }
    var mw = e.target.getAttribute("data-move-wall");
    if (mw) {
      var arr = getModsByWall(state.curK, mw);
      var i = Number(e.target.getAttribute("data-move-idx"));
      var j = i + Number(e.target.getAttribute("data-dir"));
      if (j >= 0 && j < arr.length) {
        var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; state.curK._manualEdited = true;
        renderKitchen();
      }
    }
    var mc = e.target.getAttribute("data-move-corner");
    if (mc) {
      if (mc === "C") state.curK.cornerOwnerC = "C";
      else if (mc === "A2") state.curK.cornerOwnerC = "A";
      else state.curK.cornerOwner = mc;
      autoBuildKitchen(state.curK); renderKitchen();
      toast("Нижний угол перенесён на стену " + wallLabelRu(mc === "A2" ? "A" : mc));
    }
    var dbw = e.target.getAttribute("data-dobor-bottle-wall");
    if (dbw) {
      var dbList = getModsByWall(state.curK, dbw);
      var dbItem = dbList[Number(e.target.getAttribute("data-dobor-bottle-idx"))];
      if (dbItem) {
        dbItem.type = "bottle";
        dbItem.drawers = 0; state.curK._manualEdited = true;
        renderKitchen();
        toast("Добор " + dbItem.width + " мм заменён на бутылочницу");
      }
    }
  });

  document.getElementById("kSaveBtn").addEventListener("click", function() {
    var c = clone(state.curK); c.kind = "kitchen";
    if (!c.id) c.id = uid();
    c.updatedAt = Date.now();
    state.curK.id = c.id;
    state.curK.updatedAt = c.updatedAt;
    if (state.deleted && state.deleted[c.id]) delete state.deleted[c.id];
    var i = state.projects.findIndex(function(p) { return p.id === c.id; });
    if (i >= 0) state.projects[i] = c; else state.projects.unshift(c);
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    syncEstimateToLinkedLead(c, calcKitchen(c).rounded);
    updateDirtyIndicators(); saveDraftDebounced();
    toast("Кухня сохранена");
  });
  function addUpperGapFromForm(centered) {
    var k = normalizeKitchen(state.curK);
    var wall = document.getElementById("kGapWall").value || "A";
    if (!isLayoutLOrU(k)) wall = "A";
    else if (!isLayoutU(k) && wall === "C") wall = "A";
    var kind = document.getElementById("kGapKind").value === "gap" ? "gap" : "window";
    var wLen = getKitchenWallLen(k, wall);
    var width = Math.max(100, Math.min(wLen, Math.round(Number(document.getElementById("kGapWidth").value) || 1200)));
    var from;
    if (centered) {
      from = Math.max(0, Math.round((wLen - width) / 2 / 10) * 10);
      document.getElementById("kGapFrom").value = from;
    } else {
      from = Math.max(0, Math.min(Math.max(0, wLen - width), Math.round(Number(document.getElementById("kGapFrom").value) || 0)));
    }
    k.upperGaps.push({ id: uid(), wall: wall, kind: kind, from: from, width: width });
    rebuildUppersOnly(k);
    renderKitchen();
    toast((kind === "window" ? "Добавлено окно " : "Добавлен пробел ") + width + " мм на стене " + wallLabelRu(wall));
  }
  document.getElementById("kAddGapBtn").addEventListener("click", function() { addUpperGapFromForm(false); });
  document.getElementById("kAddGapCenterBtn").addEventListener("click", function() { addUpperGapFromForm(true); });

  document.getElementById("kUpperGapsList").addEventListener("change", function(e) {
    var idxStr = e.target.getAttribute("data-gap-idx");
    var fld = e.target.getAttribute("data-gap-field");
    if (idxStr == null || !fld) return;
    var k = normalizeKitchen(state.curK);
    var g = k.upperGaps[Number(idxStr)];
    if (!g) return;
    if (fld === "wall") {
      g.wall = (e.target.value === "B" || e.target.value === "C") ? e.target.value : "A";
    } else if (fld === "kind") {
      g.kind = e.target.value === "gap" ? "gap" : "window";
    } else if (fld === "from") {
      var wLen1 = getKitchenWallLen(k, g.wall);
      g.from = Math.max(0, Math.min(Math.max(0, wLen1 - 100), Math.round(Number(e.target.value) || 0)));
    } else if (fld === "width") {
      var wLen2 = getKitchenWallLen(k, g.wall);
      g.width = Math.max(100, Math.min(wLen2, Math.round(Number(e.target.value) || 600)));
      if (g.from + g.width > wLen2) g.from = Math.max(0, wLen2 - g.width);
    }
    rebuildUppersOnly(k);
    renderKitchen();
  });

  document.getElementById("kUpperGapsList").addEventListener("click", function(e) {
    var k = normalizeKitchen(state.curK);
    var delIdx = e.target.getAttribute("data-gap-del");
    if (delIdx != null) {
      k.upperGaps.splice(Number(delIdx), 1);
      rebuildUppersOnly(k);
      renderKitchen();
      return;
    }
    var align = e.target.getAttribute("data-gap-align");
    if (align) {
      var g = k.upperGaps[Number(e.target.getAttribute("data-gap-idx"))];
      if (!g) return;
      var wLen = getKitchenWallLen(k, g.wall);
      if (align === "start") g.from = 0;
      else if (align === "center") g.from = Math.max(0, Math.round((wLen - g.width) / 2 / 10) * 10);
      else if (align === "end") g.from = Math.max(0, wLen - g.width);
      rebuildUppersOnly(k);
      renderKitchen();
    }
  });

  document.getElementById("kNewBtn").addEventListener("click", function() {
    var nk = {
      id: uid(), kind: "kitchen", name: "Новая кухня", layout: "L", wallA: 3000, wallB: 1800, ceiling: 2600,
      stretch: false, backlight: false, wallPanel: false, gola: false, golaUpper: false, aventosQty: 0, aventosType: "analog",
      falsh: false, falshHeight: 100, sideLowQty: 0, sideUpQty: 0, sideTallQty: 0,
      drawers: 3, facade: "egger", splitMaterials: false, zoneMats: defaultZoneMats("egger"),
      counterType: "skif38", hardwareBrand: "firmax",
      glassType: "plain", glassUpperAll: false, glassUpperLed: "none", glassAntAll: false, glassAntLed: "none", glassPenalOvenTop: false, glassPenalOvenLed: "none",
      deliveryCity: "", deliveryCustom: 0,
      backlightOverHood: false, customExtras: [], mountMode: "separate_10", mountFix: 15000,
      wallC: 2000, wallBSide: "right", cornerOwner: "B", cornerSize: 1000, upperCornerSize: 0, cornerOwnerC: "C", cornerSizeC: 1000, upperCornerSizeC: 0,
      colors3d: defaultColors3D(),
      island: defaultIsland(),
      appliances: defaultAppliances(), upperGaps: [], lowerDryers: [], modsA: [], modsB: [], modsC: [], uppersA: [], uppersB: [], uppersC: [], autoWarnings: []
    };
    autoBuildKitchen(nk);
    state.curK = nk; resetHistoryStack("kitchen", state.curK);
    renderKitchen();
  });
  function printWithClass(cls) {
    document.body.classList.remove("print-client", "print-workshop", "print-bundle");
    if (cls) document.body.classList.add(cls);
    var cleanup = function() {
      document.body.classList.remove("print-client", "print-workshop", "print-bundle");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
  }
  // Переключатели схем (Кухня и Шкаф)
  var kSchemeTabs = document.getElementById("kSchemeTabs");
  if (kSchemeTabs) {
    kSchemeTabs.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-k-scheme]");
      if (!btn) return;
      var mode = btn.getAttribute("data-k-scheme");
      kSchemeTabs.querySelectorAll("[data-k-scheme]").forEach(function(b) {
        b.classList.toggle("active", b === btn);
      });
      document.getElementById("kSvgElevBox").classList.toggle("svg-pane-hidden", mode !== "elev" && mode !== "all");
      var hide3d = (mode !== "3d" && mode !== "all");
      document.getElementById("kSvg3DBox").classList.toggle("svg-pane-hidden", hide3d);
      var bar3d = document.getElementById("k3DColorBar");
      if (bar3d) bar3d.classList.toggle("svg-pane-hidden", hide3d);
      var edit3d = document.getElementById("k3DEditBar");
      if (edit3d) edit3d.classList.toggle("svg-pane-hidden", hide3d);
      document.getElementById("kSvgPlanBox").classList.toggle("svg-pane-hidden", mode !== "plan" && mode !== "all");
    });
  }
  // Цвета фасадов и фальш-панелей в 3D-аксонометрии (шаг 3 + быстрая панель над 3D)
  populate3DColorSelects();
  [
    ["c3dLower", "lower"], ["c3dUpper", "upper"], ["c3dFridgeUp", "fridgeUp"], ["c3dAntresol", "antresol"],
    ["c3dPenal", "penal"], ["c3dFalsh", "falsh"], ["c3dFalshFridge", "falshFridge"], ["c3dFalshPenal", "falshPenal"], ["c3dPlinth", "plinth"], ["c3dPlinthPenal", "plinthPenal"], ["c3dCounter", "counter"], ["c3dApron", "apron"]
  ].forEach(function(pair) {
    var el = document.getElementById(pair[0]);
    if (!el) return;
    el.addEventListener("change", function() {
      var k = normalizeKitchen(state.curK);
      k.colors3d[pair[1]] = this.value;
      renderKitchen();
    });
  });
  var c3dApplyAllBtn = document.getElementById("c3dApplyAllBtn");
  if (c3dApplyAllBtn) {
    c3dApplyAllBtn.addEventListener("click", function() {
      var k = normalizeKitchen(state.curK);
      var col = k.colors3d.lower || "white";
      k.colors3d = { lower: col, upper: col, fridgeUp: "auto", antresol: "auto", penal: "auto", falsh: "auto", falshFridge: "auto", falshPenal: "auto", plinth: "auto", plinthPenal: "auto", counter: k.colors3d.counter || "auto", apron: k.colors3d.apron || "auto" };
      renderKitchen();
      toast("Вся кухня в 3D: " + (KITCHEN_3D_COLORS[col] ? KITCHEN_3D_COLORS[col].name : col));
    });
  }
  var c3dResetBtn = document.getElementById("c3dResetBtn");
  if (c3dResetBtn) {
    c3dResetBtn.addEventListener("click", function() {
      var k = normalizeKitchen(state.curK);
      k.colors3d = defaultColors3D();
      renderKitchen();
      toast("Цвета 3D сброшены (белый)");
    });
  }
  var c3dShow3DBtn = document.getElementById("c3dShow3DBtn");
  if (c3dShow3DBtn) {
    c3dShow3DBtn.addEventListener("click", function() {
      var btn3d = document.querySelector('#kSchemeTabs [data-k-scheme="3d"]');
      if (btn3d) btn3d.click();
      var box3d = document.getElementById("k3DColorBar");
      if (box3d && box3d.scrollIntoView) box3d.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
  var k3DZoneTabs = document.getElementById("k3DZoneTabs");
  if (k3DZoneTabs) {
    k3DZoneTabs.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-c3d-zone]");
      if (!btn) return;
      active3DColorZone = btn.getAttribute("data-c3d-zone") || "all";
      renderKitchen3DColorsUI(state.curK);
    });
  }
  var k3DSwatches = document.getElementById("k3DSwatches");
  if (k3DSwatches) {
    k3DSwatches.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-c3d-val]");
      if (!btn) return;
      var val = btn.getAttribute("data-c3d-val");
      var k = normalizeKitchen(state.curK);
      if (active3DColorZone === "counter") k3DBrushCounterColor = val;
      else if (active3DColorZone === "apron") k3DBrushApronColor = val;
      else if (val !== "auto") k3DBrushColor = val;
      if (active3DColorZone === "all") {
        if (KITCHEN_3D_COLORS[val]) {
          k.colors3d = { lower: val, upper: val, fridgeUp: "auto", antresol: "auto", penal: "auto", falsh: "auto", falshFridge: "auto", falshPenal: "auto", plinth: "auto", plinthPenal: "auto", counter: k.colors3d.counter || "auto", apron: k.colors3d.apron || "auto" };
        }
      } else {
        k.colors3d[active3DColorZone] = val;
      }
      renderKitchen();
    });
  }
  var k3DRotateBtn = document.getElementById("k3DRotateBtn");
  if (k3DRotateBtn) {
    k3DRotateBtn.addEventListener("click", function() {
      var k = normalizeKitchen(state.curK);
      k.cam3dFlip = !k.cam3dFlip;
      renderKitchen();
      toast(k.cam3dFlip ? "3D: обратный ракурс" : "3D: основной ракурс");
    });
  }

  /* =====================================================================
     v46: ИНТЕРАКТИВНЫЙ ВЫБОР, ПЕРЕСТАНОВКА И РАЗМЕРЫ МОДУЛЕЙ НА 3D
     ===================================================================== */
  var k3DSelection = null;
  var k3DSelectionProjId = "";
  var k3DBrushMode = false;
  var k3DBrushColor = "cashmere";
  var k3DBrushCounterColor = "white_marble";
  var k3DBrushApronColor = "white_marble";
  var LS_K3D_LINK_KEY = "mebel_calc_2026_k3d_link_v1";
  var k3DLinkUpper = true;
  try {
    var savedLink = window.localStorage.getItem(LS_K3D_LINK_KEY);
    if (savedLink === "0") k3DLinkUpper = false;
  } catch (e) {}
  var k3DDrag = null;
  var k3DSuppressNextClick = false;
  var K3D_STD_WIDTHS = [150, 200, 250, 300, 350, 400, 450, 500, 600, 650, 700, 800, 900, 1000, 1200];

  function syncK3DToolButtons() {
    var brBtn = document.getElementById("k3DBrushBtn");
    if (brBtn) {
      brBtn.classList.toggle("active", !!k3DBrushMode);
      brBtn.textContent = k3DBrushMode ? "🖌 Кисть: ВКЛ" : "🖌 Кисть";
    }
    var box3 = document.getElementById("kSvg3DBox");
    if (box3) box3.classList.toggle("k3d-brush-active", !!k3DBrushMode);
    var lkBtn = document.getElementById("k3DLinkUpBtn");
    if (lkBtn) {
      lkBtn.classList.toggle("active", !!k3DLinkUpper);
      lkBtn.textContent = k3DLinkUpper ? "🔗 Верх: ВКЛ" : "🔗 Верх";
    }
    var eqBtn = document.getElementById("k3DEqualizeBtn");
    if (eqBtn) eqBtn.disabled = !k3DSelection || (k3DSelection && k3DSelection.kind === "corner");
  }

  function getK3DWidthPresets(res) {
    if (!res) return [300, 400, 450, 500, 600, 700, 800, 900];
    if (res.kind === "corner") return [900, 1000, 1100, 1200];
    if (res.kind === "upper_corner") return [640, 740, 840, 940, 1040];
    if (res.tier === "up") return [300, 400, 450, 500, 600, 700, 800, 900];
    var tp = res.item && res.item.type;
    if (tp === "bottle") return [150, 200, 300];
    if (tp === "dobor") return [50, 100, 150, 200];
    if (tp === "dw") return [450, 600];
    if (tp === "washer") return [600, 650, 700];
    if (tp === "penalGlassSide") return (res.item.orient === "front") ? [300, 350, 400, 450, 500, 600] : [200, 250, 300, 350, 400];
    return [300, 400, 450, 500, 600, 700, 800, 900];
  }

  function snapK3DWidth(rawW, fineMode) {
    if (fineMode) return Math.round(rawW / 10) * 10;
    for (var i = 0; i < K3D_STD_WIDTHS.length; i++) {
      if (Math.abs(rawW - K3D_STD_WIDTHS[i]) <= 14) return K3D_STD_WIDTHS[i];
    }
    return Math.round(rawW / 50) * 50;
  }

  function duplicateSelected3DModule(silent) {
    var k = normalizeKitchen(state.curK);
    var res = resolveK3DSelection(k);
    if (!res || !res.arr || res.kind === "corner") return false;
    var copy = clone(res.item);
    copy.id = uid();
    if (res.tier === "up") {
      delete copy.t;
      if (copy.note === "сушка") copy.note = "";
      if (copy.note === "вытяжка") copy.note = "";
    }
    res.arr.splice(res.idx + 1, 0, copy);
    if (res.tier === "up") res.arr.forEach(function(u) { if (u) delete u.t; });
    else k.drawers = sumModuleDrawers(k);
    k._manualEdited = true;
    k3DSelection = { wall: res.wall, tier: res.tier, kind: res.kind, id: copy.id, cornerNum: res.cornerNum || 0 };
    if (!silent) { renderKitchen(); toast("Модуль скопирован (" + (copy.width || 600) + " мм)"); }
    return true;
  }

  function fillSelected3DRemainder(silent) {
    var k = normalizeKitchen(state.curK);
    var res = resolveK3DSelection(k);
    if (!res) return false;
    var lay = computeLayout(k);
    var rem = getK3DWallRemInfo(k, lay, res.wall, res.tier);
    if (!rem || rem.diff === 0) return false;
    var targetW = (Number(res.item.width) || 600) + rem.diff;
    var ok = applyK3DWidth(k, res, targetW, true);
    if (ok && !silent) {
      renderKitchen();
      toast("Ширина изменена: " + res.item.width + " мм");
    }
    return ok;
  }

  function changeSelected3DType(newType, silent) {
    var k = normalizeKitchen(state.curK);
    var res = resolveK3DSelection(k);
    if (!res || !res.arr || res.kind === "corner") return false;
    var it = res.item;
    if (res.tier === "up") {
      if (!UPPER_TYPES[newType] || it.type === newType) return false;
      var wasCorner = !!(UPPER_TYPES[it.type] && UPPER_TYPES[it.type].isCorner);
      var willCorner = !!UPPER_TYPES[newType].isCorner;
      it.type = newType;
      if (UPPER_TYPES[newType].isGap) { it.note = ""; it.mw = false; it.glass = "solid"; }
      if (willCorner && !wasCorner) { it.width = Math.max(500, Math.min(1400, (Number(it.width) || 600) + D_UP)); it.mw = false; it.note = ""; }
      else if (wasCorner && !willCorner) { it.width = Math.max(300, Math.min(1000, (Number(it.width) || 900) - D_UP)); }
      res.arr.forEach(function(u) { if (u) delete u.t; });
      k3DSelection.kind = willCorner ? "upper_corner" : "upper";
    } else {
      if (!MODULE_TYPES[newType] || it.type === newType) return false;
      var oldId = it.id;
      var oldW = Number(it.width) || 600;
      it.type = newType;
      if (Array.isArray(k.lowerDryers) && !canHaveDrawers(newType)) {
        k.lowerDryers = k.lowerDryers.filter(function(ld) { return !ld || ld.modId !== oldId; });
      }
      if (!canHaveDrawers(newType)) it.drawers = 0;
      if (newType === "washer") { it.width = 650; it.doors = 2; it.noFacade = false; it.note = ""; }
      else if (newType === "dw") { it.width = (oldW === 450 || oldW === 600) ? oldW : 600; it.note = ""; }
      else if (newType === "bottle") { it.width = (oldW <= 300 && oldW >= 150) ? oldW : 200; it.note = ""; }
      else if (newType === "oven") { it.width = 600; it.ovenDrawer = it.ovenDrawer || (k.appliances && k.appliances.ovenDrawer) || "bottom"; it.note = ""; }
      else if (newType === "cooktop") { it.width = oldW >= 450 ? oldW : 600; it.note = ""; }
      else if (newType === "penal") { it.width = 600; it.penalLower = it.penalLower || "1drawer"; it.hasMw = (it.hasMw !== false); it.note = ""; }
      else if (newType === "penalG") { it.width = 600; it.penalGlass = it.penalGlass || "solid"; it.shelves = it.shelves || 5; it.note = ""; }
      else if (newType === "penalGlassSide") { it.orient = it.orient || "side"; it.depth = it.depth || 300; it.width = it.orient === "front" ? 400 : it.depth; it.shelves = it.shelves || 5; it.note = ""; }
      else if (newType === "xl") { it.width = 600; it.xlOpening = it.xlOpening || "handles"; it.note = ""; }
      else if (newType === "fridge") { it.width = oldW >= 550 ? oldW : 600; it.height = it.height || 2000; it.hasUpper = (it.hasUpper !== false); it.note = ""; }
      else if (newType === "dobor") { it.width = Math.min(300, Math.max(50, oldW)); it.note = ""; }
      k.drawers = sumModuleDrawers(k);
    }
    k._manualEdited = true;
    if (!silent) { renderKitchen(); toast("Тип модуля изменён"); }
    return true;
  }

  function equalizeK3DRow(k, wallKey, tier, silent) {
    var lay = computeLayout(k);
    var rem = getK3DWallRemInfo(k, lay, wallKey, tier);
    if (!rem) return false;
    var arr = (tier === "up") ? getUppersByWall(k, wallKey) : getModsByWall(k, wallKey);
    if (!Array.isArray(arr) || !arr.length) return false;
    var flex = [];
    if (tier === "up") {
      flex = arr.filter(function(u) {
        var mt = UPPER_TYPES[u.type];
        return mt && !mt.isCorner && !mt.isGap && u.note !== "вытяжка" && u.note !== "сушка" && !u.mw;
      });
      if (!flex.length) {
        flex = arr.filter(function(u) {
          var mt = UPPER_TYPES[u.type];
          return mt && !mt.isCorner && !mt.isGap;
        });
      }
    } else {
      flex = arr.filter(function(m) { return m.type === "base"; });
    }
    if (!flex.length) {
      if (!silent) toast("На стене " + wallLabelRu(wallKey) + " нет свободных базовых шкафов для выравнивания");
      return false;
    }
    var curFlexSum = flex.reduce(function(s, x) { return s + (Number(x.width) || 0); }, 0);
    var targetTotal = curFlexSum + rem.diff;
    var minUnit = 200;
    if (targetTotal < flex.length * minUnit) {
      if (!silent) toast("Места не хватает для выравнивания (нужно от " + (flex.length * minUnit) + " мм)");
      return false;
    }
    var n = flex.length;
    var each = Math.floor(targetTotal / n / 10) * 10;
    var leftMm = targetTotal - each * n;
    for (var i = 0; i < n; i++) flex[i].width = each;
    var ix = 0;
    while (leftMm >= 10) { flex[ix].width += 10; leftMm -= 10; ix = (ix + 1) % n; }
    if (leftMm > 0) flex[0].width += leftMm;
    if (tier === "up") arr.forEach(function(u) { if (u) delete u.t; });
    k._manualEdited = true;
    if (!silent) {
      renderKitchen();
      toast("Выровнено " + n + " шк. на стене " + wallLabelRu(wallKey) + " (по ~" + each + " мм)");
    }
    return true;
  }

  function add3DModuleAtWallEnd(wallKey, tier, silent) {
    var k = normalizeKitchen(state.curK);
    var lay = computeLayout(k);
    var rem = getK3DWallRemInfo(k, lay, wallKey, tier);
    var wDef = 600;
    if (rem && rem.diff >= 150 && rem.diff <= 900) wDef = Math.round(rem.diff / 10) * 10;
    if (tier === "up") {
      var upArr = getUppersByWall(k, wallKey);
      var hiU = heightInfo(k);
      var nu = { id: uid(), type: hiU.upTier || "B", width: wDef };
      upArr.push(nu);
      upArr.forEach(function(u) { if (u) delete u.t; });
      k3DSelection = { wall: wallKey, tier: "up", kind: "upper", id: nu.id, cornerNum: 0 };
    } else {
      var lowArr = getModsByWall(k, wallKey);
      var nm = createManualMod("base", wDef);
      lowArr.push(nm);
      k.drawers = sumModuleDrawers(k);
      k3DSelection = { wall: wallKey, tier: "low", kind: "mod", id: nm.id, cornerNum: 0 };
    }
    k._manualEdited = true;
    k3DSelectionProjId = (k.id ? String(k.id) : "");
    if (!silent) {
      renderKitchen();
      toast("Добавлен модуль " + wDef + " мм (" + wallLabelRu(wallKey) + " · " + (tier === "up" ? "верх" : "низ") + ")");
    }
    return true;
  }

  function cycleSelected3DModule(step) {
    var k = normalizeKitchen(state.curK);
    var res = resolveK3DSelection(k);
    if (!res || !res.arr || !res.arr.length) return false;
    var n = res.arr.length;
    var ni = (res.idx + (step > 0 ? 1 : -1) + n) % n;
    var tgt = res.arr[ni];
    var isUpC = (res.tier === "up" && UPPER_TYPES[tgt.type] && UPPER_TYPES[tgt.type].isCorner);
    k3DSelection = { wall: res.wall, tier: res.tier, kind: isUpC ? "upper_corner" : (res.tier === "up" ? "upper" : "mod"), id: tgt.id, cornerNum: isUpC ? (tgt.atEnd ? 2 : 1) : 0 };
    renderKitchen();
    return true;
  }

  function paint3DZoneWithBrush(zoneKey, silent) {
    if (!zoneKey) return false;
    var k = normalizeKitchen(state.curK);
    if (!k.colors3d) k.colors3d = defaultColors3D();
    if (zoneKey === "counter") {
      var useCt = (active3DColorZone === "counter") ? k3DBrushCounterColor : (KITCHEN_3D_COUNTER_COLORS[k3DBrushColor] ? k3DBrushColor : k3DBrushCounterColor);
      k.colors3d.counter = useCt;
      if (!silent) { renderKitchen(); toast("Столешница: " + KITCHEN_3D_COUNTER_COLORS[useCt].name); }
      return true;
    }
    if (zoneKey === "apron") {
      var useAp = (active3DColorZone === "apron") ? k3DBrushApronColor : (KITCHEN_3D_APRON_COLORS[k3DBrushColor] ? k3DBrushColor : k3DBrushApronColor);
      k.colors3d.apron = useAp;
      if (!silent) { renderKitchen(); toast("Фартук: " + KITCHEN_3D_APRON_COLORS[useAp].name); }
      return true;
    }
    if (KITCHEN_3D_COLORS[k3DBrushColor]) {
      k.colors3d[zoneKey] = k3DBrushColor;
      var zRu = { lower: "Низ", upper: "Верх", antresol: "Антресоль", penal: "Пеналы", fridgeUp: "Над ХЛ", falsh: "Фальш-панель", falshFridge: "Планка над ХЛ", falshPenal: "Планка пенала", plinth: "Цоколь", plinthPenal: "Цоколь пенала" }[zoneKey] || zoneKey;
      if (!silent) { renderKitchen(); toast("Кисть: " + zRu + " → " + KITCHEN_3D_COLORS[k3DBrushColor].name); }
      return true;
    }
    return false;
  }

  function syncK3DSelectionForProject(k) {
    var pid = (k && k.id) ? String(k.id) : "";
    if (pid !== k3DSelectionProjId) {
      k3DSelectionProjId = pid;
      k3DSelection = null;
    }
  }

  function getK3DVisualDir(k, wallKey) {
    var bRight = isLayoutLOrU(k) && ((k.wallBSide || "right") === "right");
    var camFlip = !!(k && k.cam3dFlip);
    var camLeft = camFlip ? !bRight : bRight;
    return (wallKey === "A") ? (bRight ? -1 : 1) : (camLeft ? 1 : -1);
  }

  function resolveK3DSelection(k) {
    if (!k3DSelection || !k) return null;
    var s = k3DSelection;
    if (s.kind === "corner") {
      var cNum = s.cornerNum === 2 ? 2 : 1;
      var ownerW = (cNum === 2) ? (k.cornerOwnerC || "C") : (k.cornerOwner || "B");
      if (!isLayoutLOrU(k) || (cNum === 2 && !isLayoutU(k))) { k3DSelection = null; return null; }
      return {
        sel: { wall: ownerW, tier: "low", kind: "corner", cornerNum: cNum, id: "corner_" + cNum },
        wall: ownerW, tier: "low", kind: "corner", isCorner: true, cornerNum: cNum,
        item: { width: cNum === 2 ? (Number(k.cornerSizeC) || 1000) : (Number(k.cornerSize) || 1000) },
        arr: null, idx: -1
      };
    }
    var arr = (s.tier === "up") ? getUppersByWall(k, s.wall) : getModsByWall(k, s.wall);
    if (!Array.isArray(arr)) { k3DSelection = null; return null; }
    var idx = arr.findIndex(function(x) { return x && String(x.id) === String(s.id); });
    if (idx < 0) {
      // На случай, если модуль перенесли между стенами
      var allW = isLayoutU(k) ? ["A", "B", "C"] : (isLayoutLOrU(k) ? ["A", "B"] : ["A"]);
      for (var wi = 0; wi < allW.length; wi++) {
        var wk = allW[wi];
        var candArr = (s.tier === "up") ? getUppersByWall(k, wk) : getModsByWall(k, wk);
        var ci = candArr.findIndex(function(x) { return x && String(x.id) === String(s.id); });
        if (ci >= 0) { s.wall = wk; arr = candArr; idx = ci; break; }
      }
    }
    if (idx < 0) { k3DSelection = null; return null; }
    var item = arr[idx];
    var isUpC = (s.tier === "up" && UPPER_TYPES[item.type] && UPPER_TYPES[item.type].isCorner);
    return {
      sel: { wall: s.wall, tier: s.tier, kind: isUpC ? "upper_corner" : s.kind, cornerNum: isUpC ? (item.atEnd ? 2 : 1) : 0, id: item.id },
      wall: s.wall, tier: s.tier, kind: isUpC ? "upper_corner" : s.kind,
      isCorner: isUpC, cornerNum: isUpC ? (item.atEnd ? 2 : 1) : 0,
      item: item, arr: arr, idx: idx
    };
  }

  function moveSelected3DModule(visualDir) {
    var k = normalizeKitchen(state.curK);
    var res = resolveK3DSelection(k);
    if (!res || !res.arr || res.kind === "corner") return false;
    var dtDir = getK3DVisualDir(k, res.wall);
    var delta = (visualDir > 0 ? 1 : -1) * dtDir;
    var targetIdx = res.idx + delta;
    if (targetIdx < 0 || targetIdx >= res.arr.length) return false;
    var moved = res.arr[res.idx];
    res.arr[res.idx] = res.arr[targetIdx];
    res.arr[targetIdx] = moved;
    if (res.tier === "up") {
      res.arr.forEach(function(u) { if (u) delete u.t; });
    } else if (k3DLinkUpper && moved) {
      var targetNote = (moved.type === "cooktop" || moved.type === "oven") ? "вытяжка" : (moved.note === "мойка" ? "сушка" : "");
      if (targetNote) {
        var uArrL = getUppersByWall(k, res.wall);
        var uIdxL = uArrL.findIndex(function(u) { return u && u.note === targetNote; });
        var uTgtL = uIdxL + delta;
        if (uIdxL >= 0 && uTgtL >= 0 && uTgtL < uArrL.length) {
          var tmpU = uArrL[uIdxL];
          uArrL[uIdxL] = uArrL[uTgtL];
          uArrL[uTgtL] = tmpU;
          uArrL.forEach(function(u) { if (u) delete u.t; });
        }
      }
    }
    k._manualEdited = true;
    renderKitchen();
    return true;
  }

  function buildK3DDoorPillsHtml(prop, explicitVal, frontW, label, fixedAuto) {
    var cur = Math.max(0, Math.min(3, Math.floor(Number(explicitVal) || 0)));
    var defD = fixedAuto ? fixedAuto : getDefaultKitchenDoors(frontW);
    var opts = [
      { v: 0, l: "Авто (" + defD + ")" },
      { v: 1, l: "1" },
      { v: 2, l: "2" },
      { v: 3, l: "3" }
    ];
    return '<div class="k3d-door-pills" role="group" aria-label="' + esc(label || "Створки") + '">' +
      '<span class="k3d-door-lbl">' + esc(label || "Створки") + ':</span>' +
      opts.map(function(o) {
        return '<button type="button" class="k3d-door-pill' + (cur === o.v ? ' active' : '') + '" data-k3d-door-prop="' + esc(prop) + '" data-k3d-door-val="' + o.v + '">' + esc(o.l) + '</button>';
      }).join("") +
    '</div>';
  }

  function applyK3DDoorCount(k, res, prop, rawVal) {
    if (!k || !res || !res.item || res.kind === "corner") return false;
    if (["doors", "topDoors", "antDoors"].indexOf(prop) < 0) return false;
    var nv = Math.max(0, Math.min(3, Math.floor(Number(rawVal) || 0)));
    res.item[prop] = nv;
    k._manualEdited = true;
    return true;
  }

  function deleteSelected3DModule(silent) {
    var k = normalizeKitchen(state.curK);
    var rD = resolveK3DSelection(k);
    if (!rD || !rD.arr || rD.kind === "corner") return false;
    var remItem = rD.arr.splice(rD.idx, 1)[0];
    var prunedDryers = 0;
    if (rD.tier === "up") {
      rD.arr.forEach(function(u) { if (u) delete u.t; });
    } else {
      k.drawers = sumModuleDrawers(k);
      if (remItem && remItem.id && Array.isArray(k.lowerDryers)) {
        var beforeD = k.lowerDryers.length;
        k.lowerDryers = k.lowerDryers.filter(function(ld) { return !ld || ld.modId !== remItem.id; });
        prunedDryers = beforeD - k.lowerDryers.length;
      }
    }
    k._manualEdited = true;
    k3DSelection = null;
    if (!silent) {
      renderKitchen();
      toast("Модуль удалён" + (prunedDryers > 0 ? " (+ привяз. сушка)" : "") + " · отмена: Ctrl+Z");
    }
    return true;
  }

  function getK3DWallRemInfo(k, lay, wallKey, tier) {
    if (!lay) return null;
    var wObj = wallKey === "B" ? lay.wallB : (wallKey === "C" ? lay.wallC : lay.wallA);
    if (!wObj) return null;
    if (tier === "up") {
      var upUsed = (getUppersByWall(k, wallKey) || []).reduce(function(s, u) { return s + (Number(u.width) || 0); }, 0);
      var upDiff = wObj.len - upUsed;
      return { used: upUsed, total: wObj.len, diff: upDiff };
    }
    var frSideT = getFridgeSideThickness(k);
    var lowUsed = (getModsByWall(k, wallKey) || []).reduce(function(s, m) { return s + getModWallWidth(m, frSideT); }, 0) + wObj.reserve + (wObj.reserve2 || 0);
    return { used: lowUsed, total: wObj.len, diff: wObj.len - lowUsed };
  }

  function renderK3DEditBar(k, lay, forceRebuild) {
    var bar = document.getElementById("k3DEditBar");
    if (!bar) return;
    var res = resolveK3DSelection(k);
    if (!res) {
      bar.classList.remove("has-sel");
      bar.setAttribute("data-k3d-sig", "");
      bar.innerHTML = '<div class="k3d-edit-hint"><span>' + (k3DBrushMode ? '🖌 Режим кисти активен: выберите цвет выше и нажмите на шкафы, столешницу, цоколь или фартук на 3D (Esc — выйти).' : '👆 Нажмите на любой модуль на 3D — можно двигать стрелками или мышкой, тянуть за синее ребро, менять тип, ширину, створки и удалять.') + '</span></div>';
      return;
    }
    bar.classList.add("has-sel");
    var wLbl = wallLabelRu(res.wall);
    var tierLbl = res.tier === "up" ? "Верх" : "Низ";
    var it = res.item;
    var isL = isLayoutLOrU(k), isU = isLayoutU(k);
    var rem = getK3DWallRemInfo(k, lay, res.wall, res.tier);
    var remCls = !rem ? "" : (rem.diff < 0 ? "err" : (rem.diff === 0 ? "ok" : "warn"));
    var remTxt = !rem ? "" : (rem.diff === 0 ? ("стена " + wLbl + ": ровно") : (rem.diff > 0 ? ("ост. " + wLbl + ": " + rem.diff + " мм") : ("перебор " + wLbl + ": " + Math.abs(rem.diff) + " мм")));

    var title = "";
    var curW = Math.round(Number(it.width) || 600);
    var minW = 50, maxW = 2000;
    if (res.kind === "corner") {
      title = "Нижний угол " + (res.cornerNum === 2 ? "А–В" : "А–Б") + " (дв. " + Math.max(0, curW - D_LOW) + " мм)";
      minW = 750; maxW = 1600;
    } else if (res.kind === "upper_corner") {
      title = "Верхний угол (дв. " + Math.max(0, curW - D_UP) + " мм)";
      minW = 500; maxW = 1400;
    } else if (res.tier === "up") {
      var uMeta = UPPER_TYPES[it.type] || UPPER_TYPES.B;
      title = (uMeta.isGap ? "Пробел " : (it.mw ? "Верх + СВЧ " : "Верх ")) + curW + " мм";
      minW = 100; maxW = 4000;
    } else {
      var mMeta = MODULE_TYPES[it.type] || MODULE_TYPES.base;
      title = mMeta.short + " " + curW + " мм" + (it.note ? (" (" + it.note + ")") : "");
      minW = (it.type === "penalGlassSide" && it.orient !== "front") ? 200 : ((it.type === "dobor") ? 50 : 150);
      maxW = (it.type === "penalGlassSide") ? (it.orient === "front" ? 600 : 400) : 1400;
    }

    var dtDir = getK3DVisualDir(k, res.wall);
    var canLeft = !!(res.arr && res.kind !== "corner" && (res.idx - dtDir) >= 0 && (res.idx - dtDir) < res.arr.length);
    var canRight = !!(res.arr && res.kind !== "corner" && (res.idx + dtDir) >= 0 && (res.idx + dtDir) < res.arr.length);

    var hiBar = heightInfo(k);
    var uiSig = [res.wall, res.tier, res.kind, res.sel.id, it.type || "", it.orient || "", it.drawers || 0, it.doors || 0, it.topDoors || 0, it.antDoors || 0, it.glass || "", it.antGlass || "", it.topGlass || "", it.penalGlass || "", it.mw ? 1 : 0, it.noFacade ? 1 : 0, hiBar.hasAnt ? 1 : 0, hiBar.effH > 2700 ? 1 : 0, isL ? 1 : 0, isU ? 1 : 0, k.wallBSide || "right", k.cam3dFlip ? 1 : 0].join("|");
    var existingW = bar.querySelector("#k3dEditWidth");
    var isFocusedHere = !!(document.activeElement && bar.contains(document.activeElement) && document.activeElement.tagName === "INPUT");

    if (!forceRebuild && existingW && bar.getAttribute("data-k3d-sig") === uiSig && isFocusedHere) {
      var tEl = bar.querySelector("#k3dEditTitleTxt"); if (tEl) tEl.textContent = title;
      var rEl = bar.querySelector("#k3dEditRemPill"); if (rEl) { rEl.textContent = remTxt; rEl.className = "k3d-rem-pill " + remCls; }
      var lBtn = bar.querySelector('[data-k3d-move="-1"]'); if (lBtn) lBtn.disabled = !canLeft;
      var rtBtn = bar.querySelector('[data-k3d-move="1"]'); if (rtBtn) rtBtn.disabled = !canRight;
      return;
    }

    var moveHtml = "";
    if (res.kind === "corner") {
      var targetOwner = res.cornerNum === 2 ? (res.wall === "C" ? "A2" : "C") : (res.wall === "B" ? "A" : "B");
      var targetLbl = targetOwner === "A2" ? "А" : wallLabelRu(targetOwner);
      moveHtml = '<button class="btn btn-sm" type="button" data-k3d-corner-flip="' + targetOwner + '">⇄ Угол на стену ' + targetLbl + '</button>';
    } else {
      moveHtml = '<button class="btn btn-sm k3d-arrow-btn" type="button" data-k3d-move="-1" title="Сдвинуть влево на 3D (←)"' + (canLeft ? '' : ' disabled') + '>←</button>' +
        '<button class="btn btn-sm k3d-arrow-btn" type="button" data-k3d-move="1" title="Сдвинуть вправо на 3D (→)"' + (canRight ? '' : ' disabled') + '>→</button>';
      if (res.tier === "low" && isL) {
        var oWalls = (isU ? ["A", "B", "C"] : ["A", "B"]).filter(function(wk) { return wk !== res.wall; });
        moveHtml += oWalls.map(function(tw) {
          return '<button class="btn btn-sm" type="button" data-k3d-xfer="' + tw + '" title="Перенести на стену ' + wallLabelRu(tw) + '">→' + wallLabelRu(tw) + '</button>';
        }).join("");
      }
    }

    var extraDimsHtml = "";
    if (res.tier === "low" && res.kind === "mod" && it.type === "fridge") {
      extraDimsHtml = '<span class="mod-meta" style="margin-left:4px;">В:</span><input type="number" inputmode="numeric" class="k3d-edit-w-input" id="k3dEditHeight" min="1200" max="2500" step="10" value="' + (Number(it.height) || 2000) + '" title="Высота холодильника (мм)">';
    } else if (res.tier === "low" && res.kind === "mod" && it.type === "penalGlassSide") {
      extraDimsHtml = '<span class="mod-meta" style="margin-left:4px;">Гл:</span><input type="number" inputmode="numeric" class="k3d-edit-w-input" id="k3dEditDepth" min="200" max="400" step="10" value="' + (Number(it.depth) || 300) + '" title="Глубина бокового пенала (мм)">';
    }

    var optsHtml = "";
    if (res.tier === "low" && res.kind === "mod") {
      if (canHaveDrawers(it.type)) {
        var dc = Math.max(0, Math.min(4, Math.floor(Number(it.drawers) || 0)));
        optsHtml += '<select class="mod-d-input" style="width:88px !important;" data-k3d-opt="drawers" title="Ящики">' +
          [0, 1, 2, 3, 4].map(function(v) { return '<option value="' + v + '"' + (dc === v ? ' selected' : '') + '>' + (v === 0 ? 'Дверца' : v + ' ящ.') + '</option>'; }).join("") + '</select>';
        if (dc === 0) {
          optsHtml += buildK3DDoorPillsHtml("doors", it.doors, curW, "Створки");
        }
      } else if (it.type === "washer") {
        optsHtml += '<button class="btn btn-sm' + (it.noFacade ? ' btn-primary' : '') + '" type="button" data-k3d-toggle-washfac="1" title="Переключить: с фасадами (полбазы H/2) или без фасадов (корпус 0 ₽)">' + (it.noFacade ? '✓ Без фасадов (0 ₽)' : 'С фасадами') + '</button>';
        if (!it.noFacade) {
          optsHtml += buildK3DDoorPillsHtml("doors", it.doors, curW, "Створки СМ", 2);
        }
      } else if (it.type === "oven") {
        var od = it.ovenDrawer || "bottom";
        optsHtml += '<select class="mod-d-input" style="width:102px !important;" data-k3d-opt="ovenDrawer">' +
          '<option value="bottom"' + (od === "bottom" ? ' selected' : '') + '>Ящ. под ДХ</option>' +
          '<option value="top"' + (od === "top" ? ' selected' : '') + '>Ящ. над ДХ</option>' +
          '<option value="none"' + (od === "none" ? ' selected' : '') + '>Без ящ.</option></select>';
      } else if (it.type === "penal") {
        var pl = it.penalLower || "1drawer";
        var mwOn = isPenalOvenHasMw(it, k);
        optsHtml += '<select class="mod-d-input" style="width:84px !important;" data-k3d-opt="penalLower">' +
          '<option value="1drawer"' + (pl === "1drawer" ? ' selected' : '') + '>1 ящ.</option>' +
          '<option value="2drawers"' + (pl === "2drawers" ? ' selected' : '') + '>2 ящ.</option>' +
          '<option value="door"' + (pl === "door" ? ' selected' : '') + '>Дверь</option></select>' +
          '<button class="btn btn-sm' + (mwOn ? ' btn-primary' : '') + '" type="button" data-k3d-toggle-penalmw="1">' + (mwOn ? '✓ СВЧ' : '+ СВЧ') + '</button>' +
          '<select class="mod-d-input" style="width:86px !important;" data-k3d-opt="topGlass">' +
          '<option value="auto"' + ((!it.topGlass || it.topGlass === "auto") ? ' selected' : '') + '>Общ.</option>' +
          '<option value="glass"' + (it.topGlass === "glass" ? ' selected' : '') + '>Стекло</option>' +
          '<option value="solid"' + (it.topGlass === "solid" ? ' selected' : '') + '>Глух.</option></select>' +
          buildK3DDoorPillsHtml("topDoors", it.topDoors, curW, "Створок верха");
        if (hiBar.hasAnt && hiBar.effH > 2700) {
          optsHtml += buildK3DDoorPillsHtml("antDoors", it.antDoors, curW, "Антр.");
        }
      } else if (it.type === "penalG") {
        optsHtml += '<select class="mod-d-input" style="width:88px !important;" data-k3d-opt="penalGlass">' +
          '<option value="solid"' + ((it.penalGlass || "solid") === "solid" ? ' selected' : '') + '>Глухой</option>' +
          '<option value="glass"' + (it.penalGlass === "glass" ? ' selected' : '') + '>Стекло</option></select>' +
          buildK3DDoorPillsHtml("doors", it.doors, curW, "Створки");
        if (hiBar.hasAnt && hiBar.effH > 2700) {
          optsHtml += buildK3DDoorPillsHtml("antDoors", it.antDoors, curW, "Антр.");
        }
      } else if (it.type === "penalGlassSide") {
        var sgFrontWBar = (getSideGlassOrient(it, k) === "side") ? D_LOW : curW;
        optsHtml += buildK3DDoorPillsHtml("doors", it.doors, sgFrontWBar, "Створки витр.");
      } else if (it.type === "xl" && hiBar.hasAnt && hiBar.effH > 2700) {
        optsHtml += buildK3DDoorPillsHtml("antDoors", it.antDoors, curW, "Антр.");
      }
    } else if (res.tier === "up" && UPPER_TYPES[it.type] && !UPPER_TYPES[it.type].isGap) {
      var uMetaBar = UPPER_TYPES[it.type];
      var uFrontWBar = res.isCorner ? Math.max(0, curW - D_UP) : curW;
      var uGl = it.glass || "auto";
      optsHtml += '<select class="mod-d-input" style="width:82px !important;" data-k3d-opt="glass" title="Стекло">' +
        '<option value="auto"' + (uGl === "auto" ? ' selected' : '') + '>Общ.</option>' +
        '<option value="glass"' + (uGl === "glass" ? ' selected' : '') + '>Стекло</option>' +
        '<option value="solid"' + (uGl === "solid" ? ' selected' : '') + '>Глух.</option></select>' +
        buildK3DDoorPillsHtml("doors", it.doors, uFrontWBar, "Створки");
      if (!res.isCorner) {
        optsHtml += '<button class="btn btn-sm' + (it.note === "сушка" ? ' btn-primary' : '') + '" type="button" data-k3d-toggle-up="dryer">Сушка</button>' +
          '<button class="btn btn-sm' + (it.mw ? ' btn-primary' : '') + '" type="button" data-k3d-toggle-up="mw">СВЧ</button>';
      }
      if (hiBar.hasAnt && (uMetaBar.tier === "B" || uMetaBar.tier === "B9")) {
        var uAGl = it.antGlass || "auto";
        optsHtml += '<select class="mod-d-input" style="width:94px !important;" data-k3d-opt="antGlass" title="Фасад антресоли">' +
          '<option value="auto"' + (uAGl === "auto" ? ' selected' : '') + '>Ант: общ.</option>' +
          '<option value="glass"' + (uAGl === "glass" ? ' selected' : '') + '>Ант: стекло</option>' +
          '<option value="solid"' + (uAGl === "solid" ? ' selected' : '') + '>Ант: глух.</option></select>' +
          buildK3DDoorPillsHtml("antDoors", it.antDoors, uFrontWBar, "Антр.");
      }
    }

    var typeSelHtml = "";
    if (res.kind !== "corner") {
      if (res.tier === "up") {
        typeSelHtml = '<select class="k3d-type-sel" data-k3d-change-type="1" title="Сменить тип верхнего модуля">' +
          Object.keys(UPPER_TYPES).map(function(uk) { return '<option value="' + uk + '"' + (it.type === uk ? ' selected' : '') + '>' + esc(UPPER_TYPES[uk].label) + '</option>'; }).join("") + '</select>';
      } else {
        typeSelHtml = '<select class="k3d-type-sel" data-k3d-change-type="1" title="Сменить тип нижнего модуля">' +
          Object.keys(MODULE_TYPES).map(function(mk) { return '<option value="' + mk + '"' + (it.type === mk ? ' selected' : '') + '>' + esc(MODULE_TYPES[mk].label) + '</option>'; }).join("") + '</select>';
      }
    }
    var fillRemBtn = (rem && rem.diff !== 0)
      ? '<button class="btn btn-sm" type="button" data-k3d-fill-rem="1" style="border-color:#16a34a;color:#166534;font-weight:700;" title="Подогнать ширину выбранного модуля точно под остаток стены">Добить (' + (rem.diff > 0 ? "+" : "") + rem.diff + ')</button>'
      : '';
    var wChips = getK3DWidthPresets(res);
    var wChipsHtml = '<div class="k3d-width-chips">' + wChips.map(function(wv) {
      return '<button type="button" class="k3d-width-chip' + (curW === wv ? ' active' : '') + '" data-k3d-setw="' + wv + '">' + wv + '</button>';
    }).join("") + '</div>';

    var actionsHtml = (res.kind !== "corner")
      ? ('<div class="k3d-edit-grp">' +
          '<button class="btn btn-sm" type="button" data-k3d-dup="1" title="Дублировать модуль рядом (Ctrl+D)">Копия</button>' +
          '<button class="btn btn-sm btn-danger" type="button" data-k3d-del="1" title="Удалить модуль (Del)">Удалить</button>' +
        '</div>')
      : '';

    bar.setAttribute("data-k3d-sig", uiSig);
    bar.innerHTML =
      '<div class="k3d-edit-head">' +
        '<div class="k3d-edit-title">' +
          '<span class="pill blue">' + esc(wLbl + " · " + tierLbl) + '</span>' +
          '<span id="k3dEditTitleTxt">' + esc(title) + '</span>' +
          '<span class="k3d-rem-pill ' + remCls + '" id="k3dEditRemPill">' + esc(remTxt) + '</span>' +
        '</div>' +
        '<button class="btn btn-sm" type="button" data-k3d-close="1" title="Снять выделение (Esc)">×</button>' +
      '</div>' +
      '<div class="k3d-edit-row">' +
        '<div class="k3d-edit-grp">' + moveHtml + typeSelHtml + '</div>' +
        '<div class="k3d-edit-grp">' +
          '<button class="btn btn-sm" type="button" data-k3d-dw="-50">−50</button>' +
          '<button class="btn btn-sm" type="button" data-k3d-dw="-10">−10</button>' +
          '<input type="number" inputmode="numeric" class="k3d-edit-w-input" id="k3dEditWidth" min="' + minW + '" max="' + maxW + '" step="10" value="' + curW + '" title="Ширина (мм)">' +
          '<button class="btn btn-sm" type="button" data-k3d-dw="10">+10</button>' +
          '<button class="btn btn-sm" type="button" data-k3d-dw="50">+50</button>' +
          fillRemBtn +
          extraDimsHtml +
        '</div>' +
      '</div>' +
      '<div class="k3d-edit-row">' + wChipsHtml + '</div>' +
      ((optsHtml || actionsHtml) ? ('<div class="k3d-edit-row" style="justify-content:space-between;"><div class="k3d-edit-grp">' + optsHtml + '</div>' + actionsHtml + '</div>') : '') +
      '<div class="k3d-kbd-hint">Клавиши: <b>←/→</b> двигать · <b>[ / ]</b> ширина ±50 · <b>1/2/3/0</b> створки · <b>G</b> стекло · <b>M</b> СВЧ · <b>Ctrl+D</b> копия · <b>Tab</b> след. · <b>Del</b> удалить · <b>B</b> кисть</div>';
  }

  function applyK3DWidth(k, res, rawVal, clampAlways) {
    var minW = 50, maxW = 2000;
    if (res.kind === "corner") { minW = 750; maxW = 1600; }
    else if (res.kind === "upper_corner") { minW = 500; maxW = 1400; }
    else if (res.tier === "up") { minW = 100; maxW = 4000; }
    else if (res.item.type === "penalGlassSide") { minW = res.item.orient === "front" ? 250 : 200; maxW = res.item.orient === "front" ? 600 : 400; }
    else if (res.item.type === "dobor") { minW = 50; maxW = 1400; }
    else { minW = 150; maxW = 1400; }

    if (!clampAlways && rawVal < minW) return false;
    var nv = Math.max(minW, Math.min(maxW, Math.round(rawVal)));
    if (res.kind === "corner") {
      if (res.cornerNum === 2) k.cornerSizeC = nv;
      else k.cornerSize = nv;
    } else if (res.kind === "upper_corner") {
      res.item.width = nv;
      if (res.cornerNum === 2 || res.item.atEnd) k.upperCornerSizeC = nv;
      else k.upperCornerSize = nv;
      if (res.arr) res.arr.forEach(function(u) { if (u) delete u.t; });
    } else {
      res.item.width = nv;
      if (res.tier === "low" && res.item.type === "penalGlassSide" && res.item.orient !== "front") {
        res.item.depth = nv;
      }
      if (res.tier === "up" && res.arr) res.arr.forEach(function(u) { if (u) delete u.t; });
    }
    k._manualEdited = true;
    return true;
  }

  function getSvgPointX(svgEl, clientX, clientY) {
    try {
      var pt = svgEl.createSVGPoint();
      pt.x = clientX; pt.y = clientY;
      var ctm = svgEl.getScreenCTM();
      if (ctm) return pt.matrixTransform(ctm.inverse()).x;
    } catch (e) {}
    return clientX;
  }

  var k3DBrushBtn = document.getElementById("k3DBrushBtn");
  if (k3DBrushBtn) {
    k3DBrushBtn.addEventListener("click", function() {
      k3DBrushMode = !k3DBrushMode;
      renderKitchen();
      toast(k3DBrushMode ? "Кисть включена: кликайте по зонам на 3D" : "Кисть выключена");
    });
  }
  var k3DLinkUpBtn = document.getElementById("k3DLinkUpBtn");
  if (k3DLinkUpBtn) {
    k3DLinkUpBtn.addEventListener("click", function() {
      k3DLinkUpper = !k3DLinkUpper;
      try { window.localStorage.setItem(LS_K3D_LINK_KEY, k3DLinkUpper ? "1" : "0"); } catch (e) {}
      syncK3DToolButtons();
      toast(k3DLinkUpper ? "Связка верх↔низ включена" : "Связка верх↔низ выключена");
    });
  }
  var k3DRebuildUpBtn = document.getElementById("k3DRebuildUpBtn");
  if (k3DRebuildUpBtn) {
    k3DRebuildUpBtn.addEventListener("click", function() {
      rebuildUppersOnly(state.curK);
      renderKitchen();
      toast("Верхний ряд перестроен по нижнему");
    });
  }
  var k3DEqualizeBtn = document.getElementById("k3DEqualizeBtn");
  if (k3DEqualizeBtn) {
    k3DEqualizeBtn.addEventListener("click", function() {
      var k = normalizeKitchen(state.curK);
      var res = resolveK3DSelection(k);
      if (!res) { toast("Сначала выберите модуль на 3D"); return; }
      equalizeK3DRow(k, res.wall, res.tier);
    });
  }

  var kSvg3DBoxEl = document.getElementById("kSvg3DBox");
  if (kSvg3DBoxEl) {
    kSvg3DBoxEl.addEventListener("pointerdown", function(e) {
      if (k3DBrushMode || e.button > 0) return;
      var svgEl = kSvg3DBoxEl.querySelector("svg");
      if (!svgEl) return;
      var rh = e.target && e.target.closest ? e.target.closest("[data-k3d-resize]") : null;
      if (rh) {
        var rS = resolveK3DSelection(normalizeKitchen(state.curK));
        if (!rS || rS.kind === "corner") return;
        e.preventDefault();
        k3DDrag = {
          mode: "resize",
          svg: svgEl,
          startX: getSvgPointX(svgEl, e.clientX, e.clientY),
          startW: Number(rS.item.width) || 600,
          edgeDir: Number(rh.getAttribute("data-k3d-edge-dir")) || 1,
          scale: Math.max(0.02, Number(rh.getAttribute("data-k3d-scale")) || 0.08),
          lastW: Number(rS.item.width) || 600,
          moved: false
        };
        kSvg3DBoxEl.classList.add("k3d-resizing");
        return;
      }
      var grp = e.target && e.target.closest ? e.target.closest("[data-k3d-pick]") : null;
      if (!grp || grp.getAttribute("data-k3d-kind") === "corner") return;
      if (e.target.closest("[data-k3d-svg-del]") || e.target.closest("[data-k3d-add-wall]")) return;
      k3DSelectionProjId = (state.curK && state.curK.id) ? String(state.curK.id) : "";
      k3DDrag = {
        mode: "reorder",
        svg: svgEl,
        startX: getSvgPointX(svgEl, e.clientX, e.clientY),
        clientStartX: e.clientX,
        wall: grp.getAttribute("data-k3d-wall") || "A",
        tier: grp.getAttribute("data-k3d-tier") || "low",
        kind: grp.getAttribute("data-k3d-kind") || "mod",
        id: grp.getAttribute("data-k3d-id") || "",
        moved: false
      };
    });

    window.addEventListener("pointermove", function(e) {
      if (!k3DDrag) return;
      var k = normalizeKitchen(state.curK);
      var svgEl = kSvg3DBoxEl.querySelector("svg") || k3DDrag.svg;
      if (!svgEl) return;
      var curX = getSvgPointX(svgEl, e.clientX, e.clientY);
      if (k3DDrag.mode === "resize") {
        var deltaW = ((curX - k3DDrag.startX) * k3DDrag.edgeDir) / k3DDrag.scale;
        var rawNext = k3DDrag.startW + deltaW;
        var snapped = snapK3DWidth(rawNext, !!e.shiftKey);
        if (snapped !== k3DDrag.lastW) {
          var rCur = resolveK3DSelection(k);
          if (rCur && applyK3DWidth(k, rCur, snapped, true)) {
            k3DDrag.lastW = Number(rCur.item.width) || snapped;
            k3DDrag.moved = true;
            renderKitchen();
          }
        }
      } else if (k3DDrag.mode === "reorder") {
        var dPx = e.clientX - k3DDrag.clientStartX;
        if (!k3DDrag.moved && Math.abs(dPx) > 14) {
          k3DDrag.moved = true;
          k3DSelection = { wall: k3DDrag.wall, tier: k3DDrag.tier, kind: k3DDrag.kind, id: k3DDrag.id, cornerNum: 0 };
          kSvg3DBoxEl.classList.add("k3d-dragging");
        }
        if (k3DDrag.moved && Math.abs(curX - k3DDrag.startX) >= 34) {
          var dirMove = (curX > k3DDrag.startX) ? 1 : -1;
          if (moveSelected3DModule(dirMove)) {
            k3DDrag.startX = curX;
          }
        }
      }
    });

    function endK3DDrag() {
      if (!k3DDrag) return;
      if (k3DDrag.moved) k3DSuppressNextClick = true;
      k3DDrag = null;
      kSvg3DBoxEl.classList.remove("k3d-dragging", "k3d-resizing");
    }
    window.addEventListener("pointerup", endK3DDrag);
    window.addEventListener("pointercancel", endK3DDrag);

    kSvg3DBoxEl.addEventListener("click", function(e) {
      if (k3DSuppressNextClick) { k3DSuppressNextClick = false; return; }
      if (k3DBrushMode) {
        var zEl = e.target && e.target.closest ? e.target.closest("[data-k3d-zone]") : null;
        if (zEl) {
          e.stopPropagation();
          paint3DZoneWithBrush(zEl.getAttribute("data-k3d-zone"));
        }
        return;
      }
      if (e.target && e.target.closest && e.target.closest("[data-k3d-svg-del]")) {
        e.stopPropagation();
        deleteSelected3DModule();
        return;
      }
      var addBtn = e.target && e.target.closest ? e.target.closest("[data-k3d-add-wall]") : null;
      if (addBtn) {
        e.stopPropagation();
        add3DModuleAtWallEnd(addBtn.getAttribute("data-k3d-add-wall") || "A", addBtn.getAttribute("data-k3d-add-tier") || "low");
        return;
      }
      var grp = e.target && e.target.closest ? e.target.closest("[data-k3d-pick]") : null;
      if (!grp) {
        if (k3DSelection) { k3DSelection = null; renderKitchen(); }
        return;
      }
      k3DSelectionProjId = (state.curK && state.curK.id) ? String(state.curK.id) : "";
      k3DSelection = {
        wall: grp.getAttribute("data-k3d-wall") || "A",
        tier: grp.getAttribute("data-k3d-tier") || "low",
        kind: grp.getAttribute("data-k3d-kind") || "mod",
        id: grp.getAttribute("data-k3d-id") || "",
        cornerNum: Number(grp.getAttribute("data-k3d-cnum")) || 0
      };
      renderKitchen();
    });
  }

  var k3DEditBarEl = document.getElementById("k3DEditBar");
  if (k3DEditBarEl) {
    k3DEditBarEl.addEventListener("click", function(e) {
      var btn = e.target.closest("button");
      if (!btn) return;
      var k = normalizeKitchen(state.curK);
      if (btn.getAttribute("data-k3d-close")) {
        k3DSelection = null; renderKitchen(); return;
      }
      var dProp = btn.getAttribute("data-k3d-door-prop");
      if (dProp) {
        var rDr = resolveK3DSelection(k);
        if (rDr && applyK3DDoorCount(k, rDr, dProp, btn.getAttribute("data-k3d-door-val"))) {
          renderKitchen();
        }
        return;
      }
      var mv = btn.getAttribute("data-k3d-move");
      if (mv != null) {
        moveSelected3DModule(Number(mv));
        return;
      }
      var xfer = btn.getAttribute("data-k3d-xfer");
      if (xfer) {
        var rX = resolveK3DSelection(k);
        if (rX && rX.tier === "low" && rX.kind === "mod") {
          var prevId = rX.item.id;
          var okX = moveModToWall(k, rX.wall, rX.idx, xfer);
          if (okX) {
            k3DSelection = { wall: xfer, tier: "low", kind: "mod", id: prevId, cornerNum: 0 };
            renderKitchen();
          }
        }
        return;
      }
      var cFlip = btn.getAttribute("data-k3d-corner-flip");
      if (cFlip) {
        if (cFlip === "C") k.cornerOwnerC = "C";
        else if (cFlip === "A2") k.cornerOwnerC = "A";
        else k.cornerOwner = cFlip;
        autoBuildKitchen(k);
        if (k3DSelection) k3DSelection.wall = (cFlip === "A2" ? "A" : cFlip);
        renderKitchen();
        toast("Угол перенесён на стену " + wallLabelRu(cFlip === "A2" ? "A" : cFlip));
        return;
      }
      var dw = btn.getAttribute("data-k3d-dw");
      if (dw != null) {
        var rW = resolveK3DSelection(k);
        if (rW) {
          var nextW = (Number(rW.item.width) || 600) + Number(dw);
          applyK3DWidth(k, rW, nextW, true);
          renderKitchen();
        }
        return;
      }
      if (btn.getAttribute("data-k3d-toggle-washfac")) {
        var rWm = resolveK3DSelection(k);
        if (rWm && rWm.item && rWm.item.type === "washer") {
          rWm.item.noFacade = !rWm.item.noFacade;
          rWm.item.doors = rWm.item.noFacade ? 0 : (rWm.item.doors || 2);
          if (k.appliances && Number(k.appliances.washer) > 0) k.appliances.washer = rWm.item.noFacade ? 2 : 1;
          k._manualEdited = true;
          renderKitchen();
          toast(rWm.item.noFacade ? "СМ без фасадов (корпус не считается)" : "СМ с фасадами (полбазы H/2)");
        }
        return;
      }
      if (btn.getAttribute("data-k3d-toggle-penalmw")) {
        var rP = resolveK3DSelection(k);
        if (rP && rP.item && rP.item.type === "penal") {
          rP.item.hasMw = !isPenalOvenHasMw(rP.item, k);
          if (k.appliances) k.appliances.penalHasMw = rP.item.hasMw;
          k._manualEdited = true;
          renderKitchen();
        }
        return;
      }
      var tUp = btn.getAttribute("data-k3d-toggle-up");
      if (tUp) {
        var rU = resolveK3DSelection(k);
        if (rU && rU.tier === "up" && !rU.isCorner) {
          if (tUp === "dryer") {
            rU.item.note = (rU.item.note === "сушка") ? "" : "сушка";
            if (rU.item.note === "сушка") rU.item.mw = false;
          } else if (tUp === "mw") {
            rU.item.mw = !rU.item.mw;
            if (rU.item.mw && (rU.item.note === "сушка" || rU.item.note === "вытяжка")) rU.item.note = "";
          }
          k._manualEdited = true;
          renderKitchen();
        }
        return;
      }
      if (btn.getAttribute("data-k3d-fill-rem")) {
        fillSelected3DRemainder();
        return;
      }
      var setWVal = btn.getAttribute("data-k3d-setw");
      if (setWVal != null) {
        var rSw = resolveK3DSelection(k);
        if (rSw && applyK3DWidth(k, rSw, Number(setWVal), true)) renderKitchen();
        return;
      }
      if (btn.getAttribute("data-k3d-dup")) {
        duplicateSelected3DModule();
        return;
      }
      if (btn.getAttribute("data-k3d-del")) {
        deleteSelected3DModule();
      }
    });

    k3DEditBarEl.addEventListener("input", function(e) {
      var id = e.target && e.target.id;
      if (id !== "k3dEditWidth" && id !== "k3dEditHeight" && id !== "k3dEditDepth") return;
      var k = normalizeKitchen(state.curK);
      var r = resolveK3DSelection(k);
      if (!r) return;
      var num = parseOptNum(e.target);
      if (num === null) return;
      if (id === "k3dEditWidth") {
        if (applyK3DWidth(k, r, num, false)) renderKitchen();
      } else if (id === "k3dEditHeight" && num >= 1200) {
        r.item.height = Math.min(2500, Math.round(num));
        k._manualEdited = true;
        renderKitchen();
      } else if (id === "k3dEditDepth" && num >= 200) {
        var dp = Math.min(400, Math.round(num));
        r.item.depth = dp;
        if (r.item.orient !== "front") r.item.width = dp;
        k._manualEdited = true;
        renderKitchen();
      }
    });

    k3DEditBarEl.addEventListener("change", function(e) {
      var k = normalizeKitchen(state.curK);
      var r = resolveK3DSelection(k);
      if (!r) return;
      var id = e.target && e.target.id;
      if (id === "k3dEditWidth") {
        var nw = parseOptNum(e.target);
        applyK3DWidth(k, r, nw === null ? (Number(r.item.width) || 600) : nw, true);
        renderKitchen();
        return;
      }
      if (id === "k3dEditHeight") {
        var nh = parseOptNum(e.target);
        r.item.height = Math.max(1200, Math.min(2500, Math.round(nh === null ? 2000 : nh)));
        k._manualEdited = true; renderKitchen(); return;
      }
      if (id === "k3dEditDepth") {
        var nd = parseOptNum(e.target);
        var dpC = Math.max(200, Math.min(400, Math.round(nd === null ? 300 : nd)));
        r.item.depth = dpC;
        if (r.item.orient !== "front") r.item.width = dpC;
        k._manualEdited = true; renderKitchen(); return;
      }
      if (e.target.getAttribute("data-k3d-change-type")) {
        changeSelected3DType(e.target.value);
        return;
      }
      var opt = e.target.getAttribute("data-k3d-opt");
      if (!opt) return;
      if (opt === "drawers") {
        r.item.drawers = Math.max(0, Math.min(4, Math.floor(Number(e.target.value) || 0)));
        k.drawers = sumModuleDrawers(k);
      } else if (opt === "doors") {
        r.item.doors = Math.max(0, Math.min(3, Math.floor(Number(e.target.value) || 0)));
      } else {
        r.item[opt] = e.target.value;
        if (opt === "ovenDrawer" || opt === "penalLower") k.drawers = sumModuleDrawers(k);
      }
      k._manualEdited = true;
      renderKitchen();
    });
  }

  document.addEventListener("keydown", function(e) {
    if (state.tab !== "calc" || state.mode !== "kitchen") return;
    var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target && e.target.isContentEditable)) return;
    var box3 = document.getElementById("kSvg3DBox");
    if (!box3 || box3.classList.contains("svg-pane-hidden")) return;
    var key = String(e.key || "").toLowerCase();

    // Ctrl+D / Cmd+D — дублировать выбранный модуль
    if ((e.ctrlKey || e.metaKey) && !e.altKey && (key === "d" || key === "в" || e.code === "KeyD") && k3DSelection) {
      e.preventDefault();
      duplicateSelected3DModule();
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (key === "b" || key === "и") {
      k3DBrushMode = !k3DBrushMode;
      renderKitchen();
      toast(k3DBrushMode ? "Кисть включена" : "Кисть выключена");
      return;
    }
    if (e.key === "Escape") {
      if (k3DBrushMode) { k3DBrushMode = false; renderKitchen(); return; }
      if (k3DSelection) { k3DSelection = null; renderKitchen(); return; }
      return;
    }
    if (!k3DSelection) return;

    var k = normalizeKitchen(state.curK);
    var r = resolveK3DSelection(k);
    if (!r) return;

    if (e.key === "ArrowLeft") { e.preventDefault(); moveSelected3DModule(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); moveSelected3DModule(1); }
    else if (e.key === "Tab") { e.preventDefault(); cycleSelected3DModule(e.shiftKey ? -1 : 1); }
    else if (e.key === "Delete" || e.key === "Backspace") { if (deleteSelected3DModule()) e.preventDefault(); }
    else if (e.key === "[" || e.key === "{" || key === "х" || e.code === "BracketLeft") {
      e.preventDefault();
      applyK3DWidth(k, r, (Number(r.item.width) || 600) - (e.shiftKey ? 10 : 50), true);
      renderKitchen();
    } else if (e.key === "]" || e.key === "}" || key === "ъ" || e.code === "BracketRight") {
      e.preventDefault();
      applyK3DWidth(k, r, (Number(r.item.width) || 600) + (e.shiftKey ? 10 : 50), true);
      renderKitchen();
    } else if (["0", "1", "2", "3"].indexOf(e.key) >= 0) {
      var targetProp = (r.tier === "low" && r.item.type === "penal") ? "topDoors" : "doors";
      if (applyK3DDoorCount(k, r, targetProp, Number(e.key))) renderKitchen();
    } else if (key === "g" || key === "п") {
      if (r.tier === "up" && !r.isCorner) {
        r.item.glass = isUpperGlass(r.item, k) ? "solid" : "glass";
        k._manualEdited = true; renderKitchen();
      } else if (r.item.type === "penal") {
        r.item.topGlass = isPenalOvenTopGlass(r.item, k) ? "solid" : "glass";
        k._manualEdited = true; renderKitchen();
      } else if (r.item.type === "penalG") {
        r.item.penalGlass = isPenalStorageGlass(r.item, k) ? "solid" : "glass";
        k._manualEdited = true; renderKitchen();
      }
    } else if (key === "m" || key === "ь") {
      if (r.tier === "up" && !r.isCorner && UPPER_TYPES[r.item.type] && !UPPER_TYPES[r.item.type].isGap) {
        r.item.mw = !r.item.mw;
        if (r.item.mw && (r.item.note === "сушка" || r.item.note === "вытяжка")) r.item.note = "";
        k._manualEdited = true; renderKitchen();
      } else if (r.item.type === "penal") {
        r.item.hasMw = !isPenalOvenHasMw(r.item, k);
        if (k.appliances) k.appliances.penalHasMw = r.item.hasMw;
        k._manualEdited = true; renderKitchen();
      }
    }
  });

  var wSchemeTabs = document.getElementById("wSchemeTabs");
  if (wSchemeTabs) {
    wSchemeTabs.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-w-scheme]");
      if (!btn) return;
      var mode = btn.getAttribute("data-w-scheme");
      wSchemeTabs.querySelectorAll("[data-w-scheme]").forEach(function(b) {
        b.classList.toggle("active", b === btn);
      });
      var duo = document.getElementById("wSvgDuo");
      if (duo) duo.classList.toggle("single-view", mode !== "both");
      document.getElementById("wSvgFacade").classList.toggle("svg-pane-hidden", mode === "inner");
      document.getElementById("wSvgInner").classList.toggle("svg-pane-hidden", mode === "facade");
    });
  }


  /* =====================================================================
     v32: ИСТОРИЯ ДЕЙСТВИЙ (UNDO / REDO), ВАРИАНТЫ, PNG-ЭКСПОРТ И ПОДЕЛИТЬСЯ
     ===================================================================== */
  var historyStacks = {
    kitchen: { undo: [], redo: [], lastJson: "", timer: null },
    wardrobe: { undo: [], redo: [], lastJson: "", timer: null },
    cabinet: { undo: [], redo: [], lastJson: "", timer: null },
    installation: { undo: [], redo: [], lastJson: "", timer: null },
    workzone: { undo: [], redo: [], lastJson: "", timer: null }
  };
  var HISTORY_LIMIT = 25;
  var _isApplyingHistory = false;

  function updateHistoryButtons() {
    var kU = document.getElementById("kUndoBtn"), kR = document.getElementById("kRedoBtn");
    var wU = document.getElementById("wUndoBtn"), wR = document.getElementById("wRedoBtn");
    if (kU) kU.disabled = historyStacks.kitchen.undo.length === 0;
    if (kR) kR.disabled = historyStacks.kitchen.redo.length === 0;
    if (wU) wU.disabled = historyStacks.wardrobe.undo.length === 0;
    if (wR) wR.disabled = historyStacks.wardrobe.redo.length === 0;
    var cU = document.getElementById("cUndoBtn"), cR = document.getElementById("cRedoBtn");
    if (cU) cU.disabled = historyStacks.cabinet.undo.length === 0;
    if (cR) cR.disabled = historyStacks.cabinet.redo.length === 0;
    var iU = document.getElementById("iUndoBtn"), iR = document.getElementById("iRedoBtn");
    if (iU) iU.disabled = historyStacks.installation.undo.length === 0;
    if (iR) iR.disabled = historyStacks.installation.redo.length === 0;
    var zU = document.getElementById("zUndoBtn"), zR = document.getElementById("zRedoBtn");
    if (zU) zU.disabled = historyStacks.workzone.undo.length === 0;
    if (zR) zR.disabled = historyStacks.workzone.redo.length === 0;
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
        var cur = (kind === "wardrobe") ? state.curW : (kind === "cabinet" ? state.curC : (kind === "installation" ? state.curI : (kind === "workzone" ? state.curZ : state.curK)));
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
      if (kind === "kitchen") {
        state.curK = normalizeKitchen(parsed);
        renderKitchen();
      } else if (kind === "cabinet") {
        state.curC = normalizeCabinet(parsed);
        renderCabinet(true);
      } else if (kind === "installation") {
        state.curI = normalizeInstallation(parsed);
        renderInstallation();
      } else if (kind === "workzone") {
        state.curZ = normalizeWorkzone(parsed);
        renderWorkzone(true);
      } else {
        state.curW = normalizeWardrobe(parsed);
        renderWardrobe(true);
      }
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
    var cur = kind === "kitchen" ? normalizeKitchen(state.curK) : (kind === "cabinet" ? normalizeCabinet(state.curC) : (kind === "installation" ? normalizeInstallation(state.curI) : (kind === "workzone" ? normalizeWorkzone(state.curZ) : normalizeWardrobe(state.curW))));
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
    var baseName = String(cur.name || (kind === "kitchen" ? "Кухня" : (kind === "cabinet" ? "Тумба" : (kind === "installation" ? "Инсталляция" : (kind === "workzone" ? "Рабочая зона" : "Шкаф"))))).replace(/\s*\(вар\.\s*\d+\)\s*$/i, "").trim();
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
    if (kind === "kitchen") {
      state.curK = normalizeKitchen(clone(copy));
      resetHistoryStack("kitchen", state.curK);
      renderKitchen();
    } else if (kind === "cabinet") {
      state.curC = normalizeCabinet(clone(copy));
      resetHistoryStack("cabinet", state.curC);
      renderCabinet(true);
    } else if (kind === "installation") {
      state.curI = normalizeInstallation(clone(copy));
      resetHistoryStack("installation", state.curI);
      renderInstallation();
    } else if (kind === "workzone") {
      state.curZ = normalizeWorkzone(clone(copy));
      resetHistoryStack("workzone", state.curZ);
      renderWorkzone();
    } else {
      state.curW = normalizeWardrobe(clone(copy));
      resetHistoryStack("wardrobe", state.curW);
      renderWardrobe(true);
    }
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    updateDirtyIndicators();
    saveDraftDebounced();
    toast("Создан вариант: «" + copy.name + "»");
  }

  document.getElementById("kVariantBtn").addEventListener("click", function() { createProjectVariant("kitchen"); });
  document.getElementById("wVariantBtn").addEventListener("click", function() { createProjectVariant("wardrobe"); });

  function buildKitchenWaText(kObj) {
    var k = normalizeKitchen(kObj || state.curK);
    var r = calcKitchen(k, null);
    var facLine = k.splitMaterials
      ? ("Фасады (комбо): " + formatZoneMatSummary(k))
      : ("Фасады: " + (FACADE_NAMES[k.facade] || k.facade));
    var cMeta = COUNTERTOP_META[k.counterType] || COUNTERTOP_META.skif38;
    var hwLbl = (k.hardwareBrand === "blum" ? "Blum" : "Firmax") + " с доводчиками";
    var linesWa = [
      "Цена: " + fmt(r.rounded),
      facLine,
      "Столешница: " + cMeta.short,
      "Фурнитура: " + hwLbl
    ];
    if (r.lay && r.lay.island) {
      var ipW = r.lay.island;
      linesWa.push("Остров: " + ipW.length + "×" + ipW.topDepth + " мм (свес " + ipW.legroom + " мм, " + ipW.doorMods + " расп. + " + ipW.drawerMods + " с ящ.)");
    }
    linesWa.push(r.mountNote);
    if (r.deliveryNote) linesWa.push(r.deliveryNote + " (без грузчиков)");
    return linesWa.join("\n");
  }

  function getWardrobeMatRu(matKey) {
    var map = {
      uvadrev_plain: "Увадрев однотонный",
      uvadrev_wood: "Увадрев под дерево",
      egger_plain: "Эггер однотонный",
      egger_wood: "Эггер под дерево",
      film_plain: "Плёнка без фрезеровки",
      film_milled: "Плёнка с фрезеровкой",
      enamel_plain: "Эмаль без фрезеровки",
      enamel_milled: "Эмаль с фрезеровкой",
      glass_plain: "Стекло в мет. профиле",
      glass_rib: "Рифлёное стекло в профиле",
      mirror_sliding: "Купе: зеркало",
      evogloss_manual: "Evogloss (вручную)",
      evosoft_manual: "Evosoft (вручную)"
    };
    return map[matKey] || matKey;
  }

  // Короткий чистый оффер клиенту по шкафу (без листов ЛДСП, КИМ и внутренних строк)
  function buildWardrobeWaText(wObj) {
    var w = normalizeWardrobe(wObj || state.curW);
    var r = calcWardrobe(w);
    var g = r.geo;
    var kindTxt = (w.doorKind === "sliding" ? "купе" : "распашной") + ", " + (w.build === "builtin" ? "встроенный" : "корпусный") + ", " + getPlinthModeRu(g.plinthMode, g.plinthH).toLowerCase();
    if (g.hasAnt) kindTxt += ", с антресолью (" + r.antH + " мм)";
    var fillParts = [];
    fillParts.push(g.isModular ? (g.sec + " отд. мод.") : (g.sec + " секц."));
    if (g.rods > 0) fillParts.push(g.rods + " шт.");
    if (g.shelfLevels > 0) fillParts.push(g.shelfLevels + " пол.");
    var drTot = (g.dBallTotal || 0) + (g.dFirmaxTotal || 0);
    if (drTot > 0) fillParts.push(drTot + " ящ.");
    var out = [
      "Цена: " + fmt(r.rounded),
      "Шкаф: " + g.W + "×" + r.effH + "×" + g.D + " мм (" + kindTxt + ")",
      "Корпус: " + getWardrobeMatRu(w.bodyMat) + " | Фасад: " + getWardrobeMatRu(w.facadeMat),
      "Наполнение: " + fillParts.join(", "),
      r.mountNote
    ];
    if (r.deliveryNote) out.push(r.deliveryNote + " (без грузчиков)");
    return out.join("\n");
  }

  // Полная техническая смета шкафа (для себя: с листами ЛДСП, КИМ и позициями)
  function buildWardrobeFullText(wObj) {
    var w = normalizeWardrobe(wObj || state.curW);
    var r = calcWardrobe(w);
    var g = r.geo;
    var modLine = g.isModular
      ? ("\nМодули: " + g.secPlan.map(function(sp) { return sp.label + " " + sp.wMm + " мм"; }).join(" + "))
      : "";
    var header = w.name + "\nРазмер: " + g.W + "×" + r.effH + "×" + g.D + " мм" + modLine +
      (g.hasAnt ? ("\nОсновной корпус: " + r.mainH + " мм\nАнтресоль: " + r.antH + " мм" + (g.antModular ? " (по модулям)" : " (отд. корпус)")) : "") +
      (g.shelfLevels > 0 && g.splitShelves ? ("\nПолки (с делением стойками): " + g.shelfLevels + " ур., " + g.totalShelfParts + " дет., +" + g.totalStilesCount + " стоек") : "") +
      "\nРаскрой: " + r.cutGroups.map(function(cg) { return cg.fmt.label + " (" + cg.fmt.L + "×" + cg.fmt.W + "): " + cg.sheetCount + " л., КИМ " + cg.avgUtilPct.toFixed(1) + "%"; }).join(", ") +
      "\nИтого: " + fmt(r.rounded);
    var bodyLines = r.lines.filter(function(l) { return l.name.indexOf("↳") !== 0; }).map(function(l) { return "- " + l.name + ": " + fmt(l.sum); }).join("\n");
    var delLine = r.deliveryNote ? ("\n" + r.deliveryNote + " (без грузчиков)") : "";
    return header + "\n" + r.mountNote + delLine + "\n" + bodyLines;
  }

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
    if (mode === "facade") list.push(document.querySelector("#wSvgFacade svg"));
    else if (mode === "inner") list.push(document.querySelector("#wSvgInner svg"));
    else list.push(document.querySelector("#wSvgFacade svg"), document.querySelector("#wSvgInner svg"));
    return { mode: mode, svgs: list.filter(Boolean) };
  }

  function getActiveCabinetSvgs() {
    var el = document.querySelector("#cSvgFacade svg");
    return { mode: "facade", svgs: el ? [el] : [] };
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

  function exportOrShareScheme(kind, doShare) {
    var isK = (kind === "kitchen"), isC = (kind === "cabinet"), isI = (kind === "installation"), isZ = (kind === "workzone");
    var res = isK ? calcKitchen(normalizeKitchen(state.curK), null) : (isC ? calcCabinet(normalizeCabinet(state.curC)) : (isI ? calcInstallation(normalizeInstallation(state.curI)) : (isZ ? calcWorkzone(normalizeWorkzone(state.curZ)) : calcWardrobe(normalizeWardrobe(state.curW)))));
    var curObj = isK ? state.curK : (isC ? state.curC : (isI ? state.curI : (isZ ? state.curZ : state.curW)));
    var active = isK ? getActiveKitchenSvgs() : (isC ? getActiveCabinetSvgs() : (isI ? getActiveInstallationSvgs() : (isZ ? getActiveWorkzoneSvgs() : getActiveWardrobeSvgs())));
    if (!active.svgs.length) { toast("Схема не найдена"); return; }

    var modeNames = { elev: "развертка", "3d": "3D", plan: "план", all: "все_схемы", both: "схема", facade: "фасад", inner: "наполнение", section: "разрез", side: "бок_шкаф" };
    var fname = sanitizeFilename((curObj.name || (isK ? "kuhnya" : (isC ? "tumba" : (isI ? "installyaciya" : (isZ ? "rab_zona" : "shkaf"))))) + "_" + (modeNames[active.mode] || "scheme")) + ".png";
    var titleLine = (curObj.name || (isK ? "Кухня" : (isC ? "Тумба" : (isI ? "Шкаф над инсталляцией" : (isZ ? "Рабочая зона" : "Шкаф"))))) + " — " + fmt(res.rounded);
    var footLine = isK
      ? ((curObj.splitMaterials ? formatZoneMatSummary(curObj) : (FACADE_NAMES[curObj.facade] || "Эггер")) + " · " + res.mountNote)
      : (isC ? (res.geo.W + "×" + res.geo.H + "×" + res.geo.D + " мм · " + res.mountNote) : (isI ? (res.geo.cabW + "×" + res.geo.totalCabH + "×" + res.geo.D + " мм · " + res.mountNote) : (isZ ? (res.geo.W + "×" + res.geo.effH + " мм (стол " + res.geo.deskW + " мм) · " + res.mountNote) : (res.geo.W + "×" + res.effH + "×" + res.geo.D + " мм · " + res.mountNote))));
    var shareText = isK ? buildKitchenWaText(curObj) : (isC ? buildCabinetWaText(curObj) : (isI ? buildInstallationWaText(curObj) : (isZ ? buildWorkzoneWaText(curObj) : buildWardrobeWaText(curObj))));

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

  document.getElementById("kCopyBtn").addEventListener("click", function() {
    copyText(buildKitchenWaText(state.curK), "Текст для WA/TG скопирован");
  });

  // Шкафы
  ["wName", "wDoorKind", "wBuild", "wPlinthMode", "wPlinthH", "wWidth", "wHeight", "wDepth", "wStretch", "wAntresol", "wAntresolH", "wSameColor", "wHdf",
   "wBodyMat", "wFacadeMat", "wSections", "wDoors", "wRods", "wShelves", "wDrawersBall", "wDrawersFirmax", "wWaste",
   "wShelfWithRods", "wDrawerSection", "wDrawersPerRow", "wShelvesUnderDrawers", "wShelfSplitCols", "wAntresolModular", "wSlidingDoors",
   "wCutKerf", "wCutTrim", "wCutGrainMode", "wUseCutInPrice"].forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("input", syncW);
    el.addEventListener("change", syncW);
  });

  // При уходе фокуса из числовых полей шкафа выравниваем пустое/некорректное значение и обновляем отображение
  var W_BLUR_RULES = {
    wWidth:         { prop: "width",         def: 2000, min: 300,  max: 6000, isInt: true },
    wHeight:        { prop: "height",        def: 2500, min: 900,  max: 3500, isInt: true },
    wDepth:         { prop: "depth",         def: 600,  min: 250,  max: 900,  isInt: true },
    wPlinthH:       { prop: "plinthHeight",  def: 100,  min: 30,   max: 250,  isInt: true },
    wAntresolH:     { prop: "antresolHeight",def: 450,  min: 250,  max: 1200, isInt: true },
    wSections:      { prop: "sections",      def: 3,    min: 1,    max: 8,    isInt: true },
    wDoors:         { prop: "doors",         def: 4,    min: 1,    max: 10,   isInt: true },
    wSlidingDoors:  { prop: "doors",         def: 2,    min: 1,    max: 10,   isInt: true },
    wRods:          { prop: "rods",          def: 0,    min: 0,    max: 8,    isInt: true },
    wShelves:       { prop: "shelves",       def: 0,    min: 0,    max: 40,   isInt: true },
    wDrawersBall:   { prop: "drawersBall",   def: 0,    min: 0,    max: 20,   isInt: true },
    wDrawersFirmax: { prop: "drawersFirmax", def: 0,    min: 0,    max: 20,   isInt: true },
    wShelvesUnderDrawers: { prop: "shelvesUnderDrawers", def: 0, min: 0, max: 6, isInt: true },
    wWaste:         { prop: "waste",         def: 15,   min: 0,    max: 50,   isInt: false },
    wCutKerf:       { prop: "cutKerf",       def: 4,    min: 0,    max: 12,   isInt: false },
    wCutTrim:       { prop: "cutTrim",       def: 10,   min: 0,    max: 30,   isInt: false }
  };
  Object.keys(W_BLUR_RULES).forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("blur", function() {
      var rule = W_BLUR_RULES[id];
      var w = state.curW;
      var num = parseOptNum(el);
      var clean = (num === null) ? (w[rule.prop] != null && isFinite(Number(w[rule.prop])) ? Number(w[rule.prop]) : rule.def) : num;
      clean = rule.isInt ? Math.round(clean) : clean;
      clean = Math.max(rule.min, Math.min(rule.max, clean));
      w[rule.prop] = clean;
      el.value = clean;
      renderWardrobe(false);
    });
  });

  document.getElementById("wModular").addEventListener("change", function() {
    var w = state.curW;
    if (this.checked) {
      if (!Array.isArray(w.modules) || !w.modules.length) {
        w.modules = convertSingleToModules(w);
      }
      w.modular = true;
      if (w.antresolModular == null) w.antresolModular = true;
      toast("Шкаф разделён на " + w.modules.length + " отдельных модулей");
    } else {
      syncSingleFromModules(w);
      w.modular = false;
      toast("Переключено в единый корпус");
    }
    renderWardrobe(true);
  });

  function syncSingleFromModules(w) {
    if (!Array.isArray(w.modules) || !w.modules.length) return;
    var g = wardrobeGeo(w);
    w.width = g.W;
    w.sections = Math.max(1, Math.min(8, g.sec));
    w.doors = g.doors;
    w.rods = g.rods;
    w.shelves = g.shelfLevels;
    w.drawersBall = g.dBallTotal;
    w.drawersFirmax = g.dFirmaxTotal;
    var drMod = (w.modules || []).find(function(m) { return Number(m.drawers) > 0; });
    if (drMod) {
      w.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(drMod.drawersPerRow) || 1)));
      w.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(Number(drMod.shelvesUnderDrawers) || 0)));
    }
    w.shelfWithRods = "all_sections";
  }

  document.getElementById("wSplitToModulesBtn").addEventListener("click", function() {
    var w = state.curW;
    w.modules = convertSingleToModules(w);
    w.modular = true;
    w.antresolModular = true;
    renderWardrobe(true);
    toast("Разбито на " + w.modules.length + " отдельных модулей");
  });

  document.getElementById("wMergeModulesBtn").addEventListener("click", function() {
    var w = state.curW;
    syncSingleFromModules(w);
    w.modular = false;
    renderWardrobe(true);
    toast("Модули объединены в единый корпус");
  });

  document.getElementById("wAddModBtn").addEventListener("click", function() {
    var w = state.curW;
    if (!Array.isArray(w.modules)) w.modules = [];
    if (w.modules.length >= 8) { toast("Максимум 8 модулей"); return; }
    w.modules.push(createWardrobeModule(600, { doors: 1, rods: 0, shelves: 4, shelfPos: "auto", drawers: 0, drawerType: "firmax" }));
    renderWardrobe(true);
  });

  document.getElementById("wEqualizeModsBtn").addEventListener("click", function() {
    var w = state.curW;
    var mods = w.modules || [];
    if (!mods.length) return;
    var targetW = Math.max(300, Number(w.width) || 2000);
    var n = mods.length;
    var each = Math.floor(targetW / n / 10) * 10;
    var rem = targetW - each * n;
    for (var i = 0; i < n; i++) mods[i].width = each;
    var idx = 0;
    while (rem >= 10) { mods[idx].width += 10; rem -= 10; idx = (idx + 1) % n; }
    if (rem > 0) mods[0].width += rem;
    renderWardrobe(true);
    toast("Ширины модулей выровнены по " + targetW + " мм");
  });

  document.getElementById("wFitWidthBtn").addEventListener("click", function() {
    var w = state.curW;
    var sumW = (w.modules || []).reduce(function(s, m) { return s + Math.round(Number(m.width) || 0); }, 0);
    if (sumW >= 300) {
      w.width = sumW;
      renderWardrobe(false);
      toast("Общая ширина установлена: " + sumW + " мм");
    }
  });

  document.getElementById("wAutoModShelvesBtn").addEventListener("click", function() {
    var w = state.curW;
    var g = wardrobeGeo(w);
    (w.modules || []).forEach(function(m, idx) {
      var sp = g.secPlan[idx];
      var drTop = sp && sp.zones ? sp.zones.drZ1 : 0;
      var freeH = Math.max(200, g.innerMainH - drTop);
      if ((Number(m.rods) || 0) === 0) {
        m.shelves = Math.max(1, Math.floor(freeH / 330));
      } else if ((Number(m.rods) || 0) === 1) {
        m.shelves = freeH >= 1500 ? 2 : 1;
        m.shelfPos = freeH >= 1500 ? "both" : "top";
      } else {
        m.shelves = 1;
        m.shelfPos = "top";
      }
    });
    renderWardrobe(true);
    toast("Полки расставлены во всех модулях");
  });

  // Ввод цифр внутри карточек модулей: НЕ пересоздаём DOM, чтобы не терять фокус, курсор и промежуточные цифры!
  document.getElementById("wModulesList").addEventListener("input", function(e) {
    var idxStr = e.target.getAttribute("data-wm-idx");
    var field = e.target.getAttribute("data-wm-field");
    if (idxStr == null || !field || e.target.tagName === "SELECT") return;
    var mod = (state.curW.modules || [])[Number(idxStr)];
    if (!mod) return;
    var num = parseOptNum(e.target);
    if (num !== null) {
      if (field === "width") {
        // Во время набора промежуточных цифр ("4", "45") оставляем поле свободным; пересчитываем при >= 250 мм
        if (num >= 250) mod.width = Math.min(2000, Math.round(num));
      } else if (field === "shelves") {
        mod.shelves = Math.max(0, Math.min(20, Math.floor(num)));
      } else if (field === "drawers") {
        mod.drawers = Math.max(0, Math.min(12, Math.floor(num)));
      } else if (field === "shelvesUnderDrawers") {
        mod.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(num)));
      } else {
        return;
      }
    }
    updateWardrobeOutputs(state.curW);
  });

  document.getElementById("wModulesList").addEventListener("change", function(e) {
    var idxStr = e.target.getAttribute("data-wm-idx");
    var field = e.target.getAttribute("data-wm-field");
    if (idxStr == null || !field) return;
    var mod = (state.curW.modules || [])[Number(idxStr)];
    if (!mod) return;
    if (field === "width") {
      var nw = parseOptNum(e.target);
      var wVal = (nw === null) ? (Number(mod.width) || 600) : Math.round(nw);
      mod.width = Math.max(250, Math.min(2000, wVal));
      e.target.value = mod.width;
    } else if (field === "doors") {
      mod.doors = Math.max(1, Math.min(4, Math.floor(Number(e.target.value) || 1)));
    } else if (field === "rods") {
      mod.rods = Math.max(0, Math.min(2, Math.floor(Number(e.target.value) || 0)));
    } else if (field === "shelves") {
      var ns = parseOptNum(e.target);
      mod.shelves = Math.max(0, Math.min(20, Math.floor(ns === null ? (Number(mod.shelves) || 0) : ns)));
      e.target.value = mod.shelves;
    } else if (field === "shelfPos") {
      mod.shelfPos = e.target.value;
    } else if (field === "drawers") {
      var nd = parseOptNum(e.target);
      mod.drawers = Math.max(0, Math.min(12, Math.floor(nd === null ? (Number(mod.drawers) || 0) : nd)));
      e.target.value = mod.drawers;
    } else if (field === "drawersPerRow") {
      mod.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(e.target.value) || 1)));
    } else if (field === "shelvesUnderDrawers") {
      var nu = parseOptNum(e.target);
      mod.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(nu === null ? (Number(mod.shelvesUnderDrawers) || 0) : nu)));
      e.target.value = mod.shelvesUnderDrawers;
    } else if (field === "drawerType") {
      mod.drawerType = e.target.value === "ball" ? "ball" : "firmax";
    } else if (field === "shelfSplitCols") {
      mod.shelfSplitCols = (Number(e.target.value) === 3) ? 3 : 2;
    }
    updateWardrobeOutputs(state.curW);
  });

  // blur (в фазе capture) — на случай ухода из поля, оставленного пустым
  document.getElementById("wModulesList").addEventListener("blur", function(e) {
    if (!e.target || e.target.tagName !== "INPUT") return;
    var idxStr = e.target.getAttribute("data-wm-idx");
    var field = e.target.getAttribute("data-wm-field");
    if (idxStr == null || !field) return;
    var mod = (state.curW.modules || [])[Number(idxStr)];
    if (!mod) return;
    var num = parseOptNum(e.target);
    if (field === "width") {
      mod.width = Math.max(250, Math.min(2000, Math.round(num === null ? (Number(mod.width) || 600) : num)));
      e.target.value = mod.width;
    } else if (field === "shelves") {
      mod.shelves = Math.max(0, Math.min(20, Math.floor(num === null ? (Number(mod.shelves) || 0) : num)));
      e.target.value = mod.shelves;
    } else if (field === "drawers") {
      mod.drawers = Math.max(0, Math.min(12, Math.floor(num === null ? (Number(mod.drawers) || 0) : num)));
      e.target.value = mod.drawers;
    } else if (field === "shelvesUnderDrawers") {
      mod.shelvesUnderDrawers = Math.max(0, Math.min(6, Math.floor(num === null ? (Number(mod.shelvesUnderDrawers) || 0) : num)));
      e.target.value = mod.shelvesUnderDrawers;
    }
    updateWardrobeOutputs(state.curW);
  }, true);

  function toggleSectionShelfSplit(curCfg, sp, toggleIdx) {
    var curIndices = [];
    if (curCfg.mode === "custom" && Array.isArray(curCfg.indices)) {
      curIndices = curCfg.indices.slice();
    } else if (sp && sp.zones && sp.zones.shelfItems) {
      sp.zones.shelfItems.forEach(function(it) { if (it.isSplit) curIndices.push(it.idx); });
    }
    var pos = curIndices.indexOf(toggleIdx);
    if (pos >= 0) curIndices.splice(pos, 1);
    else curIndices.push(toggleIdx);
    curIndices.sort(function(a, b) { return a - b; });
    return { mode: "custom", indices: curIndices };
  }

  document.getElementById("wSingleShelfSplitBox").addEventListener("click", function(e) {
    var secStr = e.target.getAttribute("data-ws-sec");
    if (secStr == null) return;
    var w = normalizeWardrobe(state.curW);
    var wsMode = e.target.getAttribute("data-ws-mode");
    var wsTog = e.target.getAttribute("data-ws-toggle");
    if (wsMode) {
      w.secShelfSplits[secStr] = { mode: wsMode, indices: [] };
      updateWardrobeOutputs(w);
      return;
    }
    if (wsTog != null) {
      var g = wardrobeGeo(w);
      var sp = g.secPlan[Number(secStr)];
      var prev = w.secShelfSplits[secStr] || { mode: "auto", indices: [] };
      w.secShelfSplits[secStr] = toggleSectionShelfSplit(prev, sp, Number(wsTog));
      updateWardrobeOutputs(w);
    }
  });

  document.getElementById("wModulesList").addEventListener("click", function(e) {
    var mods = state.curW.modules || [];
    var splitModStr = e.target.getAttribute("data-wm-split-idx");
    if (splitModStr != null) {
      var mIdx = Number(splitModStr);
      var mod = mods[mIdx];
      if (!mod) return;
      var mMode = e.target.getAttribute("data-ws-mode");
      var mTog = e.target.getAttribute("data-ws-toggle");
      if (mMode) {
        mod.shelfSplitMode = mMode;
        if (mMode !== "custom") mod.shelfSplits = [];
        updateWardrobeOutputs(state.curW);
        return;
      }
      if (mTog != null) {
        var gCur = wardrobeGeo(state.curW);
        var spCur = gCur.secPlan[mIdx];
        var nextCfg = toggleSectionShelfSplit({ mode: mod.shelfSplitMode || "auto", indices: mod.shelfSplits || [] }, spCur, Number(mTog));
        mod.shelfSplitMode = nextCfg.mode;
        mod.shelfSplits = nextCfg.indices;
        updateWardrobeOutputs(state.curW);
        return;
      }
    }
    var mv = e.target.getAttribute("data-wm-move");
    if (mv != null) {
      var i = Number(mv), j = i + Number(e.target.getAttribute("data-dir"));
      if (j >= 0 && j < mods.length) {
        var tmp = mods[i]; mods[i] = mods[j]; mods[j] = tmp;
        renderWardrobe(true);
      }
      return;
    }
    var dp = e.target.getAttribute("data-wm-dup");
    if (dp != null) {
      if (mods.length >= 8) { toast("Максимум 8 модулей"); return; }
      var orig = mods[Number(dp)];
      if (orig) {
        var cp = clone(orig); cp.id = uid();
        mods.splice(Number(dp) + 1, 0, cp);
        renderWardrobe(true);
      }
      return;
    }
    var dl = e.target.getAttribute("data-wm-del");
    if (dl != null) {
      if (mods.length <= 1) return;
      mods.splice(Number(dl), 1);
      renderWardrobe(true);
    }
  });

  document.getElementById("wPlinthPreset").addEventListener("change", function() {
    if (this.value === "custom") { var inp = document.getElementById("wPlinthH"); if (inp) { inp.focus(); inp.select(); } return; }
    state.curW.plinthHeight = Number(this.value) || 100;
    document.getElementById("wPlinthH").value = state.curW.plinthHeight;
    renderWardrobe(false);
  });

  document.getElementById("wAntresolPreset").addEventListener("change", function() {
    if (this.value === "custom") {
      document.getElementById("wAntresolH").focus();
      document.getElementById("wAntresolH").select();
      return;
    }
    state.curW.antresolHeight = Number(this.value) || 450;
    document.getElementById("wAntresolH").value = state.curW.antresolHeight;
    renderWardrobe(false);
  });

  function syncW() {
    var w = state.curW;
    w.name = document.getElementById("wName").value;
    w.doorKind = document.getElementById("wDoorKind").value;
    var prevBuild = w.build;
    w.build = document.getElementById("wBuild").value;
    var pmEl = document.getElementById("wPlinthMode"); if (pmEl) w.plinthMode = pmEl.value;
    var phNum = parseOptNum(document.getElementById("wPlinthH")); if (phNum !== null && phNum >= 30) w.plinthHeight = Math.min(250, Math.round(phNum));
    if (prevBuild !== w.build && w.plinthMode !== "with_plinth") w.plinthMode = (w.build === "builtin") ? "no_plinth_no_bottom" : "no_plinth_bottom";

    var wNum = parseOptNum(document.getElementById("wWidth"));
    if (wNum !== null && wNum >= 300) w.width = Math.min(6000, Math.round(wNum));
    var hNum = parseOptNum(document.getElementById("wHeight"));
    if (hNum !== null && hNum >= 900) w.height = Math.min(3500, Math.round(hNum));
    var dNum = parseOptNum(document.getElementById("wDepth"));
    if (dNum !== null && dNum >= 250) w.depth = Math.min(900, Math.round(dNum));

    w.stretch = document.getElementById("wStretch").checked;
    w.antresol = document.getElementById("wAntresol").checked;
    w.antresolModular = document.getElementById("wAntresolModular").checked;
    var ah = parseOptNum(document.getElementById("wAntresolH"));
    if (ah !== null && ah >= 250) w.antresolHeight = Math.min(1200, Math.round(ah));

    w.sameColor = document.getElementById("wSameColor").checked;
    w.hdf = document.getElementById("wHdf").checked;
    w.bodyMat = document.getElementById("wBodyMat").value;
    w.facadeMat = document.getElementById("wFacadeMat").value;

    if (w.modular) {
      if (w.doorKind !== "hinged") {
        var slNum = parseOptNum(document.getElementById("wSlidingDoors"));
        if (slNum !== null && slNum >= 1) w.doors = Math.min(10, Math.floor(slNum));
      }
    } else {
      var secN = parseOptNum(document.getElementById("wSections"));
      if (secN !== null && secN >= 1) w.sections = Math.min(8, Math.floor(secN));
      var doorN = parseOptNum(document.getElementById("wDoors"));
      if (doorN !== null && doorN >= 1) w.doors = Math.min(10, Math.floor(doorN));
      var rodN = parseOptNum(document.getElementById("wRods"));
      if (rodN !== null && rodN >= 0) w.rods = Math.min(8, Math.floor(rodN));
      var shN = parseOptNum(document.getElementById("wShelves"));
      if (shN !== null && shN >= 0) w.shelves = Math.min(40, Math.floor(shN));
      var dbN = parseOptNum(document.getElementById("wDrawersBall"));
      if (dbN !== null && dbN >= 0) w.drawersBall = Math.min(20, Math.floor(dbN));
      var dfN = parseOptNum(document.getElementById("wDrawersFirmax"));
      if (dfN !== null && dfN >= 0) w.drawersFirmax = Math.min(20, Math.floor(dfN));
      w.shelfWithRods = document.getElementById("wShelfWithRods").value || "no_rods";
      w.drawerSection = document.getElementById("wDrawerSection").value || "auto";
      w.drawersPerRow = Math.max(1, Math.min(3, Math.floor(Number(document.getElementById("wDrawersPerRow").value) || 1)));
      var unN = parseOptNum(document.getElementById("wShelvesUnderDrawers"));
      if (unN !== null && unN >= 0) w.shelvesUnderDrawers = Math.min(6, Math.floor(unN));
      w.shelfSplitCols = (Number(document.getElementById("wShelfSplitCols").value) === 3) ? 3 : 2;
    }

    var wasteN = parseOptNum(document.getElementById("wWaste"));
    if (wasteN !== null && wasteN >= 0) w.waste = Math.min(50, wasteN);
    var kerfN = parseOptNum(document.getElementById("wCutKerf"));
    if (kerfN !== null && kerfN >= 0) w.cutKerf = Math.min(12, kerfN);
    var trimN = parseOptNum(document.getElementById("wCutTrim"));
    if (trimN !== null && trimN >= 0) w.cutTrim = Math.min(30, trimN);
    w.cutGrainMode = document.getElementById("wCutGrainMode").value || "auto";
    w.useCutInPrice = document.getElementById("wUseCutInPrice").checked;

    renderWardrobe(false);
  }
  document.getElementById("wAutoShelvesBtn").addEventListener("click", function() {
    var w = state.curW;
    var g = wardrobeGeo(w);
    if (w.shelfWithRods === "all_sections") {
      var autoSum = 0;
      g.secPlan.forEach(function(sp) {
        var freeH = Math.max(200, g.innerMainH - (sp.zones ? sp.zones.drZ1 : 0));
        autoSum += sp.rods === 0 ? Math.max(1, Math.floor(freeH / 330)) : (sp.rods === 1 && freeH >= 1500 ? 2 : 1);
      });
      w.shelves = autoSum;
    } else {
      var noRodSecs = g.secPlan.filter(function(s) { return s.rods === 0; });
      if (noRodSecs.length) {
        w.shelves = noRodSecs.reduce(function(sumSh, sp) {
          var freeH = Math.max(200, g.innerMainH - (sp.zones ? sp.zones.drZ1 : 0));
          return sumSh + Math.max(1, Math.floor(freeH / 330));
        }, 0);
      } else {
        var lastSp = g.secPlan[g.secPlan.length - 1];
        var freeLast = Math.max(200, g.innerMainH - (lastSp && lastSp.zones ? lastSp.zones.drZ1 : 0));
        w.shelves = Math.max(1, Math.floor(freeLast / 330));
      }
    }
    renderWardrobe(false);
    var g2 = wardrobeGeo(w);
    toast(g2.splitShelves
      ? ("Уровней полок: " + w.shelves + " → поделены пополам (" + g2.totalShelfParts + " полуполок)")
      : ("Рассчитано полок: " + w.shelves));
  });
  document.getElementById("wSaveBtn").addEventListener("click", function() {
    var c = clone(state.curW); c.kind = "wardrobe";
    if (!c.id) c.id = uid();
    c.updatedAt = Date.now();
    state.curW.id = c.id;
    state.curW.updatedAt = c.updatedAt;
    if (state.deleted && state.deleted[c.id]) delete state.deleted[c.id];
    var i = state.projects.findIndex(function(p) { return p.id === c.id; });
    if (i >= 0) state.projects[i] = c; else state.projects.unshift(c);
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    syncEstimateToLinkedLead(c, calcWardrobe(c).rounded);
    updateDirtyIndicators(); saveDraftDebounced();
    toast("Шкаф сохранён");
  });
  document.getElementById("wNewBtn").addEventListener("click", function() {
    state.curW = clone(presets()[3]); state.curW.id = uid(); state.curW.name = "Новый шкаф"; resetHistoryStack("wardrobe", state.curW); renderWardrobe(true);
  });
  document.getElementById("wPrintBtn").addEventListener("click", function() { printWithClass("print-client"); });
  document.getElementById("wPrintCutBtn").addEventListener("click", function() {
    var det = document.getElementById("wPartsDetails");
    if (det) det.open = true;
    var cutAcc = document.getElementById("wCutMapsAcc");
    if (cutAcc) cutAcc.open = true;
    printWithClass("print-workshop");
  });
  function addWardrobeExtra(kind, name, qty, price) {
    normalizeWardrobe(state.curW);
    var knd = (kind === "work") ? "work" : "cost";
    var nm = String(name || "").trim();
    var q = (qty != null && Number(qty) > 0) ? Number(qty) : 1;
    var pr = Math.round(Number(price) || 0);
    if (!nm) { toast("Укажите название позиции"); return; }
    state.curW.customExtras.push({ id: uid(), kind: knd, name: nm, qty: q, price: pr, sum: Math.round(q * pr) });
    renderWardrobe(false);
    toast((knd === "work" ? "Доп. работа: " : "Доп. затраты: ") + nm);
  }
  function submitWardrobeExtraForm() {
    var kEl = document.getElementById("wExtraKind"), nEl = document.getElementById("wExtraName"),
        qEl = document.getElementById("wExtraQty"), sEl = document.getElementById("wExtraSum");
    addWardrobeExtra(kEl.value, nEl.value, qEl.value, sEl.value);
    nEl.value = ""; qEl.value = "1"; sEl.value = "";
  }
  document.getElementById("wAddExtraBtn").addEventListener("click", submitWardrobeExtraForm);
  ["wExtraName", "wExtraQty", "wExtraSum"].forEach(function(id) {
    document.getElementById(id).addEventListener("keydown", function(e) {
      if (e.key === "Enter") { e.preventDefault(); submitWardrobeExtraForm(); }
    });
  });
  document.getElementById("wWorkPresetSelect").addEventListener("change", function() {
    var wid = this.value;
    if (!wid) return;
    var item = (state.prices.extraWorks || []).find(function(x) { return x.id === wid; });
    if (!item) return;
    document.getElementById("wExtraKind").value = "work";
    document.getElementById("wExtraName").value = item.name;
    document.getElementById("wExtraQty").value = document.getElementById("wWorkPresetQty").value || "1";
    document.getElementById("wExtraSum").value = String(item.price || 0);
  });
  document.getElementById("wAddPresetWorkBtn").addEventListener("click", function() {
    var sel = document.getElementById("wWorkPresetSelect");
    var wid = sel.value;
    if (!wid) { toast("Выберите доп. работу из списка"); return; }
    var item = (state.prices.extraWorks || []).find(function(x) { return x.id === wid; });
    if (!item) return;
    var qEl = document.getElementById("wWorkPresetQty");
    var q = Math.max(0.1, Number(qEl.value) || 1);
    var nm = item.unit === "км" ? (item.name + " (" + q + " км)") : item.name;
    addWardrobeExtra("work", nm, q, item.price);
    sel.value = ""; qEl.value = "1";
    document.getElementById("wExtraName").value = ""; document.getElementById("wExtraSum").value = "";
  });
  document.getElementById("wExtraChips").addEventListener("click", function(e) {
    var nm = e.target.getAttribute("data-w-preset-name");
    if (nm) addWardrobeExtra(e.target.getAttribute("data-w-preset-kind") || "cost", nm, 1, e.target.getAttribute("data-w-preset-sum"));
  });
  document.getElementById("wExtrasList").addEventListener("click", function(e) {
    var idx = e.target.getAttribute("data-w-del-extra");
    if (idx != null) {
      state.curW.customExtras.splice(Number(idx), 1);
      renderWardrobe(false);
    }
  });
  ["wDeliveryCity", "wDeliveryCustom", "wMountMode", "wMountFix"].forEach(function(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var applyWFin = function() {
      normalizeWardrobe(state.curW);
      state.curW.deliveryCity = document.getElementById("wDeliveryCity").value || "";
      var wdc = parseOptNum(document.getElementById("wDeliveryCustom"));
      if (wdc !== null) state.curW.deliveryCustom = Math.max(0, Math.round(wdc));
      state.curW.mountMode = document.getElementById("wMountMode").value || "separate_10";
      var mf = parseOptNum(document.getElementById("wMountFix"));
      if (mf !== null) state.curW.mountFix = Math.max(0, Math.round(mf));
      renderWardrobe(false);
    };
    el.addEventListener("input", applyWFin);
    el.addEventListener("change", applyWFin);
  });
  document.getElementById("wCopyPartsBtn").addEventListener("click", function() {
    var r = calcWardrobe(state.curW);
    var g = r.geo;
    copyText(formatCutPartsText(state.curW.name || "Шкаф", g.W + "×" + r.effH + "×" + g.D + " мм" + (g.isModular ? " · " + g.sec + " мод." : ""), r, state.curW.workshopNotes), "Деталировка и раскрой скопированы");
  });
  document.getElementById("wCopyBtn").addEventListener("click", function() {
    copyText(buildWardrobeWaText(state.curW), "Оффер клиенту скопирован для WA/TG");
  });
  var wCopyFullEl = document.getElementById("wCopyFullBtn");
  if (wCopyFullEl) {
    wCopyFullEl.addEventListener("click", function() {
      copyText(buildWardrobeFullText(state.curW), "Полная смета шкафа скопирована");
    });
  }

  // Пресеты комплектации кухни в 1 клик (Стандарт / Оптимум / Премиум)
  var kPresetBar = document.getElementById("kPresetBar");
  if (kPresetBar) {
    kPresetBar.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-k-preset]");
      if (!btn) return;
      var pk = btn.getAttribute("data-k-preset");
      var k = normalizeKitchen(state.curK);
      k.splitMaterials = false;
      var msg = "";
      if (pk === "standard") {
        k.facade = "egger";
        k.counterType = "skif38";
        k.hardwareBrand = "firmax";
        k.gola = false;
        k.golaUpper = false;
        k.backlight = false;
        msg = "Стандарт: Эггер · Скиф 38 мм · Firmax · без Gola и подсветки";
      } else if (pk === "optimum") {
        k.facade = "evogloss";
        k.counterType = "skif38";
        k.hardwareBrand = "firmax";
        k.gola = true;
        k.golaUpper = false;
        k.backlight = true;
        msg = "Оптимум: Эвоглосс · Скиф 38 мм · Firmax · Gola низ · подсветка";
      } else if (pk === "premium") {
        k.facade = "evosoft";
        k.counterType = "compact12_e1";
        k.hardwareBrand = "blum";
        k.gola = true;
        k.golaUpper = true;
        k.backlight = true;
        msg = "Премиум: Эвософт · компакт 12 мм (Slotex E1) · Blum · Gola низ+верх · подсветка";
      }
      renderKitchen();
      toast(msg);
    });
  }

  // Проекты
  document.getElementById("pFilterAll").addEventListener("click", function() { state.projFilter = "all"; renderProjects(); });
  var pFTpl = document.getElementById("pFilterTemplates"); if (pFTpl) pFTpl.addEventListener("click", function() { state.projFilter = "templates"; renderProjects(); });
  document.getElementById("pFilterKitchen").addEventListener("click", function() { state.projFilter = "kitchen"; renderProjects(); });
  document.getElementById("pFilterWardrobe").addEventListener("click", function() { state.projFilter = "wardrobe"; renderProjects(); });
  document.getElementById("pFilterCabinet").addEventListener("click", function() { state.projFilter = "cabinet"; renderProjects(); });
  document.getElementById("pFilterInstallation").addEventListener("click", function() { state.projFilter = "installation"; renderProjects(); });
  document.getElementById("pFilterWorkzone").addEventListener("click", function() { state.projFilter = "workzone"; renderProjects(); });
  document.getElementById("pSearchInput").addEventListener("input", function() { renderProjects(); });
  document.getElementById("pSortSelect").addEventListener("change", function() { renderProjects(); });
  document.getElementById("projList").addEventListener("click", function(e) {
    var cmpId = e.target.getAttribute("data-cmp-id");
    if (cmpId) {
      var idxC = compareSelectedIds.indexOf(cmpId);
      if (e.target.checked) {
        if (idxC < 0) compareSelectedIds.push(cmpId);
      } else if (idxC >= 0) {
        compareSelectedIds.splice(idxC, 1);
      }
      renderProjects();
      return;
    }
    var oid = e.target.getAttribute("data-open-id");
    if (oid) {
      var p = state.projects.find(function(x) { return x.id === oid; });
      if (p) {
        if (p.kind === "kitchen") {
          state.curK = normalizeKitchen(clone(p));
          resetHistoryStack("kitchen", state.curK);
          setMode("kitchen");
        } else if (p.kind === "cabinet") {
          state.curC = normalizeCabinet(clone(p));
          resetHistoryStack("cabinet", state.curC);
          setMode("cabinet");
        } else if (p.kind === "installation") {
          state.curI = normalizeInstallation(clone(p));
          resetHistoryStack("installation", state.curI);
          setMode("installation");
        } else if (p.kind === "workzone") {
          state.curZ = normalizeWorkzone(clone(p));
          resetHistoryStack("workzone", state.curZ);
          setMode("workzone");
        } else {
          state.curW = normalizeWardrobe(clone(p));
          resetHistoryStack("wardrobe", state.curW);
          setMode("wardrobe");
        }
        hideCloudUpdateBanner();
        setTab("calc");
      }
    }
    var tplId = e.target.getAttribute("data-tpl-id");
    if (tplId) {
      var tp = state.projects.find(function(x) { return x.id === tplId; });
      if (tp) {
        tp.isTemplate = !tp.isTemplate;
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderProjects();
        toast(tp.isTemplate ? "Закреплено в «★ Шаблоны»" : "Убрано из шаблонов");
      }
      return;
    }
    var cid = e.target.getAttribute("data-dup-id");
    if (cid) {
      var cp = state.projects.find(function(x) { return x.id === cid; });
      if (cp) {
        var d = clone(cp); d.id = uid(); d.name += " (копия)"; d.updatedAt = Date.now();
        state.projects.unshift(d);
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        renderProjects(); toast("Копия создана");
      }
    }
    var armId = e.target.getAttribute("data-del-arm-id");
    if (armId) {
      armedDeleteProjId = armId;
      renderProjects();
      var confirmBtn = document.querySelector('[data-del-confirm-id="' + armId + '"]');
      if (confirmBtn) confirmBtn.focus();
      return;
    }
    var cancelId = e.target.getAttribute("data-del-cancel-id");
    if (cancelId) {
      armedDeleteProjId = null;
      renderProjects();
      var reArmBtn = document.querySelector('[data-del-arm-id="' + cancelId + '"]');
      if (reArmBtn) reArmBtn.focus();
      return;
    }
    var did = e.target.getAttribute("data-del-confirm-id") || e.target.getAttribute("data-del-id");
    if (did) {
      armedDeleteProjId = null;
      if (!state.deleted) state.deleted = {};
      state.deleted[did] = Date.now();
      state.projects = state.projects.filter(function(x) { return x.id !== did; });
      persist({ dirty: true, autoSync: true, debounceMs: 300 });
      renderProjects(); toast("Проект удалён");
    }
  });
  document.addEventListener("click", function(e) {
    if (!armedDeleteProjId) return;
    if (!e.target || !e.target.closest || !e.target.closest(".oui-del-wrap")) {
      armedDeleteProjId = null;
      if (state.tab === "projects") renderProjects();
    }
  });
  document.addEventListener("keydown", function(e) {
    if (e.key === "Escape" && armedDeleteProjId) {
      var prevId = armedDeleteProjId;
      armedDeleteProjId = null;
      if (state.tab === "projects") {
        renderProjects();
        var rb = document.querySelector('[data-del-arm-id="' + prevId + '"]');
        if (rb) rb.focus();
      }
    }
  });
  document.getElementById("pExportBtn").addEventListener("click", function() {
    var backup = {
      prices: state.prices,
      pricesUpdatedAt: state.pricesUpdatedAt || 0,
      projects: state.projects,
      deleted: state.deleted || {}
    };
    var b = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(b);
    var a = document.createElement("a"); a.href = url; a.download = "mebel_backup_2026.json"; a.click();
    setTimeout(function() { URL.revokeObjectURL(url); }, 1500);
    toast("Бэкап выгружен");
  });
  document.getElementById("pImportInput").addEventListener("change", function(e) {
    var f = e.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function() {
      try {
        var d = JSON.parse(r.result);
        var nowTs = Date.now();
        if (Array.isArray(d.projects)) {
          if (!state.deleted) state.deleted = {};
          var byId = {};
          state.projects.forEach(function(p) { if (p && p.id) byId[p.id] = p; });
          d.projects.forEach(function(ip) {
            if (!ip || typeof ip !== "object") return;
            if (!ip.id) ip.id = uid();
            var origTs = Number(ip.updatedAt);
            var prevDelTs = Number(state.deleted[ip.id]) || 0;
            ip.updatedAt = (isFinite(origTs) && origTs > 1000 && origTs > prevDelTs) ? origTs : nowTs;
            delete state.deleted[ip.id];
            byId[ip.id] = ip;
          });
          state.projects = Object.keys(byId).map(function(id) { return byId[id]; })
            .sort(function(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        }
        if (d.prices && typeof d.prices === "object") {
          state.prices = normalizePrices(d.prices);
          state.pricesUpdatedAt = nowTs;
        }
        persist({ dirty: true, autoSync: true, debounceMs: 300 });
        updateLeadsTabBadge();
        refreshCalcLeadSelectors();
        refreshDeliveryAndWorkSelects();
        renderProjects(); toast("Импорт выполнен");
      } catch (err) { toast("Ошибка JSON"); }
      e.target.value = "";
    };
    r.readAsText(f);
  });

  // Синхронизация (Google Таблица)
  document.getElementById("syncSettingsDetails").addEventListener("toggle", function() {
    if (!this.open) this.setAttribute("data-user-closed", "1");
    else this.removeAttribute("data-user-closed");
  });
  document.getElementById("syncToggleTokenBtn").addEventListener("click", function() {
    var tEl = document.getElementById("syncTokenInput");
    if (tEl.type === "password") { tEl.type = "text"; this.textContent = "Скрыть"; }
    else { tEl.type = "password"; this.textContent = "Показать"; }
  });
  document.getElementById("syncSaveTestBtn").addEventListener("click", function() {
    var url = String(document.getElementById("syncUrlInput").value || "").trim();
    var token = String(document.getElementById("syncTokenInput").value || "").trim();
    var autoSync = !!document.getElementById("syncAutoCheck").checked;
    if (!url || !token) { toast("Заполните URL и секретный код"); return; }
    if (!isValidGasUrl(url)) {
      syncRuntime.error = "Неверный формат URL — нужен адрес вида https://script.google.com/macros/s/.../exec";
      updateSyncUI(); toast("Проверьте URL веб-приложения"); return;
    }
    syncCfg.url = url;
    syncCfg.token = token;
    syncCfg.autoSync = autoSync;
    syncCfg.pending = true;
    writeSyncCfg(syncCfg);
    document.getElementById("syncSettingsDetails").open = false;
    runCloudSync(true);
  });
  document.getElementById("syncAutoCheck").addEventListener("change", function() {
    syncCfg.autoSync = !!this.checked;
    writeSyncCfg(syncCfg);
  });
  document.getElementById("syncNowBtn").addEventListener("click", function() { runCloudSync(true); });
  document.getElementById("syncHeaderBtn").addEventListener("click", function() {
    setTab("projects");
    if (isSyncConfigured() && navigator.onLine !== false) runCloudSync(true);
  });
  document.getElementById("syncClearBtn").addEventListener("click", function() {
    if (!confirm("Отключить синхронизацию и стереть URL/код с этого устройства? Локальные проекты останутся.")) return;
    syncCfg = { url: "", token: "", autoSync: true, lastSyncAt: 0, pending: false };
    syncRuntime.error = "";
    writeSyncCfg(syncCfg);
    fillSyncForm();
    toast("Синхронизация отключена на этом устройстве");
  });

  // Прайс-лист
  function setPriceSubTab(key) {
    var map = { kitchen: "prKitchenBox", wardrobe: "prWardrobeBox", delivery: "prDeliveryBox", works: "prWorksBox" };
    var btns = { kitchen: "prTabKitchen", wardrobe: "prTabWardrobe", delivery: "prTabDelivery", works: "prTabWorks" };
    Object.keys(map).forEach(function(k) {
      var bx = document.getElementById(map[k]);
      var bt = document.getElementById(btns[k]);
      if (bx) bx.style.display = (k === key) ? "block" : "none";
      if (bt) bt.classList.toggle("btn-primary", k === key);
    });
    if (key === "delivery") renderDeliveryPrices();
    if (key === "works") renderWorksPrices();
  }
  document.getElementById("prTabKitchen").addEventListener("click", function() { setPriceSubTab("kitchen"); });
  document.getElementById("prTabWardrobe").addEventListener("click", function() { setPriceSubTab("wardrobe"); });
  document.getElementById("prTabDelivery").addEventListener("click", function() { setPriceSubTab("delivery"); });
  document.getElementById("prTabWorks").addEventListener("click", function() { setPriceSubTab("works"); });
  document.getElementById("prResetBtn").addEventListener("click", function() {
    var savedComp = (state.prices && state.prices.companyProfile) ? clone(state.prices.companyProfile) : null;
    state.prices = defaultPrices();
    if (savedComp) state.prices.companyProfile = savedComp;
    state.pricesUpdatedAt = Date.now();
    document.getElementById("prDeliveryBox").innerHTML = "";
    document.getElementById("prWorksBox").innerHTML = "";
    persist({ dirty: true, autoSync: true, debounceMs: 400 });
    renderPrices(); refreshDeliveryAndWorkSelects(); renderKitchen(); toast("Прайс сброшен к 2026");
  });
  document.getElementById("panel-prices").addEventListener("input", function(e) {
    if (e.target.id === "prKitchenSearch") { filterPriceRows("prKitchenBox", e.target.value); return; }
    if (e.target.id === "prWardrobeSearch") { filterPriceRows("prWardrobeBox", e.target.value); return; }
    if (e.target.id === "prDelSearch") { renderDeliveryPrices(); return; }
    if (e.target.id === "prWorksSearch") { renderWorksPrices(); return; }
    var pf = e.target.getAttribute("data-pf"), pg = e.target.getAttribute("data-pg"), pk = e.target.getAttribute("data-pk");
    if (!pf && !pg) return;
    var v = Number(e.target.value) || 0;
    if (pf && pg && pk) state.prices.kitchen[pf][pg][pk] = v;
    else if (pf && pk) state.prices.kitchen[pf][pk] = v;
    else if (pg === "extras" && pk) state.prices.kitchen.extras[pk] = v;
    else if (pg === "wardrobe" && pk) state.prices.wardrobe[pk] = v;
    else if (pg === "delivery" && pk) state.prices.delivery[pk] = v;
    else if (pg === "extraWorks" && pk) {
      var ew = (state.prices.extraWorks || []).find(function(x) { return x.id === pk; });
      if (ew) ew.price = v;
    }
    state.pricesUpdatedAt = Date.now();
    refreshDynamicPriceLabels();
    persist({ dirty: true, autoSync: true, debounceMs: 1800 });
  });
  document.getElementById("panel-prices").addEventListener("change", function(e) {
    var pg = e.target.getAttribute("data-pg");
    if (pg === "delivery" || pg === "extraWorks") {
      refreshDeliveryAndWorkSelects();
    }
  });
  document.getElementById("panel-prices").addEventListener("click", function(e) {
    if (e.target.id === "prAddCityBtn") {
      var nEl = document.getElementById("prNewCityName"), pEl = document.getElementById("prNewCityPrice");
      var nm = String(nEl.value || "").trim();
      var pr = Math.max(0, Math.round(Number(pEl.value) || 0));
      if (!nm) { toast("Введите название населённого пункта"); return; }
      state.prices.delivery[nm] = pr;
      state.pricesUpdatedAt = Date.now();
      nEl.value = ""; pEl.value = "";
      renderDeliveryPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Добавлено: " + nm + " — " + fmt(pr));
      return;
    }
    var delCity = e.target.getAttribute("data-del-city");
    if (delCity && state.prices.delivery && state.prices.delivery[delCity] != null) {
      delete state.prices.delivery[delCity];
      state.pricesUpdatedAt = Date.now();
      renderDeliveryPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Удалено: " + delCity);
      return;
    }
    if (e.target.id === "prAddWorkBtn") {
      var wnEl = document.getElementById("prNewWorkName"), wuEl = document.getElementById("prNewWorkUnit"), wpEl = document.getElementById("prNewWorkPrice");
      var wnm = String(wnEl.value || "").trim();
      var wun = String(wuEl.value || "шт").trim() || "шт";
      var wpr = Math.max(0, Math.round(Number(wpEl.value) || 0));
      if (!wnm) { toast("Введите название доп. работы"); return; }
      state.prices.extraWorks.push({ id: "ew_" + uid(), cat: "Пользовательские работы", name: wnm, price: wpr, unit: wun, note: "" });
      state.pricesUpdatedAt = Date.now();
      wnEl.value = ""; wpEl.value = "";
      renderWorksPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Добавлена работа: " + wnm);
      return;
    }
    var delWork = e.target.getAttribute("data-del-work");
    if (delWork && Array.isArray(state.prices.extraWorks)) {
      state.prices.extraWorks = state.prices.extraWorks.filter(function(x) { return x.id !== delWork; });
      state.pricesUpdatedAt = Date.now();
      renderWorksPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Работа удалена из прайса");
    }
  });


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
    document.getElementById(state.mode === "kitchen" ? "kSaveBtn" : (state.mode === "cabinet" ? "cSaveBtn" : (state.mode === "installation" ? "iSaveBtn" : (state.mode === "workzone" ? "zSaveBtn" : "wSaveBtn")))).click();
  });
  document.getElementById("msbShareBtn").addEventListener("click", function() {
    exportOrShareScheme(state.mode, true);
  });
  document.getElementById("msbUndoBtn").addEventListener("click", function() {
    applyHistoryStep(state.mode, "undo");
  });
  window.addEventListener("beforeunload", function(e) {
    if (isProjectDirty(state.curK) || isProjectDirty(state.curW) || isProjectDirty(state.curC) || isProjectDirty(state.curI) || isProjectDirty(state.curZ)) {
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
      var idsC = grpC === "wardrobe" ? ["wStep1Card", "wStep2Card"] : (grpC === "cabinet" ? ["cStep1Card", "cStep2Card"] : (grpC === "installation" ? ["iStep1Card", "iStep2Card"] : (grpC === "workzone" ? ["zStep1Card", "zStep2Card"] : ["kStep1Card", "kStep2Card", "kStep3Card"])));
      idsC.forEach(function(id) { var el = document.getElementById(id); if (el) el.classList.add("mob-collapsed"); });
      return;
    }
    var expAll = e.target.closest("[data-mob-expand-all]");
    if (expAll) {
      var grpE = expAll.getAttribute("data-mob-expand-all");
      var idsE = grpE === "wardrobe" ? ["wStep1Card", "wStep2Card"] : (grpE === "cabinet" ? ["cStep1Card", "cStep2Card"] : (grpE === "installation" ? ["iStep1Card", "iStep2Card"] : (grpE === "workzone" ? ["zStep1Card", "zStep2Card"] : ["kStep1Card", "kStep2Card", "kStep3Card"])));
      idsE.forEach(function(id) { var el = document.getElementById(id); if (el) el.classList.remove("mob-collapsed"); });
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
    var isK = (kind === "kitchen"), isC = (kind === "cabinet"), isI = (kind === "installation"), isZ = (kind === "workzone");
    var active = isK ? getActiveKitchenSvgs() : (isC ? getActiveCabinetSvgs() : (isI ? getActiveInstallationSvgs() : (isZ ? getActiveWorkzoneSvgs() : getActiveWardrobeSvgs())));
    szmState.kind = kind; szmState.mode = active.mode; szmStage.innerHTML = "";
    active.svgs.forEach(function(svgEl, idx) { szmStage.appendChild(cloneSvgWithUniqueIds(svgEl, "_zoom_" + idx)); });
    var modeRu = { elev: "Развёртки", "3d": "3D-аксонометрия", plan: "План сверху", all: "Все схемы", both: isI ? "Фасад и разрез" : "Фасад и наполнение", facade: isC ? "Фасад тумбы" : (isI ? "Фасад (инсталляция)" : (isZ ? "Фасад (раб. зона)" : "Фасад шкафа")), inner: "Наполнение шкафа", section: "Разрез (вид сбоку)", side: "Боковой шкаф" };
    document.getElementById("szmTitle").textContent = (isK ? (state.curK.name || "Кухня") : (isC ? (state.curC.name || "Тумба") : (isI ? (state.curI.name || "Инсталляция") : (isZ ? (state.curZ.name || "Рабочая зона") : (state.curW.name || "Шкаф"))))) + " · " + (modeRu[active.mode] || "Схема");
    var rotBtn = document.getElementById("szmRotate3DBtn"); if (rotBtn) rotBtn.style.display = (isK && (active.mode === "3d" || active.mode === "all")) ? "inline-flex" : "none";
    var swBox = document.getElementById("szmViewSwitch");
    if (swBox) {
      if (isC) { swBox.innerHTML = ""; } else {
        var opts = isK ? [{ k: "elev", l: "Развёртки" }, { k: "3d", l: "3D" }, { k: "plan", l: "План" }] : (isI ? [{ k: "facade", l: "Фасад" }, { k: "section", l: "Разрез" }, { k: "both", l: "Обе" }] : (isZ ? (state.curZ && state.curZ.sideCabEnabled ? [{ k: "facade", l: "Фасад" }, { k: "plan", l: "План" }, { k: "section", l: "Разрез" }, { k: "side", l: "Бок. шкаф" }, { k: "inner", l: "Наполнение" }] : [{ k: "facade", l: "Фасад" }, { k: "plan", l: "План" }, { k: "section", l: "Разрез" }, { k: "inner", l: "Наполнение" }]) : [{ k: "facade", l: "Фасад" }, { k: "inner", l: "Наполнение" }, { k: "both", l: "Обе" }]));
        swBox.innerHTML = opts.map(function(o) {
          return '<button class="szm-view-btn' + (active.mode === o.k ? ' active' : '') + '" type="button" data-szm-view="' + o.k + '">' + o.l + '</button>';
        }).join("");
      }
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
    tcMeta.setAttribute("content", m === "wardrobe" ? "#3a855c" : (m === "cabinet" ? "#6f63ab" : (m === "installation" ? "#2d867e" : (m === "workzone" ? "#be7418" : "#c48035"))));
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
    if (pref === "k") return state.curK;
    if (pref === "w") return state.curW;
    if (pref === "c") return state.curC;
    if (pref === "i") return state.curI;
    if (pref === "z") return state.curZ;
    return null;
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
  }

  ["k", "w", "c", "i", "z"].forEach(function(pref) {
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
      if (szmState.kind === "kitchen") { var kBtn = document.querySelector('#kSchemeTabs [data-k-scheme="' + v + '"]'); if (kBtn) kBtn.click(); }
      else if (szmState.kind === "installation") { var iBtn = document.querySelector('#iSchemeTabs [data-i-scheme="' + v + '"]'); if (iBtn) iBtn.click(); }
      else if (szmState.kind === "workzone") { var zBtn = document.querySelector('#zSchemeTabs [data-z-scheme="' + v + '"]'); if (zBtn) zBtn.click(); }
      else { var wBtn = document.querySelector('#wSchemeTabs [data-w-scheme="' + v + '"]'); if (wBtn) wBtn.click(); }
      szmState.scale = 1; szmState.tx = 0; szmState.ty = 0;
      applyZoomTransform();
      populateZoomModalContent(szmState.kind);
    });
  }

  // 4. Сравнение 2–3 КП (в разделе «Проекты»)
  var compareSelectedIds = [];
  function updateCompareButtonUI() {
    var btn = document.getElementById("pCompareBtn");
    var bkpBtn = document.getElementById("pBundleKpBtn");
    var clr = document.getElementById("pCompareClearBtn");
    var cnt = compareSelectedIds.length;
    if (btn) {
      btn.textContent = "Сравнить КП (" + cnt + ")";
      btn.disabled = (cnt < 2 || cnt > 3);
      btn.title = cnt > 3 ? "Сравнение доступно для 2–3 проектов; для большего числа нажмите «Собрать комплектное КП»" : "Отметьте 2–3 проекта для сравнения";
    }
    if (bkpBtn) {
      bkpBtn.textContent = "Собрать комплектное КП (" + cnt + ")";
      bkpBtn.disabled = cnt < 2;
    }
    if (clr) clr.style.display = cnt > 0 ? "inline-flex" : "none";
  }

  function describeProjectForCompare(p) {
    if (p.kind === "cabinet") {
      var cb = normalizeCabinet(clone(p));
      var rcb = calcCabinet(cb);
      var gc = rcb.geo;
      return {
        name: cb.name || "Тумба",
        typeDims: "Тумба (" + getCabinetMountLabel(cb) + ") " + gc.W + "×" + gc.H + "×" + gc.D + " мм",
        facades: getWardrobeMatRu(cb.facadeMat),
        counter: cb.counterType === "none" ? "—" : (CABINET_COUNTER_LABELS[cb.counterType] || cb.counterType),
        hardware: (gc.totalDrawers ? (cb.drawerBrand + " " + gc.totalDrawers + " ящ.") : "стандарт") + (cb.backlight ? " + LED" : ""),
        mount: rcb.mountNote,
        delivery: rcb.deliverySum > 0 ? fmt(rcb.deliverySum) : "без доставки",
        total: rcb.rounded
      };
    }
    if (p.kind === "installation") {
      var instC = normalizeInstallation(clone(p)), rIC = calcInstallation(instC), gIC = rIC.geo;
      return { name: instC.name || "Шкаф над инсталляцией", typeDims: "Инсталляция (" + INST_BUILD_LABELS[instC.buildKind] + ") " + gIC.W + "×" + gIC.totalCabH + "×" + gIC.D + " мм", facades: getWardrobeMatRu(instC.facadeMat), counter: "—", hardware: gIC.doors + " ств. (" + INST_OPENING_LABELS[gIC.opening] + ")" + (gIC.openNicheLed ? " + LED" : ""), mount: rIC.mountNote, delivery: rIC.deliverySum > 0 ? fmt(rIC.deliverySum) : "без доставки", total: rIC.rounded };
    }
    if (p.kind === "workzone") {
      var wzC = normalizeWorkzone(clone(p)), rZC = calcWorkzone(wzC), gZC = rZC.geo;
      return { name: wzC.name || "Рабочая зона", typeDims: "Раб. зона (" + WZ_TYPE_LABELS[wzC.zoneType] + ") " + gZC.W + "×" + gZC.effH + " мм", facades: getWardrobeMatRu(wzC.facadeMat), counter: WZ_COUNTER_LABELS[wzC.counterType] || wzC.counterType, hardware: WZ_PED_LABELS[wzC.pedestalMode], mount: rZC.mountNote, delivery: rZC.deliverySum > 0 ? fmt(rZC.deliverySum) : "без доставки", total: rZC.rounded };
    }
    if (p.kind === "wardrobe") {
      var w = normalizeWardrobe(clone(p));
      var r = calcWardrobe(w);
      var wFacNames = {
        uvadrev_plain: "Увадрев однот.", uvadrev_wood: "Увадрев дерево",
        egger_plain: "Эггер однот.", egger_wood: "Эггер дерево",
        film_plain: "Плёнка б/ф", film_milled: "Плёнка фр.",
        enamel_plain: "Эмаль б/ф", enamel_milled: "Эмаль фр.",
        glass_plain: "Стекло в проф.", glass_rib: "Рифл. стекло",
        mirror_sliding: "Купе зеркало", evogloss_manual: "Evogloss (вруч.)", evosoft_manual: "Evosoft (вруч.)"
      };
      return {
        name: w.name || "Шкаф",
        typeDims: (w.doorKind === "sliding" ? "Шкаф-купе " : "Шкаф расп. ") + r.geo.W + "×" + r.effH + "×" + r.geo.D + " мм",
        facades: wFacNames[w.facadeMat] || w.facadeMat,
        counter: "—",
        hardware: (r.geo.dFirmaxTotal ? ("Firmax " + r.geo.dFirmaxTotal + " ящ.") : "") + (r.geo.dBallTotal ? (" шарик. " + r.geo.dBallTotal + " ящ.") : "") || "стандарт",
        mount: r.mountNote,
        delivery: r.deliverySum > 0 ? fmt(r.deliverySum) : "без доставки",
        total: r.rounded
      };
    }
    var k = normalizeKitchen(clone(p));
    var rk = calcKitchen(k, null);
    var lay = rk.lay;
    var dims = lay.isU ? ("П-обр. " + lay.wA + "×" + lay.wB + "×" + lay.wC) : (lay.isL ? ("Г-обр. " + lay.wA + "×" + lay.wB) : ("Прямая " + lay.wA));
    if (lay.island && lay.island.enabled) dims += " + остров " + lay.island.length + "×" + lay.island.topDepth;
    dims += ", h=" + lay.hi.effH;
    var facTxt = k.splitMaterials ? ("Комбо: " + formatZoneMatSummary(k)) : (FACADE_NAMES[k.facade] || k.facade);
    var ctTxt = (COUNTERTOP_META[k.counterType] && COUNTERTOP_META[k.counterType].short) || k.counterType;
    var hwTxt = (k.hardwareBrand === "blum" ? "Blum" : "Firmax") + (k.gola ? " + Gola низ" : "") + (k.golaUpper ? " + Gola верх" : "");
    return {
      name: k.name || "Кухня",
      typeDims: dims,
      facades: facTxt,
      counter: ctTxt,
      hardware: hwTxt,
      mount: rk.mountNote,
      delivery: rk.deliverySum > 0 ? fmt(rk.deliverySum) : "без доставки",
      total: rk.rounded
    };
  }

  var lastCompareWaText = "";
  function openKpCompareModal(idsOverride) {
    var srcIds = Array.isArray(idsOverride) ? idsOverride : compareSelectedIds;
    var items = srcIds.map(function(id) {
      return state.projects.find(function(p) { return p.id === id; });
    }).filter(Boolean).map(describeProjectForCompare);
    if (items.length < 2) { toast("Выберите 2–3 проекта для сравнения"); return; }

    var minSum = Math.min.apply(null, items.map(function(x) { return x.total; }));
    var rows = [
      { lbl: "Тип и габариты", key: "typeDims" },
      { lbl: "Фасады", key: "facades" },
      { lbl: "Столешница", key: "counter" },
      { lbl: "Фурнитура", key: "hardware" },
      { lbl: "Монтаж", key: "mount" },
      { lbl: "Доставка", key: "delivery" }
    ];
    var html = '<table class="kp-compare-table"><thead><tr><th>Параметр</th>' +
      items.map(function(it, idx) {
        return '<th>Вариант ' + (idx + 1) + ': ' + esc(it.name) + '</th>';
      }).join("") + '</tr></thead><tbody>';
    rows.forEach(function(rw) {
      html += '<tr><th>' + rw.lbl + '</th>' + items.map(function(it) { return '<td>' + esc(it[rw.key]) + '</td>'; }).join("") + '</tr>';
    });
    html += '<tr style="background:var(--accent-soft);font-weight:800;"><th>Итого</th>' +
      items.map(function(it) {
        var diff = it.total - minSum;
        var badge = (diff === 0)
          ? ' <span class="kp-best-pill">мин. цена</span>'
          : ('<div style="font-size:11.5px;color:var(--warn);font-weight:700;">+' + fmt(diff) + '</div>');
        return '<td style="font-size:15px;">' + fmt(it.total) + badge + '</td>';
      }).join("") + '</tr></tbody></table>';

    document.getElementById("kpCompareBody").innerHTML = html;

    var waLines = ["СРАВНЕНИЕ ВАРИАНТОВ КП:"];
    items.forEach(function(it, idx) {
      var diff = it.total - minSum;
      waLines.push("");
      waLines.push("Вариант " + (idx + 1) + ": " + it.name);
      waLines.push("• " + it.typeDims);
      waLines.push("• Фасады: " + it.facades);
      if (it.counter !== "—") waLines.push("• Столешница: " + it.counter);
      waLines.push("• Фурнитура: " + it.hardware);
      waLines.push("• " + it.mount + (it.delivery !== "без доставки" ? (" | Доставка: " + it.delivery) : ""));
      waLines.push("• Итого: " + fmt(it.total) + (diff > 0 ? (" (+" + fmt(diff) + " к минимальному)") : " (самый выгодный)"));
    });
    lastCompareWaText = waLines.join("\n");
    document.getElementById("kpCompareOverlay").classList.add("open");
  }

  document.getElementById("pCompareBtn").addEventListener("click", openKpCompareModal);
  document.getElementById("pBundleKpBtn").addEventListener("click", function() { openBundleKpModal(compareSelectedIds); });
  document.getElementById("pCompareClearBtn").addEventListener("click", function() {
    compareSelectedIds = [];
    renderProjects();
  });
  document.getElementById("kpCompareCloseBtn").addEventListener("click", function() {
    document.getElementById("kpCompareOverlay").classList.remove("open");
  });
  document.getElementById("kpCompareOverlay").addEventListener("click", function(e) {
    if (e.target === this) this.classList.remove("open");
  });
  document.getElementById("kpCompareCopyBtn").addEventListener("click", function() {
    if (lastCompareWaText) copyText(lastCompareWaText, "Сравнение КП скопировано для WA/TG");
  });

  // 5. Индексация прайса (±% с округлением до 100 ₽)
  function round100(n) { return Math.max(0, Math.round((Number(n) || 0) / 100) * 100); }
  document.getElementById("prIdxApplyBtn").addEventListener("click", function() {
    var cat = document.getElementById("prIdxCat").value;
    var pct = Number(document.getElementById("prIdxPct").value);
    if (!isFinite(pct) || pct === 0) { toast("Введите ненулевой процент (например, 7 или -5)"); return; }
    var catNames = {
      egger: "Кухни: Эггер", evogloss: "Кухни: Эвоглосс", evosoft: "Кухни: Эвософт",
      extras: "Кухни: Допы и столешницы", wardrobe: "Шкафы (денежные тарифы)",
      delivery: "Доставка", extraWorks: "Доп. работы"
    };
    var mult = 1 + pct / 100;
    if (mult <= 0.1) { toast("Слишком большое снижение цены"); return; }
    var sign = pct > 0 ? "+" : "";
    if (!window.confirm("Проиндексировать категорию «" + (catNames[cat] || cat) + "» на " + sign + pct + "% с округлением до 100 ₽?")) return;

    var changed = 0;
    if (cat === "egger" || cat === "evogloss" || cat === "evosoft") {
      var tbl = state.prices.kitchen[cat];
      ["H", "U", "B", "B9", "G", "G9"].forEach(function(g) {
        if (!tbl[g]) return;
        Object.keys(tbl[g]).forEach(function(sz) { tbl[g][sz] = round100(tbl[g][sz] * mult); changed++; });
      });
      ["P_DX_24", "P_DX_27", "P_600_24", "P_600_27", "XL_24", "XL_27", "panelM2", "sideLow", "sideUp", "sideTall"].forEach(function(key) {
        if (tbl[key] != null) { tbl[key] = round100(tbl[key] * mult); changed++; }
      });
    } else if (cat === "extras") {
      var exObj = state.prices.kitchen.extras;
      Object.keys(exObj).forEach(function(ek) { exObj[ek] = round100(exObj[ek] * mult); changed++; });
    } else if (cat === "wardrobe") {
      var wpObj = state.prices.wardrobe;
      var skipW = { sheetAreaUvadrev: 1, sheetAreaEgger: 1, sheetLUvadrev: 1, sheetWUvadrev: 1, sheetLEgger: 1, sheetWEgger: 1 };
      Object.keys(wpObj).forEach(function(wk) {
        if (skipW[wk]) return;
        wpObj[wk] = round100(wpObj[wk] * mult);
        changed++;
      });
    } else if (cat === "delivery") {
      Object.keys(state.prices.delivery || {}).forEach(function(city) {
        state.prices.delivery[city] = round100(state.prices.delivery[city] * mult);
        changed++;
      });
      refreshDeliveryAndWorkSelects();
    } else if (cat === "extraWorks") {
      (state.prices.extraWorks || []).forEach(function(ew) {
        ew.price = round100(ew.price * mult);
        changed++;
      });
      refreshDeliveryAndWorkSelects();
    }

    state.pricesUpdatedAt = Date.now();
    refreshDynamicPriceLabels();
    renderPrices();
    if (state.mode === "kitchen") renderKitchen(); else if (state.mode === "cabinet") renderCabinet(false); else if (state.mode === "installation") renderInstallation(); else if (state.mode === "workzone") renderWorkzone(); else renderWardrobe(false);
    persist({ dirty: true, autoSync: true, debounceMs: 500 });
    toast("Индексация выполнена (" + sign + pct + "%, обновлено позиций: " + changed + ")");
  });

  // 6. Встроенный самотест формул (80 эталонных проверок)
  function runFormulaSelfTest() {
    var savedPrices = state.prices;
    state.prices = defaultPrices();
    var results = [];
    function check(name, cond, detail) {
      results.push({ name: name, ok: !!cond, detail: detail || "" });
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
        var kUpId = normalizeKitchen({ layout: "straight", wallA: 1200, modsA: [{ type: "base", width: 600 }], uppersA: [{ type: "B", width: 600 }] });
        check("51. Кухня: normalizeKitchen проставляет id старым модулям без id", !!(kUpId.modsA[0].id && kUpId.uppersA[0].id), "ids generated");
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
        var wCutTxt50 = formatCutPartsText("Шкаф тест", "2000×2400×600 мм", calcWardrobe(normalizeWardrobe(clone(presets()[3]))), "5 этаж, грузовой лифт");
        check("69. Цех v50: заметки для цеха/монтажа попадают в деталировку", wCutTxt50.indexOf("5 этаж, грузовой лифт") >= 0, "notes in cut text");
        var kWn50 = normalizeKitchen({ name: "Тест цех", workshopNotes: "газовый счётчик справа" });
        var hay50 = getProjectSearchHaystack(kWn50);
        check("70. Проекты v50: поиск находит проекты по заметкам для цеха", hay50.indexOf("газовый счётчик") >= 0, "haystack ok");
        var hasAllSteppers50 = !!(document.getElementById("kDimSteppers") && document.getElementById("wDimSteppers") && document.getElementById("cDimSteppers") && document.getElementById("iDimSteppers") && document.getElementById("zDimSteppers"));
        check("71. Мобильный v50: быстрые степперы размеров во всех 5 режимах", hasAllSteppers50, "5/5 steppers");
        var hasAllWn50 = ["k", "w", "c", "i", "z"].every(function(p) { return !!document.getElementById(p + "WorkshopNotes"); });
        check("72. Цех v50: поле заметок подключено во всех 5 калькуляторах", hasAllWn50 && !!document.getElementById("mobToolsBtn") && !!document.getElementById("pFilterTemplates"), "5/5 notes + ⚙ + ★");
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
        check("80. API P0: window.MebelApp экспортирует workzone", typeof window.MebelApp.calcWorkzone === "function" && typeof window.MebelApp.defaultWorkzone === "function", "workzone exported");
      } finally {
        state.curK = savedCurK3; k3DSelection = savedSel3; k3DSelectionProjId = savedSelP3;
      }
    } finally {
      state.prices = savedPrices;
    }
    var passed = results.filter(function(r) { return r.ok; }).length;
    return { passed: passed, total: results.length, results: results };
  }
  window.runFormulaSelfTest = runFormulaSelfTest;

  document.getElementById("prSelfTestBtn").addEventListener("click", function() {
    var rep = runFormulaSelfTest();
    var outEl = document.getElementById("prSelfTestOut");
    if (!outEl) return;
    var okAll = (rep.passed === rep.total);
    var head = '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
      '<strong style="color:' + (okAll ? '#166534' : '#991b1b') + ';">Самотест формул: пройдено ' + rep.passed + ' / ' + rep.total + '</strong>' +
      '<button class="btn btn-sm" type="button" data-close-selftest="1">Скрыть</button></div>';
    var listHtml = rep.results.map(function(r) {
      return '<div style="padding:2px 0;color:' + (r.ok ? '#166534' : '#991b1b') + ';">' + (r.ok ? '✓ ' : '✗ ') + esc(r.name) + (r.detail ? (' <span style="color:#64748b;">(' + esc(r.detail) + ')</span>') : '') + '</div>';
    }).join("");
    outEl.innerHTML = head + listHtml;
    outEl.classList.add("open");
    toast("Самотест: пройдено " + rep.passed + "/" + rep.total);
  });
  document.getElementById("prSelfTestOut").addEventListener("click", function(e) {
    if (e.target.getAttribute("data-close-selftest")) this.classList.remove("open");
  });

  initCabinetEvents();
  initInstallationEvents();
  initWorkzoneEvents();
  initBundleKpEvents();
  initClientCardEvents();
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
    if (qMode === "kitchen" || qMode === "wardrobe" || qMode === "cabinet" || qMode === "installation" || qMode === "workzone") initMode = qMode;
    if (["calc", "leads", "projects", "prices"].indexOf(qTab) >= 0) initTab = qTab;
  } catch (e) {}
  setMode(initMode);
  if (initTab !== "calc") setTab(initTab);
  resetHistoryStack("kitchen", state.curK);
  resetHistoryStack("wardrobe", state.curW);
  resetHistoryStack("cabinet", state.curC);
  resetHistoryStack("installation", state.curI);
  resetHistoryStack("workzone", state.curZ);
  requestAnimationFrame(ouiSyncAllPills);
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
  version: "51.1-modular",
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
  runFormulaSelfTest: runFormulaSelfTest
});

