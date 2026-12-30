/* =====================================================================
   MebelApp — js/kitchen-render.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     2D ПЛАН (ВИД СВЕРХУ) — мгновенно проверяет ориентацию угла и глубины!
     ===================================================================== */
  function renderPlanSvg(lay, fridgeSideThick, kObj) {
    var sideT = fridgeSideThick || SIDE_PANEL_T;
    var isl = lay.island;
    var wA = lay.wA;
    var wB = lay.isL ? lay.wB : D_LOW + 200;
    var wC = lay.isU ? lay.wC : 0;
    var wingMax = lay.isU ? Math.max(wB, wC) : wB;
    var islAisle = 1050;
    var islStartY = (isl && isl.enabled) ? Math.max(D_LOW + islAisle, lay.isL ? (D_LOW + islAisle) : (D_LOW + islAisle)) : 0;
    var totalY = (isl && isl.enabled) ? Math.max(wingMax, islStartY + isl.topDepth + 240) : wingMax;
    var totalX = (isl && isl.enabled) ? Math.max(wA, isl.length + 200) : wA;
    var scale = Math.min(0.14, Math.max(0.055, 420 / Math.max(totalX, totalY, 1000)));
    var pad = 28;
    var svgW = Math.round(totalX * scale + pad * 2);
    var svgH = Math.round(totalY * scale + pad * 2 + 16);

    function mapAX(t, w) { return pad + (lay.bRight ? (wA - (t + w)) : t) * scale; }
    function mapBX(depth) { return pad + (lay.bRight ? (wA - depth) : 0) * scale; }
    function mapCX(depth) { return pad + (lay.bRight ? 0 : (wA - depth)) * scale; }

    var dimTitle = lay.isU ? (wA + ' × ' + wB + ' × ' + wC) : (wA + (lay.isL ? ' × ' + wB : ''));
    if (isl && isl.enabled) dimTitle += ' + Остров ' + isl.length + '×' + isl.topDepth;

    var p = ['<svg viewBox="0 0 ' + svgW + ' ' + svgH + '" width="' + svgW + '" height="' + svgH + '" xmlns="http://www.w3.org/2000/svg">'];
    p.push('<text x="' + pad + '" y="14" font-size="11" font-weight="700" fill="#0f172a">Вид сверху (план): ' + dimTitle + ' мм</text>');

    // Стены (толстая линия)
    var yWall = pad + 6;
    p.push('<line x1="' + pad + '" y1="' + yWall + '" x2="' + (pad + wA * scale) + '" y2="' + yWall + '" stroke="#0f172a" stroke-width="3.5"/>');
    p.push('<text x="' + (pad + wA * scale / 2) + '" y="' + (yWall - 6) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#475569">Стена А (' + wA + ')</text>');
    if (lay.isL) {
      var xWallB = lay.bRight ? (pad + wA * scale) : pad;
      p.push('<line x1="' + xWallB + '" y1="' + yWall + '" x2="' + xWallB + '" y2="' + (yWall + wB * scale) + '" stroke="#0f172a" stroke-width="3.5"/>');
      var lblX = lay.bRight ? xWallB + 12 : xWallB - 12;
      p.push('<text x="' + lblX + '" y="' + (yWall + wB * scale / 2) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#475569" transform="rotate(' + (lay.bRight ? 90 : -90) + ' ' + lblX + ' ' + (yWall + wB * scale / 2) + ')">Стена Б (' + wB + ')</text>');
    }
    if (lay.isU) {
      var xWallC = lay.bRight ? pad : (pad + wA * scale);
      p.push('<line x1="' + xWallC + '" y1="' + yWall + '" x2="' + xWallC + '" y2="' + (yWall + wC * scale) + '" stroke="#0f172a" stroke-width="3.5"/>');
      var lblXC = lay.bRight ? xWallC - 12 : xWallC + 12;
      p.push('<text x="' + lblXC + '" y="' + (yWall + wC * scale / 2) + '" font-size="10" font-weight="700" text-anchor="middle" fill="#475569" transform="rotate(' + (lay.bRight ? -90 : 90) + ' ' + lblXC + ' ' + (yWall + wC * scale / 2) + ')">Стена В (' + wC + ')</text>');
    }

    // Окна на линии стен (2D план)
    function drawPlanWindow(wallKey, g) {
      if (g.kind !== "window") return;
      if (wallKey === "A") {
        var wx = mapAX(g.t0, g.width), ww = g.width * scale;
        p.push('<rect x="' + wx.toFixed(1) + '" y="' + (yWall - 3).toFixed(1) + '" width="' + ww.toFixed(1) + '" height="6" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<line x1="' + wx.toFixed(1) + '" y1="' + yWall + '" x2="' + (wx + ww).toFixed(1) + '" y2="' + yWall + '" stroke="#0284c7" stroke-width="0.9"/>');
        if (ww >= 28) p.push('<text x="' + (wx + ww / 2).toFixed(1) + '" y="' + (yWall - 6).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#0369a1">окно ' + g.width + '</text>');
      } else if (wallKey === "B") {
        var xWB = lay.bRight ? (pad + wA * scale) : pad;
        var wyB = yWall + g.t0 * scale, whB = g.width * scale;
        p.push('<rect x="' + (xWB - 3).toFixed(1) + '" y="' + wyB.toFixed(1) + '" width="6" height="' + whB.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<line x1="' + xWB + '" y1="' + wyB.toFixed(1) + '" x2="' + xWB + '" y2="' + (wyB + whB).toFixed(1) + '" stroke="#0284c7" stroke-width="0.9"/>');
      } else if (wallKey === "C") {
        var xWC = lay.bRight ? pad : (pad + wA * scale);
        var wyC = yWall + g.t0 * scale, whC = g.width * scale;
        p.push('<rect x="' + (xWC - 3).toFixed(1) + '" y="' + wyC.toFixed(1) + '" width="6" height="' + whC.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<line x1="' + xWC + '" y1="' + wyC.toFixed(1) + '" x2="' + xWC + '" y2="' + (wyC + whC).toFixed(1) + '" stroke="#0284c7" stroke-width="0.9"/>');
      }
    }
    (lay.wallA.gaps || []).forEach(function(g) { drawPlanWindow("A", g); });
    if (lay.isL && lay.wallB) (lay.wallB.gaps || []).forEach(function(g) { drawPlanWindow("B", g); });
    if (lay.isU && lay.wallC) (lay.wallC.gaps || []).forEach(function(g) { drawPlanWindow("C", g); });

    // Нижний ряд — Стена А (гл. 600)
    lay.wallA.lowItems.forEach(function(it) {
      if (it.kind === "corner" && !it.isOwner) return;
      var isSG_A = (it.kind === "mod" && it.mod.type === "penalGlassSide");
      var isPG_GlA = (it.kind === "mod" && it.mod.type === "penalG" && isPenalStorageGlass(it.mod, kObj));
      var sgOrA = isSG_A ? getSideGlassOrient(it.mod, kObj) : "side";
      var modDepthA = (isSG_A && sgOrA === "front") ? getSideGlassDepth(it.mod, kObj) : D_LOW;
      var rx = mapAX(it.t, it.w), rw = it.w * scale, rh = modDepthA * scale;
      var fill = it.kind === "corner" ? "#e0f2fe" : ((isSG_A || isPG_GlA) ? "#fef3c7" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall ? "#e2e8f0" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].hood ? "#fef3c7" : "#f8fafc")));
      p.push('<rect x="' + rx.toFixed(1) + '" y="' + yWall + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" stroke="' + ((isSG_A || isPG_GlA) ? "#1e293b" : "#334155") + '" stroke-width="' + ((isSG_A || isPG_GlA) ? "1.6" : "1") + '"/>');
      if (isSG_A && sgOrA === "side") {
        var gxEdgeA = lay.bRight ? rx : (rx + rw);
        p.push('<line x1="' + gxEdgeA.toFixed(1) + '" y1="' + yWall + '" x2="' + gxEdgeA.toFixed(1) + '" y2="' + (yWall + rh).toFixed(1) + '" stroke="#d97706" stroke-width="3"/>');
      } else if ((isSG_A && sgOrA === "front") || isPG_GlA) {
        p.push('<line x1="' + rx.toFixed(1) + '" y1="' + (yWall + rh).toFixed(1) + '" x2="' + (rx + rw).toFixed(1) + '" y2="' + (yWall + rh).toFixed(1) + '" stroke="#d97706" stroke-width="2.6"/>');
      }
      if (it.kind === "corner") {
        // Заштрихуем глухую часть 600
        var bx = (it.atEnd ? !lay.bRight : lay.bRight) ? (rx + rw - D_LOW * scale) : rx;
        p.push('<rect x="' + bx.toFixed(1) + '" y="' + yWall + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="#cbd5e1" fill-opacity="0.45" stroke="#64748b" stroke-dasharray="3,2"/>');
        p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (yWall + rh - 6).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#0369a1">Угл.Н ' + it.w + ' ↓</text>');
      } else {
        var dPlanA = (it.mod && canHaveDrawers(it.mod.type) && Number(it.mod.drawers) > 0) ? (" " + it.mod.drawers + "я") : ((it.mod && it.mod.type === "washer") ? (it.mod.noFacade ? " СМ б/ф" : " СМ") : "");
        p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (yWall + rh - 6).toFixed(1) + '" font-size="7.2" text-anchor="middle" fill="#334155">' + it.w + dPlanA + '</text>');
      }
    });

    // Нижний ряд — Стена Б (гл. 600)
    if (lay.isL) {
      lay.wallB.lowItems.forEach(function(it) {
        if (it.kind === "corner" && !it.isOwner) return;
        var isSG_B = (it.kind === "mod" && it.mod.type === "penalGlassSide");
        var isPG_GlB = (it.kind === "mod" && it.mod.type === "penalG" && isPenalStorageGlass(it.mod, kObj));
        var sgOrB = isSG_B ? getSideGlassOrient(it.mod, kObj) : "side";
        var modDepthB = (isSG_B && sgOrB === "front") ? getSideGlassDepth(it.mod, kObj) : D_LOW;
        var rx = mapBX(modDepthB), ry = yWall + it.t * scale, rw = modDepthB * scale, rh = it.w * scale;
        var fill = it.kind === "corner" ? "#e0f2fe" : ((isSG_B || isPG_GlB) ? "#fef3c7" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall ? "#e2e8f0" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].hood ? "#fef3c7" : "#f8fafc")));
        p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" stroke="' + ((isSG_B || isPG_GlB) ? "#1e293b" : "#334155") + '" stroke-width="' + ((isSG_B || isPG_GlB) ? "1.6" : "1") + '"/>');
        if (isSG_B && sgOrB === "side") {
          p.push('<line x1="' + rx.toFixed(1) + '" y1="' + (ry + rh).toFixed(1) + '" x2="' + (rx + rw).toFixed(1) + '" y2="' + (ry + rh).toFixed(1) + '" stroke="#d97706" stroke-width="3"/>');
        } else if ((isSG_B && sgOrB === "front") || isPG_GlB) {
          var gxEdgeB = lay.bRight ? rx : (rx + rw);
          p.push('<line x1="' + gxEdgeB.toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + gxEdgeB.toFixed(1) + '" y2="' + (ry + rh).toFixed(1) + '" stroke="#d97706" stroke-width="2.6"/>');
        }
        if (it.kind === "corner") {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (D_LOW * scale).toFixed(1) + '" fill="#cbd5e1" fill-opacity="0.45" stroke="#64748b" stroke-dasharray="3,2"/>');
          var tx = lay.bRight ? rx + 10 : rx + rw - 10;
          var arr = lay.bRight ? "←" : "→";
          p.push('<text x="' + tx.toFixed(1) + '" y="' + (ry + rh - 8).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="' + (lay.bRight ? "start" : "end") + '" fill="#0369a1">' + arr + ' Угл.Н</text>');
        } else {
          var dPlanB = (it.mod && canHaveDrawers(it.mod.type) && Number(it.mod.drawers) > 0) ? (" " + it.mod.drawers + "я") : ((it.mod && it.mod.type === "washer") ? (it.mod.noFacade ? " СМ б/ф" : " СМ") : "");
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7.2" text-anchor="middle" fill="#334155">' + it.w + dPlanB + '</text>');
        }
      });
    }

    // Верхний ряд — Стена А (гл. 340, контур поверх)
    lay.wallA.upItems.forEach(function(it) {
      var rx = mapAX(it.t, it.w), rw = it.w * scale, rh = D_UP * scale;
      var uGlPA = isUpperGlass(it.upper, kObj);
      var fill = uGlPA ? "#fef3c7" : (it.kind === "upper_corner" ? "#bfdbfe" : "#eff6ff");
      p.push('<rect x="' + rx.toFixed(1) + '" y="' + yWall + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" fill-opacity="0.85" stroke="' + (uGlPA ? "#1e293b" : "#1d4ed8") + '" stroke-width="' + (uGlPA ? "1.6" : "1.3") + '"/>');
      if (it.kind === "upper_corner") {
        var blindAtRightA = it.atEnd ? !lay.bRight : lay.bRight;
        var bX = blindAtRightA ? (rx + rw - D_UP * scale) : rx;
        p.push('<rect x="' + bX.toFixed(1) + '" y="' + yWall + '" width="' + (D_UP * scale).toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="#93c5fd" fill-opacity="0.55" stroke="#1d4ed8" stroke-dasharray="2,2"/>');
        var doorMid = blindAtRightA ? (rx + (rw - D_UP * scale) / 2) : (rx + D_UP * scale + (rw - D_UP * scale) / 2);
        p.push('<text x="' + doorMid.toFixed(1) + '" y="' + (yWall + rh / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="800" text-anchor="middle" fill="#1e3a8a">В.Угл ↓</text>');
      } else {
        var uPlTxtA = (it.upper && it.upper.mw) ? ("СВЧ " + it.w) : String(it.w);
        p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (yWall + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e40af">' + uPlTxtA + '</text>');
      }
    });

    // Верхний ряд — Стена Б (гл. 340, контур поверх)
    if (lay.isL) {
      lay.wallB.upItems.forEach(function(it) {
        var rx = mapBX(D_UP), ry = yWall + it.t * scale, rw = D_UP * scale, rh = it.w * scale;
        var uGlPB = isUpperGlass(it.upper, kObj);
        var fill = uGlPB ? "#fef3c7" : (it.kind === "upper_corner" ? "#bfdbfe" : "#eff6ff");
        p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" fill-opacity="0.85" stroke="' + (uGlPB ? "#1e293b" : "#1d4ed8") + '" stroke-width="' + (uGlPB ? "1.6" : "1.3") + '"/>');
        if (it.kind === "upper_corner") {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (D_UP * scale).toFixed(1) + '" fill="#93c5fd" fill-opacity="0.55" stroke="#1d4ed8" stroke-dasharray="2,2"/>');
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + D_UP * scale + (rh - D_UP * scale) / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="800" text-anchor="middle" fill="#1e3a8a">' + (lay.bRight ? "←" : "→") + '</text>');
        } else {
          var uPlTxtB = (it.upper && it.upper.mw) ? ("СВЧ " + it.w) : String(it.w);
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e40af">' + uPlTxtB + '</text>');
        }
      });
    }

    // Выступ глубоких антресолей 600 мм (только визуал, когда antresolDepth === 600 и есть антресоли)
    var planAntD = (lay.hi.hasAnt && Number(kObj && kObj.antresolDepth) === 600) ? 600 : D_UP;
    if (planAntD === 600) {
      lay.wallA.upItems.forEach(function(it) {
        var rxA = mapAX(it.t, it.w), rwA = it.w * scale, rhA = planAntD * scale;
        p.push('<rect x="' + rxA.toFixed(1) + '" y="' + yWall + '" width="' + rwA.toFixed(1) + '" height="' + rhA.toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.15" stroke-dasharray="4,2"/>');
        if (rwA >= 36) {
          p.push('<text x="' + (rxA + rwA / 2).toFixed(1) + '" y="' + (yWall + rhA - 4).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#1e40af">антр. 600</text>');
        }
      });
      if (lay.isL && lay.wallB) {
        lay.wallB.upItems.forEach(function(it) {
          var rxB = mapBX(planAntD), ryB = yWall + it.t * scale, rwB = planAntD * scale, rhB = it.w * scale;
          p.push('<rect x="' + rxB.toFixed(1) + '" y="' + ryB.toFixed(1) + '" width="' + rwB.toFixed(1) + '" height="' + rhB.toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.15" stroke-dasharray="4,2"/>');
          if (rhB >= 28) {
            p.push('<text x="' + (rxB + rwB / 2).toFixed(1) + '" y="' + (ryB + rhB - 4).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#1e40af">антр. 600</text>');
          }
        });
      }
      if (lay.isU && lay.wallC) {
        lay.wallC.upItems.forEach(function(it) {
          var rxC = mapCX(planAntD), ryC = yWall + it.t * scale, rwC = planAntD * scale, rhC = it.w * scale;
          p.push('<rect x="' + rxC.toFixed(1) + '" y="' + ryC.toFixed(1) + '" width="' + rwC.toFixed(1) + '" height="' + rhC.toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.15" stroke-dasharray="4,2"/>');
          if (rhC >= 28) {
            p.push('<text x="' + (rxC + rwC / 2).toFixed(1) + '" y="' + (ryC + rhC - 4).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#1e40af">антр. 600</text>');
          }
        });
      }
    }

    // Шкафчик над холодильником (гл. 600) и боковины холодильника
    var psT = Math.max(2.6, sideT * scale);
    lay.wallA.lowItems.forEach(function(it) {
      if (it.kind === "mod" && it.mod.type === "fridge") {
        var rx = mapAX(it.t, it.w), rw = it.w * scale;
        if (isFridgeHasUpper(it.mod, kObj)) {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + yWall + '" width="' + rw.toFixed(1) + '" height="' + (D_FRIDGE_UP * scale).toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="3,2"/>');
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (yWall + D_FRIDGE_UP * scale / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e3a8a">ХЛ 600</text>');
        } else {
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (yWall + D_LOW * scale / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#475569">ХЛ</text>');
        }
        var fsA = it.mod.fridgeSides || "none";
        if (fsA === "left" || fsA === "both") {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + yWall + '" width="' + psT.toFixed(1) + '" height="' + (D_LOW * scale).toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
        }
        if (fsA === "right" || fsA === "both") {
          p.push('<rect x="' + (rx + rw - psT).toFixed(1) + '" y="' + yWall + '" width="' + psT.toFixed(1) + '" height="' + (D_LOW * scale).toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
        }
      }
    });
    if (lay.isL) {
      lay.wallB.lowItems.forEach(function(it) {
        if (it.kind === "mod" && it.mod.type === "fridge") {
          var rx = mapBX(D_FRIDGE_UP), ry = yWall + it.t * scale, rh = it.w * scale;
          if (isFridgeHasUpper(it.mod, kObj)) {
            p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + (D_FRIDGE_UP * scale).toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="3,2"/>');
            p.push('<text x="' + (rx + D_FRIDGE_UP * scale / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e3a8a">ХЛ 600</text>');
          } else {
            p.push('<text x="' + (mapBX(D_LOW) + D_LOW * scale / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#475569">ХЛ</text>');
          }
          var fsB = it.mod.fridgeSides || "none";
          var bxLow = mapBX(D_LOW);
          // Визуально слева при взгляде на стену Б: при bRight — со стороны угла (ry), при !bRight — со стороны внешнего края (ry + rh)
          var hasTopEdge = (lay.bRight && (fsB === "left" || fsB === "both")) || (!lay.bRight && (fsB === "right" || fsB === "both"));
          var hasBotEdge = (lay.bRight && (fsB === "right" || fsB === "both")) || (!lay.bRight && (fsB === "left" || fsB === "both"));
          if (hasTopEdge) p.push('<rect x="' + bxLow.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + psT.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
          if (hasBotEdge) p.push('<rect x="' + bxLow.toFixed(1) + '" y="' + (ry + rh - psT).toFixed(1) + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + psT.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
        }
      });
    }

    // Иконки мойки со смесителем (поверх верхних шкафов, чтобы мойка в углу была хорошо видна над дверью)
    function drawPlanSink(wallKey, it) {
      var sp = getSinkSpan(it);
      if (!sp) return;
      var s0 = sp[0], s1 = sp[1];
      if (wallKey === "A") {
        var rx = Math.min(mapAX(s1, 0), mapAX(s0, 0)), rw = (s1 - s0) * scale;
        var ry = yWall + 130 * scale, rh = 380 * scale;
        p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" rx="2" fill="#e0f2fe" fill-opacity="0.88" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<rect x="' + (rx + 3).toFixed(1) + '" y="' + (ry + 3).toFixed(1) + '" width="' + Math.max(4, rw - 6).toFixed(1) + '" height="' + Math.max(4, rh - 6).toFixed(1) + '" rx="1.5" fill="none" stroke="#0369a1" stroke-width="0.7"/>');
        p.push('<circle cx="' + (rx + rw / 2).toFixed(1) + '" cy="' + (ry + rh / 2).toFixed(1) + '" r="2" fill="#0369a1"/>');
        p.push('<line x1="' + (rx + rw / 2).toFixed(1) + '" y1="' + (yWall + 85 * scale).toFixed(1) + '" x2="' + (rx + rw / 2).toFixed(1) + '" y2="' + (ry + 7).toFixed(1) + '" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>');
      } else {
        var onRightEdge = (wallKey === "B") ? lay.bRight : !lay.bRight;
        var sDist = function(d) { return pad + (onRightEdge ? (wA - d) : d) * scale; };
        var rbx = Math.min(sDist(510), sDist(130)), rbw = 380 * scale;
        var rby = yWall + s0 * scale, rbh = (s1 - s0) * scale;
        p.push('<rect x="' + rbx.toFixed(1) + '" y="' + rby.toFixed(1) + '" width="' + rbw.toFixed(1) + '" height="' + rbh.toFixed(1) + '" rx="2" fill="#e0f2fe" fill-opacity="0.88" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<rect x="' + (rbx + 3).toFixed(1) + '" y="' + (rby + 3).toFixed(1) + '" width="' + Math.max(4, rbw - 6).toFixed(1) + '" height="' + Math.max(4, rbh - 6).toFixed(1) + '" rx="1.5" fill="none" stroke="#0369a1" stroke-width="0.7"/>');
        p.push('<circle cx="' + (rbx + rbw / 2).toFixed(1) + '" cy="' + (rby + rbh / 2).toFixed(1) + '" r="2" fill="#0369a1"/>');
        var fx0 = sDist(85), fx1 = sDist(215);
        p.push('<line x1="' + fx0.toFixed(1) + '" y1="' + (rby + rbh / 2).toFixed(1) + '" x2="' + fx1.toFixed(1) + '" y2="' + (rby + rbh / 2).toFixed(1) + '" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>');
      }
    }
    // Нижний ряд, верх и холодильник — Стена В (П-образная, напротив Б)
    if (lay.isU && lay.wallC) {
      var cOnLeft = lay.bRight;
      lay.wallC.lowItems.forEach(function(it) {
        if (it.kind === "corner" && !it.isOwner) return;
        var isSG_C = (it.kind === "mod" && it.mod.type === "penalGlassSide");
        var isPG_GlC = (it.kind === "mod" && it.mod.type === "penalG" && isPenalStorageGlass(it.mod, kObj));
        var sgOrC = isSG_C ? getSideGlassOrient(it.mod, kObj) : "side";
        var modDepthC = (isSG_C && sgOrC === "front") ? getSideGlassDepth(it.mod, kObj) : D_LOW;
        var rx = mapCX(modDepthC), ry = yWall + it.t * scale, rw = modDepthC * scale, rh = it.w * scale;
        var fill = it.kind === "corner" ? "#e0f2fe" : ((isSG_C || isPG_GlC) ? "#fef3c7" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall ? "#e2e8f0" : (MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].hood ? "#fef3c7" : "#f8fafc")));
        p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" stroke="' + ((isSG_C || isPG_GlC) ? "#1e293b" : "#334155") + '" stroke-width="' + ((isSG_C || isPG_GlC) ? "1.6" : "1") + '"/>');
        if (isSG_C && sgOrC === "side") {
          p.push('<line x1="' + rx.toFixed(1) + '" y1="' + (ry + rh).toFixed(1) + '" x2="' + (rx + rw).toFixed(1) + '" y2="' + (ry + rh).toFixed(1) + '" stroke="#d97706" stroke-width="3"/>');
        } else if ((isSG_C && sgOrC === "front") || isPG_GlC) {
          var gxEdgeC = cOnLeft ? (rx + rw) : rx;
          p.push('<line x1="' + gxEdgeC.toFixed(1) + '" y1="' + ry.toFixed(1) + '" x2="' + gxEdgeC.toFixed(1) + '" y2="' + (ry + rh).toFixed(1) + '" stroke="#d97706" stroke-width="2.6"/>');
        }
        if (it.kind === "corner") {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (D_LOW * scale).toFixed(1) + '" fill="#cbd5e1" fill-opacity="0.45" stroke="#64748b" stroke-dasharray="3,2"/>');
          var txC = cOnLeft ? (rx + rw - 10) : (rx + 10);
          p.push('<text x="' + txC.toFixed(1) + '" y="' + (ry + rh - 8).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="' + (cOnLeft ? "end" : "start") + '" fill="#0369a1">' + (cOnLeft ? "→" : "←") + ' Угл.Н</text>');
        } else {
          var dPlanC = (it.mod && canHaveDrawers(it.mod.type) && Number(it.mod.drawers) > 0) ? (" " + it.mod.drawers + "я") : ((it.mod && it.mod.type === "washer") ? (it.mod.noFacade ? " СМ б/ф" : " СМ") : "");
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7.2" text-anchor="middle" fill="#334155">' + it.w + dPlanC + '</text>');
        }
        if (it.kind === "mod" && it.mod.type === "fridge") {
          var fxC = mapCX(D_FRIDGE_UP);
          if (isFridgeHasUpper(it.mod, kObj)) {
            p.push('<rect x="' + fxC.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + (D_FRIDGE_UP * scale).toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="none" stroke="#1d4ed8" stroke-width="1.2" stroke-dasharray="3,2"/>');
            p.push('<text x="' + (fxC + D_FRIDGE_UP * scale / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e3a8a">ХЛ 600</text>');
          } else {
            p.push('<text x="' + (mapCX(D_LOW) + D_LOW * scale / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#475569">ХЛ</text>');
          }
          var fsC = it.mod.fridgeSides || "none";
          var cxLow = mapCX(D_LOW);
          var hasTopEdgeC = (!cOnLeft && (fsC === "left" || fsC === "both")) || (cOnLeft && (fsC === "right" || fsC === "both"));
          var hasBotEdgeC = (!cOnLeft && (fsC === "right" || fsC === "both")) || (cOnLeft && (fsC === "left" || fsC === "both"));
          var psTC = Math.max(2.4, sideT * scale);
          if (hasTopEdgeC) p.push('<rect x="' + cxLow.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + psTC.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
          if (hasBotEdgeC) p.push('<rect x="' + cxLow.toFixed(1) + '" y="' + (ry + rh - psTC).toFixed(1) + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + psTC.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
        }
        drawPlanSink("C", it);
      });
      lay.wallC.upItems.forEach(function(it) {
        var rx = mapCX(D_UP), ry = yWall + it.t * scale, rw = D_UP * scale, rh = it.w * scale;
        var uGlPC = isUpperGlass(it.upper, kObj);
        var fill = uGlPC ? "#fef3c7" : (it.kind === "upper_corner" ? "#bfdbfe" : "#eff6ff");
        p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + fill + '" fill-opacity="0.85" stroke="' + (uGlPC ? "#1e293b" : "#1d4ed8") + '" stroke-width="' + (uGlPC ? "1.6" : "1.3") + '"/>');
        if (it.kind === "upper_corner") {
          p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (D_UP * scale).toFixed(1) + '" fill="#93c5fd" fill-opacity="0.55" stroke="#1d4ed8" stroke-dasharray="2,2"/>');
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + D_UP * scale + (rh - D_UP * scale) / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="800" text-anchor="middle" fill="#1e3a8a">' + (cOnLeft ? "→" : "←") + '</text>');
        } else {
          var uPlTxtC = (it.upper && it.upper.mw) ? ("СВЧ " + it.w) : String(it.w);
          p.push('<text x="' + (rx + rw / 2).toFixed(1) + '" y="' + (ry + rh / 2 + 3).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e40af">' + uPlTxtC + '</text>');
        }
      });
    }

    lay.wallA.lowItems.forEach(function(it) { drawPlanSink("A", it); });
    if (lay.isL) lay.wallB.lowItems.forEach(function(it) { drawPlanSink("B", it); });
    if (lay.isU && lay.wallC) {
      lay.wallC.lowItems.forEach(function(it) {
        var sp = getSinkSpan(it);
        if (!sp) return;
        var cDist = function(d) { return pad + (lay.bRight ? d : (wA - d)) * scale; };
        var rcx = Math.min(cDist(510), cDist(130)), rcw = 380 * scale;
        var rcy = yWall + sp[0] * scale, rch = (sp[1] - sp[0]) * scale;
        p.push('<rect x="' + rcx.toFixed(1) + '" y="' + rcy.toFixed(1) + '" width="' + rcw.toFixed(1) + '" height="' + rch.toFixed(1) + '" rx="2" fill="#e0f2fe" fill-opacity="0.88" stroke="#0284c7" stroke-width="1.2"/>');
        p.push('<circle cx="' + (rcx + rcw / 2).toFixed(1) + '" cy="' + (rcy + rch / 2).toFixed(1) + '" r="2" fill="#0369a1"/>');
      });
    }

    // Кухонный остров на плане сверху
    if (isl && isl.enabled) {
      var islLeftMm = Math.max(0, (wA - isl.length) / 2);
      var ix = pad + islLeftMm * scale;
      var iy = yWall + islStartY * scale;
      var iw = isl.length * scale;
      var iTopH = isl.topDepth * scale;
      var iCabH = isl.cabDepth * scale;
      var iLegH = isl.legroom * scale;

      // Проход между кухней и островом
      var aisleX = ix + iw / 2;
      p.push('<line x1="' + aisleX.toFixed(1) + '" y1="' + (yWall + D_LOW * scale + 2).toFixed(1) + '" x2="' + aisleX.toFixed(1) + '" y2="' + (iy - 2).toFixed(1) + '" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3,2"/>');
      p.push('<text x="' + (aisleX + 4).toFixed(1) + '" y="' + ((yWall + D_LOW * scale + iy) / 2 + 3).toFixed(1) + '" font-size="7.2" fill="#64748b">проход ~' + islAisle + '</text>');

      // Полный контур столешницы острова
      p.push('<rect x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + iTopH.toFixed(1) + '" fill="#ecfdf5" stroke="#059669" stroke-width="1.6"/>');
      // Зона свеса для ног (пунктир + посадочные места)
      if (isl.legroom > 0) {
        p.push('<rect x="' + ix.toFixed(1) + '" y="' + (iy + iCabH).toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + iLegH.toFixed(1) + '" fill="#d1fae5" fill-opacity="0.55" stroke="#059669" stroke-width="1" stroke-dasharray="3,2"/>');
        p.push('<text x="' + (ix + iw / 2).toFixed(1) + '" y="' + (iy + iCabH + iLegH / 2 + 2.5).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#065f46">свес для ног ' + isl.legroom + ' мм' + (isl.seats > 0 ? (' (~' + isl.seats + ' м.)') : '') + '</text>');
        // Кружки стульев со стороны свеса
        for (var si = 0; si < isl.seats; si++) {
          var stX = ix + (iw * (si + 0.5)) / isl.seats;
          var stY = iy + iTopH + 7;
          p.push('<circle cx="' + stX.toFixed(1) + '" cy="' + stY.toFixed(1) + '" r="4.8" fill="#ffffff" stroke="#059669" stroke-width="1"/>');
        }
      }
      // Модули острова
      isl.mods.forEach(function(im) {
        var mx = ix + im.t * scale, mw = im.width * scale;
        p.push('<rect x="' + mx.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + iCabH.toFixed(1) + '" fill="' + (im.kind === "drawer" ? "#eff6ff" : "#f8fafc") + '" stroke="#334155" stroke-width="1"/>');
        if (mw >= 18) {
          p.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (iy + iCabH / 2 - 1).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#0f172a">' + im.width + '</text>');
          p.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (iy + iCabH / 2 + 8).toFixed(1) + '" font-size="6.2" text-anchor="middle" fill="#475569">' + (im.kind === "drawer" ? (im.drawers + ' ящ.') : 'расп.') + '</text>');
        }
      });
      // Боковины острова на всю глубину столешницы (вид сверху)
      if (isl.sidePanels) {
        var iSidePx = Math.max(2.6, sideT * scale);
        p.push('<rect x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iSidePx.toFixed(1) + '" height="' + iTopH.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
        p.push('<rect x="' + (ix + iw - iSidePx).toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iSidePx.toFixed(1) + '" height="' + iTopH.toFixed(1) + '" fill="#64748b" stroke="#0f172a" stroke-width="0.6"/>');
      }
      p.push('<text x="' + (ix + iw + 5).toFixed(1) + '" y="' + (iy + iTopH / 2 + 3).toFixed(1) + '" font-size="7.2" font-weight="700" fill="#047857">' + isl.topDepth + '</text>');
    }

    // Подпись кусков столешницы на плане сверху
    var planPieces = collectCountertopPieces(lay);
    if (planPieces.length) {
      var pcStr = planPieces.map(function(pc) { return pc.wallLbl + ":" + pc.len; }).join(" + ") + " = " + planPieces.reduce(function(s, pc) { return s + pc.len; }, 0) + " мм";
      p.push('<text x="' + pad + '" y="' + (svgH - 4) + '" font-size="9" font-weight="700" fill="#475569">Столешница (куски): ' + pcStr + '</text>');
    }

    p.push('</svg>');
    document.getElementById("kSvgPlanBox").innerHTML = p.join("");
  }

  /* =====================================================================
     2D РАЗВЁРТКИ СТЕН (реальная ориентация: взгляд из комнаты на каждую стену!)
     ===================================================================== */
  function renderElevationsSvg(lay, hasWallPanel, fridgeSideThick, kObj) {
    var gType2D = (kObj && kObj.glassType) || "plain";
    var sideT = fridgeSideThick || SIDE_PANEL_T;
    var hi = lay.hi;
    var isl = lay.island;
    var islDrawW = (isl && isl.enabled) ? (isl.length + isl.topDepth + 420) : 0;
    var maxW = Math.max(lay.wA, lay.wB, lay.wC || 0, islDrawW, 1000);
    // Единый масштаб 1:1 по ширине и высоте — без вертикального сплющивания модулей!
    var scale = Math.min(0.18, Math.max(0.08, Math.min(540 / maxW, 340 / hi.effH)));
    var pad = 20;
    var rightDimPad = 98;
    var ceilingPx = Math.round(hi.effH * scale);
    var zToPx = function(zMm) { return zMm * scale; };
    var blockH = ceilingPx + 56;
    var wallCnt = lay.isU ? 3 : (lay.isL ? 2 : 1);
    var islBlockH = (isl && isl.enabled) ? (Math.round(hi.hLow * scale) + 66) : 0;
    var totalH = wallCnt * blockH + (wallCnt - 1) * 14 + (islBlockH > 0 ? (islBlockH + 14) : 0) + 8;
    var svgW = Math.round(maxW * scale + pad + rightDimPad);

    var p = ['<svg viewBox="0 0 ' + svgW + ' ' + totalH + '" width="' + svgW + '" height="' + totalH + '" xmlns="http://www.w3.org/2000/svg">'];

    function drawGlassRect2D(rx, ry, rw, rh, ledMode, shelvesCnt) {
      var hasLed = (ledMode === "vertical" || ledMode === "shelves");
      var gFill = hasLed ? "#fef3c7" : "#e0f2fe";
      p.push('<rect x="' + rx.toFixed(1) + '" y="' + ry.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + rh.toFixed(1) + '" fill="' + gFill + '" fill-opacity="0.78" stroke="#1e293b" stroke-width="1.9"/>');
      var padF = Math.min(3.0, rw * 0.12, rh * 0.12);
      if (rw > 9 && rh > 9) {
        p.push('<rect x="' + (rx + padF).toFixed(1) + '" y="' + (ry + padF).toFixed(1) + '" width="' + (rw - 2 * padF).toFixed(1) + '" height="' + (rh - 2 * padF).toFixed(1) + '" fill="none" stroke="#475569" stroke-width="0.55"/>');
        // Рифлёное стекло — тонкие вертикальные рёбра
        if (gType2D === "rib") {
          var stepR = Math.max(3.2, Math.min(5.0, (rw - 2 * padF) / 4));
          for (var gx = rx + padF + stepR; gx < rx + rw - padF - 1; gx += stepR) {
            p.push('<line x1="' + gx.toFixed(1) + '" y1="' + (ry + padF).toFixed(1) + '" x2="' + gx.toFixed(1) + '" y2="' + (ry + rh - padF).toFixed(1) + '" stroke="#92400e" stroke-opacity="0.22" stroke-width="0.6"/>');
          }
        }
        // Внутренние полки
        var sc2 = Math.max(1, Math.min(8, Math.floor(shelvesCnt || 2)));
        for (var si = 1; si <= sc2; si++) {
          var sy = ry + padF + ((rh - 2 * padF) * si) / (sc2 + 1);
          p.push('<line x1="' + (rx + padF).toFixed(1) + '" y1="' + sy.toFixed(1) + '" x2="' + (rx + rw - padF).toFixed(1) + '" y2="' + sy.toFixed(1) + '" stroke="#64748b" stroke-opacity="0.55" stroke-width="0.8"/>');
          if (ledMode === "shelves") {
            p.push('<line x1="' + (rx + padF + 1).toFixed(1) + '" y1="' + (sy + 1.3).toFixed(1) + '" x2="' + (rx + rw - padF - 1).toFixed(1) + '" y2="' + (sy + 1.3).toFixed(1) + '" stroke="#f59e0b" stroke-width="1.5"/>');
          }
        }
        if (ledMode === "vertical") {
          p.push('<line x1="' + (rx + padF + 1.2).toFixed(1) + '" y1="' + (ry + padF + 1).toFixed(1) + '" x2="' + (rx + padF + 1.2).toFixed(1) + '" y2="' + (ry + rh - padF - 1).toFixed(1) + '" stroke="#f59e0b" stroke-width="1.6"/>');
          p.push('<line x1="' + (rx + rw - padF - 1.2).toFixed(1) + '" y1="' + (ry + padF + 1).toFixed(1) + '" x2="' + (rx + rw - padF - 1.2).toFixed(1) + '" y2="' + (ry + rh - padF - 1).toFixed(1) + '" stroke="#f59e0b" stroke-width="1.6"/>');
        }
      }
    }

    function drawGlassDoors2D(rx, ry, rw, rh, doorsCnt, ledMode, shelvesCnt) {
      var cnt = Math.max(1, Math.min(3, Math.floor(Number(doorsCnt) || 1)));
      if (cnt <= 1 || rw < 14) {
        drawGlassRect2D(rx, ry, rw, rh, ledMode, shelvesCnt);
        return;
      }
      var gap = Math.min(1.8, rw * 0.04);
      var eachW = (rw - gap * (cnt - 1)) / cnt;
      for (var di = 0; di < cnt; di++) {
        drawGlassRect2D(rx + di * (eachW + gap), ry, eachW, rh, ledMode, shelvesCnt);
      }
    }

    function drawDoorSeams2D(rx, ry, rw, rh, doorsCnt, col) {
      var cnt = Math.max(1, Math.min(3, Math.floor(Number(doorsCnt) || 1)));
      if (cnt <= 1 || rw < 12) return;
      var scCol = col || "#475569";
      for (var di = 1; di < cnt; di++) {
        var sxLine = rx + (rw * di) / cnt;
        p.push('<line x1="' + sxLine.toFixed(1) + '" y1="' + (ry + 0.8).toFixed(1) + '" x2="' + sxLine.toFixed(1) + '" y2="' + (ry + rh - 0.8).toFixed(1) + '" stroke="' + scCol + '" stroke-width="0.95"/>');
      }
    }

    function drawVDim(x, yTopSeg, yBotSeg, label, color, bold) {
      var col = color || "#475569";
      p.push('<line x1="' + x.toFixed(1) + '" y1="' + yTopSeg.toFixed(1) + '" x2="' + x.toFixed(1) + '" y2="' + yBotSeg.toFixed(1) + '" stroke="' + col + '" stroke-width="0.9"/>');
      p.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yTopSeg + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yTopSeg - 2.5).toFixed(1) + '" stroke="' + col + '" stroke-width="1"/>');
      p.push('<line x1="' + (x - 3).toFixed(1) + '" y1="' + (yBotSeg + 2.5).toFixed(1) + '" x2="' + (x + 3).toFixed(1) + '" y2="' + (yBotSeg - 2.5).toFixed(1) + '" stroke="' + col + '" stroke-width="1"/>');
      var my = (yTopSeg + yBotSeg) / 2;
      p.push('<text x="' + (x + 5).toFixed(1) + '" y="' + (my + 3).toFixed(1) + '" font-size="8" font-weight="' + (bold ? "800" : "600") + '" fill="' + col + '">' + label + '</text>');
    }

    function drawWall(wObj, yTop) {
      var elevAntD = (hi.hasAnt && Number(kObj && kObj.antresolDepth) === 600) ? 600 : D_UP;
      var elevAntTag = elevAntD === 600 ? " · антр. гл. 600" : "";
      var title = wObj.key === "A"
        ? "Развёртка: Стена А (" + wObj.len + " мм, h=" + hi.effH + " мм, низ " + hi.hLow + (hi.isGolaDw ? " [Gola+ПММ]" : "") + ", фартук " + H_APRON + " мм" + elevAntTag + ")"
        : (wObj.key === "B"
          ? "Развёртка: Стена Б (" + wObj.len + " мм, " + (lay.bRight ? "угол слева" : "угол справа") + ")"
          : "Развёртка: Стена В (" + wObj.len + " мм, " + (lay.bRight ? "угол справа" : "угол слева") + ")");
      var cornerOnRight = lay.isL && ((wObj.key === "A" && lay.bRight) || (wObj.key === "B" && !lay.bRight) || (wObj.key === "C" && lay.bRight));
      var sx = function(t, w) { return pad + (cornerOnRight ? (wObj.len - (t + w)) : t) * scale; };

      var y0 = yTop + 22;
      var floorY = y0 + ceilingPx;
      var wallW = wObj.len * scale;
      var yLowTop = floorY - zToPx(hi.hLow);
      var yApronTop = floorY - zToPx(hi.zUpBot);

      p.push('<text x="' + pad + '" y="' + (y0 - 6) + '" font-size="11" font-weight="700" fill="#0f172a">' + title + '</text>');
      p.push('<rect x="' + pad + '" y="' + y0 + '" width="' + wallW.toFixed(1) + '" height="' + ceilingPx + '" fill="#fff" stroke="#cbd5e1" stroke-dasharray="4,3"/>');
      // Зона фартука 600 мм (под высокими шкафами перекроется)
      p.push('<rect x="' + pad + '" y="' + yApronTop.toFixed(1) + '" width="' + wallW.toFixed(1) + '" height="' + (yLowTop - yApronTop).toFixed(1) + '" fill="' + (hasWallPanel ? "#f1f5f9" : "#f8fafc") + '" stroke="#cbd5e1" stroke-width="0.7" stroke-dasharray="3,2"/>');
      // Подпись «фартук 600 мм» по центру самой широкой свободной (не занятой пеналом/ХЛ) зоны стены
      var tallBlocks = wObj.lowItems.filter(function(it) {
        return it.kind === "mod" && MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall;
      }).map(function(it) { return [it.t, it.t + it.w]; }).sort(function(a, b) { return a[0] - b[0]; });
      var freeApron = [], curAp = 0;
      tallBlocks.forEach(function(iv) {
        if (iv[0] > curAp) freeApron.push([curAp, iv[0]]);
        curAp = Math.max(curAp, iv[1]);
      });
      if (curAp < wObj.len) freeApron.push([curAp, wObj.len]);
      var bestAp = freeApron.sort(function(a, b) { return (b[1] - b[0]) - (a[1] - a[0]); })[0] || [0, wObj.len];
      var apMidX = sx(bestAp[0], bestAp[1] - bestAp[0]) + ((bestAp[1] - bestAp[0]) * scale) / 2;
      if ((bestAp[1] - bestAp[0]) * scale >= 65) {
        p.push('<text x="' + apMidX.toFixed(1) + '" y="' + ((yLowTop + yApronTop) / 2 + 2.5).toFixed(1) + '" font-size="7.5" text-anchor="middle" fill="#64748b">фартук ' + H_APRON + ' мм' + (hasWallPanel ? " (панель)" : "") + '</text>');
      }
      p.push('<line x1="' + (pad - 6) + '" y1="' + floorY + '" x2="' + (pad + wallW + 6) + '" y2="' + floorY + '" stroke="#334155" stroke-width="1.5"/>');

      // Вертикальная размерная цепочка справа от стены
      var dx1 = pad + wallW + 10;
      var dx2 = pad + wallW + 52;
      var zMarks = [0, hi.hLow, hi.zUpBot, hi.zUpBot + hi.upH];
      if (hi.hasAnt) zMarks.push(hi.zUpBot + hi.upH + hi.antH);
      if (hi.hasFalsh) zMarks.push(hi.zTopUsable);
      zMarks.push(hi.effH);
      zMarks.forEach(function(zm) {
        var zy = floorY - zToPx(zm);
        p.push('<line x1="' + (pad + wallW).toFixed(1) + '" y1="' + zy.toFixed(1) + '" x2="' + (dx1 + 3).toFixed(1) + '" y2="' + zy.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      });
      p.push('<line x1="' + (pad + wallW).toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + (dx2 + 3).toFixed(1) + '" y2="' + y0.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      p.push('<line x1="' + (pad + wallW).toFixed(1) + '" y1="' + floorY.toFixed(1) + '" x2="' + (dx2 + 3).toFixed(1) + '" y2="' + floorY.toFixed(1) + '" stroke="#94a3b8" stroke-width="0.6"/>');
      var yFalshBot = y0 + zToPx(hi.falshH);
      var yUpTop = floorY - zToPx(hi.zUpBot + hi.upH);
      drawVDim(dx1, yLowTop, floorY, String(hi.hLow), hi.isGolaDw ? "#1d4ed8" : "#334155", hi.isGolaDw);
      drawVDim(dx1, yApronTop, yLowTop, String(H_APRON), "#0f172a", true);
      drawVDim(dx1, yUpTop, yApronTop, String(hi.upH), "#1d4ed8", false);
      if (hi.hasAnt) drawVDim(dx1, yFalshBot, yUpTop, String(hi.antH), "#1e40af", false);
      if (hi.hasFalsh) drawVDim(dx1, y0, yFalshBot, String(hi.falshH), "#475569", true);
      drawVDim(dx2, y0, floorY, String(hi.effH), "#0f172a", true);

      // Окна и пустые зоны (пробелы) верхнего ряда
      var zWinBot2D = hi.hLow;
      var zWinTop2D = Math.min(hi.effH - 120, Math.max(hi.zUpBot + 280, hi.hLow + 1400));
      if (zWinTop2D < hi.hLow + 350) zWinTop2D = Math.min(hi.effH - 40, hi.hLow + 600);
      var yWinTop2D = floorY - zToPx(zWinTop2D);
      var yWinBot2D = floorY - zToPx(zWinBot2D);
      var hWinPx2D = Math.max(14, yWinBot2D - yWinTop2D);
      var yGapUpTop2D = y0 + zToPx(hi.falshH) + (hi.hasAnt ? zToPx(hi.antH) : 0);
      var hGapUpPx2D = zToPx(hi.upH);

      (wObj.gaps || []).forEach(function(g) {
        var gx = sx(g.t0, g.width), gw = g.width * scale;
        if (g.kind === "window") {
          // Рама окна + стекло + импосты + подоконник
          p.push('<rect x="' + gx.toFixed(1) + '" y="' + yWinTop2D.toFixed(1) + '" width="' + gw.toFixed(1) + '" height="' + hWinPx2D.toFixed(1) + '" fill="#ffffff" stroke="#0284c7" stroke-width="1.6"/>');
          var fr = Math.min(4.2, gw * 0.08, hWinPx2D * 0.08);
          var ix = gx + fr, iy = yWinTop2D + fr, iw = Math.max(4, gw - 2 * fr), ih = Math.max(4, hWinPx2D - 2 * fr);
          p.push('<rect x="' + ix.toFixed(1) + '" y="' + iy.toFixed(1) + '" width="' + iw.toFixed(1) + '" height="' + ih.toFixed(1) + '" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.8"/>');
          // Блики на стекле
          if (iw >= 18 && ih >= 18) {
            p.push('<line x1="' + (ix + iw * 0.14).toFixed(1) + '" y1="' + (iy + ih * 0.34).toFixed(1) + '" x2="' + (ix + iw * 0.34).toFixed(1) + '" y2="' + (iy + ih * 0.14).toFixed(1) + '" stroke="#ffffff" stroke-width="1.4" stroke-linecap="round"/>');
            p.push('<line x1="' + (ix + iw * 0.22).toFixed(1) + '" y1="' + (iy + ih * 0.42).toFixed(1) + '" x2="' + (ix + iw * 0.38).toFixed(1) + '" y2="' + (iy + ih * 0.26).toFixed(1) + '" stroke="#ffffff" stroke-width="1.0" stroke-linecap="round"/>');
          }
          // Створки окна (импосты)
          var wPanes = g.width >= 1650 ? 3 : (g.width >= 850 ? 2 : 1);
          for (var pi = 1; pi < wPanes; pi++) {
            var mx = ix + (iw * pi) / wPanes;
            p.push('<line x1="' + mx.toFixed(1) + '" y1="' + yWinTop2D.toFixed(1) + '" x2="' + mx.toFixed(1) + '" y2="' + yWinBot2D.toFixed(1) + '" stroke="#0284c7" stroke-width="1.4"/>');
          }
          // Подоконник
          p.push('<rect x="' + (gx - 2).toFixed(1) + '" y="' + (yWinBot2D - 2.5).toFixed(1) + '" width="' + (gw + 4).toFixed(1) + '" height="3.2" fill="#bae6fd" stroke="#0369a1" stroke-width="0.7"/>');
          if (gw >= 36) {
            p.push('<text x="' + (gx + gw / 2).toFixed(1) + '" y="' + (yWinTop2D + hWinPx2D / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#0369a1" stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" style="paint-order:stroke;">Окно ' + g.width + '</text>');
          }
        } else {
          // Пустая зона (пробел без верхних шкафов)
          p.push('<rect x="' + gx.toFixed(1) + '" y="' + yGapUpTop2D.toFixed(1) + '" width="' + gw.toFixed(1) + '" height="' + hGapUpPx2D.toFixed(1) + '" fill="#f8fafc" fill-opacity="0.65" stroke="#94a3b8" stroke-width="0.9" stroke-dasharray="3,2"/>');
          if (gw >= 34) {
            p.push('<text x="' + (gx + gw / 2).toFixed(1) + '" y="' + (yGapUpTop2D + hGapUpPx2D / 2 + 2.5).toFixed(1) + '" font-size="6.8" font-weight="600" text-anchor="middle" fill="#64748b">пробел ' + g.width + '</text>');
          }
        }
      });
      (wObj.manualGaps || []).forEach(function(mg) {
        var mgx = sx(mg.t, mg.w), mgw = mg.w * scale;
        p.push('<rect x="' + mgx.toFixed(1) + '" y="' + yGapUpTop2D.toFixed(1) + '" width="' + mgw.toFixed(1) + '" height="' + hGapUpPx2D.toFixed(1) + '" fill="#f8fafc" fill-opacity="0.55" stroke="#94a3b8" stroke-width="0.85" stroke-dasharray="3,2"/>');
        if (mgw >= 34) {
          p.push('<text x="' + (mgx + mgw / 2).toFixed(1) + '" y="' + (yGapUpTop2D + hGapUpPx2D / 2 + 2.5).toFixed(1) + '" font-size="6.6" text-anchor="middle" fill="#64748b">пробел ' + mg.w + '</text>');
        }
      });

      // Нижний ряд
      var hLowPx = zToPx(hi.hLow), hPlinthPx = zToPx(H_PLINTH), hCounterPx = hi.hCounter > 0 ? Math.max(2, zToPx(hi.hCounter)) : 0;
      wObj.lowItems.forEach(function(it, lowIdx) {
        var x = sx(it.t, it.w), rw = it.w * scale;
        if (it.kind === "corner") {
          var cy = floorY - hLowPx;
          if (it.isOwner) {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (cy + hCounterPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (hLowPx - hPlinthPx - hCounterPx).toFixed(1) + '" fill="#dbeafe" stroke="#1d4ed8" stroke-width="1.1"/>');
            if (hi.useGola) {
              var gTopH = Math.max(3, zToPx(H_GOLA_GAP));
              p.push('<rect x="' + x.toFixed(1) + '" y="' + (cy + hCounterPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + gTopH.toFixed(1) + '" fill="#1e293b"/>');
            }
            // Глухая часть 600 мм
            var blindX = (it.atEnd ? !cornerOnRight : cornerOnRight) ? (x + rw - D_LOW * scale) : x;
            p.push('<rect x="' + blindX.toFixed(1) + '" y="' + (cy + hCounterPx).toFixed(1) + '" width="' + (D_LOW * scale).toFixed(1) + '" height="' + (hLowPx - hPlinthPx - hCounterPx).toFixed(1) + '" fill="#94a3b8" fill-opacity="0.28" stroke="#64748b" stroke-dasharray="3,2"/>');
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (cy + hLowPx / 2 - 2).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#1e3a8a">Угл-' + it.w + (it.sinkHere ? " (мойка)" : "") + '</text>');
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (cy + hLowPx / 2 + 9).toFixed(1) + '" font-size="7" text-anchor="middle" fill="#1e40af">дв. ' + (it.w - D_LOW) + ' / гл. 600</text>');
          } else {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (cy + hCounterPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (hLowPx - hCounterPx).toFixed(1) + '" fill="#f1f5f9" stroke="#94a3b8" stroke-dasharray="3,2"/>');
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (cy + hLowPx / 2 + 3).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#475569">Стык ' + it.w + '</text>');
          }
          p.push('<rect x="' + x.toFixed(1) + '" y="' + cy.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hCounterPx.toFixed(1) + '" fill="#334155"/>');
          if (it.isOwner && it.sinkHere) {
            var spC = getSinkSpan(it);
            if (spC) {
              var sMidX = sx((spC[0] + spC[1]) / 2, 0);
              var sBowlX = sx(spC[0], spC[1] - spC[0]);
              var sBowlW = (spC[1] - spC[0]) * scale;
              p.push('<rect x="' + sBowlX.toFixed(1) + '" y="' + (cy - 1).toFixed(1) + '" width="' + sBowlW.toFixed(1) + '" height="3.2" fill="#0284c7"/>');
              p.push('<path d="M ' + sMidX.toFixed(1) + ' ' + cy.toFixed(1) + ' L ' + sMidX.toFixed(1) + ' ' + (cy - zToPx(220)).toFixed(1) + ' Q ' + sMidX.toFixed(1) + ' ' + (cy - zToPx(260)).toFixed(1) + ' ' + (sMidX + (cornerOnRight ? -7 : 7)).toFixed(1) + ' ' + (cy - zToPx(230)).toFixed(1) + '" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>');
            }
          }
          return;
        }
        var m = it.mod;
        var meta = MODULE_TYPES[m.type] || MODULE_TYPES.base;
        if (m.type === "fridge") {
          var fMm = Math.min(hi.zTopUsable, Number(m.height) || 2000);
          var fhPx = zToPx(fMm), fy = floorY - fhPx;
          var fSides = m.fridgeSides || "none";
          var spW = Math.max(2.6, sideT * scale);
          var hasL = (fSides === "left" || fSides === "both");
          var hasR = (fSides === "right" || fSides === "both");
          var fInnerX = x + (hasL ? spW : 0);
          var fInnerW = Math.max(10, rw - (hasL ? spW : 0) - (hasR ? spW : 0));

          p.push('<rect x="' + fInnerX.toFixed(1) + '" y="' + fy.toFixed(1) + '" width="' + fInnerW.toFixed(1) + '" height="' + fhPx.toFixed(1) + '" fill="#e2e8f0" stroke="#475569" stroke-width="1.1"/>');
          p.push('<text x="' + (fInnerX + fInnerW / 2).toFixed(1) + '" y="' + (fy + fhPx / 2 - 2).toFixed(1) + '" font-size="8" font-weight="700" text-anchor="middle" fill="#0f172a">ХЛ</text>');
          var fBodyW = Number(m.width) || it.w;
          p.push('<text x="' + (fInnerX + fInnerW / 2).toFixed(1) + '" y="' + (fy + fhPx / 2 + 9).toFixed(1) + '" font-size="7.2" text-anchor="middle" fill="#334155">' + fBodyW + '×' + fMm + '</text>');
          var hasFUp2D = isFridgeHasUpper(m, kObj);
          var cabMm = hasFUp2D ? (hi.zTopUsable - fMm - FRIDGE_GAP) : 0;
          if (hasFUp2D && cabMm >= 150) {
            var chPx = zToPx(cabMm);
            var cyCab = y0 + zToPx(hi.falshH);
            p.push('<rect x="' + fInnerX.toFixed(1) + '" y="' + cyCab.toFixed(1) + '" width="' + fInnerW.toFixed(1) + '" height="' + chPx.toFixed(1) + '" fill="#dbeafe" stroke="#2563eb" stroke-width="1.1"/>');
            p.push('<text x="' + (fInnerX + fInnerW / 2).toFixed(1) + '" y="' + (cyCab + chPx / 2 + 3).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#1e3a8a">' + fBodyW + '×' + cabMm + '</text>');
          }
          if (hi.hasFalsh && hasFUp2D) {
            var fPlPx = zToPx(hi.falshH);
            p.push('<rect x="' + fInnerX.toFixed(1) + '" y="' + y0 + '" width="' + fInnerW.toFixed(1) + '" height="' + fPlPx.toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
            if (fInnerW >= 44 && fPlPx >= 9) {
              p.push('<text x="' + (fInnerX + fInnerW / 2).toFixed(1) + '" y="' + (y0 + fPlPx / 2 + 2.5).toFixed(1) + '" font-size="5.8" font-weight="700" text-anchor="middle" fill="#334155">фальш ' + hi.falshH + '</text>');
            }
          }
          if (hasL) {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + spW.toFixed(1) + '" height="' + ceilingPx.toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>');
          }
          if (hasR) {
            p.push('<rect x="' + (x + rw - spW).toFixed(1) + '" y="' + y0 + '" width="' + spW.toFixed(1) + '" height="' + ceilingPx.toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.9"/>');
          }
          if (rw >= 36) {
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '×' + fMm + '</text>');
            if (hasL || hasR) p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.8" text-anchor="middle" fill="#475569">бок: ' + (hasL && hasR ? 'Л+П' : (hasL ? 'Л' : 'П')) + '</text>');
          }
        } else if (meta.isPenal) {
          var pH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var pHPx = zToPx(pH), py = floorY - pHPx;
          p.push('<rect x="' + x.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + pHPx.toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="1.1"/>');
          if (m.type === "penal") {
            var pLower = m.penalLower || "1drawer";
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
            var pHasMw2D = isPenalOvenHasMw(m, kObj);
            buildPenalBands(pH, hi, pLower, pHasMw2D).forEach(function(bd) {
              var bTop = floorY - zToPx(bd.z1);
              var bH = Math.max(bd.kind === "gola_L" || bd.kind === "gola_C" ? 2.8 : 3, zToPx(bd.z1 - bd.z0));
              if (bd.kind === "gola_L" || bd.kind === "gola_C") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#1e293b"/>');
              } else if (bd.kind === "filler") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.6"/>');
              } else if (bd.kind === "drawer") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="0.9"/>');
                if (!hi.useGola && rw >= 16) {
                  var dhw = Math.min(rw * 0.36, 14);
                  p.push('<line x1="' + (x + (rw - dhw) / 2).toFixed(1) + '" y1="' + (bTop + 3.5).toFixed(1) + '" x2="' + (x + (rw + dhw) / 2).toFixed(1) + '" y2="' + (bTop + 3.5).toFixed(1) + '" stroke="#475569" stroke-width="1.3" stroke-linecap="round"/>');
                }
                if (rw >= 20 && bH >= 9) {
                  p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (bTop + bH / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#475569">ящ. ' + bd.num + '</text>');
                }
              } else if (bd.kind === "oven") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="0.9"/>');
                p.push('<rect x="' + (x + rw * 0.12).toFixed(1) + '" y="' + (bTop + bH * 0.22).toFixed(1) + '" width="' + (rw * 0.76).toFixed(1) + '" height="' + (bH * 0.56).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.7" rx="1"/>');
                p.push('<line x1="' + (x + rw * 0.22).toFixed(1) + '" y1="' + (bTop + bH * 0.14).toFixed(1) + '" x2="' + (x + rw * 0.78).toFixed(1) + '" y2="' + (bTop + bH * 0.14).toFixed(1) + '" stroke="#475569" stroke-width="1"/>');
                if (rw >= 24 && bH >= 18) p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (bTop + bH * 0.54).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">ДХ</text>');
              } else if (bd.kind === "mw") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="0.9"/>');
                p.push('<rect x="' + (x + rw * 0.12).toFixed(1) + '" y="' + (bTop + bH * 0.20).toFixed(1) + '" width="' + (rw * 0.60).toFixed(1) + '" height="' + (bH * 0.60).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.7" rx="1"/>');
                if (rw >= 24 && bH >= 14) p.push('<text x="' + (x + rw * 0.42).toFixed(1) + '" y="' + (bTop + bH * 0.58).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#0f172a">СВЧ</text>');
              } else if (bd.kind === "upper_door" && isPenalOvenTopGlass(m, kObj)) {
                drawGlassDoors2D(x, bTop, rw, bH, resolveKitchenDoors(m.topDoors, it.w), (m.topGlassLed && m.topGlassLed !== "auto") ? m.topGlassLed : ((kObj && kObj.glassPenalOvenLed) || "none"), Math.max(1, Math.round((bd.z1 - bd.z0) / 320)));
              } else {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="0.9"/>');
                if (bd.kind === "upper_door") drawDoorSeams2D(x, bTop, rw, bH, resolveKitchenDoors(m.topDoors, it.w), "#334155");
                if (!hi.useGola && rw >= 20 && bH >= 14) {
                  var pHx = cornerOnRight ? (x + rw - 5) : (x + 5);
                  var pHy = bd.kind === "upper_door" ? (bTop + bH - 8) : (bTop + 8);
                  p.push('<line x1="' + pHx.toFixed(1) + '" y1="' + (pHy - 4).toFixed(1) + '" x2="' + pHx.toFixed(1) + '" y2="' + (pHy + 4).toFixed(1) + '" stroke="#475569" stroke-width="1.2" stroke-linecap="round"/>');
                }
              }
            });
            if (rw >= 38) {
              var pSub = isPenalOvenTopGlass(m, kObj) ? (pHasMw2D ? "ДХ+СВ+стекло" : "ДХ+стекло") : (pLower === "2drawers" ? "П+ДХ (2я=ф)" : (pLower === "1drawer" ? "П+ДХ (1я½)" : (pHasMw2D ? "П+ДХ+СВ" : "Пенал ДХ")));
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '×' + pH + '</text>');
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.9" text-anchor="middle" fill="#475569">' + pSub + '</text>');
            } else if (rw >= 18) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.0" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '</text>');
            }
          } else if (m.type === "xl") {
            var xlOp = m.xlOpening || "handles";
            var xlInnerOnLeft = (x + rw / 2) > (pad + wallW / 2);
            var gvW = xlOp === "gola_vert" ? Math.max(3.2, W_GOLA_VERT * scale) : 0;
            var dX = x + (xlInnerOnLeft ? gvW : 0);
            var dW = Math.max(8, rw - gvW);
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
            buildXlBands(pH, hi).forEach(function(bd) {
              var bTop = floorY - zToPx(bd.z1);
              var bH = Math.max(4, zToPx(bd.z1 - bd.z0));
              p.push('<rect x="' + dX.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + dW.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="0.9"/>');
              if (xlOp === "handles" && dW >= 18 && bH >= 16) {
                var hx = xlInnerOnLeft ? (dX + 4.5) : (dX + dW - 4.5);
                var hy = bd.kind === "xl_freezer" ? (bTop + 10) : (bd.kind === "xl_fridge" ? (bTop + bH - 12) : (bTop + bH - 8));
                p.push('<line x1="' + hx.toFixed(1) + '" y1="' + (hy - 6).toFixed(1) + '" x2="' + hx.toFixed(1) + '" y2="' + (hy + 6).toFixed(1) + '" stroke="#0f172a" stroke-width="1.4" stroke-linecap="round"/>');
              }
              if (bd.kind === "xl_fridge" && dW >= 24) {
                p.push('<text x="' + (dX + dW / 2).toFixed(1) + '" y="' + (bTop + bH / 2 - 2).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#0f172a">ХЛ встр</text>');
                p.push('<text x="' + (dX + dW / 2).toFixed(1) + '" y="' + (bTop + bH / 2 + 8).toFixed(1) + '" font-size="6.0" text-anchor="middle" fill="#334155">' + (xlOp === "gola_vert" ? "верт. Gola" : "ручки") + '</text>');
              }
            });
            if (xlOp === "gola_vert") {
              var gx = xlInnerOnLeft ? x : (x + rw - gvW);
              p.push('<rect x="' + gx.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + gvW.toFixed(1) + '" height="' + (pHPx - hPlinthPx).toFixed(1) + '" fill="#1e293b" stroke="#0f172a" stroke-width="0.5"/>');
            }
            if (rw >= 38) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '×' + pH + '</text>');
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.9" text-anchor="middle" fill="#475569">' + (xlOp === "gola_vert" ? "ХЛ (Gola↕)" : "ХЛ (ручки)") + '</text>');
            }
          } else if (m.type === "penalG" && isPenalStorageGlass(m, kObj)) {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
            var pgLed2 = m.glassLed || (kObj && kObj.appliances && kObj.appliances.penalStorageLed) || "none";
            var pgSh2 = Math.max(2, Number(m.shelves) || 5);
            var ySplitPG = floorY - zToPx(hi.hLow);
            var pgD2 = resolveKitchenDoors(m.doors, it.w);
            drawGlassDoors2D(x, ySplitPG, rw, (floorY - hPlinthPx) - ySplitPG, pgD2, pgLed2, Math.max(1, Math.round(pgSh2 * 0.3)));
            drawGlassDoors2D(x, py, rw, ySplitPG - py, pgD2, pgLed2, Math.max(2, pgSh2 - Math.max(1, Math.round(pgSh2 * 0.3))));
            if (rw >= 32) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '×' + pH + '</text>');
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.8" text-anchor="middle" fill="#92400e">витрина</text>');
            }
          } else if (m.type === "penalGlassSide") {
            var sgOr2 = getSideGlassOrient(m, kObj);
            var sgLed2 = getSideGlassLed(m, kObj);
            var sgSh2 = getSideGlassShelves(m, kObj);
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
            if (sgOr2 === "front") {
              var ySplitSG = floorY - zToPx(hi.hLow);
              var sgD2 = resolveKitchenDoors(m.doors, it.w);
              drawGlassDoors2D(x, ySplitSG, rw, (floorY - hPlinthPx) - ySplitSG, sgD2, sgLed2, Math.max(1, Math.round(sgSh2 * 0.3)));
              drawGlassDoors2D(x, py, rw, ySplitSG - py, sgD2, sgLed2, Math.max(2, sgSh2 - Math.max(1, Math.round(sgSh2 * 0.3))));
            } else {
              // Торцевой пенал: спереди видна глухая боковина шириной 200-400 мм + тёмный кант стеклянного фасада с открытого края
              p.push('<rect x="' + x.toFixed(1) + '" y="' + py.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (pHPx - hPlinthPx).toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="1.1"/>');
              var outerOnLeft = (x + rw / 2) < (pad + wallW / 2);
              var exEdge = outerOnLeft ? x : (x + rw - 2.6);
              p.push('<rect x="' + exEdge.toFixed(1) + '" y="' + py.toFixed(1) + '" width="2.6" height="' + (pHPx - hPlinthPx).toFixed(1) + '" fill="#1e293b"/>');
              if (rw >= 14) {
                var vcx = x + rw / 2, vcy = py + (pHPx - hPlinthPx) / 2;
                p.push('<text x="' + vcx.toFixed(1) + '" y="' + (vcy + 2).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#92400e" transform="rotate(-90 ' + vcx.toFixed(1) + ' ' + vcy.toFixed(1) + ')">Витр. вбок ' + (outerOnLeft ? '←' : '→') + '</text>');
              }
            }
            if (rw >= 16) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#92400e">' + it.w + '</text>');
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.0).toFixed(1) + '" font-size="5.5" text-anchor="middle" fill="#475569">витр.</text>');
            }
          } else {
            if (m.type === "penalG") drawDoorSeams2D(x, py, rw, pHPx - hPlinthPx, resolveKitchenDoors(m.doors, it.w), "#475569");
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (py + pHPx / 2 - 2).toFixed(1) + '" font-size="7.5" font-weight="700" text-anchor="middle" fill="#0f172a">' + meta.short + '</text>');
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (py + pHPx / 2 + 9).toFixed(1) + '" font-size="7" text-anchor="middle" fill="#334155">' + it.w + '×' + pH + '</text>');
          }
          var yPenTop = y0 + zToPx(hi.falshH);
          if (hi.hasAnt && hi.effH > 2700) {
            var aPx = zToPx(hi.antH);
            p.push('<rect x="' + x.toFixed(1) + '" y="' + yPenTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + aPx.toFixed(1) + '" fill="#bfdbfe" stroke="#2563eb"/>');
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (yPenTop + aPx / 2 + 3).toFixed(1) + '" font-size="7" text-anchor="middle" fill="#1e3a8a">Г9</text>');
          }
          if (hi.hasFalsh) {
            var pFalPx = zToPx(hi.falshH);
            p.push('<rect x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + rw.toFixed(1) + '" height="' + pFalPx.toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
            if (rw >= 44 && pFalPx >= 9) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (y0 + pFalPx / 2 + 2.5).toFixed(1) + '" font-size="5.8" font-weight="700" text-anchor="middle" fill="#334155">фальш ' + hi.falshH + '</text>');
            }
          }
        } else {
          var by = floorY - hLowPx;
          var fillL = meta.hood ? "#fef3c7" : (m.type === "dobor" ? "#f1f5f9" : "#f8fafc");
          var dCount = canHaveDrawers(m.type) ? Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0))) : 0;
          var isDob = (m.type === "dobor");
          var isOpenWm2D = (m.type === "washer" && !!m.noFacade);
          if (!isOpenWm2D) {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (floorY - hPlinthPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hPlinthPx.toFixed(1) + '" fill="#94a3b8"/>');
          }
          if (isDob) {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + (by + hCounterPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + (hLowPx - hPlinthPx - hCounterPx).toFixed(1) + '" fill="' + fillL + '" stroke="#334155" stroke-width="1" stroke-dasharray="2,2"/>');
          } else if (isOpenWm2D) {
            var wmTopY = by + hCounterPx;
            var wmH2D = Math.max(12, floorY - wmTopY);
            p.push('<rect x="' + (x + 1).toFixed(1) + '" y="' + wmTopY.toFixed(1) + '" width="' + Math.max(6, rw - 2).toFixed(1) + '" height="' + wmH2D.toFixed(1) + '" fill="#f8fafc" stroke="#475569" stroke-width="1.1"/>');
            var panelH = Math.max(5, wmH2D * 0.17);
            p.push('<rect x="' + (x + 1).toFixed(1) + '" y="' + wmTopY.toFixed(1) + '" width="' + Math.max(6, rw - 2).toFixed(1) + '" height="' + panelH.toFixed(1) + '" fill="#e2e8f0" stroke="#475569" stroke-width="0.8"/>');
            if (rw >= 24) {
              p.push('<rect x="' + (x + 3.5).toFixed(1) + '" y="' + (wmTopY + panelH * 0.25).toFixed(1) + '" width="' + (rw * 0.28).toFixed(1) + '" height="' + (panelH * 0.5).toFixed(1) + '" fill="#ffffff" stroke="#64748b" stroke-width="0.6"/>');
              p.push('<circle cx="' + (x + rw * 0.62).toFixed(1) + '" cy="' + (wmTopY + panelH * 0.5).toFixed(1) + '" r="1.8" fill="#475569"/>');
              p.push('<circle cx="' + (x + rw * 0.80).toFixed(1) + '" cy="' + (wmTopY + panelH * 0.5).toFixed(1) + '" r="1.3" fill="#64748b"/>');
            }
            if (rw >= 18 && wmH2D >= 22) {
              var drR = Math.min(rw * 0.30, (wmH2D - panelH) * 0.34, 15);
              var drCy = wmTopY + panelH + (wmH2D - panelH) * 0.48;
              p.push('<circle cx="' + (x + rw / 2).toFixed(1) + '" cy="' + drCy.toFixed(1) + '" r="' + drR.toFixed(1) + '" fill="#cbd5e1" stroke="#334155" stroke-width="1.2"/>');
              p.push('<circle cx="' + (x + rw / 2).toFixed(1) + '" cy="' + drCy.toFixed(1) + '" r="' + Math.max(2, drR * 0.68).toFixed(1) + '" fill="#e0f2fe" stroke="#64748b" stroke-width="0.7"/>');
              if (rw >= 24) p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (drCy + 2.3).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#0f172a">СМ</text>');
            }
            p.push('<rect x="' + x.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hCounterPx.toFixed(1) + '" fill="#334155"/>');
          } else {
            // Отрисовка фасадов, выдвижных ящиков и пазов профиля Gola из единой модели buildFrontBands
            var bands = m.type === "bottle"
              ? buildBottleBands(wObj.lowItems, lowIdx, H_PLINTH, hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER), hi.useGola)
              : (m.type === "oven"
                ? buildOvenBaseBands(H_PLINTH, hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER), m.ovenDrawer || "bottom", hi.useGola)
                : buildFrontBands(H_PLINTH, hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER), dCount, hi.useGola, !canHaveDrawers(m.type)));
            bands.forEach(function(bd) {
              var bTop = floorY - zToPx(bd.z1);
              var bH = Math.max(bd.kind === "drawer" || bd.kind === "door" || bd.kind === "oven" ? 4 : 2.8, zToPx(bd.z1 - bd.z0));
              if (bd.kind === "gola_L" || bd.kind === "gola_C") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#1e293b"/>');
                p.push('<line x1="' + x.toFixed(1) + '" y1="' + (bTop + bH - 0.6).toFixed(1) + '" x2="' + (x + rw).toFixed(1) + '" y2="' + (bTop + bH - 0.6).toFixed(1) + '" stroke="#64748b" stroke-width="0.6"/>');
              } else if (bd.kind === "oven") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="0.9"/>');
                p.push('<line x1="' + (x + rw * 0.16).toFixed(1) + '" y1="' + (bTop + bH * 0.15).toFixed(1) + '" x2="' + (x + rw * 0.84).toFixed(1) + '" y2="' + (bTop + bH * 0.15).toFixed(1) + '" stroke="#475569" stroke-width="1.1"/>');
                if (rw >= 20 && bH >= 20) {
                  p.push('<rect x="' + (x + rw * 0.12).toFixed(1) + '" y="' + (bTop + bH * 0.24).toFixed(1) + '" width="' + (rw * 0.76).toFixed(1) + '" height="' + (bH * 0.62).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.7" rx="1"/>');
                  p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (bTop + bH * 0.60).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0f172a">ДХ</text>');
                }
              } else if (bd.kind === "drawer") {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="' + fillL + '" stroke="#334155" stroke-width="0.9"/>');
                if (!hi.useGola && rw >= 16) {
                  var hw = Math.min(rw * 0.36, 14);
                  p.push('<line x1="' + (x + (rw - hw) / 2).toFixed(1) + '" y1="' + (bTop + 3.2).toFixed(1) + '" x2="' + (x + (rw + hw) / 2).toFixed(1) + '" y2="' + (bTop + 3.2).toFixed(1) + '" stroke="#475569" stroke-width="1.3" stroke-linecap="round"/>');
                }
                if (rw >= 18 && bH >= 9) {
                  p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (bTop + bH / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#475569">' + bd.num + '</text>');
                }
              } else {
                p.push('<rect x="' + x.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="' + fillL + '" stroke="#334155" stroke-width="1"/>');
                if ((canHaveDrawers(m.type) && dCount === 0) || m.type === "washer") {
                  var wDoors2D = m.type === "washer" ? resolveKitchenDoors(Number(m.doors) > 0 ? m.doors : 2, it.w) : resolveKitchenDoors(m.doors, it.w);
                  drawDoorSeams2D(x, bTop, rw, bH, wDoors2D, "#475569");
                }
                if (m.type === "washer" && rw >= 22 && bH >= 22) {
                  var wmR = Math.min(rw * 0.27, bH * 0.28, 12);
                  p.push('<circle cx="' + (x + rw / 2).toFixed(1) + '" cy="' + (bTop + bH * 0.52).toFixed(1) + '" r="' + wmR.toFixed(1) + '" fill="#e0f2fe" fill-opacity="0.55" stroke="#64748b" stroke-width="0.8" stroke-dasharray="2.5,2"/>');
                }
                if (m.type === "oven" && rw >= 24 && bH >= 24) {
                  p.push('<rect x="' + (x + rw * 0.14).toFixed(1) + '" y="' + (bTop + bH * 0.22).toFixed(1) + '" width="' + (rw * 0.72).toFixed(1) + '" height="' + (bH * 0.52).toFixed(1) + '" fill="#e2e8f0" stroke="#475569" stroke-width="0.7" rx="1"/>');
                }
                var isTallestBottleDoor = true;
                if (m.type === "bottle") {
                  var maxDoorH = Math.max.apply(null, bands.filter(function(z) { return z.kind === "door"; }).map(function(z) { return z.z1 - z.z0; }));
                  isTallestBottleDoor = ((bd.z1 - bd.z0) >= maxDoorH - 0.5);
                }
                if (isTallestBottleDoor) {
                  var lblLow = m.note === "мойка" ? "мойка" : meta.short;
                  if (rw >= 24) {
                    p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (bTop + bH / 2 + (m.type === "oven" ? bH * 0.36 : 2.5)).toFixed(1) + '" font-size="6.8" font-weight="600" text-anchor="middle" fill="#0f172a">' + lblLow + '</text>');
                  } else if (m.type === "bottle" && rw >= 12 && bH >= 28) {
                    var bcx = x + rw / 2, bcy = bTop + bH / 2;
                    p.push('<text x="' + bcx.toFixed(1) + '" y="' + (bcy + 2.2).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#0f172a" transform="rotate(-90 ' + bcx.toFixed(1) + ' ' + bcy.toFixed(1) + ')">Бут</text>');
                  }
                }
              }
            });
            p.push('<rect x="' + x.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + hCounterPx.toFixed(1) + '" fill="#334155"/>');
            if (m.note === "мойка") {
              var sMidR = x + rw / 2;
              p.push('<rect x="' + (x + rw * 0.14).toFixed(1) + '" y="' + (by - 1).toFixed(1) + '" width="' + (rw * 0.72).toFixed(1) + '" height="3.2" fill="#0284c7"/>');
              p.push('<path d="M ' + sMidR.toFixed(1) + ' ' + by.toFixed(1) + ' L ' + sMidR.toFixed(1) + ' ' + (by - zToPx(220)).toFixed(1) + ' Q ' + sMidR.toFixed(1) + ' ' + (by - zToPx(260)).toFixed(1) + ' ' + (sMidR + 7).toFixed(1) + ' ' + (by - zToPx(230)).toFixed(1) + '" fill="none" stroke="#0f172a" stroke-width="1.6" stroke-linecap="round"/>');
            }
          }
          // Подпись габаритов модуля под линией пола (адаптивно по ширине, без наложений)
          if (rw >= 38) {
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '×' + hi.hLow + '</text>');
            if (dCount > 0) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="6.0" text-anchor="middle" fill="#475569">' + dCount + ' ящ.' + (m.type === "cooktop" ? " (варка)" : "") + '</text>');
            } else if (m.type === "dobor") {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="6.0" text-anchor="middle" fill="#64748b">добор</text>');
            } else if (m.type === "bottle") {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="6.0" text-anchor="middle" fill="#475569">бут.</text>');
            } else if (m.type === "oven") {
              var odL = (m.ovenDrawer || "bottom") === "bottom" ? "ДХ + ящ.↓" : ((m.ovenDrawer || "bottom") === "top" ? "ящ.↑ + ДХ" : "ДХ");
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.9" text-anchor="middle" fill="#475569">' + odL + '</text>');
            } else if (m.type === "washer" && m.noFacade) {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.5).toFixed(1) + '" font-size="5.9" text-anchor="middle" fill="#64748b">СМ (б/ф)</text>');
            }
          } else if (rw >= 15) {
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 10.5).toFixed(1) + '" font-size="6.0" font-weight="700" text-anchor="middle" fill="#2563eb">' + it.w + '</text>');
            if (m.type === "dobor") {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.0).toFixed(1) + '" font-size="5.6" text-anchor="middle" fill="#64748b">доб.</text>');
            } else if (m.type === "bottle") {
              p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (floorY + 18.0).toFixed(1) + '" font-size="5.6" text-anchor="middle" fill="#475569">бут.</text>');
            }
          }
        }
      });

      // Верхний ряд — торец перпендикулярного углового шкафа (340 мм) на не-угловой стене
      var falshPx = zToPx(hi.falshH);
      var yAntTop = y0 + falshPx;
      var uyTop = yAntTop + (hi.hasAnt ? zToPx(hi.antH) : 0);
      var uhPx = zToPx(hi.upH);
      var gUpPx = hi.useGolaUpper ? Math.max(2.6, zToPx(H_GOLA_UP)) : 0;
      if (wObj.key === "A" && lay.bothUpAC && !wObj.isUpperOwnerC) {
        var bxUC = sx(wObj.len - D_UP, D_UP), bwUC = D_UP * scale;
        p.push('<rect x="' + bxUC.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + bwUC.toFixed(1) + '" height="' + uhPx.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-dasharray="3,2"/>');
        if (gUpPx > 0) p.push('<rect x="' + bxUC.toFixed(1) + '" y="' + (uyTop + uhPx - gUpPx).toFixed(1) + '" width="' + bwUC.toFixed(1) + '" height="' + gUpPx.toFixed(1) + '" fill="#1e293b"/>');
        p.push('<text x="' + (bxUC + bwUC / 2).toFixed(1) + '" y="' + (uyTop + uhPx / 2 + 3).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0369a1">340</text>');
        if (hi.hasAnt) p.push('<rect x="' + bxUC.toFixed(1) + '" y="' + yAntTop.toFixed(1) + '" width="' + bwUC.toFixed(1) + '" height="' + zToPx(hi.antH).toFixed(1) + '" fill="#dbeafe" stroke="#0284c7" stroke-dasharray="3,2"/>');
        if (hi.hasFalsh) p.push('<rect x="' + bxUC.toFixed(1) + '" y="' + y0 + '" width="' + bwUC.toFixed(1) + '" height="' + falshPx.toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-dasharray="3,2"/>');
      }
      var needStartEndcap = (wObj.key === "C") ? (lay.bothUpAC && !wObj.isUpperOwner) : (lay.bothUp && !wObj.isUpperOwner);
      if (needStartEndcap) {
        var bxU = sx(0, D_UP), bwU = D_UP * scale;
        p.push('<rect x="' + bxU.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + bwU.toFixed(1) + '" height="' + uhPx.toFixed(1) + '" fill="#e0f2fe" stroke="#0284c7" stroke-dasharray="3,2"/>');
        if (gUpPx > 0) {
          p.push('<rect x="' + bxU.toFixed(1) + '" y="' + (uyTop + uhPx - gUpPx).toFixed(1) + '" width="' + bwU.toFixed(1) + '" height="' + gUpPx.toFixed(1) + '" fill="#1e293b"/>');
        }
        p.push('<text x="' + (bxU + bwU / 2).toFixed(1) + '" y="' + (uyTop + uhPx / 2 + 3).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#0369a1">340</text>');
        if (hi.hasAnt) {
          p.push('<rect x="' + bxU.toFixed(1) + '" y="' + yAntTop.toFixed(1) + '" width="' + bwU.toFixed(1) + '" height="' + zToPx(hi.antH).toFixed(1) + '" fill="#dbeafe" stroke="#0284c7" stroke-dasharray="3,2"/>');
        }
        if (hi.hasFalsh) {
          p.push('<rect x="' + bxU.toFixed(1) + '" y="' + y0 + '" width="' + bwU.toFixed(1) + '" height="' + falshPx.toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-dasharray="3,2"/>');
        }
      }

      wObj.upItems.forEach(function(it) {
        var x = sx(it.t, it.w), rw = it.w * scale;
        var isC = it.kind === "upper_corner";
        var upIsGl2 = isUpperGlass(it.upper, kObj);
        var blindPx2 = isC ? Math.min(rw, D_UP * scale) : 0;
        var cOnRight2 = it.atEnd ? !cornerOnRight : cornerOnRight;
        var visX2 = (isC && !cOnRight2) ? (x + blindPx2) : x;
        var visW2 = isC ? Math.max(0, rw - blindPx2) : rw;
        var haloAttr = ' stroke="#ffffff" stroke-width="2.4" stroke-linejoin="round" style="paint-order:stroke;"';
        var upFrontW2 = isC ? Math.max(0, it.w - D_UP) : it.w;
        var uDoors2 = resolveKitchenDoors(it.upper.doors, upFrontW2);
        var hasUpMw2 = !!(it.upper && it.upper.mw && !isC);
        var upMwH2 = hasUpMw2 ? getUpperMwHeightMm(hi.upH) : 0;
        var upMwPx2 = hasUpMw2 ? zToPx(upMwH2) : 0;
        var upDoorPx2 = hasUpMw2 ? Math.max(0, uhPx - upMwPx2) : (uhPx - gUpPx);
        var uLed2 = getUpperGlassLed(it.upper, kObj);
        if (upIsGl2) {
          if (isC) {
            var blXg = cOnRight2 ? (x + rw - blindPx2) : x;
            p.push('<rect x="' + blXg.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + blindPx2.toFixed(1) + '" height="' + uhPx.toFixed(1) + '" fill="#dbeafe" stroke="#2563eb" stroke-width="1"/>');
            if (visW2 > 2) drawGlassDoors2D(visX2, uyTop, visW2, upDoorPx2, uDoors2, uLed2, hi.upH >= 850 ? 3 : 2);
          } else if (upDoorPx2 >= 6) {
            drawGlassDoors2D(x, uyTop, rw, upDoorPx2, uDoors2, uLed2, (hi.upH - upMwH2) >= 520 ? 2 : 1);
          }
        } else {
          var fillU = isC ? "#dbeafe" : (it.upper.note === "вытяжка" ? "#fef9c3" : "#eff6ff");
          if (hasUpMw2) {
            if (upDoorPx2 >= 6) {
              p.push('<rect x="' + x.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + upDoorPx2.toFixed(1) + '" fill="' + fillU + '" stroke="#2563eb" stroke-width="1.1"/>');
              drawDoorSeams2D(visX2, uyTop, visW2, upDoorPx2, uDoors2, "#2563eb");
            }
          } else {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + uhPx.toFixed(1) + '" fill="' + fillU + '" stroke="#2563eb" stroke-width="1.1"/>');
            drawDoorSeams2D(visX2, uyTop, visW2, uhPx - gUpPx, uDoors2, "#2563eb");
          }
        }
        if (hasUpMw2) {
          var yMw2 = uyTop + upDoorPx2;
          p.push('<rect x="' + x.toFixed(1) + '" y="' + yMw2.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + upMwPx2.toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="1.0"/>');
          p.push('<rect x="' + (x + rw * 0.10).toFixed(1) + '" y="' + (yMw2 + upMwPx2 * 0.18).toFixed(1) + '" width="' + (rw * 0.62).toFixed(1) + '" height="' + (upMwPx2 * 0.64).toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.7" rx="1"/>');
          if (rw >= 22 && upMwPx2 >= 14) {
            p.push('<text x="' + (x + rw * 0.41).toFixed(1) + '" y="' + (yMw2 + upMwPx2 * 0.57).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#0f172a">СВЧ</text>');
          }
          if (rw >= 32) {
            p.push('<circle cx="' + (x + rw * 0.85).toFixed(1) + '" cy="' + (yMw2 + upMwPx2 * 0.42).toFixed(1) + '" r="1.4" fill="#475569"/>');
            p.push('<circle cx="' + (x + rw * 0.85).toFixed(1) + '" cy="' + (yMw2 + upMwPx2 * 0.62).toFixed(1) + '" r="1.4" fill="#475569"/>');
          }
        } else if (gUpPx > 0) {
          p.push('<rect x="' + x.toFixed(1) + '" y="' + (uyTop + uhPx - gUpPx).toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + gUpPx.toFixed(1) + '" fill="#1e293b"/>');
        }
        if (isC) {
          var blX = cOnRight2 ? (x + rw - blindPx2) : x;
          p.push('<rect x="' + blX.toFixed(1) + '" y="' + uyTop.toFixed(1) + '" width="' + blindPx2.toFixed(1) + '" height="' + uhPx.toFixed(1) + '" fill="#93c5fd" fill-opacity="0.4" stroke="#1d4ed8" stroke-dasharray="3,2"/>');
          var lblCX = upIsGl2 && visW2 >= 30 ? (visX2 + visW2 / 2) : (x + rw / 2);
          p.push('<text x="' + lblCX.toFixed(1) + '" y="' + (uyTop + uhPx / 2 - 2).toFixed(1) + '" font-size="7.2" font-weight="700" text-anchor="middle" fill="#1e3a8a"' + (upIsGl2 ? haloAttr : '') + '>В.Угл ' + it.w + '</text>');
          p.push('<text x="' + lblCX.toFixed(1) + '" y="' + (uyTop + uhPx / 2 + 8).toFixed(1) + '" font-size="6.8" text-anchor="middle" fill="#1e40af"' + (upIsGl2 ? haloAttr : '') + '>дв. ' + (it.w - D_UP) + ' / гл. 340</text>');
        } else if (hasUpMw2) {
          if (rw >= 26 && upDoorPx2 >= 14) {
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (uyTop + upDoorPx2 / 2 + 2.5).toFixed(1) + '" font-size="6.5" font-weight="700" text-anchor="middle" fill="#1e40af"' + (upIsGl2 ? haloAttr : '') + '>' + it.w + '</text>');
          }
        } else if (rw >= 42) {
          var uMetaT = UPPER_TYPES[it.upper.type] || UPPER_TYPES.B;
          var topTxtU = it.upper.note ? (it.upper.note + " (" + uMetaT.tier + ")") : uMetaT.tier;
          p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (uyTop + uhPx / 2 - 3).toFixed(1) + '" font-size="6.4" text-anchor="middle" fill="#475569"' + (upIsGl2 ? haloAttr : '') + '>' + topTxtU + '</text>');
          p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (uyTop + uhPx / 2 + 7).toFixed(1) + '" font-size="7" font-weight="700" text-anchor="middle" fill="#1e40af"' + (upIsGl2 ? haloAttr : '') + '>' + it.w + '×' + hi.upH + '</text>');
        } else if (rw >= 18) {
          p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (uyTop + uhPx / 2 + 3).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#1e40af"' + (upIsGl2 ? haloAttr : '') + '>' + it.w + '</text>');
        }
        if (hi.hasAnt) {
          var aHpx = zToPx(hi.antH);
          var antIsGl2 = isAntGlass(it.upper, kObj);
          var aDoors2 = resolveKitchenDoors(it.upper.antDoors, upFrontW2);
          if (antIsGl2) {
            if (isC) {
              var blXag = cOnRight2 ? (x + rw - blindPx2) : x;
              p.push('<rect x="' + blXag.toFixed(1) + '" y="' + yAntTop.toFixed(1) + '" width="' + blindPx2.toFixed(1) + '" height="' + aHpx.toFixed(1) + '" fill="#bfdbfe" stroke="#2563eb" stroke-width="1"/>');
              if (visW2 > 2) drawGlassDoors2D(visX2, yAntTop, visW2, aHpx, aDoors2, (kObj && kObj.glassAntLed) || "none", 1);
            } else {
              drawGlassDoors2D(x, yAntTop, rw, aHpx, aDoors2, (kObj && kObj.glassAntLed) || "none", 1);
            }
          } else {
            p.push('<rect x="' + x.toFixed(1) + '" y="' + yAntTop.toFixed(1) + '" width="' + rw.toFixed(1) + '" height="' + aHpx.toFixed(1) + '" fill="#bfdbfe" stroke="#2563eb" stroke-width="1"/>');
            drawDoorSeams2D(visX2, yAntTop, visW2, aHpx, aDoors2, "#2563eb");
          }
          if (rw >= 28) p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (yAntTop + aHpx / 2 + 3).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#1e3a8a"' + (antIsGl2 ? haloAttr : '') + '>' + hi.antTier + ' ' + it.w + (elevAntD === 600 ? ' (гл. 600)' : '') + '</text>');
        }
        if (hi.hasFalsh) {
          p.push('<rect x="' + x.toFixed(1) + '" y="' + y0 + '" width="' + rw.toFixed(1) + '" height="' + falshPx.toFixed(1) + '" fill="#cbd5e1" stroke="#475569" stroke-width="0.9"/>');
          if (rw >= 48 && falshPx >= 9) {
            p.push('<text x="' + (x + rw / 2).toFixed(1) + '" y="' + (y0 + falshPx / 2 + 2.5).toFixed(1) + '" font-size="6.0" font-weight="700" text-anchor="middle" fill="#334155">фальш ' + hi.falshH + '</text>');
          }
        }
      });
    }

    var curElY = 8;
    drawWall(lay.wallA, curElY);
    curElY += blockH + 14;
    if (lay.isL && lay.wallB) { drawWall(lay.wallB, curElY); curElY += blockH + 14; }
    if (lay.isU && lay.wallC) { drawWall(lay.wallC, curElY); curElY += blockH + 14; }

    if (isl && isl.enabled) {
      var iy0 = curElY + 20;
      var iLowPx = zToPx(hi.hLow);
      var iPlPx = zToPx(H_PLINTH);
      var iCtPx = hi.hCounter > 0 ? Math.max(2, zToPx(hi.hCounter)) : 0;
      var iFloorY = iy0 + iLowPx;
      var iWpx = isl.length * scale;
      p.push('<text x="' + pad + '" y="' + (iy0 - 6) + '" font-size="11" font-weight="700" fill="#065f46">Развёртка: Остров (' + isl.length + '×' + hi.hLow + ' мм · столешница гл. ' + isl.topDepth + ' = корп. ' + isl.cabDepth + ' + свес для ног ' + isl.legroom + ' мм)</text>');
      p.push('<line x1="' + (pad - 6) + '" y1="' + iFloorY.toFixed(1) + '" x2="' + (pad + iWpx + 6).toFixed(1) + '" y2="' + iFloorY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
      isl.mods.forEach(function(im) {
        var mx = pad + im.t * scale, mw = im.width * scale;
        p.push('<rect x="' + mx.toFixed(1) + '" y="' + (iFloorY - iPlPx).toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + iPlPx.toFixed(1) + '" fill="#94a3b8"/>');
        var iBands = buildFrontBands(H_PLINTH, hi.hLow - (hi.hCounter != null ? hi.hCounter : H_COUNTER), im.kind === "drawer" ? im.drawers : 0, hi.useGola, im.kind !== "drawer");
        iBands.forEach(function(bd) {
          var bTop = iFloorY - zToPx(bd.z1);
          var bH = Math.max(3, zToPx(bd.z1 - bd.z0));
          if (bd.kind === "gola_L" || bd.kind === "gola_C") {
            p.push('<rect x="' + mx.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="#1e293b"/>');
          } else {
            p.push('<rect x="' + mx.toFixed(1) + '" y="' + bTop.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + bH.toFixed(1) + '" fill="' + (bd.kind === "drawer" ? "#eff6ff" : "#f8fafc") + '" stroke="#334155" stroke-width="0.95"/>');
            if (bd.kind === "door" && im.doors > 1) drawDoorSeams2D(mx, bTop, mw, bH, im.doors, "#475569");
            if (!hi.useGola && mw >= 16) {
              var hwI = Math.min(mw * 0.34, 14);
              p.push('<line x1="' + (mx + (mw - hwI) / 2).toFixed(1) + '" y1="' + (bTop + 3.5).toFixed(1) + '" x2="' + (mx + (mw + hwI) / 2).toFixed(1) + '" y2="' + (bTop + 3.5).toFixed(1) + '" stroke="#475569" stroke-width="1.2" stroke-linecap="round"/>');
            }
            if (mw >= 18 && bH >= 9) {
              p.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (bTop + bH / 2 + 2.5).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#475569">' + (bd.kind === "drawer" ? bd.num : "расп.") + '</text>');
            }
          }
        });
        p.push('<rect x="' + mx.toFixed(1) + '" y="' + iy0.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + iCtPx.toFixed(1) + '" fill="#047857"/>');
        if (mw >= 24) {
          p.push('<text x="' + (mx + mw / 2).toFixed(1) + '" y="' + (iFloorY + 11).toFixed(1) + '" font-size="6.6" font-weight="700" text-anchor="middle" fill="#065f46">' + im.width + '</text>');
        }
      });

      if (isl.sidePanels) {
        var iSpPx = Math.max(2.4, sideT * scale);
        p.push('<rect x="' + pad + '" y="' + (iy0 + iCtPx).toFixed(1) + '" width="' + iSpPx.toFixed(1) + '" height="' + (iLowPx - iCtPx).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.7"/>');
        p.push('<rect x="' + (pad + iWpx - iSpPx).toFixed(1) + '" y="' + (iy0 + iCtPx).toFixed(1) + '" width="' + iSpPx.toFixed(1) + '" height="' + (iLowPx - iCtPx).toFixed(1) + '" fill="#94a3b8" stroke="#334155" stroke-width="0.7"/>');
      }

      // Боковой разрез острова (корпус + свес для ног + боковина в глубину столешницы) справа от фасада
      var sx0 = pad + iWpx + 34;
      var sCabW = isl.cabDepth * scale;
      var sTopW = isl.topDepth * scale;
      var sLegW = isl.legroom * scale;
      p.push('<line x1="' + (sx0 - 4).toFixed(1) + '" y1="' + iFloorY.toFixed(1) + '" x2="' + (sx0 + sTopW + 6).toFixed(1) + '" y2="' + iFloorY.toFixed(1) + '" stroke="#334155" stroke-width="1.5"/>');
      if (isl.sidePanels) {
        // Боковина глубиной как столешница (до пола)
        p.push('<rect x="' + sx0.toFixed(1) + '" y="' + (iy0 + iCtPx).toFixed(1) + '" width="' + sTopW.toFixed(1) + '" height="' + (iLowPx - iCtPx).toFixed(1) + '" fill="#e2e8f0" stroke="#334155" stroke-width="1.2"/>');
        p.push('<line x1="' + (sx0 + sCabW).toFixed(1) + '" y1="' + (iy0 + iCtPx).toFixed(1) + '" x2="' + (sx0 + sCabW).toFixed(1) + '" y2="' + iFloorY.toFixed(1) + '" stroke="#475569" stroke-width="0.8" stroke-dasharray="3,2"/>');
        if (isl.legroom > 0) {
          p.push('<text x="' + (sx0 + sCabW + sLegW / 2).toFixed(1) + '" y="' + (iy0 + iLowPx / 2 + 2).toFixed(1) + '" font-size="6.2" font-weight="700" text-anchor="middle" fill="#065f46">бок. ' + isl.topDepth + '</text>');
          p.push('<text x="' + (sx0 + sCabW + sLegW / 2).toFixed(1) + '" y="' + (iy0 + iLowPx / 2 + 10).toFixed(1) + '" font-size="6.0" text-anchor="middle" fill="#475569">свес ' + isl.legroom + '</text>');
        }
      } else {
        p.push('<rect x="' + sx0.toFixed(1) + '" y="' + (iy0 + iCtPx).toFixed(1) + '" width="' + sCabW.toFixed(1) + '" height="' + (iLowPx - iPlPx - iCtPx).toFixed(1) + '" fill="#f8fafc" stroke="#334155" stroke-width="1"/>');
        p.push('<rect x="' + sx0.toFixed(1) + '" y="' + (iFloorY - iPlPx).toFixed(1) + '" width="' + sCabW.toFixed(1) + '" height="' + iPlPx.toFixed(1) + '" fill="#94a3b8"/>');
        if (isl.legroom > 0) {
          p.push('<rect x="' + (sx0 + sCabW).toFixed(1) + '" y="' + (iy0 + iCtPx).toFixed(1) + '" width="' + sLegW.toFixed(1) + '" height="' + (iLowPx - iCtPx).toFixed(1) + '" fill="#d1fae5" fill-opacity="0.45" stroke="#059669" stroke-width="0.8" stroke-dasharray="3,2"/>');
          p.push('<text x="' + (sx0 + sCabW + sLegW / 2).toFixed(1) + '" y="' + (iy0 + iLowPx / 2 + 2).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#065f46">ноги</text>');
          p.push('<text x="' + (sx0 + sCabW + sLegW / 2).toFixed(1) + '" y="' + (iy0 + iLowPx / 2 + 10).toFixed(1) + '" font-size="6.2" text-anchor="middle" fill="#065f46">' + isl.legroom + '</text>');
        }
      }
      p.push('<rect x="' + sx0.toFixed(1) + '" y="' + iy0.toFixed(1) + '" width="' + sTopW.toFixed(1) + '" height="' + iCtPx.toFixed(1) + '" fill="#047857"/>');
      p.push('<text x="' + (sx0 + sCabW / 2).toFixed(1) + '" y="' + (iFloorY + 11).toFixed(1) + '" font-size="6.4" font-weight="700" text-anchor="middle" fill="#334155">' + isl.cabDepth + '</text>');
      p.push('<text x="' + (sx0 + sTopW / 2).toFixed(1) + '" y="' + (iy0 - 4).toFixed(1) + '" font-size="6.8" font-weight="700" text-anchor="middle" fill="#047857">вид сбоку: ' + isl.topDepth + '</text>');
      drawVDim(sx0 + sTopW + 8, iy0, iFloorY, String(hi.hLow), "#065f46", true);
    }

    p.push('</svg>');
    document.getElementById("kSvgElevBox").innerHTML = p.join("");
  }

  /* =====================================================================
     Ч/Б 3D-АКСОНОМЕТРИЯ С АЛГОРИТМОМ ХУДОЖНИКА (ПРАВИЛЬНАЯ ВИДИМОСТЬ ГРАНЕЙ!)
     ===================================================================== */
  function same3DPick(a, b) {
    if (!a || !b) return false;
    return a.wall === b.wall && a.tier === b.tier && a.kind === b.kind && String(a.id) === String(b.id);
  }
  function pickOpenTag3D(pk, isSel, zoneKey) {
    if (!pk) return "";
    return '<g class="k3d-pick-box' + (isSel ? ' is-selected' : '') + '"' +
      ' data-k3d-pick="1"' +
      ' data-k3d-wall="' + esc(pk.wall) + '"' +
      ' data-k3d-tier="' + esc(pk.tier) + '"' +
      ' data-k3d-kind="' + esc(pk.kind) + '"' +
      ' data-k3d-id="' + esc(String(pk.id)) + '"' +
      (zoneKey ? (' data-k3d-zone="' + esc(zoneKey) + '"') : '') +
      (pk.cornerNum ? (' data-k3d-cnum="' + pk.cornerNum + '"') : '') + '>';
  }

  function resolve3DBoxColorZone(bx) {
    if (!bx) return "";
    if (bx.isUnifiedSheet) {
      if (bx.sheetKind === "counter_sheet") return "counter";
      if (bx.sheetKind === "plinth_sheet") return (bx.cPal && bx.cPal.key && bx.cPal === bx.penalPlinthPal) ? "plinthPenal" : "plinth";
      if (bx.sheetKind === "falsh_sheet") return bx.falshZone || "falsh";
      return "";
    }
    if (bx.kind === "ant") return "antresol";
    if (bx.kind === "upper" || bx.kind === "upper_corner") return "upper";
    if (bx.kind === "fridge_up") return "fridgeUp";
    if (bx.kind === "penal" || bx.kind === "penalG" || bx.kind === "penalGlassSide" || bx.kind === "xl") return "penal";
    if (bx.kind === "dobor" || bx.kind === "fridge_side") return "falsh";
    if (bx.isOpenWasher) return "";
    if (bx.isLowBase || bx.kind === "corner" || bx.isIslandBody) return "lower";
    if (bx.isIslandTop) return "counter";
    return "";
  }

  var k3DCamState = {
    yaw: 0,
    pitch: 30,
    zoom: 1.0,
    showDims: false,
    xray: false,
    ledGlow: false,
    nightMode: false
  };

  function render3DSvg(lay, hasWallPanel, fridgeSideThick, kObj, selPick, opts3D) {
    var brushMode3D = !!(opts3D && opts3D.brushMode);
    var gType3D = (kObj && kObj.glassType) || "plain";
    var sideT = fridgeSideThick || SIDE_PANEL_T;
    var hi = lay.hi;
    var isl = lay.island;
    var wA = lay.wA, wB = lay.isL ? lay.wB : 0, wC = lay.isU ? lay.wC : 0;
    var bRight = lay.bRight;
    var camFlip = !!(kObj && kObj.cam3dFlip);
    var camLeft = camFlip ? !bRight : bRight;
    var camYaw = Math.max(-38, Math.min(38, Number(k3DCamState.yaw) || 0));
    var camPitch = Math.max(10, Math.min(56, Number(k3DCamState.pitch) || 30));
    var camZoom = Math.max(0.75, Math.min(1.65, Number(k3DCamState.zoom) || 1.0));
    var xray3D = !!k3DCamState.xray;
    var ledGlow3D = !!(k3DCamState.ledGlow || k3DCamState.nightMode);
    var night3D = !!k3DCamState.nightMode;
    var showDims3D = !!k3DCamState.showDims;

    var cosA = 0.866, sinA = 0.5;
    var yawRad = (45 + camYaw) * Math.PI / 180;
    var cYaw = Math.cos(yawRad), sYaw = Math.sin(yawRad);
    var pitchRad = camPitch * Math.PI / 180;
    var kIsoX = 1.22474487;
    var kPitchY = Math.sin(pitchRad) / 0.70710678;
    var kPitchZ = Math.cos(pitchRad) / 0.8660254;
    var maxSpan = Math.max(wA, wB, wC, (isl && isl.enabled) ? (isl.length + 600) : 0, 1400);
    // Адаптивный масштаб: одинаковый на всех трёх осях (честная изометрия 1:1:1 при yaw=0, pitch=30)
    var sc = Math.min(0.115, Math.max(0.055, 340 / maxSpan));

    function proj(x, y, z) {
      if (camYaw === 0 && camPitch === 30) {
        if (camLeft) {
          var rx0 = x - wA;
          return [(rx0 + y) * cosA * sc, (-rx0 + y) * sinA * sc - z * sc];
        }
        return [(x - y) * cosA * sc, (x + y) * sinA * sc - z * sc];
      }
      if (camLeft) {
        var rx = x - wA;
        var uL = rx * cYaw + y * sYaw;
        var vL = -rx * sYaw + y * cYaw;
        return [uL * kIsoX * sc, vL * kPitchY * sc - z * kPitchZ * sc];
      }
      var uR = x * cYaw - y * sYaw;
      var vR = x * sYaw + y * cYaw;
      return [uR * kIsoX * sc, vR * kPitchY * sc - z * kPitchZ * sc];
    }

    function viewDot(x, y, z) {
      return (camLeft ? -(x - wA) : x) + y + z;
    }

    function isFrontVisible(wallKey) {
      if (wallKey === "A" || wallKey === "I") return true;
      if (wallKey === "B") return !camFlip;
      if (wallKey === "C") return camFlip;
      return true;
    }

    function mapAX(t, w) { return bRight ? (wA - (t + w)) : t; }
    function mapBX(depth) { return bRight ? (wA - depth) : 0; }
    function mapCX(depth) { return bRight ? 0 : (wA - depth); }
    function mapBOutX(off) { return bRight ? (wA - off) : off; }
    function mapCOutX(off) { return bRight ? off : (wA - off); }
    function mapAOutX(dist) { return bRight ? -dist : (wA + dist); }

    var hCounter3 = (hi.hCounter > 0) ? hi.hCounter : 0;
    var hLowBody3 = Math.max(H_PLINTH + 100, hi.hLow - hCounter3);
    var antD3 = (hi.hasAnt && Number(kObj && kObj.antresolDepth) === 600) ? 600 : D_UP;

    // Палитры цветов фасадов и фальш-панелей для 3D-аксонометрии (11 цветов + текстура дерева + произвольный HEX)
    function pal3D(colorKey) {
      if (isValidHexColor(colorKey)) return hexTo3DPal(colorKey);
      var key = KITCHEN_3D_COLORS[colorKey] ? colorKey : "white";
      var c = KITCHEN_3D_COLORS[key];
      if (c.wood === "light") {
        return { key: key, top: "url(#k3dWoodLTop)", front: "url(#k3dWoodLFront)", side: "url(#k3dWoodLSide)", topFlat: c.top, stroke: c.stroke, seam: c.seam, isDark: false };
      }
      if (c.wood === "dark") {
        return { key: key, top: "url(#k3dWoodDTop)", front: "url(#k3dWoodDFront)", side: "url(#k3dWoodDSide)", topFlat: c.top, stroke: c.stroke, seam: c.seam, isDark: true };
      }
      return { key: key, top: c.top, front: c.front, side: c.side, topFlat: c.top, stroke: c.stroke, seam: c.seam, isDark: !!c.isDark };
    }
    var c3dRaw = normalizeColors3D(kObj && kObj.colors3d);
    var hf3D = KITCHEN_3D_HANDLE_FINISHES[c3dRaw.handleFinish] || KITCHEN_3D_HANDLE_FINISHES.black;
    var pLow3 = pal3D(resolveColor3DKey(kObj, "lower"));
    var pUp3 = pal3D(resolveColor3DKey(kObj, "upper"));
    var pFridgeUp3 = pal3D(resolveColor3DKey(kObj, "fridgeUp"));
    var pAnt3 = pal3D(resolveColor3DKey(kObj, "antresol"));
    var pPen3 = pal3D(resolveColor3DKey(kObj, "penal"));
    var pFalshTop3 = pal3D(resolveColor3DKey(kObj, "falsh", hi.hasAnt ? "antresol" : "upper"));
    var pFalshFridge3 = pal3D(resolveColor3DKey(kObj, "falshFridge"));
    var pFalshPenal3 = pal3D(resolveColor3DKey(kObj, "falshPenal"));
    var pFalshSide3 = pal3D(resolveColor3DKey(kObj, "falsh", "penal"));
    var pFalshLow3 = pal3D(resolveColor3DKey(kObj, "falsh", "lower"));
    var pPlinth3 = (c3dRaw.plinth === "auto" && c3dRaw.lower === "white")
      ? { key: "plinth_def", top: "#cbd5e1", front: "#e2e8f0", side: "#cbd5e1", topFlat: "#cbd5e1", stroke: "#0f172a", seam: "#475569", isDark: false }
      : pal3D(resolveColor3DKey(kObj, "plinth", "lower"));
    var pPlinthPenal3 = (c3dRaw.plinthPenal === "auto" && c3dRaw.plinth === "auto" && c3dRaw.penal === "auto" && c3dRaw.lower === "white")
      ? pPlinth3
      : pal3D(resolveColor3DKey(kObj, "plinthPenal"));
    var pCounter3 = resolveCounter3DPal(kObj);
    var pAppliance3 = { key: "app_def", top: "#e2e8f0", front: "#f1f5f9", side: "#cbd5e1", topFlat: "#e2e8f0", stroke: "#0f172a", seam: "#475569", isDark: false };

    function faceColorsForWall(wallKey, pal) {
      if (wallKey === "A" || wallKey === "I") return [pal.top, pal.front, pal.side];
      return [pal.top, pal.side, pal.front];
    }

    var boxes = [];
    function pushBox(x, y, z, dx, dy, dz, wall, kind, pal, label, visT0, visT1, totalT0, totalT1) {
      var fc = faceColorsForWall(wall, pal);
      boxes.push({
        x: x, y: y, z: z, dx: dx, dy: dy, dz: dz,
        wall: wall, kind: kind,
        topC: fc[0], frontC: fc[1], sideC: fc[2],
        cPal: pal,
        label: label || "",
        visT0: visT0, visT1: visT1, totalT0: totalT0, totalT1: totalT1
      });
    }

    // Сбор непрерывных полос для единого цоколя, единой столешницы и единой фальш-планки
    var plinthSegs = { A: [], B: [], C: [] };
    var ctSegs = { A: [], B: [], C: [] };
    var falshSegs3 = { A: [], B: [], C: [] };
    var wallHobs3 = { A: [], B: [], C: [] };
    var wallSinks3 = { A: [], B: [], C: [] };

    function mergeWallRuns(segs) {
      var arr = (segs || []).slice().sort(function(a, b) { return a.t0 - b.t0; });
      var outM = [];
      arr.forEach(function(sg) {
        if (sg.t1 <= sg.t0 + 1) return;
        var pKey = sg.pal ? sg.pal.key : "";
        var prev = outM.length ? outM[outM.length - 1] : null;
        var prevKey = (prev && prev.pal) ? prev.pal.key : "";
        if (prev && Math.abs(sg.t0 - prev.t1) <= 2 && Math.abs(sg.depth - prev.depth) <= 2 && pKey === prevKey) {
          prev.t1 = Math.max(prev.t1, sg.t1);
        } else {
          outM.push({ t0: sg.t0, t1: sg.t1, depth: sg.depth, pal: sg.pal || null });
        }
      });
      return outM;
    }

    // Стена А — низ (корпуса от z = H_PLINTH до hLowBody3; цоколь и столешница собираются единым листом!)
    lay.wallA.lowItems.forEach(function(it, lowIdx) {
      if (it.kind === "corner" && !it.isOwner) return;
      var x = mapAX(it.t, it.w);
      var isExposedA = (it.t + it.w >= lay.wallA.len - 2) || (lowIdx === lay.wallA.lowItems.length - 1);
      if (it.kind === "corner") {
        var cVis0A = it.atEnd ? it.t : (it.t + D_LOW);
        var cVis1A = it.atEnd ? (it.t + it.w - D_LOW) : (it.t + it.w);
        pushBox(x, 0, H_PLINTH, it.w, D_LOW, hLowBody3 - H_PLINTH, "A", "corner", pLow3, "Угл " + it.w + (it.sinkHere ? " · мойка" : ""), cVis0A, cVis1A, it.t, it.t + it.w);
        boxes[boxes.length - 1].isLowBase = true;
        boxes[boxes.length - 1].atEnd = !!it.atEnd;
        boxes[boxes.length - 1].pick = { wall: "A", tier: "low", kind: "corner", cornerNum: it.atEnd ? 2 : 1, id: "corner_" + (it.atEnd ? 2 : 1) };
        plinthSegs.A.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
        ctSegs.A.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
        if (it.sinkHere) {
          var spCA = getSinkSpan(it);
          if (spCA) wallSinks3.A.push(spCA);
        }
      } else {
        var m = it.mod;
        var meta = MODULE_TYPES[m.type] || MODULE_TYPES.base;
        if (m.type === "fridge") {
          var fh = Math.min(hi.zTopUsable, Number(m.height) || 2000);
          var fSides = m.fridgeSides || "none";
          var hasFL = (fSides === "left" || fSides === "both");
          var hasFR = (fSides === "right" || fSides === "both");
          var xIn = x + (hasFL ? sideT : 0);
          var wIn = Math.max(100, it.w - (hasFL ? sideT : 0) - (hasFR ? sideT : 0));
          var tVis0 = it.t + (bRight ? (hasFR ? sideT : 0) : (hasFL ? sideT : 0));
          var tVis1 = tVis0 + wIn;
          if (hasFL) pushBox(x, 0, 0, sideT, D_LOW, hi.effH, "A", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
          if (hasFR) pushBox(x + it.w - sideT, 0, 0, sideT, D_LOW, hi.effH, "A", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
          var pkFrA = m.id ? { wall: "A", tier: "low", kind: "mod", id: m.id } : null;
          pushBox(xIn, 0, 0, wIn, D_LOW, fh, "A", "fridge", pAppliance3, "ХЛ", tVis0, tVis1, tVis0, tVis1);
          boxes[boxes.length - 1].pick = pkFrA;
          var hasFUpA = isFridgeHasUpper(m, kObj);
          var cabH = hasFUpA ? (hi.zTopUsable - fh - FRIDGE_GAP) : 0;
          if (hasFUpA && cabH >= 150) {
            pushBox(xIn, 0, fh + FRIDGE_GAP, wIn, D_FRIDGE_UP, cabH, "A", "fridge_up", pFridgeUp3, String(cabH), tVis0, tVis1, tVis0, tVis1);
            boxes[boxes.length - 1].pick = pkFrA;
          }
          if (hi.hasFalsh && hasFUpA) {
            falshSegs3.A.push({ t0: tVis0, t1: tVis1, depth: D_FRIDGE_UP, pal: pFalshFridge3 });
          }
        } else if (meta.isPenal) {
          var pH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
          var isSG3A = (m.type === "penalGlassSide");
          var sgOr3A = isSG3A ? getSideGlassOrient(m, kObj) : "side";
          var pDepthA = (isSG3A && sgOr3A === "front") ? getSideGlassDepth(m, kObj) : D_LOW;
          var isPGGl3A = (m.type === "penalG" && isPenalStorageGlass(m, kObj));
          var hidePenalLbl = (m.type === "penal" || m.type === "xl" || isSG3A || isPGGl3A);
          pushBox(x, 0, H_PLINTH, it.w, pDepthA, Math.max(100, pH - H_PLINTH), "A", m.type, pPen3, hidePenalLbl ? "" : meta.short, it.t, it.t + it.w, it.t, it.t + it.w);
          var bxPA = boxes[boxes.length - 1];
          bxPA.isPenalOven = (m.type === "penal");
          bxPA.penalLower = m.penalLower || "1drawer";
          bxPA.penalHasMw = isPenalOvenHasMw(m, kObj);
          bxPA.topGlass = isPenalOvenTopGlass(m, kObj);
          bxPA.topDoors = resolveKitchenDoors(m.topDoors, it.w);
          bxPA.doors = resolveKitchenDoors(m.doors, (isSG3A && sgOr3A === "side") ? D_LOW : it.w);
          bxPA.topGlassLed = (m.topGlassLed && m.topGlassLed !== "auto") ? m.topGlassLed : ((kObj && kObj.glassPenalOvenLed) || "none");
          bxPA.isGlassPenalFront = isPGGl3A || (isSG3A && sgOr3A === "front");
          bxPA.isGlassPenalSide = (isSG3A && sgOr3A === "side");
          bxPA.glassLed = isSG3A ? getSideGlassLed(m, kObj) : (m.glassLed || (kObj && kObj.appliances && kObj.appliances.penalStorageLed) || "none");
          bxPA.glassShelves = isSG3A ? getSideGlassShelves(m, kObj) : (Number(m.shelves) || 5);
          bxPA.isXl = (m.type === "xl");
          bxPA.xlOpening = m.xlOpening || "handles";
          bxPA.xlInnerOnLeft = (x + it.w / 2) > (wA / 2);
          bxPA.sideExposed = isExposedA;
          var pkPenA = m.id ? { wall: "A", tier: "low", kind: "mod", id: m.id } : null;
          bxPA.pick = pkPenA;
          plinthSegs.A.push({ t0: it.t, t1: it.t + it.w, depth: pDepthA, pal: pPlinthPenal3 });
          if (hi.hasAnt && hi.effH > 2700 && !isSG3A) {
            pushBox(x, 0, pH, it.w, pDepthA, hi.antH, "A", "ant", pAnt3, "Г9", it.t, it.t + it.w, it.t, it.t + it.w);
            boxes[boxes.length - 1].isGlass = !!(kObj && kObj.glassAntAll);
            boxes[boxes.length - 1].doors = resolveKitchenDoors(m.antDoors, it.w);
            boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
            boxes[boxes.length - 1].glassShelves = 1;
            boxes[boxes.length - 1].pick = pkPenA;
          }
          if (hi.hasFalsh) {
            falshSegs3.A.push({ t0: it.t, t1: it.t + it.w, depth: pDepthA, pal: pFalshPenal3 });
          }
        } else {
          var dcA = canHaveDrawers(m.type) ? Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0))) : 0;
          var bBandsA = m.type === "bottle"
            ? buildBottleBands(lay.wallA.lowItems, lowIdx, H_PLINTH, hLowBody3, hi.useGola)
            : (m.type === "oven" ? buildOvenBaseBands(H_PLINTH, hLowBody3, m.ovenDrawer || "bottom", hi.useGola) : null);
          var lLbl = (dcA > 0 || m.type === "oven") ? "" : (meta.hood ? meta.short : (m.type === "dw" ? "ПММ" : (m.type === "washer" ? "СМ" : (m.type === "bottle" ? "Бут" : (m.note === "мойка" ? "мойка" : (m.type === "dobor" ? "доб." : ""))))));
          var isOpenWmA = (m.type === "washer" && !!m.noFacade);
          if (isOpenWmA) {
            pushBox(x, 0, 0, it.w, D_LOW - 15, hLowBody3, "A", "washer", pAppliance3, "", it.t, it.t + it.w, it.t, it.t + it.w);
            boxes[boxes.length - 1].isOpenWasher = true;
            boxes[boxes.length - 1].pick = m.id ? { wall: "A", tier: "low", kind: "mod", id: m.id } : null;
          } else {
            var lowPalA = (m.type === "dobor") ? pFalshLow3 : pLow3;
            pushBox(x, 0, H_PLINTH, it.w, D_LOW, hLowBody3 - H_PLINTH, "A", m.type, lowPalA, lLbl, it.t, it.t + it.w, it.t, it.t + it.w);
            boxes[boxes.length - 1].isLowBase = true;
            boxes[boxes.length - 1].drawers = dcA;
            boxes[boxes.length - 1].doors = m.type === "washer" ? resolveKitchenDoors(Number(m.doors) > 0 ? m.doors : 2, it.w) : ((canHaveDrawers(m.type) && dcA === 0) ? resolveKitchenDoors(m.doors, it.w) : 1);
            boxes[boxes.length - 1].customBands = bBandsA;
            boxes[boxes.length - 1].sideExposed = isExposedA;
            boxes[boxes.length - 1].pick = m.id ? { wall: "A", tier: "low", kind: "mod", id: m.id } : null;
            plinthSegs.A.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
          }
          ctSegs.A.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
          if (m.type === "cooktop" || m.type === "oven") wallHobs3.A.push({ t0: it.t, t1: it.t + it.w });
          if (m.note === "мойка") {
            var spMA = getSinkSpan(it);
            if (spMA) wallSinks3.A.push(spMA);
          }
        }
      }
    });

    // Стена А — верх (гл. 340) + антресоль
    lay.wallA.upItems.forEach(function(it) {
      var x = mapAX(it.t, it.w);
      var isC = it.kind === "upper_corner";
      var vis0 = (isC && !it.atEnd) ? (it.t + D_UP) : it.t;
      var vis1 = (isC && it.atEnd) ? (it.t + it.w - D_UP) : (it.t + it.w);
      var lbl = isC ? "В.Угл" : (it.upper.note === "вытяжка" ? "выт." : (it.upper.note === "сушка" ? "сушка" : ""));
      pushBox(x, 0, hi.zUpBot, it.w, D_UP, hi.upH, "A", isC ? "upper_corner" : "upper", pUp3, lbl, vis0, vis1, it.t, it.t + it.w);
      boxes[boxes.length - 1].atEnd = !!it.atEnd;
      var uFront3A = isC ? Math.max(0, it.w - D_UP) : it.w;
      boxes[boxes.length - 1].isGlass = isUpperGlass(it.upper, kObj);
      boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.doors, uFront3A);
      boxes[boxes.length - 1].glassLed = getUpperGlassLed(it.upper, kObj);
      boxes[boxes.length - 1].glassShelves = hi.upH >= 850 ? 3 : 2;
      var pkUpA = (it.upper && it.upper.id) ? { wall: "A", tier: "up", kind: isC ? "upper_corner" : "upper", cornerNum: isC ? (it.atEnd ? 2 : 1) : 0, id: it.upper.id } : null;
      boxes[boxes.length - 1].pick = pkUpA;
      boxes[boxes.length - 1].hasUpperMw = !!(it.upper && it.upper.mw && !isC);
      boxes[boxes.length - 1].upperMwH = getUpperMwHeightMm(hi.upH);
      if (hi.hasAnt) {
        var antStartA = (antD3 === 600 && lay.bothUp && !lay.wallA.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
        var antEndA = (antD3 === 600 && lay.bothUpAC && !lay.wallA.isUpperOwnerC && (it.t + it.w) > (wA - D_LOW)) ? (wA - D_LOW) : (it.t + it.w);
        if (antEndA > antStartA + 10) {
          var antWA = antEndA - antStartA;
          pushBox(mapAX(antStartA, antWA), 0, hi.zUpBot + hi.upH, antWA, antD3, hi.antH, "A", "ant", pAnt3, "", vis0, vis1, antStartA, antEndA);
          boxes[boxes.length - 1].pick = pkUpA;
          boxes[boxes.length - 1].atEnd = !!it.atEnd;
          boxes[boxes.length - 1].isUpperCornerAnt = isC;
          boxes[boxes.length - 1].isGlass = isAntGlass(it.upper, kObj);
          boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.antDoors, uFront3A);
          boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
          boxes[boxes.length - 1].glassShelves = 1;
        }
      }
      if (hi.hasFalsh) {
        var fStartA = (antD3 === 600 && lay.bothUp && !lay.wallA.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
        var fEndA = (antD3 === 600 && lay.bothUpAC && !lay.wallA.isUpperOwnerC && (it.t + it.w) > (wA - D_LOW)) ? (wA - D_LOW) : (it.t + it.w);
        if (fEndA > fStartA + 10) {
          falshSegs3.A.push({ t0: fStartA, t1: fEndA, depth: antD3, pal: pFalshTop3 });
        }
      }
    });

    // Стена Б
    if (lay.isL) {
      lay.wallB.lowItems.forEach(function(it, lowIdx) {
        if (it.kind === "corner" && !it.isOwner) return;
        var x = mapBX(D_LOW);
        var isExposedB = (it.t + it.w >= lay.wallB.len - 2) || (lowIdx === lay.wallB.lowItems.length - 1);
        if (it.kind === "corner") {
          pushBox(x, it.t, H_PLINTH, D_LOW, it.w, hLowBody3 - H_PLINTH, "B", "corner", pLow3, "Угл " + it.w + (it.sinkHere ? " · мойка" : ""), D_LOW, it.w, it.t, it.t + it.w);
          boxes[boxes.length - 1].isLowBase = true;
          boxes[boxes.length - 1].pick = { wall: "B", tier: "low", kind: "corner", cornerNum: 1, id: "corner_1" };
          plinthSegs.B.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
          ctSegs.B.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
          if (it.sinkHere) {
            var spCB = getSinkSpan(it);
            if (spCB) wallSinks3.B.push(spCB);
          }
        } else {
          var m = it.mod;
          var meta = MODULE_TYPES[m.type] || MODULE_TYPES.base;
          if (m.type === "fridge") {
            var fh = Math.min(hi.zTopUsable, Number(m.height) || 2000);
            var fSidesB = m.fridgeSides || "none";
            var hasNearCorner = (bRight && (fSidesB === "left" || fSidesB === "both")) || (!bRight && (fSidesB === "right" || fSidesB === "both"));
            var hasOuterEdge = (bRight && (fSidesB === "right" || fSidesB === "both")) || (!bRight && (fSidesB === "left" || fSidesB === "both"));
            var yIn = it.t + (hasNearCorner ? sideT : 0);
            var hIn = Math.max(100, it.w - (hasNearCorner ? sideT : 0) - (hasOuterEdge ? sideT : 0));
            if (hasNearCorner) pushBox(x, it.t, 0, D_LOW, sideT, hi.effH, "B", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
            if (hasOuterEdge) pushBox(x, it.t + it.w - sideT, 0, D_LOW, sideT, hi.effH, "B", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
            var pkFrB = m.id ? { wall: "B", tier: "low", kind: "mod", id: m.id } : null;
            pushBox(x, yIn, 0, D_LOW, hIn, fh, "B", "fridge", pAppliance3, "ХЛ", yIn, yIn + hIn, yIn, yIn + hIn);
            boxes[boxes.length - 1].pick = pkFrB;
            var hasFUpB = isFridgeHasUpper(m, kObj);
            var cabH = hasFUpB ? (hi.zTopUsable - fh - FRIDGE_GAP) : 0;
            if (hasFUpB && cabH >= 150) {
              pushBox(mapBX(D_FRIDGE_UP), yIn, fh + FRIDGE_GAP, D_FRIDGE_UP, hIn, cabH, "B", "fridge_up", pFridgeUp3, String(cabH), yIn, yIn + hIn, yIn, yIn + hIn);
              boxes[boxes.length - 1].pick = pkFrB;
            }
            if (hi.hasFalsh && hasFUpB) {
              falshSegs3.B.push({ t0: yIn, t1: yIn + hIn, depth: D_FRIDGE_UP, pal: pFalshFridge3 });
            }
          } else if (meta.isPenal) {
            var pH = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
            var isSG3B = (m.type === "penalGlassSide");
            var sgOr3B = isSG3B ? getSideGlassOrient(m, kObj) : "side";
            var pDepthB = (isSG3B && sgOr3B === "front") ? getSideGlassDepth(m, kObj) : D_LOW;
            var pxB = mapBX(pDepthB);
            var isPGGl3B = (m.type === "penalG" && isPenalStorageGlass(m, kObj));
            var hidePenalLblB = (m.type === "penal" || m.type === "xl" || isSG3B || isPGGl3B);
            pushBox(pxB, it.t, H_PLINTH, pDepthB, it.w, Math.max(100, pH - H_PLINTH), "B", m.type, pPen3, hidePenalLblB ? "" : meta.short, it.t, it.t + it.w, it.t, it.t + it.w);
            var bxPB = boxes[boxes.length - 1];
            bxPB.isPenalOven = (m.type === "penal");
            bxPB.penalLower = m.penalLower || "1drawer";
            bxPB.penalHasMw = isPenalOvenHasMw(m, kObj);
            bxPB.topGlass = isPenalOvenTopGlass(m, kObj);
            bxPB.topDoors = resolveKitchenDoors(m.topDoors, it.w);
            bxPB.doors = resolveKitchenDoors(m.doors, (isSG3B && sgOr3B === "side") ? D_LOW : it.w);
            bxPB.topGlassLed = (m.topGlassLed && m.topGlassLed !== "auto") ? m.topGlassLed : ((kObj && kObj.glassPenalOvenLed) || "none");
            bxPB.isGlassPenalFront = isPGGl3B || (isSG3B && sgOr3B === "front");
            bxPB.isGlassPenalSide = (isSG3B && sgOr3B === "side");
            bxPB.glassLed = isSG3B ? getSideGlassLed(m, kObj) : (m.glassLed || (kObj && kObj.appliances && kObj.appliances.penalStorageLed) || "none");
            bxPB.glassShelves = isSG3B ? getSideGlassShelves(m, kObj) : (Number(m.shelves) || 5);
            bxPB.isXl = (m.type === "xl");
            bxPB.xlOpening = m.xlOpening || "handles";
            bxPB.xlInnerOnLeft = true;
            bxPB.sideExposed = isExposedB;
            var pkPenB = m.id ? { wall: "B", tier: "low", kind: "mod", id: m.id } : null;
            bxPB.pick = pkPenB;
            plinthSegs.B.push({ t0: it.t, t1: it.t + it.w, depth: pDepthB, pal: pPlinthPenal3 });
            if (hi.hasAnt && hi.effH > 2700 && !isSG3B) {
              pushBox(pxB, it.t, pH, pDepthB, it.w, hi.antH, "B", "ant", pAnt3, "Г9", it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isGlass = !!(kObj && kObj.glassAntAll);
              boxes[boxes.length - 1].doors = resolveKitchenDoors(m.antDoors, it.w);
              boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
              boxes[boxes.length - 1].glassShelves = 1;
              boxes[boxes.length - 1].pick = pkPenB;
            }
            if (hi.hasFalsh) {
              falshSegs3.B.push({ t0: it.t, t1: it.t + it.w, depth: pDepthB, pal: pFalshPenal3 });
            }
          } else {
            var dcB = canHaveDrawers(m.type) ? Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0))) : 0;
            var bBandsB = m.type === "bottle"
              ? buildBottleBands(lay.wallB.lowItems, lowIdx, H_PLINTH, hLowBody3, hi.useGola)
              : (m.type === "oven" ? buildOvenBaseBands(H_PLINTH, hLowBody3, m.ovenDrawer || "bottom", hi.useGola) : null);
            var lLblB = (dcB > 0 || m.type === "oven") ? "" : (meta.hood ? meta.short : (m.type === "dw" ? "ПММ" : (m.type === "washer" ? "СМ" : (m.type === "bottle" ? "Бут" : (m.note === "мойка" ? "мойка" : (m.type === "dobor" ? "доб." : ""))))));
            var isOpenWmB = (m.type === "washer" && !!m.noFacade);
            if (isOpenWmB) {
              pushBox(mapBX(D_LOW - 15), it.t, 0, D_LOW - 15, it.w, hLowBody3, "B", "washer", pAppliance3, "", it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isOpenWasher = true;
              boxes[boxes.length - 1].pick = m.id ? { wall: "B", tier: "low", kind: "mod", id: m.id } : null;
            } else {
              var lowPalB = (m.type === "dobor") ? pFalshLow3 : pLow3;
              pushBox(x, it.t, H_PLINTH, D_LOW, it.w, hLowBody3 - H_PLINTH, "B", m.type, lowPalB, lLblB, it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isLowBase = true;
              boxes[boxes.length - 1].drawers = dcB;
              boxes[boxes.length - 1].doors = m.type === "washer" ? resolveKitchenDoors(Number(m.doors) > 0 ? m.doors : 2, it.w) : ((canHaveDrawers(m.type) && dcB === 0) ? resolveKitchenDoors(m.doors, it.w) : 1);
              boxes[boxes.length - 1].customBands = bBandsB;
              boxes[boxes.length - 1].sideExposed = isExposedB;
              boxes[boxes.length - 1].pick = m.id ? { wall: "B", tier: "low", kind: "mod", id: m.id } : null;
              plinthSegs.B.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
            }
            ctSegs.B.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
            if (m.type === "cooktop" || m.type === "oven") wallHobs3.B.push({ t0: it.t, t1: it.t + it.w });
            if (m.note === "мойка") {
              var spMB = getSinkSpan(it);
              if (spMB) wallSinks3.B.push(spMB);
            }
          }
        }
      });

      lay.wallB.upItems.forEach(function(it) {
        var x = mapBX(D_UP);
        var isC = it.kind === "upper_corner";
        var vis0 = isC ? it.t + D_UP : it.t;
        var lbl = isC ? "В.Угл" : (it.upper.note === "вытяжка" ? "выт." : (it.upper.note === "сушка" ? "сушка" : ""));
        pushBox(x, it.t, hi.zUpBot, D_UP, it.w, hi.upH, "B", isC ? "upper_corner" : "upper", pUp3, lbl, vis0, it.t + it.w, it.t, it.t + it.w);
        var uFront3B = isC ? Math.max(0, it.w - D_UP) : it.w;
        boxes[boxes.length - 1].isGlass = isUpperGlass(it.upper, kObj);
        boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.doors, uFront3B);
        boxes[boxes.length - 1].glassLed = getUpperGlassLed(it.upper, kObj);
        boxes[boxes.length - 1].glassShelves = hi.upH >= 850 ? 3 : 2;
        var pkUpB = (it.upper && it.upper.id) ? { wall: "B", tier: "up", kind: isC ? "upper_corner" : "upper", cornerNum: isC ? 1 : 0, id: it.upper.id } : null;
        boxes[boxes.length - 1].pick = pkUpB;
        boxes[boxes.length - 1].hasUpperMw = !!(it.upper && it.upper.mw && !isC);
        boxes[boxes.length - 1].upperMwH = getUpperMwHeightMm(hi.upH);
        if (hi.hasAnt) {
          var antStartB = (antD3 === 600 && lay.bothUp && !lay.wallB.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
          var antEndB = it.t + it.w;
          if (antEndB > antStartB + 10) {
            pushBox(mapBX(antD3), antStartB, hi.zUpBot + hi.upH, antD3, antEndB - antStartB, hi.antH, "B", "ant", pAnt3, "", vis0, antEndB, antStartB, antEndB);
            boxes[boxes.length - 1].pick = pkUpB;
            boxes[boxes.length - 1].isUpperCornerAnt = isC;
            boxes[boxes.length - 1].isGlass = isAntGlass(it.upper, kObj);
            boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.antDoors, uFront3B);
            boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
            boxes[boxes.length - 1].glassShelves = 1;
          }
        }
        if (hi.hasFalsh) {
          var fStartB = (antD3 === 600 && lay.bothUp && !lay.wallB.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
          if (it.t + it.w > fStartB + 10) {
            falshSegs3.B.push({ t0: fStartB, t1: it.t + it.w, depth: antD3, pal: pFalshTop3 });
          }
        }
      });
    }

    // Стена В (П-образная кухня — полная детализация, видимая при повороте камеры 3D!)
    if (lay.isU && lay.wallC) {
      lay.wallC.lowItems.forEach(function(it, lowIdx) {
        if (it.kind === "corner" && !it.isOwner) return;
        var x = mapCX(D_LOW);
        var isExposedC = (it.t + it.w >= lay.wallC.len - 2) || (lowIdx === lay.wallC.lowItems.length - 1);
        if (it.kind === "corner") {
          pushBox(x, it.t, H_PLINTH, D_LOW, it.w, hLowBody3 - H_PLINTH, "C", "corner", pLow3, "Угл " + it.w + (it.sinkHere ? " · мойка" : ""), D_LOW, it.w, it.t, it.t + it.w);
          boxes[boxes.length - 1].isLowBase = true;
          boxes[boxes.length - 1].pick = { wall: "C", tier: "low", kind: "corner", cornerNum: 2, id: "corner_2" };
          plinthSegs.C.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
          ctSegs.C.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
          if (it.sinkHere) {
            var spCC = getSinkSpan(it);
            if (spCC) wallSinks3.C.push(spCC);
          }
        } else {
          var m = it.mod;
          var meta = MODULE_TYPES[m.type] || MODULE_TYPES.base;
          if (m.type === "fridge") {
            var fh = Math.min(hi.zTopUsable, Number(m.height) || 2000);
            var fSidesC = m.fridgeSides || "none";
            var hasNearC = (!bRight && (fSidesC === "left" || fSidesC === "both")) || (bRight && (fSidesC === "right" || fSidesC === "both"));
            var hasOuterC = (!bRight && (fSidesC === "right" || fSidesC === "both")) || (bRight && (fSidesC === "left" || fSidesC === "both"));
            var yInC = it.t + (hasNearC ? sideT : 0);
            var hInC = Math.max(100, it.w - (hasNearC ? sideT : 0) - (hasOuterC ? sideT : 0));
            if (hasNearC) pushBox(x, it.t, 0, D_LOW, sideT, hi.effH, "C", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
            if (hasOuterC) pushBox(x, it.t + it.w - sideT, 0, D_LOW, sideT, hi.effH, "C", "fridge_side", pFalshSide3, "", 0, 0, it.t, it.t);
            var pkFrC = m.id ? { wall: "C", tier: "low", kind: "mod", id: m.id } : null;
            pushBox(x, yInC, 0, D_LOW, hInC, fh, "C", "fridge", pAppliance3, "ХЛ", yInC, yInC + hInC, yInC, yInC + hInC);
            boxes[boxes.length - 1].pick = pkFrC;
            var hasFUpC = isFridgeHasUpper(m, kObj);
            var cabHC = hasFUpC ? (hi.zTopUsable - fh - FRIDGE_GAP) : 0;
            if (hasFUpC && cabHC >= 150) {
              pushBox(mapCX(D_FRIDGE_UP), yInC, fh + FRIDGE_GAP, D_FRIDGE_UP, hInC, cabHC, "C", "fridge_up", pFridgeUp3, String(cabHC), yInC, yInC + hInC, yInC, yInC + hInC);
              boxes[boxes.length - 1].pick = pkFrC;
            }
            if (hi.hasFalsh && hasFUpC) {
              falshSegs3.C.push({ t0: yInC, t1: yInC + hInC, depth: D_FRIDGE_UP, pal: pFalshFridge3 });
            }
          } else if (meta.isPenal) {
            var pHC = (hi.hasAnt && hi.effH > 2700) ? (hi.zTopUsable - hi.antH) : hi.zTopUsable;
            var isSG3C = (m.type === "penalGlassSide");
            var sgOr3C = isSG3C ? getSideGlassOrient(m, kObj) : "side";
            var pDepthC = (isSG3C && sgOr3C === "front") ? getSideGlassDepth(m, kObj) : D_LOW;
            var pxC = mapCX(pDepthC);
            var isPGGl3C = (m.type === "penalG" && isPenalStorageGlass(m, kObj));
            var hidePenalLblC = (m.type === "penal" || m.type === "xl" || isSG3C || isPGGl3C);
            pushBox(pxC, it.t, H_PLINTH, pDepthC, it.w, Math.max(100, pHC - H_PLINTH), "C", m.type, pPen3, hidePenalLblC ? "" : meta.short, it.t, it.t + it.w, it.t, it.t + it.w);
            var bxPC = boxes[boxes.length - 1];
            bxPC.isPenalOven = (m.type === "penal");
            bxPC.penalLower = m.penalLower || "1drawer";
            bxPC.penalHasMw = isPenalOvenHasMw(m, kObj);
            bxPC.topGlass = isPenalOvenTopGlass(m, kObj);
            bxPC.topDoors = resolveKitchenDoors(m.topDoors, it.w);
            bxPC.doors = resolveKitchenDoors(m.doors, (isSG3C && sgOr3C === "side") ? D_LOW : it.w);
            bxPC.topGlassLed = (m.topGlassLed && m.topGlassLed !== "auto") ? m.topGlassLed : ((kObj && kObj.glassPenalOvenLed) || "none");
            bxPC.isGlassPenalFront = isPGGl3C || (isSG3C && sgOr3C === "front");
            bxPC.isGlassPenalSide = (isSG3C && sgOr3C === "side");
            bxPC.glassLed = isSG3C ? getSideGlassLed(m, kObj) : (m.glassLed || (kObj && kObj.appliances && kObj.appliances.penalStorageLed) || "none");
            bxPC.glassShelves = isSG3C ? getSideGlassShelves(m, kObj) : (Number(m.shelves) || 5);
            bxPC.isXl = (m.type === "xl");
            bxPC.xlOpening = m.xlOpening || "handles";
            bxPC.xlInnerOnLeft = true;
            bxPC.sideExposed = isExposedC;
            var pkPenC = m.id ? { wall: "C", tier: "low", kind: "mod", id: m.id } : null;
            bxPC.pick = pkPenC;
            plinthSegs.C.push({ t0: it.t, t1: it.t + it.w, depth: pDepthC, pal: pPlinthPenal3 });
            if (hi.hasAnt && hi.effH > 2700 && !isSG3C) {
              pushBox(pxC, it.t, pHC, pDepthC, it.w, hi.antH, "C", "ant", pAnt3, "Г9", it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isGlass = !!(kObj && kObj.glassAntAll);
              boxes[boxes.length - 1].doors = resolveKitchenDoors(m.antDoors, it.w);
              boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
              boxes[boxes.length - 1].glassShelves = 1;
              boxes[boxes.length - 1].pick = pkPenC;
            }
            if (hi.hasFalsh) {
              falshSegs3.C.push({ t0: it.t, t1: it.t + it.w, depth: pDepthC, pal: pFalshPenal3 });
            }
          } else {
            var dcC = canHaveDrawers(m.type) ? Math.max(0, Math.min(4, Math.floor(Number(m.drawers) || 0))) : 0;
            var bBandsC = m.type === "bottle"
              ? buildBottleBands(lay.wallC.lowItems, lowIdx, H_PLINTH, hLowBody3, hi.useGola)
              : (m.type === "oven" ? buildOvenBaseBands(H_PLINTH, hLowBody3, m.ovenDrawer || "bottom", hi.useGola) : null);
            var lLblC = (dcC > 0 || m.type === "oven") ? "" : (meta.hood ? meta.short : (m.type === "dw" ? "ПММ" : (m.type === "washer" ? "СМ" : (m.type === "bottle" ? "Бут" : (m.note === "мойка" ? "мойка" : (m.type === "dobor" ? "доб." : ""))))));
            var isOpenWmC = (m.type === "washer" && !!m.noFacade);
            if (isOpenWmC) {
              pushBox(mapCX(D_LOW - 15), it.t, 0, D_LOW - 15, it.w, hLowBody3, "C", "washer", pAppliance3, "", it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isOpenWasher = true;
              boxes[boxes.length - 1].pick = m.id ? { wall: "C", tier: "low", kind: "mod", id: m.id } : null;
            } else {
              var lowPalC = (m.type === "dobor") ? pFalshLow3 : pLow3;
              pushBox(x, it.t, H_PLINTH, D_LOW, it.w, hLowBody3 - H_PLINTH, "C", m.type, lowPalC, lLblC, it.t, it.t + it.w, it.t, it.t + it.w);
              boxes[boxes.length - 1].isLowBase = true;
              boxes[boxes.length - 1].drawers = dcC;
              boxes[boxes.length - 1].doors = m.type === "washer" ? resolveKitchenDoors(Number(m.doors) > 0 ? m.doors : 2, it.w) : ((canHaveDrawers(m.type) && dcC === 0) ? resolveKitchenDoors(m.doors, it.w) : 1);
              boxes[boxes.length - 1].customBands = bBandsC;
              boxes[boxes.length - 1].sideExposed = isExposedC;
              boxes[boxes.length - 1].pick = m.id ? { wall: "C", tier: "low", kind: "mod", id: m.id } : null;
              plinthSegs.C.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW, pal: pPlinth3 });
            }
            ctSegs.C.push({ t0: it.t, t1: it.t + it.w, depth: D_LOW });
            if (m.type === "cooktop" || m.type === "oven") wallHobs3.C.push({ t0: it.t, t1: it.t + it.w });
            if (m.note === "мойка") {
              var spMC = getSinkSpan(it);
              if (spMC) wallSinks3.C.push(spMC);
            }
          }
        }
      });

      lay.wallC.upItems.forEach(function(it) {
        var x = mapCX(D_UP);
        var isC = it.kind === "upper_corner";
        var vis0C = isC ? it.t + D_UP : it.t;
        var lblC = isC ? "В.Угл" : (it.upper.note === "вытяжка" ? "выт." : (it.upper.note === "сушка" ? "сушка" : ""));
        pushBox(x, it.t, hi.zUpBot, D_UP, it.w, hi.upH, "C", isC ? "upper_corner" : "upper", pUp3, lblC, vis0C, it.t + it.w, it.t, it.t + it.w);
        var uFront3C = isC ? Math.max(0, it.w - D_UP) : it.w;
        boxes[boxes.length - 1].isGlass = isUpperGlass(it.upper, kObj);
        boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.doors, uFront3C);
        boxes[boxes.length - 1].glassLed = getUpperGlassLed(it.upper, kObj);
        boxes[boxes.length - 1].glassShelves = hi.upH >= 850 ? 3 : 2;
        var pkUpC = (it.upper && it.upper.id) ? { wall: "C", tier: "up", kind: isC ? "upper_corner" : "upper", cornerNum: isC ? 2 : 0, id: it.upper.id } : null;
        boxes[boxes.length - 1].pick = pkUpC;
        boxes[boxes.length - 1].hasUpperMw = !!(it.upper && it.upper.mw && !isC);
        boxes[boxes.length - 1].upperMwH = getUpperMwHeightMm(hi.upH);
        if (hi.hasAnt) {
          var antStartC = (antD3 === 600 && lay.bothUpAC && !lay.wallC.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
          var antEndC = it.t + it.w;
          if (antEndC > antStartC + 10) {
            pushBox(mapCX(antD3), antStartC, hi.zUpBot + hi.upH, antD3, antEndC - antStartC, hi.antH, "C", "ant", pAnt3, "", vis0C, antEndC, antStartC, antEndC);
            boxes[boxes.length - 1].pick = pkUpC;
            boxes[boxes.length - 1].isUpperCornerAnt = isC;
            boxes[boxes.length - 1].isGlass = isAntGlass(it.upper, kObj);
            boxes[boxes.length - 1].doors = resolveKitchenDoors(it.upper.antDoors, uFront3C);
            boxes[boxes.length - 1].glassLed = (kObj && kObj.glassAntLed) || "none";
            boxes[boxes.length - 1].glassShelves = 1;
          }
        }
        if (hi.hasFalsh) {
          var fStartC = (antD3 === 600 && lay.bothUpAC && !lay.wallC.isUpperOwner && it.t < D_LOW) ? D_LOW : it.t;
          if (it.t + it.w > fStartC + 10) {
            falshSegs3.C.push({ t0: fStartC, t1: it.t + it.w, depth: antD3, pal: pFalshTop3 });
          }
        }
      });
    }

    // Добавляем единый цоколь, единую столешницу и единую фальш-планку по каждой стене!
    function pushWallSheetBoxes(wKey, segList, z0, dz, kindName, pal, attachDecor) {
      var runs = mergeWallRuns(segList);
      runs.forEach(function(r) {
        var lenR = r.t1 - r.t0;
        var usePal = r.pal || pal;
        var bxObj;
        if (wKey === "A") {
          pushBox(mapAX(r.t0, lenR), 0, z0, lenR, r.depth, dz, "A", kindName, usePal, "", 0, 0, r.t0, r.t1);
        } else if (wKey === "B") {
          pushBox(mapBX(r.depth), r.t0, z0, r.depth, lenR, dz, "B", kindName, usePal, "", 0, 0, r.t0, r.t1);
        } else {
          pushBox(mapCX(r.depth), r.t0, z0, r.depth, lenR, dz, "C", kindName, usePal, "", 0, 0, r.t0, r.t1);
        }
        bxObj = boxes[boxes.length - 1];
        bxObj.isUnifiedSheet = true;
        bxObj.sheetKind = kindName;
        bxObj.sheetDepth = r.depth;
        if (kindName === "plinth_sheet" && r.pal === pPlinthPenal3 && pPlinthPenal3 !== pPlinth3) bxObj.penalPlinthPal = pPlinthPenal3;
        if (kindName === "falsh_sheet") {
          if (r.pal === pFalshFridge3 && pFalshFridge3 !== pFalshTop3) bxObj.falshZone = "falshFridge";
          else if (r.pal === pFalshPenal3 && pFalshPenal3 !== pFalshTop3) bxObj.falshZone = "falshPenal";
          else bxObj.falshZone = "falsh";
        }
        if (attachDecor) {
          bxObj.hobs = (wallHobs3[wKey] || []).filter(function(h) { return h.t0 >= r.t0 - 2 && h.t1 <= r.t1 + 2; });
          bxObj.sinks = (wallSinks3[wKey] || []).filter(function(sp) { return sp[0] >= r.t0 - 20 && sp[1] <= r.t1 + 20; });
        }
      });
    }

    ["A", "B", "C"].forEach(function(wk) {
      if (wk === "B" && !lay.isL) return;
      if (wk === "C" && !lay.isU) return;
      pushWallSheetBoxes(wk, plinthSegs[wk], 0, H_PLINTH, "plinth_sheet", pPlinth3, false);
      if (hCounter3 > 0) {
        pushWallSheetBoxes(wk, ctSegs[wk], hLowBody3, hCounter3, "counter_sheet", pCounter3, true);
      }
      if (hi.hasFalsh) {
        pushWallSheetBoxes(wk, falshSegs3[wk], hi.zTopUsable, hi.falshH, "falsh_sheet", pFalshTop3, false);
      }
    });

    // Отмечаем бесшовные стыки единых листов в углах Г/П-образной кухни (с обеих сторон стыка!)
    boxes.forEach(function(b1) {
      if (!b1.isUnifiedSheet) return;
      boxes.forEach(function(b2) {
        if (b1 === b2 || !b2.isUnifiedSheet || b1.sheetKind !== b2.sheetKind) return;
        if (Math.abs(b1.z - b2.z) > 1 || Math.abs(b1.dz - b2.dz) > 1) return;
        if (b1.cPal && b2.cPal && b1.cPal.key !== b2.cPal.key) return;
        if (b1.wall === "A" && (b2.wall === "B" || b2.wall === "C")) {
          if (Math.abs(b1.x - (b2.x + b2.dx)) <= 2 && b2.y <= b1.y + b1.dy + 2 && b2.y + b2.dy >= b1.y - 2) b1.joinMinX = true;
          if (Math.abs((b1.x + b1.dx) - b2.x) <= 2 && b2.y <= b1.y + b1.dy + 2 && b2.y + b2.dy >= b1.y - 2) b1.joinMaxX = true;
          if (Math.abs((b1.y + b1.dy) - b2.y) <= 2) {
            if (!b1.joinMaxYSpans) b1.joinMaxYSpans = [];
            b1.joinMaxYSpans.push([Math.max(b1.x, b2.x), Math.min(b1.x + b1.dx, b2.x + b2.dx)]);
          }
        }
        if ((b1.wall === "B" || b1.wall === "C") && b2.wall === "A") {
          if (Math.abs(b1.y - (b2.y + b2.dy)) <= 2 && b2.x <= b1.x + b1.dx + 2 && b2.x + b2.dx >= b1.x - 2) b1.joinMinY = true;
          if (Math.abs(b1.x - (b2.x + b2.dx)) <= 2 && b1.y <= b2.y + b2.dy) {
            b1.joinMinXStartY = Math.max(b1.joinMinXStartY || b1.y, Math.min(b1.y + b1.dy, b2.y + b2.dy));
          }
          if (Math.abs((b1.x + b1.dx) - b2.x) <= 2 && b1.y <= b2.y + b2.dy) {
            b1.joinMaxXStartY = Math.max(b1.joinMaxXStartY || b1.y, Math.min(b1.y + b1.dy, b2.y + b2.dy));
          }
        }
      });
    });

    // Кухонный остров (3D: единый цоколь + боковины в глубину столешницы + корпуса + единая столешница)
    var isl3X0 = 0, isl3Y0 = 0;
    if (isl && isl.enabled) {
      isl3X0 = Math.round((wA - isl.length) / 2);
      isl3Y0 = D_LOW + 1050;
      var iCtH = (hi.hCounter > 0) ? hi.hCounter : 38;
      var iBodyH = Math.max(200, hi.hLow - iCtH);
      var iSideT = isl.sidePanels ? (sideT || 16) : 0;
      var iInnerX0 = isl3X0 + iSideT;
      var iInnerLen = Math.max(200, isl.length - 2 * iSideT);

      // Единый цоколь острова
      pushBox(iInnerX0, isl3Y0, 0, iInnerLen, isl.cabDepth, H_PLINTH, "I", "plinth_sheet", pPlinth3, "", 0, 0, 0, iInnerLen);
      boxes[boxes.length - 1].isUnifiedSheet = true;
      boxes[boxes.length - 1].sheetKind = "plinth_sheet";

      // Корпуса острова (от цоколя до столешницы)
      if (isl.mods.length > 0) {
        var modScaleI = iInnerLen / Math.max(1, isl.length);
        var curIx = iInnerX0;
        isl.mods.forEach(function(im, idxI) {
          var mwI = (idxI === isl.mods.length - 1) ? (iInnerX0 + iInnerLen - curIx) : Math.round(im.width * modScaleI);
          pushBox(curIx, isl3Y0, H_PLINTH, mwI, isl.cabDepth, iBodyH - H_PLINTH, "I", "island_mod", pLow3, "", 0, 0, im.t, im.t + im.width);
          boxes[boxes.length - 1].isIslandBody = true;
          boxes[boxes.length - 1].islandKind = im.kind;
          boxes[boxes.length - 1].islandDrawers = im.drawers;
          boxes[boxes.length - 1].islandDoors = im.doors || 1;
          curIx += mwI;
        });
      } else {
        pushBox(iInnerX0, isl3Y0, H_PLINTH, iInnerLen, isl.cabDepth, iBodyH - H_PLINTH, "I", "island_mod", pLow3, "", 0, 0, 0, iInnerLen);
        boxes[boxes.length - 1].isIslandBody = true;
      }

      // Боковины острова глубиной как столешница (до пола, закрывают свес для ног с торцов!)
      if (isl.sidePanels) {
        pushBox(isl3X0, isl3Y0, 0, iSideT, isl.topDepth, iBodyH, "I", "island_side", pFalshLow3, "", 0, 0, 0, iSideT);
        pushBox(isl3X0 + isl.length - iSideT, isl3Y0, 0, iSideT, isl.topDepth, iBodyH, "I", "island_side", pFalshLow3, "", 0, 0, 0, iSideT);
      }

      // Единая столешница острова (свисает на legroom в сторону +Y!)
      var pIslTop3 = (c3dRaw.counter && c3dRaw.counter !== "auto") ? pCounter3 : { key: "isl_top", top: "#ecfdf5", front: "#a7f3d0", side: "#6ee7b7", topFlat: "#ecfdf5", stroke: "#0f172a", seam: "#065f46", isDark: false };
      pushBox(isl3X0, isl3Y0, iBodyH, isl.length, isl.topDepth, iCtH, "I", "island_top", pIslTop3, "", 0, 0, 0, isl.length);
      boxes[boxes.length - 1].isIslandTop = true;
    }

    // Точная топологическая сортировка перекрытий (алгоритм Кана + фоллбек)
    var nB = boxes.length;
    var pBoxes = boxes.map(function(bx) {
      var x0 = bx.x, y0 = bx.y, z0 = bx.z, x1 = x0 + bx.dx, y1 = y0 + bx.dy, z1 = z0 + bx.dz;
      var corners = [
        proj(x0, y0, z0), proj(x1, y0, z0), proj(x1, y1, z0), proj(x0, y1, z0),
        proj(x0, y0, z1), proj(x1, y0, z1), proj(x1, y1, z1), proj(x0, y1, z1)
      ];
      var mnx = Infinity, mxx = -Infinity, mny = Infinity, mxy = -Infinity;
      corners.forEach(function(q) {
        if (q[0] < mnx) mnx = q[0]; if (q[0] > mxx) mxx = q[0];
        if (q[1] < mny) mny = q[1]; if (q[1] > mxy) mxy = q[1];
      });
      return { bx: bx, p: corners, mnx: mnx, mxx: mxx, mny: mny, mxy: mxy, d: viewDot(x0 + bx.dx / 2, y0 + bx.dy / 2, z0 + bx.dz / 2) };
    });

    var adj = [], indeg = [];
    for (var i = 0; i < nB; i++) { adj.push([]); indeg.push(0); }
    for (var a = 0; a < nB; a++) {
      for (var b = a + 1; b < nB; b++) {
        var A = pBoxes[a], B = pBoxes[b];
        if (A.mxx <= B.mnx + 0.05 || B.mxx <= A.mnx + 0.05 || A.mxy <= B.mny + 0.05 || B.mxy <= A.mny + 0.05) continue;
        var ba = A.bx, bb = B.bx, eps = 0.5;
        var before = 0; // -1: a before b, +1: b before a
        if (ba.x + ba.dx <= bb.x + eps) before = camLeft ? 1 : -1;
        else if (bb.x + bb.dx <= ba.x + eps) before = camLeft ? -1 : 1;
        else if (ba.y + ba.dy <= bb.y + eps) before = -1;
        else if (bb.y + bb.dy <= ba.y + eps) before = 1;
        else if (ba.z + ba.dz <= bb.z + eps) before = -1;
        else if (bb.z + bb.dz <= ba.z + eps) before = 1;
        if (before === -1) { adj[a].push(b); indeg[b]++; }
        else if (before === 1) { adj[b].push(a); indeg[a]++; }
      }
    }
    var sortedIdx = [];
    var used = [];
    for (var u = 0; u < nB; u++) used.push(false);
    while (sortedIdx.length < nB) {
      var pick = -1, bestD = Infinity;
      for (var c = 0; c < nB; c++) {
        if (!used[c] && indeg[c] === 0 && pBoxes[c].d < bestD) { bestD = pBoxes[c].d; pick = c; }
      }
      if (pick === -1) {
        for (var c2 = 0; c2 < nB; c2++) {
          if (!used[c2] && pBoxes[c2].d < bestD) { bestD = pBoxes[c2].d; pick = c2; }
        }
      }
      used[pick] = true;
      sortedIdx.push(pick);
      adj[pick].forEach(function(nxt) { indeg[nxt]--; });
    }

    var pts = [];
    var out = [];
    var outSel = [];
    var selAnchor = null;
    var resizeAnchor = null;
    var textBounds = [];
    function regPt(q) { pts.push(q); return q; }
    function regTextBounds(x, y, txt, fs, anchor) {
      var w = String(txt).length * fs * 0.56;
      var x0 = anchor === "start" ? x : (anchor === "end" ? x - w : x - w / 2);
      pts.push([x0, y - fs], [x0 + w, y + 2]);
      textBounds.push([x0, y - fs, x0 + w, y + 2, String(txt)]);
    }

    function polyStr(arr) { return arr.map(function(q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
    function haloText(x, y, txt, fs, fill, weight, anchor, transform, haloCol) {
      var anc = anchor || "middle";
      var fw = weight || "700";
      var hc = haloCol || "#ffffff";
      var tr = transform ? ' transform="' + transform + '"' : '';
      out.push('<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + fs + '" font-weight="' + fw + '" text-anchor="' + anc + '" fill="' + (fill || "#0f172a") + '" stroke="' + hc + '" stroke-width="2.3" stroke-linejoin="round" style="paint-order:stroke;"' + tr + '>' + esc(txt) + '</text>');
      if (!transform) regTextBounds(x, y, txt, fs, anc);
    }

    // 1. Фон помещения и зона фартука 600 мм (на видимых задних стенах)
    var cX = bRight ? wA : 0;
    var eX = bRight ? 0 : wA;
    var apronSt = resolveApron3DStyle(kObj, hasWallPanel);
    var apronDash = (c3dRaw.apron && c3dRaw.apron !== "auto") ? '' : ' stroke-dasharray="3,2"';

    // Задняя стена А: фартук 600 мм (z = hLow..zUpBot)
    var apAttr = brushMode3D ? ' class="k3d-brush-target" data-k3d-zone="apron" pointer-events="all"' : ' pointer-events="none"';
    var aAp = [regPt(proj(0, 0, hi.hLow)), regPt(proj(wA, 0, hi.hLow)), regPt(proj(wA, 0, hi.zUpBot)), regPt(proj(0, 0, hi.zUpBot))];
    out.push('<polygon' + apAttr + ' points="' + polyStr(aAp) + '" fill="' + apronSt.fill + '" stroke="' + apronSt.stroke + '" stroke-width="0.65"' + apronDash + '/>');
    if (lay.isL && !camFlip) {
      var bAp = [regPt(proj(cX, 0, hi.hLow)), regPt(proj(cX, wB, hi.hLow)), regPt(proj(cX, wB, hi.zUpBot)), regPt(proj(cX, 0, hi.zUpBot))];
      out.push('<polygon' + apAttr + ' points="' + polyStr(bAp) + '" fill="' + apronSt.fill + '" stroke="' + apronSt.stroke + '" stroke-width="0.65"' + apronDash + '/>');
    }
    if (lay.isU && camFlip) {
      var cAp = [regPt(proj(eX, 0, hi.hLow)), regPt(proj(eX, wC, hi.hLow)), regPt(proj(eX, wC, hi.zUpBot)), regPt(proj(eX, 0, hi.zUpBot))];
      out.push('<polygon' + apAttr + ' points="' + polyStr(cAp) + '" fill="' + apronSt.fill + '" stroke="' + apronSt.stroke + '" stroke-width="0.65"' + apronDash + '/>');
    }

    function roomLine(p1, p2) {
      var a = regPt(proj(p1[0], p1[1], p1[2])), b = regPt(proj(p2[0], p2[1], p2[2]));
      out.push('<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="#cbd5e1" stroke-width="0.9" stroke-dasharray="4,3"/>');
    }
    var rY = lay.isL ? wB : D_LOW + 200;
    roomLine([cX, 0, 0], [eX, 0, 0]);
    roomLine([cX, 0, hi.effH], [eX, 0, hi.effH]);
    roomLine([cX, 0, 0], [cX, 0, hi.effH]);
    roomLine([eX, 0, 0], [eX, 0, hi.effH]);
    if (lay.isL) {
      roomLine([cX, 0, 0], [cX, rY, 0]);
      roomLine([cX, 0, hi.effH], [cX, rY, hi.effH]);
      roomLine([cX, rY, 0], [cX, rY, hi.effH]);
    }
    if (lay.isU) {
      roomLine([eX, 0, 0], [eX, wC, 0]);
      roomLine([eX, 0, hi.effH], [eX, wC, hi.effH]);
      roomLine([eX, wC, 0], [eX, wC, hi.effH]);
    }

    // 1b. Окна на задних стенах (3D)
    var zWinBot3 = hi.hLow;
    var zWinTop3 = Math.min(hi.effH - 120, Math.max(hi.zUpBot + 280, hi.hLow + 1400));
    if (zWinTop3 < hi.hLow + 350) zWinTop3 = Math.min(hi.effH - 40, hi.hLow + 600);

    function drawWindow3D(wallKey, g) {
      if (g.kind !== "window") return;
      function wPt(tVal, zVal) {
        if (wallKey === "A") return regPt(proj(bRight ? (wA - tVal) : tVal, 0, zVal));
        if (wallKey === "B") return regPt(proj(cX, tVal, zVal));
        return regPt(proj(eX, tVal, zVal));
      }
      var frameP = [wPt(g.t0, zWinBot3), wPt(g.t1, zWinBot3), wPt(g.t1, zWinTop3), wPt(g.t0, zWinTop3)];
      out.push('<polygon points="' + polyStr(frameP) + '" fill="#ffffff" stroke="#0284c7" stroke-width="1.4"/>');
      var padT = Math.min(45, g.width * 0.08);
      var padZ = Math.min(45, (zWinTop3 - zWinBot3) * 0.08);
      var glassP = [wPt(g.t0 + padT, zWinBot3 + padZ), wPt(g.t1 - padT, zWinBot3 + padZ), wPt(g.t1 - padT, zWinTop3 - padZ), wPt(g.t0 + padT, zWinTop3 - padZ)];
      out.push('<polygon points="' + polyStr(glassP) + '" fill="#e0f2fe" stroke="#38bdf8" stroke-width="0.7"/>');
      var wPanes3 = g.width >= 1650 ? 3 : (g.width >= 850 ? 2 : 1);
      for (var pi3 = 1; pi3 < wPanes3; pi3++) {
        var mt = g.t0 + (g.width * pi3) / wPanes3;
        var mBot = wPt(mt, zWinBot3), mTop = wPt(mt, zWinTop3);
        out.push('<line x1="' + mBot[0].toFixed(1) + '" y1="' + mBot[1].toFixed(1) + '" x2="' + mTop[0].toFixed(1) + '" y2="' + mTop[1].toFixed(1) + '" stroke="#0284c7" stroke-width="1.2"/>');
      }
      var midW3 = wPt((g.t0 + g.t1) / 2, (zWinBot3 + zWinTop3) / 2);
      if (g.width * sc >= 28) {
        haloText(midW3[0], midW3[1] + 2, "Окно " + g.width, 7.2, "#0369a1", "700", "middle");
      }
    }
    (lay.wallA.gaps || []).forEach(function(g) { drawWindow3D("A", g); });
    if (lay.isL && lay.wallB && !camFlip) (lay.wallB.gaps || []).forEach(function(g) { drawWindow3D("B", g); });
    if (lay.isU && lay.wallC && camFlip) (lay.wallC.gaps || []).forEach(function(g) { drawWindow3D("C", g); });

    // 2. Отрисовка всех модулей и единых листов в точном порядке глубины
    sortedIdx.forEach(function(bi) {
      var item = pBoxes[bi], bx = item.bx, p = item.p;
      p.forEach(regPt);
      var frontPoly = [p[3], p[2], p[6], p[7]]; // +Y
      var sidePoly = camLeft ? [p[0], p[3], p[7], p[4]] : [p[1], p[2], p[6], p[5]]; // -X (camLeft) / +X (!camLeft)
      var topPoly = [p[4], p[5], p[6], p[7]]; // +Z
      var pal = bx.cPal || pLow3;
      var stCol = pal.stroke || "#0f172a";
      var seamCol = pal.seam || "#475569";
      var isDarkBox = !!pal.isDark;
      var handleCol = (c3dRaw.handleFinish && c3dRaw.handleFinish !== "black") ? hf3D.handle : (isDarkBox ? "#cbd5e1" : hf3D.handle);
      var golaFill = (c3dRaw.handleFinish && c3dRaw.handleFinish !== "black") ? hf3D.golaFill : ((pal.key === "black") ? "#090b0f" : hf3D.golaFill);
      var golaStroke = (c3dRaw.handleFinish && c3dRaw.handleFinish !== "black") ? hf3D.golaStroke : ((pal.key === "black") ? "#475569" : hf3D.golaStroke);
      var lblCol = isDarkBox ? "#f8fafc" : "#0f172a";
      var lblHalo = isDarkBox ? "#0f172a" : "#ffffff";

      var bxZoneKey = resolve3DBoxColorZone(bx);
      if (bx.isUnifiedSheet) {
        // Единый лист (столешница / планка над кухней / цоколь): без швов между модулями и без линии стыка в углу!
        out.push(brushMode3D && bxZoneKey ? ('<g class="k3d-brush-target" data-k3d-zone="' + bxZoneKey + '" pointer-events="all">') : '<g pointer-events="none">');
        var shStroke = bx.sheetKind === "plinth_sheet" ? "0.6" : "0.75";
        out.push('<polygon points="' + polyStr(topPoly) + '" fill="' + bx.topC + '" stroke="' + (pal.topFlat || "#cbd5e1") + '" stroke-width="0.6" stroke-linejoin="round"/>');
        var zTopSh = bx.z + bx.dz;
        if (!bx.joinMinY) out.push('<line x1="' + p[4][0].toFixed(1) + '" y1="' + p[4][1].toFixed(1) + '" x2="' + p[5][0].toFixed(1) + '" y2="' + p[5][1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
        if (bx.joinMaxYSpans && bx.joinMaxYSpans.length) {
          var jSp = bx.joinMaxYSpans.slice().sort(function(a, b) { return a[0] - b[0]; });
          var curXSh = bx.x;
          jSp.forEach(function(spX) {
            if (spX[0] > curXSh + 1) {
              var lp1 = proj(curXSh, bx.y + bx.dy, zTopSh), lp2 = proj(spX[0], bx.y + bx.dy, zTopSh);
              out.push('<line x1="' + lp1[0].toFixed(1) + '" y1="' + lp1[1].toFixed(1) + '" x2="' + lp2[0].toFixed(1) + '" y2="' + lp2[1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
            }
            curXSh = Math.max(curXSh, spX[1]);
          });
          if (curXSh < bx.x + bx.dx - 1) {
            var lp3 = proj(curXSh, bx.y + bx.dy, zTopSh), lp4 = proj(bx.x + bx.dx, bx.y + bx.dy, zTopSh);
            out.push('<line x1="' + lp3[0].toFixed(1) + '" y1="' + lp3[1].toFixed(1) + '" x2="' + lp4[0].toFixed(1) + '" y2="' + lp4[1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
          }
        } else {
          out.push('<line x1="' + p[7][0].toFixed(1) + '" y1="' + p[7][1].toFixed(1) + '" x2="' + p[6][0].toFixed(1) + '" y2="' + p[6][1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
        }
        if (!bx.joinMinX) {
          var y0MinX = bx.joinMinXStartY ? Math.max(bx.y, bx.joinMinXStartY) : bx.y;
          if (y0MinX < bx.y + bx.dy - 1) {
            var mp1 = proj(bx.x, y0MinX, zTopSh), mp2 = proj(bx.x, bx.y + bx.dy, zTopSh);
            out.push('<line x1="' + mp1[0].toFixed(1) + '" y1="' + mp1[1].toFixed(1) + '" x2="' + mp2[0].toFixed(1) + '" y2="' + mp2[1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
          }
        }
        if (!bx.joinMaxX) {
          var y0MaxX = bx.joinMaxXStartY ? Math.max(bx.y, bx.joinMaxXStartY) : bx.y;
          if (y0MaxX < bx.y + bx.dy - 1) {
            var mp3 = proj(bx.x + bx.dx, y0MaxX, zTopSh), mp4 = proj(bx.x + bx.dx, bx.y + bx.dy, zTopSh);
            out.push('<line x1="' + mp3[0].toFixed(1) + '" y1="' + mp3[1].toFixed(1) + '" x2="' + mp4[0].toFixed(1) + '" y2="' + mp4[1].toFixed(1) + '" stroke="' + stCol + '" stroke-width="' + shStroke + '"/>');
          }
        }
        out.push('<polygon points="' + polyStr(frontPoly) + '" fill="' + bx.frontC + '" stroke="' + stCol + '" stroke-width="' + shStroke + '" stroke-linejoin="round"/>');
        out.push('<polygon points="' + polyStr(sidePoly) + '" fill="' + bx.sideC + '" stroke="' + stCol + '" stroke-width="' + shStroke + '" stroke-linejoin="round"/>');

        // Варочные панели и мойки поверх единого листа столешницы!
        if (bx.sheetKind === "counter_sheet") {
          var zTopCt = bx.z + bx.dz;
          (bx.hobs || []).forEach(function(hb) {
            var padHob = 55;
            var hbPoly;
            if (bx.wall === "A") {
              var hx0 = mapAX(hb.t1, 0), hx1 = mapAX(hb.t0, 0);
              if (hx0 > hx1) { var th = hx0; hx0 = hx1; hx1 = th; }
              hbPoly = [proj(hx0 + padHob, padHob, zTopCt), proj(hx1 - padHob, padHob, zTopCt), proj(hx1 - padHob, D_LOW - padHob, zTopCt), proj(hx0 + padHob, D_LOW - padHob, zTopCt)];
            } else {
              var hbx = bx.x;
              hbPoly = [proj(hbx + padHob, hb.t0 + padHob, zTopCt), proj(hbx + D_LOW - padHob, hb.t0 + padHob, zTopCt), proj(hbx + D_LOW - padHob, hb.t1 - padHob, zTopCt), proj(hbx + padHob, hb.t1 - padHob, zTopCt)];
            }
            out.push('<polygon points="' + polyStr(hbPoly) + '" fill="#475569" fill-opacity="0.26" stroke="#0f172a" stroke-width="0.7"/>');
          });
          (bx.sinks || []).forEach(function(sp) {
            var ss0 = sp[0], ss1 = sp[1], sMid = (ss0 + ss1) / 2;
            var skOuter, skInner, drPt, f0, f1, f2, f3;
            if (bx.wall === "A") {
              var sxA = mapAX(ss1, 0), sxB = mapAX(ss0, 0), sxM = mapAX(sMid, 0);
              if (sxA > sxB) { var tsx = sxA; sxA = sxB; sxB = tsx; }
              skOuter = [proj(sxA, 130, zTopCt), proj(sxB, 130, zTopCt), proj(sxB, 510, zTopCt), proj(sxA, 510, zTopCt)];
              skInner = [proj(sxA + 30, 160, zTopCt), proj(sxB - 30, 160, zTopCt), proj(sxB - 30, 480, zTopCt), proj(sxA + 30, 480, zTopCt)];
              drPt = proj(sxM, 320, zTopCt);
              f0 = proj(sxM, 85, zTopCt); f1 = proj(sxM, 85, zTopCt + 220);
              f2 = proj(sxM, 225, zTopCt + 220); f3 = proj(sxM, 225, zTopCt + 190);
            } else {
              var outFn = (bx.wall === "C") ? mapCOutX : mapBOutX;
              var dx0 = outFn(510), dx1 = outFn(130);
              if (dx0 > dx1) { var td = dx0; dx0 = dx1; dx1 = td; }
              skOuter = [proj(dx0, ss0, zTopCt), proj(dx1, ss0, zTopCt), proj(dx1, ss1, zTopCt), proj(dx0, ss1, zTopCt)];
              skInner = [proj(dx0 + 30, ss0 + 30, zTopCt), proj(dx1 - 30, ss0 + 30, zTopCt), proj(dx1 - 30, ss1 - 30, zTopCt), proj(dx0 + 30, ss1 - 30, zTopCt)];
              drPt = proj((dx0 + dx1) / 2, sMid, zTopCt);
              var fBaseX = outFn(85), fTipX = outFn(225);
              f0 = proj(fBaseX, sMid, zTopCt); f1 = proj(fBaseX, sMid, zTopCt + 220);
              f2 = proj(fTipX, sMid, zTopCt + 220); f3 = proj(fTipX, sMid, zTopCt + 190);
            }
            out.push('<polygon points="' + polyStr(skOuter) + '" fill="#ffffff" stroke="#0f172a" stroke-width="0.9"/>');
            out.push('<polygon points="' + polyStr(skInner) + '" fill="#cbd5e1" fill-opacity="0.55" stroke="#334155" stroke-width="0.7"/>');
            out.push('<circle cx="' + drPt[0].toFixed(1) + '" cy="' + drPt[1].toFixed(1) + '" r="1.4" fill="#334155"/>');
            out.push('<polyline points="' + polyStr([f0, f1, f2, f3]) + '" fill="none" stroke="#0f172a" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"/>');
          });
        }
        out.push('</g>');
        return;
      }

      var isSelBox = !!(!brushMode3D && selPick && bx.pick && same3DPick(bx.pick, selPick));
      if (bx.pick) out.push(pickOpenTag3D(bx.pick, isSelBox, bxZoneKey));
      else if (brushMode3D && bxZoneKey) out.push('<g class="k3d-brush-target" data-k3d-zone="' + bxZoneKey + '" pointer-events="all">');
      else out.push('<g pointer-events="none">');
      var canXrayBox = xray3D && !bx.isOpenWasher && bx.kind !== "dobor" && bx.kind !== "fridge" && bx.kind !== "fridge_side";
      if (canXrayBox) {
        // Внутренний фон корпуса и полки в режиме «Рентген / Внутри»
        var backPolyX = [p[0], p[1], p[5], p[4]];
        out.push('<polygon points="' + polyStr(backPolyX) + '" fill="#f8fafc" stroke="#94a3b8" stroke-width="0.5"/>');
        var xShelves = (bx.kind === "penal" || bx.kind === "penalG") ? 4 : (bx.kind === "upper" || bx.kind === "upper_corner" ? 2 : 1);
        for (var xsi = 1; xsi <= xShelves; xsi++) {
          var xz = bx.z + (bx.dz * xsi) / (xShelves + 1);
          var xsp = [proj(bx.x + 12, bx.y + 12, xz), proj(bx.x + bx.dx - 12, bx.y + 12, xz), proj(bx.x + bx.dx - 12, bx.y + bx.dy - 12, xz), proj(bx.x + 12, bx.y + bx.dy - 12, xz)];
          out.push('<polygon points="' + polyStr(xsp) + '" fill="#e2e8f0" fill-opacity="0.72" stroke="#64748b" stroke-width="0.6"/>');
        }
      }
      var fOpAttr = canXrayBox ? ' fill-opacity="0.34"' : '';
      out.push('<polygon points="' + polyStr(topPoly) + '" fill="' + bx.topC + '" stroke="' + stCol + '" stroke-width="0.85" stroke-linejoin="round"/>');
      out.push('<polygon points="' + polyStr(frontPoly) + '" fill="' + bx.frontC + '"' + fOpAttr + ' stroke="' + stCol + '" stroke-width="0.85" stroke-linejoin="round"/>');
      out.push('<polygon points="' + polyStr(sidePoly) + '" fill="' + bx.sideC + '"' + (canXrayBox && (bx.wall === "B" || bx.wall === "C") ? ' fill-opacity="0.38"' : '') + ' stroke="' + stCol + '" stroke-width="0.85" stroke-linejoin="round"/>');

      var bxTopZ = bx.z + bx.dz;

      var frontVis = isFrontVisible(bx.wall);
      function doorBandPoly(z0, z1) {
        if (bx.wall === "A" || bx.wall === "I") {
          var yy = bx.y + bx.dy;
          return [proj(bx.x, yy, z0), proj(bx.x + bx.dx, yy, z0), proj(bx.x + bx.dx, yy, z1), proj(bx.x, yy, z1)];
        }
        var xx = camLeft ? bx.x : (bx.x + bx.dx);
        return [proj(xx, bx.y, z0), proj(xx, bx.y + bx.dy, z0), proj(xx, bx.y + bx.dy, z1), proj(xx, bx.y, z1)];
      }
      function doorSubRectPoly(u0, u1, z0, z1) {
        if (bx.wall === "A" || bx.wall === "I") {
          var yy = bx.y + bx.dy;
          var rx0 = bx.x + bx.dx * u0, rx1 = bx.x + bx.dx * u1;
          return [proj(rx0, yy, z0), proj(rx1, yy, z0), proj(rx1, yy, z1), proj(rx0, yy, z1)];
        }
        var xx = camLeft ? bx.x : (bx.x + bx.dx);
        var ry0 = bx.y + bx.dy * u0, ry1 = bx.y + bx.dy * u1;
        return [proj(xx, ry0, z0), proj(xx, ry1, z0), proj(xx, ry1, z1), proj(xx, ry0, z1)];
      }
      function bandMidPt(z0, z1, uMid) {
        var zm = (z0 + z1) / 2;
        var um = (typeof uMid === "number") ? uMid : 0.5;
        if (bx.wall === "A" || bx.wall === "I") return proj(bx.x + bx.dx * um, bx.y + bx.dy, zm);
        return proj(camLeft ? bx.x : (bx.x + bx.dx), bx.y + bx.dy * um, zm);
      }
      function drawSideGolaNotch(z0, z1) {
        if (bx.kind === "corner" || !bx.sideExposed) return;
        if (bx.wall === "A") {
          if (lay.isU || (lay.isL && camFlip)) return;
          var sxN = camLeft ? bx.x : (bx.x + bx.dx);
          var nPA = [proj(sxN, bx.y + bx.dy - 36, z0), proj(sxN, bx.y + bx.dy, z0), proj(sxN, bx.y + bx.dy, z1), proj(sxN, bx.y + bx.dy - 36, z1)];
          out.push('<polygon points="' + polyStr(nPA) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
        } else if (frontVis) {
          var syN = bx.y + bx.dy;
          var x0N = camLeft ? bx.x : (bx.x + bx.dx - 36);
          var x1N = camLeft ? (bx.x + 36) : (bx.x + bx.dx);
          var nPB = [proj(x0N, syN, z0), proj(x1N, syN, z0), proj(x1N, syN, z1), proj(x0N, syN, z1)];
          out.push('<polygon points="' + polyStr(nPB) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
        }
      }

      function endSideSubRectPoly(u0, u1, z0, z1) {
        if (bx.wall === "A") {
          var sxE = camLeft ? bx.x : (bx.x + bx.dx);
          var ey0 = bx.y + bx.dy * u0, ey1 = bx.y + bx.dy * u1;
          return [proj(sxE, ey0, z0), proj(sxE, ey1, z0), proj(sxE, ey1, z1), proj(sxE, ey0, z1)];
        }
        var syE = bx.y + bx.dy;
        var ex0 = bx.x + bx.dx * u0, ex1 = bx.x + bx.dx * u1;
        return [proj(ex0, syE, z0), proj(ex1, syE, z0), proj(ex1, syE, z1), proj(ex0, syE, z1)];
      }
      function drawGlassFace3D(onEndSide, u0, u1, z0, z1, ledMode, shelvesCnt) {
        var rectFn = onEndSide ? endSideSubRectPoly : doorSubRectPoly;
        var hasLed = (ledMode === "vertical" || ledMode === "shelves");
        var framePoly = rectFn(u0, u1, z0, z1);
        out.push('<polygon points="' + polyStr(framePoly) + '" fill="#1e293b" stroke="#0f172a" stroke-width="0.9" stroke-linejoin="round"/>');
        var du = (u1 - u0) * 0.065;
        var dz = Math.min(28, (z1 - z0) * 0.08);
        var iu0 = u0 + du, iu1 = u1 - du, iz0 = z0 + dz, iz1 = z1 - dz;
        if (iu1 <= iu0 || iz1 <= iz0) return;
        var innerPoly = rectFn(iu0, iu1, iz0, iz1);
        out.push('<polygon points="' + polyStr(innerPoly) + '" fill="' + (hasLed ? "#fef3c7" : "#e0f2fe") + '" fill-opacity="0.86" stroke="#334155" stroke-width="0.45"/>');
        if (gType3D === "rib") {
          var rSteps = Math.max(4, Math.min(10, Math.round((u1 - u0) * 8)));
          for (var ri = 1; ri < rSteps; ri++) {
            var ru = iu0 + ((iu1 - iu0) * ri) / rSteps;
            var rSeg = rectFn(ru, ru, iz0, iz1);
            out.push('<line x1="' + rSeg[0][0].toFixed(1) + '" y1="' + rSeg[0][1].toFixed(1) + '" x2="' + rSeg[3][0].toFixed(1) + '" y2="' + rSeg[3][1].toFixed(1) + '" stroke="#92400e" stroke-opacity="0.28" stroke-width="0.5"/>');
          }
        }
        var shC = Math.max(1, Math.min(8, Math.floor(shelvesCnt || 2)));
        for (var si = 1; si <= shC; si++) {
          var zs = iz0 + ((iz1 - iz0) * si) / (shC + 1);
          var sSeg = rectFn(iu0, iu1, zs, zs);
          out.push('<line x1="' + sSeg[0][0].toFixed(1) + '" y1="' + sSeg[0][1].toFixed(1) + '" x2="' + sSeg[1][0].toFixed(1) + '" y2="' + sSeg[1][1].toFixed(1) + '" stroke="#475569" stroke-opacity="0.65" stroke-width="0.7"/>');
          if (ledMode === "shelves") {
            var lSeg = rectFn(iu0 + du * 0.3, iu1 - du * 0.3, Math.max(iz0, zs - 14), Math.max(iz0, zs - 14));
            out.push('<line x1="' + lSeg[0][0].toFixed(1) + '" y1="' + lSeg[0][1].toFixed(1) + '" x2="' + lSeg[1][0].toFixed(1) + '" y2="' + lSeg[1][1].toFixed(1) + '" stroke="#f59e0b" stroke-width="1.35"/>');
          }
        }
        if (ledMode === "vertical") {
          var lv1 = rectFn(iu0 + du * 0.4, iu0 + du * 0.4, iz0 + 8, iz1 - 8);
          var lv2 = rectFn(iu1 - du * 0.4, iu1 - du * 0.4, iz0 + 8, iz1 - 8);
          out.push('<line x1="' + lv1[0][0].toFixed(1) + '" y1="' + lv1[0][1].toFixed(1) + '" x2="' + lv1[3][0].toFixed(1) + '" y2="' + lv1[3][1].toFixed(1) + '" stroke="#f59e0b" stroke-width="1.45"/>');
          out.push('<line x1="' + lv2[0][0].toFixed(1) + '" y1="' + lv2[0][1].toFixed(1) + '" x2="' + lv2[3][0].toFixed(1) + '" y2="' + lv2[3][1].toFixed(1) + '" stroke="#f59e0b" stroke-width="1.45"/>');
        }
      }

      // Стеклянный пенал (боковой торцевой вбок ИЛИ фронтальный 600)
      if ((bx.isGlassPenalSide && (bx.wall !== "A" || !lay.isL || !camFlip)) || (bx.isGlassPenalFront && frontVis)) {
        var onSide3 = !!bx.isGlassPenalSide;
        var shTot3 = Math.max(2, Number(bx.glassShelves) || 5);
        var shL3 = Math.max(1, Math.round(shTot3 * 0.3));
        var shU3 = Math.max(2, shTot3 - shL3);
        var zDiv3 = Math.min(bxTopZ - 260, hi.hLow);
        var pDoors3 = Math.max(1, Math.min(3, Math.floor(Number(bx.doors) || 1)));
        for (var pdi = 0; pdi < pDoors3; pdi++) {
          var pu0 = pdi / pDoors3 + (pdi > 0 ? 0.008 : 0);
          var pu1 = (pdi + 1) / pDoors3 - (pdi < pDoors3 - 1 ? 0.008 : 0);
          drawGlassFace3D(onSide3, pu0, pu1, H_PLINTH, zDiv3 - 8, bx.glassLed, shL3);
          drawGlassFace3D(onSide3, pu0, pu1, zDiv3 + 8, bxTopZ, bx.glassLed, shU3);
        }
      }

      // Глухой пенал 600 (penalG): вертикальные швы створок при doors > 1
      if (bx.kind === "penalG" && !bx.isGlassPenalFront && frontVis) {
        var pgD3 = Math.max(1, Math.min(3, Math.floor(Number(bx.doors) || 1)));
        if (pgD3 > 1) {
          for (var spg = 1; spg < pgD3; spg++) {
            var spgSeg = doorSubRectPoly(spg / pgD3, spg / pgD3, bx.z, bxTopZ);
            out.push('<line x1="' + spgSeg[0][0].toFixed(1) + '" y1="' + spgSeg[0][1].toFixed(1) + '" x2="' + spgSeg[3][0].toFixed(1) + '" y2="' + spgSeg[3][1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.75"/>');
          }
        }
      }

      // Пенал П+ДХ+СВ (600): нижняя секция (дверь / 1 ящ. / 2 ящ.), духовка, СВЧ, верхний фасад и Gola
      if (bx.isPenalOven && frontVis) {
        var pFill3 = bx.wall === "A" ? bx.frontC : bx.sideC;
        buildPenalBands(bxTopZ, hi, bx.penalLower, bx.penalHasMw).forEach(function(bd) {
          var qp = doorBandPoly(bd.z0, bd.z1);
          if (bd.kind === "gola_L" || bd.kind === "gola_C") {
            out.push('<polygon points="' + polyStr(qp) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
            drawSideGolaNotch(bd.z0, bd.z1);
          } else if (bd.kind === "filler") {
            out.push('<polygon points="' + polyStr(qp) + '" fill="' + pFalshSide3.front + '" stroke="' + pFalshSide3.stroke + '" stroke-width="0.5"/>');
          } else if (bd.kind === "drawer") {
            out.push('<polygon points="' + polyStr(qp) + '" fill="' + pFill3 + '" stroke="' + stCol + '" stroke-width="0.7"/>');
            if (!hi.useGola) {
              var zDh = bd.z1 - Math.min(60, (bd.z1 - bd.z0) * 0.25);
              var dha = doorSubRectPoly(0.32, 0.68, zDh, zDh + 2);
              out.push('<line x1="' + dha[0][0].toFixed(1) + '" y1="' + dha[0][1].toFixed(1) + '" x2="' + dha[1][0].toFixed(1) + '" y2="' + dha[1][1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.2" stroke-linecap="round"/>');
            }
            if ((bd.z1 - bd.z0) * sc >= 9) {
              var mpD = bandMidPt(bd.z0, bd.z1);
              haloText(mpD[0], mpD[1] + 2.0, "ящ." + bd.num, 5.4, isDarkBox ? "#e2e8f0" : "#475569", "700", "middle", "", lblHalo);
            }
          } else if (bd.kind === "oven") {
            out.push('<polygon points="' + polyStr(qp) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="0.8"/>');
            var og = doorSubRectPoly(0.12, 0.88, bd.z0 + (bd.z1 - bd.z0) * 0.16, bd.z0 + (bd.z1 - bd.z0) * 0.74);
            out.push('<polygon points="' + polyStr(og) + '" fill="#cbd5e1" stroke="#334155" stroke-width="0.6"/>');
            var zOh = bd.z0 + (bd.z1 - bd.z0) * 0.82;
            var ohA = doorSubRectPoly(0.20, 0.80, zOh, zOh + 2);
            out.push('<line x1="' + ohA[0][0].toFixed(1) + '" y1="' + ohA[0][1].toFixed(1) + '" x2="' + ohA[1][0].toFixed(1) + '" y2="' + ohA[1][1].toFixed(1) + '" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round"/>');
            var mpO = bandMidPt(bd.z0 + (bd.z1 - bd.z0) * 0.16, bd.z0 + (bd.z1 - bd.z0) * 0.74);
            if ((bd.z1 - bd.z0) * sc >= 14) haloText(mpO[0], mpO[1] + 2.0, "ДХ", 6.2, "#0f172a", "700", "middle");
          } else if (bd.kind === "mw") {
            out.push('<polygon points="' + polyStr(qp) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="0.8"/>');
            var mg = doorSubRectPoly(0.12, 0.72, bd.z0 + (bd.z1 - bd.z0) * 0.18, bd.z0 + (bd.z1 - bd.z0) * 0.82);
            out.push('<polygon points="' + polyStr(mg) + '" fill="#cbd5e1" stroke="#334155" stroke-width="0.6"/>');
            var mpM = bandMidPt(bd.z0, bd.z1, 0.42);
            if ((bd.z1 - bd.z0) * sc >= 12) haloText(mpM[0], mpM[1] + 2.0, "СВЧ", 5.6, "#0f172a", "700", "middle");
          } else if (bd.kind === "upper_door" && bx.topGlass) {
            var ptD3 = Math.max(1, Math.min(3, Math.floor(Number(bx.topDoors) || 1)));
            for (var pti = 0; pti < ptD3; pti++) {
              var ptu0 = pti / ptD3 + (pti > 0 ? 0.008 : 0);
              var ptu1 = (pti + 1) / ptD3 - (pti < ptD3 - 1 ? 0.008 : 0);
              drawGlassFace3D(false, ptu0, ptu1, bd.z0, bd.z1, bx.topGlassLed, Math.max(1, Math.round((bd.z1 - bd.z0) / 320)));
            }
          } else {
            out.push('<polygon points="' + polyStr(qp) + '" fill="' + pFill3 + '" stroke="' + stCol + '" stroke-width="0.7"/>');
            if (bd.kind === "upper_door" && (bx.topDoors || 1) > 1) {
              for (var spt = 1; spt < bx.topDoors; spt++) {
                var sptSeg = doorSubRectPoly(spt / bx.topDoors, spt / bx.topDoors, bd.z0, bd.z1);
                out.push('<line x1="' + sptSeg[0][0].toFixed(1) + '" y1="' + sptSeg[0][1].toFixed(1) + '" x2="' + sptSeg[3][0].toFixed(1) + '" y2="' + sptSeg[3][1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7"/>');
              }
            }
            if (!hi.useGola && (bd.z1 - bd.z0) * sc >= 14) {
              var zPh = bd.kind === "upper_door" ? (bd.z0 + 110) : (bd.z1 - 110);
              var uPh = (bx.wall === "A") ? (bRight ? 0.86 : 0.14) : 0.14;
              var ph1 = bandMidPt(zPh - 45, zPh - 45, uPh);
              var ph2 = bandMidPt(zPh + 45, zPh + 45, uPh);
              out.push('<line x1="' + ph1[0].toFixed(1) + '" y1="' + ph1[1].toFixed(1) + '" x2="' + ph2[0].toFixed(1) + '" y2="' + ph2[1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.2" stroke-linecap="round"/>');
            }
          }
        });
      }

      // Встроенный холодильник XL (600): створки + вертикальный профиль Gola или ручки
      if (bx.isXl && frontVis) {
        var xFill3 = bx.wall === "A" ? bx.frontC : bx.sideC;
        var isVertGola = (bx.xlOpening === "gola_vert");
        var gvFrac = isVertGola ? (W_GOLA_VERT / Math.max(200, bx.wall === "A" ? bx.dx : bx.dy)) : 0;
        var uDoor0 = bx.xlInnerOnLeft ? gvFrac : 0;
        var uDoor1 = bx.xlInnerOnLeft ? 1 : (1 - gvFrac);
        var uDoorMid = (uDoor0 + uDoor1) / 2;

        buildXlBands(bxTopZ, hi).forEach(function(bd) {
          var qx = doorSubRectPoly(uDoor0, uDoor1, bd.z0, bd.z1);
          out.push('<polygon points="' + polyStr(qx) + '" fill="' + xFill3 + '" stroke="' + stCol + '" stroke-width="0.7"/>');
          if (!isVertGola && (bd.z1 - bd.z0) * sc >= 16) {
            var uH = bx.xlInnerOnLeft ? 0.14 : 0.86;
            var zH = bd.kind === "xl_freezer" ? (bd.z1 - 120) : (bd.kind === "xl_fridge" ? (bd.z0 + 150) : (bd.z0 + 100));
            var xh1 = bandMidPt(zH - 55, zH - 55, uH);
            var xh2 = bandMidPt(zH + 55, zH + 55, uH);
            out.push('<line x1="' + xh1[0].toFixed(1) + '" y1="' + xh1[1].toFixed(1) + '" x2="' + xh2[0].toFixed(1) + '" y2="' + xh2[1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.35" stroke-linecap="round"/>');
          }
          if (bd.kind === "xl_fridge") {
            var mpX = bandMidPt(bd.z0, bd.z1, uDoorMid);
            haloText(mpX[0], mpX[1] - 1.5, "ХЛ встр", 6.0, lblCol, "700", "middle", "", lblHalo);
            haloText(mpX[0], mpX[1] + 6.5, isVertGola ? "Gola↕" : "ручки", 5.2, isDarkBox ? "#cbd5e1" : "#475569", "700", "middle", "", lblHalo);
          }
        });
        if (isVertGola) {
          var qg = bx.xlInnerOnLeft ? doorSubRectPoly(0, gvFrac, H_PLINTH, bxTopZ) : doorSubRectPoly(1 - gvFrac, 1, H_PLINTH, bxTopZ);
          out.push('<polygon points="' + polyStr(qg) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.4"/>');
        }
      }

      if (bx.isIslandTop && isl) {
        var tMidI = proj(bx.x + bx.dx / 2, bx.y + bx.dy / 2, bxTopZ);
        var islLblC = pal.isDark ? "#f8fafc" : "#065f46";
        var islHaloC = pal.isDark ? "#0f172a" : "#ffffff";
        haloText(tMidI[0], tMidI[1] + 2, "Остров " + isl.length + "×" + isl.topDepth + (isl.legroom > 0 ? (" (свес " + isl.legroom + ")") : ""), 6.8, islLblC, "800", "middle", "", islHaloC);
      }

      // Фасады модулей кухонного острова (ящики, распашные створки, ручки и Gola)
      if (bx.isIslandBody && frontVis) {
        var isIslDr = (bx.islandKind === "drawer");
        var islDc3 = isIslDr ? Math.max(1, Math.min(4, Number(bx.islandDrawers) || 3)) : 0;
        var islBands = buildFrontBands(bx.z, bxTopZ, islDc3, hi.useGola, !isIslDr);
        var islFill = bx.frontC;
        var islDoorsCnt = Math.max(1, Number(bx.islandDoors) || 1);
        islBands.forEach(function(bd) {
          var qpI = doorBandPoly(bd.z0, bd.z1);
          if (bd.kind === "gola_L" || bd.kind === "gola_C") {
            out.push('<polygon points="' + polyStr(qpI) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
          } else if (bd.kind === "drawer") {
            out.push('<polygon points="' + polyStr(qpI) + '" fill="' + islFill + '" stroke="' + stCol + '" stroke-width="0.7"/>');
            if (!hi.useGola) {
              var zmHI = bd.z1 - Math.min(60, (bd.z1 - bd.z0) * 0.28);
              var haI = proj(bx.x + bx.dx * 0.34, bx.y + bx.dy, zmHI);
              var hbI = proj(bx.x + bx.dx * 0.66, bx.y + bx.dy, zmHI);
              out.push('<line x1="' + haI[0].toFixed(1) + '" y1="' + haI[1].toFixed(1) + '" x2="' + hbI[0].toFixed(1) + '" y2="' + hbI[1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.2" stroke-linecap="round"/>');
            }
            if ((bd.z1 - bd.z0) * sc >= 9) {
              var mpI = bandMidPt(bd.z0, bd.z1);
              haloText(mpI[0], mpI[1] + 2.0, String(bd.num), 5.4, isDarkBox ? "#e2e8f0" : "#475569", "700", "middle", "", lblHalo);
            }
          } else if (bd.kind === "door") {
            out.push('<polygon points="' + polyStr(qpI) + '" fill="' + islFill + '" stroke="' + stCol + '" stroke-width="0.7"/>');
            if (islDoorsCnt > 1) {
              for (var sdi = 1; sdi < islDoorsCnt; sdi++) {
                var sdSeg = doorSubRectPoly(sdi / islDoorsCnt, sdi / islDoorsCnt, bd.z0, bd.z1);
                out.push('<line x1="' + sdSeg[0][0].toFixed(1) + '" y1="' + sdSeg[0][1].toFixed(1) + '" x2="' + sdSeg[3][0].toFixed(1) + '" y2="' + sdSeg[3][1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7"/>');
              }
            }
            if (!hi.useGola) {
              var hTopI = bd.z1 - Math.min(110, (bd.z1 - bd.z0) * 0.16);
              var hBotI = Math.max(bd.z0 + 40, hTopI - 120);
              for (var hdi = 0; hdi < islDoorsCnt; hdi++) {
                var uPosI = (islDoorsCnt === 1) ? 0.14 : ((hdi + (hdi === 0 ? 0.86 : 0.14)) / islDoorsCnt);
                var hp1 = proj(bx.x + bx.dx * uPosI, bx.y + bx.dy, hBotI);
                var hp2 = proj(bx.x + bx.dx * uPosI, bx.y + bx.dy, hTopI);
                out.push('<line x1="' + hp1[0].toFixed(1) + '" y1="' + hp1[1].toFixed(1) + '" x2="' + hp2[0].toFixed(1) + '" y2="' + hp2[1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.15" stroke-linecap="round"/>');
              }
            }
          }
        });
      }

      // Стиральная машина без фасадов (открытая под столешницей — панель управления + люк барабана в 3D)
      if (bx.isOpenWasher && frontVis) {
        var wmPanZ0 = Math.max(bx.z + 200, bxTopZ - Math.round(bx.dz * 0.18));
        var wmPanPoly = doorBandPoly(wmPanZ0, bxTopZ);
        out.push('<polygon points="' + polyStr(wmPanPoly) + '" fill="#e2e8f0" stroke="#334155" stroke-width="0.75"/>');
        var wmTray = doorSubRectPoly(0.08, 0.36, wmPanZ0 + (bxTopZ - wmPanZ0) * 0.22, bxTopZ - (bxTopZ - wmPanZ0) * 0.22);
        out.push('<polygon points="' + polyStr(wmTray) + '" fill="#ffffff" stroke="#64748b" stroke-width="0.55"/>');
        var wmKnob = bandMidPt(wmPanZ0, bxTopZ, 0.56);
        out.push('<circle cx="' + wmKnob[0].toFixed(1) + '" cy="' + wmKnob[1].toFixed(1) + '" r="1.8" fill="#334155"/>');
        var wmSpan = (bx.wall === "A") ? bx.dx : bx.dy;
        var wmZMid = bx.z + (wmPanZ0 - bx.z) * 0.52;
        var wmRad = Math.min(wmSpan * 0.30, (wmPanZ0 - bx.z) * 0.32, 210);
        var drumOuter = [], drumInner = [];
        for (var ai = 0; ai < 12; ai++) {
          var ang = (Math.PI * 2 * ai) / 12;
          var du = (Math.cos(ang) * wmRad) / Math.max(100, wmSpan);
          var dzD = Math.sin(ang) * wmRad;
          drumOuter.push(bandMidPt(wmZMid + dzD, wmZMid + dzD, 0.5 + du));
          drumInner.push(bandMidPt(wmZMid + dzD * 0.70, wmZMid + dzD * 0.70, 0.5 + du * 0.70));
        }
        out.push('<polygon points="' + polyStr(drumOuter) + '" fill="#cbd5e1" stroke="#334155" stroke-width="1.0"/>');
        out.push('<polygon points="' + polyStr(drumInner) + '" fill="#dbeafe" stroke="#64748b" stroke-width="0.65"/>');
        var wmLblPt = bandMidPt(wmZMid, wmZMid, 0.5);
        haloText(wmLblPt[0], wmLblPt[1] + 2.0, "СМ", 6.0, "#0f172a", "700", "middle");
      }

      // Ящики, створки и профиль Gola на нижних базах (цоколь и столешница уже отрисованы единым листом!)
      if (bx.isLowBase) {
        var isDobor = (bx.kind === "dobor");
        if (!isDobor) {
          var dc3 = canHaveDrawers(bx.kind) ? (bx.drawers || 0) : 0;
          var bands3 = !frontVis ? [] : (bx.customBands || buildFrontBands(H_PLINTH, hLowBody3, dc3, hi.useGola, !canHaveDrawers(bx.kind)));
          var dFill3 = bx.wall === "A" ? bx.frontC : bx.sideC;
          var bestDoorMidZ = null, bestDoorH = -1;
          bands3.forEach(function(bd) {
            var qp = doorBandPoly(bd.z0, bd.z1);
            if (bd.kind === "gola_L" || bd.kind === "gola_C") {
              out.push('<polygon points="' + polyStr(qp) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
              drawSideGolaNotch(bd.z0, bd.z1);
            } else if (bd.kind === "oven") {
              out.push('<polygon points="' + polyStr(qp) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="0.8"/>');
              var ogL = doorSubRectPoly(0.12, 0.88, bd.z0 + (bd.z1 - bd.z0) * 0.14, bd.z0 + (bd.z1 - bd.z0) * 0.74);
              out.push('<polygon points="' + polyStr(ogL) + '" fill="#cbd5e1" stroke="#334155" stroke-width="0.6"/>');
              var zOhL = bd.z0 + (bd.z1 - bd.z0) * 0.82;
              var ohL = doorSubRectPoly(0.18, 0.82, zOhL, zOhL + 2);
              out.push('<line x1="' + ohL[0][0].toFixed(1) + '" y1="' + ohL[0][1].toFixed(1) + '" x2="' + ohL[1][0].toFixed(1) + '" y2="' + ohL[1][1].toFixed(1) + '" stroke="#0f172a" stroke-width="1.2" stroke-linecap="round"/>');
              var mpOL = bandMidPt(bd.z0 + (bd.z1 - bd.z0) * 0.14, bd.z0 + (bd.z1 - bd.z0) * 0.74);
              if ((bd.z1 - bd.z0) * sc >= 14) haloText(mpOL[0], mpOL[1] + 2.0, "ДХ", 6.2, "#0f172a", "700", "middle");
            } else if (bd.kind === "door") {
              if (bx.customBands) {
                out.push('<polygon points="' + polyStr(qp) + '" fill="' + dFill3 + '" stroke="' + stCol + '" stroke-width="0.7"/>');
              }
              if ((bx.doors || 1) > 1) {
                for (var sld = 1; sld < bx.doors; sld++) {
                  var sldSeg = doorSubRectPoly(sld / bx.doors, sld / bx.doors, bd.z0, bd.z1);
                  out.push('<line x1="' + sldSeg[0][0].toFixed(1) + '" y1="' + sldSeg[0][1].toFixed(1) + '" x2="' + sldSeg[3][0].toFixed(1) + '" y2="' + sldSeg[3][1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7"/>');
                }
              }
              if ((bd.z1 - bd.z0) > bestDoorH) {
                bestDoorH = bd.z1 - bd.z0;
                bestDoorMidZ = (bd.z0 + bd.z1) / 2;
              }
            } else if (bd.kind === "drawer") {
              out.push('<polygon points="' + polyStr(qp) + '" fill="' + dFill3 + '" stroke="' + stCol + '" stroke-width="0.7"/>');
              if (!hi.useGola) {
                var zmH = bd.z1 - Math.min(60, (bd.z1 - bd.z0) * 0.28);
                var ha, hb;
                if (bx.wall === "A") {
                  ha = proj(bx.x + bx.dx * 0.34, bx.y + bx.dy, zmH);
                  hb = proj(bx.x + bx.dx * 0.66, bx.y + bx.dy, zmH);
                } else {
                  var xxh = camLeft ? bx.x : (bx.x + bx.dx);
                  ha = proj(xxh, bx.y + bx.dy * 0.34, zmH);
                  hb = proj(xxh, bx.y + bx.dy * 0.66, zmH);
                }
                out.push('<line x1="' + ha[0].toFixed(1) + '" y1="' + ha[1].toFixed(1) + '" x2="' + hb[0].toFixed(1) + '" y2="' + hb[1].toFixed(1) + '" stroke="' + handleCol + '" stroke-width="1.2" stroke-linecap="round"/>');
              }
              if ((bd.z1 - bd.z0) * sc >= 9) {
                var mp = bandMidPt(bd.z0, bd.z1);
                haloText(mp[0], mp[1] + 2.0, String(bd.num), 5.6, isDarkBox ? "#e2e8f0" : "#475569", "700", "middle", "", lblHalo);
              }
            }
          });
          if (bestDoorMidZ !== null) bx.labelZ = bestDoorMidZ;
        }
      }

      // Стеклянные и глухие створки на верхних шкафах и антресолях (3D) + встроенная СВЧ
      if (frontVis && (bx.kind === "upper" || bx.kind === "upper_corner" || bx.kind === "ant")) {
        var hasMwUp3 = (bx.kind === "upper" && !!bx.hasUpperMw);
        var mwTopZ3 = hasMwUp3 ? Math.min(bxTopZ, bx.z + (bx.upperMwH || 380)) : bx.z;
        if (hasMwUp3) {
          var qMwUp = doorBandPoly(bx.z, mwTopZ3);
          out.push('<polygon points="' + polyStr(qMwUp) + '" fill="#f8fafc" stroke="#0f172a" stroke-width="0.8"/>');
          var mgUp = doorSubRectPoly(0.10, 0.72, bx.z + (mwTopZ3 - bx.z) * 0.18, bx.z + (mwTopZ3 - bx.z) * 0.82);
          out.push('<polygon points="' + polyStr(mgUp) + '" fill="#cbd5e1" stroke="#334155" stroke-width="0.6"/>');
          var mpMUp = bandMidPt(bx.z, mwTopZ3, 0.41);
          if ((mwTopZ3 - bx.z) * sc >= 12) haloText(mpMUp[0], mpMUp[1] + 2.0, "СВЧ", 5.6, "#0f172a", "700", "middle");
        }
        var gBaseZ0 = hasMwUp3
          ? mwTopZ3
          : ((hi.useGolaUpper && (bx.kind === "upper" || bx.kind === "upper_corner"))
              ? (bx.z + Math.min(H_GOLA_UP, bx.dz * 0.14))
              : bx.z);
        var spanMm3 = (bx.wall === "A") ? bx.dx : bx.dy;
        var uStart3 = 0, uEnd3 = 1;
        if ((bx.kind === "upper_corner" || bx.isUpperCornerAnt) && spanMm3 > D_UP + 40) {
          var blFrac3 = D_UP / spanMm3;
          var blindOnRight3 = (bx.wall === "A") ? (bx.atEnd ? !bRight : bRight) : false;
          if (blindOnRight3) uEnd3 = 1 - blFrac3;
          else uStart3 = blFrac3;
        }
        var visMm3 = spanMm3 * (uEnd3 - uStart3);
        var uDoors3 = Math.max(1, Math.min(3, Math.floor(Number(bx.doors) || (visMm3 > 600 ? 2 : 1))));
        if (bxTopZ - gBaseZ0 >= 100) {
          if (bx.isGlass) {
            var uSpan3 = uEnd3 - uStart3;
            for (var udi = 0; udi < uDoors3; udi++) {
              var ud0 = uStart3 + (uSpan3 * udi) / uDoors3 + (udi > 0 ? 0.008 : 0);
              var ud1 = uStart3 + (uSpan3 * (udi + 1)) / uDoors3 - (udi < uDoors3 - 1 ? 0.008 : 0);
              drawGlassFace3D(false, ud0, ud1, gBaseZ0, bxTopZ, bx.glassLed, hasMwUp3 ? ((bxTopZ - gBaseZ0) >= 520 ? 2 : 1) : bx.glassShelves);
            }
          } else if (uDoors3 > 1) {
            for (var sud = 1; sud < uDoors3; sud++) {
              var uSeam = uStart3 + ((uEnd3 - uStart3) * sud) / uDoors3;
              var uSeg = doorSubRectPoly(uSeam, uSeam, gBaseZ0, bxTopZ);
              out.push('<line x1="' + uSeg[0][0].toFixed(1) + '" y1="' + uSeg[0][1].toFixed(1) + '" x2="' + uSeg[3][0].toFixed(1) + '" y2="' + uSeg[3][1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7"/>');
            }
          }
        }
      }

      // Профиль Gola по нижнему краю верхних баз (3D)
      if (hi.useGolaUpper && frontVis && (bx.kind === "upper" || bx.kind === "upper_corner") && !bx.hasUpperMw) {
        var gUpH3 = Math.min(H_GOLA_UP, bx.dz * 0.14);
        var qUpG = doorBandPoly(bx.z, bx.z + gUpH3);
        out.push('<polygon points="' + polyStr(qUpG) + '" fill="' + golaFill + '" stroke="' + golaStroke + '" stroke-width="0.35"/>');
      }

      // Линия разделения глухой части и двери на угловых модулях
      if ((bx.kind === "corner" || bx.kind === "upper_corner") && frontVis) {
        var blind = bx.kind === "corner" ? D_LOW : D_UP;
        if (bx.wall === "A") {
          var sxSeam = mapAX(bx.atEnd ? (bx.totalT1 - blind) : (bx.totalT0 + blind), 0);
          var s0 = proj(sxSeam, bx.y + bx.dy, bx.z), s1 = proj(sxSeam, bx.y + bx.dy, bxTopZ);
          out.push('<line x1="' + s0[0].toFixed(1) + '" y1="' + s0[1].toFixed(1) + '" x2="' + s1[0].toFixed(1) + '" y2="' + s1[1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7" stroke-dasharray="2,2"/>');
        } else {
          var sySeam = bx.totalT0 + blind;
          var xDoor = camLeft ? bx.x : (bx.x + bx.dx);
          var sb0 = proj(xDoor, sySeam, bx.z), sb1 = proj(xDoor, sySeam, bxTopZ);
          out.push('<line x1="' + sb0[0].toFixed(1) + '" y1="' + sb0[1].toFixed(1) + '" x2="' + sb1[0].toFixed(1) + '" y2="' + sb1[1].toFixed(1) + '" stroke="' + seamCol + '" stroke-width="0.7" stroke-dasharray="2,2"/>');
        }
      }

      // Подпись строго на ВИДИМОЙ ДВЕРНОЙ части модуля!
      if (frontVis && bx.label && bx.visT1 > bx.visT0) {
        var tMid = (bx.visT0 + bx.visT1) / 2;
        var zMid = (typeof bx.labelZ === "number") ? bx.labelZ : (bx.z + bx.dz / 2);
        var lPt;
        if (bx.wall === "A") {
          lPt = proj(mapAX(tMid, 0), bx.y + bx.dy, zMid);
        } else {
          var xDoorF = camLeft ? bx.x : (bx.x + bx.dx);
          lPt = proj(xDoorF, tMid, zMid);
        }
        var visPx = (bx.visT1 - bx.visT0) * cosA * sc;
        if (visPx >= 13) {
          if (bx.kind === "corner" && bx.label.indexOf("мойка") >= 0 && visPx < 48) {
            haloText(lPt[0], lPt[1] - 2.0, "Угл " + (bx.totalT1 - bx.totalT0), 5.6, lblCol, "700", "middle", "", lblHalo);
            haloText(lPt[0], lPt[1] + 6.0, "мойка", 5.6, isDarkBox ? "#7dd3fc" : "#0369a1", "700", "middle", "", lblHalo);
          } else {
            haloText(lPt[0], lPt[1] + 2.3, bx.label, visPx >= 26 ? 6.8 : 5.8, lblCol, "700", "middle", "", lblHalo);
          }
        }
      }
      out.push('</g>');
      if (isSelBox) {
        outSel.push('<polygon points="' + polyStr(topPoly) + '" fill="#c48035" fill-opacity="0.16" stroke="#c48035" stroke-width="2.1" stroke-linejoin="round"/>');
        outSel.push('<polygon points="' + polyStr(frontPoly) + '" fill="#c48035" fill-opacity="0.16" stroke="#c48035" stroke-width="2.1" stroke-linejoin="round"/>');
        outSel.push('<polygon points="' + polyStr(sidePoly) + '" fill="#c48035" fill-opacity="0.20" stroke="#c48035" stroke-width="2.1" stroke-linejoin="round"/>');
        var topRightPt = topPoly.reduce(function(bestPt, q) {
          return (!bestPt || q[1] < bestPt[1] - 0.5 || (Math.abs(q[1] - bestPt[1]) <= 0.5 && q[0] > bestPt[0])) ? q : bestPt;
        }, null);
        if (topRightPt && (!selAnchor || topRightPt[1] < selAnchor.y - 0.5 || (Math.abs(topRightPt[1] - selAnchor.y) <= 0.5 && topRightPt[0] > selAnchor.x))) {
          selAnchor = { x: topRightPt[0], y: topRightPt[1] };
        }
        if (bx.pick.kind !== "corner" && (!resizeAnchor || bx.z < resizeAnchor.z)) {
          var rhPt;
          var eDir = (bx.wall === "A") ? (bRight ? -1 : 1) : (camLeft ? 1 : -1);
          if (bx.wall === "A") {
            var rxE = bRight ? bx.x : (bx.x + bx.dx);
            rhPt = proj(rxE, bx.y + bx.dy, bx.z + bx.dz * 0.5);
          } else {
            var fxE = camLeft ? bx.x : (bx.x + bx.dx);
            rhPt = proj(fxE, bx.y + bx.dy, bx.z + bx.dz * 0.5);
          }
          resizeAnchor = { x: rhPt[0], y: rhPt[1], z: bx.z, edgeDir: eDir, wall: bx.wall };
        }
      }
    });
    if (outSel.length) {
      out.push('<g class="k3d-sel-overlay" pointer-events="none">' + outSel.join("") + '</g>');
    }

    // 3. Инженерные размерные линии (отступы в экранных пикселях -> мм, без пересечений при любом масштабе)
    var mmPerPx = 1 / sc;
    var isoPerPx = 1 / (cosA * sc); // шаг по X/Y для заданного смещения по экрану X

    function drawTick(q, nx, ny, col) {
      out.push('<line x1="' + (q[0] - nx).toFixed(1) + '" y1="' + (q[1] - ny).toFixed(1) + '" x2="' + (q[0] + nx).toFixed(1) + '" y2="' + (q[1] + ny).toFixed(1) + '" stroke="' + col + '" stroke-width="1"/>');
    }

    function drawDimSeg(pA3, pB3, label, color, bold, staggerPx) {
      var a = regPt(proj(pA3[0], pA3[1], pA3[2]));
      var b = regPt(proj(pB3[0], pB3[1], pB3[2]));
      var col = color || "#475569";
      out.push('<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + col + '" stroke-width="' + (bold ? "1.05" : "0.75") + '"/>');
      var dx = b[0] - a[0], dy = b[1] - a[1];
      var len = Math.hypot(dx, dy) || 1;
      var ux = dx / len, uy = dy / len;
      var tx = (ux - uy) * 0.707 * 3.1, ty = (ux + uy) * 0.707 * 3.1;
      drawTick(a, tx, ty, col);
      drawTick(b, tx, ty, col);
      var mx = (a[0] + b[0]) / 2;
      var my = (a[1] + b[1]) / 2 + 2.5 + (staggerPx || 0);
      haloText(mx, my, label, bold ? 7.6 : 6.7, col, bold ? "800" : "700", "middle");
    }

    function drawExt(p1, p2) {
      var a = regPt(proj(p1[0], p1[1], p1[2]));
      var b = regPt(proj(p2[0], p2[1], p2[2]));
      out.push('<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="#94a3b8" stroke-width="0.55"/>');
    }

    function buildUpperChainSeams(wallObj) {
      var ptsSet = {};
      ptsSet[0] = true;
      ptsSet[wallObj.len] = true;
      wallObj.upItems.forEach(function(it) { ptsSet[it.t] = true; ptsSet[it.t + it.w] = true; });
      (wallObj.gaps || []).forEach(function(g) { ptsSet[g.t0] = true; ptsSet[g.t1] = true; });
      wallObj.lowItems.forEach(function(it) {
        if (it.kind === "mod" && MODULE_TYPES[it.mod.type] && MODULE_TYPES[it.mod.type].isTall) {
          ptsSet[it.t] = true; ptsSet[it.t + it.w] = true;
        }
      });
      return Object.keys(ptsSet).map(Number).sort(function(a, b) { return a - b; });
    }

    // 3a. Общие длины стен и ширины верхнего ряда — над задними стенами (ничем не перекрываются)
    var zUpDim = hi.effH + Math.round(24 * mmPerPx);
    var zTotDim = hi.effH + Math.round(48 * mmPerPx);
    var zExtPad = Math.round(5 * mmPerPx);

    var upSeamsA = buildUpperChainSeams(lay.wallA);
    upSeamsA.forEach(function(tVal) {
      var x = mapAX(tVal, 0);
      drawExt([x, 0, hi.effH], [x, 0, zUpDim + zExtPad]);
    });
    drawExt([mapAX(0, 0), 0, zUpDim], [mapAX(0, 0), 0, zTotDim + zExtPad]);
    drawExt([mapAX(wA, 0), 0, zUpDim], [mapAX(wA, 0), 0, zTotDim + zExtPad]);
    for (var ia = 0; ia < upSeamsA.length - 1; ia++) {
      var t0 = upSeamsA[ia], t1 = upSeamsA[ia + 1];
      if (t1 - t0 < 10) continue;
      var segPxA = (t1 - t0) * cosA * sc;
      var stagA = (segPxA < 22 && (ia % 2 === 1)) ? -9.5 : 0;
      drawDimSeg([mapAX(t0, 0), 0, zUpDim], [mapAX(t1, 0), 0, zUpDim], String(t1 - t0), "#1d4ed8", false, stagA);
    }
    drawDimSeg([mapAX(0, 0), 0, zTotDim], [mapAX(wA, 0), 0, zTotDim], "Стена А: " + wA, "#0f172a", true, 0);

    if (lay.isL) {
      if (!camFlip) {
        var upSeamsB = buildUpperChainSeams(lay.wallB);
        upSeamsB.forEach(function(tVal) {
          drawExt([cX, tVal, hi.effH], [cX, tVal, zUpDim + zExtPad]);
        });
        drawExt([cX, 0, zUpDim], [cX, 0, zTotDim + zExtPad]);
        drawExt([cX, wB, zUpDim], [cX, wB, zTotDim + zExtPad]);
        for (var ib = 0; ib < upSeamsB.length - 1; ib++) {
          var tb0 = upSeamsB[ib], tb1 = upSeamsB[ib + 1];
          if (tb1 - tb0 < 10) continue;
          var segPxB = (tb1 - tb0) * cosA * sc;
          var stagB = (segPxB < 22 && (ib % 2 === 1)) ? -9.5 : 0;
          drawDimSeg([cX, tb0, zUpDim], [cX, tb1, zUpDim], String(tb1 - tb0), "#1d4ed8", false, stagB);
        }
      } else {
        drawExt([cX, 0, hi.effH], [cX, 0, zTotDim + zExtPad]);
        drawExt([cX, wB, hi.effH], [cX, wB, zTotDim + zExtPad]);
      }
      drawDimSeg([cX, 0, zTotDim], [cX, wB, zTotDim], "Стена Б: " + wB, "#0f172a", true, 0);
    }

    if (lay.isU && lay.wallC) {
      if (camFlip) {
        var upSeamsC = buildUpperChainSeams(lay.wallC);
        upSeamsC.forEach(function(tVal) {
          drawExt([eX, tVal, hi.effH], [eX, tVal, zUpDim + zExtPad]);
        });
        drawExt([eX, 0, zUpDim], [eX, 0, zTotDim + zExtPad]);
        drawExt([eX, wC, zUpDim], [eX, wC, zTotDim + zExtPad]);
        for (var ic = 0; ic < upSeamsC.length - 1; ic++) {
          var tc0 = upSeamsC[ic], tc1 = upSeamsC[ic + 1];
          if (tc1 - tc0 < 10) continue;
          var segPxC = (tc1 - tc0) * cosA * sc;
          var stagC = (segPxC < 22 && (ic % 2 === 1)) ? -9.5 : 0;
          drawDimSeg([eX, tc0, zUpDim], [eX, tc1, zUpDim], String(tc1 - tc0), "#1d4ed8", false, stagC);
        }
      } else {
        drawExt([eX, 0, hi.effH], [eX, 0, zTotDim + zExtPad]);
        drawExt([eX, wC, hi.effH], [eX, wC, zTotDim + zExtPad]);
      }
      drawDimSeg([eX, 0, zTotDim], [eX, wC, zTotDim], "Стена В: " + wC, "#0f172a", true, 0);
    }
    if (isl && isl.enabled) {
      var islDimY = isl3Y0 + isl.topDepth + Math.round(18 * isoPerPx);
      drawExt([isl3X0, isl3Y0 + isl.topDepth, 0], [isl3X0, islDimY + Math.round(4 * isoPerPx), 0]);
      drawExt([isl3X0 + isl.length, isl3Y0 + isl.topDepth, 0], [isl3X0 + isl.length, islDimY + Math.round(4 * isoPerPx), 0]);
      drawDimSeg([isl3X0, islDimY, 0], [isl3X0 + isl.length, islDimY, 0], "Остров: " + isl.length, "#065f46", true, 0);
    }

    // 3b. Ширины нижнего ряда — по свободному полу перед модулями
    var lowOffMm = Math.round(24 * isoPerPx);
    var lowExtMm = Math.round(5 * isoPerPx);
    var yLowDimA = D_LOW + lowOffMm;
    var lowStartA = lay.isL ? D_LOW : 0;
    var lowSeamsA = [lowStartA];
    var lowEndA = lay.isU ? (wA - D_LOW) : wA;
    lay.wallA.lowItems.forEach(function(it) {
      if (it.kind === "corner" && !it.isOwner) return;
      var s0 = Math.max(lowStartA, it.t), s1 = Math.min(lowEndA, it.t + it.w);
      if (s1 > s0) {
        if (lowSeamsA.indexOf(s0) < 0) lowSeamsA.push(s0);
        if (lowSeamsA.indexOf(s1) < 0) lowSeamsA.push(s1);
      }
    });
    lowSeamsA.sort(function(a, b) { return a - b; });
    if (lowSeamsA.length >= 2) {
      lowSeamsA.forEach(function(tv) {
        var x = mapAX(tv, 0);
        drawExt([x, D_LOW, 0], [x, yLowDimA + lowExtMm, 0]);
      });
      for (var la = 0; la < lowSeamsA.length - 1; la++) {
        var lt0 = lowSeamsA[la], lt1 = lowSeamsA[la + 1];
        var lpxA = (lt1 - lt0) * cosA * sc;
        var stagLA = (lpxA < 22 && (la % 2 === 1)) ? 9.5 : 0;
        drawDimSeg([mapAX(lt0, 0), yLowDimA, 0], [mapAX(lt1, 0), yLowDimA, 0], String(lt1 - lt0), "#334155", false, stagLA);
      }
    }

    if (lay.isL && !camFlip) {
      var xLowDimB = mapBX(D_LOW + lowOffMm);
      var lowStartB = D_LOW;
      var lowSeamsB = [lowStartB];
      lay.wallB.lowItems.forEach(function(it) {
        if (it.kind === "corner" && !it.isOwner) return;
        var s0 = Math.max(lowStartB, it.t), s1 = it.t + it.w;
        if (s1 > s0) {
          if (lowSeamsB.indexOf(s0) < 0) lowSeamsB.push(s0);
          if (lowSeamsB.indexOf(s1) < 0) lowSeamsB.push(s1);
        }
      });
      lowSeamsB.sort(function(a, b) { return a - b; });
      if (lowSeamsB.length >= 2) {
        lowSeamsB.forEach(function(tv) {
          drawExt([mapBX(D_LOW), tv, 0], [mapBX(D_LOW + lowOffMm + lowExtMm), tv, 0]);
        });
        for (var lb = 0; lb < lowSeamsB.length - 1; lb++) {
          var lbt0 = lowSeamsB[lb], lbt1 = lowSeamsB[lb + 1];
          var lpxB = (lbt1 - lbt0) * cosA * sc;
          var stagLB = (lpxB < 22 && (lb % 2 === 1)) ? 9.5 : 0;
          drawDimSeg([xLowDimB, lbt0, 0], [xLowDimB, lbt1, 0], String(lbt1 - lbt0), "#334155", false, stagLB);
        }
      }
    }

    if (lay.isU && lay.wallC && camFlip) {
      var xLowDimC = mapCOutX(D_LOW + lowOffMm);
      var lowStartC = D_LOW;
      var lowSeamsC = [lowStartC];
      lay.wallC.lowItems.forEach(function(it) {
        if (it.kind === "corner" && !it.isOwner) return;
        var s0 = Math.max(lowStartC, it.t), s1 = it.t + it.w;
        if (s1 > s0) {
          if (lowSeamsC.indexOf(s0) < 0) lowSeamsC.push(s0);
          if (lowSeamsC.indexOf(s1) < 0) lowSeamsC.push(s1);
        }
      });
      lowSeamsC.sort(function(a, b) { return a - b; });
      if (lowSeamsC.length >= 2) {
        lowSeamsC.forEach(function(tv) {
          drawExt([mapCOutX(D_LOW), tv, 0], [mapCOutX(D_LOW + lowOffMm + lowExtMm), tv, 0]);
        });
        for (var lc = 0; lc < lowSeamsC.length - 1; lc++) {
          var lct0 = lowSeamsC[lc], lct1 = lowSeamsC[lc + 1];
          var lpxC = (lct1 - lct0) * cosA * sc;
          var stagLC = (lpxC < 22 && (lc % 2 === 1)) ? 9.5 : 0;
          drawDimSeg([xLowDimC, lct0, 0], [xLowDimC, lct1, 0], String(lct1 - lct0), "#334155", false, stagLC);
        }
      }
    }

    // 3c. Вертикальные размеры (низ 860, фартук 600, верх, антресоль, общая высота effH)
    var outerFridgeA = null, outerFridgeB = null;
    if (lay.wallA.lowItems.length) {
      var lastA = lay.wallA.lowItems[lay.wallA.lowItems.length - 1];
      if (lastA.kind === "mod" && lastA.mod.type === "fridge" && lastA.t + lastA.w >= wA - 5) outerFridgeA = lastA.mod;
    }
    if (lay.isL && lay.wallB.lowItems.length) {
      var lastB = lay.wallB.lowItems[lay.wallB.lowItems.length - 1];
      if (lastB.kind === "mod" && lastB.mod.type === "fridge" && lastB.t + lastB.w >= wB - 5) outerFridgeB = lastB.mod;
    }

    function drawVChainAt(anchorX, anchorY, dirX, dirY, segs, showTotal) {
      var off1 = Math.round(22 * isoPerPx);
      // Гарантированный зазор 58 px между внутренней цепочкой («фарт. 600») и внешней линией общей высоты
      var off2 = off1 + Math.round(58 * isoPerPx);
      var ext1 = off1 + Math.round(4 * isoPerPx);
      var ext2 = off2 + Math.round(4 * isoPerPx);
      var xs = anchorX + dirX * off1, ys = anchorY + dirY * off1;
      var sideLeft = (dirX < 0) || (dirY > 0 && !camLeft);

      segs.forEach(function(sg) {
        drawExt([anchorX, anchorY, sg.z0], [anchorX + dirX * ext1, anchorY + dirY * ext1, sg.z0]);
        drawExt([anchorX, anchorY, sg.z1], [anchorX + dirX * ext1, anchorY + dirY * ext1, sg.z1]);
        var a = regPt(proj(xs, ys, sg.z0)), b = regPt(proj(xs, ys, sg.z1));
        out.push('<line x1="' + a[0].toFixed(1) + '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '" stroke="' + sg.col + '" stroke-width="' + (sg.bold ? "1.05" : "0.8") + '"/>');
        drawTick(a, 2.5, -2.5, sg.col);
        drawTick(b, 2.5, -2.5, sg.col);
        haloText(a[0] + (sideLeft ? -5 : 5), (a[1] + b[1]) / 2 + 2.5, sg.lbl, sg.bold ? 7.3 : 6.7, sg.col, sg.bold ? "800" : "700", sideLeft ? "end" : "start");
      });

      if (showTotal) {
        var xs2 = anchorX + dirX * off2, ys2 = anchorY + dirY * off2;
        drawExt([anchorX, anchorY, 0], [anchorX + dirX * ext2, anchorY + dirY * ext2, 0]);
        drawExt([anchorX, anchorY, hi.effH], [anchorX + dirX * ext2, anchorY + dirY * ext2, hi.effH]);
        var at = regPt(proj(xs2, ys2, 0)), bt = regPt(proj(xs2, ys2, hi.effH));
        out.push('<line x1="' + at[0].toFixed(1) + '" y1="' + at[1].toFixed(1) + '" x2="' + bt[0].toFixed(1) + '" y2="' + bt[1].toFixed(1) + '" stroke="#0f172a" stroke-width="1"/>');
        drawTick(at, 2.5, -2.5, "#0f172a");
        drawTick(bt, 2.5, -2.5, "#0f172a");
        haloText(at[0] + (sideLeft ? -5 : 5), (at[1] + bt[1]) / 2 + 2.5, String(hi.effH), 7.8, "#0f172a", "800", sideLeft ? "end" : "start");
      }
    }

    var stdVSegs = [
      { z0: 0, z1: hi.hLow, lbl: String(hi.hLow), col: hi.isGolaDw ? "#1d4ed8" : "#334155", bold: hi.isGolaDw },
      { z0: hi.hLow, z1: hi.zUpBot, lbl: "фарт. " + H_APRON, col: "#0f172a", bold: true },
      { z0: hi.zUpBot, z1: hi.zUpBot + hi.upH, lbl: String(hi.upH), col: "#1d4ed8", bold: false }
    ];
    if (hi.hasAnt) stdVSegs.push({ z0: hi.zUpBot + hi.upH, z1: hi.zTopUsable, lbl: String(hi.antH), col: "#1e40af", bold: false });
    if (hi.hasFalsh) stdVSegs.push({ z0: hi.zTopUsable, z1: hi.effH, lbl: "ф." + hi.falshH, col: "#475569", bold: true });

    function makeFridgeSegs(mod) {
      var fh = Math.min(hi.zTopUsable, Number(mod.height) || 2000);
      var cabH = hi.zTopUsable - fh - FRIDGE_GAP;
      var arr = [{ z0: 0, z1: fh, lbl: "ХЛ " + fh, col: "#334155", bold: false }];
      if (cabH >= 150) arr.push({ z0: fh + FRIDGE_GAP, z1: hi.zTopUsable, lbl: cabH + " (гл." + D_FRIDGE_UP + ")", col: "#1d4ed8", bold: false });
      if (hi.hasFalsh) arr.push({ z0: hi.zTopUsable, z1: hi.effH, lbl: "ф." + hi.falshH, col: "#475569", bold: true });
      return arr;
    }

    var aDir = bRight ? -1 : 1;
    if (lay.isU && camFlip) {
      drawVChainAt(eX, wC, 0, 1, stdVSegs, true);
      drawVChainAt(cX, 0, -aDir, 0, [{ z0: 0, z1: hi.effH, lbl: String(hi.effH), col: "#0f172a", bold: true }], false);
    } else if (lay.isL && camFlip) {
      drawVChainAt(eX, 0, aDir, 0, stdVSegs, true);
      drawVChainAt(cX, wB, -aDir, 0, [{ z0: 0, z1: hi.effH, lbl: String(hi.effH), col: "#0f172a", bold: true }], false);
    } else if (lay.isL) {
      if (outerFridgeB && !outerFridgeA) {
        drawVChainAt(eX, 0, aDir, 0, stdVSegs, true);
        drawVChainAt(cX, wB, 0, 1, makeFridgeSegs(outerFridgeB), false);
      } else {
        drawVChainAt(cX, wB, 0, 1, stdVSegs, true);
        if (outerFridgeA) drawVChainAt(eX, 0, aDir, 0, makeFridgeSegs(outerFridgeA), true);
        else drawVChainAt(eX, 0, aDir, 0, [{ z0: 0, z1: hi.effH, lbl: String(hi.effH), col: "#0f172a", bold: true }], false);
      }
    } else {
      if (outerFridgeA) {
        drawVChainAt(eX, 0, aDir, 0, makeFridgeSegs(outerFridgeA), true);
        drawVChainAt(cX, 0, -aDir, 0, stdVSegs, false);
      } else {
        var stAncX = camFlip ? cX : eX;
        var stAncDir = camFlip ? -aDir : aDir;
        drawVChainAt(stAncX, 0, stAncDir, 0, stdVSegs, true);
      }
    }

    // 3d. Глубины на открытом торце (600 низ, 340 верх)
    var depthOffMm = Math.round(12 * isoPerPx);
    var depthExtMm = depthOffMm + Math.round(4 * isoPerPx);
    if (lay.isU && camFlip && lay.wallC) {
      var lastLowC = lay.wallC.lowItems.length ? lay.wallC.lowItems[lay.wallC.lowItems.length - 1] : null;
      var outerFridgeC = (lastLowC && lastLowC.kind === "mod" && lastLowC.mod.type === "fridge") ? lastLowC.mod : null;
      var xWallC3 = bRight ? 0 : wA;
      var xLowC3 = bRight ? D_LOW : (wA - D_LOW);
      var xUpC3 = bRight ? D_UP : (wA - D_UP);
      drawExt([xLowC3, wC, 0], [xLowC3, wC + depthExtMm, 0]);
      drawExt([xWallC3, wC, 0], [xWallC3, wC + depthExtMm, 0]);
      drawDimSeg([xLowC3, wC + depthOffMm, 0], [xWallC3, wC + depthOffMm, 0], String(D_LOW), "#475569", false, 3.5);
      if (lay.wallC.upItems.length && !outerFridgeC) {
        drawExt([xUpC3, wC, hi.effH], [xUpC3, wC + depthExtMm, hi.effH]);
        drawExt([xWallC3, wC, hi.effH], [xWallC3, wC + depthExtMm, hi.effH]);
        drawDimSeg([xUpC3, wC + depthOffMm, hi.effH], [xWallC3, wC + depthOffMm, hi.effH], String(D_UP), "#1d4ed8", false, -6.5);
      }
    } else if (lay.isL) {
      drawExt([mapBX(D_LOW), wB, 0], [mapBX(D_LOW), wB + depthExtMm, 0]);
      drawExt([cX, wB, 0], [cX, wB + depthExtMm, 0]);
      drawDimSeg([mapBX(D_LOW), wB + depthOffMm, 0], [cX, wB + depthOffMm, 0], String(D_LOW), "#475569", false, 3.5);
      if (lay.wallB.upItems.length && !outerFridgeB) {
        drawExt([mapBX(D_UP), wB, hi.effH], [mapBX(D_UP), wB + depthExtMm, hi.effH]);
        drawExt([cX, wB, hi.effH], [cX, wB + depthExtMm, hi.effH]);
        drawDimSeg([mapBX(D_UP), wB + depthOffMm, hi.effH], [cX, wB + depthOffMm, hi.effH], String(D_UP), "#1d4ed8", false, -6.5);
      }
    } else {
      drawExt([eX, 0, 0], [eX + aDir * depthExtMm, 0, 0]);
      drawExt([eX, D_LOW, 0], [eX + aDir * depthExtMm, D_LOW, 0]);
      drawDimSeg([eX + aDir * depthOffMm, 0, 0], [eX + aDir * depthOffMm, D_LOW, 0], String(D_LOW), "#475569", false, 3.5);
      if (lay.wallA.upItems.length && !outerFridgeA) {
        drawDimSeg([eX + aDir * depthOffMm, 0, hi.effH], [eX + aDir * depthOffMm, D_UP, hi.effH], String(D_UP), "#1d4ed8", false, -6.5);
      }
    }

    // Режим «💡 LED-свечение» — тёплая подсветка под верхними шкафами и в цоколе
    if (ledGlow3D) {
      var zLedTop = hi.zUpBot;
      var zLedBot = hi.hLow;
      var ledOp = night3D ? "0.52" : "0.34";
      function drawLedStripWall(wKey, items) {
        (items || []).forEach(function(it) {
          if (it.kind !== "upper" && it.kind !== "upper_corner") return;
          if (it.mod && UPPER_TYPES[it.mod.type] && UPPER_TYPES[it.mod.type].isGap) return;
          var t0 = it.t, t1 = it.t + it.w;
          var glowP, stripA, stripB;
          if (wKey === "A") {
            var x0L = mapAX(t1, 0), x1L = mapAX(t0, 0);
            glowP = [proj(x0L, 12, zLedTop), proj(x1L, 12, zLedTop), proj(x1L, 12, zLedBot), proj(x0L, 12, zLedBot)];
            stripA = proj(x0L, D_UP * 0.45, zLedTop - 2);
            stripB = proj(x1L, D_UP * 0.45, zLedTop - 2);
          } else {
            var xW = (wKey === "C") ? mapCX(12) : mapBX(12);
            var xS = (wKey === "C") ? mapCX(D_UP * 0.45) : mapBX(D_UP * 0.45);
            glowP = [proj(xW, t0, zLedTop), proj(xW, t1, zLedTop), proj(xW, t1, zLedBot), proj(xW, t0, zLedBot)];
            stripA = proj(xS, t0, zLedTop - 2);
            stripB = proj(xS, t1, zLedTop - 2);
          }
          out.push('<polygon points="' + polyStr(glowP) + '" fill="url(#k3dLedWarm)" fill-opacity="' + ledOp + '" pointer-events="none"/>');
          out.push('<line x1="' + stripA[0].toFixed(1) + '" y1="' + stripA[1].toFixed(1) + '" x2="' + stripB[0].toFixed(1) + '" y2="' + stripB[1].toFixed(1) + '" stroke="#fbbf24" stroke-width="2.1" stroke-linecap="round" pointer-events="none"/>');
        });
      }
      drawLedStripWall("A", lay.wallA.upItems);
      if (lay.isL && lay.wallB && !camFlip) drawLedStripWall("B", lay.wallB.upItems);
      if (lay.isU && lay.wallC && camFlip) drawLedStripWall("C", lay.wallC.upItems);
    }

    // Режим «📏 Размеры» — размерные линии модулей, стен и высоты прямо на 3D
    if (showDims3D) {
      var dimClr = night3D ? "#fbbf24" : "#b45309";
      var dimBg = night3D ? "rgba(24,28,36,0.88)" : "rgba(255,255,255,0.92)";
      function drawDimTag(p1, p2, labelText) {
        regPt(p1); regPt(p2);
        out.push('<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + dimClr + '" stroke-width="0.95" pointer-events="none"/>');
        out.push('<circle cx="' + p1[0].toFixed(1) + '" cy="' + p1[1].toFixed(1) + '" r="1.5" fill="' + dimClr + '" pointer-events="none"/>');
        out.push('<circle cx="' + p2[0].toFixed(1) + '" cy="' + p2[1].toFixed(1) + '" r="1.5" fill="' + dimClr + '" pointer-events="none"/>');
        var mx = (p1[0] + p2[0]) / 2, my = (p1[1] + p2[1]) / 2;
        var tw = labelText.length * 4.0 + 7;
        out.push('<rect x="' + (mx - tw / 2).toFixed(1) + '" y="' + (my - 5.5).toFixed(1) + '" width="' + tw.toFixed(1) + '" height="10.5" rx="3" fill="' + dimBg + '" stroke="' + dimClr + '" stroke-width="0.55" pointer-events="none"/>');
        out.push('<text x="' + mx.toFixed(1) + '" y="' + (my + 2.2).toFixed(1) + '" font-size="6.4" font-weight="800" text-anchor="middle" fill="' + dimClr + '" pointer-events="none">' + labelText + '</text>');
      }
      // Стена А — ширины каждого нижнего модуля + общая длина
      lay.wallA.lowItems.forEach(function(it) {
        if (it.kind === "corner" && !it.isOwner) return;
        var x0D = mapAX(it.t, it.w), x1D = x0D + it.w;
        drawDimTag(proj(x0D + 12, D_LOW + 110, 0), proj(x1D - 12, D_LOW + 110, 0), String(Math.round(it.w)));
      });
      drawDimTag(proj(0, D_LOW + 270, 0), proj(wA, D_LOW + 270, 0), "Стена А: " + wA + " мм");
      // Стена Б (если видна)
      if (lay.isL && lay.wallB && !camFlip) {
        var bxDim = mapBOutX(D_LOW + 140);
        drawDimTag(proj(bxDim, 0, 0), proj(bxDim, wB, 0), "Б: " + wB);
      }
      // Стена В (если видна)
      if (lay.isU && lay.wallC && camFlip) {
        var cxDim = mapCOutX(D_LOW + 140);
        drawDimTag(proj(cxDim, 0, 0), proj(cxDim, wC, 0), "В: " + wC);
      }
      // Высота потолка сбоку
      var hzX = camLeft ? (wA + 120) : -120;
      drawDimTag(proj(hzX, 0, 0), proj(hzX, 0, hi.effH), "H " + hi.effH);
    }

    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    pts.forEach(function(q) {
      if (q[0] < minX) minX = q[0]; if (q[0] > maxX) maxX = q[0];
      if (q[1] < minY) minY = q[1]; if (q[1] > maxY) maxY = q[1];
    });
    if (!isFinite(minX)) { minX = 0; maxX = 240; minY = 0; maxY = 160; }
    var title3DMain = "3D-схема в аксонометрии";
    var title3DParts = [
      "низ " + hi.hLow + " мм" + (hi.isGolaDw ? " [Gola+ПММ]" : (hi.useGola ? " [Gola низ]" : "")) + (hi.useGolaUpper ? " [Gola верх]" : ""),
      "фартук " + H_APRON + " мм"
    ];
    if (antD3 === 600) title3DParts.push("антр. гл. 600");
    title3DParts.push("столешница " + (hi.hCounter > 0 ? (hi.hCounter + " мм") : "нет"));
    var title3DSub = title3DParts.join(" · ");
    var title3DFull = title3DMain + " (" + title3DSub + ")";
    var padX = 16, padBot = 14;
    var baseVbW = (maxX - minX) + padX * 2;
    var needFullW = title3DFull.length * 5.2 + 12;
    var useTwoLines3D = (needFullW > baseVbW);
    var padTop = useTwoLines3D ? 30 : 20;
    var vbX = minX - padX, vbY = minY - padTop;
    var vbW = baseVbW, vbH = (maxY - minY) + padTop + padBot;
    if (camZoom !== 1.0) {
      var cxZ = vbX + vbW / 2, cyZ = vbY + vbH / 2;
      vbW = vbW / camZoom;
      vbH = vbH / camZoom;
      vbX = cxZ - vbW / 2;
      vbY = cyZ - vbH / 2;
    }
    var titleFs1 = useTwoLines3D
      ? Math.min(9.5, Math.max(7.2, (vbW - 8) / (title3DMain.length * 0.56)))
      : Math.min(9.5, Math.max(7.2, (vbW - 8) / (title3DFull.length * 0.54)));
    var titleFs2 = Math.min(7.8, Math.max(5.8, (vbW - 8) / (title3DSub.length * 0.56)));
    var dispW = Math.min(760, Math.round(vbW * 1.45));
    var dispH = Math.max(120, Math.round(dispW * vbH / Math.max(1, vbW)));
    var woodDefs3D =
      '<defs>' +
      '<pattern id="k3dWoodLTop" width="18" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="18" height="10" fill="#e5c89b"/><path d="M0 2.5 Q9 1.6 18 2.5 M0 6.5 Q9 7.4 18 6.5 M0 9.2 L18 9.2" stroke="#b98e54" stroke-width="0.65" stroke-opacity="0.35" fill="none"/></pattern>' +
      '<pattern id="k3dWoodLFront" width="10" height="22" patternUnits="userSpaceOnUse"><rect width="10" height="22" fill="#d5b17e"/><path d="M2 0 Q1.3 11 2 22 M5.8 0 Q6.5 11 5.8 22 M8.8 0 L8.8 22" stroke="#9e723b" stroke-width="0.65" stroke-opacity="0.34" fill="none"/></pattern>' +
      '<pattern id="k3dWoodLSide" width="10" height="22" patternUnits="userSpaceOnUse"><rect width="10" height="22" fill="#ba925c"/><path d="M2 0 Q1.3 11 2 22 M6 0 Q6.7 11 6 22 M9 0 L9 22" stroke="#7d5626" stroke-width="0.65" stroke-opacity="0.36" fill="none"/></pattern>' +
      '<pattern id="k3dWoodDTop" width="18" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><rect width="18" height="10" fill="#775239"/><path d="M0 2.5 Q9 1.6 18 2.5 M0 6.5 Q9 7.4 18 6.5 M0 9.2 L18 9.2" stroke="#3c2314" stroke-width="0.7" stroke-opacity="0.44" fill="none"/></pattern>' +
      '<pattern id="k3dWoodDFront" width="10" height="22" patternUnits="userSpaceOnUse"><rect width="10" height="22" fill="#5e3d28"/><path d="M2 0 Q1.3 11 2 22 M5.8 0 Q6.5 11 5.8 22 M8.8 0 L8.8 22" stroke="#311c0f" stroke-width="0.7" stroke-opacity="0.46" fill="none"/></pattern>' +
      '<pattern id="k3dWoodDSide" width="10" height="22" patternUnits="userSpaceOnUse"><rect width="10" height="22" fill="#462b1b"/><path d="M2 0 Q1.3 11 2 22 M6 0 Q6.7 11 6 22 M9 0 L9 22" stroke="#221208" stroke-width="0.7" stroke-opacity="0.48" fill="none"/></pattern>' +
      '<pattern id="k3dMarbleWTop" width="28" height="22" patternUnits="userSpaceOnUse"><rect width="28" height="22" fill="#f8fafc"/><path d="M0 6 Q8 3 16 8 T28 5 M3 17 Q12 13 21 19 T28 15" stroke="#94a3b8" stroke-width="0.65" stroke-opacity="0.42" fill="none"/><path d="M0 12 Q10 15 19 10" stroke="#cbd5e1" stroke-width="0.5" stroke-opacity="0.5" fill="none"/></pattern>' +
      '<pattern id="k3dMarbleWApron" width="26" height="20" patternUnits="userSpaceOnUse"><rect width="26" height="20" fill="#f8fafc"/><path d="M0 5 Q9 2 18 7 T26 4 M2 15 Q11 11 19 17" stroke="#94a3b8" stroke-width="0.6" stroke-opacity="0.42" fill="none"/></pattern>' +
      '<pattern id="k3dMarbleBTop" width="28" height="22" patternUnits="userSpaceOnUse"><rect width="28" height="22" fill="#232831"/><path d="M0 6 Q8 3 16 8 T28 5 M3 17 Q12 13 21 19" stroke="#cbd5e1" stroke-width="0.55" stroke-opacity="0.34" fill="none"/><path d="M2 12 Q12 14 22 9" stroke="#94a3b8" stroke-width="0.45" stroke-opacity="0.26" fill="none"/></pattern>' +
      '<pattern id="k3dMarbleBApron" width="26" height="20" patternUnits="userSpaceOnUse"><rect width="26" height="20" fill="#21252e"/><path d="M0 5 Q9 2 18 7 T26 4 M2 15 Q11 11 19 17" stroke="#e2e8f0" stroke-width="0.5" stroke-opacity="0.3" fill="none"/></pattern>' +
      '<pattern id="k3dConcreteTop" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="#959da8"/><circle cx="3" cy="4" r="0.8" fill="#64748b" fill-opacity="0.35"/><circle cx="11" cy="7" r="1.1" fill="#e2e8f0" fill-opacity="0.22"/><circle cx="7" cy="13" r="0.9" fill="#475569" fill-opacity="0.28"/><circle cx="14" cy="12" r="0.7" fill="#cbd5e1" fill-opacity="0.25"/></pattern>' +
      '<pattern id="k3dTileW" width="14" height="10" patternUnits="userSpaceOnUse"><rect width="14" height="10" fill="#ffffff"/><path d="M0 5 H14 M0 10 H14 M7 0 V5 M0 5 V10" stroke="#cbd5e1" stroke-width="0.6" fill="none"/></pattern>' +
      '<linearGradient id="k3dLedWarm" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fde68a" stop-opacity="0.95"/><stop offset="45%" stop-color="#fbbf24" stop-opacity="0.38"/><stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/></linearGradient>' +
      '</defs>';
    if (!brushMode3D && selAnchor && selPick && selPick.kind !== "corner") {
      var dxBtn = Math.max(vbX + 10, Math.min(vbX + vbW - 10, selAnchor.x + 2));
      var dyBtn = Math.max(vbY + 10, Math.min(vbY + vbH - 10, selAnchor.y - 2));
      out.push(
        '<g class="k3d-sel-overlay k3d-svg-del-btn" data-k3d-svg-del="1" pointer-events="all" style="cursor:pointer;">' +
          '<title>Удалить выбранный модуль (Del)</title>' +
          '<circle cx="' + dxBtn.toFixed(1) + '" cy="' + dyBtn.toFixed(1) + '" r="8.5" fill="#dc2626" stroke="#ffffff" stroke-width="1.6"/>' +
          '<line x1="' + (dxBtn - 3.0).toFixed(1) + '" y1="' + (dyBtn - 3.0).toFixed(1) + '" x2="' + (dxBtn + 3.0).toFixed(1) + '" y2="' + (dyBtn + 3.0).toFixed(1) + '" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>' +
          '<line x1="' + (dxBtn + 3.0).toFixed(1) + '" y1="' + (dyBtn - 3.0).toFixed(1) + '" x2="' + (dxBtn - 3.0).toFixed(1) + '" y2="' + (dyBtn + 3.0).toFixed(1) + '" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>' +
        '</g>'
      );
    }
    if (!brushMode3D && resizeAnchor && selPick && selPick.kind !== "corner") {
      var rhX = Math.max(vbX + 7, Math.min(vbX + vbW - 7, resizeAnchor.x));
      var rhY = Math.max(vbY + 14, Math.min(vbY + vbH - 14, resizeAnchor.y));
      out.push(
        '<g class="k3d-sel-overlay k3d-resize-handle" data-k3d-resize="1" data-k3d-edge-dir="' + resizeAnchor.edgeDir + '" data-k3d-scale="' + (cosA * sc).toFixed(5) + '" pointer-events="all">' +
          '<title>Потяните за ребро, чтобы изменить ширину (шаг 50 мм, с Shift — 10 мм)</title>' +
          '<rect x="' + (rhX - 5.5).toFixed(1) + '" y="' + (rhY - 12).toFixed(1) + '" width="11" height="24" rx="5" fill="#c48035" stroke="#ffffff" stroke-width="1.4"/>' +
          '<line x1="' + (rhX - 1.6).toFixed(1) + '" y1="' + (rhY - 5).toFixed(1) + '" x2="' + (rhX - 1.6).toFixed(1) + '" y2="' + (rhY + 5).toFixed(1) + '" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/>' +
          '<line x1="' + (rhX + 1.6).toFixed(1) + '" y1="' + (rhY - 5).toFixed(1) + '" x2="' + (rhX + 1.6).toFixed(1) + '" y2="' + (rhY + 5).toFixed(1) + '" stroke="#ffffff" stroke-width="1.1" stroke-linecap="round"/>' +
        '</g>'
      );
    }
    // Быстрые кнопки «+ Низ» и «+ Верх» на свободных торцах видимых стен (скрываются в PNG и при печати)
    if (!brushMode3D) {
      function drawWallAddPill(pt3, wKey, tier, lbl, offX) {
        var qp = proj(pt3[0], pt3[1], pt3[2]);
        var pillW = lbl.length * 4.4 + 10;
        var px = Math.max(vbX + pillW / 2 + 2, Math.min(vbX + vbW - pillW / 2 - 2, qp[0] + (offX || 0)));
        var py = Math.max(vbY + 26, Math.min(vbY + vbH - 9, qp[1]));
        var fillC = tier === "up" ? "#fdf4e8" : "#f0fdf4";
        var strkC = tier === "up" ? "#c48035" : "#2f855a";
        var txtC = tier === "up" ? "#9a5b32" : "#166534";
        out.push(
          '<g class="k3d-sel-overlay k3d-svg-add-btn" data-k3d-add-wall="' + wKey + '" data-k3d-add-tier="' + tier + '" pointer-events="all">' +
            '<title>Добавить модуль (' + (tier === "up" ? "верх" : "низ") + ', стена ' + wallLabelRu(wKey) + ')</title>' +
            '<rect x="' + (px - pillW / 2).toFixed(1) + '" y="' + (py - 7).toFixed(1) + '" width="' + pillW.toFixed(1) + '" height="14" rx="7" fill="' + fillC + '" stroke="' + strkC + '" stroke-width="1.1"/>' +
            '<text x="' + px.toFixed(1) + '" y="' + (py + 2.7).toFixed(1) + '" font-size="6.4" font-weight="800" text-anchor="middle" fill="' + txtC + '">' + lbl + '</text>' +
          '</g>'
        );
      }
      var hasFreeEndA = !lay.isU && !(lay.isL && camFlip);
      if (!lay.isL) {
        var aOutX = eX + aDir * 140;
        drawWallAddPill([aOutX, D_LOW * 0.55, hi.hLow * 0.48], "A", "low", "+ Низ", aDir * 10);
        if ((kObj && kObj.appliances && kObj.appliances.upperMode) !== "none") {
          drawWallAddPill([aOutX, D_UP * 0.55, hi.zUpBot + hi.upH * 0.5], "A", "up", "+ Верх", aDir * 10);
        }
      } else {
        if (!camFlip && lay.wallB) {
          var bxEnd = mapBX(D_LOW * 0.5);
          var upEndB = mapBX(D_UP * 0.5);
          drawWallAddPill([bxEnd, wB + 120, hi.hLow * 0.48], "B", "low", "+ Низ Б", 0);
          if (hi.upH >= 200) drawWallAddPill([upEndB, wB + 120, hi.zUpBot + hi.upH * 0.5], "B", "up", "+ Верх Б", 0);
        } else if (camFlip && lay.isU && lay.wallC) {
          var cxEnd = mapCX(D_LOW * 0.5);
          var upEndC = mapCX(D_UP * 0.5);
          drawWallAddPill([cxEnd, wC + 120, hi.hLow * 0.48], "C", "low", "+ Низ В", 0);
          if (hi.upH >= 200) drawWallAddPill([upEndC, wC + 120, hi.zUpBot + hi.upH * 0.5], "C", "up", "+ Верх В", 0);
        }
        if (hasFreeEndA) {
          drawWallAddPill([eX + aDir * 120, D_LOW * 0.5, hi.hLow * 0.48], "A", "low", "+ Низ А", aDir * 8);
          if (hi.upH >= 200 && (kObj && kObj.appliances && kObj.appliances.upperMode) !== "none") {
            drawWallAddPill([eX + aDir * 120, D_UP * 0.5, hi.zUpBot + hi.upH * 0.5], "A", "up", "+ Верх А", aDir * 8);
          }
        }
      }
    }
    var tFill1 = night3D ? "#f8fafc" : "#0f172a";
    var tFill2 = night3D ? "#94a3b8" : "#475569";
    var nightBgRect = night3D ? ('<rect x="' + vbX.toFixed(1) + '" y="' + vbY.toFixed(1) + '" width="' + vbW.toFixed(1) + '" height="' + vbH.toFixed(1) + '" fill="#181c24" rx="6"/>') : '';
    var title3DSvg = useTwoLines3D
      ? ('<text x="' + (vbX + 4).toFixed(1) + '" y="' + (vbY + 11).toFixed(1) + '" font-size="' + titleFs1.toFixed(1) + '" font-weight="700" fill="' + tFill1 + '">' + title3DMain + '</text>' +
         '<text x="' + (vbX + 4).toFixed(1) + '" y="' + (vbY + 21).toFixed(1) + '" font-size="' + titleFs2.toFixed(1) + '" font-weight="600" fill="' + tFill2 + '">' + title3DSub + '</text>')
      : ('<text x="' + (vbX + 4).toFixed(1) + '" y="' + (vbY + 12).toFixed(1) + '" font-size="' + titleFs1.toFixed(1) + '" font-weight="700" fill="' + tFill1 + '">' + title3DFull + '</text>');
    document.getElementById("kSvg3DBox").innerHTML =
      '<svg viewBox="' + vbX.toFixed(1) + ' ' + vbY.toFixed(1) + ' ' + vbW.toFixed(1) + ' ' + vbH.toFixed(1) + '" width="' + dispW + '" height="' + dispH + '" style="width:100%;max-width:' + Math.max(680, dispW) + 'px;height:auto;" xmlns="http://www.w3.org/2000/svg">' + woodDefs3D +
      nightBgRect + title3DSvg +
      out.join("") + '</svg>';
  }

  function populate3DColorSelects() {
    var baseOpts = KITCHEN_3D_COLOR_KEYS.map(function(ck) {
      return '<option value="' + ck + '">' + esc(KITCHEN_3D_COLORS[ck].name) + '</option>';
    }).join("");
    ["c3dLower", "c3dUpper"].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = baseOpts;
    });
    var autoMap = {
      c3dFridgeUp: "Как верх (авто)",
      c3dAntresol: "Как верх (авто)",
      c3dPenal: "Как низ (авто)",
      c3dFalsh: "В цвет зоны (авто)",
      c3dFalshFridge: "Как шкаф над ХЛ / фальш (авто)",
      c3dFalshPenal: "Как пенал / фальш (авто)",
      c3dPlinth: "В цвет низа (авто)",
      c3dPlinthPenal: "Как цоколь / пенал (авто)"
    };
    Object.keys(autoMap).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.innerHTML = '<option value="auto">' + autoMap[id] + '</option>' + baseOpts;
    });
    var elCt = document.getElementById("c3dCounter");
    if (elCt) {
      elCt.innerHTML = KITCHEN_3D_COUNTER_KEYS.map(function(ck) {
        return '<option value="' + ck + '">' + esc(KITCHEN_3D_COUNTER_COLORS[ck].name) + '</option>';
      }).join("");
    }
    var elAp = document.getElementById("c3dApron");
    if (elAp) {
      elAp.innerHTML = KITCHEN_3D_APRON_KEYS.map(function(ak) {
        return '<option value="' + ak + '">' + esc(KITCHEN_3D_APRON_COLORS[ak].name) + '</option>';
      }).join("");
    }
  }

  function renderKitchen3DColorsUI(k) {
    var c = normalizeColors3D(k && k.colors3d);
    var mapIds = {
      c3dLower: c.lower, c3dUpper: c.upper, c3dFridgeUp: c.fridgeUp, c3dAntresol: c.antresol,
      c3dPenal: c.penal, c3dFalsh: c.falsh, c3dFalshFridge: c.falshFridge, c3dFalshPenal: c.falshPenal, c3dPlinth: c.plinth, c3dPlinthPenal: c.plinthPenal,
      c3dCounter: c.counter, c3dApron: c.apron
    };
    Object.keys(mapIds).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = mapIds[id];
    });

    var rotBtn = document.getElementById("k3DRotateBtn");
    if (rotBtn) {
      var flipped = !!(k && k.cam3dFlip);
      rotBtn.classList.toggle("active", flipped);
      rotBtn.textContent = flipped ? "↻ Ракурс 2" : "↻ Повернуть 3D";
    }

    // Бейдж аккордеона в шаге 3
    var badge = document.getElementById("kColors3DBadge");
    if (badge) {
      var lKey = resolveColor3DKey(k, "lower");
      var uKey = resolveColor3DKey(k, "upper");
      var fuKey = c.fridgeUp !== "auto" ? c.fridgeUp : null;
      var fKey = c.falsh !== "auto" ? c.falsh : null;
      var dotSwatches = [getColor3DMeta(lKey).swatch];
      if (uKey !== lKey) dotSwatches.push(getColor3DMeta(uKey).swatch);
      if (fuKey && fuKey !== uKey && fuKey !== lKey) dotSwatches.push(getColor3DMeta(fuKey).swatch);
      if (c.counter !== "auto") dotSwatches.push(KITCHEN_3D_COUNTER_COLORS[c.counter].swatch);
      var dotsHtml = '<span class="k3d-badge-dots">' + dotSwatches.map(function(sw) {
        return '<i class="k3d-dot" style="background:' + sw + ';"></i>';
      }).join("") + '</span> ';
      var txtParts = [getColor3DMeta(lKey).name];
      if (uKey !== lKey) txtParts.push(getColor3DMeta(uKey).name);
      if (fuKey && fuKey !== uKey) txtParts.push("над ХЛ: " + getColor3DMeta(fuKey).name);
      if (fKey && fKey !== uKey && fKey !== lKey) txtParts.push("фальш: " + getColor3DMeta(fKey).name);
      if (c.counter !== "auto") txtParts.push("стол.: " + KITCHEN_3D_COUNTER_COLORS[c.counter].name);
      if (c.apron !== "auto") txtParts.push("фарт.: " + KITCHEN_3D_APRON_COLORS[c.apron].name);
      var isCustom = (lKey !== "white" || uKey !== "white" || c.fridgeUp !== "auto" || c.antresol !== "auto" || c.penal !== "auto" || c.falsh !== "auto" || c.falshFridge !== "auto" || c.falshPenal !== "auto" || c.plinth !== "auto" || c.plinthPenal !== "auto" || c.counter !== "auto" || c.apron !== "auto");
      badge.innerHTML = dotsHtml + esc(txtParts.join(" / "));
      badge.className = "acc-badge" + (isCustom ? " on" : "");
    }

    // Быстрая панель выбора цвета прямо над 3D-аксонометрией
    var zBox = document.getElementById("k3DZoneTabs");
    var sBox = document.getElementById("k3DSwatches");
    if (!zBox || !sBox) return;

    var ctSwatch = (KITCHEN_3D_COUNTER_COLORS[c.counter] || KITCHEN_3D_COUNTER_COLORS.auto).swatch;
    var apSwatch = c.apron === "match_counter" ? ctSwatch : (KITCHEN_3D_APRON_COLORS[c.apron] || KITCHEN_3D_APRON_COLORS.auto).swatch;
    var zones = [
      { key: "all",      label: "Вся кухня",     sw: getColor3DMeta(resolveColor3DKey(k, "lower")).swatch },
      { key: "lower",    label: "Низ",           sw: getColor3DMeta(resolveColor3DKey(k, "lower")).swatch },
      { key: "upper",    label: "Верх",          sw: getColor3DMeta(resolveColor3DKey(k, "upper")).swatch },
      { key: "fridgeUp", label: "Над ХЛ",        sw: getColor3DMeta(resolveColor3DKey(k, "fridgeUp")).swatch },
      { key: "antresol", label: "Антресоль",     sw: getColor3DMeta(resolveColor3DKey(k, "antresol")).swatch },
      { key: "penal",    label: "Пеналы",        sw: getColor3DMeta(resolveColor3DKey(k, "penal")).swatch },
      { key: "falsh",       label: "Фальш-панели",  sw: getColor3DMeta(resolveColor3DKey(k, "falsh", "upper")).swatch },
      { key: "falshFridge", label: "Планка над ХЛ", sw: getColor3DMeta(resolveColor3DKey(k, "falshFridge")).swatch },
      { key: "falshPenal",  label: "Планка пенал",  sw: getColor3DMeta(resolveColor3DKey(k, "falshPenal")).swatch },
      { key: "plinth",      label: "Цоколь",        sw: getColor3DMeta(resolveColor3DKey(k, "plinth", "lower")).swatch },
      { key: "plinthPenal", label: "Цоколь пенала", sw: getColor3DMeta(resolveColor3DKey(k, "plinthPenal")).swatch },
      { key: "counter",  label: "Столешница",    sw: ctSwatch },
      { key: "apron",    label: "Фартук",        sw: apSwatch }
    ];
    zBox.innerHTML = zones.map(function(z) {
      var actCls = (active3DColorZone === z.key) ? " active" : "";
      return '<button class="k3d-zone-btn' + actCls + '" type="button" data-c3d-zone="' + z.key + '"><i class="k3d-dot" style="background:' + z.sw + ';"></i>' + z.label + '</button>';
    }).join("");

    var swHtml = "";
    if (active3DColorZone === "counter") {
      swHtml = KITCHEN_3D_COUNTER_KEYS.map(function(ck) {
        var ci = KITCHEN_3D_COUNTER_COLORS[ck];
        var isAct = (c.counter === ck);
        return '<button class="k3d-swatch-btn' + (isAct ? " active" : "") + '" type="button" data-c3d-val="' + ck + '"><i class="k3d-sw" style="background:' + ci.swatch + ';"></i>' + esc(ci.name) + '</button>';
      }).join("");
    } else if (active3DColorZone === "apron") {
      swHtml = KITCHEN_3D_APRON_KEYS.map(function(ak) {
        var ai = KITCHEN_3D_APRON_COLORS[ak];
        var isAct = (c.apron === ak);
        return '<button class="k3d-swatch-btn' + (isAct ? " active" : "") + '" type="button" data-c3d-val="' + ak + '"><i class="k3d-sw" style="background:' + ai.swatch + ';"></i>' + esc(ai.name) + '</button>';
      }).join("");
    } else {
      var curZoneVal;
      if (active3DColorZone === "all") {
        curZoneVal = (c.lower === c.upper && c.fridgeUp === "auto" && c.antresol === "auto" && c.penal === "auto" && c.falsh === "auto" && c.falshFridge === "auto" && c.falshPenal === "auto" && c.plinth === "auto" && c.plinthPenal === "auto") ? c.lower : "";
      } else {
        curZoneVal = c[active3DColorZone] || "auto";
      }
      if (["fridgeUp", "antresol", "penal", "falsh", "falshFridge", "falshPenal", "plinth", "plinthPenal"].indexOf(active3DColorZone) >= 0) {
        swHtml += '<button class="k3d-swatch-btn' + (curZoneVal === "auto" ? " active" : "") + '" type="button" data-c3d-val="auto">Авто</button>';
      }
      swHtml += KITCHEN_3D_COLOR_KEYS.map(function(ck) {
        var ci = KITCHEN_3D_COLORS[ck];
        var isAct = (curZoneVal === ck);
        return '<button class="k3d-swatch-btn' + (isAct ? " active" : "") + '" type="button" data-c3d-val="' + ck + '"><i class="k3d-sw" style="background:' + ci.swatch + ';"></i>' + esc(ci.name) + '</button>';
      }).join("");
      var hexVal = isValidHexColor(curZoneVal) ? curZoneVal : "#c48035";
      swHtml += '<label class="k3d-swatch-btn k3d-hex-pick' + (isValidHexColor(curZoneVal) ? " active" : "") + '" title="Выбрать любой свой цвет (HEX)"><input type="color" id="k3DCustomHex" value="' + hexVal + '"><span>Свой цвет</span></label>';
    }
    sBox.innerHTML = swHtml;

    // Синхронизация кнопок цвета фурнитуры (Gola / ручки) и дизайн-пресетов
    var hfBox = document.getElementById("k3DHandleSwatches");
    if (hfBox) {
      hfBox.querySelectorAll("[data-k3d-handle]").forEach(function(b) {
        b.classList.toggle("active", b.getAttribute("data-k3d-handle") === (c.handleFinish || "black"));
      });
    }
  }
