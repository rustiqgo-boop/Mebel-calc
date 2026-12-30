/* =====================================================================
   MebelApp — js/cutting-2d.js (v52 modular: 2D-гильотинный раскрой ЛДСП)
   Общий модуль раскроя и визуализации карт для Шкафов, Тумб, Инсталляции и Раб. зоны
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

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
