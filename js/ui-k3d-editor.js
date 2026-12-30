/* =====================================================================
   MebelApp — js/ui-k3d-editor.js (v52 modular: Интерактивный 3D-редактор кухни)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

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
    if (typeof k3DCamState !== "undefined") {
      var dimsB = document.getElementById("k3DDimsBtn"); if (dimsB) dimsB.classList.toggle("active", !!k3DCamState.showDims);
      var xrB = document.getElementById("k3DXrayBtn"); if (xrB) xrB.classList.toggle("active", !!k3DCamState.xray);
      var ledB = document.getElementById("k3DLedBtn"); if (ledB) ledB.classList.toggle("active", !!k3DCamState.ledGlow);
      var nB = document.getElementById("k3DNightBtn"); if (nB) nB.classList.toggle("active", !!k3DCamState.nightMode);
      var yR = document.getElementById("k3DYawRange"); if (yR && document.activeElement !== yR) yR.value = String(Math.round(k3DCamState.yaw || 0));
      var pR = document.getElementById("k3DPitchRange"); if (pR && document.activeElement !== pR) pR.value = String(Math.round(k3DCamState.pitch || 30));
      var zR = document.getElementById("k3DZoomRange"); if (zR && document.activeElement !== zR) zR.value = String(Math.round((k3DCamState.zoom || 1) * 100));
    }
    syncK3DQuickWallPanel();
  }

  function syncK3DQuickWallPanel() {
    var wp = document.getElementById("k3DWallPanel");
    if (!wp || wp.style.display === "none") return;
    var k = normalizeKitchen(state.curK);
    var laySel = document.getElementById("k3DQuickLayout"); if (laySel && document.activeElement !== laySel) laySel.value = k.layout || "L";
    var wA = document.getElementById("k3DQuickWallA"); if (wA && document.activeElement !== wA) wA.value = k.wallA;
    var wB = document.getElementById("k3DQuickWallB"); if (wB && document.activeElement !== wB) wB.value = k.wallB;
    var wC = document.getElementById("k3DQuickWallC"); if (wC && document.activeElement !== wC) wC.value = k.wallC;
    var cl = document.getElementById("k3DQuickCeil"); if (cl && document.activeElement !== cl) cl.value = k.ceiling;
    var wbW = document.getElementById("k3DQuickWallBWrap"); if (wbW) wbW.style.display = (k.layout === "L" || k.layout === "U") ? "inline-flex" : "none";
    var wcW = document.getElementById("k3DQuickWallCWrap"); if (wcW) wcW.style.display = (k.layout === "U") ? "inline-flex" : "none";
    var isl = k.island || defaultIsland();
    var iOn = document.getElementById("k3DQuickIslOn"); if (iOn) iOn.checked = !!isl.enabled;
    var iL = document.getElementById("k3DQuickIslLen"); if (iL && document.activeElement !== iL) iL.value = isl.length || 1800;
    var iD = document.getElementById("k3DQuickIslDep"); if (iD && document.activeElement !== iD) iD.value = isl.topDepth || 900;
    var iG = document.getElementById("k3DQuickIslLeg"); if (iG && document.activeElement !== iG) iG.value = isl.legroom || 300;
    ["k3DQuickIslLenWrap", "k3DQuickIslDepWrap", "k3DQuickIslLegWrap"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.style.display = isl.enabled ? "inline-flex" : "none";
    });
    var insW = document.getElementById("k3DInsWall");
    if (insW) {
      var optB = insW.querySelector('option[value="B"]'); if (optB) optB.disabled = (k.layout === "straight");
      var optC = insW.querySelector('option[value="C"]'); if (optC) optC.disabled = (k.layout !== "U");
    }
  }

  function applyK3DDesignPreset(presetKey, silent) {
    var pr = KITCHEN_3D_DESIGN_PRESETS[presetKey];
    if (!pr) return false;
    var k = normalizeKitchen(state.curK);
    k.colors3d = normalizeColors3D(Object.assign(defaultColors3D(), {
      lower: pr.lower, upper: pr.upper, antresol: pr.antresol, penal: pr.penal,
      plinth: pr.plinth, counter: pr.counter, apron: pr.apron, handleFinish: pr.handleFinish
    }));
    if (!silent) { renderKitchen(); toast("Стиль 3D: " + pr.name); }
    return true;
  }

  function insert3DModuleCustom(wallKey, tier, modType, width, extraOpts, silent) {
    var k = normalizeKitchen(state.curK);
    var wk = (wallKey === "C" && k.layout === "U") ? "C" : ((wallKey === "B" && k.layout !== "straight") ? "B" : "A");
    var wVal = Math.max(150, Math.min(2400, Math.round(Number(width) || 600)));
    var ex = extraOpts || {};
    if (tier === "up") {
      var upArr = getUppersByWall(k, wk);
      var hiU = heightInfo(k);
      var uType = (modType === "GAP") ? "GAP" : (hiU.upTier || "B");
      var nu = { id: uid(), type: uType, width: wVal };
      if (ex.glass) nu.glass = ex.glass;
      if (ex.mw) nu.mw = true;
      upArr.push(nu);
      upArr.forEach(function(u) { if (u) delete u.t; });
      k3DSelection = { wall: wk, tier: "up", kind: "upper", id: nu.id, cornerNum: 0 };
    } else {
      var lowArr = getModsByWall(k, wk);
      var nm = createManualMod(modType || "base", wVal);
      if (ex.drawers) nm.drawers = Number(ex.drawers) || 0;
      if (ex.note) nm.note = ex.note;
      lowArr.push(nm);
      k.drawers = sumModuleDrawers(k);
      k3DSelection = { wall: wk, tier: "low", kind: "mod", id: nm.id, cornerNum: 0 };
    }
    k._manualEdited = true;
    k3DSelectionProjId = (k.id ? String(k.id) : "");
    if (!silent) { renderKitchen(); toast("Вставлен модуль " + wVal + " мм (стена " + wallLabelRu(wk) + ")"); }
    return true;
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
    if (KITCHEN_3D_COLORS[k3DBrushColor] || isValidHexColor(k3DBrushColor)) {
      k.colors3d[zoneKey] = k3DBrushColor;
      var zRu = { lower: "Низ", upper: "Верх", antresol: "Антресоль", penal: "Пеналы", fridgeUp: "Над ХЛ", falsh: "Фальш-панель", falshFridge: "Планка над ХЛ", falshPenal: "Планка пенала", plinth: "Цоколь", plinthPenal: "Цоколь пенала" }[zoneKey] || zoneKey;
      if (!silent) { renderKitchen(); toast("Кисть: " + zRu + " → " + getColor3DMeta(k3DBrushColor).name); }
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

  /* =====================================================================
     v56: PRO 3D-РЕДАКТОР — КАМЕРА 360°, РЕЖИМЫ, ПРЕСЕТЫ, ВСТАВКА, СТЕНЫ/ОСТРОВ
     ===================================================================== */
  (function initK3DProControls() {
    var camBar = document.getElementById("k3DCamBar");
    if (camBar) {
      camBar.addEventListener("click", function(e) {
        var cBtn = e.target.closest("[data-k3d-cam]");
        if (!cBtn) return;
        var mode = cBtn.getAttribute("data-k3d-cam");
        var k = normalizeKitchen(state.curK);
        if (mode === "iso") { k.cam3dFlip = false; k3DCamState.yaw = 0; k3DCamState.pitch = 30; }
        else if (mode === "front") { k3DCamState.yaw = -34; k3DCamState.pitch = 12; }
        else if (mode === "left") { k.cam3dFlip = false; k3DCamState.yaw = -16; k3DCamState.pitch = 26; }
        else if (mode === "right") { k.cam3dFlip = true; k3DCamState.yaw = 16; k3DCamState.pitch = 26; }
        else if (mode === "top") { k3DCamState.yaw = 0; k3DCamState.pitch = 54; }
        camBar.querySelectorAll("[data-k3d-cam]").forEach(function(b) { b.classList.toggle("active", b === cBtn); });
        renderKitchen();
      });
    }

    var yawR = document.getElementById("k3DYawRange");
    if (yawR) yawR.addEventListener("input", function() { k3DCamState.yaw = Number(this.value) || 0; renderKitchen(); });
    var pitchR = document.getElementById("k3DPitchRange");
    if (pitchR) pitchR.addEventListener("input", function() { k3DCamState.pitch = Number(this.value) || 30; renderKitchen(); });
    var zoomR = document.getElementById("k3DZoomRange");
    if (zoomR) zoomR.addEventListener("input", function() { k3DCamState.zoom = (Number(this.value) || 100) / 100; renderKitchen(); });
    var camReset = document.getElementById("k3DCamResetBtn");
    if (camReset) camReset.addEventListener("click", function() {
      var k = normalizeKitchen(state.curK);
      k.cam3dFlip = false; k3DCamState.yaw = 0; k3DCamState.pitch = 30; k3DCamState.zoom = 1.0;
      renderKitchen(); toast("Камера 3D сброшена");
    });

    var dimsBtn = document.getElementById("k3DDimsBtn");
    if (dimsBtn) dimsBtn.addEventListener("click", function() { k3DCamState.showDims = !k3DCamState.showDims; renderKitchen(); });
    var xrayBtn = document.getElementById("k3DXrayBtn");
    if (xrayBtn) xrayBtn.addEventListener("click", function() { k3DCamState.xray = !k3DCamState.xray; renderKitchen(); });
    var ledBtn = document.getElementById("k3DLedBtn");
    if (ledBtn) ledBtn.addEventListener("click", function() { k3DCamState.ledGlow = !k3DCamState.ledGlow; renderKitchen(); });
    var nightBtn = document.getElementById("k3DNightBtn");
    if (nightBtn) nightBtn.addEventListener("click", function() {
      k3DCamState.nightMode = !k3DCamState.nightMode;
      if (k3DCamState.nightMode) k3DCamState.ledGlow = true;
      renderKitchen();
    });

    // Вращение камеры перетаскиванием пустого фона на 3D
    var orbitDrag = null;
    var box3dEl = document.getElementById("kSvg3DBox");
    if (box3dEl) {
      box3dEl.addEventListener("pointerdown", function(e) {
        if (e.button !== 0 || k3DBrushMode) return;
        if (e.target && e.target.closest && e.target.closest("[data-k3d-pick],[data-k3d-resize],[data-k3d-svg-del],[data-k3d-add-wall]")) return;
        orbitDrag = { x0: e.clientX, y0: e.clientY, yaw0: k3DCamState.yaw, pitch0: k3DCamState.pitch, moved: false };
      });
      window.addEventListener("pointermove", function(e) {
        if (!orbitDrag) return;
        var dx = e.clientX - orbitDrag.x0;
        var dy = e.clientY - orbitDrag.y0;
        if (!orbitDrag.moved && Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        orbitDrag.moved = true;
        k3DCamState.yaw = Math.max(-38, Math.min(38, Math.round(orbitDrag.yaw0 + dx * 0.28)));
        k3DCamState.pitch = Math.max(10, Math.min(56, Math.round(orbitDrag.pitch0 + dy * 0.22)));
        renderKitchen();
      });
      window.addEventListener("pointerup", function() {
        if (orbitDrag && orbitDrag.moved) k3DSuppressNextClick = true;
        orbitDrag = null;
      });
    }

    // Дизайн-пресеты в 1 клик + цвет Gola / ручек
    var presetsBox = document.getElementById("k3DDesignPresets");
    if (presetsBox) {
      presetsBox.addEventListener("click", function(e) {
        var b = e.target.closest("[data-k3d-style]");
        if (!b) return;
        applyK3DDesignPreset(b.getAttribute("data-k3d-style"));
      });
    }
    var hfBox = document.getElementById("k3DHandleSwatches");
    if (hfBox) {
      hfBox.addEventListener("click", function(e) {
        var b = e.target.closest("[data-k3d-handle]");
        if (!b) return;
        var k = normalizeKitchen(state.curK);
        k.colors3d.handleFinish = b.getAttribute("data-k3d-handle") || "black";
        renderKitchen();
        toast("Фурнитура 3D: " + (KITCHEN_3D_HANDLE_FINISHES[k.colors3d.handleFinish] || KITCHEN_3D_HANDLE_FINISHES.black).name);
      });
    }

    // Панель «+ Модуль»
    var insPanel = document.getElementById("k3DInsertPanel");
    var insTgl = document.getElementById("k3DInsertToggleBtn");
    var insCls = document.getElementById("k3DInsertCloseBtn");
    if (insTgl && insPanel) {
      insTgl.addEventListener("click", function() {
        var show = insPanel.style.display === "none";
        insPanel.style.display = show ? "block" : "none";
        insTgl.classList.toggle("active", show);
        if (show) {
          var wp = document.getElementById("k3DWallPanel"); if (wp) wp.style.display = "none";
          var wt = document.getElementById("k3DWallToggleBtn"); if (wt) wt.classList.remove("active");
          syncK3DQuickWallPanel();
        }
      });
    }
    if (insCls && insPanel) insCls.addEventListener("click", function() {
      insPanel.style.display = "none";
      if (insTgl) insTgl.classList.remove("active");
    });
    var insGrid = document.getElementById("k3DInsertGrid");
    if (insGrid) {
      insGrid.addEventListener("click", function(e) {
        var b = e.target.closest("[data-k3d-ins-type]");
        if (!b) return;
        var wk = (document.getElementById("k3DInsWall") || {}).value || "A";
        insert3DModuleCustom(wk, b.getAttribute("data-k3d-ins-tier") || "low", b.getAttribute("data-k3d-ins-type"), Number(b.getAttribute("data-k3d-ins-w")) || 600, {
          drawers: Number(b.getAttribute("data-k3d-ins-dr")) || 0,
          note: b.getAttribute("data-k3d-ins-note") || "",
          glass: b.getAttribute("data-k3d-ins-glass") || "",
          mw: b.getAttribute("data-k3d-ins-mw") === "1"
        });
      });
    }

    // Панель «📐 Стены / Остров»
    var wallPanel = document.getElementById("k3DWallPanel");
    var wallTgl = document.getElementById("k3DWallToggleBtn");
    var wallCls = document.getElementById("k3DWallCloseBtn");
    if (wallTgl && wallPanel) {
      wallTgl.addEventListener("click", function() {
        var show = wallPanel.style.display === "none";
        wallPanel.style.display = show ? "block" : "none";
        wallTgl.classList.toggle("active", show);
        if (show) {
          if (insPanel) insPanel.style.display = "none";
          if (insTgl) insTgl.classList.remove("active");
          syncK3DQuickWallPanel();
        }
      });
    }
    if (wallCls && wallPanel) wallCls.addEventListener("click", function() {
      wallPanel.style.display = "none";
      if (wallTgl) wallTgl.classList.remove("active");
    });

    function applyQuickWallChange(rebuildLayout) {
      var k = normalizeKitchen(state.curK);
      var layVal = (document.getElementById("k3DQuickLayout") || {}).value;
      if (layVal && layVal !== k.layout) { k.layout = layVal; rebuildLayout = true; }
      var wA = Number((document.getElementById("k3DQuickWallA") || {}).value);
      var wB = Number((document.getElementById("k3DQuickWallB") || {}).value);
      var wC = Number((document.getElementById("k3DQuickWallC") || {}).value);
      var cl = Number((document.getElementById("k3DQuickCeil") || {}).value);
      if (wA >= 600) k.wallA = Math.min(10000, Math.round(wA));
      if (wB >= 600) k.wallB = Math.min(10000, Math.round(wB));
      if (wC >= 600) k.wallC = Math.min(10000, Math.round(wC));
      if (cl >= 2100) k.ceiling = Math.min(3500, Math.round(cl));
      if (!k.island) k.island = defaultIsland();
      var iOn = document.getElementById("k3DQuickIslOn");
      if (iOn) k.island.enabled = !!iOn.checked;
      var iL = Number((document.getElementById("k3DQuickIslLen") || {}).value);
      var iD = Number((document.getElementById("k3DQuickIslDep") || {}).value);
      var iG = Number((document.getElementById("k3DQuickIslLeg") || {}).value);
      if (iL >= 800) k.island.length = Math.min(4200, Math.round(iL));
      if (iD >= 600) k.island.topDepth = Math.min(1200, Math.round(iD));
      if (iG >= 0) k.island.legroom = Math.min(450, Math.round(iG));
      if (rebuildLayout) autoBuildKitchen(k);
      renderKitchen();
    }

    ["k3DQuickLayout", "k3DQuickIslOn"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", function() { applyQuickWallChange(id === "k3DQuickLayout"); });
    });
    ["k3DQuickWallA", "k3DQuickWallB", "k3DQuickWallC", "k3DQuickCeil", "k3DQuickIslLen", "k3DQuickIslDep", "k3DQuickIslLeg"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", function() { applyQuickWallChange(false); });
    });
  })();
