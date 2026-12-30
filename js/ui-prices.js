/* =====================================================================
   MebelApp — js/ui-prices.js (v52 modular: Прайс-лист, доставка, доп. работы и индексация)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  function filterPriceRows(containerId, query) {
    var box = document.getElementById(containerId);
    if (!box) return;
    var q = String(query || "").trim().toLowerCase();
    box.querySelectorAll("tbody tr").forEach(function(tr) {
      if (!q) { tr.style.display = ""; return; }
      var txt = (tr.textContent || "").toLowerCase();
      tr.style.display = txt.indexOf(q) >= 0 ? "" : "none";
    });
  }

  function renderPrices() {
    var kp = state.prices.kitchen;
    var prevKSearch = (document.getElementById("prKitchenSearch") || {}).value || "";
    var prevWSearch = (document.getElementById("prWardrobeSearch") || {}).value || "";
    var kHtml = '<div class="row no-print" style="margin-bottom:8px;"><div class="field"><input type="search" id="prKitchenSearch" placeholder="Поиск по прайсу кухонь (например: H-600, Blum, Gola, стекло, сушка)..." value="' + esc(prevKSearch) + '" autocomplete="off"></div></div><div class="price-grid">';
    ["egger", "evogloss", "evosoft"].forEach(function(fac) {
      kHtml += '<div class="card" style="margin-bottom:0;"><h3>' + FACADE_NAMES[fac] + '</h3><table><thead><tr><th>Модуль / размер</th><th class="num">₽</th></tr></thead><tbody>';
      ["H", "U", "B", "B9", "G", "G9"].forEach(function(grp) {
        Object.keys(kp[fac][grp]).sort(function(a, b) { return Number(a) - Number(b); }).forEach(function(sz) {
          kHtml += '<tr><td>' + grp + '-' + sz + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pg="' + grp + '" data-pk="' + sz + '" value="' + kp[fac][grp][sz] + '"></td></tr>';
        });
      });
      var thickLbl = fac === "egger" ? "16 мм" : "18 мм";
      var defPanel = fac === "egger" ? 2000 : (fac === "evogloss" ? 3000 : 4000);
      ["P_DX_24", "P_DX_27", "P_600_24", "P_600_27", "XL_24", "XL_27"].forEach(function(key) {
        kHtml += '<tr><td>' + key + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pk="' + key + '" value="' + kp[fac][key] + '"></td></tr>';
      });
      kHtml += '<tr style="background:#eff6ff;"><td><strong>Планка/бок. ₽/м² (' + thickLbl + ')</strong></td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pf="' + fac + '" data-pk="panelM2" value="' + (kp[fac].panelM2 != null ? kp[fac].panelM2 : defPanel) + '"></td></tr>';
      kHtml += '</tbody></table></div>';
    });
    var exLabels = {
      film_plain_m2: "Фасады плёнка б/ф (+к Эвоглосс, ₽/м²)",
      film_milled_m2: "Фасады плёнка фр. (+к Эвоглосс, ₽/м²)",
      enamel_plain_m2: "Фасады эмаль б/ф (+к Эвоглосс, ₽/м²)",
      enamel_milled_m2: "Фасады эмаль фр. (+к Эвоглосс, ₽/м²)",
      film_panel_m2: "Планка/бок. плёнка 18 мм (₽/м²)",
      enamel_panel_m2: "Планка/бок. эмаль 18 мм (₽/м²)",
      drawerFirmax: "Ящик Firmax (₽/шт)",
      drawerBlum: "Ящик Blum (₽/шт)",
      hingeFirmax: "Петля глухих фасадов Firmax (₽/шт)",
      hingeBlum: "Петля глухих фасадов Blum (₽/шт)",
      bottle: "Механизм бутылочницы (₽)",
      golaPerM: "Профиль Gola низ (₽/м)",
      golaUpperPerM: "Профиль Gola верхние базы (₽/м)",
      golaVertPerM: "Верт. Gola ХЛ (₽/м)",
      backlightPerM: "Подсветка (₽/м)",
      aventosOrig: "Авентос оригинал (₽)",
      aventosAnalog: "Авентос аналог (₽)",
      top1500: "Столешница «Скиф» 38 мм — 1500×600 (₽)",
      top3000: "Столешница «Скиф» 38 мм — 3000×600 (₽)",
      top4200: "Столешница «Скиф» 38 мм — 4200×600 (₽)",
      top3000x800: "Столешница «Скиф» 38 мм — 3000×800 (₽)",
      top4200x800: "Столешница «Скиф» 38 мм — 4200×800 (₽)",
      top3000x900: "Столешница «Скиф» 38 мм — 3000×900 (₽)",
      top4200x900: "Столешница «Скиф» 38 мм — 4200×900 (₽)",
      top3000x1200: "Столешница «Скиф» 38 мм — 3000×1200 (₽)",
      top4200x1200: "Столешница «Скиф» 38 мм — 4200×1200 (₽)",
      slotex38_e0_1500: "Slotex E0 (38 мм) — 1500×600 (₽)",
      slotex38_e0_3000: "Slotex E0 (38 мм) — 3000×600 (₽)",
      slotex38_e0_4200: "Slotex E0 (38 мм) — 4200×600 (₽)",
      slotex38_e0_3000x1200: "Slotex E0 (38 мм) — 3000×1200 (₽)",
      slotex38_e1_1500: "Slotex E1 (38 мм) — 1500×600 (₽)",
      slotex38_e1_3000: "Slotex E1 (38 мм) — 3000×600 (₽)",
      slotex38_e1_4200: "Slotex E1 (38 мм) — 4200×600 (₽)",
      slotex38_e1_3000x800: "Slotex E1 (38 мм) — 3000×800 (₽)",
      slotex38_e1_4200x800: "Slotex E1 (38 мм) — 4200×800 (₽)",
      slotex38_e1_3000x1200: "Slotex E1 (38 мм) — 3000×1200 (₽)",
      slotex38_e1_4200x1200: "Slotex E1 (38 мм) — 4200×1200 (₽)",
      slotex38_e2_1500: "Slotex E2 (38 мм) — 1500×600 (₽)",
      slotex38_e2_3000: "Slotex E2 (38 мм) — 3000×600 (₽)",
      slotex38_e2_4200: "Slotex E2 (38 мм) — 4200×600 (₽)",
      slotex38_e2_3000x800: "Slotex E2 (38 мм) — 3000×800 (₽)",
      slotex38_e2_4200x800: "Slotex E2 (38 мм) — 4200×800 (₽)",
      slotex38_e2_3000x1200: "Slotex E2 (38 мм) — 3000×1200 (₽)",
      slotex38_e2_4200x1200: "Slotex E2 (38 мм) — 4200×1200 (₽)",
      slotex38_e3_1500: "Slotex E3 (38 мм) — 1500×600 (₽)",
      slotex38_e3_3000: "Slotex E3 (38 мм) — 3000×600 (₽)",
      slotex38_e3_4200: "Slotex E3 (38 мм) — 4200×600 (₽)",
      slotex38_e3_3000x800: "Slotex E3 (38 мм) — 3000×800 (₽)",
      slotex38_e3_4200x800: "Slotex E3 (38 мм) — 4200×800 (₽)",
      slotex38_e3_3000x1200: "Slotex E3 (38 мм) — 3000×1200 (₽)",
      slotex38_e3_4200x1200: "Slotex E3 (38 мм) — 4200×1200 (₽)",
      formstyle38_1500: "Form & Style (38 мм) — 1500×600 (₽)",
      formstyle38_3000: "Form & Style (38 мм) — 3000×600 (₽)",
      formstyle38_4100: "Form & Style (38 мм) — 4100×600 (₽)",
      formstyle38_3000x1200: "Form & Style (38 мм) — 3000×1200 (₽)",
      c12_e1_3050x1320: "Компакт 12 Slotex E1 — 3050×1320 (лист)", c12_e1_3050x650: "Компакт 12 Slotex E1 — 3050×650",
      c12_e1_1520x1320: "Компакт 12 Slotex E1 — 1520×1320", c12_e1_1520x650: "Компакт 12 Slotex E1 — 1520×650",
      c12_e1_4200x1320: "Компакт 12 Slotex E1 — 4200×1320 (лист)", c12_e1_4200x650: "Компакт 12 Slotex E1 — 4200×650",
      c12_e1_2100x1320: "Компакт 12 Slotex E1 — 2100×1320", c12_e1_2100x650: "Компакт 12 Slotex E1 — 2100×650",
      c12_e2_3050x1320: "Компакт 12 Slotex E2 — 3050×1320 (лист)", c12_e2_3050x650: "Компакт 12 Slotex E2 — 3050×650",
      c12_e2_1520x1320: "Компакт 12 Slotex E2 — 1520×1320", c12_e2_1520x650: "Компакт 12 Slotex E2 — 1520×650",
      c12_e2_4200x1320: "Компакт 12 Slotex E2 — 4200×1320 (лист)", c12_e2_4200x650: "Компакт 12 Slotex E2 — 4200×650",
      c12_e2_2100x1320: "Компакт 12 Slotex E2 — 2100×1320", c12_e2_2100x650: "Компакт 12 Slotex E2 — 2100×650",
      c12_e3_3050x1320: "Компакт 12 Slotex E3 — 3050×1320 (лист)", c12_e3_3050x650: "Компакт 12 Slotex E3 — 3050×650",
      c12_e3_1520x1320: "Компакт 12 Slotex E3 — 1520×1320", c12_e3_1520x650: "Компакт 12 Slotex E3 — 1520×650",
      c12_e3_4200x1320: "Компакт 12 Slotex E3 — 4200×1320 (лист)", c12_e3_4200x650: "Компакт 12 Slotex E3 — 4200×650",
      c12_e3_2100x1320: "Компакт 12 Slotex E3 — 2100×1320", c12_e3_2100x650: "Компакт 12 Slotex E3 — 2100×650",
      c12_fs_3050x1320: "Компакт 12 Form & Style — 3050×1320 (лист)", c12_fs_3050x650: "Компакт 12 Form & Style — 3050×650",
      c12_fs_1520x1320: "Компакт 12 Form & Style — 1520×1320", c12_fs_1520x650: "Компакт 12 Form & Style — 1520×650",
      c12_fs_4200x1320: "Компакт 12 Form & Style — 4200×1320 (лист)", c12_fs_4200x650: "Компакт 12 Form & Style — 4200×650",
      c12_fs_2100x1320: "Компакт 12 Form & Style — 2100×1320", c12_fs_2100x650: "Компакт 12 Form & Style — 2100×650",
      stonePerM: "Искусственный камень (₽/м)",
      panel1500: "Стеновая панель 1.5 м (₽)",
      panel3000: "Стеновая панель 3.0 м (₽)",
      panel4200: "Стеновая панель 4.2 м (₽)",
      glassPlainM2: "Стекло обычное/тонир. в профиле (₽/м²)",
      glassRibM2: "Стекло рифлёное в профиле (₽/м²)",
      glassProfilePerM: "Металл. профиль витрин (₽/м периметра)",
      glassHingeBlack: "Чёрные петли для стекла (₽/шт)",
      glassLedPerM: "Подсветка в стекл. шкафах (₽/м)",
      penalGlassSideBase: "Корпус бокового стекл. пенала 200–400 (₽)",
      dryerUp500: "Сушка в верхний модуль 500 мм (₽)",
      dryerUp600: "Сушка в верхний модуль 600 мм (₽)",
      dryerUp700: "Сушка в верхний модуль 700 мм (₽)",
      dryerUp800: "Сушка в верхний модуль 800 мм (₽)",
      dryerUp900: "Сушка в верхний модуль 900 мм (₽)",
      dryerLow500: "Сушка в нижний ящик 500 мм (₽)",
      dryerLow600: "Сушка в нижний ящик 600 мм (₽)",
      dryerLow700: "Сушка в нижний ящик 700 мм (₽)",
      dryerLow800: "Сушка в нижний ящик 800 мм (₽)",
      dryerLow900: "Сушка в нижний ящик 900 мм (₽)"
    };
    kHtml += '<div class="card" style="margin-bottom:0;"><h3>Эмаль, плёнка, допы и столешницы</h3><table><thead><tr><th>Позиция</th><th class="num">₽</th></tr></thead><tbody>';
    Object.keys(exLabels).forEach(function(key) {
      var val = kp.extras[key] != null ? kp.extras[key] : 0;
      kHtml += '<tr' + (key.indexOf("_m2") > 0 ? ' style="background:#eff6ff;"' : '') + '><td>' + exLabels[key] + '</td><td class="num"><input type="number" style="width:92px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="extras" data-pk="' + key + '" value="' + val + '"></td></tr>';
    });
    kHtml += '</tbody></table></div></div>';
    document.getElementById("prKitchenBox").innerHTML = kHtml;
    if (prevKSearch) filterPriceRows("prKitchenBox", prevKSearch);

    var wp = state.prices.wardrobe;
    var wLabels = {
      uvadrev_plain: "ЛДСП Увадрев однотонный (₽/лист)",
      uvadrev_wood: "ЛДСП Увадрев дерево (₽/лист)",
      egger_plain: "ЛДСП Эггер однотонный (₽/лист)",
      egger_wood: "ЛДСП Эггер дерево (₽/лист)",
      sheetAreaUvadrev: "Площадь листа Увадрев (м²)",
      sheetAreaEgger: "Площадь листа Эггер (м²)",
      sheetLUvadrev: "Длина листа Увадрев (мм)",
      sheetWUvadrev: "Ширина листа Увадрев (мм)",
      sheetLEgger: "Длина листа Эггер (мм)",
      sheetWEgger: "Ширина листа Эггер (мм)",
      film_plain: "Фасад плёнка без фрезеровки (₽/м²)",
      film_milled: "Фасад плёнка с фрезеровкой (₽/м²)",
      enamel_plain: "Фасад эмаль без фрезеровки (₽/м²)",
      enamel_milled: "Фасад эмаль с фрезеровкой (₽/м²)",
      glass_plain: "Фасад стекло в профиле (₽/м²)",
      glass_rib: "Фасад рифлёное стекло (₽/м²)",
      profilePerM: "Металлический профиль стекла (₽/м)",
      slidingLdspExtra: "Система купе для ЛДСП (₽/м²)",
      mirror_sliding: "Двери купе зеркало (₽/м²)",
      hingeLdsp: "Петля для ЛДСП (₽/шт)",
      hingeGlass: "Петля для стекла (₽/шт)",
      drawerBall: "Ящик шариковый (₽/шт)",
      drawerFirmax: "Ящик Firmax скрыт. монтажа (₽/шт)",
      pushToOpen: "Толкатель Push-to-Open (₽/шт)",
      hdfPerM2: "Задняя стенка ХДФ (₽/м²)"
    };
    var wHtml = '<div class="row no-print" style="margin-bottom:8px;"><div class="field"><input type="search" id="prWardrobeSearch" placeholder="Поиск по прайсу шкафов (например: Эггер, зеркало, петли, ящик)..." value="' + esc(prevWSearch) + '" autocomplete="off"></div></div><table><thead><tr><th>Позиция (шкафы)</th><th class="num">Значение / ₽</th></tr></thead><tbody>';
    Object.keys(wp).forEach(function(key) {
      wHtml += '<tr><td>' + esc(wLabels[key] || key) + '</td><td class="num"><input type="number" step="0.01" style="width:120px;text-align:right;" data-pg="wardrobe" data-pk="' + key + '" value="' + wp[key] + '"></td></tr>';
    });
    document.getElementById("prWardrobeBox").innerHTML = wHtml + '</tbody></table>';
    if (prevWSearch) filterPriceRows("prWardrobeBox", prevWSearch);
    renderDeliveryPrices();
    renderWorksPrices();
  }

  function renderDeliveryPrices() {
    var box = document.getElementById("prDeliveryBox");
    if (!box) return;
    var qEl = document.getElementById("prDelSearch");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var delMap = (state.prices && state.prices.delivery) || {};
    var cities = getSortedDeliveryCities();
    var filtered = q ? cities.filter(function(c) { return c.toLowerCase().indexOf(q) >= 0; }) : cities;
    var rows = filtered.map(function(city) {
      return '<tr><td><strong>' + esc(city) + '</strong></td>' +
        '<td class="num"><input type="number" style="width:104px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="delivery" data-pk="' + esc(city) + '" value="' + (Number(delMap[city]) || 0) + '"></td>' +
        '<td class="num"><button class="btn btn-sm btn-danger" type="button" data-del-city="' + esc(city) + '" title="Удалить">×</button></td></tr>';
    }).join("");
    if (!qEl) {
      box.innerHTML =
        '<div class="notice" style="margin-top:0;">Прайс доставки до подъезда (<span id="prDelCount">' + cities.length + '</span> населённых пунктов). В компании грузчиков нет — грузчик согласовывается с водителем перед доставкой (~2–3 тыс. ₽/час).</div>' +
        '<div class="row" style="margin-bottom:8px;">' +
          '<div class="field"><label>Поиск населённого пункта</label><input type="search" id="prDelSearch" placeholder="Начните вводить название..." autocomplete="off"></div>' +
          '<div class="field"><label>Добавить новый пункт</label><input type="text" id="prNewCityName" placeholder="Название нас. пункта"></div>' +
          '<div class="field sm"><label>Цена (₽)</label><input type="number" inputmode="numeric" id="prNewCityPrice" step="100" placeholder="4000"></div>' +
          '<div class="field xs" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn btn-sm btn-primary" id="prAddCityBtn" type="button">+ Добавить</button></div>' +
        '</div>' +
        '<div style="max-height:540px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">' +
          '<table><thead><tr><th>Населённый пункт</th><th class="num">Доставка (₽)</th><th class="num" style="width:42px;"></th></tr></thead><tbody id="prDelTbody">' + rows + '</tbody></table>' +
        '</div>';
    } else {
      var cntEl = document.getElementById("prDelCount");
      if (cntEl) cntEl.textContent = String(cities.length);
      var tb = document.getElementById("prDelTbody");
      if (tb) tb.innerHTML = rows || '<tr><td colspan="3" class="mod-meta">Ничего не найдено</td></tr>';
    }
  }

  function renderWorksPrices() {
    var box = document.getElementById("prWorksBox");
    if (!box) return;
    var qEl = document.getElementById("prWorksSearch");
    var q = qEl ? String(qEl.value || "").trim().toLowerCase() : "";
    var list = (state.prices && Array.isArray(state.prices.extraWorks)) ? state.prices.extraWorks : [];
    var filtered = q ? list.filter(function(it) {
      return (String(it.name || "") + " " + String(it.cat || "")).toLowerCase().indexOf(q) >= 0;
    }) : list;
    var rows = filtered.map(function(it) {
      return '<tr><td><span class="mod-meta">' + esc(it.cat || "") + '</span><br><strong>' + esc(it.name) + '</strong>' + (it.note ? (' <span class="pill">' + esc(it.note) + '</span>') : '') + '</td>' +
        '<td>' + esc(it.unit || "шт") + '</td>' +
        '<td class="num"><input type="number" style="width:96px;text-align:right;padding:3px 6px;font-size:12px;" data-pg="extraWorks" data-pk="' + esc(it.id) + '" value="' + (Number(it.price) || 0) + '"></td>' +
        '<td class="num"><button class="btn btn-sm btn-danger" type="button" data-del-work="' + esc(it.id) + '" title="Удалить">×</button></td></tr>';
    }).join("");
    if (!qEl) {
      box.innerHTML =
        '<div class="notice" style="margin-top:0;">Рекомендованные цены на доп. работы, не входящие в стоимость монтажа (<span id="prWorksCount">' + list.length + '</span> поз.). Без размеров техники заказ в работу не запускается.</div>' +
        '<div class="row" style="margin-bottom:8px;">' +
          '<div class="field"><label>Поиск работы</label><input type="search" id="prWorksSearch" placeholder="Например: мойка, розетка, вытяжка..." autocomplete="off"></div>' +
          '<div class="field"><label>Добавить работу в прайс</label><input type="text" id="prNewWorkName" placeholder="Название работы"></div>' +
          '<div class="field xs"><label>Ед.</label><input type="text" id="prNewWorkUnit" value="шт"></div>' +
          '<div class="field sm"><label>Цена (₽)</label><input type="number" inputmode="numeric" id="prNewWorkPrice" step="100" placeholder="1000"></div>' +
          '<div class="field xs" style="flex:0 0 auto;"><label>&nbsp;</label><button class="btn btn-sm btn-primary" id="prAddWorkBtn" type="button">+ Добавить</button></div>' +
        '</div>' +
        '<div style="max-height:540px;overflow-y:auto;border:1px solid var(--border);border-radius:8px;">' +
          '<table><thead><tr><th>Работа</th><th>Ед.</th><th class="num">Цена (₽)</th><th class="num" style="width:42px;"></th></tr></thead><tbody id="prWorksTbody">' + rows + '</tbody></table>' +
        '</div>';
    } else {
      var wCntEl = document.getElementById("prWorksCount");
      if (wCntEl) wCntEl.textContent = String(list.length);
      var tb = document.getElementById("prWorksTbody");
      if (tb) tb.innerHTML = rows || '<tr><td colspan="4" class="mod-meta">Ничего не найдено</td></tr>';
    }
  }


  // Прайс-лист
  function setPriceSubTab(key) {
    var map = { kitchen: "prKitchenBox", wardrobe: "prWardrobeBox", delivery: "prDeliveryBox", works: "prWorksBox" };
    var btns = { kitchen: "prTabKitchen", wardrobe: "prTabWardrobe", delivery: "prTabDelivery", works: "prTabWorks" };
    Object.keys(map).forEach(function(k) {
      var bx = document.getElementById(map[k]);
      var bt = document.getElementById(btns[k]);
      if (bx) bx.style.display = (k === key) ? "block" : "none";
      if (bt) bt.classList.toggle("btn-primary", k === key);
    });
    if (key === "delivery") renderDeliveryPrices();
    if (key === "works") renderWorksPrices();
  }
  document.getElementById("prTabKitchen").addEventListener("click", function() { setPriceSubTab("kitchen"); });
  document.getElementById("prTabWardrobe").addEventListener("click", function() { setPriceSubTab("wardrobe"); });
  document.getElementById("prTabDelivery").addEventListener("click", function() { setPriceSubTab("delivery"); });
  document.getElementById("prTabWorks").addEventListener("click", function() { setPriceSubTab("works"); });
  document.getElementById("prResetBtn").addEventListener("click", function() {
    var savedComp = (state.prices && state.prices.companyProfile) ? clone(state.prices.companyProfile) : null;
    state.prices = defaultPrices();
    if (savedComp) state.prices.companyProfile = savedComp;
    state.pricesUpdatedAt = Date.now();
    document.getElementById("prDeliveryBox").innerHTML = "";
    document.getElementById("prWorksBox").innerHTML = "";
    persist({ dirty: true, autoSync: true, debounceMs: 400 });
    renderPrices(); refreshDeliveryAndWorkSelects(); renderKitchen(); toast("Прайс сброшен к 2026");
  });
  document.getElementById("panel-prices").addEventListener("input", function(e) {
    if (e.target.id === "prKitchenSearch") { filterPriceRows("prKitchenBox", e.target.value); return; }
    if (e.target.id === "prWardrobeSearch") { filterPriceRows("prWardrobeBox", e.target.value); return; }
    if (e.target.id === "prDelSearch") { renderDeliveryPrices(); return; }
    if (e.target.id === "prWorksSearch") { renderWorksPrices(); return; }
    var pf = e.target.getAttribute("data-pf"), pg = e.target.getAttribute("data-pg"), pk = e.target.getAttribute("data-pk");
    if (!pf && !pg) return;
    var v = Number(e.target.value) || 0;
    if (pf && pg && pk) state.prices.kitchen[pf][pg][pk] = v;
    else if (pf && pk) state.prices.kitchen[pf][pk] = v;
    else if (pg === "extras" && pk) state.prices.kitchen.extras[pk] = v;
    else if (pg === "wardrobe" && pk) state.prices.wardrobe[pk] = v;
    else if (pg === "delivery" && pk) state.prices.delivery[pk] = v;
    else if (pg === "extraWorks" && pk) {
      var ew = (state.prices.extraWorks || []).find(function(x) { return x.id === pk; });
      if (ew) ew.price = v;
    }
    state.pricesUpdatedAt = Date.now();
    refreshDynamicPriceLabels();
    persist({ dirty: true, autoSync: true, debounceMs: 1800 });
  });
  document.getElementById("panel-prices").addEventListener("change", function(e) {
    var pg = e.target.getAttribute("data-pg");
    if (pg === "delivery" || pg === "extraWorks") {
      refreshDeliveryAndWorkSelects();
    }
  });
  document.getElementById("panel-prices").addEventListener("click", function(e) {
    if (e.target.id === "prAddCityBtn") {
      var nEl = document.getElementById("prNewCityName"), pEl = document.getElementById("prNewCityPrice");
      var nm = String(nEl.value || "").trim();
      var pr = Math.max(0, Math.round(Number(pEl.value) || 0));
      if (!nm) { toast("Введите название населённого пункта"); return; }
      state.prices.delivery[nm] = pr;
      state.pricesUpdatedAt = Date.now();
      nEl.value = ""; pEl.value = "";
      renderDeliveryPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Добавлено: " + nm + " — " + fmt(pr));
      return;
    }
    var delCity = e.target.getAttribute("data-del-city");
    if (delCity && state.prices.delivery && state.prices.delivery[delCity] != null) {
      delete state.prices.delivery[delCity];
      state.pricesUpdatedAt = Date.now();
      renderDeliveryPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Удалено: " + delCity);
      return;
    }
    if (e.target.id === "prAddWorkBtn") {
      var wnEl = document.getElementById("prNewWorkName"), wuEl = document.getElementById("prNewWorkUnit"), wpEl = document.getElementById("prNewWorkPrice");
      var wnm = String(wnEl.value || "").trim();
      var wun = String(wuEl.value || "шт").trim() || "шт";
      var wpr = Math.max(0, Math.round(Number(wpEl.value) || 0));
      if (!wnm) { toast("Введите название доп. работы"); return; }
      state.prices.extraWorks.push({ id: "ew_" + uid(), cat: "Пользовательские работы", name: wnm, price: wpr, unit: wun, note: "" });
      state.pricesUpdatedAt = Date.now();
      wnEl.value = ""; wpEl.value = "";
      renderWorksPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Добавлена работа: " + wnm);
      return;
    }
    var delWork = e.target.getAttribute("data-del-work");
    if (delWork && Array.isArray(state.prices.extraWorks)) {
      state.prices.extraWorks = state.prices.extraWorks.filter(function(x) { return x.id !== delWork; });
      state.pricesUpdatedAt = Date.now();
      renderWorksPrices(); refreshDeliveryAndWorkSelects();
      persist({ dirty: true, autoSync: true, debounceMs: 500 });
      toast("Работа удалена из прайса");
    }
  });



  // 5. Индексация прайса (±% с округлением до 100 ₽)
  function round100(n) { return Math.max(0, Math.round((Number(n) || 0) / 100) * 100); }
  document.getElementById("prIdxApplyBtn").addEventListener("click", function() {
    var cat = document.getElementById("prIdxCat").value;
    var pct = Number(document.getElementById("prIdxPct").value);
    if (!isFinite(pct) || pct === 0) { toast("Введите ненулевой процент (например, 7 или -5)"); return; }
    var catNames = {
      egger: "Кухни: Эггер", evogloss: "Кухни: Эвоглосс", evosoft: "Кухни: Эвософт",
      extras: "Кухни: Допы и столешницы", wardrobe: "Шкафы (денежные тарифы)",
      delivery: "Доставка", extraWorks: "Доп. работы"
    };
    var mult = 1 + pct / 100;
    if (mult <= 0.1) { toast("Слишком большое снижение цены"); return; }
    var sign = pct > 0 ? "+" : "";
    if (!window.confirm("Проиндексировать категорию «" + (catNames[cat] || cat) + "» на " + sign + pct + "% с округлением до 100 ₽?")) return;

    var changed = 0;
    if (cat === "egger" || cat === "evogloss" || cat === "evosoft") {
      var tbl = state.prices.kitchen[cat];
      ["H", "U", "B", "B9", "G", "G9"].forEach(function(g) {
        if (!tbl[g]) return;
        Object.keys(tbl[g]).forEach(function(sz) { tbl[g][sz] = round100(tbl[g][sz] * mult); changed++; });
      });
      ["P_DX_24", "P_DX_27", "P_600_24", "P_600_27", "XL_24", "XL_27", "panelM2", "sideLow", "sideUp", "sideTall"].forEach(function(key) {
        if (tbl[key] != null) { tbl[key] = round100(tbl[key] * mult); changed++; }
      });
    } else if (cat === "extras") {
      var exObj = state.prices.kitchen.extras;
      Object.keys(exObj).forEach(function(ek) { exObj[ek] = round100(exObj[ek] * mult); changed++; });
    } else if (cat === "wardrobe") {
      var wpObj = state.prices.wardrobe;
      var skipW = { sheetAreaUvadrev: 1, sheetAreaEgger: 1, sheetLUvadrev: 1, sheetWUvadrev: 1, sheetLEgger: 1, sheetWEgger: 1 };
      Object.keys(wpObj).forEach(function(wk) {
        if (skipW[wk]) return;
        wpObj[wk] = round100(wpObj[wk] * mult);
        changed++;
      });
    } else if (cat === "delivery") {
      Object.keys(state.prices.delivery || {}).forEach(function(city) {
        state.prices.delivery[city] = round100(state.prices.delivery[city] * mult);
        changed++;
      });
      refreshDeliveryAndWorkSelects();
    } else if (cat === "extraWorks") {
      (state.prices.extraWorks || []).forEach(function(ew) {
        ew.price = round100(ew.price * mult);
        changed++;
      });
      refreshDeliveryAndWorkSelects();
    }

    state.pricesUpdatedAt = Date.now();
    refreshDynamicPriceLabels();
    renderPrices();
    renderMode(state.mode, false);
    persist({ dirty: true, autoSync: true, debounceMs: 500 });
    toast("Индексация выполнена (" + sign + pct + "%, обновлено позиций: " + changed + ")");
  });
