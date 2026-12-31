/* =====================================================================
   MebelApp — js/ui-kitchen.js (v52 modular: Интерфейс и события калькулятора кухонь)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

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
    var i = state.projects.findIndex(function(p) { return p.id === c.id; });
    stampProjectSave(c, i >= 0 ? state.projects[i] : null);
    state.curK.id = c.id;
    state.curK.updatedAt = c.updatedAt;
    state.curK._rev = c._rev;
    if (state.deleted && state.deleted[c.id]) delete state.deleted[c.id];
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
      var schCard = document.getElementById("kSchemesCard");
      if (schCard) schCard.classList.toggle("k3d-focus-mode", mode === "3d");
      if (mode !== "3d" && document.body.classList.contains("k3d-studio-fs")) {
        document.body.classList.remove("k3d-studio-fs");
      }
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
    function applyK3DZoneColor(val) {
      var k = normalizeKitchen(state.curK);
      if (active3DColorZone === "counter") k3DBrushCounterColor = val;
      else if (active3DColorZone === "apron") k3DBrushApronColor = val;
      else if (val !== "auto") k3DBrushColor = val;
      if (active3DColorZone === "all") {
        if (KITCHEN_3D_COLORS[val] || isValidHexColor(val)) {
          k.colors3d = { lower: val, upper: val, fridgeUp: "auto", antresol: "auto", penal: "auto", falsh: "auto", falshFridge: "auto", falshPenal: "auto", plinth: "auto", plinthPenal: "auto", counter: k.colors3d.counter || "auto", apron: k.colors3d.apron || "auto", handleFinish: k.colors3d.handleFinish || "black" };
        }
      } else {
        k.colors3d[active3DColorZone] = val;
      }
      renderKitchen();
    }
    k3DSwatches.addEventListener("click", function(e) {
      var btn = e.target.closest("[data-c3d-val]");
      if (!btn) return;
      applyK3DZoneColor(btn.getAttribute("data-c3d-val"));
    });
    k3DSwatches.addEventListener("input", function(e) {
      if (e.target && e.target.id === "k3DCustomHex" && isValidHexColor(e.target.value)) {
        applyK3DZoneColor(e.target.value);
      }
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


  document.getElementById("kCopyBtn").addEventListener("click", function() {
    copyText(buildKitchenWaText(state.curK), "Текст для WA/TG скопирован");
  });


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
