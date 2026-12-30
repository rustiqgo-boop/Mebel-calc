/* =====================================================================
   MebelApp — js/kitchen-engine.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  function canHaveDrawers(modType) {
    return modType === "base" || modType === "cooktop";
  }

  function isLayoutLOrU(k) { return !!(k && (k.layout === "L" || k.layout === "U")); }
  function isLayoutU(k) { return !!(k && k.layout === "U"); }
  function getAllKitchenMods(k) {
    if (!k) return [];
    var arr = (k.modsA || []).slice();
    if (k.layout === "L" || k.layout === "U") arr = arr.concat(k.modsB || []);
    if (k.layout === "U") arr = arr.concat(k.modsC || []);
    return arr;
  }
  function getModsByWall(k, wKey) {
    if (wKey === "B") return k.modsB || (k.modsB = []);
    if (wKey === "C") return k.modsC || (k.modsC = []);
    return k.modsA || (k.modsA = []);
  }
  function getUppersByWall(k, wKey) {
    if (wKey === "B") return k.uppersB || (k.uppersB = []);
    if (wKey === "C") return k.uppersC || (k.uppersC = []);
    return k.uppersA || (k.uppersA = []);
  }
  function wallLabelRu(wKey) {
    return wKey === "B" ? "Б" : (wKey === "C" ? "В" : "А");
  }

  function hasDishwasher(k) {
    return getAllKitchenMods(k).some(function(m) { return m.type === "dw"; });
  }
  function hasWasher(k) {
    return getAllKitchenMods(k).some(function(m) { return m.type === "washer"; });
  }
  var UPPER_MW_SIZES = [450, 600];
  function isStandardUpperMwSize(w) {
    return UPPER_MW_SIZES.indexOf(Math.round(Number(w) || 0)) >= 0;
  }
  function getUpperMwHeightMm(upH) {
    var h = Math.max(300, Number(upH) || 720);
    if (h < 420) return Math.round(h * 0.75);
    return Math.min(380, Math.max(280, Math.round(h * 0.54)));
  }

  var K_FALSH_PRESETS = [50, 60, 80, 100, 120, 150];
  var SIDE_PANEL_T = 16;   // Толщина боковины холодильника (мм)
  var W_GOLA_VERT = 36;    // Ширина вертикального профиля Gola на встр. ХЛ (мм)

  function getModDrawerCount(m, ap) {
    if (!m) return 0;
    if (canHaveDrawers(m.type)) return Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0)));
    if (m.type === "oven") {
      var od = m.ovenDrawer || (ap && ap.ovenDrawer) || "bottom";
      return (od === "bottom" || od === "top") ? 1 : 0;
    }
    if (m.type === "penal") {
      var pl = m.penalLower || (ap && ap.penalLower) || "1drawer";
      return pl === "2drawers" ? 2 : (pl === "1drawer" ? 1 : 0);
    }
    return 0;
  }

  function sumModuleDrawers(k) {
    var all = getAllKitchenMods(k);
    var ap = k.appliances || {};
    return all.reduce(function(s, m) { return s + getModDrawerCount(m, ap); }, 0);
  }

  // Индекс i означает паз Gola НАД ящиком i+1 (0 = L-профиль под столешницей над 1-м ящиком):
  // 0/1 ящ. -> [0]; 2 ящ. -> [0, 1]; 3 ящ. -> [0, 2] (над 1-м и между 2-м и 3-м); 4 ящ. -> [0, 1, 2, 3]
  function golaGapsForDrawers(count) {
    var n = Math.max(0, Math.min(4, Math.floor(Number(count) || 0)));
    if (n <= 1) return [0];
    if (n === 2) return [0, 1];
    if (n === 3) return [0, 2];
    return [0, 1, 2, 3];
  }

  function drawerRatios(count) {
    if (count === 1) return [1];
    if (count === 2) return [0.5, 0.5];
    if (count === 3) return [0.25, 0.25, 0.50]; // верх. + сред. = ½ фасада, нижний = ½ фасада
    if (count === 4) return [0.22, 0.22, 0.26, 0.30];
    return [1];
  }

  // Общая геометрия полос фасада (сверху от zTop = hLow - 38 вниз к zBot = 102) для 2D и 3D
  function buildFrontBands(zBot, zTop, drawerCount, useGola, isDoorOnly) {
    var totalH = Math.max(10, zTop - zBot);
    var bands = [];
    var n = isDoorOnly ? 0 : Math.max(0, Math.min(4, Math.floor(Number(drawerCount) || 0)));
    if (n === 0) {
      if (useGola) {
        var gH = Math.min(H_GOLA_GAP, totalH * 0.2);
        bands.push({ kind: "gola_L", z0: zTop - gH, z1: zTop });
        bands.push({ kind: "door", z0: zBot, z1: zTop - gH });
      } else {
        bands.push({ kind: "door", z0: zBot, z1: zTop });
      }
      return bands;
    }

    var ratios = drawerRatios(n);
    var golaIdx = useGola ? golaGapsForDrawers(n) : [];
    var gSlot = useGola ? Math.min(H_GOLA_GAP, (totalH * 0.36) / Math.max(1, golaIdx.length)) : 0;
    var netH = Math.max(10, totalH - gSlot * golaIdx.length);
    var curTop = zTop;

    for (var i = 0; i < n; i++) {
      if (golaIdx.indexOf(i) >= 0) {
        bands.push({
          kind: i === 0 ? "gola_L" : "gola_C",
          z0: curTop - gSlot,
          z1: curTop,
          afterDrawer: i
        });
        curTop -= gSlot;
      }
      var dH = (i === n - 1) ? (curTop - zBot) : (netH * ratios[i]);
      var z0 = (i === n - 1) ? zBot : (curTop - dH);
      bands.push({ kind: "drawer", z0: z0, z1: curTop, num: i + 1 });
      curTop = z0;
    }
    return bands;
  }

  // Строит полосы фасада для бутылочницы: только верхний L-профиль (при useGola) и цельный фасад, без C-профиля посередине
  function buildBottleBands(lowItems, idx, zBot, zTop, useGola) {
    return buildFrontBands(zBot, zTop, 0, !!useGola, true);
  }

  // Полосы фасада для нижней базы с духовкой (ящик под духовкой / ящик над духовкой / без ящика)
  function buildOvenBaseBands(zBot, zTop, ovenDrawerPos, useGola) {
    var pos = ovenDrawerPos || "bottom";
    var bands = [];
    var curTop = zTop;
    if (useGola) {
      var gH = Math.min(H_GOLA_GAP, (zTop - zBot) * 0.14);
      bands.push({ kind: "gola_L", z0: curTop - gH, z1: curTop });
      curTop -= gH;
    }
    var avail = Math.max(120, curTop - zBot);
    if (pos === "bottom") {
      var drH = Math.max(115, Math.min(180, avail - 540));
      if (avail - drH < 320) drH = Math.round(avail * 0.22);
      bands.push({ kind: "oven", z0: zBot + drH, z1: curTop });
      bands.push({ kind: "drawer", z0: zBot, z1: zBot + drH, num: "ящ." });
    } else if (pos === "top") {
      var drHt = Math.max(115, Math.min(180, avail - 540));
      if (avail - drHt < 320) drHt = Math.round(avail * 0.22);
      bands.push({ kind: "drawer", z0: curTop - drHt, z1: curTop, num: "ящ." });
      bands.push({ kind: "oven", z0: zBot, z1: curTop - drHt });
    } else {
      bands.push({ kind: "oven", z0: zBot, z1: curTop });
    }
    return bands;
  }

  // Полосы фасада и горизонтальных профилей Gola для пенала П+ДХ+СВ (600)
  // penalLower: "door" (полный фасад) | "1drawer" (1 ящик = ½ фасада, ДХ ниже) | "2drawers" (2 ящика = полный фасад)
  function buildPenalBands(pH, hi, penalLower, hasMw) {
    var lowerMode = penalLower || "1drawer";
    var bands = [];
    var zLowTop = hi.hLow;
    var zCounterBot = hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER);
    var lowerTop = hi.useGola ? zCounterBot : zLowTop;
    var zOvenBot = zLowTop;

    if (lowerMode === "2drawers") {
      var dr2 = buildFrontBands(H_PLINTH, lowerTop, 2, hi.useGola, false);
      dr2.forEach(function(b) { bands.push(b); });
      if (hi.useGola) bands.push({ kind: "filler", z0: zCounterBot, z1: zLowTop });
      zOvenBot = zLowTop;
    } else if (lowerMode === "1drawer") {
      if (hi.useGola) {
        var availG = Math.max(120, lowerTop - H_PLINTH);
        var gSlot = Math.min(H_GOLA_GAP, (availG * 0.36) / 2);
        var drH1g = Math.max(120, Math.round((availG - 2 * gSlot) * 0.5)); // выравнивается вровень с нижним ящиком 2я/3я баз
        bands.push({ kind: "drawer", z0: H_PLINTH, z1: H_PLINTH + drH1g, num: 1 });
        bands.push({ kind: "gola_L", z0: H_PLINTH + drH1g, z1: H_PLINTH + drH1g + gSlot, role: "under_oven" });
        zOvenBot = H_PLINTH + drH1g + gSlot;
      } else {
        var drH1 = Math.max(140, Math.round((zCounterBot - H_PLINTH) * 0.5)); // ровно полфасада (360 мм при 860)
        bands.push({ kind: "drawer", z0: H_PLINTH, z1: H_PLINTH + drH1, num: 1 });
        zOvenBot = H_PLINTH + drH1;
      }
    } else {
      if (hi.useGola) {
        var gLowZ0 = zCounterBot - H_GOLA_GAP;
        bands.push({ kind: "door", z0: H_PLINTH, z1: gLowZ0 });
        bands.push({ kind: "gola_L", z0: gLowZ0, z1: zCounterBot, role: "under_oven" });
        bands.push({ kind: "filler", z0: zCounterBot, z1: zLowTop });
      } else {
        bands.push({ kind: "door", z0: H_PLINTH, z1: zLowTop });
      }
      zOvenBot = zLowTop;
    }

    var ovenH = Math.min(600, Math.max(360, pH - zOvenBot - 200));
    var zOvenTop = Math.min(pH, zOvenBot + ovenH);
    if (zOvenTop > zOvenBot + 120) {
      bands.push({ kind: "oven", z0: zOvenBot, z1: zOvenTop });
    } else {
      zOvenTop = zOvenBot;
    }

    var showMw = (hasMw !== false);
    var mwAvail = pH - zOvenTop;
    var mwH = showMw ? (mwAvail >= 300 ? Math.min(380, mwAvail - 100) : (mwAvail >= 220 ? 220 : 0)) : 0;
    var zMwTop = zOvenTop + mwH;
    if (mwH > 0) {
      bands.push({ kind: "mw", z0: zOvenTop, z1: zMwTop });
    }

    // Над СВЧ профиль Gola не ставится — верхняя дверца начинается сразу над СВЧ
    var topRem = pH - zMwTop;
    if (topRem >= 40) {
      bands.push({ kind: "upper_door", z0: zMwTop, z1: pH });
    }
    return bands;
  }

  // Полосы фасада встроенного холодильника XL (600): морозилка, холодильная камера, верхняя антресоль
  function buildXlBands(pH, hi) {
    var bands = [];
    var zFreezerTop = Math.min(pH - 400, hi.hLow);
    if (zFreezerTop < H_PLINTH + 250) zFreezerTop = H_PLINTH + Math.round((pH - H_PLINTH) * 0.35);
    bands.push({ kind: "xl_freezer", z0: H_PLINTH, z1: zFreezerTop });
    var zFridgeTop = (pH >= 2100) ? Math.min(pH - 180, 1950) : pH;
    if (zFridgeTop < zFreezerTop + 400) zFridgeTop = pH;
    bands.push({ kind: "xl_fridge", z0: zFreezerTop, z1: zFridgeTop });
    if (pH - zFridgeTop >= 140) {
      bands.push({ kind: "xl_upper", z0: zFridgeTop, z1: pH });
    }
    return bands;
  }

  function countFridgeSides(sidesSpec) {
    if (sidesSpec === "both") return 2;
    if (sidesSpec === "left" || sidesSpec === "right") return 1;
    return 0;
  }

  function fridgeSidesLabel(sidesSpec) {
    if (sidesSpec === "both") return "слева и справа";
    if (sidesSpec === "left") return "слева";
    if (sidesSpec === "right") return "справа";
    return "";
  }

  // Автоподсчёт видных (открытых) торцов модулей кухни (без учёта отдельностоящего ХЛ — у него свои боковины)
  function autoDetectVisibleSides(k) {
    var lay = computeLayout(k);
    var walls = lay.walls || (lay.isL ? [lay.wallA, lay.wallB] : [lay.wallA]);
    var low = 0, up = 0, tall = 0;
    walls.forEach(function(wObj) {
      var lItems = wObj.lowItems || [];
      if (lItems.length) {
        var checkEnds = [];
        if (lay.isU && wObj.key === "A") checkEnds = []; // оба конца стены А в углах
        else if (lay.isL) checkEnds = [lItems[lItems.length - 1]];
        else checkEnds = (lItems.length === 1 ? [lItems[0], lItems[0]] : [lItems[0], lItems[lItems.length - 1]]);
        checkEnds.forEach(function(it) {
          if (it.kind === "mod" && it.mod) {
            if (it.mod.type === "fridge" || it.mod.type === "dobor") return;
            var meta = MODULE_TYPES[it.mod.type];
            if (meta && meta.isPenal) tall++;
            else low++;
          }
        });
      }
      var uItems = wObj.upItems || [];
      if (uItems.length) {
        // Проверяем открытые торцы верхнего ряда (если торец не примыкает вплотную к пеналу/ХЛ или углу)
        var tallRanges = lItems.filter(function(it) {
          return it.kind === "mod" && MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall;
        }).map(function(it) { return [it.t, it.t + it.w]; });
        function touchesTall(pos) {
          return tallRanges.some(function(r) { return Math.abs(r[0] - pos) <= 5 || Math.abs(r[1] - pos) <= 5; });
        }
        uItems.forEach(function(uIt, uIdx) {
          var sPos = uIt.t, ePos = uIt.t + uIt.w;
          var touchesPrev = (uIdx > 0 && Math.abs(uItems[uIdx - 1].t + uItems[uIdx - 1].w - sPos) <= 5);
          var touchesNext = (uIdx < uItems.length - 1 && Math.abs(uItems[uIdx + 1].t - ePos) <= 5);
          var startAtCornerWall = (lay.isL && sPos <= 5) || (wObj.key === "C" ? (lay.bothUpAC && !wObj.isUpperOwner && sPos <= D_UP + 5) : (lay.bothUp && !wObj.isUpperOwner && sPos <= D_UP + 5));
          var endAtCornerWall = (wObj.key === "A" && lay.isU && ePos >= wObj.len - 5) || (wObj.key === "A" && lay.bothUpAC && !wObj.isUpperOwnerC && ePos >= wObj.len - D_UP - 5);
          if (!touchesPrev && !startAtCornerWall && !touchesTall(sPos)) up++;
          if (!touchesNext && !endAtCornerWall && !touchesTall(ePos)) up++;
        });
      }
    });
    return { low: low, up: up, tall: tall };
  }

  function assignDefaultDrawers(k, forceReset) {
    var all = getAllKitchenMods(k);
    if (forceReset) {
      all.forEach(function(m) { if (canHaveDrawers(m.type)) m.drawers = 0; });
    }
    var existingBase = all.reduce(function(s, m) {
      return s + (canHaveDrawers(m.type) ? Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0))) : 0);
    }, 0);
    if (existingBase === 0) {
      var eligible = all.filter(function(m) { return canHaveDrawers(m.type); });
      var target = eligible.find(function(m) { return m.type === "cooktop"; });
      if (!target) {
        var bases = eligible.filter(function(m) { return m.type === "base" && m.note !== "мойка"; });
        bases.sort(function(a, b) { return (Number(b.width) || 0) - (Number(a.width) || 0); });
        target = bases[0];
      }
      if (!target && eligible.length) target = eligible[0];
      if (target) target.drawers = 3;
    }
    var modSum = sumModuleDrawers(k);
    k.drawers = modSum;
  }

  // Считает отдельные НЕПРЕРЫВНЫЕ куски столешницы (и стеновой панели) по стенам.
  // На Г-образной кухне стена-владелец угла забирает полную длину углового модуля (например 1000+400 = 1400 мм),
  // а смежная стена начинается после стыка 600 мм (например 2400-600 = 1800 мм).
  function collectCountertopPieces(lay) {
    var pieces = [];
    var walls = lay.walls || (lay.isL ? [lay.wallA, lay.wallB] : [lay.wallA]);
    walls.forEach(function(wObj) {
      var wLbl = wallLabelRu(wObj.key);
      var sorted = (wObj.lowItems || []).slice().sort(function(a, b) { return a.t - b.t; });
      var runStart = null, runEnd = null;
      function flush() {
        if (runStart !== null && runEnd !== null && runEnd > runStart) {
          pieces.push({ wall: wObj.key, wallLbl: wLbl, t0: runStart, t1: runEnd, len: runEnd - runStart });
        }
        runStart = null; runEnd = null;
      }
      sorted.forEach(function(it) {
        var hasTop = (it.kind === "corner" && it.isOwner) ||
          (it.kind === "mod" && ["base", "cooktop", "oven", "dw", "washer", "bottle"].indexOf(it.mod.type) >= 0);
        if (!hasTop) { flush(); return; }
        var s = it.t, e = it.t + (Number(it.w) || 0);
        if (runStart === null) {
          runStart = s; runEnd = e;
        } else if (Math.abs(s - runEnd) <= 2) {
          runEnd = e;
        } else {
          flush();
          runStart = s; runEnd = e;
        }
      });
      flush();
    });
    return pieces;
  }

  function pluralRu(n, one, few, many) {
    var m100 = Math.abs(n) % 100, m10 = m100 % 10;
    if (m100 >= 11 && m100 <= 19) return many;
    if (m10 === 1) return one;
    if (m10 >= 2 && m10 <= 4) return few;
    return many;
  }

  // Точный 1D-раскрой кусков по заготовкам 1.5 м / 3.0 м / 4.2 м (битовая DP)
  // allowCombine4200 = false (обычная столешница 38 мм и стеновая панель): лист 4.2 м НЕ используется для
  // объединения двух сторон угловой кухни (даже если сумма <= 4200) — берутся 1.5 или 2 листа, а 4.2 м
  // ставится только на один непрерывный кусок > 3000 мм.
  // allowCombine4200 = true (компакт-плита 12 мм): стороны можно складывать на один лист 4.2 м.
  function optimizeLinearCut(pieces, p1500, p3000, p4200, allowCombine4200) {
    var canPack4200 = !!allowCombine4200;
    var expanded = [];
    (pieces || []).forEach(function(pc) {
      var rem = Math.round(pc.len || 0);
      while (rem > 4200) {
        expanded.push(3000);
        rem -= 3000;
      }
      if (rem > 0) expanded.push(rem);
    });
    var n = expanded.length;
    if (n === 0) return { cost: 0, c15: 0, c30: 0, c42: 0, totalMm: 0, desc: "0" };

    var totalMm = expanded.reduce(function(s, v) { return s + v; }, 0);
    var c15 = 0, c30 = 0, c42 = 0, cost = 0;

    if (n <= 12) {
      var N = 1 << n;
      var ssum = new Array(N);
      var scnt = new Array(N);
      ssum[0] = 0;
      scnt[0] = 0;
      for (var mask = 1; mask < N; mask++) {
        var lsb = mask & -mask;
        var bitIdx = 0;
        var tmp = lsb;
        while (tmp > 1) { tmp >>= 1; bitIdx++; }
        ssum[mask] = ssum[mask ^ lsb] + expanded[bitIdx];
        scnt[mask] = scnt[mask ^ lsb] + 1;
      }
      var dp = new Array(N);
      dp[0] = { cost: 0, c42: 0, cnt: 0, c15: 0, c30: 0 };
      function isBetter(a, b) {
        if (!b) return true;
        if (a.cost !== b.cost) return a.cost < b.cost;
        if (a.c42 !== b.c42) return a.c42 < b.c42;
        return a.cnt < b.cnt;
      }
      for (var m = 1; m < N; m++) {
        var firstBit = m & -m;
        var best = null;
        for (var sub = m; sub > 0; sub = (sub - 1) & m) {
          if (!(sub & firstBit)) continue;
          var s = ssum[sub];
          if (s > 4200) continue;
          var prev = dp[m ^ sub];
          if (!prev) continue;
          if (s <= 1500) {
            var cand15 = { cost: prev.cost + p1500, c42: prev.c42, cnt: prev.cnt + 1, c15: prev.c15 + 1, c30: prev.c30 };
            if (isBetter(cand15, best)) best = cand15;
          }
          if (s <= 3000) {
            var cand30 = { cost: prev.cost + p3000, c42: prev.c42, cnt: prev.cnt + 1, c15: prev.c15, c30: prev.c30 + 1 };
            if (isBetter(cand30, best)) best = cand30;
          }
          // Для 38 мм: лист 4.2 м допустим ТОЛЬКО для одного непрерывного куска > 3000 мм (scnt === 1).
          // Для компакт-плиты (canPack4200 = true): можно складывать обе стороны в один лист 4.2 м.
          if (canPack4200 || (scnt[sub] === 1 && s > 3000)) {
            var cand42 = { cost: prev.cost + p4200, c42: prev.c42 + 1, cnt: prev.cnt + 1, c15: prev.c15, c30: prev.c30 };
            if (isBetter(cand42, best)) best = cand42;
          }
        }
        dp[m] = best;
      }
      var res = dp[N - 1];
      cost = res.cost; c15 = res.c15; c30 = res.c30; c42 = res.c42;
    } else {
      var bins = [];
      expanded.slice().sort(function(a, b) { return b - a; }).forEach(function(len) {
        var placed = false;
        for (var bi = 0; bi < bins.length; bi++) {
          if (bins[bi].rem >= len) { bins[bi].rem -= len; placed = true; break; }
        }
        if (!placed) {
          if (len <= 1500) bins.push({ sz: 1500, rem: 1500 - len });
          else if (len <= 3000) bins.push({ sz: 3000, rem: 3000 - len });
          else bins.push({ sz: 4200, rem: canPack4200 ? (4200 - len) : 0 });
        }
      });
      bins.forEach(function(b) { if (b.sz === 1500) c15++; else if (b.sz === 3000) c30++; else c42++; });
      cost = c15 * p1500 + c30 * p3000 + c42 * p4200;
    }

    var desc = "";
    if (c42 === 0 && c30 === 1 && c15 === 1) {
      desc = "1.5 листа (3.0 + 1.5 м)";
    } else {
      var descParts = [];
      if (c42 > 0) descParts.push(c42 + " " + pluralRu(c42, "лист", "листа", "листов") + " (4.2 м)");
      if (c30 > 0) descParts.push(c30 + " " + pluralRu(c30, "лист", "листа", "листов") + " (3.0 м)");
      if (c15 > 0) {
        if (c15 === 1) descParts.push("0.5 листа (1.5 м)");
        else descParts.push((c15 * 0.5) + " л. (" + c15 + "×1.5 м)");
      }
      desc = descParts.join(" + ");
    }
    return { cost: cost, c15: c15, c30: c30, c42: c42, totalMm: totalMm, desc: desc };
  }

  // Подбор столешницы 38 мм с учётом доступных глубин (600 / 800 / 900 / 1200 мм) и длин (3000 / 4100 / 4200 мм)
  function calcCountertop38ForDepth(pieces, cInfo, ex, reqDepthMm) {
    var pfx = (cInfo && cInfo.pfx) || "top";
    var longLen = (cInfo && cInfo.longLen) || 4200;
    var depthNeed = Number(reqDepthMm) || 600;
    var fmts = (cInfo && cInfo.formats38) || { 600: [1500, 3000, longLen] };

    function priceFor(lenMm, depthMm) {
      if (depthMm === 600) {
        if (lenMm === 4100) return Number(ex[pfx + "4100"]) || Number(ex[pfx + "4200"]) || 0;
        return Number(ex[pfx + lenMm]) || 0;
      }
      return Number(ex[pfx + lenMm + "x" + depthMm]) || 0;
    }

    // Если требуется широкая столешница (> 650 мм), ищем минимальную подходящую глубину с заполненной ценой
    if (depthNeed > 650) {
      var wideDepths = Object.keys(fmts).map(Number).filter(function(d) { return d >= depthNeed && d > 600; }).sort(function(a, b) { return a - b; });
      for (var wi = 0; wi < wideDepths.length; wi++) {
        var wd = wideDepths[wi];
        var lens = fmts[wd] || [];
        var has30 = lens.indexOf(3000) >= 0 && priceFor(3000, wd) > 0;
        var longL = lens.indexOf(4200) >= 0 ? 4200 : (lens.indexOf(4100) >= 0 ? 4100 : 0);
        var hasLong = longL > 0 && priceFor(longL, wd) > 0;
        if (!has30 && !hasLong) continue;

        var p30w = priceFor(3000, wd);
        var pLw = longL ? priceFor(longL, wd) : 0;
        var c30w = 0, cLw = 0, costW = 0;
        (pieces || []).forEach(function(pc) {
          var rem = Math.round(pc.len || 0);
          while (rem > 0) {
            if (rem <= 3000 && has30) {
              c30w++; costW += p30w; rem = 0;
            } else if (hasLong && rem <= longL) {
              cLw++; costW += pLw; rem = 0;
            } else if (has30) {
              c30w++; costW += p30w; rem -= 3000;
            } else {
              cLw++; costW += pLw; rem -= longL;
            }
          }
        });
        var dParts = [];
        if (cLw > 0) dParts.push(cLw + " " + pluralRu(cLw, "лист", "листа", "листов") + " (" + longL + "×" + wd + ")");
        if (c30w > 0) dParts.push(c30w + " " + pluralRu(c30w, "лист", "листа", "листов") + " (3000×" + wd + ")");
        return { cost: costW, desc: dParts.join(" + "), depthUsed: wd, matchedWide: true };
      }
      // Fallback: если широкие цены в прайсе ещё не заполнены (0) — прежний расчёт ×2 от 600 мм
      var baseFallback = calcCountertop38ForDepth(pieces, cInfo, ex, 600);
      return { cost: baseFallback.cost * 2, desc: baseFallback.desc + " ×2 (шир.)", depthUsed: 600, matchedWide: false };
    }

    // Стандартная глубина 600 мм (с поддержкой длины 4100 мм для Form & Style)
    var p15 = priceFor(1500, 600);
    var p30 = priceFor(3000, 600);
    var pLong = priceFor(longLen, 600);
    if (longLen === 4100) {
      // Для Form & Style 4100 мм: кусок > 4100 мм разбивается (а кусок 3001..4100 мм идёт в 1 лист 4.1 м)
      var normPcs = [];
      (pieces || []).forEach(function(pc) {
        var rem = Math.round(pc.len || 0);
        while (rem > 4100) { normPcs.push({ len: 3000 }); rem -= 3000; }
        if (rem > 0) normPcs.push({ len: rem });
      });
      var optFs = optimizeLinearCut(normPcs, p15, p30, pLong, false);
      optFs.desc = optFs.desc.replace(/\(4\.2 м\)/g, "(4.1 м)");
      optFs.depthUsed = 600;
      optFs.matchedWide = false;
      return optFs;
    }
    var optStd = optimizeLinearCut(pieces, p15, p30, pLong, false);
    optStd.depthUsed = 600;
    optStd.matchedWide = false;
    return optStd;
  }

  // Положение мойки [s0, s1] в локальных координатах t:
  // в угловом модуле ставится примерно над видимой дверью (с небольшим заходом к глухой зоне только для узкого Угл-900)
  function getSinkSpan(it) {
    if (it.kind === "corner" && it.isOwner && it.sinkHere) {
      var doorStart = it.atEnd ? it.t : (it.t + D_LOW);
      var doorEnd = it.atEnd ? (it.t + it.w - D_LOW) : (it.t + it.w);
      var doorW = Math.max(0, doorEnd - doorStart);
      var sinkW = Math.min(Math.max(360, doorW - 20), 500);
      var doorMid = (doorStart + doorEnd) / 2;
      var s0 = doorMid - sinkW / 2;
      var s1 = doorMid + sinkW / 2;
      if (s1 > doorEnd - 15) { s1 = doorEnd - 15; s0 = s1 - sinkW; }
      if (s0 < it.t + 40) { s0 = it.t + 40; s1 = s0 + sinkW; }
      return [s0, s1];
    }
    if (it.kind === "mod" && it.mod && it.mod.note === "мойка") {
      var mw = Number(it.w) || 600;
      var sw = Math.min(Math.max(340, mw - 100), 520);
      var mid = it.t + mw / 2;
      return [mid - sw / 2, mid + sw / 2];
    }
    return null;
  }

  function optimizeCompact12Cut(pieces, series, ex, wide) {
    var s = series || "e1";
    var wTag = wide ? "1320" : "650";
    var p = function(lenMm) {
      var k = "c12_" + s + "_" + lenMm + "x" + wTag;
      return Number(ex[k]) || 0;
    };
    var sizes = [
      { len: 1520, cost: p(1520), lbl: "1520×" + wTag },
      { len: 2100, cost: p(2100), lbl: "2100×" + wTag },
      { len: 3050, cost: p(3050), lbl: "3050×" + wTag },
      { len: 4200, cost: p(4200), lbl: "4200×" + wTag }
    ];
    var expanded = [];
    (pieces || []).forEach(function(pc) {
      var rem = Math.round(pc.len || 0);
      while (rem > 4200) {
        expanded.push(3050);
        rem -= 3050;
      }
      if (rem > 0) expanded.push(rem);
    });
    var n = expanded.length;
    if (!n) return { cost: 0, desc: "0" };

    var counts = { 1520: 0, 2100: 0, 3050: 0, 4200: 0 };
    var totalCost = 0;

    if (n <= 12) {
      var N = 1 << n;
      var ssum = new Array(N);
      ssum[0] = 0;
      for (var mask = 1; mask < N; mask++) {
        var lsb = mask & -mask;
        var bi = 0, tmp = lsb;
        while (tmp > 1) { tmp >>= 1; bi++; }
        ssum[mask] = ssum[mask ^ lsb] + expanded[bi];
      }
      var dp = new Array(N);
      dp[0] = { cost: 0, cnt: 0, picks: [] };
      for (var m = 1; m < N; m++) {
        var firstBit = m & -m;
        var best = null;
        for (var sub = m; sub > 0; sub = (sub - 1) & m) {
          if (!(sub & firstBit)) continue;
          var sumLen = ssum[sub];
          if (sumLen > 4200) continue;
          var prev = dp[m ^ sub];
          if (!prev) continue;
          for (var si = 0; si < sizes.length; si++) {
            var sz = sizes[si];
            if (sumLen <= sz.len) {
              var candCost = prev.cost + sz.cost;
              var candCnt = prev.cnt + 1;
              if (!best || candCost < best.cost || (candCost === best.cost && candCnt < best.cnt)) {
                best = { cost: candCost, cnt: candCnt, picks: prev.picks.concat([sz.len]) };
              }
              break;
            }
          }
        }
        dp[m] = best;
      }
      var res = dp[N - 1];
      totalCost = res.cost;
      res.picks.forEach(function(lv) { counts[lv]++; });
    } else {
      expanded.slice().sort(function(a, b) { return b - a; }).forEach(function(l) {
        var chosen = sizes.find(function(sz) { return l <= sz.len; }) || sizes[sizes.length - 1];
        counts[chosen.len]++;
        totalCost += chosen.cost;
      });
    }
    var parts = [];
    [4200, 3050, 2100, 1520].forEach(function(lv) {
      if (counts[lv] > 0) parts.push((counts[lv] > 1 ? counts[lv] + "×" : "") + (lv / 1000).toFixed(2).replace(/0$/, "") + "×" + wTag);
    });
    return { cost: totalCost, counts: counts, desc: parts.join(" + ") + "×12 мм" };
  }

  function computeIslandPlan(k, hi) {
    var isl = normalizeIsland(k && k.island);
    if (!isl.enabled) return null;
    var cabDepth = Math.max(250, isl.topDepth - isl.legroom);
    var totalMods = isl.doorMods + isl.drawerMods;
    var mods = [];
    if (totalMods > 0) {
      var each = Math.floor(isl.length / totalMods / 10) * 10;
      var rem = isl.length - each * totalMods;
      var widths = [];
      for (var i = 0; i < totalMods; i++) widths.push(each);
      var idx = 0;
      while (rem >= 10) { widths[idx] += 10; rem -= 10; idx = (idx + 1) % totalMods; }
      if (rem > 0) widths[0] += rem;
      var curT = 0;
      for (var j = 0; j < totalMods; j++) {
        var isDr = (j >= isl.doorMods);
        mods.push({
          idx: j,
          kind: isDr ? "drawer" : "door",
          width: widths[j],
          t: curT,
          doors: isDr ? 0 : resolveKitchenDoors(isl.doorLeaves, widths[j]),
          explicitDoors: isDr ? 0 : (isl.doorLeaves || 0),
          drawers: isDr ? isl.drawersPerMod : 0
        });
        curT += widths[j];
      }
    }
    var totalDrawers = isl.drawerMods * isl.drawersPerMod;
    var seats = isl.legroom >= 200 ? Math.max(1, Math.floor(isl.length / 600)) : 0;
    var warnings = [];
    if (totalMods === 0) warnings.push({ level: "warn", text: "Остров: не выбрано ни одного модуля (укажите распашные или с ящиками)." });
    if (isl.legroom > 0 && isl.legroom < 250) warnings.push({ level: "warn", text: "Остров: свес для ног " + isl.legroom + " мм маловат для комфортной посадки (рекомендуется 250–350 мм)." });
    if (cabDepth < 350) warnings.push({ level: "warn", text: "Остров: глубина корпусов всего " + cabDepth + " мм — увеличьте глубину столешницы или уменьшите свес для ног." });
    if (isl.drawerMods > 0 && cabDepth < 450) warnings.push({ level: "warn", text: "Остров: для ящиков желательна глубина корпусов от 450–500 мм (сейчас " + cabDepth + " мм)." });
    return {
      enabled: true,
      length: isl.length,
      topDepth: isl.topDepth,
      legroom: isl.legroom,
      cabDepth: cabDepth,
      doorMods: isl.doorMods,
      doorLeaves: isl.doorLeaves || 0,
      drawerMods: isl.drawerMods,
      drawersPerMod: isl.drawersPerMod,
      totalMods: totalMods,
      totalDrawers: totalDrawers,
      seats: seats,
      sidePanels: isl.sidePanels,
      backPanel: isl.backPanel,
      mods: mods,
      warnings: warnings
    };
  }

  function getFridgeSideThickness(k) {
    return getMatInfo(getZoneMat(k, "fridgeSides")).thickness || SIDE_PANEL_T;
  }

  function getModWallWidth(m, fridgeSideThick) {
    var baseW = Number(m && m.width) || 0;
    if (m && m.type === "fridge") {
      return baseW + countFridgeSides(m.fridgeSides || "none") * (fridgeSideThick || SIDE_PANEL_T);
    }
    if (m && m.type === "penalGlassSide") {
      return (m.orient === "front") ? Math.max(250, Math.min(600, baseW || 400)) : Math.max(200, Math.min(400, Number(m.depth) || baseW || 300));
    }
    return baseW;
  }

  // =====================================================================
  // СТЕКЛЯННЫЕ ФАСАДЫ В МЕТАЛЛ. ПРОФИЛЕ, ЧЁРНЫЕ ПЕТЛИ (500 ₽) И ПОДСВЕТКА
  // =====================================================================
  function getDefaultKitchenDoors(frontW) {
    return (Number(frontW) || 0) > 600 ? 2 : 1;
  }

  function resolveKitchenDoors(explicitDoors, frontW) {
    var n = Math.floor(Number(explicitDoors) || 0);
    if (n >= 1 && n <= 3) return n;
    return getDefaultKitchenDoors(frontW);
  }

  function buildDoorsSelectOpts(explicitVal, frontW) {
    var cur = Math.floor(Number(explicitVal) || 0);
    var defD = getDefaultKitchenDoors(frontW);
    return '<option value="0"' + (cur === 0 ? ' selected' : '') + '>Авто (' + defD + ')</option>' +
      '<option value="1"' + (cur === 1 ? ' selected' : '') + '>1 ств.</option>' +
      '<option value="2"' + (cur === 2 ? ' selected' : '') + '>2 ств.</option>' +
      '<option value="3"' + (cur === 3 ? ' selected' : '') + '>3 ств.</option>';
  }

  function glassHingesPerDoor(doorH) {
    var h = Number(doorH) || 0;
    if (h > 2100) return 5;
    if (h > 1500) return 4;
    if (h > 900) return 3;
    return 2;
  }

  // Пересчёт стеклянного фасада в металл. профиле с учётом количества створок:
  // - металл (профиль): периметр каждой створки (с добавлением 2×H на каждую доп. створку)
  // - стекло: чистая площадь стеклянных вставок внутри рам профиля (вычет 30 мм на раму по Ш и В, зазор 3 мм между створками)
  // - фурнитура: чёрные петли = кол-во створок × петель на створку по высоте
  function calcGlassFacadeUnit(doorW, doorH, doorsCount, glassType, ex) {
    var w = Math.max(100, Number(doorW) || 0);
    var h = Math.max(100, Number(doorH) || 0);
    var cnt = resolveKitchenDoors(doorsCount, w);
    var gapBetween = Math.max(0, cnt - 1) * 3;
    var wOne = Math.max(80, (w - gapBetween) / cnt);
    var frameDeduct = 30; // 2×15 мм видимая рамка профиля (с учётом захода стекла в паз)
    var wGlassOne = Math.max(40, wOne - frameDeduct);
    var hGlass = Math.max(40, h - frameDeduct);
    var areaM2 = (cnt * wGlassOne * hGlass) / 1e6;
    var perimM = cnt * 2 * ((wOne + h) / 1000);
    var glassRate = (glassType === "plain") ? (Number(ex.glassPlainM2) || 6000) : (Number(ex.glassRibM2) || 10000);
    var profRate = Number(ex.glassProfilePerM) || 2500;
    var hingeRate = Number(ex.glassHingeBlack) || 500;
    var hinges = cnt * glassHingesPerDoor(h);
    return {
      doors: cnt,
      wOne: wOne,
      areaM2: areaM2,
      perimM: perimM,
      hinges: hinges,
      glassCost: Math.round(areaM2 * glassRate),
      profileCost: Math.round(perimM * profRate),
      hingesCost: hinges * hingeRate
    };
  }

  function calcGlassLedMeters(ledMode, boxW, boxH, shelvesCount) {
    if (!ledMode || ledMode === "none") return 0;
    if (ledMode === "vertical") return 2 * (Math.max(150, Number(boxH) || 0) / 1000);
    if (ledMode === "shelves") return Math.max(1, Math.floor(Number(shelvesCount) || 2)) * (Math.max(150, Number(boxW) || 0) / 1000);
    return 0;
  }

  function isUpperGlass(u, k) {
    if (!u) return false;
    if (u.glass === "glass") return true;
    if (u.glass === "solid") return false;
    return !!(k && k.glassUpperAll);
  }
  function getUpperGlassLed(u, k) {
    if (u && u.glassLed && u.glassLed !== "auto" && ["none", "vertical", "shelves"].indexOf(u.glassLed) >= 0) {
      return u.glassLed;
    }
    return (k && k.glassUpperLed) || "none";
  }

  function isAntGlass(u, k) {
    if (!u) return false;
    if (u.antGlass === "glass") return true;
    if (u.antGlass === "solid") return false;
    return !!(k && k.glassAntAll);
  }

  function isPenalOvenTopGlass(m, k) {
    if (m && m.topGlass === "glass") return true;
    if (m && m.topGlass === "solid") return false;
    return !!(k && k.glassPenalOvenTop);
  }

  function isPenalOvenHasMw(m, k) {
    if (m && typeof m.hasMw === "boolean") return m.hasMw;
    if (k && k.appliances && typeof k.appliances.penalHasMw === "boolean") return k.appliances.penalHasMw;
    return true;
  }

  function isPenalStorageGlass(m, k) {
    if (m && m.penalGlass === "glass") return true;
    if (m && m.penalGlass === "solid") return false;
    return !!(k && k.appliances && k.appliances.penalStorageGlass === "glass");
  }

  function isFridgeHasUpper(m, k) {
    if (m && typeof m.hasUpper === "boolean") return m.hasUpper;
    if (k && k.appliances && typeof k.appliances.fridgeUpper === "boolean") return k.appliances.fridgeUpper;
    return true;
  }

  function getSideGlassDepth(m, k) {
    var d = (m && Number(m.depth)) || (k && k.appliances && Number(k.appliances.penalGlassSideDepth)) || 300;
    return Math.max(200, Math.min(400, Math.round(d)));
  }

  function getSideGlassWidth(m, k) {
    var w = (m && Number(m.width)) || (k && k.appliances && Number(k.appliances.penalGlassSideWidth)) || 400;
    return Math.max(250, Math.min(600, Math.round(w)));
  }

  function getSideGlassOrient(m, k) {
    var o = (m && m.orient) || (k && k.appliances && k.appliances.penalGlassSideOrient) || "side";
    return o === "front" ? "front" : "side";
  }

  function getSideGlassLed(m, k) {
    var l = (m && m.glassLed) || (k && k.appliances && k.appliances.penalGlassSideLed) || "vertical";
    return (["none", "vertical", "shelves"].indexOf(l) >= 0) ? l : "vertical";
  }

  function getSideGlassShelves(m, k) {
    var s = (m && Number(m.shelves)) || (k && k.appliances && Number(k.appliances.penalGlassSideShelves)) || 5;
    return Math.max(1, Math.min(10, Math.floor(s)));
  }

  function applyCustomExtrasDiscountMount(obj, lines, baseTotal) {
    var furnBase = Math.max(0, Number(baseTotal) || 0);

    // 1. Монтаж (+10% или фикс) считается ТОЛЬКО от стоимости самой мебели (без доп. работ и доставки)
    var mMode = obj.mountMode || "separate_10";
    var mountSum = 0;
    var mountNote = "Монтаж +10% (оплачивается отдельно)";
    if (mMode === "include_10") {
      mountSum = Math.round(furnBase * 0.10);
      lines.push({ name: "Монтаж (10% от мебели, включён в итог)", qty: "10%", sum: mountSum });
      mountNote = "Монтаж включён (" + fmt(mountSum) + ")";
    } else if (mMode === "include_fix") {
      mountSum = Math.max(0, Math.round(Number(obj.mountFix) || 0));
      lines.push({ name: "Монтаж (включён в итог)", qty: "фикс", sum: mountSum });
      mountNote = "Монтаж включён (" + fmt(mountSum) + ")";
    } else if (mMode === "separate_10") {
      var estMount = round1000(furnBase * 0.10);
      mountNote = "Монтаж +10% (~" + fmt(estMount) + ", оплачивается отдельно)";
    } else {
      mountNote = "Без монтажа";
    }

    // 2. Округление до 1 000 ₽ применяется только к мебели (+ монтаж, если он включён)
    var furnitureExact = furnBase + mountSum;
    var furnitureRounded = round1000(furnitureExact);

    // 3. Фиксированные доп. работы / затраты и доставка прибавляются ПОСЛЕ округления точными суммами
    var extrasSum = 0;
    var extras = Array.isArray(obj.customExtras) ? obj.customExtras : [];
    var normExtras = extras.map(function(exItem) {
      var kind = (exItem && exItem.kind === "work") ? "work" : "cost";
      var qty = (exItem && exItem.qty != null && Number(exItem.qty) > 0) ? Number(exItem.qty) : 1;
      var unitPrice = (exItem && exItem.price != null && isFinite(Number(exItem.price)))
        ? Number(exItem.price)
        : (Number(exItem && exItem.sum) || 0);
      var rowSum = Math.round(qty * unitPrice);
      var nm = String((exItem && exItem.name) || (kind === "work" ? "Доп. работа" : "Доп. затраты")).trim();
      return { kind: kind, name: nm, qty: qty, price: unitPrice, sum: rowSum };
    });
    normExtras.filter(function(x) { return x.kind === "work"; }).concat(
      normExtras.filter(function(x) { return x.kind !== "work"; })
    ).forEach(function(it) {
      var pref = it.kind === "work" ? "Доп. работа: " : "Доп. затраты: ";
      var qtyLbl = (it.qty === 1) ? "1 шт" : (it.qty + " × " + fmt(it.price).replace(" ₽", "") + " ₽");
      lines.push({ name: pref + it.name, qty: qtyLbl, sum: it.sum });
      extrasSum += it.sum;
    });

    var delCity = String(obj.deliveryCity || "");
    var deliverySum = 0;
    var deliveryNote = "";
    if (delCity === "__custom__") {
      deliverySum = Math.max(0, Math.round(Number(obj.deliveryCustom) || 0));
      if (deliverySum > 0) {
        lines.push({ name: "Доставка до подъезда (вручную)", qty: "1 рейс", sum: deliverySum });
        deliveryNote = "Доставка до подъезда: " + fmt(deliverySum);
      }
    } else if (delCity && state.prices && state.prices.delivery && state.prices.delivery[delCity] != null) {
      deliverySum = Math.max(0, Math.round(Number(state.prices.delivery[delCity]) || 0));
      lines.push({ name: "Доставка до подъезда (" + delCity + ")", qty: "1 рейс", sum: deliverySum });
      deliveryNote = "Доставка до подъезда (" + delCity + "): " + fmt(deliverySum);
    }

    var exactTotal = Math.max(0, furnitureExact + extrasSum + deliverySum);
    var roundedTotal = Math.max(0, furnitureRounded + extrasSum + deliverySum);

    return {
      total: exactTotal,
      rounded: roundedTotal,
      furnitureExact: furnitureExact,
      furnitureRounded: furnitureRounded,
      extrasSum: extrasSum,
      mountSum: mountSum,
      mountNote: mountNote,
      deliverySum: deliverySum,
      deliveryNote: deliveryNote
    };
  }

  function getZoneMat(k, zone, overrideSingle) {
    if (overrideSingle && KITCHEN_MATERIALS[overrideSingle]) return overrideSingle;
    var baseF = KITCHEN_MATERIALS[k && k.facade] ? k.facade : "egger";
    if (!k || !k.splitMaterials) return baseF;
    var zm = k.zoneMats || defaultZoneMats(baseF);
    if (zone === "sideLow") return (zm.sideLow && zm.sideLow !== "auto" && KITCHEN_MATERIALS[zm.sideLow]) ? zm.sideLow : (KITCHEN_MATERIALS[zm.lower] ? zm.lower : baseF);
    if (zone === "sideUp") return (zm.sideUp && zm.sideUp !== "auto" && KITCHEN_MATERIALS[zm.sideUp]) ? zm.sideUp : (KITCHEN_MATERIALS[zm.upper] ? zm.upper : baseF);
    if (zone === "sideTall") return (zm.sideTall && zm.sideTall !== "auto" && KITCHEN_MATERIALS[zm.sideTall]) ? zm.sideTall : (KITCHEN_MATERIALS[zm.penal] ? zm.penal : baseF);
    if (zone === "falsh") return (zm.falsh && zm.falsh !== "auto" && KITCHEN_MATERIALS[zm.falsh]) ? zm.falsh : "auto";
    return KITCHEN_MATERIALS[zm[zone]] ? zm[zone] : baseF;
  }

  function getPanelRateM2(matKey) {
    var info = getMatInfo(matKey);
    var kp = state.prices.kitchen;
    if (info.panelKind === "film") {
      return (kp.extras.film_panel_m2 != null && isFinite(Number(kp.extras.film_panel_m2))) ? Number(kp.extras.film_panel_m2) : 5000;
    }
    if (info.panelKind === "enamel") {
      return (kp.extras.enamel_panel_m2 != null && isFinite(Number(kp.extras.enamel_panel_m2))) ? Number(kp.extras.enamel_panel_m2) : 10000;
    }
    var baseObj = kp[info.baseKey];
    if (baseObj && baseObj.panelM2 != null && isFinite(Number(baseObj.panelM2))) return Number(baseObj.panelM2);
    return info.baseKey === "egger" ? 2000 : (info.baseKey === "evogloss" ? 3000 : 4000);
  }

  function getFacadeSurchargeM2(matKey) {
    var info = getMatInfo(matKey);
    if (!info.surchargeKey) return 0;
    return Number(state.prices.kitchen.extras[info.surchargeKey + "_m2"]) || 0;
  }

  function formatZoneMatSummary(k) {
    if (!k.splitMaterials) {
      var info = getMatInfo(k.facade);
      return info.name + " (планки/боковины " + info.thickness + " мм)";
    }
    var parts = [
      "низ: " + getMatInfo(getZoneMat(k, "lower")).short,
      "верх: " + getMatInfo(getZoneMat(k, "upper")).short,
      "антр.: " + getMatInfo(getZoneMat(k, "antresol")).short,
      "пеналы: " + getMatInfo(getZoneMat(k, "penal")).short,
      "бок. ХЛ: " + getMatInfo(getZoneMat(k, "fridgeSides")).short + " (" + getMatInfo(getZoneMat(k, "fridgeSides")).thickness + " мм)"
    ];
    return parts.join(" · ");
  }


  function presets() {
    var k1 = {
      id: "k_3000x2000", kind: "kitchen", name: "Кухня 3000×2000 (угол Б → верх. угол А)",
      layout: "L", wallA: 3000, wallB: 2000, ceiling: 2600, stretch: false,
      backlight: false, wallPanel: false, gola: false, aventosQty: 0, aventosType: "analog",
      falsh: false, falshHeight: 100, sideLowQty: 0, sideUpQty: 0, sideTallQty: 0,
      drawers: 3, facade: "egger", wallBSide: "right", cornerOwner: "B", cornerSize: 1000,
      appliances: defaultAppliances(),
      modsA: [], modsB: [], uppersA: [], uppersB: [], autoWarnings: []
    };
    autoBuildKitchen(k1);

    var k2 = {
      id: "k_1800x1550", kind: "kitchen", name: "Пример 1800×1550 (угол Б)",
      layout: "L", wallA: 1800, wallB: 1550, ceiling: 2600, stretch: false,
      backlight: false, wallPanel: false, gola: false, aventosQty: 0, aventosType: "analog",
      falsh: false, falshHeight: 100, sideLowQty: 0, sideUpQty: 0, sideTallQty: 0,
      drawers: 3, facade: "egger", wallBSide: "right", cornerOwner: "B", cornerSize: 1000,
      appliances: {
        fridge: "freestanding", fridgeW: 600, fridgeH: 2000, fridgeWall: "A", fridgeSides: "none", xlOpening: "handles",
        penalOven: false, penalWall: "auto", penalLower: "1drawer", penalStorage: false, penalStorageWall: "auto",
        cooktop: true, cooktopW: 600, cooktopWall: "A", ovenDrawer: "bottom", dw: 0, bottle: "none",
        sinkPos: "corner", upperMode: "both"
      },
      modsA: [], modsB: [], uppersA: [], uppersB: [], autoWarnings: []
    };
    autoBuildKitchen(k2);

    var k3 = {
      id: "k_3000x2400_left", kind: "kitchen", name: "Эскиз 3000×2400 (Б слева, h=2800)",
      layout: "L", wallA: 3000, wallB: 2400, ceiling: 2900, stretch: true,
      backlight: true, wallPanel: true, gola: false, aventosQty: 0, aventosType: "analog",
      falsh: false, falshHeight: 100, sideLowQty: 0, sideUpQty: 0, sideTallQty: 0,
      drawers: 4, facade: "egger", wallBSide: "left", cornerOwner: "A", cornerSize: 1000,
      appliances: {
        fridge: "builtin", fridgeW: 600, fridgeH: 2000, fridgeWall: "A", fridgeSides: "none", xlOpening: "gola_vert",
        penalOven: true, penalWall: "B", penalLower: "2drawers", penalStorage: false, penalStorageWall: "auto",
        cooktop: true, cooktopW: 600, cooktopWall: "B", ovenDrawer: "bottom", dw: 600, bottle: "none",
        sinkPos: "corner", upperMode: "both"
      },
      modsA: [], modsB: [], uppersA: [], uppersB: [], autoWarnings: []
    };
    autoBuildKitchen(k3);

    var w1 = {
      id: "w_default", kind: "wardrobe", name: "Шкаф в прихожую 2000×2500",
      doorKind: "hinged", build: "case", width: 2000, height: 2500, depth: 600,
      stretch: false, antresol: true, antresolHeight: 450, antresolModular: true,
      sameColor: true, hdf: true,
      bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain",
      modular: false, shelfWithRods: "all_sections", drawerSection: "auto",
      sections: 3, doors: 4, rods: 2, shelves: 6, drawersBall: 0, drawersFirmax: 3, waste: 15,
      modules: [],
      cutKerf: 4, cutTrim: 10, cutGrainMode: "auto", useCutInPrice: false
    };

    var w2 = {
      id: "w_modular_demo", kind: "wardrobe", name: "Модульный шкаф 2000×2500 (3 модуля)",
      doorKind: "hinged", build: "case", width: 2000, height: 2500, depth: 600,
      stretch: false, antresol: true, antresolHeight: 450, antresolModular: true,
      sameColor: true, hdf: true,
      bodyMat: "uvadrev_plain", facadeMat: "uvadrev_plain",
      modular: true, shelfWithRods: "all_sections", drawerSection: "auto",
      sections: 3, doors: 4, rods: 3, shelves: 7, drawersBall: 0, drawersFirmax: 3, waste: 15,
      modules: [
        { id: "wm_1", width: 600, doors: 1, rods: 1, shelves: 2, shelfPos: "both", drawers: 0, drawerType: "firmax" },
        { id: "wm_2", width: 800, doors: 2, rods: 0, shelves: 4, shelfPos: "auto", drawers: 3, drawerType: "firmax" },
        { id: "wm_3", width: 600, doors: 1, rods: 2, shelves: 1, shelfPos: "top", drawers: 0, drawerType: "firmax" }
      ],
      cutKerf: 4, cutTrim: 10, cutGrainMode: "auto", useCutInPrice: false
    };
    return [k1, k2, k3, w1, w2];
  }

  /* =====================================================================
     ПОИСК ЦЕНЫ (ТОЧНАЯ ИЛИ СРЕДНЕЕ МЕЖДУ СОСЕДНИМИ)
     ===================================================================== */
  function lookupPrice(table, w) {
    var keys = Object.keys(table).map(Number).sort(function(a, b) { return a - b; });
    if (!keys.length) return { price: 0, label: String(w) };
    if (w <= keys[0]) return { price: table[keys[0]], label: w === keys[0] ? String(keys[0]) : w + " (по прайсу " + keys[0] + ")" };
    var lastIdx = keys.length - 1;
    if (w > keys[lastIdx]) {
      if (keys.length >= 2) {
        var kPrev = keys[lastIdx - 1], kLast = keys[lastIdx];
        var stepPerMm = (table[kLast] - table[kPrev]) / (kLast - kPrev);
        if (stepPerMm < 0) stepPerMm = 0;
        var extPrice = Math.round(table[kLast] + stepPerMm * (w - kLast));
        return { price: extPrice, label: w + " (расч. от " + kPrev + "/" + kLast + ")" };
      }
      return { price: table[keys[lastIdx]], label: w + " (по прайсу " + keys[lastIdx] + ")" };
    }
    for (var i = 0; i < keys.length; i++) {
      if (keys[i] === w) return { price: table[keys[i]], label: String(keys[i]) };
      if (keys[i] < w && keys[i + 1] > w) {
        var lo = keys[i], hi = keys[i + 1];
        var isMid = Math.abs((lo + hi) / 2 - w) < 0.5;
        var interp = Math.round(table[lo] + (table[hi] - table[lo]) * ((w - lo) / (hi - lo)));
        return { price: interp, label: w + (isMid ? " (ср. " : " (расч. ") + lo + "/" + hi + ")" };
      }
    }
    return { price: table[keys[lastIdx]], label: String(keys[lastIdx]) };
  }

  function heightInfo(k) {
    var effH = Math.max(1800, (Number(k.ceiling) || 2600) - (k.stretch ? 100 : 0));
    var hasDw = hasDishwasher(k);
    var useGola = !!k.gola;
    var useGolaUpper = !!k.golaUpper;
    var isGolaDw = useGola && hasDw;
    var cMeta = COUNTERTOP_META[k.counterType] || COUNTERTOP_META.skif38;
    var hCounter = cMeta.thick;
    var hCarcass = isGolaDw ? 780 : 720;
    var hLow = H_PLINTH + hCarcass + hCounter;
    var zUpBot = hLow + H_APRON;
    var hasFalsh = !!k.falsh;
    var falshH = hasFalsh ? Math.max(20, Math.min(300, Number(k.falshHeight) || 100)) : 0;
    var zTopUsable = effH - falshH;
    var golaNote = isGolaDw ? " (Gola + ПММ → корпус " + hCarcass + " мм)" : "";
    var falshNote = hasFalsh ? (" + фальш-планка " + falshH + " мм") : "";

    var upTier, hasAnt, antTier, antH, upH, desc;
    if (effH < 2360) {
      upTier = "B"; hasAnt = false; antTier = "G"; antH = 0;
      upH = Math.max(250, zTopUsable - zUpBot);
      desc = "Высота " + effH + " мм: низ " + hLow + golaNote + " + фартук " + H_APRON + " + верх (" + upH + " мм)" + falshNote;
    } else if (effH <= 2600) {
      hasAnt = false; antTier = "G"; antH = 0;
      upH = Math.max(250, zTopUsable - zUpBot);
      upTier = upH > 900 ? "B9" : "B";
      desc = "Высота " + effH + " мм (≤2600): низ " + hLow + golaNote + " + фартук " + H_APRON + " + верх " + upTier + " (" + upH + " мм)" + falshNote;
    } else if (effH <= 2700) {
      upTier = "B"; hasAnt = true; antTier = "G"; antH = H_ANT_G;
      upH = Math.max(250, zTopUsable - zUpBot - H_ANT_G);
      desc = "Высота " + effH + " мм (2601–2700): низ " + hLow + golaNote + " + фартук " + H_APRON + " + верх B (" + upH + " мм) + антресоль Г (" + H_ANT_G + " мм)" + falshNote;
    } else {
      upTier = "B9"; hasAnt = true; antTier = "G9"; antH = H_ANT_G9;
      upH = Math.max(250, zTopUsable - zUpBot - H_ANT_G9);
      desc = "Высота " + effH + " мм (>2700): низ " + hLow + golaNote + " + фартук " + H_APRON + " + верх B9 (" + upH + " мм) + антресоль Г9 (" + H_ANT_G9 + " мм)" + falshNote;
    }
    return {
      effH: effH, hLow: hLow, hCarcass: hCarcass, hCounter: hCounter, zUpBot: zUpBot,
      hasDw: hasDw, useGola: useGola, useGolaUpper: useGolaUpper, isGolaDw: isGolaDw,
      hasFalsh: hasFalsh, falshH: falshH, zTopUsable: zTopUsable,
      upTier: upTier, hasAnt: hasAnt, antTier: antTier, antH: antH, upH: upH, desc: desc
    };
  }

  /* =====================================================================
     РАВНОМЕРНОЕ ДЕЛЕНИЕ СВОБОДНОГО ПРОЛЁТА (200..800 мм)
     ===================================================================== */
  function splitSpan(span, minW, maxW) {
    minW = minW || 200;
    maxW = maxW || 800;
    var s = Math.round(span);
    if (s <= 0) return [];
    if (s <= maxW) return [s];
    // Сбалансированные стандартные комбинации для кратных 100 мм
    if (s % 100 === 0) {
      var presets = {
        900: [500, 400], 1000: [500, 500], 1100: [600, 500], 1200: [600, 600],
        1300: [700, 600], 1400: [700, 700], 1500: [800, 700], 1600: [800, 800],
        1700: [600, 600, 500], 1800: [600, 600, 600], 1900: [700, 600, 600],
        2000: [700, 700, 600], 2100: [700, 700, 700], 2200: [800, 700, 700],
        2300: [800, 800, 700], 2400: [600, 600, 600, 600]
      };
      if (presets[s] && presets[s].every(function(w) { return w >= minW && w <= maxW; })) {
        return presets[s].slice();
      }
    }
    // Общий случай: минимальное число шкафов с шириной ≤ maxW, делим ровно с шагом 10 мм
    var n = Math.max(2, Math.ceil(s / maxW));
    if (s / n > 680 && s / (n + 1) >= 420) n += 1;
    var each = Math.floor(s / n / 10) * 10;
    var rem = s - each * n;
    var out = [];
    for (var i = 0; i < n; i++) out.push(each);
    var idx = 0;
    while (rem >= 10) { out[idx] += 10; rem -= 10; idx = (idx + 1) % n; }
    if (rem > 0) out[0] += rem;
    return out;
  }

  /* =====================================================================
     АВТОРАССТАНОВКА ВЕРХНИХ ШКАФОВ (В ЛОКАЛЬНЫХ КООРДИНАТАХ t ОТ УГЛА)
     lowList хранится от угла (t = res) к внешнему краю (t = len).
     ===================================================================== */
  function getUpperGapsForWall(k, wallKey, wallLen) {
    var len = Math.max(0, Number(wallLen) || 0);
    if (!k || !Array.isArray(k.upperGaps) || !len) return [];
    var out = [];
    k.upperGaps.forEach(function(g) {
      if (!g || g.wall !== wallKey) return;
      var t0 = Math.max(0, Math.min(len, Math.round(Number(g.from) || 0)));
      var t1 = Math.max(t0, Math.min(len, t0 + Math.max(100, Math.round(Number(g.width) || 0))));
      if (t1 - t0 >= 50) {
        out.push({ id: g.id, wall: wallKey, kind: g.kind === "gap" ? "gap" : "window", from: t0, width: t1 - t0, t0: t0, t1: t1 });
      }
    });
    out.sort(function(a, b) { return a.t0 - b.t0; });
    return out;
  }

  function isIntervalHitByGaps(gaps, start, end) {
    return (gaps || []).some(function(g) { return g.t0 < end - 2 && g.t1 > start + 2; });
  }

  function computeEffectiveUpperCorners(k, isL, isU, wA, wB, wC, upFlags) {
    var gapsA = getUpperGapsForWall(k, "A", wA);
    var gapsB = isL ? getUpperGapsForWall(k, "B", wB) : [];
    var gapsC = isU ? getUpperGapsForWall(k, "C", wC) : [];
    var hitA0 = isIntervalHitByGaps(gapsA, 0, D_UP);
    var hitB0 = isIntervalHitByGaps(gapsB, 0, D_UP);
    var hitAEnd = isU && isIntervalHitByGaps(gapsA, Math.max(0, wA - D_UP), wA);
    var hitC0 = isU && isIntervalHitByGaps(gapsC, 0, D_UP);
    return {
      gapsA: gapsA,
      gapsB: gapsB,
      gapsC: gapsC,
      bothUp: isL && upFlags.A && upFlags.B && !hitA0 && !hitB0,
      bothUpAC: isU && upFlags.A && upFlags.C && !hitAEnd && !hitC0
    };
  }

  function resolveUpperFlags(layout, upMode) {
    var hasB = (layout === "L" || layout === "U");
    var isU = (layout === "U");
    var m = upMode || (hasB ? "both" : "A");
    if (m === "none") return { A: false, B: false, C: false };
    if (!hasB) return { A: true, B: false, C: false };
    if (!isU) {
      return {
        A: (m === "both" || m === "A" || m === "AB" || m === "AC"),
        B: (m === "both" || m === "B" || m === "AB"),
        C: false
      };
    }
    return {
      A: (m === "both" || m === "A" || m === "AB" || m === "AC"),
      B: (m === "both" || m === "B" || m === "AB"),
      C: (m === "both" || m === "C" || m === "AC")
    };
  }

  function buildUppersForWall(wallKey, len, lowItems, isL, lowerOwner, upperCornerOwner, hasUpA, hasUpB, hi, warnings, uOpts) {
    var opts = uOpts || {};
    var hasThis = (wallKey === "A" ? hasUpA : (wallKey === "B" ? hasUpB : !!opts.hasUpC));
    if (!hasThis) return [];
    var bothUpAB = (opts.bothUpEff != null) ? !!opts.bothUpEff : (isL && hasUpA && hasUpB);
    var bothUpAC = (opts.bothUpACEff != null) ? !!opts.bothUpACEff : (!!opts.isU && hasUpA && !!opts.hasUpC);
    var bothUp = (wallKey === "C") ? bothUpAC : bothUpAB;
    var isUpCornerOwner = (wallKey === "C")
      ? (bothUp && opts.upperCornerOwnerC === "C")
      : (bothUp && upperCornerOwner === wallKey);
    var hasEndCornerA = (wallKey === "A" && bothUpAC);
    var isEndCornerOwnerA = hasEndCornerA && (opts.upperCornerOwnerC === "A");
    var upTier = hi.upTier;
    var upCornerType = (upTier === "B" ? "U_B" : "U_B9");
    var wallGaps = Array.isArray(opts.wallGaps) ? opts.wallGaps : [];

    // 1. Занятые зоны высокими шкафами (холодильник, пеналы) и окнами/пробелами верха
    var blocked = [];
    if (bothUp && !isUpCornerOwner) {
      // На смежной стене верхний ряд упирается в торец перпендикулярного верхнего углового шкафа (340 мм)
      blocked.push([0, D_UP]);
    }
    if (hasEndCornerA && !isEndCornerOwnerA) {
      // В П-образной кухне на втором конце стены А (у стены В) — торец перпендикулярного верхнего углового шкафа 340 мм
      blocked.push([Math.max(0, len - D_UP), len]);
    }
    lowItems.forEach(function(it) {
      if (it.kind === "mod" && MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall) {
        blocked.push([it.t, it.t + it.w]);
      }
    });
    wallGaps.forEach(function(g) {
      blocked.push([g.t0, g.t1]);
    });
    blocked.sort(function(a, b) { return a[0] - b[0]; });

    // Объединяем пересекающиеся запретные зоны и находим свободные интервалы [s, e]
    var merged = [];
    blocked.forEach(function(iv) {
      if (!merged.length || iv[0] > merged[merged.length - 1][1]) merged.push([iv[0], iv[1]]);
      else merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], iv[1]);
    });
    var freeRanges = [];
    var cur = 0;
    merged.forEach(function(iv) {
      if (iv[0] > cur) freeRanges.push([cur, iv[0]]);
      cur = Math.max(cur, iv[1]);
    });
    if (cur < len) freeRanges.push([cur, len]);

    // 2. Фиксированные швы/вытяжки над варочными панелями и ориентир мойки (сушка)
    var hoods = [];
    var lowerSeams = [];
    var sinkZones = [];
    lowItems.forEach(function(it) {
      lowerSeams.push(it.t, it.t + it.w);
      if (it.kind === "mod") {
        var meta = MODULE_TYPES[it.mod.type];
        if (meta && meta.hood) hoods.push({ t0: it.t, t1: it.t + it.w, w: it.w });
        if (it.mod.note === "мойка") sinkZones.push([it.t, it.t + it.w]);
      } else if (it.kind === "corner" && it.isOwner && it.sinkHere) {
        sinkZones.push([it.t + D_LOW, it.t + it.w]);
      }
    });

    var dryerSpec = String(opts.upperDryer || "none");
    var wantDryer = (dryerSpec !== "none") && sinkZones.length > 0;
    var dryerPlaced = false;

    function fillStraightSpan(gs, ge) {
      if (ge - gs <= 0) return;
      var innerSeams = lowerSeams.filter(function(sm) { return sm > gs + 190 && sm < ge - 190; });
      innerSeams = innerSeams.filter(function(v, i, arr) { return i === 0 || v !== arr[i - 1]; }).sort(function(a, b) { return a - b; });

      var pts = [gs].concat(innerSeams, [ge]);
      var cleanPts = [pts[0]];
      for (var i = 1; i < pts.length; i++) {
        if (pts[i] - cleanPts[cleanPts.length - 1] >= 200 || i === pts.length - 1) {
          cleanPts.push(pts[i]);
        }
      }
      if (cleanPts.length >= 3 && cleanPts[cleanPts.length - 1] - cleanPts[cleanPts.length - 2] < 200) {
        cleanPts.splice(cleanPts.length - 2, 1);
      }

      for (var j = 0; j < cleanPts.length - 1; j++) {
        var segStart = cleanPts[j];
        var segLen = cleanPts[j + 1] - segStart;
        var widths = splitSpan(segLen, 200, 800);
        var sx = segStart;
        widths.forEach(function(sw) {
          result.push({ id: uid(), type: upTier, width: sw, t: sx, note: "" });
          sx += sw;
        });
      }
    }

    function pickDryerPlacement(gs, ge, sinkZ) {
      var gLen = ge - gs;
      if (gLen < 500) return null;
      var prefOrder;
      var reqNum = Number(dryerSpec);
      if (isStandardDryerSize(reqNum)) {
        prefOrder = [reqNum].concat(DRYER_SIZES.filter(function(s) { return s !== reqNum; }).sort(function(a, b) { return Math.abs(a - reqNum) - Math.abs(b - reqNum); }));
      } else {
        var sinkW = Math.round(sinkZ[1] - sinkZ[0]);
        prefOrder = [600, 700, 800, 500, 900];
        if (isStandardDryerSize(sinkW)) {
          prefOrder = [sinkW].concat(prefOrder.filter(function(s) { return s !== sinkW; }));
        }
      }
      var fitting = prefOrder.filter(function(s) { return s <= gLen; });
      if (!fitting.length) return null;

      var sinkMid = (sinkZ[0] + sinkZ[1]) / 2;
      var bestFallback = null;
      for (var ci = 0; ci < fitting.length; ci++) {
        var dw = fitting[ci];
        var dStart;
        // Если мойка совпадает с началом пролёта (напр. угол 600..1000 при gs=340 или база мойки) — прижимаем ровно к шву или к gs
        if (Math.abs(sinkZ[0] - gs) <= 280) {
          dStart = gs;
        } else if (sinkZ[0] >= gs && sinkZ[0] + dw <= ge) {
          dStart = sinkZ[0];
        } else {
          dStart = Math.round((sinkMid - dw / 2) / 10) * 10;
        }
        dStart = Math.max(gs, Math.min(ge - dw, dStart));
        if (dStart - gs > 0 && dStart - gs < 220) dStart = gs;
        if (ge - (dStart + dw) > 0 && ge - (dStart + dw) < 220) dStart = ge - dw;
        var lRem = dStart - gs;
        var rRem = ge - (dStart + dw);
        var cleanL = (lRem === 0 || lRem >= 220);
        var cleanR = (rRem === 0 || rRem >= 220);
        var cand = { w: dw, t: dStart };
        if (!bestFallback) bestFallback = cand;
        if (cleanL && cleanR) return cand;
      }
      return bestFallback;
    }

    var result = [];

    freeRanges.forEach(function(range) {
      var rStart = range[0], rEnd = range[1];
      if (rEnd - rStart < 100) return;

      // Выделяем вытяжки, которые целиком попадают в этот интервал
      var localHoods = hoods.filter(function(h) { return h.t0 >= rStart && h.t1 <= rEnd; }).sort(function(a, b) { return a.t0 - b.t0; });
      // Если вытяжка накладывается на верхний угловой глухой участок — предупредим
      hoods.forEach(function(h) {
        if (h.t0 < rStart && h.t1 > rStart && rStart === D_UP) {
          warnings.push({ level: "warn", text: "Варочная на стене " + wallLabelRu(wallKey) + " близко к углу (" + h.t0 + " мм) — проверьте вытяжку относительно глубины верха 340 мм." });
        }
      });

      var subGaps = [];
      var p = rStart;
      localHoods.forEach(function(h) {
        if (h.t0 > p) subGaps.push([p, h.t0]);
        result.push({ id: uid(), type: upTier, width: h.w, t: h.t0, note: "вытяжка" });
        p = h.t1;
      });
      if (p < rEnd) subGaps.push([p, rEnd]);

      subGaps.forEach(function(gap) {
        var gs = gap[0], ge = gap[1];
        var gLen = ge - gs;
        if (gLen <= 0) return;

        // Если этот участок начинается от угла t=0 на стене-владельце верхнего угла — ставим ВЕРХНИЙ УГЛОВОЙ ШКАФ!
        if (isUpCornerOwner && gs === 0) {
          var reqUpCs = (wallKey === "C") ? (Number(opts.upperCornerSizeC) || 0) : (Number(opts.upperCornerSize) || 0);
          var upCs;
          if (reqUpCs >= 500) {
            upCs = Math.min(gLen, Math.min(1400, Math.round(reqUpCs)));
            if (reqUpCs > gLen) {
              warnings.push({ level: "warn", text: "Верхний угловой шкаф на стене " + wallLabelRu(wallKey) + " ограничен свободным участком " + gLen + " мм (задано " + reqUpCs + " мм)." });
            }
          } else if (gLen <= 1000) {
            upCs = gLen;
          } else {
            var candidates = lowerSeams.filter(function(sm) { return sm >= 640 && sm <= 1000 && (ge - sm) >= 200; });
            if (candidates.length) {
              candidates.sort(function(a, b) { return Math.abs(a - 860) - Math.abs(b - 860); });
              upCs = candidates[0];
            } else {
              if (gLen >= 1140 && gLen - 840 >= 300) upCs = 840;
              else if (gLen >= 1100 && gLen - 800 >= 300) upCs = 800;
              else upCs = Math.min(900, Math.max(640, gLen - 300));
            }
          }
          var doorW = upCs - D_UP;
          if (doorW < 280) {
            warnings.push({ level: "warn", text: "Узкая дверца верхнего углового шкафа (" + doorW + " мм) на стене " + wallLabelRu(wallKey) + " при общей ширине " + upCs + " мм (глухая часть 340 мм)." });
          }
          // Сушка ставится только в прямой модуль ровного размера (500–900), а угловой остаётся «угол»
          result.push({ id: uid(), type: upCornerType, width: upCs, t: 0, note: "угол" });
          gs = upCs;
          gLen = ge - gs;
          if (gLen <= 0) return;
        }

        // В П-образной кухне: если стена А владеет верхним углом со стороны стены В (t = len)
        if (isEndCornerOwnerA && ge === len && gLen > 0) {
          var reqUpCs2 = Number(opts.upperCornerSizeC) || 0;
          var upCs2;
          if (reqUpCs2 >= 500) {
            upCs2 = Math.min(gLen, Math.min(1400, Math.round(reqUpCs2)));
            if (reqUpCs2 > gLen) {
              warnings.push({ level: "warn", text: "Верхний угловой шкаф А–В ограничен свободным участком " + gLen + " мм (задано " + reqUpCs2 + " мм)." });
            }
          } else if (gLen <= 1000) {
            upCs2 = gLen;
          } else {
            var cand2 = lowerSeams.filter(function(sm) { var w2 = len - sm; return w2 >= 640 && w2 <= 1000 && (sm - gs) >= 200; });
            if (cand2.length) {
              cand2.sort(function(a, b) { return Math.abs((len - a) - 860) - Math.abs((len - b) - 860); });
              upCs2 = len - cand2[0];
            } else {
              if (gLen >= 1140 && gLen - 840 >= 300) upCs2 = 840;
              else if (gLen >= 1100 && gLen - 800 >= 300) upCs2 = 800;
              else upCs2 = Math.min(900, Math.max(640, gLen - 300));
            }
          }
          var doorW2 = upCs2 - D_UP;
          if (doorW2 < 280) {
            warnings.push({ level: "warn", text: "Узкая дверца верхнего углового шкафа А–В (" + doorW2 + " мм) при общей ширине " + upCs2 + " мм." });
          }
          result.push({ id: uid(), type: upCornerType, width: upCs2, t: len - upCs2, atEnd: true, note: "угол" });
          ge = len - upCs2;
          gLen = ge - gs;
          if (gLen <= 0) return;
        }

        // Проверяем, нужно ли поставить на этом прямом участке верхний модуль с сушкой РОВНОГО размера (500/600/700/800/900)
        if (wantDryer && !dryerPlaced && gLen >= 500) {
          var hitSink = sinkZones.find(function(z) { return z[0] <= ge + 300 && z[1] >= gs - 300; });
          if (hitSink) {
            var dp = pickDryerPlacement(gs, ge, hitSink);
            if (dp) {
              if (dp.t > gs) fillStraightSpan(gs, dp.t);
              result.push({ id: uid(), type: upTier, width: dp.w, t: dp.t, note: "сушка" });
              if (dp.t + dp.w < ge) fillStraightSpan(dp.t + dp.w, ge);
              dryerPlaced = true;
              return;
            }
          }
        }

        fillStraightSpan(gs, ge);
      });
    });

    if (wantDryer && !dryerPlaced) {
      warnings.push({ level: "warn", text: "Стена " + wallLabelRu(wallKey) + ": рядом с мойкой нет прямого верхнего участка ≥ 500 мм под стандартную сушку (500–900 мм) — можно добавить сушку в нижний ящик." });
    }

    wallGaps.forEach(function(g) {
      if (g.kind !== "window") return;
      hoods.forEach(function(h) {
        if (h.t0 < g.t1 && h.t1 > g.t0) {
          warnings.push({ level: "warn", text: "Стена " + wallLabelRu(wallKey) + ": варочная панель попадает в зону окна (" + g.t0 + "–" + g.t1 + " мм) — верхний шкаф с вытяжкой здесь не ставится." });
        }
      });
    });
    result.sort(function(a, b) { return a.t - b.t; });
    return result;
  }

  /* =====================================================================
     АВТОРАССТАНОВКА ВСЕЙ КУХНИ ПО РАЗМЕРАМ И ТЕХНИКЕ
     ВНИМАНИЕ: modsA / modsB хранятся В ПОРЯДКЕ ОТ УГЛА (t = res) К КРАЮ (t = len)!
     ===================================================================== */
  function autoBuildKitchen(k) {
    normalizeKitchen(k);
    var isU = k.layout === "U";
    var isL = k.layout === "L" || isU;
    var wA = Math.max(600, Number(k.wallA) || 1800);
    var wB = isL ? Math.max(600, Number(k.wallB) || 1550) : 0;
    var wC = isU ? Math.max(600, Number(k.wallC) || 2000) : 0;
    var cs = Number(k.cornerSize) || 1000;
    var csC = Number(k.cornerSizeC) || 1000;
    var lowerOwner = isL ? (k.cornerOwner || "B") : null;
    var upperCornerOwner = isL ? (lowerOwner === "B" ? "A" : "B") : null;
    var lowerOwnerC = isU ? (k.cornerOwnerC || "C") : null;
    var upperCornerOwnerC = isU ? (lowerOwnerC === "C" ? "A" : "C") : null;
    var hi = heightInfo(k);
    var ap = k.appliances || defaultAppliances();
    var warnings = [];

    var resA = isL ? (lowerOwner === "A" ? cs : D_LOW) : 0;
    var resA2 = isU ? (lowerOwnerC === "A" ? csC : D_LOW) : 0;
    var resB = isL ? (lowerOwner === "B" ? cs : D_LOW) : 0;
    var resC = isU ? (lowerOwnerC === "C" ? csC : D_LOW) : 0;
    if (isU && resA + resA2 > wA) {
      warnings.push({ level: "err", text: "Стена А (" + wA + " мм) меньше суммы двух углов (" + (resA + resA2) + " мм) — увеличьте стену А или перенесите двери углов на Б и В." });
    }
    if (isL && (cs - D_LOW) < 250) {
      warnings.push({ level: "warn", text: "Узкая дверца нижнего углового модуля А–Б (" + (cs - D_LOW) + " мм) при общей ширине " + cs + " мм (глухая часть 600 мм)." });
    }
    if (isU && (csC - D_LOW) < 250) {
      warnings.push({ level: "warn", text: "Узкая дверца нижнего углового модуля А–В (" + (csC - D_LOW) + " мм) при общей ширине " + csC + " мм (глухая часть 600 мм)." });
    }
    var avail = {
      A: Math.max(0, wA - resA - resA2),
      B: isL ? Math.max(0, wB - resB) : 0,
      C: isU ? Math.max(0, wC - resC) : 0
    };
    var activeWalls = isU ? ["A", "B", "C"] : (isL ? ["A", "B"] : ["A"]);
    var rem = { A: avail.A, B: avail.B, C: avail.C };
    var placedByWall = { A: [], B: [], C: [] };
    var lastMoved = k._lastMovedAp || "";

    // Ориентир раковины (угловая мойка не отнимает доп. длину от rem)
    var sinkInCorner1 = isL && ap.sinkPos === "corner";
    var sinkInCorner2 = isU && ap.sinkPos === "cornerC";
    var sinkInCorner = sinkInCorner1 || sinkInCorner2;
    var sinkWall = sinkInCorner1 ? lowerOwner : (sinkInCorner2 ? lowerOwnerC : (activeWalls.indexOf(ap.sinkPos) >= 0 ? ap.sinkPos : "A"));

    var bottleSpec = ap.bottle || "none";
    var bottleList = [];
    if (bottleSpec === "150") bottleList = [150];
    else if (bottleSpec === "200") bottleList = [200];
    else if (bottleSpec === "300") bottleList = [300];
    else if (bottleSpec === "2x150") bottleList = [150, 150];
    else if (bottleSpec === "2x200") bottleList = [200, 200];
    else if (bottleSpec === "2x300") bottleList = [300, 300];

    // 1. Формируем единый список обязательных модулей (приоритет: только что перемещённый -> явно закреплённые -> авто!)
    var reqs = [];
    if (ap.fridge === "builtin") {
      reqs.push({
        key: "fridge", cat: "tall", width: 600, minW: 600, label: "Встроенный хол-к XL",
        pref: ap.fridgeWall || "auto", wallProp: "fridgeWall",
        makeMod: function() { return { id: uid(), type: "xl", width: 600, xlOpening: ap.xlOpening || "handles" }; }
      });
    } else if (ap.fridge === "freestanding") {
      var fwMm = Math.max(450, Number(ap.fridgeW) || 600);
      var fhMm = Math.max(1200, Number(ap.fridgeH) || 2000);
      var fSidesSpec = ap.fridgeSides || "none";
      var fSideT = getFridgeSideThickness(k);
      var fOccW = fwMm + countFridgeSides(fSidesSpec) * fSideT;
      reqs.push({
        key: "fridge", cat: "tall", width: fOccW, minW: fOccW,
        label: "Холодильник" + (fOccW > fwMm ? (" + бок. " + fOccW) : ""),
        pref: ap.fridgeWall || "auto", wallProp: "fridgeWall",
        makeMod: function() { return { id: uid(), type: "fridge", width: fwMm, height: fhMm, fridgeSides: fSidesSpec, hasUpper: ap.fridgeUpper !== false }; }
      });
    }
    if (ap.penalOven) {
      reqs.push({
        key: "penalOven", cat: "tall", width: 600, minW: 600,
        label: (ap.penalHasMw !== false) ? "Пенал ДХ+СВ" : "Пенал с духовкой",
        pref: ap.penalWall || "auto", wallProp: "penalWall",
        makeMod: function() { return { id: uid(), type: "penal", width: 600, penalLower: ap.penalLower || "1drawer", hasMw: ap.penalHasMw !== false }; }
      });
    }
    if (ap.penalStorage) {
      reqs.push({
        key: "penalStorage", cat: "tall", width: 600, minW: 600,
        label: ap.penalStorageGlass === "glass" ? "Стеклянный пенал 600" : "Пенал 600",
        pref: ap.penalStorageWall || "auto", wallProp: "penalStorageWall",
        makeMod: function() { return { id: uid(), type: "penalG", width: 600, penalGlass: ap.penalStorageGlass || "solid", glassLed: ap.penalStorageLed || "none", shelves: 5 }; }
      });
    }
    if (ap.penalGlassSide) {
      var sgD = Math.max(200, Math.min(400, Number(ap.penalGlassSideDepth) || 300));
      var sgOr = (ap.penalGlassSideOrient === "front") ? "front" : "side";
      var sgW = Math.max(250, Math.min(600, Number(ap.penalGlassSideWidth) || 400));
      var sgOcc = (sgOr === "front") ? sgW : sgD;
      reqs.push({
        key: "penalGlassSide", cat: "tall_end", width: sgOcc, minW: sgOcc,
        label: "Боковой стекл. пенал (" + (sgOr === "front" ? ("ш." + sgW + "×гл." + sgD) : (sgD + " мм")) + ")",
        pref: ap.penalGlassSideWall || "auto", wallProp: "penalGlassSideWall",
        makeMod: function() { return { id: uid(), type: "penalGlassSide", width: sgOcc, depth: sgD, orient: sgOr, glassLed: ap.penalGlassSideLed || "vertical", shelves: Math.max(1, Math.min(10, Number(ap.penalGlassSideShelves) || 5)) }; }
      });
    }
    if (!sinkInCorner) {
      reqs.push({
        key: "sink", cat: "sink", width: 600, minW: 450, label: "База мойки",
        pref: sinkWall, wallProp: "sinkPos",
        makeMod: function(actualW) { return { id: uid(), type: "base", width: actualW || 600, note: "мойка" }; }
      });
    }
    var dwW = Number(ap.dw) || 0;
    if (dwW > 0) {
      reqs.push({
        key: "dw", cat: "dw", width: dwW, minW: dwW, label: "ПММ " + dwW,
        pref: ap.dwWall || "auto", wallProp: "dwWall",
        makeMod: function() { return { id: uid(), type: "dw", width: dwW }; }
      });
    }
    var washModeA = (Number(ap.washer) === 2) ? 2 : ((Number(ap.washer) > 0 || ap.washer === true) ? 1 : 0);
    if (washModeA > 0) {
      var washW = Math.max(500, Math.min(1000, Math.round(Number(ap.washerW) || 650)));
      var washNoFacA = (washModeA === 2);
      reqs.push({
        key: "washer", cat: "washer", width: washW, minW: Math.min(500, washW), label: "Стиральная машина " + washW + (washNoFacA ? " (без фас.)" : ""),
        pref: ap.washerWall || "auto", wallProp: "washerWall",
        makeMod: function() { return { id: uid(), type: "washer", width: washW, doors: washNoFacA ? 0 : 2, noFacade: washNoFacA }; }
      });
    }
    if (ap.cooktop) {
      var cW = Number(ap.cooktopW) || 600;
      var cType = ap.penalOven ? "cooktop" : "oven";
      reqs.push({
        key: "cooktop", cat: "cook", width: cW, minW: cW, label: "Варочная " + cW,
        pref: ap.cooktopWall || "auto", wallProp: "cooktopWall",
        makeMod: function() {
          var cm = { id: uid(), type: cType, width: cW };
          if (cType === "oven") cm.ovenDrawer = ap.ovenDrawer || "bottom";
          return cm;
        }
      });
    }

    reqs.forEach(function(r, idx) {
      r.order = idx;
      r.isExplicit = (activeWalls.indexOf(r.pref) >= 0);
      r.priority = (r.key === lastMoved && r.isExplicit) ? 0 : (r.isExplicit ? 1 : 2);
    });
    reqs.sort(function(a, b) {
      if (a.priority !== b.priority) return a.priority - b.priority;
      return a.order - b.order;
    });

    function chooseAutoWall(req) {
      if (!isL) return "A";
      if (req.cat === "dw" || req.cat === "washer") {
        if (rem[sinkWall] >= req.width) return sinkWall;
      } else if (req.cat === "cook") {
        var nonSinks = activeWalls.filter(function(x) { return x !== sinkWall; }).sort(function(x, y) { return rem[y] - rem[x]; });
        if (nonSinks.length && rem[nonSinks[0]] >= req.width) return nonSinks[0];
      } else if (req.cat === "tall_end") {
        for (var ti = 0; ti < activeWalls.length; ti++) {
          var twk = activeWalls[ti];
          if (placedByWall[twk].some(function(p) { return p.cat === "tall"; }) && rem[twk] >= req.width) return twk;
        }
      } else if (req.cat === "tall" && isU) {
        var wings = ["B", "C"].sort(function(x, y) { return rem[y] - rem[x]; });
        if (rem[wings[0]] >= req.width) return wings[0];
      }
      var byRem = activeWalls.slice().sort(function(x, y) { return rem[y] - rem[x]; });
      return byRem[0];
    }

    // Попытка вытеснить ранее размещённые модули с целевой стены на другую свободную стену, если пользователь явно выбрал эту стену!
    function tryDisplaceOnWall(targetWall, needExtra, incomingReq) {
      var candList = placedByWall[targetWall].filter(function(p) {
        return p.key !== lastMoved && p.key !== incomingReq.key;
      });
      candList.sort(function(a, b) {
        if (a.isExplicit !== b.isExplicit) return a.isExplicit ? 1 : -1;
        return b.usedW - a.usedW;
      });
      var simRem = { A: rem.A, B: rem.B, C: rem.C };
      var moves = [];
      var freed = 0;
      for (var ci = 0; ci < candList.length && freed < needExtra; ci++) {
        var item = candList[ci];
        var dests = activeWalls.filter(function(x) { return x !== targetWall && simRem[x] >= item.usedW; })
          .sort(function(x, y) { return simRem[y] - simRem[x]; });
        if (!dests.length) continue;
        var dest = dests[0];
        simRem[dest] -= item.usedW;
        simRem[targetWall] += item.usedW;
        freed += item.usedW;
        moves.push({ item: item, dest: dest });
      }
      if (freed < needExtra) return false;
      moves.forEach(function(mv) {
        var idxOld = placedByWall[targetWall].indexOf(mv.item);
        if (idxOld >= 0) placedByWall[targetWall].splice(idxOld, 1);
        rem[targetWall] += mv.item.usedW;
        mv.item.wall = mv.dest;
        placedByWall[mv.dest].push(mv.item);
        rem[mv.dest] -= mv.item.usedW;
        if (mv.item.isExplicit && mv.item.wallProp && ap[mv.item.wallProp] !== undefined) {
          ap[mv.item.wallProp] = mv.dest;
        }
        warnings.push({ level: "warn", text: mv.item.label + " автоматически перенесён(а) на стену " + wallLabelRu(mv.dest) + " — освобождено место для «" + incomingReq.label + "» на стене " + wallLabelRu(targetWall) + "." });
      });
      return true;
    }

    function placeReq(req) {
      var target = req.isExplicit ? req.pref : chooseAutoWall(req);
      var fitW = req.width;

      if (rem[target] < fitW && req.minW < req.width && rem[target] >= req.minW) {
        fitW = rem[target];
      }
      if (rem[target] >= fitW) {
        req.wall = target;
        req.usedW = fitW;
        placedByWall[target].push(req);
        rem[target] -= fitW;
        return;
      }

      if (req.isExplicit && avail[target] >= req.minW) {
        var need = req.width - rem[target];
        if (tryDisplaceOnWall(target, need, req)) {
          fitW = Math.min(req.width, rem[target]);
          req.wall = target;
          req.usedW = fitW;
          placedByWall[target].push(req);
          rem[target] -= fitW;
          return;
        }
      }

      var others = activeWalls.filter(function(x) { return x !== target; }).sort(function(x, y) { return rem[y] - rem[x]; });
      for (var oi = 0; oi < others.length; oi++) {
        var ot = others[oi];
        if (rem[ot] >= req.minW) {
          fitW = Math.min(req.width, rem[ot]);
          req.wall = ot;
          req.usedW = fitW;
          placedByWall[ot].push(req);
          rem[ot] -= fitW;
          if (req.isExplicit) {
            if (avail[target] < req.minW) {
              warnings.push({ level: "warn", text: req.label + " (" + req.width + " мм) не помещается на стене " + wallLabelRu(target) + " (свободно " + avail[target] + " мм с учётом угла) — перенесён на стену " + wallLabelRu(ot) + "." });
            } else {
              warnings.push({ level: "warn", text: req.label + " (" + req.width + " мм) перенесён на стену " + wallLabelRu(ot) + " — на стене " + wallLabelRu(target) + " нет свободного места." });
            }
          }
          return;
        }
      }

      if (req.cat === "sink" && isL) {
        sinkInCorner1 = true;
        sinkInCorner = true;
        sinkWall = lowerOwner;
        warnings.push({ level: "warn", text: "На выбранной стене мало места под отдельную базу мойки — мойка привязана к угловому модулю А–Б." });
      } else {
        warnings.push({ level: "err", text: "Не хватает длины стен для модуля «" + req.label + "» (" + req.width + " мм)." });
      }
    }

    reqs.forEach(placeReq);

    var talls = { A: [], B: [], C: [] };
    var tallEnds = { A: [], B: [], C: [] };
    var sinkBase = { A: null, B: null, C: null };
    var dwMod = { A: null, B: null, C: null };
    var washerMod = { A: null, B: null, C: null };
    var cookGroup = { A: [], B: [], C: [] };

    activeWalls.forEach(function(wk) {
      placedByWall[wk].forEach(function(r) {
        var mod = r.makeMod(r.usedW);
        if (r.cat === "tall") talls[wk].push(mod);
        else if (r.cat === "tall_end") tallEnds[wk].push(mod);
        else if (r.cat === "sink") { sinkBase[wk] = mod; sinkWall = wk; }
        else if (r.cat === "dw") dwMod[wk] = mod;
        else if (r.cat === "washer") washerMod[wk] = mod;
        else if (r.cat === "cook") {
          var placedB = [];
          bottleList.forEach(function(bw) {
            if (rem[wk] >= bw) { rem[wk] -= bw; placedB.push({ id: uid(), type: "bottle", width: bw }); }
            else warnings.push({ level: "warn", text: "Бутылочница " + bw + " мм не поместилась рядом с варочной." });
          });
          if (placedB.length === 1) {
            if (talls[wk].length || tallEnds[wk].length) cookGroup[wk] = [mod, placedB[0]];
            else cookGroup[wk] = [placedB[0], mod];
          } else if (placedB.length === 2) {
            cookGroup[wk] = [placedB[0], mod, placedB[1]];
          } else {
            cookGroup[wk] = [mod];
          }
        }
      });
      tallEnds[wk].forEach(function(te) { talls[wk].push(te); });
    });

    if (!ap.cooktop && bottleList.length) {
      var bWall = activeWalls.slice().sort(function(x, y) { return rem[y] - rem[x]; })[0];
      bottleList.forEach(function(bw) {
        if (rem[bWall] >= bw) { rem[bWall] -= bw; cookGroup[bWall].push({ id: uid(), type: "bottle", width: bw }); }
      });
    }

    function assembleWall(wKey) {
      var seq = [];
      if (sinkBase[wKey]) seq.push(sinkBase[wKey]);
      if (dwMod[wKey]) seq.push(dwMod[wKey]);
      if (washerMod[wKey]) seq.push(washerMod[wKey]);

      var fillerWidths = splitSpan(rem[wKey], 200, 800);
      var fillers = fillerWidths.map(function(fw) {
        return { id: uid(), type: fw < 200 ? "dobor" : "base", width: fw };
      });

      if (cookGroup[wKey].length) {
        if (fillers.length >= 2 && talls[wKey].length > 0) {
          var before = fillers.shift();
          var after = fillers.pop();
          seq.push(before);
          fillers.forEach(function(f) { seq.push(f); });
          cookGroup[wKey].forEach(function(cm) { seq.push(cm); });
          seq.push(after);
        } else if (fillers.length >= 1) {
          fillers.forEach(function(f) { seq.push(f); });
          cookGroup[wKey].forEach(function(cm) { seq.push(cm); });
        } else {
          cookGroup[wKey].forEach(function(cm) { seq.push(cm); });
        }
      } else {
        fillers.forEach(function(f) { seq.push(f); });
      }

      talls[wKey].forEach(function(tm) { seq.push(tm); });
      return seq;
    }

    k.modsA = assembleWall("A");
    k.modsB = isL ? assembleWall("B") : [];
    k.modsC = isU ? assembleWall("C") : [];

    assignDefaultDrawers(k, true);
    hi = heightInfo(k);

    var fSideTAuto = getFridgeSideThickness(k);
    var lowItemsA = buildLowItems(k.modsA, wA, isL, resA, lowerOwner === "A", sinkInCorner1 && lowerOwner === "A", fSideTAuto, isU, resA2, lowerOwnerC === "A", sinkInCorner2 && lowerOwnerC === "A");
    var lowItemsB = isL ? buildLowItems(k.modsB, wB, true, resB, lowerOwner === "B", sinkInCorner1 && lowerOwner === "B", fSideTAuto) : [];
    var lowItemsC = isU ? buildLowItems(k.modsC, wC, true, resC, lowerOwnerC === "C", sinkInCorner2 && lowerOwnerC === "C", fSideTAuto) : [];

    var upFlags = resolveUpperFlags(k.layout, ap.upperMode);
    var effC = computeEffectiveUpperCorners(k, isL, isU, wA, wB, wC, upFlags);
    var udMode = ap.upperDryer || "none";
    var ucs1 = Number(k.upperCornerSize) || 0;
    var ucs2 = Number(k.upperCornerSizeC) || 0;
    var uOptsA = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsA, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };
    var uOptsB = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsB, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };
    var uOptsC = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsC, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };

    k.uppersA = buildUppersForWall("A", wA, lowItemsA, isL, lowerOwner, upperCornerOwner, upFlags.A, upFlags.B, hi, warnings, uOptsA);
    k.uppersB = isL ? buildUppersForWall("B", wB, lowItemsB, true, lowerOwner, upperCornerOwner, upFlags.A, upFlags.B, hi, warnings, uOptsB) : [];
    k.uppersC = isU ? buildUppersForWall("C", wC, lowItemsC, true, lowerOwnerC, upperCornerOwnerC, upFlags.A, upFlags.B, hi, warnings, uOptsC) : [];

    var checkPairs = [["A", lowItemsA]];
    if (isL) checkPairs.push(["B", lowItemsB]);
    if (isU) checkPairs.push(["C", lowItemsC]);

    checkPairs.forEach(function(pair) {
      var lbl = wallLabelRu(pair[0]);
      var arr = pair[1];
      for (var i = 0; i < arr.length - 1; i++) {
        var a = arr[i], b = arr[i + 1];
        if (a.kind === "mod" && b.kind === "mod") {
          var ma = MODULE_TYPES[a.mod.type], mb = MODULE_TYPES[b.mod.type];
          if ((ma.hood && mb.isTall) || (mb.hood && ma.isTall)) {
            warnings.push({ level: "warn", text: "Стена " + lbl + ": варочная стоит вплотную к высокому шкафу/холодильнику — желателен буфер 200–300 мм." });
          }
        }
      }
      arr.forEach(function(it) {
        if (it.kind === "mod" && it.mod.type === "dobor" && it.w >= 100) {
          var hint = (it.w >= 140 && it.w <= 220)
            ? "можно заменить на бутылочницу " + (it.w <= 175 ? "150" : "200") + " мм (кнопка в ручной корректировке) или расширить соседнюю базу."
            : "можно расширить соседнюю базу, бутылочницу или добавить узкую секцию.";
          warnings.push({ level: "warn", text: "Стена " + lbl + ": остаток " + it.w + " мм (добор) — " + hint });
        }
      });
    });

    k.autoWarnings = warnings;
  }

  // Умный перенос модуля между стенами (А ↔ Б ↔ В) в ручной корректировке:
  // если на целевой стене всё занято, автоматически освобождает место за счёт доборов/баз или меняет местами с модулем на целевой стене!
  function moveModToWall(k, fromWall, idx, toWall) {
    normalizeKitchen(k);
    if (fromWall === toWall) return false;
    var lay = computeLayout(k);
    var wFrom = fromWall === "B" ? lay.wallB : (fromWall === "C" ? lay.wallC : lay.wallA);
    var wTo = toWall === "B" ? lay.wallB : (toWall === "C" ? lay.wallC : lay.wallA);
    if (!wFrom || !wTo) return false;

    var modsFrom = getModsByWall(k, fromWall);
    var modsTo = getModsByWall(k, toWall);
    if (idx < 0 || idx >= modsFrom.length) return false;

    var frSideT = getFridgeSideThickness(k);
    var availFrom = Math.max(0, wFrom.len - wFrom.reserve - (wFrom.reserve2 || 0));
    var availTo = Math.max(0, wTo.len - wTo.reserve - (wTo.reserve2 || 0));
    var mod = modsFrom[idx];
    var wM = getModWallWidth(mod, frSideT);
    var modLbl = (MODULE_TYPES[mod.type] ? MODULE_TYPES[mod.type].short : mod.type) + " " + wM;

    if (wM > availTo) {
      toast(modLbl + " мм не помещается на стену " + wallLabelRu(toWall) + " (свободно " + availTo + " мм — проверьте угол)");
      return false;
    }

    function sumW(list) {
      return list.reduce(function(s, it) { return s + getModWallWidth(it, frSideT); }, 0);
    }

    function freeFromFillers(list, needMm) {
      var need = needMm;
      if (need > 0) {
        var exactIdx = list.findIndex(function(m) {
          return (m.type === "dobor" || (m.type === "base" && m.note !== "мойка")) && getModWallWidth(m, frSideT) === need;
        });
        if (exactIdx >= 0) {
          list.splice(exactIdx, 1);
          return 0;
        }
      }
      for (var i = list.length - 1; i >= 0 && need > 0; i--) {
        if (list[i].type === "dobor") {
          var dw = Number(list[i].width) || 0;
          if (dw <= need) { need -= dw; list.splice(i, 1); }
          else { list[i].width = dw - need; need = 0; }
        }
      }
      [0, 1].forEach(function(pass) {
        for (var j = list.length - 1; j >= 0 && need > 0; j--) {
          var m = list[j];
          if (m.type !== "base" || m.note === "мойка") continue;
          var hasDr = Number(m.drawers) > 0;
          if (pass === 0 && hasDr) continue;
          var bw = Number(m.width) || 0;
          if (bw - need >= 200) {
            m.width = bw - need;
            need = 0;
          } else {
            need -= bw;
            list.splice(j, 1);
          }
        }
      });
      return Math.max(0, need);
    }

    function rebalanceWall(list, availMm) {
      var remMm = availMm - sumW(list);
      if (remMm <= 0) return;
      var expandBase = list.find(function(m) {
        return m.type === "base" && m.note !== "мойка" && (Number(m.width) || 0) + remMm <= 800;
      });
      if (expandBase) {
        expandBase.width = (Number(expandBase.width) || 0) + remMm;
        return;
      }
      var chunks = splitSpan(remMm, 200, 800);
      var firstTallIdx = list.findIndex(function(m) { return MODULE_TYPES[m.type] && MODULE_TYPES[m.type].isTall; });
      var insertPos = firstTallIdx >= 0 ? firstTallIdx : list.length;
      chunks.forEach(function(cw) {
        list.splice(insertPos++, 0, { id: uid(), type: cw < 200 ? "dobor" : "base", width: cw, drawers: 0 });
      });
    }

    modsFrom.splice(idx, 1);
    var needTo = Math.max(0, wM - (availTo - sumW(modsTo)));
    var swappedNames = [];

    if (needTo > 0) {
      needTo = freeFromFillers(modsTo, needTo);
    }

    if (needTo > 0) {
      var swapPriority = { base: 1, bottle: 2, dw: 3, washer: 3, cooktop: 4, oven: 4, penalG: 5, penal: 5, penalGlassSide: 5, fridge: 6, xl: 6 };
      var guard = 0;
      while (needTo > 0 && guard++ < 10) {
        var freeFromNow = availFrom - sumW(modsFrom);
        var cands = modsTo.map(function(m, mi) { return { m: m, mi: mi, w: getModWallWidth(m, frSideT) }; })
          .sort(function(a, b) {
            var pa = swapPriority[a.m.type] || 9;
            var pb = swapPriority[b.m.type] || 9;
            if (pa !== pb) return pa - pb;
            return Math.abs(a.w - needTo) - Math.abs(b.w - needTo);
          });
        var chosen = cands.find(function(c) { return c.w <= freeFromNow; });
        if (!chosen && cands.length) {
          var smallest = cands[0];
          if (smallest.w <= availFrom) {
            var needOnFrom = Math.max(0, smallest.w - freeFromNow);
            var remFromNeed = freeFromFillers(modsFrom, needOnFrom);
            if (remFromNeed === 0 && (availFrom - sumW(modsFrom)) >= smallest.w) {
              chosen = smallest;
            }
          }
        }
        if (!chosen) break;
        modsTo.splice(chosen.mi, 1);
        var isTallSw = MODULE_TYPES[chosen.m.type] && MODULE_TYPES[chosen.m.type].isTall;
        if (isTallSw) {
          modsFrom.push(chosen.m);
        } else {
          var ftFrom = modsFrom.findIndex(function(m) { return MODULE_TYPES[m.type] && MODULE_TYPES[m.type].isTall; });
          modsFrom.splice(ftFrom >= 0 ? ftFrom : modsFrom.length, 0, chosen.m);
        }
        swappedNames.push((MODULE_TYPES[chosen.m.type] ? MODULE_TYPES[chosen.m.type].short : chosen.m.type) + " " + chosen.w);
        needTo = Math.max(0, wM - (availTo - sumW(modsTo)));
      }
    }

    var isTallMod = MODULE_TYPES[mod.type] && MODULE_TYPES[mod.type].isTall;
    if (isTallMod) {
      modsTo.push(mod);
    } else {
      var ftTo = modsTo.findIndex(function(m) { return MODULE_TYPES[m.type] && MODULE_TYPES[m.type].isTall; });
      if (mod.type === "dw" || mod.type === "washer") modsTo.unshift(mod);
      else modsTo.splice(ftTo >= 0 ? ftTo : modsTo.length, 0, mod);
    }

    rebalanceWall(modsTo, availTo);
    rebalanceWall(modsFrom, availFrom);

    k.drawers = sumModuleDrawers(k);
    k._manualEdited = true;
    rebuildUppersOnly(k);
    renderKitchen();

    var msg = modLbl + " → стена " + wallLabelRu(toWall);
    if (swappedNames.length) msg += " (обмен: " + swappedNames.join(", ") + " → стена " + wallLabelRu(fromWall) + ")";
    toast(msg);
    return true;
  }

  function buildLowItems(mods, len, isL, reserve, isOwner, sinkHere, fridgeSideThick, hasEndCorner, reserve2, isOwner2, sinkHere2) {
    var items = [];
    var t = 0;
    if (isL && reserve > 0) {
      items.push({ kind: "corner", cornerIdx: 1, t: 0, w: reserve, isOwner: isOwner, sinkHere: !!sinkHere });
      t = reserve;
    }
    (mods || []).forEach(function(m) {
      var w = getModWallWidth(m, fridgeSideThick);
      items.push({ kind: "mod", mod: m, t: t, w: w });
      t += w;
    });
    if (hasEndCorner && reserve2 > 0) {
      var c2Pos = Math.max(0, len - reserve2);
      var ovMm = Math.max(0, Math.round(t - c2Pos));
      items.push({ kind: "corner", cornerIdx: 2, atEnd: true, t: c2Pos, w: reserve2, isOwner: isOwner2, sinkHere: !!sinkHere2, overflowMm: ovMm });
    }
    return items;
  }

  /* =====================================================================
     ПЕРЕСБОРКА ВЕРХА ПО ТЕКУЩЕМУ НИЗУ (после ручных правок)
     ===================================================================== */
  function rebuildUppersOnly(k) {
    normalizeKitchen(k);
    var isU = k.layout === "U";
    var isL = k.layout === "L" || isU;
    var wA = Math.max(600, Number(k.wallA) || 1800);
    var wB = isL ? Math.max(600, Number(k.wallB) || 1550) : 0;
    var wC = isU ? Math.max(600, Number(k.wallC) || 2000) : 0;
    var cs = Number(k.cornerSize) || 1000;
    var csC = Number(k.cornerSizeC) || 1000;
    var lowerOwner = isL ? (k.cornerOwner || "B") : null;
    var upperCornerOwner = isL ? (lowerOwner === "B" ? "A" : "B") : null;
    var lowerOwnerC = isU ? (k.cornerOwnerC || "C") : null;
    var upperCornerOwnerC = isU ? (lowerOwnerC === "C" ? "A" : "C") : null;
    var hi = heightInfo(k);
    var ap = k.appliances || defaultAppliances();
    var resA = isL ? (lowerOwner === "A" ? cs : D_LOW) : 0;
    var resA2 = isU ? (lowerOwnerC === "A" ? csC : D_LOW) : 0;
    var resB = isL ? (lowerOwner === "B" ? cs : D_LOW) : 0;
    var resC = isU ? (lowerOwnerC === "C" ? csC : D_LOW) : 0;
    var sinkInCorner1 = isL && ap.sinkPos === "corner";
    var sinkInCorner2 = isU && ap.sinkPos === "cornerC";

    var fSideTRu = getFridgeSideThickness(k);
    var lowA = buildLowItems(k.modsA, wA, isL, resA, lowerOwner === "A", sinkInCorner1 && lowerOwner === "A", fSideTRu, isU, resA2, lowerOwnerC === "A", sinkInCorner2 && lowerOwnerC === "A");
    var lowB = isL ? buildLowItems(k.modsB, wB, true, resB, lowerOwner === "B", sinkInCorner1 && lowerOwner === "B", fSideTRu) : [];
    var lowC = isU ? buildLowItems(k.modsC, wC, true, resC, lowerOwnerC === "C", sinkInCorner2 && lowerOwnerC === "C", fSideTRu) : [];
    var warnings = [];

    var upFlags = resolveUpperFlags(k.layout, ap.upperMode);
    var effC = computeEffectiveUpperCorners(k, isL, isU, wA, wB, wC, upFlags);
    var udMode = ap.upperDryer || "none";
    var ucs1 = Number(k.upperCornerSize) || 0;
    var ucs2 = Number(k.upperCornerSizeC) || 0;
    var uOptsA = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsA, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };
    var uOptsB = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsB, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };
    var uOptsC = { isU: isU, hasUpC: upFlags.C, upperCornerOwnerC: upperCornerOwnerC, bothUpEff: effC.bothUp, bothUpACEff: effC.bothUpAC, wallGaps: effC.gapsC, upperDryer: udMode, upperCornerSize: ucs1, upperCornerSizeC: ucs2 };

    k.uppersA = buildUppersForWall("A", wA, lowA, isL, lowerOwner, upperCornerOwner, upFlags.A, upFlags.B, hi, warnings, uOptsA);
    k.uppersB = isL ? buildUppersForWall("B", wB, lowB, true, lowerOwner, upperCornerOwner, upFlags.A, upFlags.B, hi, warnings, uOptsB) : [];
    k.uppersC = isU ? buildUppersForWall("C", wC, lowC, true, lowerOwnerC, upperCornerOwnerC, upFlags.A, upFlags.B, hi, warnings, uOptsC) : [];
    k.autoWarnings = warnings;
  }

  /* =====================================================================
     ЕДИНАЯ МОДЕЛЬ РАСКЛАДКИ (для сметы, 2D-плана, 2D-развёрток и 3D)
     ===================================================================== */
  function computeLayout(k) {
    normalizeKitchen(k);
    var isU = k.layout === "U";
    var isL = k.layout === "L" || isU;
    var bRight = isL && ((k.wallBSide || "right") === "right");
    var wA = Math.max(600, Number(k.wallA) || 1800);
    var wB = isL ? Math.max(600, Number(k.wallB) || 1550) : 0;
    var wC = isU ? Math.max(600, Number(k.wallC) || 2000) : 0;
    var cs = Number(k.cornerSize) || 1000;
    var csC = Number(k.cornerSizeC) || 1000;
    var lowerOwner = isL ? (k.cornerOwner || "B") : null;
    var upperCornerOwner = isL ? (lowerOwner === "B" ? "A" : "B") : null;
    var lowerOwnerC = isU ? (k.cornerOwnerC || "C") : null;
    var upperCornerOwnerC = isU ? (lowerOwnerC === "C" ? "A" : "C") : null;
    var hi = heightInfo(k);
    var ap = k.appliances || defaultAppliances();
    var resA = isL ? (lowerOwner === "A" ? cs : D_LOW) : 0;
    var resA2 = isU ? (lowerOwnerC === "A" ? csC : D_LOW) : 0;
    var resB = isL ? (lowerOwner === "B" ? cs : D_LOW) : 0;
    var resC = isU ? (lowerOwnerC === "C" ? csC : D_LOW) : 0;
    var sinkInCorner1 = isL && ap.sinkPos === "corner";
    var sinkInCorner2 = isU && ap.sinkPos === "cornerC";

    var fSideTRu = getFridgeSideThickness(k);
    var lowA = buildLowItems(k.modsA, wA, isL, resA, lowerOwner === "A", sinkInCorner1 && lowerOwner === "A", fSideTRu, isU, resA2, lowerOwnerC === "A", sinkInCorner2 && lowerOwnerC === "A");
    var lowB = isL ? buildLowItems(k.modsB, wB, true, resB, lowerOwner === "B", sinkInCorner1 && lowerOwner === "B", fSideTRu) : [];
    var lowC = isU ? buildLowItems(k.modsC, wC, true, resC, lowerOwnerC === "C", sinkInCorner2 && lowerOwnerC === "C", fSideTRu) : [];

    var upFlags = resolveUpperFlags(k.layout, ap.upperMode);
    var effC = computeEffectiveUpperCorners(k, isL, isU, wA, wB, wC, upFlags);
    var bothUp = effC.bothUp;
    var bothUpAC = effC.bothUpAC;

    function placeUppers(wallKey, upList, lowItems, wallGaps) {
      var arr = [];
      var gapArr = [];
      var allHaveT = (upList || []).every(function(u) { return typeof u.t === "number" && isFinite(u.t); });
      var blockedZones = [];
      lowItems.forEach(function(it) {
        if (it.kind === "mod" && MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall) {
          blockedZones.push([it.t, it.t + it.w]);
        }
      });
      (wallGaps || []).forEach(function(g) { blockedZones.push([g.t0, g.t1]); });
      blockedZones.sort(function(a, b) { return a[0] - b[0]; });

      if (allHaveT && upList && upList.length) {
        upList.forEach(function(u) {
          var meta = UPPER_TYPES[u.type] || UPPER_TYPES.B;
          var w = Number(u.width) || 600;
          if (meta.isGap) {
            gapArr.push({ kind: "upper_gap", upper: u, t: u.t, w: w, t0: u.t, t1: u.t + w });
          } else {
            arr.push({ kind: meta.isCorner ? "upper_corner" : "upper", upper: u, t: u.t, w: w, atEnd: !!u.atEnd });
          }
        });
      } else {
        var isEndOnly = (wallKey === "C");
        var startT = isEndOnly
          ? ((bothUpAC && upperCornerOwnerC !== "C") ? D_UP : 0)
          : ((bothUp && upperCornerOwner !== wallKey) ? D_UP : 0);
        var wallLenP = (wallKey === "B") ? wB : ((wallKey === "C") ? wC : wA);
        var cur = startT;
        var endCorners = [];
        var regularList = [];
        (upList || []).forEach(function(u) {
          var meta0 = UPPER_TYPES[u.type] || UPPER_TYPES.B;
          if (meta0.isCorner && u.atEnd) endCorners.push(u);
          else regularList.push(u);
        });
        var sorted = regularList.sort(function(a, b) {
          var ca = (UPPER_TYPES[a.type] && UPPER_TYPES[a.type].isCorner) ? 0 : 1;
          var cb = (UPPER_TYPES[b.type] && UPPER_TYPES[b.type].isCorner) ? 0 : 1;
          return ca - cb;
        });
        sorted.forEach(function(u) {
          var w = Number(u.width) || 600;
          var meta = UPPER_TYPES[u.type] || UPPER_TYPES.B;
          if (meta.isGap) {
            gapArr.push({ kind: "upper_gap", upper: u, t: cur, w: w, t0: cur, t1: cur + w });
            cur += w;
            return;
          }
          var guard = 0;
          while (guard++ < 15) {
            var hit = blockedZones.find(function(bz) { return cur < bz[1] && cur + w > bz[0]; });
            if (hit) cur = hit[1];
            else break;
          }
          arr.push({ kind: meta.isCorner ? "upper_corner" : "upper", upper: u, t: cur, w: w, atEnd: false });
          cur += w;
        });
        endCorners.forEach(function(u) {
          var w = Number(u.width) || 840;
          arr.push({ kind: "upper_corner", upper: u, t: Math.max(0, wallLenP - w), w: w, atEnd: true });
        });
      }
      arr.sort(function(a, b) { return a.t - b.t; });
      gapArr.sort(function(a, b) { return a.t - b.t; });
      return { items: arr, manualGaps: gapArr };
    }

    var upResA = placeUppers("A", k.uppersA, lowA, effC.gapsA);
    var upResB = isL ? placeUppers("B", k.uppersB, lowB, effC.gapsB) : { items: [], manualGaps: [] };
    var upResC = isU ? placeUppers("C", k.uppersC, lowC, effC.gapsC) : { items: [], manualGaps: [] };
    var upA = upResA.items, upB = upResB.items, upC = upResC.items;

    // Если на одной из стен ручным редактированием убрали все шкафы у угла — корректируем bothUp/bothUpAC
    if (bothUp) {
      var aTouches0 = upA.some(function(it) { return it.t <= D_UP + 5; });
      var bTouches0 = upB.some(function(it) { return it.t <= D_UP + 5; });
      if (!aTouches0 || !bTouches0) bothUp = false;
    }
    if (bothUpAC) {
      var aTouchesEnd = upA.some(function(it) { return it.t + it.w >= wA - D_UP - 5; });
      var cTouches0 = upC.some(function(it) { return it.t <= D_UP + 5; });
      if (!aTouchesEnd || !cTouches0) bothUpAC = false;
    }

    var upCornerW = 0;
    if (bothUp) {
      var ownerUp = upperCornerOwner === "A" ? upA : upB;
      var cu = ownerUp.find(function(x) { return x.kind === "upper_corner" && !x.atEnd; });
      if (cu) upCornerW = cu.w;
    }

    var wallAObj = { key: "A", len: wA, reserve: resA, reserve2: resA2, isLowerOwner: lowerOwner === "A", isLowerOwner2: isU && lowerOwnerC === "A", isUpperOwner: bothUp && upperCornerOwner === "A", isUpperOwnerC: bothUpAC && upperCornerOwnerC === "A", lowItems: lowA, upItems: upA, gaps: effC.gapsA, manualGaps: upResA.manualGaps };
    var wallBObj = isL ? { key: "B", len: wB, reserve: resB, reserve2: 0, isLowerOwner: lowerOwner === "B", isUpperOwner: bothUp && upperCornerOwner === "B", lowItems: lowB, upItems: upB, gaps: effC.gapsB, manualGaps: upResB.manualGaps } : null;
    var wallCObj = isU ? { key: "C", len: wC, reserve: resC, reserve2: 0, isLowerOwner: lowerOwnerC === "C", isUpperOwner: bothUpAC && upperCornerOwnerC === "C", lowItems: lowC, upItems: upC, gaps: effC.gapsC, manualGaps: upResC.manualGaps } : null;
    var wallsList = isU ? [wallAObj, wallBObj, wallCObj] : (isL ? [wallAObj, wallBObj] : [wallAObj]);
    var island = computeIslandPlan(k, hi);

    return {
      isL: isL, isU: isU, bRight: bRight, wA: wA, wB: wB, wC: wC, cs: cs, csC: csC,
      lowerOwner: lowerOwner, upperCornerOwner: upperCornerOwner,
      lowerOwnerC: lowerOwnerC, upperCornerOwnerC: upperCornerOwnerC,
      bothUp: bothUp, bothUpAC: bothUpAC, upCornerW: upCornerW, hi: hi,
      wallA: wallAObj, wallB: wallBObj, wallC: wallCObj, walls: wallsList,
      island: island
    };
  }

  /* =====================================================================
     РАСЧЁТ СТОИМОСТИ КУХНИ
     ===================================================================== */
  function calcKitchen(k, overrideMat) {
    normalizeKitchen(k);
    var kp = state.prices.kitchen;
    var ex = kp.extras;
    var lay = computeLayout(k);
    var hi = lay.hi;
    var isCombo = !overrideMat && !!k.splitMaterials;
    var lines = [];
    var total = 0;
    function add(name, qty, sum) { lines.push({ name: name, qty: qty, sum: sum }); total += sum; }

    var mLow = getZoneMat(k, "lower", overrideMat);
    var mUp = getZoneMat(k, "upper", overrideMat);
    var mAnt = getZoneMat(k, "antresol", overrideMat);
    var mPenal = getZoneMat(k, "penal", overrideMat);
    var mFridgeSide = getZoneMat(k, "fridgeSides", overrideMat);
    var mFalshPref = getZoneMat(k, "falsh", overrideMat); // "auto" or explicit matKey
    var mSideLow = getZoneMat(k, "sideLow", overrideMat);
    var mSideUp = getZoneMat(k, "sideUp", overrideMat);
    var mSideTall = getZoneMat(k, "sideTall", overrideMat);

    var facadeSurTotals = {}; // { matKey: { area, cost } }
    function applyMatPrice(basePrice, areaM2, matKey) {
      var info = getMatInfo(matKey);
      var surRate = getFacadeSurchargeM2(matKey);
      var sur = 0;
      if (surRate > 0 && areaM2 > 0) {
        sur = Math.round(areaM2 * surRate);
        if (!facadeSurTotals[matKey]) facadeSurTotals[matKey] = { area: 0, cost: 0 };
        facadeSurTotals[matKey].area += areaM2;
        facadeSurTotals[matKey].cost += sur;
      }
      var tag = "";
      if (isCombo || info.surchargeKey) {
        tag = ", " + info.short;
        if (sur > 0) tag += " (" + areaM2.toFixed(2) + " м²)";
      }
      // Доплата за эмаль/плёнку выводится отдельной строкой с реальной суммой ниже (без двойного счёта)
      return { sum: basePrice, tag: tag, info: info, sur: sur };
    }

    function pSet(matKey) {
      return kp[getMatInfo(matKey).baseKey] || kp.egger;
    }

    var hasPenal = false;
    var frontEdgeLen = 0;
    var glassAcc = { areaM2: 0, perimM: 0, glassCost: 0, profileCost: 0, hinges: 0, hingesCost: 0, doors: 0, ledM: 0, ledModes: {}, count: 0, items: [] };
    function regGlass(doorW, doorH, doorsCount, ledMode, shelvesCount, label) {
      var u = calcGlassFacadeUnit(doorW, doorH, doorsCount, k.glassType || "plain", ex);
      glassAcc.areaM2 += u.areaM2;
      glassAcc.perimM += u.perimM;
      glassAcc.glassCost += u.glassCost;
      glassAcc.profileCost += u.profileCost;
      glassAcc.hinges += u.hinges;
      glassAcc.hingesCost += u.hingesCost;
      glassAcc.doors += u.doors;
      glassAcc.count++;
      var lm = calcGlassLedMeters(ledMode, doorW, doorH, shelvesCount);
      if (lm > 0) {
        glassAcc.ledM += lm;
        glassAcc.ledModes[ledMode === "vertical" ? "верт." : "под полками"] = true;
      }
      glassAcc.items.push((label || "витрина") + " (" + Math.round(doorW) + "×" + Math.round(doorH) + ", " + u.doors + " ств., " + u.areaM2.toFixed(2) + " м², " + u.perimM.toFixed(2) + " м проф., " + u.hinges + " пет.)");
    }
    var solidHingeAcc = { totalDoors: 0, totalHinges: 0, deltaDoors: 0, deltaHinges: 0 };
    function regSolidDoors(frontW, doorH, explicitDoors) {
      var w = Math.max(100, Number(frontW) || 0);
      var h = Math.max(100, Number(doorH) || 0);
      var stdD = getDefaultKitchenDoors(w);
      var actD = resolveKitchenDoors(explicitDoors, w);
      var perD = glassHingesPerDoor(h);
      solidHingeAcc.totalDoors += actD;
      solidHingeAcc.totalHinges += actD * perD;
      solidHingeAcc.deltaDoors += (actD - stdD);
      solidHingeAcc.deltaHinges += (actD - stdD) * perD;
      return actD;
    }
    var backLen = 0;
    var falshSegs = []; // { lenMm, matKey }
    var hoodCount = 0;
    var washerWarnings = [];
    var upperMwInfo = { list: [], warnings: [] };
    var walls = lay.walls || (lay.isL ? [lay.wallA, lay.wallB] : [lay.wallA]);

    walls.forEach(function(wObj) {
      var wLbl = wallLabelRu(wObj.key);
      wObj.lowItems.forEach(function(it) {
        if (it.kind === "corner") {
          if (it.isOwner) {
            var pC = pSet(mLow);
            var cp = lookupPrice(pC.U, it.w);
            var cArea = (Math.max(0, it.w - D_LOW) * hi.hCarcass) / 1e6;
            var resC = applyMatPrice(cp.price, cArea, mLow);
            regSolidDoors(Math.max(200, it.w - D_LOW), hi.hCarcass, 0);
            add("Нижний угол Угл-" + cp.label + " (дв. " + wLbl + (it.sinkHere ? ", мойка над дверью" : "") + resC.tag + ")", "1 шт", resC.sum);
            frontEdgeLen += Math.max(0, it.w - D_LOW);
          }
          return;
        }
        var m = it.mod;
        var w = Number(m.width) || 0;
        var fullFrontArea = (w * hi.hCarcass) / 1e6;

        if (m.type === "base") {
          var bp = lookupPrice(pSet(mLow).H, w);
          var resB = applyMatPrice(bp.price, fullFrontArea, mLow);
          var bDrCnt = Math.max(0, Math.floor(Number(m.drawers) || 0));
          var bDoorTag = "";
          if (bDrCnt === 0) {
            var bDoors = regSolidDoors(w, hi.hCarcass, m.doors);
            if (Number(m.doors) > 0) bDoorTag = ", " + bDoors + " ств.";
          }
          add("База H-" + bp.label + " (" + wLbl + (m.note ? ", " + m.note : "") + bDoorTag + resB.tag + ")", "1 шт", resB.sum);
          frontEdgeLen += w;
        } else if (m.type === "cooktop") {
          var ckp = lookupPrice(pSet(mLow).H, w);
          var resCk = applyMatPrice(ckp.price, fullFrontArea, mLow);
          var ckDrCnt = Math.max(0, Math.floor(Number(m.drawers) || 0));
          var ckDoorTag = "";
          if (ckDrCnt === 0) {
            var ckDoors = regSolidDoors(w, hi.hCarcass, m.doors);
            if (Number(m.doors) > 0) ckDoorTag = ", " + ckDoors + " ств.";
          }
          add("База под варку H-" + ckp.label + " (" + wLbl + ckDoorTag + resCk.tag + ")", "1 шт", resCk.sum);
          frontEdgeLen += w;
          hoodCount++;
        } else if (m.type === "oven") {
          var ovp = lookupPrice(pSet(mLow).H, w);
          var odPos = m.ovenDrawer || (k.appliances && k.appliances.ovenDrawer) || "bottom";
          var odTxt = odPos === "bottom" ? ", ящ. под ДХ" : (odPos === "top" ? ", ящ. над ДХ" : "");
          var ovBands = buildOvenBaseBands(H_PLINTH, hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER), odPos, hi.useGola);
          var ovFacH = ovBands.reduce(function(s, bd) { return s + ((bd.kind === "drawer" || bd.kind === "door") ? (bd.z1 - bd.z0) : 0); }, 0);
          var ovArea = (w * ovFacH) / 1e6;
          var resOv = applyMatPrice(Math.round(ovp.price / 2), ovArea, mLow);
          add("База под ДХ+варку (H-" + ovp.label + "/2, " + wLbl + odTxt + resOv.tag + ")", "1 шт", resOv.sum);
          frontEdgeLen += w;
          hoodCount++;
        } else if (m.type === "dw") {
          var dp = lookupPrice(pSet(mLow).H, w);
          var resDw = applyMatPrice(Math.round(dp.price / 2), fullFrontArea, mLow);
          add("Фасад ПММ " + w + " (полбазы H-" + dp.label + ", " + wLbl + resDw.tag + ")", "1 шт", resDw.sum);
          frontEdgeLen += w;
        } else if (m.type === "washer") {
          var wmNoFac = !!m.noFacade;
          if (wmNoFac) {
            add("Стиральная машина " + w + " (без фасадов — корпус не считается, " + wLbl + ")", "1 шт", 0);
          } else {
            var wpM = lookupPrice(pSet(mLow).H, w);
            var wDoorsExp = (Number(m.doors) > 0) ? m.doors : 2;
            var wDoorsAct = regSolidDoors(w, hi.hCarcass, wDoorsExp);
            var resWm = applyMatPrice(Math.round(wpM.price / 2), fullFrontArea, mLow);
            add("Стиральная машина " + w + " (полбазы H-" + wpM.label + "/2, " + wDoorsAct + " ств., " + wLbl + resWm.tag + ")", "1 шт", resWm.sum);
            frontEdgeLen += w;
          }
          var underCounterH = hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER);
          var minNeedWmH = wmNoFac ? 850 : 825;
          if (underCounterH < minNeedWmH) {
            washerWarnings.push({ level: "warn", text: "Стена " + wLbl + ": стиральная машина " + w + " мм" + (wmNoFac ? " (без фасадов)" : "") + " — высота под столешницей сейчас " + underCounterH + " мм (" + (wmNoFac ? "отдельностоящие обычно ~850 мм, со снятой крышкой ~820 мм" : "встраиваемые обычно от 820 мм") + "). Проверьте высоту цоколя/корпуса." });
          }
        } else if (m.type === "bottle") {
          var pBt = pSet(mLow);
          var btp;
          if (w <= 150) {
            var p150 = (pBt.H[150] != null) ? pBt.H[150] : pBt.H[200];
            btp = { price: p150, label: "150" };
          } else if (w <= 200) {
            btp = { price: pBt.H[200], label: "200" };
          } else {
            btp = lookupPrice(pBt.H, w);
          }
          var resBt = applyMatPrice(btp.price, fullFrontArea, mLow);
          add("База H-" + btp.label + " (бутылочница, " + wLbl + resBt.tag + ")", "1 шт", resBt.sum);
          add("Механизм бутылочницы", "1 шт", ex.bottle);
          frontEdgeLen += w;
        } else if (m.type === "penal") {
          hasPenal = true;
          var pPen = pSet(mPenal);
          var plMode = m.penalLower || (k.appliances && k.appliances.penalLower) || "1drawer";
          var plTxt = plMode === "2drawers" ? ", 2 ящ. = фасад" : (plMode === "1drawer" ? ", 1 ящ. ½ фасада" : ", дверь");
          var pH1 = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var pHasMw = isPenalOvenHasMw(m, k);
          var pBands = buildPenalBands(pH1, hi, plMode, pHasMw);
          var topIsGl = isPenalOvenTopGlass(m, k);
          var pFacH = pBands.reduce(function(s, bd) {
            if (bd.kind === "upper_door" && topIsGl) return s;
            return s + ((bd.kind === "door" || bd.kind === "drawer" || bd.kind === "upper_door") ? (bd.z1 - bd.z0) : 0);
          }, 0);
          var resP1 = applyMatPrice(hi.effH > 2400 ? pPen.P_DX_27 : pPen.P_DX_24, (w * pFacH) / 1e6, mPenal);
          add((pHasMw ? "Пенал П+ДХ+СВ 600 (" : "Пенал с духовкой 600 (") + wLbl + plTxt + (topIsGl ? (pHasMw ? ", верх стекло" : ", стекло над ДХ") : "") + resP1.tag + ")", "1 шт", resP1.sum);
          var pLowDoorB = pBands.find(function(bd) { return bd.kind === "door"; });
          if (pLowDoorB) regSolidDoors(w, pLowDoorB.z1 - pLowDoorB.z0, 0);
          var upBand = pBands.find(function(bd) { return bd.kind === "upper_door"; });
          if (upBand && (upBand.z1 - upBand.z0) >= 100) {
            var gHTop = upBand.z1 - upBand.z0;
            var pTopDoors = resolveKitchenDoors(m.topDoors, w);
            if (topIsGl) {
              var ledTop = (m.topGlassLed && m.topGlassLed !== "auto") ? m.topGlassLed : (k.glassPenalOvenLed || "none");
              var shTop = Math.max(1, Math.round(gHTop / 320));
              regGlass(w, gHTop, pTopDoors, ledTop, shTop, "пенал ДХ+СВ верх");
            } else {
              regSolidDoors(w, gHTop, m.topDoors);
            }
          }
          falshSegs.push({ lenMm: w, matKey: mFalshPref !== "auto" ? mFalshPref : ((hi.hasAnt && hi.effH > 2700) ? mAnt : mPenal) });
        } else if (m.type === "penalG") {
          hasPenal = true;
          var pH2 = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var isPGGlass = isPenalStorageGlass(m, k);
          var pPenG = isPGGlass ? kp.egger : pSet(mPenal);
          var pGArea = isPGGlass ? 0 : ((w * Math.max(0, pH2 - H_PLINTH)) / 1e6);
          var resPG = applyMatPrice(hi.effH > 2400 ? pPenG.P_600_27 : pPenG.P_600_24, pGArea, isPGGlass ? "egger" : mPenal);
          add((isPGGlass ? "Пенал-витрина 600 (стекло в проф., " : "Пенал глухой 600 (") + wLbl + resPG.tag + ")", "1 шт", resPG.sum);
          var pSecLowH = Math.max(300, hi.hLow - H_PLINTH);
          var pSecUpH = Math.max(300, pH2 - hi.hLow);
          var pgDoorsPerRow = resolveKitchenDoors(m.doors, w);
          if (isPGGlass) {
            var pgLed = m.glassLed || (k.appliances && k.appliances.penalStorageLed) || "none";
            var pgSh = Math.max(2, Number(m.shelves) || 5);
            regGlass(w, pSecLowH, pgDoorsPerRow, pgLed, Math.max(1, Math.round(pgSh * 0.3)), "пенал 600 низ");
            regGlass(w, pSecUpH, pgDoorsPerRow, pgLed, Math.max(2, pgSh - Math.max(1, Math.round(pgSh * 0.3))), "пенал 600 верх");
          } else {
            regSolidDoors(w, pSecLowH, m.doors);
            regSolidDoors(w, pSecUpH, m.doors);
          }
          falshSegs.push({ lenMm: w, matKey: mFalshPref !== "auto" ? mFalshPref : ((hi.hasAnt && hi.effH > 2700) ? mAnt : mPenal) });
        } else if (m.type === "penalGlassSide") {
          hasPenal = true;
          var sgD = getSideGlassDepth(m, k);
          var sgOr = getSideGlassOrient(m, k);
          var sgLed = getSideGlassLed(m, k);
          var sgSh = getSideGlassShelves(m, k);
          var sgH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var sgFaceW = (sgOr === "side") ? D_LOW : getSideGlassWidth(m, k);
          var sgDepthMult = 1 + ((sgD - 300) / 1000); // 0.90 при 200 мм, 1.00 при 300 мм, 1.10 при 400 мм
          var sgBasePrice = Math.round((Number(ex.penalGlassSideBase) || 14000) * (hi.effH > 2400 ? 1.15 : 1.0) * sgDepthMult);
          var sgOrTxt = sgOr === "side" ? ("торц. вбок " + sgFaceW + "×гл." + sgD) : ("фронт. " + sgFaceW + "×гл." + sgD);
          add("Боковой стеклянный пенал (" + sgOrTxt + ", " + wLbl + ")", "1 шт", sgBasePrice);
          var sgLowH = Math.max(300, hi.hLow - H_PLINTH);
          var sgUpH = Math.max(300, sgH - hi.hLow);
          var sgShLow = Math.max(1, Math.round(sgSh * 0.3));
          var sgShUp = Math.max(2, sgSh - sgShLow);
          var sgDoorsCnt = resolveKitchenDoors(m.doors, sgFaceW);
          regGlass(sgFaceW, sgLowH, sgDoorsCnt, sgLed, sgShLow, "бок. витрина низ");
          regGlass(sgFaceW, sgUpH, sgDoorsCnt, sgLed, sgShUp, "бок. витрина верх");
          falshSegs.push({ lenMm: it.w + (sgOr === "side" ? sgFaceW : 0), matKey: mFalshPref !== "auto" ? mFalshPref : ((hi.hasAnt && hi.effH > 2700) ? mAnt : mPenal) });
        } else if (m.type === "xl") {
          hasPenal = true;
          var pXl = pSet(mPenal);
          var xlOp = m.xlOpening || (k.appliances && k.appliances.xlOpening) || "handles";
          var xlH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var xlArea = (w * Math.max(0, xlH - H_PLINTH)) / 1e6;
          var resXl = applyMatPrice(hi.effH > 2400 ? pXl.XL_27 : pXl.XL_24, xlArea, mPenal);
          add("Пенал встроенный хол-к XL (" + wLbl + (xlOp === "gola_vert" ? ", верт. Gola" : ", ручки") + resXl.tag + ")", "1 шт", resXl.sum);
          if (xlOp === "gola_vert") {
            var gvRate = ex.golaVertPerM || ex.golaPerM || 3500;
            add("Вертикальный профиль Gola (встр. ХЛ, " + wLbl + ")", (xlH / 1000).toFixed(2) + " м", Math.round((xlH / 1000) * gvRate));
          }
          falshSegs.push({ lenMm: w, matKey: mFalshPref !== "auto" ? mFalshPref : ((hi.hasAnt && hi.effH > 2700) ? mAnt : mPenal) });
        } else if (m.type === "fridge") {
          var fh = Math.min(hi.zTopUsable, Number(m.height) || 2000);
          var hasFUp = isFridgeHasUpper(m, k);
          var cabH = hasFUp ? (hi.zTopUsable - fh - FRIDGE_GAP) : 0;
          var fSides = m.fridgeSides || (k.appliances && k.appliances.fridgeSides) || "none";
          var fSideCnt = countFridgeSides(fSides);
          var fNicheW = w + fSideCnt * getMatInfo(mFridgeSide).thickness;
          add("Холодильник отд. (" + w + "×" + fh + (fSideCnt > 0 ? ", ниша " + fNicheW : "") + (hasFUp ? "" : ", без шкафа сверху") + ", " + wLbl + ")", "1 шт", 0);
          if (hasFUp && cabH >= 150) {
            var pFUp = pSet(mUp);
            var fcp = lookupPrice(cabH > 420 ? pFUp.G9 : pFUp.G, w);
            var resFUp = applyMatPrice(fcp.price, (w * cabH) / 1e6, mUp);
            add("Шкаф над хол-ком " + w + "×" + cabH + " (гл. " + D_FRIDGE_UP + ", зазор 20" + resFUp.tag + ")", "1 шт", resFUp.sum);
            falshSegs.push({
              lenMm: w,
              matKey: mFalshPref !== "auto" ? mFalshPref : (hi.hasAnt ? mAnt : mUp)
            });
          }
          if (fSideCnt > 0) {
            var fsInfo = getMatInfo(mFridgeSide);
            var fsRate = getPanelRateM2(mFridgeSide);
            var fsOneArea = (D_LOW / 1000) * (hi.effH / 1000);
            var fsTotArea = fSideCnt * fsOneArea;
            var fsSum = Math.round(fsTotArea * fsRate);
            var fsDimLbl = (D_LOW / 1000).toFixed(2) + "×" + (hi.effH / 1000).toFixed(2) + " м";
            add(
              "Боковины холодильника (" + fridgeSidesLabel(fSides) + ", " + fsInfo.short + " " + fsInfo.thickness + " мм, " + fSideCnt + "×" + fsDimLbl + ")",
              fsTotArea.toFixed(2) + " м² × " + fmt(fsRate).replace(" ₽", "") + " ₽",
              fsSum
            );
          }
        } else if (m.type === "dobor") {
          add("Добор " + w + " мм (" + wLbl + ")", "1 шт", 0);
        }

        if (hi.hasAnt && hi.effH > 2700 && MODULE_TYPES[m.type] && MODULE_TYPES[m.type].isPenal && m.type !== "penalGlassSide") {
          var pAntIsGl = !!k.glassAntAll;
          var pPAnt = pAntIsGl ? kp.egger : pSet(mAnt);
          var resPA = applyMatPrice(pPAnt.G9[600], pAntIsGl ? 0 : ((600 * hi.antH) / 1e6), pAntIsGl ? "egger" : mAnt);
          add("Антресоль пенала G9-600 (" + wLbl + (pAntIsGl ? ", стекло" : "") + resPA.tag + ")", "1 шт", resPA.sum);
          var pAntD = resolveKitchenDoors(m.antDoors, 600);
          if (pAntIsGl) regGlass(600, hi.antH, pAntD, k.glassAntLed || "none", 1, "антр. пенала");
          else regSolidDoors(600, hi.antH, m.antDoors);
        }
      });

      wObj.upItems.forEach(function(it) {
        var meta = UPPER_TYPES[it.upper.type] || UPPER_TYPES.B;
        var upFrontW = meta.isCorner ? Math.max(0, it.w - D_UP) : it.w;
        var hasUpMw = !!(it.upper && it.upper.mw && !meta.isCorner && !meta.isGap);
        var upMwH = hasUpMw ? getUpperMwHeightMm(hi.upH) : 0;
        var upDoorH = hasUpMw ? Math.max(0, hi.upH - upMwH) : hi.upH;
        var upIsGl = isUpperGlass(it.upper, k);
        var uGlassLed = getUpperGlassLed(it.upper, k);
        var pU = upIsGl ? kp.egger : pSet(mUp);
        var up = lookupPrice(pU[meta.tier], it.w);
        var solidMatArea = upIsGl ? 0 : ((upFrontW * upDoorH) / 1e6);
        var resU = applyMatPrice(up.price, solidMatArea, upIsGl ? "egger" : mUp);
        var uDoors = resolveKitchenDoors(it.upper.doors, upFrontW);
        var uDoorTag = (Number(it.upper.doors) > 0) ? (", " + uDoors + " ств.") : "";
        var mwTag = hasUpMw ? ", встр. СВЧ" : "";
        var noteClean = (it.upper.note && !(hasUpMw && it.upper.note === "СВЧ")) ? (", " + it.upper.note) : "";
        var nm = meta.isCorner
          ? "Верх угловой " + meta.tier + "-" + up.label + " (дв. " + upFrontW + ", гл. 340, " + wLbl + uDoorTag + (upIsGl ? ", стекло" : "") + resU.tag + ")"
          : "Верх " + meta.tier + "-" + up.label + " (гл. 340, " + wLbl + noteClean + mwTag + uDoorTag + (upIsGl ? ", стекло" : "") + resU.tag + ")";
        add(nm, "1 шт", resU.sum);
        if (hasUpMw) {
          var stdMwOk = isStandardUpperMwSize(it.w);
          upperMwInfo.list.push({ wall: wObj.key, wallLbl: wLbl, w: Math.round(it.w), mwH: upMwH, stdOk: stdMwOk });
          if (!stdMwOk) {
            upperMwInfo.warnings.push({ level: "warn", text: "Стена " + wLbl + ": встроенная СВЧ добавлена в верхний модуль " + it.w + " мм — стандартные верхние модули под СВЧ: 450 и 600 мм." });
          }
          if (hi.upH < 520) {
            upperMwInfo.warnings.push({ level: "warn", text: "Стена " + wLbl + ": высота верхнего ряда (" + hi.upH + " мм) мала для ниши под СВЧ и фасада сверху." });
          }
        }
        if (upIsGl && upDoorH >= 140) {
          var uShCnt = upDoorH >= 850 ? 3 : (upDoorH >= 520 ? 2 : 1);
          regGlass(upFrontW, upDoorH, uDoors, uGlassLed, uShCnt, (hasUpMw ? "верх над СВЧ " : "верх ") + upFrontW);
        } else if (!upIsGl && upDoorH >= 140) {
          regSolidDoors(upFrontW, upDoorH, it.upper.doors);
        }
        if (!hasUpMw) backLen += upFrontW;
        falshSegs.push({
          lenMm: upFrontW,
          matKey: mFalshPref !== "auto" ? mFalshPref : (hi.hasAnt ? mAnt : mUp)
        });

        if (hi.hasAnt && (meta.tier === "B" || meta.tier === "B9")) {
          var antIsGl = isAntGlass(it.upper, k);
          var aDoors = resolveKitchenDoors(it.upper.antDoors, upFrontW);
          var aDoorTag = (Number(it.upper.antDoors) > 0) ? (", " + aDoors + " ств.") : "";
          var pA = antIsGl ? kp.egger : pSet(mAnt);
          var ap = lookupPrice(pA[hi.antTier], it.w);
          var resA = applyMatPrice(ap.price, antIsGl ? 0 : ((upFrontW * hi.antH) / 1e6), antIsGl ? "egger" : mAnt);
          add("Антресоль " + hi.antTier + "-" + ap.label + " (" + wLbl + aDoorTag + (antIsGl ? ", стекло" : "") + resA.tag + ")", "1 шт", resA.sum);
          if (antIsGl) {
            regGlass(upFrontW, hi.antH, aDoors, k.glassAntLed || "none", 1, "антресоль " + upFrontW);
          } else {
            regSolidDoors(upFrontW, hi.antH, it.upper.antDoors);
          }
        }
      });
    });

    if (glassAcc.count > 0) {
      var gTypeLbl = (k.glassType === "plain") ? "обычное/тонир." : "рифлёное";
      add(
        "Стекло в металл. профиле (" + gTypeLbl + ", " + glassAcc.areaM2.toFixed(2) + " м² + проф. " + glassAcc.perimM.toFixed(2) + " м)",
        glassAcc.doors + " ств. (" + glassAcc.count + " поз.)",
        glassAcc.glassCost + glassAcc.profileCost
      );
      var hBlackRate = Number(ex.glassHingeBlack) || 500;
      add(
        "Чёрные петли для стеклянных фасадов (" + fmt(hBlackRate).replace(" ₽", "") + " ₽/шт)",
        glassAcc.hinges + " шт",
        glassAcc.hingesCost
      );
      if (glassAcc.ledM > 0) {
        var gLedRate = Number(ex.glassLedPerM) || 2500;
        var ledDesc = Object.keys(glassAcc.ledModes).join(" + ");
        add(
          "Подсветка в стеклянных шкафах (" + ledDesc + ")",
          glassAcc.ledM.toFixed(2) + " м",
          Math.round(glassAcc.ledM * gLedRate)
        );
      }
      if (glassAcc.items.length) {
        add("↳ Состав стекла: " + glassAcc.items.join("; "), glassAcc.areaM2.toFixed(2) + " м²", 0);
      }
    }

    var counterPieces = collectCountertopPieces(lay);
    if (counterPieces.length > 0) {
      var pcsLabel = counterPieces.slice().sort(function(a, b) { return b.len - a.len; }).map(function(pc) {
        return pc.wallLbl + ": " + (pc.len / 1000).toFixed(2) + " м";
      }).join(", ");
      var totalLenMm = counterPieces.reduce(function(s, pc) { return s + (pc.len || 0); }, 0);
      var totM = (totalLenMm / 1000).toFixed(2);
      var cType = k.counterType || "skif38";
      var cInfo = COUNTERTOP_META[cType] || COUNTERTOP_META.skif38;

      if (cInfo.kind === "38") {
        var topOpt = calcCountertop38ForDepth(counterPieces, cInfo, ex, 600);
        var topName = counterPieces.length > 1
          ? (cInfo.label + " (" + pcsLabel + " = " + totM + " м)")
          : (cInfo.label + " (" + totM + " м)");
        add(topName, topOpt.desc, topOpt.cost);
      } else if (cInfo.kind === "c12") {
        var compOpt = optimizeCompact12Cut(counterPieces, cInfo.c12Series || "e1", ex, false);
        var compName = counterPieces.length > 1
          ? (cInfo.label + " (" + pcsLabel + " = " + totM + " м)")
          : (cInfo.label + " (" + totM + " м)");
        add(compName, compOpt.desc, compOpt.cost);
      } else if (cType === "stone") {
        var stRate = Number(ex.stonePerM) || 25000;
        var stName = counterPieces.length > 1
          ? (cInfo.label + " (" + pcsLabel + " = " + totM + " м)")
          : (cInfo.label + " (" + totM + " м)");
        add(stName, totM + " м × " + fmt(stRate).replace(" ₽", "") + " ₽", Math.round((totalLenMm / 1000) * stRate));
      }

      if (k.wallPanel) {
        var panOpt = optimizeLinearCut(counterPieces, ex.panel1500, ex.panel3000, ex.panel4200, false);
        var panName = counterPieces.length > 1
          ? "Стеновая панель «Скиф» h=" + H_APRON + " мм (" + pcsLabel + " = " + totM + " м)"
          : "Стеновая панель «Скиф» (фартук h=" + H_APRON + " мм)";
        add(panName, panOpt.desc, panOpt.cost);
      }
    }

    var modDrawers = sumModuleDrawers(k);
    var drawers = Number(k.drawers) || 0;
    if (drawers > 0) {
      var isBlum = (k.hardwareBrand === "blum");
      var dRate = isBlum ? (Number(ex.drawerBlum) || 9000) : (Number(ex.drawerFirmax) || 5000);
      var dBrand = isBlum ? "Blum" : "Firmax";
      var dNote = (modDrawers > 0 && drawers === modDrawers) ? "на модулях" : (modDrawers > 0 && drawers > modDrawers ? modDrawers + " на мод. + " + (drawers - modDrawers) + " доп." : "");
      add("Ящики " + dBrand + (dNote ? " (" + dNote + ")" : ""), drawers + " шт", drawers * dRate);
    }

    if (k.backlight && backLen > 0) {
      var blDeduct = k.backlightOverHood ? 0 : (hoodCount * 600);
      var blMm = Math.max(0, backLen - blDeduct);
      var blTitle = k.backlightOverHood
        ? "Подсветка (вкл. зону вытяжки)"
        : ("Подсветка (−" + blDeduct + " мм вытяжка)");
      add(blTitle, (Math.round(blMm / 100) / 10) + " м", Math.round((blMm / 1000) * ex.backlightPerM));
    }
    if (k.gola) {
      var cGolaLen = 0;
      var penalGolaLen = 0;
      walls.forEach(function(wObj) {
        wObj.lowItems.forEach(function(it, idx) {
          if (it.kind !== "mod") return;
          if (canHaveDrawers(it.mod.type)) {
            var dc = Math.max(0, Math.min(4, Math.floor(Number(it.mod.drawers) || 0)));
            var cCnt = golaGapsForDrawers(dc).filter(function(g) { return g > 0; }).length;
            cGolaLen += cCnt * (Number(it.w) || 0);
          } else if (it.mod.type === "penal") {
            var pH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
            var pGolaCnt = buildPenalBands(pH, hi, it.mod.penalLower || (k.appliances && k.appliances.penalLower), isPenalOvenHasMw(it.mod, k)).filter(function(bd) { return bd.kind === "gola_L" || bd.kind === "gola_C"; }).length;
            penalGolaLen += pGolaCnt * (Number(it.w) || 0);
          }
        });
      });
      var totGola = frontEdgeLen + cGolaLen + penalGolaLen;
      if (totGola > 0) {
        var gParts = [];
        if (frontEdgeLen > 0) gParts.push("L: " + (frontEdgeLen / 1000).toFixed(2) + " м");
        if (cGolaLen > 0) gParts.push("C: " + (cGolaLen / 1000).toFixed(2) + " м");
        if (penalGolaLen > 0) gParts.push("пенал: " + (penalGolaLen / 1000).toFixed(2) + " м");
        add("Профиль Gola низ (" + gParts.join(" + ") + ")", (totGola / 1000).toFixed(2) + " м", Math.round((totGola / 1000) * ex.golaPerM));
      }
    }
    if (k.golaUpper && backLen > 0) {
      var guRate = Number(ex.golaUpperPerM) || 5000;
      add("Профиль Gola верхние базы", (backLen / 1000).toFixed(2) + " м", Math.round((backLen / 1000) * guRate));
    }

    var totalFalshLenMm = 0;
    var totalFalshArea = 0;
    if (hi.hasFalsh && falshSegs.length > 0) {
      var byMat = {};
      falshSegs.forEach(function(sg) {
        if (sg.lenMm <= 0) return;
        byMat[sg.matKey] = (byMat[sg.matKey] || 0) + sg.lenMm;
        totalFalshLenMm += sg.lenMm;
      });
      var falshHM = hi.falshH / 1000;
      Object.keys(byMat).forEach(function(mk) {
        var lenM = byMat[mk] / 1000;
        var areaM2 = lenM * falshHM;
        totalFalshArea += areaM2;
        var fRate = getPanelRateM2(mk);
        var fInfo = getMatInfo(mk);
        var fCost = Math.round(areaM2 * fRate);
        add(
          "Фальш-планка (" + fInfo.short + " " + fInfo.thickness + " мм, " + lenM.toFixed(2) + "×" + falshHM.toFixed(2) + " м)",
          areaM2.toFixed(2) + " м² × " + fmt(fRate).replace(" ₽", "") + " ₽",
          fCost
        );
      });
    }

    var sLowQ = Math.max(0, Math.floor(Number(k.sideLowQty) || 0));
    var sUpQ = Math.max(0, Math.floor(Number(k.sideUpQty) || 0));
    var sTallQ = Math.max(0, Math.floor(Number(k.sideTallQty) || 0));
    if (sLowQ > 0) {
      var slInfo = getMatInfo(mSideLow), slRate = getPanelRateM2(mSideLow);
      var slH = hi.hCarcass / 1000, slD = D_LOW / 1000;
      var slArea = sLowQ * slD * slH;
      add(
        "Видные боковины низ (" + slInfo.short + " " + slInfo.thickness + " мм, " + sLowQ + "×" + slD.toFixed(2) + "×" + slH.toFixed(2) + " м)",
        slArea.toFixed(2) + " м² × " + fmt(slRate).replace(" ₽", "") + " ₽",
        Math.round(slArea * slRate)
      );
    }
    if (sUpQ > 0) {
      var suInfo = getMatInfo(mSideUp), suRate = getPanelRateM2(mSideUp);
      var suH = (hi.upH + (hi.hasAnt ? hi.antH : 0)) / 1000, suD = D_UP / 1000;
      var suArea = sUpQ * suD * suH;
      add(
        "Видные боковины верх (" + suInfo.short + " " + suInfo.thickness + " мм, " + sUpQ + "×" + suD.toFixed(2) + "×" + suH.toFixed(2) + " м)",
        suArea.toFixed(2) + " м² × " + fmt(suRate).replace(" ₽", "") + " ₽",
        Math.round(suArea * suRate)
      );
    }
    if (sTallQ > 0) {
      var stInfo = getMatInfo(mSideTall), stRate = getPanelRateM2(mSideTall);
      var stH = hi.effH / 1000, stD = D_LOW / 1000;
      var stArea = sTallQ * stD * stH;
      add(
        "Видные боковины пеналов (" + stInfo.short + " " + stInfo.thickness + " мм, " + sTallQ + "×" + stD.toFixed(2) + "×" + stH.toFixed(2) + " м)",
        stArea.toFixed(2) + " м² × " + fmt(stRate).replace(" ₽", "") + " ₽",
        Math.round(stArea * stRate)
      );
    }

    var isl = lay.island;
    if (isl && isl.enabled) {
      // 1. Модули острова (распашные и с ящиками)
      if (isl.mods.length > 0) {
        var islByKey = {};
        isl.mods.forEach(function(im) {
          var bpI = lookupPrice(pSet(mLow).H, im.width);
          var resI = applyMatPrice(bpI.price, (im.width * hi.hCarcass) / 1e6, mLow);
          if (im.kind === "door") regSolidDoors(im.width, hi.hCarcass, im.explicitDoors);
          var grpKey = im.kind + "_" + im.width;
          if (!islByKey[grpKey]) islByKey[grpKey] = { kind: im.kind, width: im.width, label: bpI.label, tag: resI.tag, qty: 0, sum: 0 };
          islByKey[grpKey].qty++;
          islByKey[grpKey].sum += resI.sum;
        });
        Object.keys(islByKey).forEach(function(gk) {
          var itg = islByKey[gk];
          var kTxt = itg.kind === "drawer" ? ("с ящиками (" + isl.drawersPerMod + " ящ.)") : "распашной";
          add("Остров: модуль H-" + itg.label + " " + kTxt + " (гл. корп. " + isl.cabDepth + itg.tag + ")", itg.qty + " шт", itg.sum);
        });
      }
      // 2. Выдвижные ящики в острове
      if (isl.totalDrawers > 0) {
        var isBlumI = (k.hardwareBrand === "blum");
        var dRateI = isBlumI ? (Number(ex.drawerBlum) || 9000) : (Number(ex.drawerFirmax) || 5000);
        var dBrandI = isBlumI ? "Blum" : "Firmax";
        add("Остров: ящики " + dBrandI + " (" + isl.drawerMods + " мод. × " + isl.drawersPerMod + " ящ.)", isl.totalDrawers + " шт", isl.totalDrawers * dRateI);
      }
      // 3. Столешница острова (с учётом глубины столешницы и свеса для ног)
      var cTypeI = k.counterType || "skif38";
      var cInfoI = COUNTERTOP_META[cTypeI] || COUNTERTOP_META.skif38;
      var islLenM = (isl.length / 1000).toFixed(2);
      var islDimStr = isl.length + "×" + isl.topDepth + " мм" + (isl.legroom > 0 ? (", свес " + isl.legroom + " мм") : "");
      if (cInfoI.kind === "38") {
        var topOptI = calcCountertop38ForDepth([{ len: isl.length }], cInfoI, ex, isl.topDepth);
        add("Остров: " + cInfoI.label + " (" + islDimStr + (topOptI.matchedWide ? (", гл. " + topOptI.depthUsed) : (isl.topDepth > 650 ? ", шир." : "")) + ")", topOptI.desc, topOptI.cost);
      } else if (cInfoI.kind === "c12") {
        var wideI = isl.topDepth > 650;
        var compOptI = optimizeCompact12Cut([{ len: isl.length }], cInfoI.c12Series || "e1", ex, wideI);
        add("Остров: " + cInfoI.label + " (" + islDimStr + ")", compOptI.desc, compOptI.cost);
      } else if (cTypeI === "stone") {
        var stRateI = Number(ex.stonePerM) || 25000;
        var stMultI = isl.topDepth / 600;
        add("Остров: " + cInfoI.label + " (" + islDimStr + ")", islLenM + " м × " + stMultI.toFixed(2), Math.round((isl.length / 1000) * stMultI * stRateI));
      }
      // 4. Профиль Gola на острове (если включён Gola низ)
      if (k.gola && isl.mods.length > 0) {
        var islGolaMm = isl.length;
        var islCPerMod = golaGapsForDrawers(isl.drawersPerMod).filter(function(g) { return g > 0; }).length;
        isl.mods.forEach(function(im) {
          if (im.kind === "drawer") islGolaMm += islCPerMod * im.width;
        });
        add("Остров: профиль Gola низ", (islGolaMm / 1000).toFixed(2) + " м", Math.round((islGolaMm / 1000) * ex.golaPerM));
      }
      // 5. Видные боковины (глубиной как столешница!) и задняя декоративная панель острова
      var islPanInfo = getMatInfo(mSideLow), islPanRate = getPanelRateM2(mSideLow);
      var islCarcM = hi.hCarcass / 1000;
      var islSideHM = Math.max(0.2, (hi.hLow - (hi.hCounter || 0)) / 1000);
      if (isl.sidePanels) {
        var islSideArea = 2 * (isl.topDepth / 1000) * islSideHM;
        add(
          "Остров: видные боковины в гл. столешницы (" + islPanInfo.short + " " + islPanInfo.thickness + " мм, 2×" + (isl.topDepth / 1000).toFixed(2) + "×" + islSideHM.toFixed(2) + " м)",
          islSideArea.toFixed(2) + " м²",
          Math.round(islSideArea * islPanRate)
        );
      }
      if (isl.backPanel) {
        var islBackArea = (isl.length / 1000) * islCarcM;
        add(
          "Остров: задняя панель под свесом (" + islPanInfo.short + " " + islPanInfo.thickness + " мм, " + islLenM + "×" + islCarcM.toFixed(2) + " м)",
          islBackArea.toFixed(2) + " м²",
          Math.round(islBackArea * islPanRate)
        );
      }
    }

    Object.keys(facadeSurTotals).forEach(function(mk) {
      var st = facadeSurTotals[mk];
      var inf = getMatInfo(mk);
      var rate = getFacadeSurchargeM2(mk);
      add("Фасады: " + inf.name + " (+к Эвоглосс, " + fmt(rate).replace(" ₽", "") + " ₽/м²)", st.area.toFixed(2) + " м²", st.cost);
    });

    // Сушки в верхние модули (500–900 мм) и в нижние ящики (500–900 мм)
    var dryerInfo = { upperList: [], lowerList: [], warnings: [] };
    walls.forEach(function(wObj) {
      var wLblD = wallLabelRu(wObj.key);
      wObj.upItems.forEach(function(it) {
        if (!it.upper || it.upper.note !== "сушка") return;
        var uMetaD = UPPER_TYPES[it.upper.type] || UPPER_TYPES.B;
        if (uMetaD.isGap) return;
        var rawW = Math.round(Number(it.w) || 600);
        var stdOk = isStandardDryerSize(rawW) && !uMetaD.isCorner;
        var dSz = snapDryerSize(uMetaD.isCorner ? Math.max(500, rawW - D_UP) : rawW);
        var dPrice = getUpperDryerPrice(dSz, ex);
        dryerInfo.upperList.push({ wall: wObj.key, wallLbl: wLblD, size: dSz, rawW: rawW, stdOk: stdOk, price: dPrice });
        add(
          "Сушка в верхний модуль " + dSz + " мм (" + wLblD + (stdOk ? "" : (", шкаф " + rawW + " мм!")) + ")",
          "1 шт",
          dPrice
        );
        if (!stdOk) {
          dryerInfo.warnings.push({ level: "warn", text: "Стена " + wLblD + ": верхний шкаф с сушкой имеет размер " + rawW + " мм — стандартные сушки бывают только 500, 600, 700, 800 и 900 мм." });
        }
      });
    });

    var modLookup = {};
    [["A", k.modsA], ["B", isLayoutLOrU(k) ? k.modsB : []], ["C", isLayoutU(k) ? k.modsC : []]].forEach(function(pair) {
      (pair[1] || []).forEach(function(m) {
        if (m && m.id) modLookup[m.id] = { m: m, wLbl: wallLabelRu(pair[0]) };
      });
    });
    (k.lowerDryers || []).forEach(function(ld) {
      var szL = snapDryerSize(ld.size || 600);
      var lPrice = getLowerDryerPrice(szL, ex);
      var ref = ld.modId ? modLookup[ld.modId] : null;
      var refTag = ref ? (" · " + (ref.m.type === "cooktop" ? "Варка " : "База ") + ref.m.width + " (" + ref.wLbl + ")") : "";
      dryerInfo.lowerList.push({ id: ld.id, size: szL, modId: ld.modId || "", price: lPrice, refTag: refTag });
      add("Сушка в нижний ящик " + szL + " мм" + refTag, "1 шт", lPrice);
      if (ref && Math.round(Number(ref.m.width) || 0) !== szL) {
        dryerInfo.warnings.push({ level: "warn", text: "Сушка в нижний ящик " + szL + " мм привязана к базе " + ref.m.width + " мм (" + ref.wLbl + ") — проверьте соответствие ширины." });
      }
    });

    var avQty = Number(k.aventosQty) || 0;
    if (avQty > 0) {
      add("Авентос (" + (k.aventosType === "orig" ? "оригинал" : "аналог") + ")", avQty + " шт", avQty * (k.aventosType === "orig" ? ex.aventosOrig : ex.aventosAnalog));
    }

    if (solidHingeAcc.totalDoors > 0) {
      var isBlumH = (k.hardwareBrand === "blum");
      var hBrandLbl = isBlumH ? "Blum" : "Firmax";
      var hRateFirmax = Number(ex.hingeFirmax) || 250;
      var hRateBlum = Number(ex.hingeBlum) || 600;
      if (isBlumH) {
        var blumDiff = Math.max(0, hRateBlum - hRateFirmax);
        if (blumDiff > 0) {
          add(
            "Доплата за петли Blum (" + solidHingeAcc.totalDoors + " ств. · +" + fmt(blumDiff).replace(" ₽", "") + " ₽/пет.)",
            solidHingeAcc.totalHinges + " пет.",
            solidHingeAcc.totalHinges * blumDiff
          );
        }
      }
      if (solidHingeAcc.deltaHinges !== 0) {
        var signH = solidHingeAcc.deltaHinges > 0 ? "+" : "−";
        var absH = Math.abs(solidHingeAcc.deltaHinges);
        var signD = solidHingeAcc.deltaDoors > 0 ? "+" : "−";
        add(
          "Корректировка петель (база, " + signD + Math.abs(solidHingeAcc.deltaDoors) + " ств. → " + signH + absH + " пет. × " + fmt(hRateFirmax).replace(" ₽", "") + " ₽)",
          (solidHingeAcc.deltaHinges > 0 ? "+" : "") + solidHingeAcc.deltaHinges + " шт",
          solidHingeAcc.deltaHinges * hRateFirmax
        );
      }
      add(
        "↳ Фурнитура глухих фасадов (" + hBrandLbl + "): " + solidHingeAcc.totalDoors + " ств., всего " + solidHingeAcc.totalHinges + " пет." +
        (solidHingeAcc.deltaHinges !== 0 ? (" (корр. " + (solidHingeAcc.deltaHinges > 0 ? "+" : "") + solidHingeAcc.deltaHinges + " шт)") : ""),
        solidHingeAcc.totalHinges + " пет.",
        0
      );
    }

    var adj = applyCustomExtrasDiscountMount(k, lines, total);
    total = adj.total;

    return {
      lines: lines, exact: adj.total, rounded: adj.rounded,
      furnitureExact: adj.furnitureExact, furnitureRounded: adj.furnitureRounded, extrasSum: adj.extrasSum,
      lay: lay, hasPenal: hasPenal,
      falshLenMm: totalFalshLenMm, falshArea: totalFalshArea, isCombo: isCombo, glassAcc: glassAcc, solidHingeAcc: solidHingeAcc, dryerInfo: dryerInfo, upperMwInfo: upperMwInfo, washerWarnings: washerWarnings,
      mountSum: adj.mountSum, mountNote: adj.mountNote, deliverySum: adj.deliverySum, deliveryNote: adj.deliveryNote
    };
  }
