/* =====================================================================
   MebelApp — js/isometric-3d.js (v54 modular: 3D-аксонометрия SVG)
   Общий изометрический движок 3D-рендера для Шкафов, Тумб, Прихожей и Гардеробной.
   Поддерживает поворот ракурса (↻ 3D) и режим «Открыть / Закрыть фасады».
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var iso3DViewState = {
    wardrobe: { flip: false, openDoors: false },
    cabinet:  { flip: false, openDoors: false },
    hallway:  { flip: false, openDoors: false },
    dressing: { flip: false, openDoors: false }
  };

  function isoPaletteForMat(matKey) {
    var k = String(matKey || "uvadrev_plain");
    if (k === "uvadrev_wood")  return { top: "#e4c496", front: "#d4ae7a", side: "#b78d56", stroke: "#5c3d1e", seam: "#7c552b", wood: true };
    if (k === "egger_wood")    return { top: "#d8b484", front: "#c49b68", side: "#a67d4b", stroke: "#4a2f15", seam: "#6b4723", wood: true };
    if (k === "egger_plain")   return { top: "#f8fafc", front: "#eef1f5", side: "#d5dce5", stroke: "#334155", seam: "#64748b" };
    if (k === "film_plain")    return { top: "#f5f1ea", front: "#ebe5db", side: "#d4cbbd", stroke: "#443d35", seam: "#786d60" };
    if (k === "film_milled")   return { top: "#f3ede3", front: "#e8dfd2", side: "#cfc3b2", stroke: "#443d35", seam: "#786d60", milled: true };
    if (k === "enamel_plain")  return { top: "#ffffff", front: "#f8f9fb", side: "#e2e6ed", stroke: "#1e293b", seam: "#64748b" };
    if (k === "enamel_milled") return { top: "#ffffff", front: "#f5f6f8", side: "#dce1e9", stroke: "#1e293b", seam: "#64748b", milled: true };
    if (k === "glass_plain")   return { top: "#e0f2fe", front: "rgba(186,230,253,0.48)", side: "rgba(125,211,252,0.42)", stroke: "#1e293b", seam: "#0284c7", glass: true };
    if (k === "glass_rib")     return { top: "#fef3c7", front: "rgba(253,230,138,0.52)", side: "rgba(252,211,77,0.42)", stroke: "#1e293b", seam: "#b45309", glass: true, rib: true };
    if (k === "mirror_sliding")return { top: "#e2e8f0", front: "#dbeafe", side: "#bfdbfe", stroke: "#1e293b", seam: "#3b82f6", mirror: true };
    if (k === "skif38" || k === "stone") return { top: "#e2e8f0", front: "#cbd5e1", side: "#94a3b8", stroke: "#334155", seam: "#64748b" };
    if (k.indexOf("compact12") === 0)    return { top: "#334155", front: "#1e293b", side: "#0f172a", stroke: "#0f172a", seam: "#475569" };
    return { top: "#faf8f5", front: "#f1ede7", side: "#dcd5ca", stroke: "#475569", seam: "#78716c" };
  }

  function createIsoEngine(maxW, maxH, maxD, flip) {
    // x: ширина [0..maxW], y: глубина [0..maxD] (0 = задняя стена, maxD = фасад), z: высота [0..maxH] (0 = пол)
    var cosA = 0.86;
    var sinA = 0.34;
    var depthK = 0.56;
    var dir = flip ? -1 : 1;

    function rawProj(x, y, z) {
      var rx = flip ? (maxW - x) : x;
      var sx = rx * cosA - y * depthK * cosA * dir;
      var sy = -z + rx * (sinA * 0.36) + y * depthK * sinA;
      return [sx, sy];
    }

    // Авто-расчёт bounding box
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    [0, maxW].forEach(function(x) {
      [0, maxD].forEach(function(y) {
        [0, maxH].forEach(function(z) {
          var p = rawProj(x, y, z);
          if (p[0] < minX) minX = p[0];
          if (p[0] > maxX) maxX = p[0];
          if (p[1] < minY) minY = p[1];
          if (p[1] > maxY) maxY = p[1];
        });
      });
    });

    var svgW = 540;
    var svgH = 380;
    var padX = 54, padTop = 38, padBot = 36;
    var sc = Math.min((svgW - padX * 2) / Math.max(100, maxX - minX), (svgH - padTop - padBot) / Math.max(100, maxY - minY));
    var offX = (svgW - (maxX - minX) * sc) / 2 - minX * sc;
    var offY = padTop + ((svgH - padTop - padBot) - (maxY - minY) * sc) / 2 - minY * sc;

    function pt(x, y, z) {
      var p = rawProj(x, y, z);
      return [p[0] * sc + offX, p[1] * sc + offY];
    }
    function poly(pts, fill, stroke, sw, extra) {
      var sPts = pts.map(function(p) { return p[0].toFixed(1) + "," + p[1].toFixed(1); }).join(" ");
      return '<polygon points="' + sPts + '" fill="' + fill + '" stroke="' + (stroke || "none") + '" stroke-width="' + (sw || 0.8) + '"' + (extra ? (" " + extra) : "") + '/>';
    }
    function line(p1, p2, stroke, sw, dash) {
      return '<line x1="' + p1[0].toFixed(1) + '" y1="' + p1[1].toFixed(1) + '" x2="' + p2[0].toFixed(1) + '" y2="' + p2[1].toFixed(1) + '" stroke="' + stroke + '" stroke-width="' + (sw || 1) + '"' + (dash ? (' stroke-dasharray="' + dash + '"') : '') + '/>';
    }
    function box(buf, x, y, z, dx, dy, dz, pal, sw) {
      sw = sw || 0.85;
      var p000 = pt(x, y, z), p100 = pt(x + dx, y, z);
      var p010 = pt(x, y + dy, z), p110 = pt(x + dx, y + dy, z);
      var p001 = pt(x, y, z + dz), p101 = pt(x + dx, y, z + dz);
      var p011 = pt(x, y + dy, z + dz), p111 = pt(x + dx, y + dy, z + dz);
      // Видимая боковина зависит от flip
      if (!flip) {
        buf.push(poly([p100, p110, p111, p101], pal.side, pal.stroke, sw));
      } else {
        buf.push(poly([p000, p010, p011, p001], pal.side, pal.stroke, sw));
      }
      // Верхняя грань
      buf.push(poly([p001, p101, p111, p011], pal.top, pal.stroke, sw));
      // Лицевая грань (y = y + dy)
      buf.push(poly([p010, p110, p111, p011], pal.front, pal.stroke, sw));
    }
    function frontFace(buf, x, y, z, dx, dz, pal, opts) {
      opts = opts || {};
      var p0 = pt(x, y, z), p1 = pt(x + dx, y, z), p2 = pt(x + dx, y, z + dz), p3 = pt(x, y, z + dz);
      var fill = opts.fill || pal.front;
      var stroke = opts.stroke || pal.stroke;
      buf.push(poly([p0, p1, p2, p3], fill, stroke, opts.sw || 0.95));
      if (pal.milled && dx >= 180 && dz >= 180) {
        var ins = Math.min(48, dx * 0.14, dz * 0.12);
        var m0 = pt(x + ins, y, z + ins), m1 = pt(x + dx - ins, y, z + ins), m2 = pt(x + dx - ins, y, z + dz - ins), m3 = pt(x + ins, y, z + dz - ins);
        buf.push(poly([m0, m1, m2, m3], "none", pal.seam, 0.7));
      }
      if (pal.mirror && dx >= 120 && dz >= 120) {
        buf.push(line(pt(x + dx * 0.18, y, z + dz * 0.78), pt(x + dx * 0.52, y, z + dz * 0.92), "rgba(255,255,255,0.8)", 2.2));
        buf.push(line(pt(x + dx * 0.25, y, z + dz * 0.58), pt(x + dx * 0.72, y, z + dz * 0.80), "rgba(255,255,255,0.55)", 1.5));
      }
      if (pal.rib && dx >= 80) {
        var steps = Math.max(3, Math.min(10, Math.round(dx / 70)));
        for (var ri = 1; ri < steps; ri++) {
          var rx = x + (dx * ri) / steps;
          buf.push(line(pt(rx, y, z + 10), pt(rx, y, z + dz - 10), "rgba(180,83,9,0.28)", 0.6));
        }
      }
      if (pal.glass && !pal.rib) {
        buf.push(line(pt(x + dx * 0.15, y, z + dz * 0.72), pt(x + dx * 0.48, y, z + dz * 0.88), "rgba(255,255,255,0.75)", 1.8));
      }
    }

    return { svgW: svgW, svgH: svgH, sc: sc, pt: pt, poly: poly, line: line, box: box, frontFace: frontFace };
  }

  /* =====================================================================
     3D-АКСОНОМЕТРИЯ ШКАФА (renderWardrobe3DSvg)
     ===================================================================== */
  function renderWardrobe3DSvg(w, res, boxId) {
    var el = document.getElementById(boxId || "wSvg3D");
    if (!el || !res || !res.geo) return;
    var g = res.geo;
    var st = iso3DViewState.wardrobe;
    var flip = !!st.flip;
    var openDoors = !!st.openDoors;
    var W = g.W, H = res.effH, D = g.D;
    var iso = createIsoEngine(W, H, D, flip);
    var bodyPal = isoPaletteForMat(w.bodyMat);
    var facPal = isoPaletteForMat(w.sameColor ? w.bodyMat : w.facadeMat);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    // Мягкая тень на полу
    var sh0 = iso.pt(-20, -10, 0), sh1 = iso.pt(W + 30, -10, 0), sh2 = iso.pt(W + 30, D + 55, 0), sh3 = iso.pt(-20, D + 55, 0);
    s.push(iso.poly([sh0, sh1, sh2, sh3], "rgba(15,23,42,0.06)", "none", 0));

    var baseZ = g.hasPlinth ? g.plinthH : 0;
    // Цоколь
    if (g.hasPlinth && g.plinthH > 0) {
      iso.box(s, 0, 0, 0, W, Math.max(80, D - 40), g.plinthH, { top: bodyPal.top, front: bodyPal.side, side: bodyPal.side, stroke: bodyPal.stroke }, 0.8);
    }

    // Задняя стенка и боковины корпуса (внутреннее пространство)
    var mainTopZ = baseZ + g.mainH;
    var showInner = openDoors || !!facPal.glass;
    if (showInner) {
      // Внутренний задний фон
      var b0 = iso.pt(0, 10, baseZ), b1 = iso.pt(W, 10, baseZ), b2 = iso.pt(W, 10, H), b3 = iso.pt(0, 10, H);
      s.push(iso.poly([b0, b1, b2, b3], "#f8fafc", bodyPal.stroke, 0.7));
      // Верхняя крышка и видимая внешняя боковина
      if (!flip) {
        s.push(iso.poly([iso.pt(W, 0, baseZ), iso.pt(W, D, baseZ), iso.pt(W, D, H), iso.pt(W, 0, H)], bodyPal.side, bodyPal.stroke, 0.9));
      } else {
        s.push(iso.poly([iso.pt(0, 0, baseZ), iso.pt(0, D, baseZ), iso.pt(0, D, H), iso.pt(0, 0, H)], bodyPal.side, bodyPal.stroke, 0.9));
      }
      s.push(iso.poly([iso.pt(0, 0, H), iso.pt(W, 0, H), iso.pt(W, D, H), iso.pt(0, D, H)], bodyPal.top, bodyPal.stroke, 0.9));

      // Внутреннее наполнение по секциям (перегородки, полки, штанги, ящики)
      var secList = g.secPlan || [];
      secList.forEach(function(sp, idx) {
        var sx = sp.xMm, sw = sp.wMm;
        // Левая стенка секции
        if (idx === 0 || idx > 0) {
          var wx = sx;
          s.push(iso.poly([iso.pt(wx, 12, baseZ), iso.pt(wx, D - 18, baseZ), iso.pt(wx, D - 18, mainTopZ), iso.pt(wx, 12, mainTopZ)], bodyPal.side, bodyPal.stroke, 0.7));
        }
        var zc = sp.zones || computeSectionZones(Math.max(200, g.mainH - 32), sp.rods, sp.shelves, sp.shelfPos, (sp.dBall || 0) + (sp.dFirmax || 0), (sp.dFirmax || 0) > 0 ? "firmax" : "ball", { clearW: sp.clearW, drawersPerRow: sp.drawersPerRow, shelvesUnderDrawers: sp.shelvesUnderDrawers });
        var innerBase = baseZ + 16;
        // Полки
        (zc.shelfItems || []).forEach(function(sh) {
          var sz = innerBase + sh.z;
          s.push(iso.poly([iso.pt(sx + 10, 14, sz), iso.pt(sx + sw - 10, 14, sz), iso.pt(sx + sw - 10, D - 24, sz), iso.pt(sx + 10, D - 24, sz)], bodyPal.top, bodyPal.stroke, 0.65));
        });
        // Штанги
        (zc.rodsZ || []).forEach(function(rz) {
          var zPos = innerBase + rz;
          s.push(iso.line(iso.pt(sx + 14, D * 0.52, zPos), iso.pt(sx + sw - 14, D * 0.52, zPos), "#475569", 2.4));
        });
        // Ящики
        (zc.drawers || []).forEach(function(dr) {
          var cols = dr.colsInRow || 1;
          var colW = (sw - 24) / cols;
          var dx = sx + 12 + (dr.col || 0) * colW;
          var dz0 = innerBase + dr.z0;
          var dH = Math.max(40, dr.z1 - dr.z0 - 6);
          var drPal = { top: "#fdf2f8", front: dr.kind === "ball" ? "#e0f2fe" : "#fce7f3", side: "#f5d0fe", stroke: dr.kind === "ball" ? "#0369a1" : "#9d174d" };
          iso.box(s, dx + 2, D - 260, dz0, Math.max(40, colW - 4), 236, dH, drPal, 0.65);
        });
      });
      // Горизонтальная перегородка антресоли
      if (g.hasAnt) {
        s.push(iso.poly([iso.pt(0, 10, mainTopZ), iso.pt(W, 10, mainTopZ), iso.pt(W, D - 10, mainTopZ), iso.pt(0, D - 10, mainTopZ)], bodyPal.top, bodyPal.stroke, 0.9));
      }
    } else {
      // Закрытый корпус целиком
      iso.box(s, 0, 0, baseZ, W, D - 18, H - baseZ, bodyPal, 0.95);
    }

    // Фасады (если не полностью открыты, или полупрозрачный контур в режиме «Открыть»)
    var doorCount = Math.max(1, g.doors || 2);
    var isSliding = (w.doorKind === "sliding");
    var doorW = W / doorCount;
    if (!openDoors) {
      if (isSliding) {
        for (var di = 0; di < doorCount; di++) {
          var trackY = D - ((di % 2 === 0) ? 4 : 24);
          var dx0 = di * doorW;
          iso.frontFace(s, dx0 + 3, trackY, baseZ + 4, doorW - 6, g.mainH - 8, facPal, { sw: 1.0 });
          // Вертикальные профили купе
          s.push(iso.line(iso.pt(dx0 + 3, trackY, baseZ + 4), iso.pt(dx0 + 3, trackY, mainTopZ - 4), "#475569", 1.8));
          s.push(iso.line(iso.pt(dx0 + doorW - 3, trackY, baseZ + 4), iso.pt(dx0 + doorW - 3, trackY, mainTopZ - 4), "#475569", 1.8));
        }
        // Направляющая сверху/снизу
        s.push(iso.line(iso.pt(0, D - 2, baseZ + 2), iso.pt(W, D - 2, baseZ + 2), "#64748b", 1.4));
        s.push(iso.line(iso.pt(0, D - 2, mainTopZ - 2), iso.pt(W, D - 2, mainTopZ - 2), "#64748b", 1.4));
      } else {
        for (var hi = 0; hi < doorCount; hi++) {
          var hx0 = hi * doorW;
          iso.frontFace(s, hx0 + 3, D, baseZ + 3, doorW - 6, g.mainH - 6, facPal, { sw: 0.95 });
          // Вертикальная ручка
          var handleX = (hi % 2 === 0) ? (hx0 + doorW - 34) : (hx0 + 34);
          var handleZ0 = baseZ + Math.min(g.mainH * 0.48, 920);
          var handleZ1 = handleZ0 + Math.min(260, g.mainH * 0.16);
          s.push(iso.line(iso.pt(handleX, D + 2, handleZ0), iso.pt(handleX, D + 2, handleZ1), "#334155", 1.7));
        }
      }
      if (g.hasAnt) {
        for (var ai = 0; ai < doorCount; ai++) {
          var ax0 = ai * doorW;
          iso.frontFace(s, ax0 + 3, D, mainTopZ + 3, doorW - 6, g.antH - 6, facPal, { sw: 0.9 });
        }
      }
    } else {
      // В режиме «Открыть фасады» рисуем деликатный пунктирный контур границ дверей
      s.push(iso.poly([iso.pt(0, D, baseZ), iso.pt(W, D, baseZ), iso.pt(W, D, H), iso.pt(0, D, H)], "none", "#c48035", 1.1, 'stroke-dasharray="5,4"'));
    }

    // Размерные линии 3D
    var pBL = iso.pt(0, D, 0), pBR = iso.pt(W, D, 0);
    s.push(iso.line([pBL[0], pBL[1] + 12], [pBR[0], pBR[1] + 12], "#334155", 0.9));
    s.push('<text x="' + ((pBL[0] + pBR[0]) / 2).toFixed(1) + '" y="' + ((pBL[1] + pBR[1]) / 2 + 23).toFixed(1) + '" font-size="10.5" font-weight="800" text-anchor="middle" fill="#0f172a">' + W + ' мм</text>');
    var pSideTop = flip ? iso.pt(0, 0, H) : iso.pt(W, 0, H);
    var pSideBot = flip ? iso.pt(0, 0, 0) : iso.pt(W, 0, 0);
    var hLblX = pSideTop[0] + (flip ? -24 : 24);
    s.push(iso.line([pSideTop[0] + (flip ? -8 : 8), pSideTop[1]], [pSideBot[0] + (flip ? -8 : 8), pSideBot[1]], "#334155", 0.9));
    s.push('<text x="' + hLblX.toFixed(1) + '" y="' + ((pSideTop[1] + pSideBot[1]) / 2 + 4).toFixed(1) + '" font-size="10" font-weight="800" text-anchor="middle" fill="#0f172a">' + H + '</text>');

    var modeCaption = (isSliding ? "Купе" : "Распашной") + (g.hasAnt ? (" · антр. " + g.antH) : "") + (openDoors ? " · открыт (внутри)" : " · закрыт");
    s.push('<text x="16" y="18" font-size="11" font-weight="800" fill="#0f172a">3D-аксонометрия шкафа: ' + W + '×' + H + '×' + D + ' мм</text>');
    s.push('<text x="16" y="31" font-size="9.5" fill="#64748b">' + esc(modeCaption) + ' · ' + esc(getWardrobeMatRu(w.bodyMat)) + (w.sameColor ? '' : (' / ' + esc(getWardrobeMatRu(w.facadeMat)))) + '</text>');
    s.push('</svg>');
    el.innerHTML = s.join("");
  }

  /* =====================================================================
     3D-АКСОНОМЕТРИЯ ТУМБЫ (renderCabinet3DSvg)
     ===================================================================== */
  function renderCabinet3DSvg(c, res, boxId) {
    var el = document.getElementById(boxId || "cSvg3D");
    if (!el || !res || !res.geo) return;
    var g = res.geo;
    var st = iso3DViewState.cabinet;
    var flip = !!st.flip;
    var openDoors = !!st.openDoors;
    var W = g.W, D = g.D;
    var floatLift = (c.mountType === "wall") ? 180 : 0;
    var totalH = g.totalH + floatLift;
    var iso = createIsoEngine(W, Math.max(totalH, 520), D, flip);
    var bodyPal = isoPaletteForMat(c.bodyMat);
    var facPal = isoPaletteForMat(c.sameColor ? c.bodyMat : c.facadeMat);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    // Тень на полу
    var sh0 = iso.pt(-20, -10, 0), sh1 = iso.pt(W + 30, -10, 0), sh2 = iso.pt(W + 30, D + 45, 0), sh3 = iso.pt(-20, D + 45, 0);
    s.push(iso.poly([sh0, sh1, sh2, sh3], c.mountType === "wall" ? "rgba(15,23,42,0.09)" : "rgba(15,23,42,0.06)", "none", 0));

    var bodyZ0 = floatLift + g.baseH;
    var bodyZ1 = bodyZ0 + g.H;

    // Цоколь или ножки
    if (g.hasPlinth && g.plinthH > 0) {
      iso.box(s, 0, 0, 0, W, Math.max(80, D - 35), g.plinthH, { top: bodyPal.top, front: bodyPal.side, side: bodyPal.side, stroke: bodyPal.stroke }, 0.8);
    } else if (c.mountType === "legs" && g.baseH > 0) {
      var legCnt = W >= 1500 ? 3 : 2;
      for (var li = 0; li < legCnt; li++) {
        var lx = (li === 0) ? 35 : (li === legCnt - 1 ? W - 60 : W / 2 - 12);
        iso.box(s, lx, 35, 0, 24, 24, g.baseH, { top: "#64748b", front: "#334155", side: "#1e293b", stroke: "#0f172a" }, 0.7);
        iso.box(s, lx, D - 60, 0, 24, 24, g.baseH, { top: "#64748b", front: "#334155", side: "#1e293b", stroke: "#0f172a" }, 0.7);
      }
    }

    // Подсветка снизу (для подвесной тумбы)
    if (c.backlight && c.mountType === "wall") {
      s.push(iso.line(iso.pt(20, D - 30, bodyZ0 - 8), iso.pt(W - 20, D - 30, bodyZ0 - 8), "#f59e0b", 3.5));
    }

    // Корпус тумбы
    iso.box(s, 0, 0, bodyZ0, W, D - 18, g.H, bodyPal, 0.95);

    // Секции
    (g.secPlan || []).forEach(function(sp) {
      var sx = sp.xMm, sw = sp.wMm;
      if (sp.type === "open" || openDoors) {
        // Внутренняя ниша (видна при open или openDoors)
        var n0 = iso.pt(sx + 14, 18, bodyZ0 + 14), n1 = iso.pt(sx + sw - 14, 18, bodyZ0 + 14), n2 = iso.pt(sx + sw - 14, 18, bodyZ1 - 14), n3 = iso.pt(sx + 14, 18, bodyZ1 - 14);
        s.push(iso.poly([n0, n1, n2, n3], "#f8fafc", bodyPal.stroke, 0.75));
        if (sp.type === "open" && c.backlight) {
          s.push(iso.line(iso.pt(sx + 18, D - 28, bodyZ1 - 24), iso.pt(sx + sw - 18, D - 28, bodyZ1 - 24), "#f59e0b", 2.6));
        }
        var shCnt = sp.shelves || (sp.type === "hinged" ? 1 : 0);
        for (var si = 1; si <= shCnt; si++) {
          var sz = bodyZ0 + (g.H * si) / (shCnt + 1);
          s.push(iso.poly([iso.pt(sx + 14, 18, sz), iso.pt(sx + sw - 14, 18, sz), iso.pt(sx + sw - 14, D - 22, sz), iso.pt(sx + 14, D - 22, sz)], bodyPal.top, bodyPal.stroke, 0.7));
        }
      }

      if (sp.type === "drawers") {
        var rows = sp.drawers || 1;
        var cols = sp.drawerCols || 1;
        var colW = sw / cols;
        var rowH = g.H / rows;
        var drPal = (facPal.glass) ? bodyPal : facPal;
        for (var ri = 0; ri < rows; ri++) {
          for (var ci = 0; ci < cols; ci++) {
            var dx = sx + ci * colW;
            var dz = bodyZ1 - (ri + 1) * rowH;
            var pullOut = (openDoors && ri === 0) ? 90 : 0;
            if (pullOut > 0) {
              iso.box(s, dx + 14, D - 18, dz + 10, colW - 28, pullOut, rowH - 22, { top: "#f8fafc", front: drPal.front, side: "#e2e8f0", stroke: "#475569" }, 0.7);
            }
            iso.frontFace(s, dx + 3, D + pullOut, dz + 3, colW - 6, rowH - 6, drPal, { sw: 0.9 });
            // Ручка ящика
            var hw = Math.min(colW * 0.34, 140);
            var hz = dz + rowH * 0.74;
            s.push(iso.line(iso.pt(dx + (colW - hw) / 2, D + pullOut + 2, hz), iso.pt(dx + (colW + hw) / 2, D + pullOut + 2, hz), "#334155", 1.6));
          }
        }
      } else if (sp.type === "flap" && !openDoors) {
        iso.frontFace(s, sx + 3, D, bodyZ0 + 3, sw - 6, g.H - 6, facPal, { sw: 0.95 });
        var fhw = Math.min(sw * 0.32, 160);
        s.push(iso.line(iso.pt(sx + (sw - fhw) / 2, D + 2, bodyZ1 - 40), iso.pt(sx + (sw + fhw) / 2, D + 2, bodyZ1 - 40), "#334155", 1.6));
      } else if (sp.type === "hinged" && !openDoors) {
        var dn = sp.doors === 2 ? 2 : 1;
        var dw = sw / dn;
        for (var j = 0; j < dn; j++) {
          var hx = sx + j * dw;
          iso.frontFace(s, hx + 3, D, bodyZ0 + 3, dw - 6, g.H - 6, facPal, { sw: 0.95 });
          var hpx = (dn === 1) ? (hx + dw - 30) : (j === 0 ? hx + dw - 28 : hx + 28);
          s.push(iso.line(iso.pt(hpx, D + 2, bodyZ1 - 40), iso.pt(hpx, D + 2, bodyZ1 - Math.min(130, g.H * 0.38)), "#334155", 1.6));
        }
      }
    });

    // Столешница / накладка сверху
    if (g.counterH > 0) {
      var ctPal = isoPaletteForMat(c.counterType === "ldsp" ? c.bodyMat : c.counterType);
      iso.box(s, -6, 0, bodyZ1, W + 12, D + 14, g.counterH, ctPal, 0.95);
    }

    // Раковина + смеситель (если включён вырез под раковину)
    if (c.sinkCutout) {
      var topZ = bodyZ1 + g.counterH;
      var sinkW = Math.min(W * 0.44, 520), sinkD = Math.min(D * 0.62, 340);
      var sx0 = (W - sinkW) / 2, sy0 = (D - sinkD) / 2 + 12;
      s.push(iso.poly([iso.pt(sx0, sy0, topZ + 4), iso.pt(sx0 + sinkW, sy0, topZ + 4), iso.pt(sx0 + sinkW, sy0 + sinkD, topZ + 4), iso.pt(sx0, sy0 + sinkD, topZ + 4)], "#e0f2fe", "#0284c7", 1.2));
      var fx = W / 2, fy = Math.max(20, sy0 - 22);
      s.push(iso.line(iso.pt(fx, fy, topZ + 2), iso.pt(fx, fy, topZ + 120), "#1e293b", 2.2));
      s.push(iso.line(iso.pt(fx, fy, topZ + 120), iso.pt(fx, fy + 80, topZ + 105), "#1e293b", 2.0));
    }

    // Размеры 3D
    var cBL = iso.pt(0, D, bodyZ0), cBR = iso.pt(W, D, bodyZ0);
    s.push(iso.line([cBL[0], cBL[1] + 14], [cBR[0], cBR[1] + 14], "#334155", 0.9));
    s.push('<text x="' + ((cBL[0] + cBR[0]) / 2).toFixed(1) + '" y="' + ((cBL[1] + cBR[1]) / 2 + 25).toFixed(1) + '" font-size="10.5" font-weight="800" text-anchor="middle" fill="#0f172a">' + W + ' мм</text>');

    s.push('<text x="16" y="18" font-size="11" font-weight="800" fill="#0f172a">3D-аксонометрия тумбы: ' + W + '×' + g.totalH + '×' + D + ' мм</text>');
    s.push('<text x="16" y="31" font-size="9.5" fill="#64748b">' + esc(getCabinetMountLabel(c)) + (openDoors ? ' · открыта' : ' · закрыта') + '</text>');
    s.push('</svg>');
    el.innerHTML = s.join("");
  }
