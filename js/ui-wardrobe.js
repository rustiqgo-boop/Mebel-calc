/* =====================================================================
   MebelApp — js/ui-wardrobe.js (v52 modular: Интерфейс и события калькулятора шкафов)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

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
      var box3d = document.getElementById("wSvg3D");
      var openBtn = document.getElementById("w3DOpenBtn");
      var rotBtn = document.getElementById("w3DRotateBtn");
      var is3d = (mode === "3d");
      if (duo) {
        duo.classList.toggle("svg-pane-hidden", is3d);
        duo.classList.toggle("single-view", mode !== "both");
      }
      if (box3d) box3d.classList.toggle("svg-pane-hidden", !is3d);
      if (openBtn) openBtn.style.display = is3d ? "inline-flex" : "none";
      if (rotBtn) rotBtn.style.display = is3d ? "inline-flex" : "none";
      if (!is3d) {
        document.getElementById("wSvgFacade").classList.toggle("svg-pane-hidden", mode === "inner");
        document.getElementById("wSvgInner").classList.toggle("svg-pane-hidden", mode === "facade");
      }
    });
  }
  var w3DOpenBtn = document.getElementById("w3DOpenBtn");
  if (w3DOpenBtn) {
    w3DOpenBtn.addEventListener("click", function() {
      if (typeof iso3DViewState === "undefined") return;
      iso3DViewState.wardrobe.openDoors = !iso3DViewState.wardrobe.openDoors;
      this.textContent = iso3DViewState.wardrobe.openDoors ? "🚪 Закрыть" : "🚪 Открыть";
      this.classList.toggle("btn-primary", iso3DViewState.wardrobe.openDoors);
      renderWardrobe3DSvg(state.curW, calcWardrobe(state.curW), "wSvg3D");
    });
  }
  var w3DRotateBtn = document.getElementById("w3DRotateBtn");
  if (w3DRotateBtn) {
    w3DRotateBtn.addEventListener("click", function() {
      if (typeof iso3DViewState === "undefined") return;
      iso3DViewState.wardrobe.flip = !iso3DViewState.wardrobe.flip;
      renderWardrobe3DSvg(state.curW, calcWardrobe(state.curW), "wSvg3D");
    });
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
    var i = state.projects.findIndex(function(p) { return p.id === c.id; });
    stampProjectSave(c, i >= 0 ? state.projects[i] : null);
    state.curW.id = c.id;
    state.curW.updatedAt = c.updatedAt;
    state.curW._rev = c._rev;
    if (state.deleted && state.deleted[c.id]) delete state.deleted[c.id];
    if (i >= 0) state.projects[i] = c; else state.projects.unshift(c);
    persist({ dirty: true, autoSync: true, debounceMs: 300 });
    syncEstimateToLinkedLead(c, calcWardrobe(c).rounded);
    updateDirtyIndicators(); saveDraftDebounced();
    toast("Шкаф сохранён");
  });
  document.getElementById("wNewBtn").addEventListener("click", function() {
    state.curW = clone(presets()[3]); state.curW.id = uid(); state.curW.name = "Новый шкаф"; resetHistoryStack("wardrobe", state.curW); renderWardrobe(true);
  });
  document.getElementById("wPrintBtn").addEventListener("click", function() {
    if (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) MebelBrandedKP.open("wardrobe");
    else printWithClass("print-client");
  });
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
