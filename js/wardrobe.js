/* =====================================================================
   MebelApp — js/wardrobe.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     ШКАФЫ (ПОЛНЫЙ РАСЧЁТ + СХЕМЫ ИЗ v2)
     ===================================================================== */
  var W_THICK = 16;              // Толщина ЛДСП (мм)
  var W_SHELF_SPLIT_LIMIT = 600; // Полки шире 600 мм автоматически делятся пополам
  var W_ANT_PRESETS = [350, 400, 450, 500, 550, 600, 700];
  var W_PLINTH_PRESETS = [50, 60, 80, 100, 120, 150];

  function getPlinthModeRu(plinthMode, plinthH) {
    if (plinthMode === "with_plinth") return "С цоколем (" + (Math.round(Number(plinthH) || 100)) + " мм)";
    if (plinthMode === "no_plinth_no_bottom") return "Без цоколя (без дна)";
    return "Без цоколя (с дном)";
  }

  function createWardrobeModule(width, opts) {
    opts = opts || {};
    return {
      id: opts.id || uid(),
      width: Math.max(250, Math.round(Number(width) || 600)),
      doors: Math.max(1, Math.min(4, Math.floor(Number(opts.doors) || (width >= 750 ? 2 : 1)))),
      rods: Math.max(0, Math.min(2, Math.floor(Number(opts.rods) || 0))),
      shelves: Math.max(0, Math.min(20, Math.floor(Number(opts.shelves) || 0))),
      shelfPos: opts.shelfPos || "auto",
      drawers: Math.max(0, Math.min(12, Math.floor(Number(opts.drawers) || 0))),
      drawersPerRow: Math.max(1, Math.min(3, Math.floor(Number(opts.drawersPerRow) || 1))),
      shelvesUnderDrawers: Math.max(0, Math.min(6, Math.floor(Number(opts.shelvesUnderDrawers) || 0))),
      drawerType: opts.drawerType === "ball" ? "ball" : "firmax",
      shelfSplitMode: (["auto", "all", "none", "custom"].indexOf(opts.shelfSplitMode) >= 0) ? opts.shelfSplitMode : "auto",
      shelfSplitCols: (Number(opts.shelfSplitCols) === 3) ? 3 : 2,
      shelfSplits: Array.isArray(opts.shelfSplits) ? opts.shelfSplits.slice() : []
    };
  }

  // Единый расчёт вертикальных зон наполнения (в мм от дна z=0 до верха z=innerH)
  // Поддерживает: ящики в несколько рядов по ширине (1–3 в ряду), полки под ящиками (0–6),
  // и выборочное разделение отдельных полок вертикальными стойками (на 2 или 3 части)!
  function computeSectionZones(innerH, rods, shelves, shelfPos, drCount, drType, opts) {
    opts = opts || {};
    var H = Math.max(200, innerH);
    var r = Math.max(0, Math.min(2, Math.floor(Number(rods) || 0)));
    var sh = Math.max(0, Math.floor(Number(shelves) || 0));
    var dc = Math.max(0, Math.floor(Number(drCount) || 0));
    var pos = shelfPos || "auto";
    var reqCols = Math.max(1, Math.min(3, Math.floor(Number(opts.drawersPerRow) || 1)));
    var effDrCols = dc > 0 ? Math.min(dc, reqCols) : 1;
    var drRows = dc > 0 ? Math.ceil(dc / effDrCols) : 0;
    var underSh = dc > 0 ? Math.max(0, Math.min(6, Math.floor(Number(opts.shelvesUnderDrawers) || 0))) : 0;
    var clearW = Math.max(100, Number(opts.clearW) || 600);
    var splitMode = (["auto", "all", "none", "custom"].indexOf(opts.splitMode) >= 0) ? opts.splitMode : "auto";
    var splitIndices = Array.isArray(opts.splitIndices) ? opts.splitIndices : [];
    var splitCols = (Number(opts.splitCols) === 3) ? 3 : 2;

    // 0. Полки ПОД блоком ящиков (z = 0 .. underH)
    var underH = 0;
    var underShelvesZ = [];
    if (underSh > 0) {
      underH = Math.min(Math.round(H * 0.40), Math.max(180, underSh * 240));
      var stepU = underH / underSh;
      for (var su = 1; su <= underSh; su++) underShelvesZ.push(stepU * su);
    }

    // 1. Блок выдвижных ящиков (z = underH .. underH + drH), раскладка по рядам и колонкам
    var drZ0 = underH;
    var drH = 0;
    var drawers = [];
    if (dc > 0) {
      var availForDr = Math.max(100, H - underH);
      var rawDrH = drRows * 195 + 16;
      drH = Math.min(Math.round(availForDr * 0.58), Math.max(Math.min(availForDr * 0.5, drRows * 90), rawDrH));
      var padBot = 10, padTop = 10, gap = 6;
      var usableDr = Math.max(drRows * 20, drH - padBot - padTop - gap * (drRows - 1));
      var eachDr = usableDr / drRows;
      var curNum = 1;
      // Нумерация сверху вниз, слева направо (как видит человек)
      for (var rowFromTop = 0; rowFromTop < drRows; rowFromTop++) {
        var rowFromBot = (drRows - 1) - rowFromTop;
        var dz0 = drZ0 + padBot + rowFromBot * (eachDr + gap);
        var remLeft = dc - (curNum - 1);
        var rowsLeftAfter = (drRows - 1) - rowFromTop;
        var colsInRow = (rowFromTop === drRows - 1) ? Math.min(effDrCols, remLeft) : Math.min(effDrCols, Math.max(1, remLeft - rowsLeftAfter));
        for (var ci = 0; ci < colsInRow; ci++) {
          drawers.push({
            num: curNum++,
            row: rowFromTop,
            col: ci,
            colsInRow: colsInRow,
            totalCols: effDrCols,
            z0: dz0,
            z1: dz0 + eachDr,
            kind: drType === "ball" ? "ball" : "firmax"
          });
        }
      }
    }
    var drZ1 = drZ0 + drH;

    // 2. Зоны выше ящиков (штанги и полки)
    var zBase = drZ1;
    var availH = Math.max(80, H - zBase);
    var rodsZ = [];
    var rodSepZ = null;
    var topShelvesZ = [];
    var botShelvesZ = [];
    var freeShelvesZ = [];
    var shelfZoneDefs = []; // { key, z0, z1, items: [{ z, isCap, label }] }
    var minHangH = availH;

    if (underSh > 0) {
      shelfZoneDefs.push({
        key: "under", z0: 0, z1: underH,
        items: underShelvesZ.map(function(z, i) {
          return { z: z, isCap: (i === underShelvesZ.length - 1 ? "top" : null), label: "Под" + (i + 1) };
        })
      });
    }

    if (r === 0) {
      if (sh > 0) {
        var stepF = availH / (sh + 1);
        for (var sf = 1; sf <= sh; sf++) freeShelvesZ.push(zBase + stepF * sf);
        shelfZoneDefs.push({
          key: "free", z0: zBase, z1: H,
          items: freeShelvesZ.map(function(z, i) {
            return { z: z, isCap: null, label: "П" + (i + 1) };
          })
        });
      }
    } else if (r === 1) {
      var topSh = 0, botSh = 0;
      if (sh > 0) {
        if (pos === "top") { topSh = sh; botSh = 0; }
        else if (pos === "bottom") { topSh = 0; botSh = sh; }
        else if (pos === "both") { topSh = 1; botSh = Math.max(0, sh - 1); }
        else { topSh = 1; botSh = Math.max(0, sh - 1); }
      }

      var topH = topSh > 0 ? Math.min(availH * 0.48, Math.max(240, topSh * 270)) : 0;
      var botH = botSh > 0 ? Math.min(availH * 0.52, Math.max(220, botSh * 240)) : 0;
      var minTargetHang = Math.min(availH, 680);
      if (availH - topH - botH < minTargetHang && (topH + botH) > 0) {
        var maxShTotal = Math.max(0, availH - minTargetHang);
        var scaleSh = maxShTotal / (topH + botH);
        topH *= scaleSh;
        botH *= scaleSh;
      }

      var zBotTop = zBase + botH;
      var zTopBot = H - topH;
      minHangH = Math.max(80, zTopBot - zBotTop);

      if (botSh > 0) {
        var stepB = botH / botSh;
        for (var sb = 1; sb <= botSh; sb++) botShelvesZ.push(zBase + stepB * sb);
        shelfZoneDefs.push({
          key: "bot", z0: zBase, z1: zBotTop,
          items: botShelvesZ.map(function(z, i) {
            return { z: z, isCap: (i === botShelvesZ.length - 1 ? "top" : null), label: "Н" + (i + 1) };
          })
        });
      }
      if (topSh > 0) {
        var stepT = topH / topSh;
        for (var st = 0; st < topSh; st++) topShelvesZ.push(zTopBot + stepT * st);
        shelfZoneDefs.push({
          key: "top", z0: zTopBot, z1: H,
          items: topShelvesZ.map(function(z, i) {
            return { z: z, isCap: (i === 0 ? "bottom" : null), label: "В" + (i + 1) };
          })
        });
      }
      rodsZ.push(zTopBot - Math.min(75, Math.max(30, minHangH * 0.12)));
    } else {
      var topSh2 = 0, botSh2 = 0;
      if (sh > 0) {
        if (pos === "bottom") { botSh2 = sh; }
        else if (pos === "both" && sh >= 2) { topSh2 = 1; botSh2 = sh - 1; }
        else { topSh2 = sh; }
      }
      var topH2 = topSh2 > 0 ? Math.min(availH * 0.36, Math.max(220, topSh2 * 250)) : 0;
      var botH2 = botSh2 > 0 ? Math.min(availH * 0.36, Math.max(200, botSh2 * 230)) : 0;
      var zBotTop2 = zBase + botH2;
      var zTopBot2 = H - topH2;
      var hangAvail = Math.max(120, zTopBot2 - zBotTop2);
      var midHang = zBotTop2 + hangAvail / 2;
      minHangH = hangAvail / 2;
      rodSepZ = midHang;

      if (botSh2 > 0) {
        var stepB2 = botH2 / botSh2;
        for (var b2 = 1; b2 <= botSh2; b2++) botShelvesZ.push(zBase + stepB2 * b2);
        shelfZoneDefs.push({
          key: "bot", z0: zBase, z1: zBotTop2,
          items: botShelvesZ.map(function(z, i) {
            return { z: z, isCap: (i === botShelvesZ.length - 1 ? "top" : null), label: "Н" + (i + 1) };
          })
        });
      }
      if (topSh2 > 0) {
        var stepT2 = topH2 / topSh2;
        for (var t2 = 0; t2 < topSh2; t2++) topShelvesZ.push(zTopBot2 + stepT2 * t2);
        shelfZoneDefs.push({
          key: "top", z0: zTopBot2, z1: H,
          items: topShelvesZ.map(function(z, i) {
            return { z: z, isCap: (i === 0 ? "bottom" : null), label: "В" + (i + 1) };
          })
        });
      }
      rodsZ.push(zTopBot2 - Math.min(70, Math.max(28, minHangH * 0.14)));
      rodsZ.push(midHang - Math.min(70, Math.max(28, minHangH * 0.14)));
    }

    // 3. Выборочное разделение полок стойками (по каждой полке + объединение смежных стоек в цельные вертикальные детали)
    var shelfItems = [];
    var stiles = []; // { z0, z1, cols }
    var globalShelfIdx = 0;
    var splitCount = 0;
    var solidBoardsCount = 0;
    var splitBoardPiecesCount = 0;

    shelfZoneDefs.forEach(function(zd) {
      var local = zd.items.map(function(it) {
        var idx = globalShelfIdx++;
        var isSplit = false;
        if (splitMode === "all") isSplit = true;
        else if (splitMode === "none") isSplit = false;
        else if (splitMode === "custom") isSplit = (splitIndices.indexOf(idx) >= 0);
        else isSplit = (clearW > W_SHELF_SPLIT_LIMIT); // auto

        // Граничная полка (под ящиками или на стыке со штангой) остаётся цельной по ширине,
        // а её флаг деления ставит стойку(и) в её примыкающей нише!
        var isPartSplit = isSplit && (it.isCap === null);
        if (isSplit) splitCount++;
        if (isPartSplit) splitBoardPiecesCount += splitCols;
        else solidBoardsCount += 1;

        var obj = {
          idx: idx,
          zoneKey: zd.key,
          z: it.z,
          isCap: it.isCap,
          label: it.label,
          isSplit: isSplit,
          isPartSplit: isPartSplit,
          cols: isSplit ? splitCols : 1
        };
        shelfItems.push(obj);
        return obj;
      });

      // Вычисляем вертикальные интервалы стоек внутри зоны [zd.z0, zd.z1]
      var rawIntervals = [];
      for (var li = 0; li < local.length; li++) {
        var curIt = local[li];
        if (!curIt.isSplit) continue;
        // Ближайшая цельная граница снизу
        var lowB = zd.z0;
        for (var p = li - 1; p >= 0; p--) {
          if (!local[p].isPartSplit) { lowB = local[p].z; break; }
        }
        // Ближайшая цельная граница сверху
        var highB = zd.z1;
        for (var q = li + 1; q < local.length; q++) {
          if (!local[q].isPartSplit) { highB = local[q].z; break; }
        }
        if (curIt.isCap === "top") {
          // Стойка в нише ПОД граничной полкой (не лезет в ящики или в зону штанги!)
          if (curIt.z - lowB >= 40) rawIntervals.push([lowB, curIt.z]);
        } else if (curIt.isCap === "bottom") {
          // Стойка в нише НАД граничной полкой (над штангой)
          if (highB - curIt.z >= 40) rawIntervals.push([curIt.z, highB]);
        } else {
          // Внутренняя полка — стойка проходит через неё от нижней до верхней цельной границы
          if (highB - lowB >= 40) rawIntervals.push([lowB, highB]);
        }
      }
      // Сливаем перекрывающиеся/смежные интервалы стоек в этой зоне
      rawIntervals.sort(function(a, b) { return a[0] - b[0]; });
      var mergedIv = [];
      rawIntervals.forEach(function(iv) {
        if (!mergedIv.length || iv[0] > mergedIv[mergedIv.length - 1][1] + 1) {
          mergedIv.push([iv[0], iv[1]]);
        } else {
          mergedIv[mergedIv.length - 1][1] = Math.max(mergedIv[mergedIv.length - 1][1], iv[1]);
        }
      });
      mergedIv.forEach(function(iv) {
        stiles.push({ z0: iv[0], z1: iv[1], cols: splitCols, zoneKey: zd.key });
      });
    });

    return {
      innerH: H,
      underSh: underSh,
      underH: underH,
      underShelvesZ: underShelvesZ,
      drZ0: drZ0,
      drZ1: drZ1,
      drH: drH,
      drCols: effDrCols,
      drRows: drRows,
      drawers: drawers,
      rodsZ: rodsZ,
      rodSepZ: rodSepZ,
      topShelvesZ: topShelvesZ,
      botShelvesZ: botShelvesZ,
      freeShelvesZ: freeShelvesZ,
      shelfItems: shelfItems,
      stiles: stiles,
      splitCols: splitCols,
      splitCount: splitCount,
      solidBoardsCount: solidBoardsCount,
      splitBoardPiecesCount: splitBoardPiecesCount,
      shelfZones: stiles.map(function(st) { return [st.z0, st.z1]; }),
      minHangH: minHangH
    };
  }

  // Преобразование текущего единого шкафа в массив отдельных модулей (сохраняет ширину, штанги, полки, ящики и стойки)
  function convertSingleToModules(w) {
    normalizeWardrobe(w);
    var W = Math.max(300, Number(w.width) || 2000);
    var sec = Math.max(1, Math.min(8, Math.floor(Number(w.sections) || 3)));
    var totalDoors = Math.max(1, Math.floor(Number(w.doors) || sec));
    var rodsRem = Math.max(0, Math.floor(Number(w.rods) || 0));
    var shTotal = Math.max(0, Math.floor(Number(w.shelves) || 0));
    var dBall = Math.max(0, Math.floor(Number(w.drawersBall) || 0));
    var dFirm = Math.max(0, Math.floor(Number(w.drawersFirmax) || 0));
    var shelfWithRods = (w.shelfWithRods === "all_sections");

    var eachW = Math.floor(W / sec / 10) * 10;
    var remW = W - eachW * sec;
    var widths = [];
    for (var i = 0; i < sec; i++) widths.push(eachW);
    var wi = 0;
    while (remW >= 10) { widths[wi] += 10; remW -= 10; wi = (wi + 1) % sec; }
    if (remW > 0) widths[0] += remW;

    var doorsArr = [];
    var baseD = Math.floor(totalDoors / sec), remD = totalDoors % sec;
    for (var d = 0; d < sec; d++) doorsArr.push(Math.max(1, baseD + (d < remD ? 1 : 0)));

    var rodsArr = [];
    for (var r = 0; r < sec; r++) rodsArr.push(0);
    var ri = 0;
    while (rodsRem > 0) {
      if (rodsArr[ri] < 2) { rodsArr[ri]++; rodsRem--; }
      else if (ri === sec - 1) break;
      ri = (ri + 1) % sec;
    }

    var shArr = [];
    for (var s = 0; s < sec; s++) shArr.push(0);
    var targets = [];
    for (var si = 0; si < sec; si++) {
      if (shelfWithRods || rodsArr[si] === 0) targets.push(si);
    }
    if (!targets.length && shTotal > 0) targets.push(sec - 1);
    for (var lv = 0; lv < shTotal; lv++) shArr[targets[lv % targets.length]]++;

    var dSecIdx = (w.drawerSection && w.drawerSection !== "auto")
      ? Math.max(0, Math.min(sec - 1, Number(w.drawerSection) - 1))
      : (targets.length ? targets[0] : sec - 1);
    if (!shelfWithRods) {
      var nonRod = [];
      for (var nr = 0; nr < sec; nr++) if (rodsArr[nr] === 0) nonRod.push(nr);
      if (nonRod.length && (!w.drawerSection || w.drawerSection === "auto")) dSecIdx = nonRod[0];
    }

    var mods = [];
    for (var m = 0; m < sec; m++) {
      var mDr = (m === dSecIdx) ? (dFirm + dBall) : 0;
      var mDrType = dFirm >= dBall ? "firmax" : "ball";
      var spCfg = (w.secShelfSplits && w.secShelfSplits[String(m)]) || null;
      mods.push(createWardrobeModule(widths[m], {
        doors: doorsArr[m],
        rods: rodsArr[m],
        shelves: shArr[m],
        shelfPos: "auto",
        drawers: Math.min(12, mDr),
        drawersPerRow: (m === dSecIdx) ? (w.drawersPerRow || 1) : 1,
        shelvesUnderDrawers: (m === dSecIdx) ? (w.shelvesUnderDrawers || 0) : 0,
        drawerType: mDrType,
        shelfSplitMode: spCfg && spCfg.mode ? spCfg.mode : "auto",
        shelfSplitCols: w.shelfSplitCols || 2,
        shelfSplits: spCfg && Array.isArray(spCfg.indices) ? spCfg.indices.slice() : []
      }));
    }
    return mods;
  }

  function wardrobeGeo(w) {
    normalizeWardrobe(w);
    var effH = Math.max(900, (Number(w.height) || 2500) - (w.stretch ? 100 : 0));
    var D = Math.max(250, Number(w.depth) || 600);
    var hasAnt = !!w.antresol;
    var plinthMode = w.plinthMode || ((w.build === "builtin") ? "no_plinth_no_bottom" : "no_plinth_bottom");
    var hasPlinth = (plinthMode === "with_plinth");
    var hasBottom = (plinthMode !== "no_plinth_no_bottom");
    var reqPlinthH = hasPlinth ? Math.max(30, Math.min(250, Math.round(Number(w.plinthHeight) || 100))) : 0;
    var plinthH = hasPlinth ? Math.min(reqPlinthH, Math.max(30, effH - 600)) : 0;
    var reqAntH = Math.max(250, Number(w.antresolHeight) || 450);
    var maxAntH = Math.max(250, effH - plinthH - 600);
    var antH = hasAnt ? Math.min(reqAntH, maxAntH) : 0;
    var antClamped = hasAnt && (reqAntH > maxAntH);
    var mainH = Math.max(300, effH - antH - plinthH);
    var isModular = !!w.modular && Array.isArray(w.modules) && w.modules.length > 0;
    var antModular = isModular && hasAnt && (w.antresolModular !== false);

    var secPlan = [];
    var totalW = 0;
    var totalDoors = 0;
    var totalRods = 0;
    var totalShelfLevels = 0;
    var totalShelfParts = 0;
    var splitSectionsCount = 0;
    var totalStilesCount = 0;
    var dBallTotal = 0;
    var dFirmaxTotal = 0;
    var innerMainH = 0;
    var requestedW = Math.max(300, Number(w.width) || 2000);
    var widthMismatch = false;
    var wideDrawerMods = [];
    var narrowDrawerMods = [];
    var tightHangMods = [];
    var wideHalfShelves = [];

    if (isModular) {
      innerMainH = Math.max(100, mainH - (hasBottom ? 2 : 1) * W_THICK);
      var curX = 0;
      w.modules.forEach(function(m, idx) {
        var mw = Math.max(250, Math.round(Number(m.width) || 600));
        var md = Math.max(1, Math.min(4, Math.floor(Number(m.doors) || 1)));
        var mr = Math.max(0, Math.min(2, Math.floor(Number(m.rods) || 0)));
        var ms = Math.max(0, Math.min(20, Math.floor(Number(m.shelves) || 0)));
        var mpos = m.shelfPos || "auto";
        var mdr = Math.max(0, Math.min(12, Math.floor(Number(m.drawers) || 0)));
        var mdrCols = Math.max(1, Math.min(3, Math.floor(Number(m.drawersPerRow) || 1)));
        var mUnder = mdr > 0 ? Math.max(0, Math.min(6, Math.floor(Number(m.shelvesUnderDrawers) || 0))) : 0;
        var mdt = m.drawerType === "ball" ? "ball" : "firmax";
        var mSplitMode = m.shelfSplitMode || "auto";
        var mSplitCols = (Number(m.shelfSplitCols) === 3) ? 3 : 2;
        var mSplitIdx = Array.isArray(m.shelfSplits) ? m.shelfSplits : [];

        var clearW = Math.max(100, mw - 2 * W_THICK);
        var zones = computeSectionZones(innerMainH, mr, ms, mpos, mdr, mdt, {
          drawersPerRow: mdrCols,
          shelvesUnderDrawers: mUnder,
          clearW: clearW,
          splitMode: mSplitMode,
          splitIndices: mSplitIdx,
          splitCols: mSplitCols
        });
        var effDrCols = zones.drCols;
        var drColClearW = mdr > 0 ? Math.max(80, (clearW - (effDrCols - 1) * W_THICK) / effDrCols) : clearW;
        var splitShelves = zones.stiles.length > 0;
        var splitShelfW = splitShelves ? Math.max(50, (clearW - (mSplitCols - 1) * W_THICK) / mSplitCols) : clearW;
        var shLevelsHere = zones.shelfItems.length;
        var shParts = zones.solidBoardsCount + zones.splitBoardPiecesCount;

        if (splitShelves) {
          splitSectionsCount++;
          totalStilesCount += zones.stiles.length * (mSplitCols - 1);
          if (splitShelfW > W_SHELF_SPLIT_LIMIT) wideHalfShelves.push("М" + (idx + 1) + " (" + Math.round(splitShelfW) + " мм)");
        }
        if (mdr > 0 && drColClearW > 700) wideDrawerMods.push("М" + (idx + 1) + " (" + Math.round(drColClearW) + " мм)");
        if (mdr > 0 && effDrCols > 1 && drColClearW < 220) narrowDrawerMods.push("М" + (idx + 1) + " (" + Math.round(drColClearW) + " мм)");
        if (mr > 0 && zones.minHangH < 680) tightHangMods.push("М" + (idx + 1) + " (" + Math.round(zones.minHangH) + " мм)");

        totalW += mw;
        if (w.doorKind === "hinged") totalDoors += md;
        totalRods += mr;
        totalShelfLevels += shLevelsHere;
        totalShelfParts += shParts;
        if (mdt === "ball") dBallTotal += mdr; else dFirmaxTotal += mdr;

        secPlan.push({
          idx: idx,
          label: "М" + (idx + 1),
          xMm: curX,
          wMm: mw,
          doors: md,
          clearW: clearW,
          rods: mr,
          shelves: ms,
          shelvesUnder: mUnder,
          totalShelvesHere: shLevelsHere,
          shelfPos: mpos,
          drCount: mdr,
          drCols: effDrCols,
          drRows: zones.drRows,
          drColClearW: drColClearW,
          drType: mdt,
          shelfSplitMode: mSplitMode,
          shelfSplitCols: mSplitCols,
          splitShelves: splitShelves,
          halfShelfW: splitShelfW,
          shelfParts: shParts,
          zones: zones
        });
        curX += mw;
      });
      if (w.doorKind !== "hinged") totalDoors = Math.max(1, Math.floor(Number(w.doors) || 2));
      widthMismatch = Math.abs(totalW - requestedW) >= 2;
    } else {
      totalW = requestedW;
      var sec = Math.max(1, Math.floor(Number(w.sections) || 3));
      totalDoors = Math.max(1, Math.floor(Number(w.doors) || 4));
      var reqRods = Math.max(0, Math.floor(Number(w.rods) || 0));
      var shelfLevels = Math.max(0, Math.floor(Number(w.shelves) || 0));
      dBallTotal = Math.max(0, Math.floor(Number(w.drawersBall) || 0));
      dFirmaxTotal = Math.max(0, Math.floor(Number(w.drawersFirmax) || 0));
      var shelfWithRods = (w.shelfWithRods === "all_sections");
      var sDrColsReq = Math.max(1, Math.min(3, Math.floor(Number(w.drawersPerRow) || 1)));
      var sUnderReq = Math.max(0, Math.min(6, Math.floor(Number(w.shelvesUnderDrawers) || 0)));
      var sSplitCols = (Number(w.shelfSplitCols) === 3) ? 3 : 2;

      var topTh = (w.build === "case") ? W_THICK : 0;
      var botTh = hasBottom ? W_THICK : 0;
      innerMainH = Math.max(100, mainH - topTh - botTh);
      var verticalBoardsMain = w.build === "case" ? (sec + 1) : Math.max(0, sec - 1);
      var clearSecW = Math.max(100, (totalW - verticalBoardsMain * W_THICK) / sec);

      var rodsCounts = new Array(sec);
      for (var rc = 0; rc < sec; rc++) rodsCounts[rc] = 0;
      var rLeft = Math.min(reqRods, sec * 2);
      var rPass = 0;
      while (rLeft > 0 && rPass++ < 2) {
        for (var rci = 0; rci < sec && rLeft > 0; rci++) {
          if (rodsCounts[rci] < 2) { rodsCounts[rci]++; rLeft--; }
        }
      }
      totalRods = rodsCounts.reduce(function(s, v) { return s + v; }, 0);

      var shelfCounts = new Array(sec);
      for (var sc0 = 0; sc0 < sec; sc0++) shelfCounts[sc0] = 0;
      var shelfSecIdx = [];
      for (var i = 0; i < sec; i++) {
        if (shelfWithRods || rodsCounts[i] === 0) shelfSecIdx.push(i);
      }
      if (!shelfSecIdx.length && shelfLevels > 0) shelfSecIdx.push(sec - 1);
      for (var lv = 0; lv < shelfLevels; lv++) shelfCounts[shelfSecIdx[lv % shelfSecIdx.length]]++;

      var dTotal = dBallTotal + dFirmaxTotal;
      var dSecIdx = -1;
      if (dTotal > 0) {
        if (w.drawerSection && w.drawerSection !== "auto") {
          dSecIdx = Math.max(0, Math.min(sec - 1, Number(w.drawerSection) - 1));
        } else {
          var noRodIdx = [];
          for (var nr = 0; nr < sec; nr++) if (rodsCounts[nr] === 0) noRodIdx.push(nr);
          dSecIdx = noRodIdx.length ? noRodIdx[0] : (shelfSecIdx.length ? shelfSecIdx[0] : sec - 1);
        }
      }
      var dMainType = dFirmaxTotal >= dBallTotal ? "firmax" : "ball";

      var secSlotW = totalW / sec;
      for (var si = 0; si < sec; si++) {
        var sSh = shelfCounts[si];
        var sR = rodsCounts[si];
        var sDr = (si === dSecIdx) ? dTotal : 0;
        var sUnder = (sDr > 0) ? sUnderReq : 0;
        var sCfg = (w.secShelfSplits && w.secShelfSplits[String(si)]) || { mode: "auto", indices: [] };
        var zonesS = computeSectionZones(innerMainH, sR, sSh, "auto", sDr, dMainType, {
          drawersPerRow: sDrColsReq,
          shelvesUnderDrawers: sUnder,
          clearW: clearSecW,
          splitMode: sCfg.mode || "auto",
          splitIndices: Array.isArray(sCfg.indices) ? sCfg.indices : [],
          splitCols: sSplitCols
        });
        var sDrCols = zonesS.drCols;
        var sDrColW = sDr > 0 ? Math.max(80, (clearSecW - (sDrCols - 1) * W_THICK) / sDrCols) : clearSecW;
        var sSplit = zonesS.stiles.length > 0;
        var sHalf = sSplit ? Math.max(50, (clearSecW - (sSplitCols - 1) * W_THICK) / sSplitCols) : clearSecW;
        var sLevelsHere = zonesS.shelfItems.length;
        var sParts = zonesS.solidBoardsCount + zonesS.splitBoardPiecesCount;

        if (sSplit) {
          splitSectionsCount++;
          totalStilesCount += zonesS.stiles.length * (sSplitCols - 1);
          if (sHalf > W_SHELF_SPLIT_LIMIT) wideHalfShelves.push("С" + (si + 1) + " (" + Math.round(sHalf) + " мм)");
        }
        if (sDr > 0 && sDrColW > 700) wideDrawerMods.push("С" + (si + 1) + " (" + Math.round(sDrColW) + " мм)");
        if (sDr > 0 && sDrCols > 1 && sDrColW < 220) narrowDrawerMods.push("С" + (si + 1) + " (" + Math.round(sDrColW) + " мм)");
        if (sR > 0 && zonesS.minHangH < 680) tightHangMods.push("С" + (si + 1) + " (" + Math.round(zonesS.minHangH) + " мм)");

        totalShelfLevels += sLevelsHere;
        totalShelfParts += sParts;

        secPlan.push({
          idx: si,
          label: "С" + (si + 1),
          xMm: si * secSlotW,
          wMm: secSlotW,
          doors: 0,
          clearW: clearSecW,
          rods: sR,
          shelves: sSh,
          shelvesUnder: sUnder,
          totalShelvesHere: sLevelsHere,
          shelfPos: "auto",
          drCount: sDr,
          drCols: sDrCols,
          drRows: zonesS.drRows,
          drColClearW: sDrColW,
          drType: dMainType,
          shelfSplitMode: sCfg.mode || "auto",
          shelfSplitCols: sSplitCols,
          splitShelves: sSplit,
          halfShelfW: sHalf,
          shelfParts: sParts,
          zones: zonesS
        });
      }
    }

    var firstSec = secPlan[0] || { clearW: totalW, halfShelfW: totalW, splitShelves: false };
    var anySplit = splitSectionsCount > 0;
    var singleShelfClear = !isModular ? firstSec.clearW : Math.max.apply(null, secPlan.map(function(s) { return s.clearW; }));
    var singleHalfW = !isModular ? firstSec.halfShelfW : Math.max.apply(null, secPlan.map(function(s) { return s.halfShelfW; }));

    return {
      isModular: isModular,
      antModular: antModular,
      requestedW: requestedW,
      widthMismatch: widthMismatch,
      W: totalW, effH: effH, D: D,
      sec: secPlan.length,
      doors: totalDoors,
      rods: totalRods,
      shelfLevels: totalShelfLevels,
      totalShelfParts: totalShelfParts,
      splitSectionsCount: splitSectionsCount,
      totalStilesCount: totalStilesCount,
      splitShelves: anySplit,
      clearSecW: singleShelfClear,
      halfShelfW: singleHalfW,
      dBallTotal: dBallTotal,
      dFirmaxTotal: dFirmaxTotal,
      plinthMode: plinthMode, hasPlinth: hasPlinth, hasBottom: hasBottom, plinthH: plinthH,
      hasAnt: hasAnt, reqAntH: reqAntH, antH: antH, antClamped: antClamped, mainH: mainH,
      innerMainH: innerMainH,
      allRodsWithShelves: (!isModular && w.shelfWithRods !== "all_sections" && totalRods >= secPlan.length && totalShelfLevels > 0),
      wideDrawerMods: wideDrawerMods,
      narrowDrawerMods: narrowDrawerMods,
      tightHangMods: tightHangMods,
      wideHalfShelves: wideHalfShelves,
      secPlan: secPlan
    };
  }

  var W_MAT_LABELS = {
    uvadrev_plain: "Увадрев однот.",
    uvadrev_wood: "Увадрев дерево",
    egger_plain: "Эггер однот.",
    egger_wood: "Эггер дерево"
  };

  var W_CAT_STYLES = {
    body:    { fill: "#dbeafe", stroke: "#2563eb", text: "#1e3a8a", title: "Корпус осн." },
    ant:     { fill: "#d1fae5", stroke: "#059669", text: "#065f46", title: "Антресоль" },
    shelf:   { fill: "#fef3c7", stroke: "#d97706", text: "#92400e", title: "Полки" },
    divider: { fill: "#e0e7ff", stroke: "#4f46e5", text: "#312e81", title: "Перег. деления" },
    drawer:  { fill: "#fce7f3", stroke: "#db2777", text: "#831843", title: "Ящики" },
    facade:  { fill: "#f1f5f9", stroke: "#0f172a", text: "#0f172a", title: "Фасады" },
    plinth:  { fill: "#cbd5e1", stroke: "#475569", text: "#0f172a", title: "Цоколь / опоры" },
    filler:    { fill: "#ccfbf1", stroke: "#0d9488", text: "#115e59", title: "Доборы" },
    counter32: { fill: "#fde68a", stroke: "#b45309", text: "#78350f", title: "Столешница 32 мм (2×16)" }
  };

  function getSheetFormat(matKey, pr) {
    var isEgger = String(matKey || "").indexOf("egger") === 0;
    var L = Math.max(1000, Number(isEgger ? pr.sheetLEgger : pr.sheetLUvadrev) || (isEgger ? 2800 : 2750));
    var W = Math.max(600, Number(isEgger ? pr.sheetWEgger : pr.sheetWUvadrev) || (isEgger ? 2070 : 1830));
    var area = Number(isEgger ? pr.sheetAreaEgger : pr.sheetAreaUvadrev) || ((L * W) / 1e6);
    var isWood = String(matKey || "").indexOf("_wood") >= 0;
    return { key: matKey, label: W_MAT_LABELS[matKey] || matKey, L: L, W: W, area: area, isWood: isWood };
  }

  function resolveAllowRotate(matKey, grainMode) {
    if (grainMode === "allow") return true;
    if (grainMode === "lock") return false;
    return String(matKey || "").indexOf("_wood") < 0;
  }

  // Деталировка шкафа: поддерживает и единый корпус, и раздельные модули с полками/штангами/ящиками
  function buildWardrobeParts(w, g) {
    var innerMainH = g.innerMainH;
    var innerAntH = g.hasAnt ? Math.max(100, g.antH - 2 * W_THICK) : 0;
    var shelfDepth = Math.max(100, g.D - 20);

    var bodyParts = [];
    var facParts = [];

    function pushPart(arr, name, shortName, l, width, qty, cat, grainNote) {
      var ll = Math.max(10, Math.round(l));
      var ww = Math.max(10, Math.round(width));
      var q = Math.max(0, Math.floor(qty));
      if (q <= 0) return;
      for (var i = 0; i < q; i++) {
        arr.push({ name: name, short: shortName, l: ll, w: ww, cat: cat, grainNote: grainNote });
      }
    }

    if (g.isModular) {
      // Каждый модуль — отдельный независимый корпус (2 боковины + крышка + дно)
      g.secPlan.forEach(function(sp) {
        var tag = sp.label;
        pushPart(bodyParts, "Крышка " + tag, "Кр." + tag, sp.wMm, g.D, 1, "body", "вдоль ширины");
        if (g.hasBottom) pushPart(bodyParts, "Дно " + tag, "Дно " + tag, sp.wMm, g.D, 1, "body", "вдоль ширины");
        pushPart(bodyParts, "Боковина " + tag, "Бок." + tag, innerMainH, g.D, 2, "body", "вдоль высоты");

        // Полки (цельные и разделённые стойками — включая полки под ящиками)
        if (sp.zones.solidBoardsCount > 0) {
          pushPart(bodyParts, "Полка цельная"  + " (" + tag + ")", "Пол."  + tag, Math.round(sp.clearW), shelfDepth, sp.zones.solidBoardsCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.splitBoardPiecesCount > 0) {
          var fracLbl = sp.shelfSplitCols === 3 ? "⅓" : "½";
          pushPart(bodyParts, "Полка " + fracLbl  + " (" + tag + ")", "Пол" + fracLbl  + tag, Math.round(sp.halfShelfW), shelfDepth, sp.zones.splitBoardPiecesCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.stiles.length > 0) {
          sp.zones.stiles.forEach(function(st) {
            var divH = Math.max(60, Math.round(st.z1 - st.z0));
            pushPart(bodyParts, "Стойка деления полок"  + " (" + tag + ")", "Ст."  + tag, divH, shelfDepth, Math.max(1, st.cols - 1), "divider", "вдоль высоты");
          });
        }
        // Полка-разделитель между двойными штангами
        if (sp.rods >= 2 && sp.zones.rodSepZ != null) {
          pushPart(bodyParts, "Полка межд. штанг"  + " (" + tag + ")", "П.шт."  + tag, Math.round(sp.clearW), shelfDepth, 1, "shelf", "вдоль ширины");
        }
        // Ящики (с учётом нескольких ящиков в ряду и разделительных стоек между колонками)
        if (sp.drCount > 0) {
          var dwFull = Math.max(200, Math.round(sp.clearW));
          var drColW = Math.max(140, Math.round(sp.drColClearW || sp.clearW));
          var boxD = Math.max(250, Math.min(500, Math.round((g.D - 100) / 10) * 10));
          var slideGap = sp.drType === "firmax" ? 42 : 26;
          var boxW = Math.max(110, drColW - slideGap);
          var boxH = 160;
          pushPart(bodyParts, "Крышка блока ящиков"  + " (" + tag + ")", "Кр.ящ."  + tag, dwFull, shelfDepth, 1, "drawer", "вдоль ширины");
          if (sp.drCols > 1) {
            var drDivH = Math.max(100, Math.round(sp.zones.drH - W_THICK));
            pushPart(bodyParts, "Стойка между ящиками"  + " (" + tag + ")", "Ст.ящ."  + tag, drDivH, shelfDepth, sp.drCols - 1, "divider", "вдоль высоты");
          }
          pushPart(bodyParts, "Боковина ящика"  + " (" + tag + ")", "Б.ящ."  + tag, boxD, boxH, sp.drCount * 2, "drawer", "вдоль глубины");
          pushPart(bodyParts, "Перед./задн. стенка ящ."  + " (" + tag + ")", "С.ящ."  + tag, Math.max(90, boxW - 32), boxH, sp.drCount * 2, "drawer", "вдоль ширины");
          pushPart(bodyParts, "Фасад ящика внутр."  + " (" + tag + ")", "Ф.ящ."  + tag, Math.max(120, drColW - 4), 180, sp.drCount, "drawer", "вдоль ширины");
        }

        // Отдельная антресоль над модулем (если включено деление антресолей)
        if (g.hasAnt && g.antModular) {
          pushPart(bodyParts, "Дно антресоли " + tag, "Д.ан." + tag, sp.wMm, g.D, 1, "ant", "вдоль ширины");
          pushPart(bodyParts, "Крышка антресоли " + tag, "К.ан." + tag, sp.wMm, g.D, 1, "ant", "вдоль ширины");
          pushPart(bodyParts, "Боковина антресоли " + tag, "Б.ан." + tag, innerAntH, g.D, 2, "ant", "вдоль высоты");
        }

        // Фасады по модулю (для распашного шкафа)
        if (w.doorKind === "hinged") {
          var mDoorW = Math.max(150, Math.round(sp.wMm / sp.doors) - 4);
          pushPart(facParts, "Фасад осн. " + tag, "Фас." + tag, Math.max(100, g.mainH - 4), mDoorW, sp.doors, "facade", "вдоль высоты");
          if (g.hasAnt) {
            pushPart(facParts, "Фасад антр. " + tag, "Ф.ан." + tag, Math.max(100, g.antH - 4), mDoorW, sp.doors, "facade", "вдоль высоты");
          }
        }
      });

      // Единая антресоль сверху (если снята галочка «Антресоли тоже по модулям»)
      if (g.hasAnt && !g.antModular) {
        pushPart(bodyParts, "Дно антресоли (общая)", "Дно антр.", g.W, g.D, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Крышка антресоли (общая)", "Кр.антр.", g.W, g.D, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Боковина антресоли", "Бок.антр.", innerAntH, g.D, 2, "ant", "вдоль высоты");
        if (g.sec > 1) pushPart(bodyParts, "Перегородка антресоли", "Пер.антр.", innerAntH, g.D, g.sec - 1, "ant", "вдоль высоты");
      }

      // Фасады для купе (идут по общей ширине шкафа)
      if (w.doorKind !== "hinged") {
        var slDoorW = Math.max(250, Math.round((g.W + 30 * Math.max(0, g.doors - 1)) / g.doors));
        pushPart(facParts, "Фасад купе осн.", "Фас.осн.", Math.max(100, g.mainH - 4), slDoorW, g.doors, "facade", "вдоль высоты");
        if (g.hasAnt) pushPart(facParts, "Фасад купе антр.", "Фас.антр.", Math.max(100, g.antH - 4), slDoorW, g.doors, "facade", "вдоль высоты");
      }
    } else {
      // Единый корпус (общие секции)
      if (w.build === "case") {
        pushPart(bodyParts, "Крышка осн. корпуса", "Крыш.осн", g.W, g.D, 1, "body", "вдоль ширины");
        pushPart(bodyParts, "Боковина осн. корпуса", "Бок.осн", innerMainH, g.D, 2, "body", "вдоль высоты");
      }
      if (g.hasBottom) {
        pushPart(bodyParts, "Дно осн. корпуса", "Дно осн.", g.W, g.D, 1, "body", "вдоль ширины");
      }
      if (g.sec > 1) {
        pushPart(bodyParts, "Перегородка секции", "Перег.", innerMainH, g.D, g.sec - 1, "body", "вдоль высоты");
      }

      g.secPlan.forEach(function(sp) {
        // Полки (цельные и разделённые стойками — включая полки под ящиками)
        if (sp.zones.solidBoardsCount > 0) {
          pushPart(bodyParts, "Полка цельная", "Пол.", Math.round(sp.clearW), shelfDepth, sp.zones.solidBoardsCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.splitBoardPiecesCount > 0) {
          var fracLbl = sp.shelfSplitCols === 3 ? "⅓" : "½";
          pushPart(bodyParts, "Полка " + fracLbl, "Пол" + fracLbl, Math.round(sp.halfShelfW), shelfDepth, sp.zones.splitBoardPiecesCount, "shelf", "вдоль ширины");
        }
        if (sp.zones.stiles.length > 0) {
          sp.zones.stiles.forEach(function(st) {
            var divH = Math.max(60, Math.round(st.z1 - st.z0));
            pushPart(bodyParts, "Стойка деления полок", "Ст.", divH, shelfDepth, Math.max(1, st.cols - 1), "divider", "вдоль высоты");
          });
        }
        // Полка-разделитель между двойными штангами
        if (sp.rods >= 2 && sp.zones.rodSepZ != null) {
          pushPart(bodyParts, "Полка межд. штанг", "П.шт.", Math.round(sp.clearW), shelfDepth, 1, "shelf", "вдоль ширины");
        }
        // Ящики (с учётом нескольких ящиков в ряду и разделительных стоек между колонками)
        if (sp.drCount > 0) {
          var dwFull = Math.max(200, Math.round(sp.clearW));
          var drColW = Math.max(140, Math.round(sp.drColClearW || sp.clearW));
          var boxD = Math.max(250, Math.min(500, Math.round((g.D - 100) / 10) * 10));
          var slideGap = sp.drType === "firmax" ? 42 : 26;
          var boxW = Math.max(110, drColW - slideGap);
          var boxH = 160;
          pushPart(bodyParts, "Крышка блока ящиков", "Кр.ящ.", dwFull, shelfDepth, 1, "drawer", "вдоль ширины");
          if (sp.drCols > 1) {
            var drDivH = Math.max(100, Math.round(sp.zones.drH - W_THICK));
            pushPart(bodyParts, "Стойка между ящиками", "Ст.ящ.", drDivH, shelfDepth, sp.drCols - 1, "divider", "вдоль высоты");
          }
          pushPart(bodyParts, "Боковина ящика", "Б.ящ.", boxD, boxH, sp.drCount * 2, "drawer", "вдоль глубины");
          pushPart(bodyParts, "Перед./задн. стенка ящ.", "С.ящ.", Math.max(90, boxW - 32), boxH, sp.drCount * 2, "drawer", "вдоль ширины");
          pushPart(bodyParts, "Фасад ящика внутр.", "Ф.ящ.", Math.max(120, drColW - 4), 180, sp.drCount, "drawer", "вдоль ширины");
        }
      });

      if (g.hasAnt) {
        pushPart(bodyParts, "Дно антресоли (отд. корп.)", "Дно антр.", g.W, g.D, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Крышка антресоли (отд. корп.)", "Кр.антр.", g.W, g.D, 1, "ant", "вдоль ширины");
        pushPart(bodyParts, "Боковина антресоли", "Бок.антр.", innerAntH, g.D, 2, "ant", "вдоль высоты");
        if (g.sec > 1) pushPart(bodyParts, "Перегородка антресоли", "Пер.антр.", innerAntH, g.D, g.sec - 1, "ant", "вдоль высоты");
      }

      var doorW = w.doorKind === "sliding"
        ? Math.max(250, Math.round((g.W + 30 * Math.max(0, g.doors - 1)) / g.doors))
        : Math.max(150, Math.round(g.W / g.doors) - 4);
      pushPart(facParts, "Фасад осн. (створка)", "Фас.осн.", Math.max(100, g.mainH - 4), doorW, g.doors, "facade", "вдоль высоты");
      if (g.hasAnt) {
        pushPart(facParts, "Фасад антресоли", "Фас.антр.", Math.max(100, g.antH - 4), doorW, g.doors, "facade", "вдоль высоты");
      }
    }

    if (g.hasPlinth && g.plinthH > 0) {
      pushPart(bodyParts, "Планка цоколя (перед.)", "Цоколь", g.W, g.plinthH, 1, "plinth", "вдоль ширины");
      var supQty = Math.max(2, Math.floor(g.W / 900) + 1);
      pushPart(bodyParts, "Опора цоколя (попереч.)", "Оп.цок.", Math.max(100, g.D - 50), g.plinthH, supQty, "plinth", "вдоль глубины");
    }

    function sumArea(arr) { return arr.reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0); }
    var mainBodyParts = bodyParts.filter(function(p) { return p.cat !== "ant"; });
    var antBodyParts = bodyParts.filter(function(p) { return p.cat === "ant"; });
    var shelvesArea = bodyParts.filter(function(p) { return p.cat === "shelf"; }).reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0);
    var divArea = bodyParts.filter(function(p) { return p.cat === "divider"; }).reduce(function(s, p) { return s + (p.l * p.w) / 1e6; }, 0);

    return {
      bodyParts: bodyParts,
      facParts: facParts,
      mainBodyArea: sumArea(mainBodyParts),
      antBodyArea: sumArea(antBodyParts),
      shelvesArea: shelvesArea,
      splitDividersArea: divArea,
      bodyArea: sumArea(bodyParts),
      facArea: sumArea(facParts)
    };
  }

  // Склейка смежных свободных прямоугольников (точное совпадение границ без потери пропила)
  function mergeFreeRects(free) {
    var changed = true;
    var guard = 0;
    while (changed && guard++ < 64) {
      changed = false;
      for (var i = 0; i < free.length; i++) {
        for (var j = i + 1; j < free.length; j++) {
          var a = free[i], b = free[j];
          if (Math.abs(a.y - b.y) < 0.01 && Math.abs(a.h - b.h) < 0.01) {
            if (Math.abs((a.x + a.w) - b.x) < 0.01) {
              a.w += b.w; free.splice(j, 1); changed = true; break;
            }
            if (Math.abs((b.x + b.w) - a.x) < 0.01) {
              a.x = b.x; a.w += b.w; free.splice(j, 1); changed = true; break;
            }
          }
          if (Math.abs(a.x - b.x) < 0.01 && Math.abs(a.w - b.w) < 0.01) {
            if (Math.abs((a.y + a.h) - b.y) < 0.01) {
              a.h += b.h; free.splice(j, 1); changed = true; break;
            }
            if (Math.abs((b.y + b.h) - a.y) < 0.01) {
              a.y = b.y; a.h += b.h; free.splice(j, 1); changed = true; break;
            }
          }
        }
        if (changed) break;
      }
    }
  }

  function scoreGuillotineFit(fr, pw, ph, si, fitMode) {
    var rw = fr.w - pw, rh = fr.h - ph;
    if (fitMode === "baf") return [rw * rh, Math.min(rw, rh), si];
    if (fitMode === "blsf") return [Math.max(rw, rh), Math.min(rw, rh), si];
    if (fitMode === "first") return [si, Math.min(rw, rh), Math.max(rw, rh)];
    return [Math.min(rw, rh), Math.max(rw, rh), si]; // bssf
  }

  function isBetterScore(a, b) {
    return a[0] < b[0] || (a[0] === b[0] && (a[1] < b[1] || (a[1] === b[1] && a[2] < b[2])));
  }

  function chooseGuillotineSplit(frSel, pw, ph, kerf, splitMode) {
    var remW = frSel.w - pw - kerf;
    var remH = frSel.h - ph - kerf;
    if (splitMode === "horiz") return true;
    if (splitMode === "vert") return false;
    if (splitMode === "shorter") return (frSel.w <= frSel.h);
    if (splitMode === "maxarea") {
      var hMax = Math.max(Math.max(0, remW) * ph, frSel.w * Math.max(0, remH));
      var vMax = Math.max(pw * Math.max(0, remH), Math.max(0, remW) * frSel.h);
      return hMax >= vMax;
    }
    return (remW <= remH); // minrem
  }

  // Гильотинная 2D-укладка на листы ЛДСП с учётом опиловки, пропила, направления текстуры и слияния остатков
  function guillotinePackOnce(parts, sheetL, sheetW, kerf, trim, allowRotate, sortKey, splitMode, fitMode) {
    var uL = Math.max(100, sheetL - 2 * trim);
    var uW = Math.max(100, sheetW - 2 * trim);
    var ordered = parts.slice().sort(function(a, b) {
      if (sortKey === "area") return (b.l * b.w - a.l * a.w) || (Math.max(b.l, b.w) - Math.max(a.l, a.w));
      if (sortKey === "length") return (b.l - a.l) || (b.w - a.w);
      if (sortKey === "width") return (b.w - a.w) || (b.l - a.l);
      if (sortKey === "perim") return ((b.l + b.w) - (a.l + a.w)) || (b.l * b.w - a.l * a.w);
      return (Math.max(b.l, b.w) - Math.max(a.l, a.w)) || (b.l * b.w - a.l * a.w) || (b.l - a.l);
    });

    var sheets = [];
    var unplaced = [];

    ordered.forEach(function(pt) {
      var fitsN = (pt.l <= uL && pt.w <= uW);
      var fitsR = allowRotate && (pt.w <= uL && pt.l <= uW) && (pt.l !== pt.w);
      if (!fitsN && !fitsR) {
        unplaced.push(pt);
        return;
      }

      var best = null;
      for (var si = 0; si < sheets.length; si++) {
        var free = sheets[si].free;
        for (var fi = 0; fi < free.length; fi++) {
          var fr = free[fi];
          if (fitsN && pt.l <= fr.w && pt.w <= fr.h) {
            var s1 = scoreGuillotineFit(fr, pt.l, pt.w, si, fitMode);
            if (!best || isBetterScore(s1, best.s)) best = { s: s1, si: si, fi: fi, w: pt.l, h: pt.w, rot: false };
          }
          if (fitsR && pt.w <= fr.w && pt.l <= fr.h) {
            var s2 = scoreGuillotineFit(fr, pt.w, pt.l, si, fitMode);
            if (!best || isBetterScore(s2, best.s)) best = { s: s2, si: si, fi: fi, w: pt.w, h: pt.l, rot: true };
          }
        }
      }

      var sh, frSel, pw, ph, rot;
      if (!best) {
        sh = { free: [{ x: 0, y: 0, w: uL, h: uW }], placed: [] };
        sheets.push(sh);
        frSel = sh.free.pop();
        if (fitsN) { pw = pt.l; ph = pt.w; rot = false; }
        else { pw = pt.w; ph = pt.l; rot = true; }
      } else {
        sh = sheets[best.si];
        frSel = sh.free.splice(best.fi, 1)[0];
        pw = best.w; ph = best.h; rot = best.rot;
      }

      sh.placed.push({
        part: pt,
        x: frSel.x + trim,
        y: frSel.y + trim,
        w: pw,
        h: ph,
        rot: rot
      });

      var remW = frSel.w - pw - kerf;
      var remH = frSel.h - ph - kerf;
      var splitH = chooseGuillotineSplit(frSel, pw, ph, kerf, splitMode);

      if (splitH) {
        if (remW > 0) sh.free.push({ x: frSel.x + pw + kerf, y: frSel.y, w: remW, h: ph });
        if (remH > 0) sh.free.push({ x: frSel.x, y: frSel.y + ph + kerf, w: frSel.w, h: remH });
      } else {
        if (remH > 0) sh.free.push({ x: frSel.x, y: frSel.y + ph + kerf, w: pw, h: remH });
        if (remW > 0) sh.free.push({ x: frSel.x + pw + kerf, y: frSel.y, w: remW, h: frSel.h });
      }
      mergeFreeRects(sh.free);
    });

    var lastMaxFree = 0;
    var bigOffcutsArea = 0;
    if (sheets.length) {
      sheets[sheets.length - 1].free.forEach(function(fr) {
        var a = fr.w * fr.h;
        if (a > lastMaxFree) lastMaxFree = a;
      });
      sheets.forEach(function(sObj) {
        sObj.free.forEach(function(fr) {
          if (fr.w >= 250 && fr.h >= 250) bigOffcutsArea += (fr.w * fr.h);
        });
      });
    }
    return { unplacedCount: unplaced.length, sheetCount: sheets.length, lastMaxFree: lastMaxFree, bigOffcutsArea: bigOffcutsArea, sheets: sheets, unplaced: unplaced };
  }

  function finalizePackedGroup(best, parts, fmtInfo, kerf, trim, allowRotate) {
    var sheetAreaTotal = (fmtInfo.L * fmtInfo.W) / 1e6;
    var placedArea = 0;
    var unplacedArea = best.unplaced.reduce(function(s, pt) { return s + (pt.l * pt.w) / 1e6; }, 0);
    best.sheets.forEach(function(sh) {
      var used = sh.placed.reduce(function(s, pl) { return s + (pl.w * pl.h) / 1e6; }, 0);
      sh.usedArea = used;
      sh.utilPct = sheetAreaTotal > 0 ? (used / sheetAreaTotal) * 100 : 0;
      sh.offcutArea = Math.max(0, sheetAreaTotal - used);
      placedArea += used;
      sh.freeAbs = sh.free.map(function(fr) { return { x: fr.x + trim, y: fr.y + trim, w: fr.w, h: fr.h }; });
    });
    var totalSheetArea = best.sheetCount * sheetAreaTotal;
    return {
      fmt: fmtInfo,
      kerf: kerf,
      trim: trim,
      allowRotate: allowRotate,
      partsCount: parts.length,
      sheetCount: best.sheetCount,
      sheets: best.sheets,
      unplaced: best.unplaced,
      placedArea: placedArea,
      unplacedArea: unplacedArea,
      totalSheetArea: totalSheetArea,
      avgUtilPct: totalSheetArea > 0 ? (placedArea / totalSheetArea) * 100 : 0,
      wastePct: totalSheetArea > 0 ? ((totalSheetArea - placedArea) / totalSheetArea) * 100 : 0
    };
  }

  function packSheets2D(parts, matKey, fmtInfo, kerf, trim, grainMode) {
    var allowRotate = resolveAllowRotate(matKey, grainMode);
    if (!parts || !parts.length) {
      return finalizePackedGroup({ sheets: [], unplaced: [], sheetCount: 0, unplacedCount: 0, lastMaxFree: 0, bigOffcutsArea: 0 }, [], fmtInfo, kerf, trim, allowRotate);
    }
    var sortKeys = ["maxside", "area", "length", "width", "perim"];
    var splitModes = ["shorter", "horiz", "vert", "minrem", "maxarea"];
    var fitModes = ["bssf", "baf", "blsf"];
    var best = null;
    function consider(r) {
      if (!best ||
          r.unplacedCount < best.unplacedCount ||
          (r.unplacedCount === best.unplacedCount && r.sheetCount < best.sheetCount) ||
          (r.unplacedCount === best.unplacedCount && r.sheetCount === best.sheetCount && r.lastMaxFree > best.lastMaxFree) ||
          (r.unplacedCount === best.unplacedCount && r.sheetCount === best.sheetCount && r.lastMaxFree === best.lastMaxFree && r.bigOffcutsArea > best.bigOffcutsArea)) {
        best = r;
      }
    }
    for (var i = 0; i < sortKeys.length; i++) {
      for (var j = 0; j < splitModes.length; j++) {
        for (var k = 0; k < fitModes.length; k++) {
          consider(guillotinePackOnce(parts, fmtInfo.L, fmtInfo.W, kerf, trim, allowRotate, sortKeys[i], splitModes[j], fitModes[k]));
        }
      }
    }
    // Дополнительный прогон «заполнять первый лист» для смешанных крупных+мелких деталей
    ["maxside", "area"].forEach(function(sk) {
      ["horiz", "vert", "maxarea"].forEach(function(sm) {
        consider(guillotinePackOnce(parts, fmtInfo.L, fmtInfo.W, kerf, trim, allowRotate, sk, sm, "first"));
      });
    });
    return finalizePackedGroup(best, parts, fmtInfo, kerf, trim, allowRotate);
  }

  // Попытка доложить мелкие детали в деловой остаток уже разложенных листов без добавления нового листа
  function tryPackPartsIntoExistingSheets(baseParts, basePack, extraParts, matKey, fmtInfo, kerf, trim, grainMode) {
    if (!extraParts || !extraParts.length) {
      return { allFit: true, pack: basePack, placedExtra: [], overflow: [] };
    }
    var combined = baseParts.concat(extraParts);
    var fullTry = packSheets2D(combined, matKey, fmtInfo, kerf, trim, grainMode);
    if (fullTry.sheetCount <= basePack.sheetCount && fullTry.unplaced.length <= basePack.unplaced.length) {
      return { allFit: true, pack: fullTry, placedExtra: extraParts.slice(), overflow: [] };
    }
    // Жадно докладываем те детали, которые помещаются в остаток исходной карты
    var allowRotate = resolveAllowRotate(matKey, grainMode);
    var clonedSheets = basePack.sheets.map(function(sh) {
      return {
        free: sh.free.map(function(fr) { return { x: fr.x, y: fr.y, w: fr.w, h: fr.h }; }),
        placed: sh.placed.slice()
      };
    });
    var placedExtra = [];
    var overflow = [];
    var sortedEx = extraParts.slice().sort(function(a, b) { return (b.l * b.w - a.l * a.w) || (Math.max(b.l, b.w) - Math.max(a.l, a.w)); });
    sortedEx.forEach(function(pt) {
      var best = null;
      for (var si = 0; si < clonedSheets.length; si++) {
        var free = clonedSheets[si].free;
        for (var fi = 0; fi < free.length; fi++) {
          var fr = free[fi];
          if (pt.l <= fr.w && pt.w <= fr.h) {
            var s1 = scoreGuillotineFit(fr, pt.l, pt.w, si, "baf");
            if (!best || isBetterScore(s1, best.s)) best = { s: s1, si: si, fi: fi, w: pt.l, h: pt.w, rot: false };
          }
          if (allowRotate && pt.l !== pt.w && pt.w <= fr.w && pt.l <= fr.h) {
            var s2 = scoreGuillotineFit(fr, pt.w, pt.l, si, "baf");
            if (!best || isBetterScore(s2, best.s)) best = { s: s2, si: si, fi: fi, w: pt.w, h: pt.l, rot: true };
          }
        }
      }
      if (!best) {
        overflow.push(pt);
        return;
      }
      var sh = clonedSheets[best.si];
      var frSel = sh.free.splice(best.fi, 1)[0];
      sh.placed.push({ part: pt, x: frSel.x + trim, y: frSel.y + trim, w: best.w, h: best.h, rot: best.rot });
      var remW = frSel.w - best.w - kerf;
      var remH = frSel.h - best.h - kerf;
      if (chooseGuillotineSplit(frSel, best.w, best.h, kerf, "maxarea")) {
        if (remW > 0) sh.free.push({ x: frSel.x + best.w + kerf, y: frSel.y, w: remW, h: best.h });
        if (remH > 0) sh.free.push({ x: frSel.x, y: frSel.y + best.h + kerf, w: frSel.w, h: remH });
      } else {
        if (remH > 0) sh.free.push({ x: frSel.x, y: frSel.y + best.h + kerf, w: best.w, h: remH });
        if (remW > 0) sh.free.push({ x: frSel.x + best.w + kerf, y: frSel.y, w: remW, h: frSel.h });
      }
      mergeFreeRects(sh.free);
      placedExtra.push(pt);
    });
    var updated = finalizePackedGroup({ sheets: clonedSheets, unplaced: basePack.unplaced.slice(), sheetCount: clonedSheets.length }, baseParts.concat(placedExtra), fmtInfo, kerf, trim, allowRotate);
    return { allFit: overflow.length === 0, pack: updated, placedExtra: placedExtra, overflow: overflow };
  }

  function calcWardrobe(w) {
    normalizeWardrobe(w);
    var pr = state.prices.wardrobe;
    var g = wardrobeGeo(w);
    var pList = buildWardrobeParts(w, g);
    var dBall = g.dBallTotal;
    var dFirmax = g.dFirmaxTotal;
    var waste = 1 + (Math.max(0, Number(w.waste) || 0) / 100);
    var kerf = Math.max(0, Math.min(12, (w.cutKerf != null && w.cutKerf !== "" && isFinite(Number(w.cutKerf))) ? Number(w.cutKerf) : 4));
    var trim = Math.max(0, Math.min(30, (w.cutTrim != null && w.cutTrim !== "" && isFinite(Number(w.cutTrim))) ? Number(w.cutTrim) : 10));
    var grainMode = w.cutGrainMode || "auto";
    var useCutInPrice = !!w.useCutInPrice;

    var lines = [], total = 0;
    function add(n, q, s) { lines.push({ name: n, qty: q, sum: s }); total += s; }

    var bodyArea = pList.bodyArea;
    var facArea = pList.facArea;
    var facNominalArea = (g.W * (g.mainH + g.antH)) / 1e6;
    var facIsLdsp = ["uvadrev_plain", "uvadrev_wood", "egger_plain", "egger_wood"].indexOf(w.facadeMat) >= 0;
    var manualFacade = (w.facadeMat === "evogloss_manual" || w.facadeMat === "evosoft_manual");
    var bodyFmt = getSheetFormat(w.bodyMat, pr);
    var facFmt = facIsLdsp ? getSheetFormat(w.facadeMat, pr) : null;

    // 2D раскрой листов ЛДСП
    var cutGroups = [];
    if (facIsLdsp && w.sameColor && w.bodyMat === w.facadeMat) {
      var combPack = packSheets2D(pList.bodyParts.concat(pList.facParts), w.bodyMat, bodyFmt, kerf, trim, grainMode);
      combPack.groupTitle = "Корпус + фасад (общий раскрой)";
      combPack.groupKey = "combined";
      cutGroups.push(combPack);
    } else {
      var bodyPack = packSheets2D(pList.bodyParts, w.bodyMat, bodyFmt, kerf, trim, grainMode);
      bodyPack.groupTitle = "Корпус ЛДСП";
      bodyPack.groupKey = "body";
      cutGroups.push(bodyPack);
      if (facIsLdsp) {
        var facPack = packSheets2D(pList.facParts, w.facadeMat, facFmt, kerf, trim, grainMode);
        facPack.groupTitle = "Фасад ЛДСП";
        facPack.groupKey = "facade";
        cutGroups.push(facPack);
      }
    }

    function sheetsForGroup(grp, theoArea, fmtInfo) {
      if (theoArea <= 0 && (!grp || grp.partsCount === 0)) return { theoSheets: 0, mapSheets: 0, used: 0 };
      var theoSheets = Math.max(1, Math.ceil((theoArea * waste) / fmtInfo.area));
      var mapSheets = grp ? Math.max(1, grp.sheetCount + (grp.unplaced.length > 0 ? Math.ceil((grp.unplacedArea * waste) / fmtInfo.area) : 0)) : theoSheets;
      return { theoSheets: theoSheets, mapSheets: mapSheets, used: useCutInPrice ? mapSheets : theoSheets };
    }

    var bodyDetail = "осн. " + pList.mainBodyArea.toFixed(2) + " м²" +
      (g.hasAnt ? " + антр. отд. корпус " + pList.antBodyArea.toFixed(2) + " м²" : "");

    if (facIsLdsp && w.sameColor && w.bodyMat === w.facadeMat) {
      var combArea = (bodyArea + facArea) * waste;
      var sc = sheetsForGroup(cutGroups[0], bodyArea + facArea, bodyFmt);
      var qtyTxt = sc.used + " л. (" + combArea.toFixed(1) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sc.mapSheets + " л.") + ")";
      add("ЛДСП корпус + фасад (объед. листы: " + bodyDetail + ")", qtyTxt, sc.used * pr[w.bodyMat]);
    } else {
      var ba = bodyArea * waste;
      var sb = sheetsForGroup(cutGroups[0], bodyArea, bodyFmt);
      var bQtyTxt = sb.used + " л. (" + ba.toFixed(1) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sb.mapSheets + " л.") + ")";
      add("ЛДСП корпус (" + bodyDetail + ")", bQtyTxt, sb.used * pr[w.bodyMat]);
      if (facIsLdsp) {
        var fa = facArea * waste;
        var sf = sheetsForGroup(cutGroups[1], facArea, facFmt);
        var fDet = g.hasAnt ? ("осн. " + g.mainH + " + антр. " + g.antH + " мм") : (g.effH + " мм");
        var fQtyTxt = sf.used + " л. (" + fa.toFixed(1) + " м²" + (useCutInPrice ? ", по раскрою" : ", раскрой: " + sf.mapSheets + " л.") + ")";
        add("ЛДСП фасад (" + fDet + ")", fQtyTxt, sf.used * pr[w.facadeMat]);
      } else if (["film_plain", "film_milled", "enamel_plain", "enamel_milled"].indexOf(w.facadeMat) >= 0) {
        var wFacRuMap = {
          film_plain: "Плёнка без фрезеровки",
          film_milled: "Плёнка с фрезеровкой",
          enamel_plain: "Эмаль без фрезеровки",
          enamel_milled: "Эмаль с фрезеровкой"
        };
        add("Фасад (" + (wFacRuMap[w.facadeMat] || w.facadeMat) + ")", facNominalArea.toFixed(2) + " м²", Math.round(facNominalArea * pr[w.facadeMat]));
      } else if (w.facadeMat === "glass_plain" || w.facadeMat === "glass_rib") {
        add("Стекло фасада", facNominalArea.toFixed(2) + " м²", Math.round(facNominalArea * pr[w.facadeMat]));
        var perimM = 0;
        if (g.isModular && w.doorKind === "hinged") {
          g.secPlan.forEach(function(sp) {
            var mDW = sp.wMm / Math.max(1, sp.doors);
            perimM += g.hasAnt
              ? (sp.doors * 2 * ((g.mainH + mDW) + (g.antH + mDW)) / 1000)
              : (sp.doors * 2 * ((g.mainH + mDW) / 1000));
          });
        } else {
          var doorW = g.W / g.doors;
          perimM = g.hasAnt
            ? (g.doors * 2 * ((g.mainH + doorW) + (g.antH + doorW)) / 1000)
            : (g.doors * 2 * ((g.mainH + doorW) / 1000));
        }
        add("Металлический профиль фасада" + (g.hasAnt ? " (осн. + отд. антресоль)" : ""), perimM.toFixed(2) + " м", Math.round(perimM * pr.profilePerM));
      } else if (w.facadeMat === "mirror_sliding") {
        add("Двери купе (зеркало)", facNominalArea.toFixed(2) + " м²", Math.round(facNominalArea * pr.mirror_sliding));
      } else if (manualFacade) {
        add("Фасад Evogloss/Evosoft (расчёт вручную)", facNominalArea.toFixed(2) + " м²", 0);
      }
    }

    // Справочные строки по конструктиву полок, отдельной антресоли и раскрою
    if (g.shelfLevels > 0) {
      if (g.splitShelves) {
        add("↳ Полки (с делением стойками): " + g.shelfLevels + " ур. (" + g.totalShelfParts + " дет.) + " + g.totalStilesCount + " стоек", "в ЛДСП (" + (pList.shelvesArea + pList.splitDividersArea).toFixed(2) + " м²)", 0);
      } else {
        add("↳ Полки цельные: " + g.shelfLevels + " шт по " + Math.round(g.clearSecW) + " мм", "в ЛДСП (" + pList.shelvesArea.toFixed(2) + " м²)", 0);
      }
    }
    if (g.hasAnt) {
      add("↳ Антресоль (отдельный корпус): " + g.W + "×" + g.antH + "×" + g.D + " мм", "в ЛДСП (" + pList.antBodyArea.toFixed(2) + " м²)", 0);
    }
    var cutBrief = cutGroups.map(function(cg) {
      return cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + ": " + cg.sheetCount + " л. (КИМ " + cg.avgUtilPct.toFixed(0) + "%" + (cg.unplaced.length ? ", не влезло " + cg.unplaced.length : "") + ")";
    }).join(" · ");
    if (g.isModular) {
      var modDesc = g.secPlan.map(function(sp) { return sp.label + ":" + sp.wMm; }).join(" + ");
      add("↳ Отдельные модули (" + g.secPlan.length + " шт): " + modDesc + " мм", g.antModular ? "антр. по мод." : (g.hasAnt ? "общая антр." : "без антр."), 0);
    }
    add("↳ Цоколь / низ: " + getPlinthModeRu(g.plinthMode, g.plinthH), g.hasPlinth ? ("заглубл. ~50 мм") : (g.hasBottom ? "на пол" : "стойки на пол"), 0);
    add("↳ Карта раскроя (ниже): " + cutBrief, cutGroups.reduce(function(s, c) { return s + c.partsCount; }, 0) + " дет.", 0);

    if (w.doorKind === "sliding" && facIsLdsp) {
      add("Система купе (ЛДСП доплата)", facNominalArea.toFixed(2) + " м²", Math.round(facNominalArea * pr.slidingLdspExtra));
    }
    if (w.doorKind === "hinged") {
      var isGlass = (w.facadeMat === "glass_plain" || w.facadeMat === "glass_rib");
      var hPrice = isGlass ? pr.hingeGlass : pr.hingeLdsp;
      var perMainDoor = g.mainH >= 2200 ? 5 : (g.mainH >= 1500 ? 4 : 3);
      var mainHinges = g.doors * perMainDoor;
      add("Петли осн. дверей (" + (isGlass ? "стекло" : "ЛДСП") + ", h=" + g.mainH + " мм, " + perMainDoor + " шт/дв)", mainHinges + " шт", mainHinges * hPrice);
      if (g.hasAnt) {
        var perAntDoor = g.antH >= 900 ? 3 : 2;
        var antHinges = g.doors * perAntDoor;
        add("Петли антресоли (отд. корпус, h=" + g.antH + " мм, " + perAntDoor + " шт/дв)", antHinges + " шт", antHinges * hPrice);
      }
    }
    if (dBall > 0) add("Ящики шариковые", dBall + " шт", dBall * pr.drawerBall);
    if (dFirmax > 0) add("Ящики скрытого монтажа Firmax", dFirmax + " шт", dFirmax * pr.drawerFirmax);
    if (w.hdf) {
      var hdfLabel = g.hasAnt
        ? "Задняя стенка ХДФ (осн. " + g.mainH + " + антр. " + g.antH + " мм)"
        : "Задняя стенка ХДФ";
      add(hdfLabel, facNominalArea.toFixed(2) + " м²", Math.round(facNominalArea * pr.hdfPerM2));
    }

    var warnings = [];
    if (g.isModular && g.widthMismatch) {
      warnings.push({ level: "warn", text: "Сумма ширин модулей (" + g.W + " мм) отличается от общей ширины шкафа (" + g.requestedW + " мм) — нажмите «Выровнять по W» или «Подогнать W»." });
    }
    if (g.antClamped) {
      warnings.push({ level: "warn", text: "Высота антресоли ограничена до " + g.antH + " мм, чтобы основной корпус остался не ниже 600 мм." });
    }
    if (g.wideHalfShelves && g.wideHalfShelves.length) {
      warnings.push({ level: "warn", text: "Даже после деления пополам полуполка шире 600 мм: " + g.wideHalfShelves.join(", ") + " — рекомендуется уменьшить ширину модуля/секции." });
    }
    if (g.wideDrawerMods && g.wideDrawerMods.length) {
      warnings.push({ level: "warn", text: "Широкий проём под выдвижной ящик (>700 мм): " + g.wideDrawerMods.join(", ") + " — выберите 2 ящика в ряду или уменьшите ширину." });
    }
    if (g.narrowDrawerMods && g.narrowDrawerMods.length) {
      warnings.push({ level: "warn", text: "Узкий ящик при делении в ряд (<220 мм): " + g.narrowDrawerMods.join(", ") + " — уменьшите «Ящ. в ряду» или увеличьте ширину модуля." });
    }
    if (g.tightHangMods && g.tightHangMods.length) {
      warnings.push({ level: "warn", text: "Малая высота секции под штангу (<680 мм): " + g.tightHangMods.join(", ") + " — уменьшите число полок или ящиков в этом модуле." });
    }
    if (g.allRodsWithShelves) {
      warnings.push({ level: "warn", text: "Все секции заняты штангами — полки размещены в последней секции (переключите «Оставлять полки во всех секциях» для распределения)." });
    }

    var wAdj = applyCustomExtrasDiscountMount(w, lines, total);
    total = wAdj.total;
    return {
      lines: lines, exact: wAdj.total, rounded: wAdj.rounded,
      furnitureExact: wAdj.furnitureExact, furnitureRounded: wAdj.furnitureRounded, extrasSum: wAdj.extrasSum,
      mountSum: wAdj.mountSum, mountNote: wAdj.mountNote, deliverySum: wAdj.deliverySum, deliveryNote: wAdj.deliveryNote,
      effH: g.effH, mainH: g.mainH, antH: g.antH, plinthH: g.plinthH,
      geo: g, warnings: warnings, manualFacade: manualFacade,
      facIsLdsp: facIsLdsp, cutGroups: cutGroups, partList: pList,
      kerf: kerf, trim: trim, grainMode: grainMode, useCutInPrice: useCutInPrice
    };
  }

  function formatCutPartsText(title, dimsStr, res, notes) {
    var out = [
      "Деталировка: " + title + (dimsStr ? (" (" + dimsStr + ")") : ""),
      "Пропил: " + res.kerf + " мм, опиловка: " + res.trim + " мм"
    ];
    var wnTrim = String(notes || "").trim();
    if (wnTrim) out.push("Заметки цеха/монтажа: " + wnTrim);
    (res.cutGroups || []).forEach(function(cg) {
      out.push("");
      out.push("[" + cg.groupTitle + " — " + cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + " мм: " + cg.sheetCount + " л., КИМ " + cg.avgUtilPct.toFixed(1) + "%]");
      var map = {};
      cg.sheets.forEach(function(sh) {
        sh.placed.forEach(function(pl) {
          var dimTxt = pl.part.l + "×" + pl.part.w;
          var key = JSON.stringify([pl.part.name, dimTxt]);
          if (!map[key]) map[key] = { name: pl.part.name, dim: dimTxt, qty: 0 };
          map[key].qty++;
        });
      });
      cg.unplaced.forEach(function(pt) {
        var dimTxt = pt.l + "×" + pt.w + " (НЕ ВЛЕЗАЕТ)";
        var key = JSON.stringify([pt.name, dimTxt]);
        if (!map[key]) map[key] = { name: pt.name, dim: dimTxt, qty: 0 };
        map[key].qty++;
      });
      Object.keys(map).forEach(function(key) {
        var row = map[key];
        out.push("- " + row.name + ": " + row.dim + " мм — " + row.qty + " шт");
      });
    });
    return out.join("\n");
  }

  function renderCuttingSection(ids, res) {
    var kpiEl = document.getElementById(ids.kpis);
    var alertEl = document.getElementById(ids.alerts);
    var mapsEl = document.getElementById(ids.maps);
    var tbodyEl = document.getElementById(ids.tbody);
    if (!kpiEl || !mapsEl || !tbodyEl) return;
    var cutGroups = res.cutGroups || [];
    var totalSheets = cutGroups.reduce(function(s, cg) { return s + cg.sheetCount; }, 0);
    var totalParts = cutGroups.reduce(function(s, cg) { return s + cg.partsCount; }, 0);
    var totalPlacedArea = cutGroups.reduce(function(s, cg) { return s + cg.placedArea; }, 0);
    var totalSheetArea = cutGroups.reduce(function(s, cg) { return s + cg.totalSheetArea; }, 0);
    var avgUtil = totalSheetArea > 0 ? (totalPlacedArea / totalSheetArea) * 100 : 0;
    var totalUnplaced = cutGroups.reduce(function(s, cg) { return s + cg.unplaced.length; }, 0);
    var offcutTotal = Math.max(0, totalSheetArea - totalPlacedArea);

    kpiEl.innerHTML =
      '<div class="cut-kpi"><div class="ck-lbl">Всего листов ЛДСП</div><div class="ck-val">' + totalSheets + ' л.</div><div class="ck-sub">' + (res.useCutInPrice ? 'учтено в смете' : 'справочно по карте') + '</div></div>' +
      '<div class="cut-kpi"><div class="ck-lbl">Деталей в раскрое</div><div class="ck-val">' + totalParts + ' шт</div><div class="ck-sub">' + totalPlacedArea.toFixed(2) + ' м² чистовая' + (totalUnplaced ? (' · ⚠ ' + totalUnplaced + ' вне листа') : '') + '</div></div>' +
      '<div class="cut-kpi"><div class="ck-lbl">КИМ (полезн. выход)</div><div class="ck-val">' + avgUtil.toFixed(1) + '%</div><div class="ck-sub">обрезь/остаток: ' + (100 - avgUtil).toFixed(1) + '% (' + offcutTotal.toFixed(2) + ' м²)</div></div>' +
      '<div class="cut-kpi"><div class="ck-lbl">Параметры станка</div><div class="ck-val">' + res.kerf + ' / ' + res.trim + ' мм</div><div class="ck-sub">пропил / опиловка листа</div></div>';

    var alerts = [];
    cutGroups.forEach(function(cg) {
      if (cg.unplaced.length) {
        var uniq = {};
        cg.unplaced.forEach(function(pt) {
          var k = pt.name + " (" + pt.l + "×" + pt.w + " мм)";
          uniq[k] = (uniq[k] || 0) + 1;
        });
        var desc = Object.keys(uniq).map(function(k) { return k + " × " + uniq[k]; }).join(", ");
        alerts.push({
          level: "err",
          text: cg.groupTitle + " (" + cg.fmt.label + " " + cg.fmt.L + "×" + cg.fmt.W + " мм, раб. зона " + (cg.fmt.L - 2 * cg.trim) + "×" + (cg.fmt.W - 2 * cg.trim) + " мм): не помещаются на целый лист — " + desc + ". Нужна стыковка деталей или другой формат."
        });
      }
    });
    if (res.facIsLdsp === false) {
      alerts.push({
        level: "warn",
        text: "Выбран не-ЛДСП фасад — в карту раскроя ЛДСП включён только корпус (фасады заказываются отдельно по площади)."
      });
    }
    if (alertEl) alertEl.innerHTML = alerts.map(function(a) {
      return '<div class="alert-item ' + a.level + '">' + esc(a.text) + '</div>';
    }).join("");

    // SVG-карты каждого листа по группам материалов
    var mapsHtml = "";
    cutGroups.forEach(function(cg) {
      var fmtL = cg.fmt.L, fmtW = cg.fmt.W;
      var grainNote = cg.allowRotate ? "поворот разрешён (однотон)" : "без поворота — текстура вдоль " + fmtL + " мм →";
      mapsHtml += '<div class="cut-group">';
      mapsHtml += '<div class="cut-group-head"><strong>' + esc(cg.groupTitle) + ': ' + esc(cg.fmt.label) + ' (' + fmtL + '×' + fmtW + ' мм)</strong>' +
        '<span class="pill blue">' + cg.sheetCount + ' л. · ' + cg.partsCount + ' дет. · КИМ ' + cg.avgUtilPct.toFixed(1) + '% · ' + esc(grainNote) + '</span>' +
        (cg.mergedNote ? ('<span class="pill ok">' + esc(cg.mergedNote) + '</span>') : '') + '</div>';
      mapsHtml += '<div class="cut-sheets-grid">';

      // Масштаб единый внутри группы для удобного сравнения
      var svgPadL = 22, svgPadT = 22, svgPadR = 14, svgPadB = 18;
      var targetInnerW = 500;
      var sc = targetInnerW / fmtL;
      var innerH = Math.round(fmtW * sc);
      var vbW = svgPadL + targetInnerW + svgPadR;
      var vbH = svgPadT + innerH + svgPadB;

      cg.sheets.forEach(function(sh, si) {
        mapsHtml += '<div class="cut-sheet-box">';
        mapsHtml += '<div class="cut-sheet-meta"><strong>Лист ' + (si + 1) + ' из ' + cg.sheetCount + ' (' + fmtL + '×' + fmtW + ' мм)</strong>' +
          '<span>деталей: ' + sh.placed.length + ' · КИМ: <strong>' + sh.utilPct.toFixed(1) + '%</strong> · остаток: ' + sh.offcutArea.toFixed(2) + ' м²</span></div>';

        var s = ['<svg viewBox="0 0 ' + vbW + ' ' + vbH + '" xmlns="http://www.w3.org/2000/svg">'];
        // Внешние размеры листа
        s.push('<text x="' + (svgPadL + targetInnerW / 2) + '" y="13" font-size="9.5" font-weight="700" text-anchor="middle" fill="#334155">' + fmtL + ' мм' + (cg.allowRotate ? '' : '  ══ текстура →') + '</text>');
        s.push('<text x="11" y="' + (svgPadT + innerH / 2) + '" font-size="9.5" font-weight="700" text-anchor="middle" fill="#334155" transform="rotate(-90 11 ' + (svgPadT + innerH / 2) + ')">' + fmtW + ' мм</text>');

        // Поле листа + опиловка
        s.push('<rect x="' + svgPadL + '" y="' + svgPadT + '" width="' + targetInnerW + '" height="' + innerH + '" fill="#e2e8f0" stroke="#0f172a" stroke-width="1.3"/>');
        if (cg.trim > 0) {
          var tr = cg.trim * sc;
          s.push('<rect x="' + (svgPadL + tr).toFixed(1) + '" y="' + (svgPadT + tr).toFixed(1) + '" width="' + (targetInnerW - 2 * tr).toFixed(1) + '" height="' + (innerH - 2 * tr).toFixed(1) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.6" stroke-dasharray="3,2"/>');
        }

        // Крупные деловые остатки (свободные прямоугольники >= 250×250 мм)
        sh.freeAbs.forEach(function(fr) {
          if (fr.w < 250 || fr.h < 250) return;
          var fx = svgPadL + fr.x * sc, fy = svgPadT + fr.y * sc;
          var fw = fr.w * sc, fh = fr.h * sc;
          s.push('<rect x="' + fx.toFixed(1) + '" y="' + fy.toFixed(1) + '" width="' + fw.toFixed(1) + '" height="' + fh.toFixed(1) + '" fill="#ffffff" stroke="#94a3b8" stroke-width="0.7" stroke-dasharray="4,3"/>');
          if (fw >= 44 && fh >= 20) {
            s.push('<text x="' + (fx + fw / 2).toFixed(1) + '" y="' + (fy + fh / 2 + 2.5).toFixed(1) + '" font-size="7.5" font-weight="600" text-anchor="middle" fill="#64748b">' + Math.round(fr.w) + '×' + Math.round(fr.h) + '</text>');
          }
        });

        // Уложенные детали
        sh.placed.forEach(function(pl) {
          var pt = pl.part;
          var st = W_CAT_STYLES[pt.cat] || W_CAT_STYLES.body;
          var rx = svgPadL + pl.x * sc, ry = svgPadT + pl.y * sc;
          var rw = pl.w * sc, rh = pl.h * sc;
          var rotMark = pl.rot ? " ↻" : "";
          var dimStr = Math.round(pl.w) + "×" + Math.round(pl.h) + rotMark;
          var tip = pt.name + ": " + pt.l + "×" + pt.w + " мм" + (pl.rot ? " (повёрнуто на 90°)" : "") + " · позиция X=" + Math.round(pl.x) + ", Y=" + Math.round(pl.y);

          s.push('<g><title>' + esc(tip) + '</title>');
          s.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + Math.max(1, rw).toFixed(1) + '" height="' + Math.max(1, rh).toFixed(1) + '" fill="' + st.fill + '" stroke="' + st.stroke + '" stroke-width="0.9"/>');
          // Подписи адаптивно по реальному размеру прямоугольника на экране
          var cx = rx + rw / 2, cy = ry + rh / 2;
          if (rw >= 62 && rh >= 26) {
            s.push('<text x="' + cx.toFixed(1) + '" y="' + (cy - 2.2).toFixed(1) + '" font-size="8.0" font-weight="700" text-anchor="middle" fill="' + st.text + '">' + esc(pt.short) + '</text>');
            s.push('<text x="' + cx.toFixed(1) + '" y="' + (cy + 7.5).toFixed(1) + '" font-size="7.2" text-anchor="middle" fill="' + st.text + '">' + dimStr + '</text>');
          } else if (rw >= 38 && rh >= 15) {
            s.push('<text x="' + cx.toFixed(1) + '" y="' + (cy + 2.4).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="' + st.text + '">' + dimStr + '</text>');
          } else if (rh >= 46 && rw >= 16) {
            s.push('<text x="' + cx.toFixed(1) + '" y="' + (cy + 2.2).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="' + st.text + '" transform="rotate(-90 ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')">' + dimStr + '</text>');
          } else if (rw >= 20 && rh >= 12) {
            s.push('<text x="' + cx.toFixed(1) + '" y="' + (cy + 2.2).toFixed(1) + '" font-size="6.0" font-weight="700" text-anchor="middle" fill="' + st.text + '">' + esc(pt.short.slice(0, 4)) + '</text>');
          }
          s.push('</g>');
        });

        s.push('<text x="' + svgPadL + '" y="' + (vbH - 5) + '" font-size="7.2" fill="#64748b">Опиловка: ' + cg.trim + ' мм · пропил: ' + cg.kerf + ' мм · ↻ — деталь повёрнута на 90°</text>');
        s.push('</svg>');
        mapsHtml += s.join("") + '</div>';
      });

      mapsHtml += '</div></div>';
    });
    mapsEl.innerHTML = mapsHtml;

    // Сводная таблица спецификации деталей (сгруппированная по имени и размеру)
    var agg = [];
    var idxMap = {};
    cutGroups.forEach(function(cg) {
      cg.sheets.forEach(function(sh, si) {
        sh.placed.forEach(function(pl) {
          var pt = pl.part;
          var key = cg.groupKey + "|" + pt.name + "|" + pt.l + "x" + pt.w;
          if (!idxMap[key]) {
            idxMap[key] = { name: pt.name, grp: cg.groupTitle, l: pt.l, w: pt.w, qty: 0, rot: 0, sheets: {}, grainNote: pt.grainNote, allowRotate: cg.allowRotate, unplaced: false };
            agg.push(idxMap[key]);
          }
          idxMap[key].qty++;
          if (pl.rot) idxMap[key].rot++;
          idxMap[key].sheets[si + 1] = true;
        });
      });
      cg.unplaced.forEach(function(pt) {
        var key = cg.groupKey + "|UNP|" + pt.name + "|" + pt.l + "x" + pt.w;
        if (!idxMap[key]) {
          idxMap[key] = { name: pt.name, grp: cg.groupTitle, l: pt.l, w: pt.w, qty: 0, rot: 0, sheets: {}, grainNote: pt.grainNote, allowRotate: cg.allowRotate, unplaced: true };
          agg.push(idxMap[key]);
        }
        idxMap[key].qty++;
      });
    });
    tbodyEl.innerHTML = agg.map(function(row, idx) {
      var area = (row.qty * row.l * row.w) / 1e6;
      var shList = row.unplaced ? "⚠ НЕ ВЛЕЗАЕТ" : ("Л. " + Object.keys(row.sheets).sort(function(a, b) { return Number(a) - Number(b); }).join(", "));
      var info = row.unplaced ? "требуется стыковка" : (row.allowRotate ? (row.rot > 0 ? "повёрнуто " + row.rot + " шт" : "без поворота") : ("текстура: " + row.grainNote));
      return '<tr' + (row.unplaced ? ' style="background:#fef2f2;color:#991b1b;font-weight:700;"' : '') + '>' +
        '<td>' + (idx + 1) + '</td>' +
        '<td>' + esc(row.name) + '</td>' +
        '<td>' + esc(row.grp) + '</td>' +
        '<td class="num">' + row.l + ' × ' + row.w + '</td>' +
        '<td class="num">' + row.qty + '</td>' +
        '<td class="num">' + area.toFixed(2) + ' м²</td>' +
        '<td>' + esc(shList + " · " + info) + '</td></tr>';
    }).join("");
  }

  function renderWardrobeCutting(w, res) {
    renderCuttingSection({
      kpis: "wCutKpis",
      alerts: "wCutAlerts",
      maps: "wCutMapsBox",
      tbody: "wPartsTableBody"
    }, res);
  }

  function renderWardrobeSvg(w, res) {
    var g = res.geo;
    var sw = 440;
    var x0 = 24, y0 = 38, rightDim = 82;
    var bw = sw - x0 - rightDim;
    var bh = Math.max(195, Math.min(310, Math.round(bw * (g.effH / Math.max(400, g.W)))));
    var sh = bh + y0 + 36;
    var xToPx = function(xMm) { return x0 + (xMm / Math.max(1, g.W)) * bw; };
    var wToPx = function(wMm) { return (wMm / Math.max(1, g.W)) * bw; };
    var hToPx = function(mm) { return (mm / g.effH) * bh; };

    var antPx = g.hasAnt ? Math.max(22, Math.min(bh - 70, hToPx(g.antH))) : 0;
    var plinthPx = g.hasPlinth ? Math.max(10, Math.min(28, hToPx(g.plinthH))) : 0;
    var gapPx = g.hasAnt ? 3.5 : 0;
    var mainPx = Math.max(50, bh - antPx - plinthPx);
    var mainY = y0 + antPx;
    var plinthY = mainY + mainPx;

    function drawVDim(x, yTop, yBot, lbl, col, bold) {
      var c = col || "#334155";
      return '<line x1="' + x.toFixed(1) + '" y1="' + yTop.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yBot.toFixed(1) + '" stroke="' + c + '" stroke-width="0.9"/>' +
        '<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yTop + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yTop - 2.5).toFixed(1) + '" stroke="' + c + '" stroke-width="1"/>' +
        '<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yBot + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yBot - 2.5).toFixed(1) + '" stroke="' + c + '" stroke-width="1"/>' +
        '<text x="' + (x + 5).toFixed(1) + '" y="' + ((yTop + yBot) / 2 + 3).toFixed(1) + '" font-size="8.2" font-weight="' + (bold ? "800" : "600") + '" fill="' + c + '">' + lbl + '</text>';
    }

    function drawHDim(xL, xR, y, lbl, col) {
      var c = col || "#475569";
      return '<line x1="' + xL.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="' + c + '" stroke-width="0.8"/>' +
        '<line x1="' + xL.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xL.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + c + '" stroke-width="0.8"/>' +
        '<line x1="' + xR.toFixed(1) + '" y1="' + (y - 2.5).toFixed(1) + '" x2="' + xR.toFixed(1) + '" y2="' + (y + 2.5).toFixed(1) + '" stroke="' + c + '" stroke-width="0.8"/>' +
        '<text x="' + ((xL + xR) / 2).toFixed(1) + '" y="' + (y - 3.5).toFixed(1) + '" font-size="7.8" font-weight="700" text-anchor="middle" fill="' + c + '">' + lbl + '</text>';
    }

    // 1. ФАСАД (по модулям для модульного распашного, по общей ширине для купе и единого)
    var f = ['<svg viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">'];
    var fModeTxt = g.isModular ? (g.sec + " отд. мод., " + g.doors + " дв.") : (g.doors + " дв.");
    f.push('<text x="' + x0 + '" y="14" font-size="11" font-weight="700" fill="#065f46">Фасад: ' + g.W + '×' + g.effH + ' мм (' + fModeTxt + (g.hasAnt ? ', антресоль сверху' : '') + ')</text>');
    f.push(drawHDim(x0, x0 + bw, y0 - 7, g.W + ' мм', "#475569"));

    if (g.isModular && w.doorKind === "hinged") {
      g.secPlan.forEach(function(sp, mi) {
        var mx = xToPx(sp.xMm), mw = wToPx(sp.wMm);
        var dw = mw / sp.doors;
        for (var d = 0; d < sp.doors; d++) {
          var dx = mx + d * dw;
          if (g.hasAnt) {
            f.push('<rect x="' + dx.toFixed(1) + '" y="' + y0 + '" width="' + dw.toFixed(1) + '" height="' + Math.max(10, antPx - gapPx / 2).toFixed(1) + '" fill="#d1fae5" stroke="#047857" stroke-width="1.2"/>');
          }
          f.push('<rect x="' + dx.toFixed(1) + '" y="' + (mainY + gapPx / 2).toFixed(1) + '" width="' + dw.toFixed(1) + '" height="' + Math.max(20, mainPx - gapPx / 2).toFixed(1) + '" fill="#ecfdf5" stroke="#059669" stroke-width="1.15"/>');
          if (dw >= 16) {
            var hRight = (sp.doors === 1) ? (mi === g.secPlan.length - 1 && g.secPlan.length > 1 ? false : (mi % 2 === 0)) : (d % 2 === 0);
            var hx = hRight ? (dx + dw - 5.5) : (dx + 5.5);
            var hy = mainY + mainPx * 0.5;
            f.push('<line x1="' + hx.toFixed(1) + '" y1="' + (hy - 8).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (hy + 8).toFixed(1) + '" stroke="#065f46" stroke-width="1.4" stroke-linecap="round"/>');
            if (g.hasAnt && antPx >= 24) {
              f.push('<circle cx="' + hx.toFixed(1) + '" cy="' + (y0 + (antPx - gapPx / 2) - 6).toFixed(1) + '" r="1.35" fill="#065f46"/>');
            }
          }
        }
        // Жирная линия стыка между отдельными модулями
        if (mi > 0) {
          f.push('<line x1="' + mx.toFixed(1) + '" y1="' + (g.antModular ? y0 : (mainY + gapPx / 2)).toFixed(1) + '" x2="' + mx.toFixed(1) + '" y2="' + plinthY.toFixed(1) + '" stroke="#0f172a" stroke-width="2.1"/>');
        }
        if (mw >= 28) {
          f.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (y0 + bh + 12).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#065f46">' + sp.label + ': ' + sp.wMm + '</text>');
          if (sp.drCount > 0) {
            f.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (y0 + bh + 21).toFixed(1) + '" font-size="6.1" text-anchor="middle" fill="#be185d">вн. ' + sp.drCount + ' ящ.</text>');
          }
        }
      });
    } else {
      var dwG = bw / g.doors;
      for (var i = 0; i < g.doors; i++) {
        var dxG = x0 + i * dwG;
        if (g.hasAnt) {
          f.push('<rect x="' + dxG.toFixed(1) + '" y="' + y0 + '" width="' + dwG.toFixed(1) + '" height="' + Math.max(10, antPx - gapPx / 2).toFixed(1) + '" fill="#d1fae5" stroke="#047857" stroke-width="1.3"/>');
        }
        f.push('<rect x="' + dxG.toFixed(1) + '" y="' + (mainY + gapPx / 2).toFixed(1) + '" width="' + dwG.toFixed(1) + '" height="' + Math.max(20, mainPx - gapPx / 2).toFixed(1) + '" fill="#ecfdf5" stroke="#059669" stroke-width="1.2"/>');
        if (w.doorKind === "sliding" && dwG >= 30) {
          f.push('<text x="' + (dxG + dwG / 2).toFixed(1) + '" y="' + (mainY + mainPx * 0.5).toFixed(1) + '" font-size="10" text-anchor="middle" fill="#047857">⇄</text>');
        } else if (dwG >= 18) {
          var hxG = (i % 2 === 0) ? (dxG + dwG - 6) : (dxG + 6);
          var hyG = mainY + mainPx * 0.5;
          f.push('<line x1="' + hxG.toFixed(1) + '" y1="' + (hyG - 8).toFixed(1) + '" x2="' + hxG.toFixed(1) + '" y2="' + (hyG + 8).toFixed(1) + '" stroke="#065f46" stroke-width="1.4" stroke-linecap="round"/>');
          if (g.hasAnt && antPx >= 24) {
            f.push('<circle cx="' + hxG.toFixed(1) + '" cy="' + (y0 + (antPx - gapPx / 2) - 6).toFixed(1) + '" r="1.4" fill="#065f46"/>');
          }
        }
        if (dwG >= 26) {
          f.push('<text x="' + (dxG + dwG / 2).toFixed(1) + '" y="' + (y0 + bh + 12).toFixed(1) + '" font-size="7" text-anchor="middle" fill="#475569">' + Math.round(g.W / g.doors) + '</text>');
        }
      }
      // Если купе поверх отдельных модулей — покажем пунктирные метки внутренних стыков модулей
      if (g.isModular && w.doorKind === "sliding") {
        g.secPlan.forEach(function(sp, mi) {
          if (mi > 0) {
            var smx = xToPx(sp.xMm);
            f.push('<line x1="' + smx.toFixed(1) + '" y1="' + (mainY + gapPx / 2).toFixed(1) + '" x2="' + smx.toFixed(1) + '" y2="' + plinthY.toFixed(1) + '" stroke="#64748b" stroke-width="0.9" stroke-dasharray="3,2"/>');
          }
        });
      }
    }

    if (g.hasAnt) {
      f.push('<line x1="' + (x0 - 4) + '" y1="' + mainY.toFixed(1) + '" x2="' + (x0 + bw + 4) + '" y2="' + mainY.toFixed(1) + '" stroke="#0f172a" stroke-width="1.6"/>');
    }
    var vx1 = x0 + bw + 8, vx2 = x0 + bw + 44;
    f.push('<line x1="' + (x0 + bw) + '" y1="' + y0 + '" x2="' + (vx2 + 3) + '" y2="' + y0 + '" stroke="#94a3b8" stroke-width="0.6"/>');
    f.push('<line x1="' + (x0 + bw) + '" y1="' + (y0 + bh) + '" x2="' + (vx2 + 3) + '" y2="' + (y0 + bh) + '" stroke="#94a3b8" stroke-width="0.6"/>');
    if (g.hasAnt) {
      f.push('<line x1="' + (x0 + bw) + '" y1="' + mainY.toFixed(1) + '" x2="' + (vx1 + 3) + '" y2="' + mainY.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      f.push(drawVDim(vx1, y0, mainY, String(g.antH), "#047857", true));
    }
    if (g.hasPlinth) {
      f.push('<rect x="' + (x0 + 4) + '" y="' + plinthY.toFixed(1) + '" width="' + (bw - 8) + '" height="' + plinthPx.toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="1"/>');
      f.push('<line x1="' + (x0 + bw) + '" y1="' + plinthY.toFixed(1) + '" x2="' + (vx1 + 3) + '" y2="' + plinthY.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      f.push(drawVDim(vx1, plinthY, y0 + bh, String(g.plinthH), "#475569", false));
    } else if (!g.hasBottom) {
      f.push('<line x1="' + (x0 - 6) + '" y1="' + (y0 + bh) + '" x2="' + (x0 + bw + 6) + '" y2="' + (y0 + bh) + '" stroke="#0f172a" stroke-width="1.3" stroke-dasharray="5,3"/>');
    }
    f.push(drawVDim(vx1, mainY, plinthY, String(g.mainH), "#334155", false));
    f.push(drawVDim(vx2, y0, y0 + bh, String(g.effH), "#0f172a", true));
    f.push('</svg>');
    document.getElementById("wSvgFacade").innerHTML = f.join("");

    // 2. НАПОЛНЕНИЕ (модули / секции + полки со штангами + автоделение >600 + ЯЩИКИ!)
    var n = ['<svg viewBox="0 0 ' + sw + ' ' + sh + '" width="' + sw + '" height="' + sh + '" xmlns="http://www.w3.org/2000/svg">'];
    var totalDr = g.dBallTotal + g.dFirmaxTotal;
    var sInfo = g.splitShelves && g.shelfLevels > 0
      ? (g.totalShelfParts + " полупол.")
      : (g.shelfLevels + " пол.");
    var hdrTxt = (g.isModular ? (g.sec + " отд. мод.") : (g.sec + " секц.")) + ", " + g.rods + " шт., " + sInfo + (totalDr > 0 ? (", " + totalDr + " ящ.") : "");
    n.push('<text x="' + x0 + '" y="14" font-size="11" font-weight="700" fill="#0f172a">Наполнение: ' + hdrTxt + '</text>');
    var topHint = g.isModular
      ? ('отдельные корпуса · общая ширина ' + g.W + ' мм')
      : ('проём секции ~' + Math.round(g.clearSecW) + ' мм' + (g.splitShelves ? ' (>600 → деление ½)' : ''));
    n.push(drawHDim(x0, x0 + bw, y0 - 7, topHint, g.splitShelves ? "#1d4ed8" : "#475569"));

    var wallStroke = 3;
    var mTop = mainY + gapPx / 2;
    var mH = Math.max(24, mainPx - gapPx / 2);
    var mBot = mTop + mH;
    var inTop = (g.isModular || w.build === "case") ? (mTop + wallStroke) : mTop;
    var inBot = g.hasBottom ? (mBot - wallStroke) : mBot;
    var inH = Math.max(12, inBot - inTop);
    var zToPy = function(zMm) { return inBot - (zMm / Math.max(1, g.innerMainH)) * inH; };

    // Антресоли сверху (отдельные коробки над каждым модулем при antModular, иначе единая антресоль)
    if (g.hasAnt) {
      var aBoxH = Math.max(12, antPx - gapPx / 2);
      if (g.antModular) {
        g.secPlan.forEach(function(sp) {
          var ax = xToPx(sp.xMm), aw = wToPx(sp.wMm);
          n.push('<rect x="' + (ax + 0.8).toFixed(1) + '" y="' + y0 + '" width="' + Math.max(4, aw - 1.6).toFixed(1) + '" height="' + aBoxH.toFixed(1) + '" fill="#ecfdf5" stroke="#047857" stroke-width="1.9"/>');
          n.push('<rect x="' + (ax + 0.8 + wallStroke * 0.8).toFixed(1) + '" y="' + (y0 + wallStroke * 0.8).toFixed(1) + '" width="' + Math.max(2, aw - 1.6 - wallStroke * 1.6).toFixed(1) + '" height="' + Math.max(4, aBoxH - wallStroke * 1.6).toFixed(1) + '" fill="#f0fdf4" stroke="#059669" stroke-width="0.6"/>');
          if (aw >= 36 && aBoxH >= 18) {
            n.push('<text x="' + (ax + aw / 2).toFixed(1) + '" y="' + (y0 + aBoxH / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#065f46">антр. ' + sp.label + '</text>');
          }
        });
      } else {
        n.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + bw + '" height="' + aBoxH.toFixed(1) + '" fill="#ecfdf5" stroke="#047857" stroke-width="2.1"/>');
        n.push('<rect x="' + (x0 + wallStroke) + '" y="' + (y0 + wallStroke) + '" width="' + (bw - wallStroke * 2) + '" height="' + Math.max(6, aBoxH - wallStroke * 2).toFixed(1) + '" fill="#f0fdf4" stroke="#059669" stroke-width="0.7"/>');
        for (var sa = 1; sa < g.secPlan.length; sa++) {
          var sxAnt = xToPx(g.secPlan[sa].xMm);
          n.push('<line x1="' + sxAnt.toFixed(1) + '" y1="' + y0 + '" x2="' + sxAnt.toFixed(1) + '" y2="' + (y0 + aBoxH).toFixed(1) + '" stroke="#047857" stroke-width="1.3"/>');
        }
        if (aBoxH >= 20) {
          n.push('<text x="' + (x0 + bw / 2).toFixed(1) + '" y="' + (y0 + aBoxH / 2 + 2.8).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#065f46" stroke="#f0fdf4" stroke-width="2" style="paint-order:stroke;">антресоль — отд. корпус (' + g.antH + ' мм)</text>');
        }
      }
    }

    // Отрисовка каждого модуля/секции (единый контур для единого шкафа, независимые коробки для модульного)
    if (!g.isModular) {
      n.push('<rect x="' + x0 + '" y="' + mTop.toFixed(1) + '" width="' + bw + '" height="' + mH.toFixed(1) + '" fill="#f8fafc" stroke="none"/>');
      var stW = (w.build === "case" ? "2" : "1.2");
      var stDash = (w.build === "builtin" ? ' stroke-dasharray="4,2"' : '');
      n.push('<line x1="' + x0 + '" y1="' + mTop.toFixed(1) + '" x2="' + x0 + '" y2="' + mBot.toFixed(1) + '" stroke="#334155" stroke-width="' + stW + '"' + stDash + '/>');
      n.push('<line x1="' + (x0 + bw) + '" y1="' + mTop.toFixed(1) + '" x2="' + (x0 + bw) + '" y2="' + mBot.toFixed(1) + '" stroke="#334155" stroke-width="' + stW + '"' + stDash + '/>');
      n.push('<line x1="' + x0 + '" y1="' + mTop.toFixed(1) + '" x2="' + (x0 + bw) + '" y2="' + mTop.toFixed(1) + '" stroke="#334155" stroke-width="' + stW + '"' + stDash + '/>');
      if (w.build === "case") {
        n.push('<line x1="' + x0 + '" y1="' + (mTop + wallStroke).toFixed(1) + '" x2="' + (x0 + bw) + '" y2="' + (mTop + wallStroke).toFixed(1) + '" stroke="#64748b" stroke-width="0.6"/>');
      }
      if (g.hasBottom) {
        n.push('<line x1="' + x0 + '" y1="' + mBot.toFixed(1) + '" x2="' + (x0 + bw) + '" y2="' + mBot.toFixed(1) + '" stroke="#0f172a" stroke-width="2.1"/>');
        n.push('<line x1="' + x0 + '" y1="' + (mBot - wallStroke).toFixed(1) + '" x2="' + (x0 + bw) + '" y2="' + (mBot - wallStroke).toFixed(1) + '" stroke="#64748b" stroke-width="0.6"/>');
      } else {
        n.push('<line x1="' + (x0 - 6) + '" y1="' + mBot.toFixed(1) + '" x2="' + (x0 + bw + 6) + '" y2="' + mBot.toFixed(1) + '" stroke="#64748b" stroke-width="1.2" stroke-dasharray="5,3"/>');
      }
    }

    g.secPlan.forEach(function(sp, si) {
      var bx = xToPx(sp.xMm);
      var swPx = wToPx(sp.wMm);
      var inL = bx + (g.isModular ? 3.2 : (si === 0 ? (w.build === "case" ? 2.5 : 1) : 1));
      var inR = bx + swPx - (g.isModular ? 3.2 : (si === g.secPlan.length - 1 ? (w.build === "case" ? 2.5 : 1) : 1));
      var midX = (inL + inR) / 2;
      var inWPx = Math.max(8, inR - inL);

      if (g.isModular) {
        if (g.hasBottom) {
          n.push('<rect x="' + (bx + 0.8).toFixed(1) + '" y="' + mTop.toFixed(1) + '" width="' + Math.max(4, swPx - 1.6).toFixed(1) + '" height="' + mH.toFixed(1) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>');
        } else {
          n.push('<rect x="' + (bx + 0.8).toFixed(1) + '" y="' + mTop.toFixed(1) + '" width="' + Math.max(4, swPx - 1.6).toFixed(1) + '" height="' + mH.toFixed(1) + '" fill="#f8fafc" stroke="none"/>');
          n.push('<polyline points="' + (bx + 0.8).toFixed(1) + ',' + mBot.toFixed(1) + ' ' + (bx + 0.8).toFixed(1) + ',' + mTop.toFixed(1) + ' ' + (bx + swPx - 0.8).toFixed(1) + ',' + mTop.toFixed(1) + ' ' + (bx + swPx - 0.8).toFixed(1) + ',' + mBot.toFixed(1) + '" fill="none" stroke="#0f172a" stroke-width="1.8"/>');
          n.push('<line x1="' + (bx - 2).toFixed(1) + '" y1="' + mBot.toFixed(1) + '" x2="' + (bx + swPx + 2).toFixed(1) + '" y2="' + mBot.toFixed(1) + '" stroke="#64748b" stroke-width="1.1" stroke-dasharray="4,3"/>');
        }
        n.push('<rect x="' + inL.toFixed(1) + '" y="' + inTop.toFixed(1) + '" width="' + inWPx.toFixed(1) + '" height="' + inH.toFixed(1) + '" fill="#ffffff" stroke="#94a3b8" stroke-width="0.5"/>');
      } else if (si > 0) {
        n.push('<line x1="' + bx.toFixed(1) + '" y1="' + mTop.toFixed(1) + '" x2="' + bx.toFixed(1) + '" y2="' + mBot.toFixed(1) + '" stroke="#334155" stroke-width="1.6"/>');
      }

      var zInfo = sp.zones;

      // Синие вертикальные стойки выборочного деления полок (1 или 2 стойки)
      if (zInfo.stiles.length > 0) {
        zInfo.stiles.forEach(function(st) {
          var y0z = zToPy(st.z1);
          var y1z = zToPy(st.z0);
          var colsS = Math.max(2, st.cols || 2);
          for (var sck = 1; sck < colsS; sck++) {
            var sxSt = inL + (inWPx * sck) / colsS;
            n.push('<line x1="' + sxSt.toFixed(1) + '" y1="' + y0z.toFixed(1) + '" x2="' + sxSt.toFixed(1) + '" y2="' + y1z.toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.5"/>');
          }
        });
      }

      // Все полки (под ящиками, основные, верхние) — каждая рисуется либо цельной, либо разделённой!
      zInfo.shelfItems.forEach(function(shIt) {
        var sy = zToPy(shIt.z);
        if (shIt.isPartSplit && shIt.cols > 1) {
          var colsS = shIt.cols;
          for (var c = 0; c < colsS; c++) {
            var xA = inL + (inWPx * c) / colsS + (c === 0 ? 0.5 : 1.2);
            var xB = inL + (inWPx * (c + 1)) / colsS - (c === colsS - 1 ? 0.5 : 1.2);
            if (xB > xA) n.push('<line x1="' + xA.toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + xB.toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#334155" stroke-width="1.35"/>');
          }
        } else {
          n.push('<line x1="' + (inL + 0.5).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (inR - 0.5).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="' + (shIt.isCap ? "#0f172a" : "#334155") + '" stroke-width="' + (shIt.isCap ? "1.65" : "1.35") + '"/>');
        }
      });

      // Полка-разделитель между двойными штангами
      if (zInfo.rodSepZ != null) {
        var rsy = zToPy(zInfo.rodSepZ);
        n.push('<line x1="' + (inL + 0.5).toFixed(1) + '" y1="' + rsy.toFixed(1) + '" x2="' + (inR - 0.5).toFixed(1) + '" y2="' + rsy.toFixed(1) + '" stroke="#0f172a" stroke-width="1.6"/>');
      }

      // Штанги
      zInfo.rodsZ.forEach(function(rz) {
        var ry = zToPy(rz);
        n.push('<line x1="' + (inL + 3.5).toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + (inR - 3.5).toFixed(1) + '" y2="' + ry.toFixed(1) + '" stroke="#475569" stroke-width="2.6" stroke-linecap="round"/>');
        n.push('<line x1="' + (inL + 3.5).toFixed(1) + '" y1="' + (ry - 2.5).toFixed(1) + '" x2="' + (inL + 3.5).toFixed(1) + '" y2="' + (ry + 2.5).toFixed(1) + '" stroke="#0f172a" stroke-width="1"/>');
        n.push('<line x1="' + (inR - 3.5).toFixed(1) + '" y1="' + (ry - 2.5).toFixed(1) + '" x2="' + (inR - 3.5).toFixed(1) + '" y2="' + (ry + 2.5).toFixed(1) + '" stroke="#0f172a" stroke-width="1"/>');
        if (inWPx >= 32) {
          n.push('<text x="' + midX.toFixed(1) + '" y="' + (ry + 10.5).toFixed(1) + '" font-size="6.0" font-weight="600" text-anchor="middle" fill="#64748b">штанга</text>');
        }
      });

      // ЯЩИКИ (в 1, 2 или 3 колонки в ряду, с учётом полок под ящиками!)
      if (zInfo.drawers.length > 0) {
        var yDrTopPlate = zToPy(zInfo.drZ1);
        var yDrBotPlate = zToPy(zInfo.drZ0);
        // Фон блока ящиков + крышка (и дно, если приподнят на полках)
        n.push('<rect x="' + (inL + 0.5).toFixed(1) + '" y="' + yDrTopPlate.toFixed(1) + '" width="' + Math.max(4, inWPx - 1).toFixed(1) + '" height="' + Math.max(6, yDrBotPlate - yDrTopPlate).toFixed(1) + '" fill="#fdf2f8" stroke="#be185d" stroke-width="0.6"/>');
        n.push('<line x1="' + (inL + 0.2).toFixed(1) + '" y1="' + yDrTopPlate.toFixed(1) + '" x2="' + (inR - 0.2).toFixed(1) + '" y2="' + yDrTopPlate.toFixed(1) + '" stroke="#0f172a" stroke-width="1.9"/>');
        if (zInfo.drZ0 > 0) {
          n.push('<line x1="' + (inL + 0.2).toFixed(1) + '" y1="' + yDrBotPlate.toFixed(1) + '" x2="' + (inR - 0.2).toFixed(1) + '" y2="' + yDrBotPlate.toFixed(1) + '" stroke="#0f172a" stroke-width="1.8"/>');
        }
        // Вертикальные стойки между колонками ящиков (если >1 в ряду)
        if (zInfo.drCols > 1) {
          for (var dcL = 1; dcL < zInfo.drCols; dcL++) {
            var xDivDr = inL + (inWPx * dcL) / zInfo.drCols;
            n.push('<line x1="' + xDivDr.toFixed(1) + '" y1="' + yDrTopPlate.toFixed(1) + '" x2="' + xDivDr.toFixed(1) + '" y2="' + yDrBotPlate.toFixed(1) + '" stroke="#1d4ed8" stroke-width="1.4"/>');
          }
        }

        zInfo.drawers.forEach(function(dr) {
          var dyTop = zToPy(dr.z1);
          var dyBot = zToPy(dr.z0);
          var dhPx = Math.max(5, dyBot - dyTop);
          var cTot = Math.max(1, dr.colsInRow || 1);
          var cSlotW = inWPx / cTot;
          var dxPad = cTot > 1 ? 1.5 : 2.0;
          var colL = inL + dr.col * cSlotW + dxPad;
          var drW = Math.max(4, cSlotW - dxPad * 2);
          var drMidX = colL + drW / 2;
          n.push('<rect x="' + colL.toFixed(1) + '" y="' + dyTop.toFixed(1) + '" width="' + drW.toFixed(1) + '" height="' + dhPx.toFixed(1) + '" rx="1" fill="#fce7f3" stroke="#db2777" stroke-width="1.0"/>');
          if (drW >= 12 && dhPx >= 7) {
            var hw = Math.min(drW * 0.36, 14);
            var hy = dyTop + Math.min(3.5, dhPx * 0.3);
            n.push('<line x1="' + (drMidX - hw / 2).toFixed(1) + '" y1="' + hy.toFixed(1) + '" x2="' + (drMidX + hw / 2).toFixed(1) + '" y2="' + hy.toFixed(1) + '" stroke="#9d174d" stroke-width="' + (dr.kind === "firmax" ? "1.1" : "1.4") + '" stroke-linecap="round"/>');
          }
          if (drW >= 20 && dhPx >= 11) {
            var dLbl = (dr.kind === "firmax" ? "F" : "Ш") + dr.num;
            n.push('<text x="' + drMidX.toFixed(1) + '" y="' + (dyTop + dhPx * 0.68 + 1.8).toFixed(1) + '" font-size="5.8" font-weight="700" text-anchor="middle" fill="#9d174d">' + dLbl + '</text>');
          } else if (drW >= 10 && dhPx >= 9) {
            n.push('<text x="' + drMidX.toFixed(1) + '" y="' + (dyTop + dhPx / 2 + 2.1).toFixed(1) + '" font-size="5.3" font-weight="700" text-anchor="middle" fill="#9d174d">' + dr.num + '</text>');
          }
        });
      }

      // Подписи ширины и проёма под каждым модулем / секцией
      if (swPx >= 28) {
        var topLineY = y0 + bh + 12;
        var secWLabel = sp.splitShelves
          ? (sp.shelfSplitCols + "×" + Math.round(sp.halfShelfW))
          : (g.isModular ? String(sp.wMm) : String(Math.round(sp.clearW)));
        n.push('<text x="' + midX.toFixed(1) + '" y="' + topLineY + '" font-size="7" font-weight="700" text-anchor="middle" fill="' + (sp.splitShelves ? "#1d4ed8" : (g.isModular ? "#065f46" : "#334155")) + '">' + (g.isModular ? (sp.label + ": " + sp.wMm) : secWLabel) + '</text>');
        if (g.isModular) {
          var sub = sp.splitShelves ? (sp.shelfSplitCols + "×" + Math.round(sp.halfShelfW)) : ("пр. " + Math.round(sp.clearW));
          if (sp.drCount > 0 && sp.drCols > 1) sub = sp.drRows + "×" + sp.drCols + " ящ.";
          n.push('<text x="' + midX.toFixed(1) + '" y="' + (topLineY + 9) + '" font-size="5.9" font-weight="' + (sp.splitShelves ? "700" : "500") + '" text-anchor="middle" fill="' + (sp.splitShelves ? "#1d4ed8" : "#64748b") + '">' + sub + '</text>');
        } else if (sp.drCount > 0) {
          var drSubLbl = sp.drCols > 1 ? (sp.drCount + ' ящ. (' + sp.drRows + '×' + sp.drCols + ')') : (sp.drCount + ' ящ.' + (sp.drType === "firmax" ? " F" : " Ш"));
          n.push('<text x="' + midX.toFixed(1) + '" y="' + (topLineY + 9) + '" font-size="5.9" font-weight="700" text-anchor="middle" fill="#be185d">' + drSubLbl + '</text>');
        }
      }
    });

    // Вертикальные размеры справа
    n.push('<line x1="' + (x0 + bw) + '" y1="' + y0 + '" x2="' + (vx2 + 3) + '" y2="' + y0 + '" stroke="#94a3b8" stroke-width="0.6"/>');
    n.push('<line x1="' + (x0 + bw) + '" y1="' + (y0 + bh) + '" x2="' + (vx2 + 3) + '" y2="' + (y0 + bh) + '" stroke="#94a3b8" stroke-width="0.6"/>');
    if (g.hasAnt) {
      n.push('<line x1="' + (x0 + bw) + '" y1="' + mainY.toFixed(1) + '" x2="' + (vx1 + 3) + '" y2="' + mainY.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      n.push(drawVDim(vx1, y0, mainY, String(g.antH), "#047857", true));
    }
    if (g.hasPlinth) {
      n.push('<rect x="' + (x0 + 4) + '" y="' + plinthY.toFixed(1) + '" width="' + (bw - 8) + '" height="' + plinthPx.toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="1"/>');
      n.push('<line x1="' + (x0 + bw) + '" y1="' + plinthY.toFixed(1) + '" x2="' + (vx1 + 3) + '" y2="' + plinthY.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      n.push(drawVDim(vx1, plinthY, y0 + bh, String(g.plinthH), "#475569", false));
      n.push('<text x="' + (x0 + bw / 2) + '" y="' + (plinthY + plinthPx / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#0f172a">цоколь ' + g.plinthH + ' мм</text>');
    } else if (!g.hasBottom) {
      n.push('<text x="' + (x0 + bw / 2) + '" y="' + (y0 + bh + 29) + '" font-size="6.5" font-weight="600" text-anchor="middle" fill="#64748b">без дна — стойки на пол</text>');
    }
    n.push(drawVDim(vx1, mainY, plinthY, String(g.mainH), "#334155", false));
    n.push(drawVDim(vx2, y0, y0 + bh, String(g.effH), "#0f172a", true));
    n.push('</svg>');
    document.getElementById("wSvgInner").innerHTML = n.join("");
  }
