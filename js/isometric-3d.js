/* =====================================================================
   MebelApp — js/isometric-3d.js (v56 modular: Интерактивное 3D SVG)
   Общий изометрический движок 3D-редактора для Шкафов, Тумб, Прихожей
   и Гардеробной: плавный угол поворота/наклона (в т.ч. drag мышкой),
   размерные линии, смена 3D-цветов/HEX, интерактивный выбор секций.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var iso3DViewState = {
    wardrobe: { flip: false, openDoors: false, yaw: 0, pitch: 22, showDims: false, facadeTint: "", selectedSec: -1 },
    cabinet:  { flip: false, openDoors: false, yaw: 0, pitch: 22, showDims: false, facadeTint: "", selectedSec: -1 },
    hallway:  { flip: false, openDoors: false, yaw: 0, pitch: 22, showDims: false, facadeTint: "", selectedSec: -1 },
    dressing: { flip: false, openDoors: false, yaw: 0, pitch: 22, showDims: false, facadeTint: "", selectedSec: -1 }
  };

  var ISO_3D_TINTS = [
    { key: "",               label: "По мат.",  swatch: "linear-gradient(135deg,#f8fafc,#cbd5e1)" },
    { key: "white",          label: "Белый",    swatch: "#ffffff" },
    { key: "cashmere",       label: "Кашемир",  swatch: "#cfc5b9" },
    { key: "light_wood",     label: "Св. дуб",  swatch: "#d5b17e" },
    { key: "dark_wood",      label: "Тёмн. дуб",swatch: "#5e3d28" },
    { key: "eucalyptus",     label: "Эвкалипт", swatch: "#8ca393" },
    { key: "black",          label: "Графит",   swatch: "#22262e" },
    { key: "mirror_sliding", label: "Зеркало",  swatch: "#dbeafe" }
  ];

  function isoPaletteForMat(matKey, tintOverride) {
    if (tintOverride) {
      if (tintOverride === "mirror_sliding") {
        return { top: "#e2e8f0", front: "#dbeafe", side: "#bfdbfe", stroke: "#1e293b", seam: "#3b82f6", mirror: true };
      }
      if (typeof isValidHexColor === "function" && isValidHexColor(tintOverride) && typeof hexTo3DPal === "function") {
        return hexTo3DPal(tintOverride);
      }
      if (typeof KITCHEN_3D_COLORS !== "undefined" && KITCHEN_3D_COLORS[tintOverride]) {
        var kc = KITCHEN_3D_COLORS[tintOverride];
        return { top: kc.top, front: kc.front, side: kc.side, stroke: kc.stroke, seam: kc.seam, wood: !!kc.wood };
      }
    }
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

  function createIsoEngine(maxW, maxH, maxD, flipOrOpts) {
    var opts = (flipOrOpts && typeof flipOrOpts === "object") ? flipOrOpts : { flip: !!flipOrOpts };
    var flip = !!opts.flip;
    var yawDeg = Math.max(-35, Math.min(35, Number(opts.yaw) || 0));
    var pitchDeg = Math.max(8, Math.min(44, (opts.pitch != null ? Number(opts.pitch) : 22)));
    var dir = flip ? -1 : 1;

    // Плавное изменение ракурса через yaw и pitch (при yaw=0, pitch=22 — классическая изометрия)
    var baseAngle = 24 + yawDeg * dir;
    var yawRad = Math.max(4, Math.min(68, baseAngle)) * Math.PI / 180;
    var pitchRad = pitchDeg * Math.PI / 180;
    var cosA = Math.cos(yawRad);
    var sinY = Math.sin(yawRad);
    var sinP = Math.sin(pitchRad);

    function rawProj(x, y, z) {
      var rx = flip ? (maxW - x) : x;
      var sx = rx * cosA - y * (0.62 * (0.55 + sinY)) * dir;
      var sy = -z + rx * (sinP * 0.34) + y * (0.72 * sinP);
      return [sx, sy];
    }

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
    var padX = 54, padTop = 38, padBot = 38;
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
      if (!flip) {
        buf.push(poly([p100, p110, p111, p101], pal.side, pal.stroke, sw));
      } else {
        buf.push(poly([p000, p010, p011, p001], pal.side, pal.stroke, sw));
      }
      buf.push(poly([p001, p101, p111, p011], pal.top, pal.stroke, sw));
      buf.push(poly([p010, p110, p111, p011], pal.front, pal.stroke, sw));
    }
    function frontFace(buf, x, y, z, dx, dz, pal, optsF) {
      optsF = optsF || {};
      var p0 = pt(x, y, z), p1 = pt(x + dx, y, z), p2 = pt(x + dx, y, z + dz), p3 = pt(x, y, z + dz);
      var fill = optsF.fill || pal.front;
      var stroke = optsF.stroke || pal.stroke;
      buf.push(poly([p0, p1, p2, p3], fill, stroke, optsF.sw || 0.95));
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
     ИНТЕРАКТИВНЫЙ ТУЛБАР И DRAG-TO-ROTATE ДЛЯ 3D ШКАФОВ/ТУМБ/ПРИХОЖЕЙ/ГАРД.
     ===================================================================== */
  var _isoMountedBoxes = {};

  function rerenderIsoMode(modeKey) {
    if (modeKey === "wardrobe" && typeof renderWardrobe3DSvg === "function") {
      renderWardrobe3DSvg(state.curW, calcWardrobe(state.curW), "wSvg3D");
    } else if (modeKey === "cabinet" && typeof renderCabinet3DSvg === "function") {
      renderCabinet3DSvg(state.curC, calcCabinet(state.curC), "cSvg3D");
    } else if (modeKey === "hallway" && typeof renderHallway3DSvg === "function") {
      renderHallway3DSvg(state.curH, calcHallway(state.curH));
    } else if (modeKey === "dressing" && typeof renderDressing3DSvg === "function") {
      renderDressing3DSvg(state.curD, calcDressing(state.curD));
    }
  }

  function applyIsoSecAction(modeKey, act) {
    var st = iso3DViewState[modeKey];
    if (!st || st.selectedSec < 0) return;
    if (modeKey === "wardrobe") {
      var w = normalizeWardrobe(state.curW);
      if (!w.modular) {
        if (act === "shelf") { w.shelves = Math.min(40, (Number(w.shelves) || 0) + 1); renderWardrobe(false); toast("Добавлена полка (" + w.shelves + ")"); return; }
        if (act === "drawer") { w.drawersFirmax = Math.min(20, (Number(w.drawersFirmax) || 0) + 1); renderWardrobe(false); toast("Добавлен ящик Firmax (" + w.drawersFirmax + ")"); return; }
        if (act === "w_minus" || act === "w_plus") {
          w.width = Math.max(400, Math.min(6000, (Number(w.width) || 2000) + (act === "w_plus" ? 50 : -50)));
          renderWardrobe(false); toast("Ширина шкафа: " + w.width + " мм"); return;
        }
      } else if (Array.isArray(w.modules) && w.modules[st.selectedSec]) {
        var mod = w.modules[st.selectedSec];
        if (act === "w_minus" || act === "w_plus") {
          mod.width = Math.max(300, Math.min(1400, (Number(mod.width) || 600) + (act === "w_plus" ? 50 : -50)));
        } else if (act === "shelf") {
          mod.shelves = Math.min(12, (Number(mod.shelves) || 0) + 1);
        } else if (act === "drawer") {
          mod.drawers = Math.min(8, (Number(mod.drawers) || 0) + 1);
        }
        renderWardrobe(true);
      }
    } else if (modeKey === "cabinet") {
      var c = normalizeCabinet(state.curC);
      if (!Array.isArray(c.sections) || !c.sections[st.selectedSec]) return;
      var sec = c.sections[st.selectedSec];
      if (act === "w_minus" || act === "w_plus") {
        sec.width = Math.max(250, Math.min(2400, (Number(sec.width) || 600) + (act === "w_plus" ? 50 : -50)));
      } else if (act === "shelf") {
        sec.shelves = Math.min(6, (Number(sec.shelves) || 0) + 1);
      } else if (act === "drawer") {
        if (sec.type !== "drawers") { sec.type = "drawers"; sec.drawers = 2; }
        else sec.drawers = Math.min(6, (Number(sec.drawers) || 1) + 1);
      }
      renderCabinet(true);
    }
  }

  function syncIso3DToolbar(modeKey, boxEl) {
    if (!boxEl || !boxEl.parentNode) return;
    var st = iso3DViewState[modeKey];
    if (!st) return;
    var barId = boxEl.id + "ProBar";
    var bar = document.getElementById(barId);
    if (!bar) {
      bar = document.createElement("div");
      bar.id = barId;
      bar.className = "iso3d-pro-bar no-print";
      boxEl.insertAdjacentElement("afterend", bar);

      bar.addEventListener("input", function(e) {
        if (e.target.getAttribute("data-iso-yaw")) {
          st.yaw = Number(e.target.value) || 0;
          rerenderIsoMode(modeKey);
        } else if (e.target.getAttribute("data-iso-pitch")) {
          st.pitch = Number(e.target.value) || 22;
          rerenderIsoMode(modeKey);
        } else if (e.target.getAttribute("data-iso-hex")) {
          st.facadeTint = e.target.value;
          rerenderIsoMode(modeKey);
        }
      });
      bar.addEventListener("click", function(e) {
        var tBtn = e.target.closest("[data-iso-tint]");
        if (tBtn) {
          st.facadeTint = tBtn.getAttribute("data-iso-tint") || "";
          rerenderIsoMode(modeKey);
          return;
        }
        if (e.target.closest("[data-iso-dims]")) {
          st.showDims = !st.showDims;
          rerenderIsoMode(modeKey);
          return;
        }
        if (e.target.closest("[data-iso-reset]")) {
          st.yaw = 0; st.pitch = 22; st.flip = false; st.facadeTint = ""; st.selectedSec = -1;
          rerenderIsoMode(modeKey);
          return;
        }
        var secAct = e.target.closest("[data-iso-sec-act]");
        if (secAct) {
          var a = secAct.getAttribute("data-iso-sec-act");
          if (a === "clear") { st.selectedSec = -1; rerenderIsoMode(modeKey); }
          else applyIsoSecAction(modeKey, a);
        }
      });
    }

    // Привязываем drag-to-rotate и клик по секции к boxEl один раз
    if (!_isoMountedBoxes[boxEl.id]) {
      _isoMountedBoxes[boxEl.id] = true;
      var dragSt = null;
      var suppressClick = false;
      boxEl.style.cursor = "grab";
      boxEl.addEventListener("pointerdown", function(e) {
        if (e.button !== 0) return;
        dragSt = { x0: e.clientX, y0: e.clientY, yaw0: st.yaw, pitch0: st.pitch, moved: false };
      });
      window.addEventListener("pointermove", function(e) {
        if (!dragSt) return;
        var dx = e.clientX - dragSt.x0, dy = e.clientY - dragSt.y0;
        if (!dragSt.moved && Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
        dragSt.moved = true;
        st.yaw = Math.max(-35, Math.min(35, Math.round(dragSt.yaw0 + dx * 0.3)));
        st.pitch = Math.max(8, Math.min(44, Math.round(dragSt.pitch0 + dy * 0.2)));
        rerenderIsoMode(modeKey);
      });
      window.addEventListener("pointerup", function() {
        if (dragSt && dragSt.moved) suppressClick = true;
        dragSt = null;
      });
      boxEl.addEventListener("click", function(e) {
        if (suppressClick) { suppressClick = false; return; }
        var secG = e.target && e.target.closest ? e.target.closest("[data-iso-sec]") : null;
        if (secG) {
          var idx = Number(secG.getAttribute("data-iso-sec"));
          st.selectedSec = (st.selectedSec === idx) ? -1 : idx;
          rerenderIsoMode(modeKey);
        } else if (st.selectedSec >= 0) {
          st.selectedSec = -1;
          rerenderIsoMode(modeKey);
        }
      });
      // Синхронизируем скрытие панели с 3D-вкладкой через MutationObserver
      if (typeof MutationObserver !== "undefined") {
        var mo = new MutationObserver(function() {
          bar.classList.toggle("svg-pane-hidden", boxEl.classList.contains("svg-pane-hidden"));
        });
        mo.observe(boxEl, { attributes: true, attributeFilter: ["class"] });
      }
    }

    bar.classList.toggle("svg-pane-hidden", boxEl.classList.contains("svg-pane-hidden"));

    var hexVal = (typeof isValidHexColor === "function" && isValidHexColor(st.facadeTint)) ? st.facadeTint : "#c48035";
    var tintsHtml = ISO_3D_TINTS.map(function(t) {
      var act = st.facadeTint === t.key ? " active" : "";
      return '<button class="iso3d-tint-dot' + act + '" type="button" data-iso-tint="' + t.key + '" style="background:' + t.swatch + ';" title="' + t.label + '"></button>';
    }).join("") + '<label class="iso3d-hex-btn" title="Свой HEX-цвет фасадов"><input type="color" data-iso-hex="1" value="' + hexVal + '"><span>HEX</span></label>';

    var secRow = "";
    if ((modeKey === "wardrobe" || modeKey === "cabinet") && st.selectedSec >= 0) {
      var secW = 0;
      if (modeKey === "wardrobe") {
        var rW = calcWardrobe(state.curW);
        var spW = rW.geo && rW.geo.secPlan && rW.geo.secPlan[st.selectedSec];
        if (spW) secW = Math.round(spW.wMm);
      } else {
        var rC = calcCabinet(state.curC);
        var spC = rC.geo && rC.geo.secPlan && rC.geo.secPlan[st.selectedSec];
        if (spC) secW = Math.round(spC.wMm);
      }
      if (secW > 0) {
        secRow = '<div class="iso3d-sec-bar">' +
          '<strong>Секция №' + (st.selectedSec + 1) + ' (' + secW + ' мм):</strong>' +
          '<button class="btn btn-sm" type="button" data-iso-sec-act="w_minus">−50</button>' +
          '<button class="btn btn-sm" type="button" data-iso-sec-act="w_plus">+50</button>' +
          '<button class="btn btn-sm" type="button" data-iso-sec-act="shelf">+ Полка</button>' +
          '<button class="btn btn-sm" type="button" data-iso-sec-act="drawer">+ Ящик</button>' +
          '<button class="btn btn-sm" type="button" data-iso-sec-act="clear" style="margin-left:auto;">✕</button>' +
        '</div>';
      }
    }

    bar.innerHTML =
      '<div class="iso3d-ctrl-row">' +
        '<label title="Повернуть 3D (или тяните мышкой по схеме)"><span>↻</span><input type="range" data-iso-yaw="1" min="-35" max="35" step="2" value="' + st.yaw + '"></label>' +
        '<label title="Наклон камеры"><span>↕</span><input type="range" data-iso-pitch="1" min="8" max="44" step="2" value="' + st.pitch + '"></label>' +
        '<button class="btn btn-sm' + (st.showDims ? ' btn-primary' : '') + '" type="button" data-iso-dims="1">📏 Размеры</button>' +
        '<button class="btn btn-sm" type="button" data-iso-reset="1" title="Сбросить вид и цвет">↺</button>' +
        '<div class="iso3d-tints">' + tintsHtml + '</div>' +
      '</div>' + secRow;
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
    var iso = createIsoEngine(W, H, D, st);
    var bodyPal = isoPaletteForMat(w.bodyMat);
    var facPal = isoPaletteForMat(w.sameColor ? w.bodyMat : w.facadeMat, st.facadeTint);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    var sh0 = iso.pt(-20, -10, 0), sh1 = iso.pt(W + 30, -10, 0), sh2 = iso.pt(W + 30, D + 55, 0), sh3 = iso.pt(-20, D + 55, 0);
    s.push(iso.poly([sh0, sh1, sh2, sh3], "rgba(15,23,42,0.06)", "none", 0));

    var baseZ = g.hasPlinth ? g.plinthH : 0;
    if (g.hasPlinth && g.plinthH > 0) {
      iso.box(s, 0, 0, 0, W, Math.max(80, D - 40), g.plinthH, { top: bodyPal.top, front: bodyPal.side, side: bodyPal.side, stroke: bodyPal.stroke }, 0.8);
    }

    var mainTopZ = baseZ + g.mainH;
    var showInner = openDoors || !!facPal.glass;
    var secList = g.secPlan || [];
    if (showInner) {
      var b0 = iso.pt(0, 10, baseZ), b1 = iso.pt(W, 10, baseZ), b2 = iso.pt(W, 10, H), b3 = iso.pt(0, 10, H);
      s.push(iso.poly([b0, b1, b2, b3], "#f8fafc", bodyPal.stroke, 0.7));
      if (!flip) {
        s.push(iso.poly([iso.pt(W, 0, baseZ), iso.pt(W, D, baseZ), iso.pt(W, D, H), iso.pt(W, 0, H)], bodyPal.side, bodyPal.stroke, 0.9));
      } else {
        s.push(iso.poly([iso.pt(0, 0, baseZ), iso.pt(0, D, baseZ), iso.pt(0, D, H), iso.pt(0, 0, H)], bodyPal.side, bodyPal.stroke, 0.9));
      }
      s.push(iso.poly([iso.pt(0, 0, H), iso.pt(W, 0, H), iso.pt(W, D, H), iso.pt(0, D, H)], bodyPal.top, bodyPal.stroke, 0.9));

      secList.forEach(function(sp, idx) {
        var sx = sp.xMm, sw = sp.wMm;
        s.push(iso.poly([iso.pt(sx, 12, baseZ), iso.pt(sx, D - 18, baseZ), iso.pt(sx, D - 18, mainTopZ), iso.pt(sx, 12, mainTopZ)], bodyPal.side, bodyPal.stroke, 0.7));
        var zc = sp.zones || computeSectionZones(Math.max(200, g.mainH - 32), sp.rods, sp.shelves, sp.shelfPos, (sp.dBall || 0) + (sp.dFirmax || 0), (sp.dFirmax || 0) > 0 ? "firmax" : "ball", { clearW: sp.clearW, drawersPerRow: sp.drawersPerRow, shelvesUnderDrawers: sp.shelvesUnderDrawers });
        var innerBase = baseZ + 16;
        (zc.shelfItems || []).forEach(function(sh) {
          var sz = innerBase + sh.z;
          s.push(iso.poly([iso.pt(sx + 10, 14, sz), iso.pt(sx + sw - 10, 14, sz), iso.pt(sx + sw - 10, D - 24, sz), iso.pt(sx + 10, D - 24, sz)], bodyPal.top, bodyPal.stroke, 0.65));
        });
        (zc.rodsZ || []).forEach(function(rz) {
          var zPos = innerBase + rz;
          s.push(iso.line(iso.pt(sx + 14, D * 0.52, zPos), iso.pt(sx + sw - 14, D * 0.52, zPos), "#475569", 2.4));
        });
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
      if (g.hasAnt) {
        s.push(iso.poly([iso.pt(0, 10, mainTopZ), iso.pt(W, 10, mainTopZ), iso.pt(W, D - 10, mainTopZ), iso.pt(0, D - 10, mainTopZ)], bodyPal.top, bodyPal.stroke, 0.9));
      }
    } else {
      iso.box(s, 0, 0, baseZ, W, D - 18, H - baseZ, bodyPal, 0.95);
    }

    var doorCount = Math.max(1, g.doors || 2);
    var isSliding = (w.doorKind === "sliding");
    var doorW = W / doorCount;
    if (!openDoors) {
      if (isSliding) {
        for (var di = 0; di < doorCount; di++) {
          var trackY = D - ((di % 2 === 0) ? 4 : 24);
          var dx0 = di * doorW;
          iso.frontFace(s, dx0 + 3, trackY, baseZ + 4, doorW - 6, g.mainH - 8, facPal, { sw: 1.0 });
          s.push(iso.line(iso.pt(dx0 + 3, trackY, baseZ + 4), iso.pt(dx0 + 3, trackY, mainTopZ - 4), "#475569", 1.8));
          s.push(iso.line(iso.pt(dx0 + doorW - 3, trackY, baseZ + 4), iso.pt(dx0 + doorW - 3, trackY, mainTopZ - 4), "#475569", 1.8));
        }
        s.push(iso.line(iso.pt(0, D - 2, baseZ + 2), iso.pt(W, D - 2, baseZ + 2), "#64748b", 1.4));
        s.push(iso.line(iso.pt(0, D - 2, mainTopZ - 2), iso.pt(W, D - 2, mainTopZ - 2), "#64748b", 1.4));
      } else {
        for (var hi = 0; hi < doorCount; hi++) {
          var hx0 = hi * doorW;
          iso.frontFace(s, hx0 + 3, D, baseZ + 3, doorW - 6, g.mainH - 6, facPal, { sw: 0.95 });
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
      s.push(iso.poly([iso.pt(0, D, baseZ), iso.pt(W, D, baseZ), iso.pt(W, D, H), iso.pt(0, D, H)], "none", "#c48035", 1.1, 'stroke-dasharray="5,4"'));
    }

    // Кликабельные зоны секций (для выбора и правки прямо с 3D)
    secList.forEach(function(sp, idx) {
      var isSel = (st.selectedSec === idx);
      var spPoly = [iso.pt(sp.xMm + 4, D + 2, baseZ + 4), iso.pt(sp.xMm + sp.wMm - 4, D + 2, baseZ + 4), iso.pt(sp.xMm + sp.wMm - 4, D + 2, mainTopZ - 4), iso.pt(sp.xMm + 4, D + 2, mainTopZ - 4)];
      s.push('<g data-iso-sec="' + idx + '" style="cursor:pointer;">' +
        iso.poly(spPoly, isSel ? "rgba(196,128,53,0.16)" : "transparent", isSel ? "#c48035" : "none", isSel ? 2.2 : 0) +
      '</g>');
      if (st.showDims) {
        var mPt = iso.pt(sp.xMm + sp.wMm / 2, D + 6, baseZ + 70);
        s.push('<rect x="' + (mPt[0] - 18).toFixed(1) + '" y="' + (mPt[1] - 8).toFixed(1) + '" width="36" height="13" rx="3" fill="rgba(255,255,255,0.92)" stroke="#c48035" stroke-width="0.7"/>');
        s.push('<text x="' + mPt[0].toFixed(1) + '" y="' + (mPt[1] + 2).toFixed(1) + '" font-size="8.5" font-weight="800" text-anchor="middle" fill="#9a5b32">' + Math.round(sp.wMm) + '</text>');
      }
    });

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
    syncIso3DToolbar("wardrobe", el);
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
    var iso = createIsoEngine(W, Math.max(totalH, 520), D, st);
    var bodyPal = isoPaletteForMat(c.bodyMat);
    var facPal = isoPaletteForMat(c.sameColor ? c.bodyMat : c.facadeMat, st.facadeTint);
    var s = ['<svg viewBox="0 0 ' + iso.svgW + ' ' + iso.svgH + '" width="' + iso.svgW + '" height="' + iso.svgH + '" xmlns="http://www.w3.org/2000/svg">'];

    var sh0 = iso.pt(-20, -10, 0), sh1 = iso.pt(W + 30, -10, 0), sh2 = iso.pt(W + 30, D + 45, 0), sh3 = iso.pt(-20, D + 45, 0);
    s.push(iso.poly([sh0, sh1, sh2, sh3], c.mountType === "wall" ? "rgba(15,23,42,0.09)" : "rgba(15,23,42,0.06)", "none", 0));

    var bodyZ0 = floatLift + g.baseH;
    var bodyZ1 = bodyZ0 + g.H;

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

    if (c.backlight && c.mountType === "wall") {
      s.push(iso.line(iso.pt(20, D - 30, bodyZ0 - 8), iso.pt(W - 20, D - 30, bodyZ0 - 8), "#f59e0b", 3.5));
    }

    iso.box(s, 0, 0, bodyZ0, W, D - 18, g.H, bodyPal, 0.95);

    (g.secPlan || []).forEach(function(sp, idx) {
      var sx = sp.xMm, sw = sp.wMm;
      if (sp.type === "open" || openDoors) {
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

      // Кликабельная зона секции тумбы
      var isSel = (st.selectedSec === idx);
      var spPoly = [iso.pt(sx + 3, D + 3, bodyZ0 + 3), iso.pt(sx + sw - 3, D + 3, bodyZ0 + 3), iso.pt(sx + sw - 3, D + 3, bodyZ1 - 3), iso.pt(sx + 3, D + 3, bodyZ1 - 3)];
      s.push('<g data-iso-sec="' + idx + '" style="cursor:pointer;">' +
        iso.poly(spPoly, isSel ? "rgba(196,128,53,0.16)" : "transparent", isSel ? "#c48035" : "none", isSel ? 2.2 : 0) +
      '</g>');
      if (st.showDims) {
        var mPt = iso.pt(sx + sw / 2, D + 8, bodyZ0 + g.H * 0.5);
        s.push('<rect x="' + (mPt[0] - 18).toFixed(1) + '" y="' + (mPt[1] - 8).toFixed(1) + '" width="36" height="13" rx="3" fill="rgba(255,255,255,0.92)" stroke="#c48035" stroke-width="0.7"/>');
        s.push('<text x="' + mPt[0].toFixed(1) + '" y="' + (mPt[1] + 2).toFixed(1) + '" font-size="8.5" font-weight="800" text-anchor="middle" fill="#9a5b32">' + Math.round(sw) + '</text>');
      }
    });

    if (g.counterH > 0) {
      var ctPal = isoPaletteForMat(c.counterType === "ldsp" ? c.bodyMat : c.counterType);
      iso.box(s, -6, 0, bodyZ1, W + 12, D + 14, g.counterH, ctPal, 0.95);
    }

    if (c.sinkCutout) {
      var topZ = bodyZ1 + g.counterH;
      var sinkW = Math.min(W * 0.44, 520), sinkD = Math.min(D * 0.62, 340);
      var sx0 = (W - sinkW) / 2, sy0 = (D - sinkD) / 2 + 12;
      s.push(iso.poly([iso.pt(sx0, sy0, topZ + 4), iso.pt(sx0 + sinkW, sy0, topZ + 4), iso.pt(sx0 + sinkW, sy0 + sinkD, topZ + 4), iso.pt(sx0, sy0 + sinkD, topZ + 4)], "#e0f2fe", "#0284c7", 1.2));
      var fx = W / 2, fy = Math.max(20, sy0 - 22);
      s.push(iso.line(iso.pt(fx, fy, topZ + 2), iso.pt(fx, fy, topZ + 120), "#1e293b", 2.2));
      s.push(iso.line(iso.pt(fx, fy, topZ + 120), iso.pt(fx, fy + 80, topZ + 105), "#1e293b", 2.0));
    }

    var cBL = iso.pt(0, D, bodyZ0), cBR = iso.pt(W, D, bodyZ0);
    s.push(iso.line([cBL[0], cBL[1] + 14], [cBR[0], cBR[1] + 14], "#334155", 0.9));
    s.push('<text x="' + ((cBL[0] + cBR[0]) / 2).toFixed(1) + '" y="' + ((cBL[1] + cBR[1]) / 2 + 25).toFixed(1) + '" font-size="10.5" font-weight="800" text-anchor="middle" fill="#0f172a">' + W + ' мм</text>');

    s.push('<text x="16" y="18" font-size="11" font-weight="800" fill="#0f172a">3D-аксонометрия тумбы: ' + W + '×' + g.totalH + '×' + D + ' мм</text>');
    s.push('<text x="16" y="31" font-size="9.5" fill="#64748b">' + esc(getCabinetMountLabel(c)) + (openDoors ? ' · открыта' : ' · закрыта') + '</text>');
    s.push('</svg>');
    el.innerHTML = s.join("");
    syncIso3DToolbar("cabinet", el);
  }
