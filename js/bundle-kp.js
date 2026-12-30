/* =====================================================================
   MebelApp — js/bundle-kp.js (v38 modular: Комплектное КП на несколько изделий)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var LS_COMPANY_KEY = "mebel_calc_2026_company_v1";

  var bundleKpState = {
    ids: [],
    title: "",
    clientName: "",
    clientPhone: "",
    singleDelivery: true,
    deliveryCity: "",
    deliveryCustom: 0,
    mountMode: "separate_10",
    mountFix: 15000,
    prepayPct: 50
  };

  function defaultCompanyProfile() {
    return {
      name: "",
      subtitle: "Изготовление корпусной мебели по индивидуальным размерам",
      phone: "",
      telegram: "",
      leadTime: "1,5–2 месяца",
      warranty: "12 месяцев",
      validDays: "14 дней",
      accentColor: "#c48035"
    };
  }

  function normalizeCompanyProfile(cp) {
    var def = defaultCompanyProfile();
    if (!cp || typeof cp !== "object") return def;
    return {
      name: String(cp.name || "").trim(),
      subtitle: String(cp.subtitle != null ? cp.subtitle : def.subtitle).trim(),
      phone: String(cp.phone || "").trim(),
      telegram: String(cp.telegram || "").trim(),
      leadTime: String(cp.leadTime != null ? cp.leadTime : def.leadTime).trim(),
      warranty: String(cp.warranty != null ? cp.warranty : def.warranty).trim(),
      validDays: String(cp.validDays != null ? cp.validDays : def.validDays).trim(),
      accentColor: String(cp.accentColor || def.accentColor).trim()
    };
  }

  function getCompanyProfile() {
    var fromPrices = (state && state.prices && state.prices.companyProfile) ? state.prices.companyProfile : null;
    if (fromPrices && typeof fromPrices === "object") {
      return normalizeCompanyProfile(fromPrices);
    }
    try {
      var raw = window.localStorage.getItem(LS_COMPANY_KEY);
      if (raw) {
        var parsed = normalizeCompanyProfile(JSON.parse(raw));
        if (state && state.prices) state.prices.companyProfile = parsed;
        return parsed;
      }
    } catch (e) {}
    return defaultCompanyProfile();
  }

  function saveCompanyProfile(cp, syncCloud) {
    var norm = normalizeCompanyProfile(cp);
    try { window.localStorage.setItem(LS_COMPANY_KEY, JSON.stringify(norm)); } catch (e) {}
    if (state && state.prices) {
      state.prices.companyProfile = norm;
      if (syncCloud) {
        state.pricesUpdatedAt = Date.now();
        persist({ dirty: true, autoSync: true, debounceMs: 900 });
      }
    }
    return norm;
  }

  function describeItemForBundle(proj) {
    var p = clone(proj);
    // Считаем стоимость изделия без индивидуального монтажа, чтобы общий монтаж считался 1 раз от суммы мебели
    p.mountMode = "none";

    if (p.kind === "cabinet") {
      var cb = normalizeCabinet(p);
      var rcb = calcCabinet(cb);
      var gc = rcb.geo;
      var cMat = "Корпус: " + getWardrobeMatRu(cb.bodyMat) + " | Фасад: " + getWardrobeMatRu(cb.facadeMat) +
        (cb.counterType !== "none" ? (" | Столешн.: " + (CABINET_COUNTER_LABELS[cb.counterType] || cb.counterType)) : "");
      var cHw = gc.secPlan.length + " секц." +
        (gc.totalDrawers ? (", ящики " + (cb.drawerBrand === "blum" ? "Blum" : (cb.drawerBrand === "ball" ? "шарик." : "Firmax")) + " (" + gc.totalDrawers + " шт)") : "") +
        (cb.backlight ? ", подсветка" : "") + (cb.sinkCutout ? ", вырез под раковину" : "");
      return {
        id: cb.id,
        kind: "cabinet",
        kindRu: "Тумба",
        pillCls: "indigo",
        name: cb.name || "Тумба",
        dims: gc.W + "×" + gc.H + "×" + gc.D + " мм (" + getCabinetMountLabel(cb) + ")",
        materials: cMat,
        hardware: cHw,
        furnitureSum: rcb.furnitureRounded,
        extrasSum: rcb.extrasSum || 0,
        indivDeliverySum: rcb.deliverySum || 0,
        indivDeliveryNote: rcb.deliveryNote || "",
        leadId: cb.leadId || ""
      };
    }

    if (p.kind === "installation") {
      var inst = normalizeInstallation(p), ri = calcInstallation(inst), gi = ri.geo;
      return { id: inst.id, kind: "installation", kindRu: "Инсталляция", pillCls: "teal", name: inst.name || "Шкаф над инсталляцией",
        dims: gi.W + " мм (корп. " + gi.cabW + "×" + gi.totalCabH + "×" + gi.D + " мм, короб " + gi.boxH + " мм)",
        materials: "Корпус: " + getWardrobeMatRu(inst.bodyMat) + " | Фасад: " + getWardrobeMatRu(inst.facadeMat),
        hardware: gi.doors + " ств. (" + INST_OPENING_LABELS[gi.opening] + "), " + inst.shelves + " пол." + (gi.openNiche ? (", ниша " + gi.openNicheH + " мм" + (gi.openNicheLed ? " + LED" : "")) : "") + (gi.hasAnt ? (", антр. " + gi.antH + " мм") : ""),
        furnitureSum: ri.furnitureRounded, extrasSum: ri.extrasSum || 0, indivDeliverySum: ri.deliverySum || 0, indivDeliveryNote: ri.deliveryNote || "", leadId: inst.leadId || "" };
    }

    if (p.kind === "hallway") {
      var hw = normalizeHallway(p), rh = calcHallway(hw), gh = rh.geo;
      return { id: hw.id, kind: "hallway", kindRu: "Прихожая", pillCls: "rose", name: hw.name || "Прихожая",
        dims: gh.W + "×" + gh.effH + "×" + gh.D + " мм (" + gh.zones.map(function(z) { return z.label + " " + z.w; }).join(" + ") + ")",
        materials: "Корпус: " + getWardrobeMatRu(hw.bodyMat) + " | Фасад: " + getWardrobeMatRu(hw.sameColor ? hw.bodyMat : hw.facadeMat),
        hardware: (hw.hasBench ? (HW_BENCH_LABELS[hw.benchType] + (hw.hasCushion ? ", сидушка" : "") + (hw.hasSlats ? ", рейки" : "")) : "") + (hw.hasMirror ? ((hw.hasBench ? ", " : "") + HW_MIRROR_LABELS[hw.mirrorType]) : ""),
        furnitureSum: rh.furnitureRounded, extrasSum: rh.extrasSum || 0, indivDeliverySum: rh.deliverySum || 0, indivDeliveryNote: rh.deliveryNote || "", leadId: hw.leadId || "" };
    }

    if (p.kind === "dressing") {
      var dr = normalizeDressing(p), rd = calcDressing(dr), gd = rd.geo;
      return { id: dr.id, kind: "dressing", kindRu: "Гардеробная", pillCls: "slate", name: dr.name || "Гардеробная",
        dims: DR_LAYOUT_LABELS[dr.layout] + " (" + gd.walls.map(function(w) { return w.key + ":" + w.len; }).join(" × ") + ", h=" + gd.effH + " мм)",
        materials: "Корпус: " + getWardrobeMatRu(dr.bodyMat) + (gd.hasFacade ? (" | Фасады ниши: " + getWardrobeMatRu(dr.facadeMat)) : " | Без фасадов"),
        hardware: dr.rods + " шт., " + dr.shelves + " пол., " + gd.totalDrawers + " ящ." + (gd.hasFacade ? (", " + DR_FACADE_MODE_LABELS[dr.facadeMode] + " " + gd.facDoors + " ств.") : ""),
        furnitureSum: rd.furnitureRounded, extrasSum: rd.extrasSum || 0, indivDeliverySum: rd.deliverySum || 0, indivDeliveryNote: rd.deliveryNote || "", leadId: dr.leadId || "" };
    }

    if (p.kind === "workzone") {
      var wz = normalizeWorkzone(p), rz = calcWorkzone(wz), gz = rz.geo;
      return { id: wz.id, kind: "workzone", kindRu: "Раб. зона", pillCls: "amber", name: wz.name || "Рабочая зона",
        dims: gz.W + "×" + gz.effH + " мм (" + WZ_TYPE_LABELS[wz.zoneType] + (wz.sideCabEnabled ? (", бок. шкаф " + wz.sideCabLength) : "") + ", стол " + gz.deskW + "×" + gz.effTopDepth + ")",
        materials: "Корпус: " + getWardrobeMatRu(wz.bodyMat) + " (" + getWzDecor(wz.colorBody).name + ") | Фасад: " + getWardrobeMatRu(wz.facadeMat) + " (" + getWzDecor(wz.colorFacade).name + ") | Столешн.: " + (WZ_COUNTER_LABELS[wz.counterType] || wz.counterType),
        hardware: (wz.sideCabEnabled && gz.sidePlan ? ("бок. шкаф " + gz.sidePlan.totalDoors + " ств., ") : "") + (wz.deskDrawers > 0 ? (wz.deskDrawers + " ящ. в столе, ") : "") + WZ_SUPPORT_LABELS[wz.deskSupportType] + (wz.deskStiffener ? (" + царга " + wz.deskStiffenerH + " мм") : "") + ", " + WZ_PED_LABELS[wz.pedestalMode],
        furnitureSum: rz.furnitureRounded, extrasSum: rz.extrasSum || 0, indivDeliverySum: rz.deliverySum || 0, indivDeliveryNote: rz.deliveryNote || "", leadId: wz.leadId || "" };
    }

    if (p.kind === "wardrobe") {
      var w = normalizeWardrobe(p);
      var rw = calcWardrobe(w);
      var gw = rw.geo;
      var drTot = (gw.dFirmaxTotal || 0) + (gw.dBallTotal || 0);
      var wHwParts = [gw.isModular ? (gw.sec + " мод.") : (gw.sec + " секц."), gw.doors + " дв."];
      if (gw.rods > 0) wHwParts.push(gw.rods + " шт.");
      if (gw.shelfLevels > 0) wHwParts.push(gw.shelfLevels + " пол.");
      if (drTot > 0) {
        var dTxt = [];
        if (gw.dFirmaxTotal > 0) dTxt.push("Firmax " + gw.dFirmaxTotal);
        if (gw.dBallTotal > 0) dTxt.push("шарик. " + gw.dBallTotal);
        wHwParts.push("ящ.: " + dTxt.join(", "));
      }
      return {
        id: w.id,
        kind: "wardrobe",
        kindRu: "Шкаф",
        pillCls: "ok",
        name: w.name || "Шкаф",
        dims: gw.W + "×" + rw.effH + "×" + gw.D + " мм (" + (w.doorKind === "sliding" ? "купе" : "распашной") + (gw.hasAnt ? ", антр. " + rw.antH : "") + ")",
        materials: "Корпус: " + getWardrobeMatRu(w.bodyMat) + " | Фасад: " + getWardrobeMatRu(w.facadeMat),
        hardware: wHwParts.join(", "),
        furnitureSum: rw.furnitureRounded,
        extrasSum: rw.extrasSum || 0,
        indivDeliverySum: rw.deliverySum || 0,
        indivDeliveryNote: rw.deliveryNote || "",
        leadId: w.leadId || ""
      };
    }

    var k = normalizeKitchen(p);
    var rk = calcKitchen(k, null);
    var lay = rk.lay;
    var kDims = lay.isU
      ? ("П-обр. " + lay.wA + "×" + lay.wB + "×" + lay.wC + " мм")
      : (lay.isL ? ("Г-обр. " + lay.wA + "×" + lay.wB + " мм") : ("Прямая " + lay.wA + " мм"));
    kDims += ", h=" + lay.hi.effH + " мм";
    if (lay.island && lay.island.enabled) kDims += " + остров " + lay.island.length + "×" + lay.island.topDepth;
    var kFac = k.splitMaterials ? ("Комбо: " + formatZoneMatSummary(k)) : (FACADE_NAMES[k.facade] || k.facade);
    var kCt = (COUNTERTOP_META[k.counterType] && COUNTERTOP_META[k.counterType].short) || k.counterType;
    var kHw = (k.hardwareBrand === "blum" ? "Blum" : "Firmax") + " с доводчиками" +
      (k.gola ? ", Gola низ" : "") + (k.golaUpper ? ", Gola верх" : "") + (k.backlight ? ", подсветка" : "");
    return {
      id: k.id,
      kind: "kitchen",
      kindRu: "Кухня",
      pillCls: "blue",
      name: k.name || "Кухня",
      dims: kDims,
      materials: "Фасады: " + kFac + " | Столешница: " + kCt,
      hardware: kHw,
      furnitureSum: rk.furnitureRounded,
      extrasSum: rk.extrasSum || 0,
      indivDeliverySum: rk.deliverySum || 0,
      indivDeliveryNote: rk.deliveryNote || "",
      leadId: k.leadId || ""
    };
  }

  function calcBundleKp() {
    var items = bundleKpState.ids.map(function(id) {
      return state.projects.find(function(p) { return p && p.id === id && p.kind !== "lead"; });
    }).filter(Boolean).map(describeItemForBundle);

    var furnitureTotal = 0;
    var extrasTotal = 0;
    var indivDelTotal = 0;
    items.forEach(function(it) {
      furnitureTotal += it.furnitureSum;
      extrasTotal += it.extrasSum;
      indivDelTotal += it.indivDeliverySum;
      it.itemDisplaySum = it.furnitureSum + it.extrasSum + (bundleKpState.singleDelivery ? 0 : it.indivDeliverySum);
    });

    // Общая доставка
    var deliverySum = 0;
    var deliveryLabel = "Без доставки";
    if (bundleKpState.singleDelivery) {
      var dCity = bundleKpState.deliveryCity || "";
      if (dCity === "__custom__") {
        deliverySum = Math.max(0, Math.round(Number(bundleKpState.deliveryCustom) || 0));
        deliveryLabel = deliverySum > 0 ? ("Доставка (1 общий рейс): " + fmt(deliverySum)) : "Без доставки";
      } else if (dCity && state.prices && state.prices.delivery && state.prices.delivery[dCity] != null) {
        deliverySum = Math.max(0, Math.round(Number(state.prices.delivery[dCity]) || 0));
        deliveryLabel = "Доставка (" + dCity + ", 1 общий рейс): " + fmt(deliverySum);
      }
    } else {
      deliverySum = indivDelTotal;
      deliveryLabel = deliverySum > 0 ? ("Доставка (индивидуально по позициям): " + fmt(deliverySum)) : "Без доставки";
    }

    // Общий монтаж (считается только от суммы мебели!)
    var mountMode = bundleKpState.mountMode || "separate_10";
    var mountSum = 0;
    var mountIncluded = false;
    var mountNote = "";
    if (mountMode === "separate_10") {
      mountSum = Math.round(furnitureTotal * 0.10);
      mountNote = "Монтаж +10% от мебели (" + fmt(mountSum) + ") оплачивается отдельно";
    } else if (mountMode === "include_10") {
      mountSum = Math.round(furnitureTotal * 0.10);
      mountIncluded = true;
      mountNote = "Монтаж +10% от мебели (" + fmt(mountSum) + ") включён в итог";
    } else if (mountMode === "include_fix") {
      mountSum = Math.max(0, Math.round(Number(bundleKpState.mountFix) || 0));
      mountIncluded = true;
      mountNote = "Монтаж фикс (" + fmt(mountSum) + ") включён в итог";
    } else {
      mountNote = "Без монтажа";
    }

    var grandTotal = furnitureTotal + extrasTotal + deliverySum + (mountIncluded ? mountSum : 0);
    var prepayPct = Math.max(0, Math.min(100, Math.round(Number(bundleKpState.prepayPct) || 0)));
    var prepaySum = Math.round(grandTotal * (prepayPct / 100));
    var balanceSum = grandTotal - prepaySum;

    return {
      items: items,
      furnitureTotal: furnitureTotal,
      extrasTotal: extrasTotal,
      indivDelTotal: indivDelTotal,
      deliverySum: deliverySum,
      deliveryLabel: deliveryLabel,
      mountMode: mountMode,
      mountSum: mountSum,
      mountIncluded: mountIncluded,
      mountNote: mountNote,
      grandTotal: grandTotal,
      prepayPct: prepayPct,
      prepaySum: prepaySum,
      balanceSum: balanceSum
    };
  }

  function buildBundleKpWaText() {
    var calc = calcBundleKp();
    var comp = getCompanyProfile();
    var lines = [];

    if (comp.name) lines.push(comp.name.toUpperCase());
    lines.push("КОМПЛЕКТНОЕ КП" + (bundleKpState.title ? (": " + bundleKpState.title) : ""));
    if (bundleKpState.clientName) {
      lines.push("Клиент: " + bundleKpState.clientName + (bundleKpState.clientPhone ? (" (" + bundleKpState.clientPhone + ")") : ""));
    }
    lines.push("");

    calc.items.forEach(function(it, idx) {
      lines.push((idx + 1) + ". " + it.name + " [" + it.kindRu + "] — " + fmt(it.itemDisplaySum));
      lines.push("   • Габариты: " + it.dims);
      lines.push("   • " + it.materials);
      lines.push("   • " + it.hardware);
      if (it.extrasSum > 0) lines.push("   • Доп. работы/затраты в позиции: " + fmt(it.extrasSum));
    });

    lines.push("");
    lines.push("Мебель (" + calc.items.length + " изд.): " + fmt(calc.furnitureTotal));
    if (calc.extrasTotal > 0) lines.push("Доп. работы и затраты: " + fmt(calc.extrasTotal));
    if (calc.deliverySum > 0) lines.push(calc.deliveryLabel + " (без грузчиков)");
    lines.push(calc.mountNote);
    lines.push("ИТОГО ПО КП: " + fmt(calc.grandTotal));

    if (calc.prepayPct > 0 && calc.prepayPct < 100) {
      lines.push("Условия оплаты: предоплата " + calc.prepayPct + "% (" + fmt(calc.prepaySum) + "), остаток перед отгрузкой — " + fmt(calc.balanceSum));
    } else if (calc.prepayPct === 100) {
      lines.push("Условия оплаты: 100% предоплата (" + fmt(calc.grandTotal) + ")");
    }

    var terms = [];
    if (comp.leadTime) terms.push("Срок изготовления: " + comp.leadTime);
    if (comp.warranty) terms.push("Гарантия: " + comp.warranty);
    if (comp.validDays) terms.push("КП действительно: " + comp.validDays);
    if (terms.length) {
      lines.push("");
      lines.push(terms.join(" | "));
    }
    if (comp.phone || comp.telegram) {
      var contacts = [];
      if (comp.phone) contacts.push("Тел: " + comp.phone);
      if (comp.telegram) contacts.push("TG: " + comp.telegram);
      lines.push(contacts.join(" | "));
    }
    return lines.join("\n");
  }

  function renderBundleKpPrintDoc() {
    var docEl = document.getElementById("bundleKpPrintDoc");
    if (!docEl) return;
    var calc = calcBundleKp();
    var comp = getCompanyProfile();
    var today = new Date().toLocaleDateString("ru-RU");
    var accent = comp.accentColor || "#c48035";
    var soft = (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) ? MebelBrandedKP.softForAccent(accent) : "#fdf4e7";
    var logoUrl = (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) ? MebelBrandedKP.getLogo() : "";
    var compTitle = comp.name || "Мебельная мастерская";
    var compSub = comp.subtitle || "Изготовление корпусной мебели по индивидуальным размерам";
    var monogram = (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) ? MebelBrandedKP.getMonogram(compTitle) : "МП";
    var mountText = (typeof MebelBrandedKP !== "undefined" && MebelBrandedKP) ? MebelBrandedKP.formatMountLabelClean(calc.mountMode) : "Монтаж +10% оплачивается отдельно";

    var compContacts = [];
    if (comp.phone) compContacts.push(esc(comp.phone));
    if (comp.telegram) compContacts.push(esc(comp.telegram));

    var logoHtml = logoUrl
      ? '<div class="bkp-v-logo has-img"><img src="' + logoUrl + '" alt="Логотип"></div>'
      : '<div class="bkp-v-logo" style="background:' + esc(accent) + ';">' + esc(monogram) + '</div>';

    var itemsListHtml = calc.items.map(function(it, idx) {
      var details = [esc(it.dims), esc(it.materials), esc(it.hardware)].filter(Boolean);
      return '<div class="bkp-v-bundle-item">' +
        '<div class="bkp-v-bundle-head"><strong>' + (idx + 1) + '. ' + esc(it.name) + '</strong><span>' + esc(it.kindRu) + '</span></div>' +
        '<div class="bkp-v-bundle-desc">' + details.join(" · ") + '</div>' +
      '</div>';
    }).join("");

    var prepay50 = Math.round(calc.grandTotal * 0.5);
    var rest50 = Math.max(0, calc.grandTotal - prepay50);

    docEl.innerHTML =
      '<div class="bkp-v-sheet" style="--kp-accent:' + esc(accent) + ';--kp-accent-soft:' + esc(soft) + ';">' +
        '<div class="bkp-v-topbar"></div>' +
        '<div class="bkp-v-inner">' +
          '<div class="bkp-v-head">' +
            '<div class="bkp-v-brand">' +
              logoHtml +
              '<div>' +
                '<div class="bkp-v-cname">' + esc(compTitle) + '</div>' +
                '<div class="bkp-v-csub">' + esc(compSub) + '</div>' +
                (compContacts.length ? ('<div class="bkp-v-contacts">' + compContacts.join(' <span class="bkp-v-dot">•</span> ') + '</div>') : '') +
              '</div>' +
            '</div>' +
            '<div class="bkp-v-meta">' +
              '<div class="bkp-v-badge">Коммерческое предложение</div>' +
              '<div class="bkp-v-date">от ' + today + '</div>' +
              (comp.validDays ? ('<div class="bkp-v-valid">Действительно: <strong>' + esc(comp.validDays) + '</strong></div>') : '') +
            '</div>' +
          '</div>' +
          '<div class="bkp-v-hero">' +
            '<div class="bkp-v-proj">' +
              '<div class="bkp-v-lbl">Комплект мебели (' + calc.items.length + ' изд.)</div>' +
              '<div class="bkp-v-title">' + esc(bundleKpState.title || ("Комплект из " + calc.items.length + " изд.")) + '</div>' +
              '<div class="bkp-v-bundle-list">' + itemsListHtml + '</div>' +
            '</div>' +
            '<div class="bkp-v-price">' +
              '<div class="bkp-v-lbl accent">Итоговая стоимость</div>' +
              '<div class="bkp-v-total">' + fmt(calc.grandTotal) + '</div>' +
              '<div class="bkp-v-mount">' + esc(mountText) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="bkp-v-terms">' +
            '<div class="bkp-v-tbox">' +
              '<div class="bkp-v-tbox-title">Порядок оплаты</div>' +
              '<div class="bkp-v-pay-row"><span>1. Предоплата при подписании договора (50%)</span><strong>' + fmt(prepay50) + '</strong></div>' +
              '<div class="bkp-v-pay-row"><span>2. По готовности оплачивается остаток</span><strong>' + fmt(rest50) + '</strong></div>' +
              '<div class="bkp-v-pay-row"><span>3. Сборка по факту сборки</span><strong>' + (calc.mountMode === "separate_10" ? "+10%" : "по условиям") + '</strong></div>' +
            '</div>' +
            '<div class="bkp-v-tbox">' +
              '<div class="bkp-v-tbox-title">Сроки и гарантия</div>' +
              '<ul class="bkp-v-ul">' +
                '<li>Срок изготовления: <strong>' + esc(comp.leadTime || "1,5–2 месяца") + '</strong></li>' +
                '<li>Гарантия: <strong>' + esc(comp.warranty || "12 месяцев") + '</strong></li>' +
              '</ul>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';
  }

  function renderBundleKpModal() {
    var calc = calcBundleKp();
    var listEl = document.getElementById("bkpItemsList");
    if (!listEl) return;

    listEl.innerHTML = calc.items.map(function(it, idx) {
      var delNote = (!bundleKpState.singleDelivery && it.indivDeliverySum > 0)
        ? (' · 🚚 ' + fmt(it.indivDeliverySum))
        : (bundleKpState.singleDelivery && it.indivDeliverySum > 0 ? ' · <span style="text-decoration:line-through;color:#94a3b8;">дост. ' + fmt(it.indivDeliverySum) + '</span>' : '');
      return '<div class="bkp-item-row">' +
        '<div class="bkp-item-info">' +
          '<div class="bkp-item-head">' +
            '<span class="bkp-item-num">' + (idx + 1) + '</span>' +
            '<strong>' + esc(it.name) + '</strong>' +
            '<span class="pill ' + it.pillCls + '">' + esc(it.kindRu) + '</span>' +
          '</div>' +
          '<div class="mod-meta">' + esc(it.dims) + '</div>' +
          '<div class="mod-meta">' + esc(it.materials) + '</div>' +
          '<div class="mod-meta">' + esc(it.hardware) + (it.extrasSum > 0 ? (' · допы ' + fmt(it.extrasSum)) : '') + delNote + '</div>' +
        '</div>' +
        '<div class="bkp-item-right">' +
          '<div class="bkp-item-price">' + fmt(it.itemDisplaySum) + '</div>' +
          '<div class="bkp-item-btns">' +
            '<button class="btn btn-sm" type="button" data-bkp-move="' + idx + '" data-dir="-1"' + (idx === 0 ? ' disabled' : '') + ' title="Выше">↑</button>' +
            '<button class="btn btn-sm" type="button" data-bkp-move="' + idx + '" data-dir="1"' + (idx === calc.items.length - 1 ? ' disabled' : '') + ' title="Ниже">↓</button>' +
            '<button class="btn btn-sm btn-danger" type="button" data-bkp-del="' + idx + '"' + (calc.items.length <= 2 ? ' disabled' : '') + ' title="Убрать из комплекта">×</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join("");

    document.getElementById("bkpDeliverySingleRow").style.display = bundleKpState.singleDelivery ? "flex" : "none";
    document.getElementById("bkpDeliveryCustomWrap").style.display = (bundleKpState.singleDelivery && bundleKpState.deliveryCity === "__custom__") ? "flex" : "none";
    document.getElementById("bkpMountFixWrap").style.display = (bundleKpState.mountMode === "include_fix") ? "flex" : "none";

    var sumBox = document.getElementById("bkpSummaryBox");
    if (sumBox) {
      var rows = [
        '<div class="bkp-sum-row"><span>Мебель (' + calc.items.length + ' изд.):</span><strong>' + fmt(calc.furnitureTotal) + '</strong></div>'
      ];
      if (calc.extrasTotal > 0) {
        rows.push('<div class="bkp-sum-row"><span>Доп. работы и затраты:</span><strong>' + fmt(calc.extrasTotal) + '</strong></div>');
      }
      if (calc.deliverySum > 0) {
        rows.push('<div class="bkp-sum-row"><span>' + esc(calc.deliveryLabel.split(":")[0]) + ':</span><strong>' + fmt(calc.deliverySum) + '</strong></div>');
      }
      rows.push('<div class="bkp-sum-row"><span>' + esc(calc.mountNote) + '</span><strong>' + (calc.mountIncluded ? fmt(calc.mountSum) : (calc.mountSum > 0 ? (fmt(calc.mountSum) + ' отд.') : '—')) + '</strong></div>');
      rows.push('<div class="bkp-sum-grand"><span>ИТОГО ПО КП:</span><strong>' + fmt(calc.grandTotal) + '</strong></div>');
      rows.push('<div class="bkp-sum-pay"><span>Предоплата (' + calc.prepayPct + '%): <strong>' + fmt(calc.prepaySum) + '</strong></span><span>Остаток перед отгрузкой (' + (100 - calc.prepayPct) + '%): <strong>' + fmt(calc.balanceSum) + '</strong></span></div>');
      sumBox.innerHTML = rows.join("");
    }

    var comp = getCompanyProfile();
    var cBadge = document.getElementById("bkpCompanyBadge");
    if (cBadge) {
      cBadge.textContent = comp.name ? comp.name : "Не заполнено";
      cBadge.className = "acc-badge" + (comp.name ? " on" : "");
    }

    renderBundleKpPrintDoc();
  }

  function fillCompanyFormFromProfile() {
    var comp = getCompanyProfile();
    var map = {
      bkpCompName: comp.name,
      bkpCompPhone: comp.phone,
      bkpCompTg: comp.telegram,
      bkpCompLeadTime: comp.leadTime,
      bkpCompWarranty: comp.warranty,
      bkpCompValid: comp.validDays
    };
    Object.keys(map).forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.value = map[id] || "";
    });
  }

  function openBundleKpModal(selectedIds) {
    var ids = (selectedIds || []).filter(function(id) {
      return state.projects.some(function(p) { return p && p.id === id && p.kind !== "lead"; });
    });
    if (ids.length < 2) {
      toast("Выберите минимум 2 изделия в списке проектов");
      return;
    }
    bundleKpState.ids = ids.slice();

    // Подтягиваем имя клиента, телефон и город доставки из привязанной заявки (если есть)
    var foundLead = null;
    var firstCity = "";
    ids.forEach(function(id) {
      var p = state.projects.find(function(x) { return x && x.id === id; });
      if (!p) return;
      if (!firstCity && p.deliveryCity && p.deliveryCity !== "__custom__") firstCity = p.deliveryCity;
      if (!foundLead && p.leadId && typeof getLeadById === "function") {
        foundLead = getLeadById(p.leadId);
      }
    });

    bundleKpState.clientName = foundLead ? (foundLead.clientName || "") : "";
    bundleKpState.clientPhone = foundLead ? (foundLead.phone || "") : "";
    bundleKpState.title = foundLead ? ("Комплект мебели — " + (foundLead.clientName || "клиент")) : ("Комплект мебели (" + ids.length + " изд.)");
    bundleKpState.singleDelivery = true;
    bundleKpState.deliveryCity = (foundLead && foundLead.deliveryCity) ? foundLead.deliveryCity : firstCity;
    bundleKpState.deliveryCustom = 0;
    bundleKpState.mountMode = "separate_10";
    bundleKpState.mountFix = 15000;
    bundleKpState.prepayPct = 50;

    document.getElementById("bkpTitle").value = bundleKpState.title;
    document.getElementById("bkpClientName").value = bundleKpState.clientName;
    document.getElementById("bkpClientPhone").value = bundleKpState.clientPhone;
    document.getElementById("bkpSingleDelivery").checked = true;
    populateDeliverySelect("bkpDeliveryCity", bundleKpState.deliveryCity, true);
    document.getElementById("bkpDeliveryCustom").value = "0";
    document.getElementById("bkpMountMode").value = bundleKpState.mountMode;
    document.getElementById("bkpMountFix").value = String(bundleKpState.mountFix);
    document.getElementById("bkpPrepayPct").value = String(bundleKpState.prepayPct);
    fillCompanyFormFromProfile();

    renderBundleKpModal();
    document.getElementById("bundleKpOverlay").classList.add("open");
  }

  function closeBundleKpModal() {
    var ov = document.getElementById("bundleKpOverlay");
    if (ov) ov.classList.remove("open");
  }

  function initBundleKpEvents() {
    var ov = document.getElementById("bundleKpOverlay");
    if (!ov) return;

    document.getElementById("bkpCloseBtn").addEventListener("click", closeBundleKpModal);
    ov.addEventListener("click", function(e) {
      if (e.target === ov) closeBundleKpModal();
    });

    function syncBundleFields() {
      bundleKpState.title = document.getElementById("bkpTitle").value;
      bundleKpState.clientName = document.getElementById("bkpClientName").value;
      bundleKpState.clientPhone = document.getElementById("bkpClientPhone").value;
      bundleKpState.singleDelivery = document.getElementById("bkpSingleDelivery").checked;
      bundleKpState.deliveryCity = document.getElementById("bkpDeliveryCity").value || "";
      bundleKpState.deliveryCustom = Math.max(0, Math.round(Number(document.getElementById("bkpDeliveryCustom").value) || 0));
      bundleKpState.mountMode = document.getElementById("bkpMountMode").value || "separate_10";
      bundleKpState.mountFix = Math.max(0, Math.round(Number(document.getElementById("bkpMountFix").value) || 0));
      var pp = Number(document.getElementById("bkpPrepayPct").value);
      if (isFinite(pp)) bundleKpState.prepayPct = Math.max(0, Math.min(100, Math.round(pp)));
      renderBundleKpModal();
    }

    ["bkpTitle", "bkpClientName", "bkpClientPhone", "bkpSingleDelivery",
     "bkpDeliveryCity", "bkpDeliveryCustom", "bkpMountMode", "bkpMountFix", "bkpPrepayPct"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", syncBundleFields);
      el.addEventListener("change", syncBundleFields);
    });

    function syncCompanyFields() {
      var curCp = getCompanyProfile();
      saveCompanyProfile({
        name: document.getElementById("bkpCompName").value,
        subtitle: curCp.subtitle,
        phone: document.getElementById("bkpCompPhone").value,
        telegram: document.getElementById("bkpCompTg").value,
        leadTime: document.getElementById("bkpCompLeadTime").value,
        warranty: document.getElementById("bkpCompWarranty").value,
        validDays: document.getElementById("bkpCompValid").value,
        accentColor: curCp.accentColor
      }, true);
      renderBundleKpModal();
    }

    ["bkpCompName", "bkpCompPhone", "bkpCompTg", "bkpCompLeadTime", "bkpCompWarranty", "bkpCompValid"].forEach(function(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", syncCompanyFields);
      el.addEventListener("change", syncCompanyFields);
    });

    document.getElementById("bkpItemsList").addEventListener("click", function(e) {
      var mv = e.target.getAttribute("data-bkp-move");
      if (mv != null) {
        var i = Number(mv);
        var j = i + Number(e.target.getAttribute("data-dir"));
        if (j >= 0 && j < bundleKpState.ids.length) {
          var tmp = bundleKpState.ids[i];
          bundleKpState.ids[i] = bundleKpState.ids[j];
          bundleKpState.ids[j] = tmp;
          renderBundleKpModal();
        }
        return;
      }
      var dl = e.target.getAttribute("data-bkp-del");
      if (dl != null) {
        if (bundleKpState.ids.length <= 2) { toast("В комплектном КП должно быть минимум 2 изделия"); return; }
        bundleKpState.ids.splice(Number(dl), 1);
        renderBundleKpModal();
      }
    });

    document.getElementById("bkpCopyWaBtn").addEventListener("click", function() {
      copyText(buildBundleKpWaText(), "Комплектное КП скопировано для WA/TG");
    });

    document.getElementById("bkpPrintBtn").addEventListener("click", function() {
      renderBundleKpPrintDoc();
      printWithClass("print-bundle");
    });

    document.addEventListener("keydown", function(e) {
      if (e.key === "Escape" && ov.classList.contains("open")) closeBundleKpModal();
    });
  }
