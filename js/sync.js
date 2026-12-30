/* =====================================================================
   MebelApp — js/sync.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     СОСТОЯНИЕ И РЕНДЕР UI
     ===================================================================== */
  function readSyncCfg() {
    var def = { url: "", token: "", autoSync: true, lastSyncAt: 0, pending: false };
    try {
      var raw = window.localStorage.getItem(LS_SYNC_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        url: String(parsed.url || "").trim(),
        token: String(parsed.token || "").trim(),
        autoSync: parsed.autoSync !== false,
        lastSyncAt: Number(parsed.lastSyncAt) || 0,
        pending: !!parsed.pending
      };
    } catch (e) { return def; }
  }
  function writeSyncCfg(cfg) {
    try { window.localStorage.setItem(LS_SYNC_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  var stored = readStore();
  var presetIdsMap = {};
  presets().forEach(function(pr) { presetIdsMap[pr.id] = true; });
  var initProjects;
  if (stored && Array.isArray(stored.projects) && stored.projects.length) {
    initProjects = stored.projects.map(function(p) {
      if (!p.updatedAt || !isFinite(Number(p.updatedAt)) || Number(p.updatedAt) <= 0) {
        // Существующим проектам из v10/v11 даём приоритет над свежими шаблонами (updatedAt: 1) на новом устройстве
        p.updatedAt = presetIdsMap[p.id] ? 2 : (Date.now() - 60000);
      }
      return p;
    });
  } else {
    initProjects = presets().map(function(p) { p.updatedAt = 1; return p; });
  }
  var initPricesTs = (stored && stored.pricesUpdatedAt && isFinite(Number(stored.pricesUpdatedAt)))
    ? Number(stored.pricesUpdatedAt)
    : ((stored && stored.prices) ? 1 : 0);
  var initDeleted = (stored && stored.deleted && typeof stored.deleted === "object") ? stored.deleted : {};

  var state = {
    mode: "kitchen", tab: "calc", projFilter: "all", priceTab: "kitchen",
    leadFilter: "all", leadStatusFilter: "all",
    prices: normalizePrices((stored && stored.prices) ? stored.prices : defaultPrices()),
    pricesUpdatedAt: initPricesTs,
    projects: initProjects,
    deleted: initDeleted,
    curK: null, curW: null, curC: null, curI: null, curZ: null, curLead: null
  };
  var syncCfg = readSyncCfg();
  var syncRuntime = { inFlight: false, queued: false, autoChainCount: 0, timer: null, status: "idle", error: "", pendingCloudProject: null };

  function readDraft() {
    try {
      var raw = window.localStorage.getItem(LS_DRAFT_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }
  var savedDraft = readDraft();
  var baseK = state.projects.find(function(x) { return x.kind === "kitchen"; }) || presets()[0];
  var baseW = state.projects.find(function(x) { return x.kind === "wardrobe"; }) || presets()[3];
  var baseC = state.projects.find(function(x) { return x.kind === "cabinet"; }) || defaultCabinet();
  var baseI = state.projects.find(function(x) { return x.kind === "installation"; }) || defaultInstallation();
  var baseZ = state.projects.find(function(x) { return x.kind === "workzone"; }) || defaultWorkzone();
  state.curK = normalizeKitchen(clone((savedDraft && savedDraft.curK) ? savedDraft.curK : baseK));
  state.curW = normalizeWardrobe(clone((savedDraft && savedDraft.curW) ? savedDraft.curW : baseW));
  state.curC = normalizeCabinet(clone((savedDraft && savedDraft.curC) ? savedDraft.curC : baseC));
  state.curI = normalizeInstallation(clone((savedDraft && savedDraft.curI) ? savedDraft.curI : baseI));
  state.curZ = normalizeWorkzone(clone((savedDraft && savedDraft.curZ) ? savedDraft.curZ : baseZ));
  if (savedDraft && ["kitchen", "wardrobe", "cabinet", "installation", "workzone"].indexOf(savedDraft.mode) >= 0) state.mode = savedDraft.mode;
  if (!state.curK.appliances) state.curK.appliances = defaultAppliances();

  var draftTimer = null;
  function saveDraftDebounced() {
    if (draftTimer) clearTimeout(draftTimer);
    draftTimer = setTimeout(function() {
      draftTimer = null;
      try {
        window.localStorage.setItem(LS_DRAFT_KEY, JSON.stringify({
          mode: state.mode, curK: state.curK, curW: state.curW, curC: state.curC, curI: state.curI, curZ: state.curZ, ts: Date.now()
        }));
      } catch (e) {}
    }, 250);
  }

  function cleanSnapshot(obj) {
    if (!obj) return "";
    var c = clone(obj);
    delete c.updatedAt;
    delete c._prevLayout;
    delete c._lastUpTier;
    delete c._manualEdited;
    return JSON.stringify(c);
  }

  function isProjectDirty(curObj) {
    if (!curObj) return false;
    var saved = state.projects.find(function(p) { return p.id === curObj.id; });
    if (!saved) return true;
    return cleanSnapshot(curObj) !== cleanSnapshot(saved);
  }

  function updateDirtyIndicators() {
    var kDirty = isProjectDirty(state.curK);
    var wDirty = isProjectDirty(state.curW);
    var cDirty = isProjectDirty(state.curC);
    var iDirty = isProjectDirty(state.curI);
    var zDirty = isProjectDirty(state.curZ);
    var kb = document.getElementById("kSaveBtn");
    var wb = document.getElementById("wSaveBtn");
    var cb = document.getElementById("cSaveBtn");
    var ib = document.getElementById("iSaveBtn");
    var zb = document.getElementById("zSaveBtn");
    if (kb) { kb.textContent = kDirty ? "Сохранить •" : "Сохранить"; kb.classList.toggle("btn-dirty", kDirty); }
    if (wb) { wb.textContent = wDirty ? "Сохранить •" : "Сохранить"; wb.classList.toggle("btn-dirty", wDirty); }
    if (cb) { cb.textContent = cDirty ? "Сохранить •" : "Сохранить"; cb.classList.toggle("btn-dirty", cDirty); }
    if (ib) { ib.textContent = iDirty ? "Сохранить •" : "Сохранить"; ib.classList.toggle("btn-dirty", iDirty); }
    if (zb) { zb.textContent = zDirty ? "Сохранить •" : "Сохранить"; zb.classList.toggle("btn-dirty", zDirty); }
    var msbSave = document.getElementById("msbSaveBtn");
    if (msbSave) {
      var curD = state.mode === "kitchen" ? kDirty : (state.mode === "cabinet" ? cDirty : (state.mode === "installation" ? iDirty : (state.mode === "workzone" ? zDirty : wDirty)));
      msbSave.textContent = curD ? "Сохр. •" : "Сохр.";
      msbSave.classList.toggle("btn-dirty", curD);
    }
  }

  function isSyncConfigured() {
    return !!(syncCfg.url && syncCfg.token);
  }
  function formatShortTime(ts) {
    if (!ts || ts <= 1000) return "—";
    try {
      var d = new Date(ts);
      var dd = String(d.getDate()).padStart(2, "0");
      var mm = String(d.getMonth() + 1).padStart(2, "0");
      var hh = String(d.getHours()).padStart(2, "0");
      var mi = String(d.getMinutes()).padStart(2, "0");
      return dd + "." + mm + " " + hh + ":" + mi;
    } catch (e) { return "—"; }
  }
  function calcProjectSum(p) {
    try {
      if (p.kind === "lead") return Number(p.estimatedSum) || 0;
      if (p.kind === "cabinet") return calcCabinet(p).rounded;
      if (p.kind === "installation") return calcInstallation(p).rounded;
      if (p.kind === "workzone") return calcWorkzone(p).rounded;
      return p.kind === "kitchen" ? calcKitchen(p).rounded : calcWardrobe(p).rounded;
    } catch (e) { return 0; }
  }
  function updateSyncUI() {
    var pill = document.getElementById("syncStatusPill");
    var meta = document.getElementById("syncMetaText");
    var btn = document.getElementById("syncNowBtn");
    var hBtn = document.getElementById("syncHeaderBtn");
    var det = document.getElementById("syncSettingsDetails");
    if (!pill || !meta) return;

    var configured = isSyncConfigured();
    var offline = (navigator.onLine === false);
    if (btn) btn.disabled = !configured || syncRuntime.inFlight;

    var cls = "", label = "Не настроено", hLabel = "☁", msg = "";
    if (!configured) {
      msg = "Проекты и прайс-лист пока хранятся только на этом устройстве. Вставьте URL скрипта и секретный код ниже, чтобы синхронизировать телефон и ноутбук.";
      if (det && !det.getAttribute("data-user-closed")) det.open = true;
    } else if (syncRuntime.inFlight) {
      cls = "busy"; label = "Синхронизация..."; hLabel = "↻ ...";
      msg = "Обмен данными с Google Таблицей...";
    } else if (offline) {
      cls = "warn"; label = syncCfg.pending ? "Офлайн (есть правки)" : "Офлайн"; hLabel = "☁ офл.";
      msg = (syncCfg.pending ? "Изменения сохранены локально и отправятся при появлении сети. " : "Работает локальная копия. ") +
        (syncCfg.lastSyncAt ? ("Последний обмен: " + formatShortTime(syncCfg.lastSyncAt) + ".") : "");
    } else if (syncRuntime.error) {
      cls = "err"; label = "Ошибка"; hLabel = "☁ !";
      msg = syncRuntime.error + (syncCfg.lastSyncAt ? (" (посл. успех: " + formatShortTime(syncCfg.lastSyncAt) + ")") : "");
    } else if (syncCfg.pending) {
      cls = "warn"; label = "Ожидает отправки"; hLabel = "☁ •";
      msg = "Есть локальные изменения — нажмите «Синхронизировать» или подождите автоотправки.";
    } else if (syncCfg.lastSyncAt > 0) {
      cls = "ok"; label = "Обновлено " + formatShortTime(syncCfg.lastSyncAt); hLabel = "☁ ОК";
      var pCntS = state.projects.filter(function(x) { return x.kind !== "lead"; }).length; var lCntS = state.projects.filter(function(x) { return x.kind === "lead"; }).length; msg = "Общая память активна. Проектов: " + pCntS + " · Заявок: " + lCntS + ". Последняя синхронизация: " + formatShortTime(syncCfg.lastSyncAt) + ".";
    } else {
      cls = "busy"; label = "Готово к обмену"; hLabel = "☁ Обл.";
      msg = "Настройки сохранены. Нажмите «Синхронизировать», чтобы связаться с Google Таблицей.";
    }

    pill.className = "sync-pill" + (cls ? " " + cls : "");
    pill.textContent = label;
    meta.textContent = msg;
    if (hBtn) {
      hBtn.className = "sync-header-btn" + (configured ? " visible" : "") + (cls ? " " + cls : "");
      hBtn.textContent = hLabel;
    }
  }

  function fillSyncForm() {
    var uEl = document.getElementById("syncUrlInput");
    var tEl = document.getElementById("syncTokenInput");
    var aEl = document.getElementById("syncAutoCheck");
    var det = document.getElementById("syncSettingsDetails");
    if (uEl) uEl.value = syncCfg.url || "";
    if (tEl) tEl.value = syncCfg.token || "";
    if (aEl) aEl.checked = syncCfg.autoSync !== false;
    if (det && isSyncConfigured()) det.open = false;
    updateSyncUI();
  }

  function persist(opts) {
    opts = opts || {};
    writeStore({
      prices: state.prices,
      pricesUpdatedAt: state.pricesUpdatedAt || 0,
      projects: state.projects,
      deleted: state.deleted || {}
    });
    if (opts.dirty && isSyncConfigured()) {
      syncCfg.pending = true;
      writeSyncCfg(syncCfg);
      updateSyncUI();
    }
    if (opts.autoSync && isSyncConfigured() && syncCfg.autoSync && navigator.onLine !== false) {
      scheduleCloudSync(opts.debounceMs != null ? opts.debounceMs : 350);
    }
  }

  function scheduleCloudSync(delayMs) {
    if (syncRuntime.timer) clearTimeout(syncRuntime.timer);
    syncRuntime.timer = setTimeout(function() {
      syncRuntime.timer = null;
      runCloudSync(false);
    }, Math.max(100, delayMs || 350));
  }

  function isValidGasUrl(url) {
    return /^https:\/\/script\.google\.com\/macros\/s\/[^/]+\/exec(?:\?.*)?$/.test(url);
  }

  function runCloudSync(manual) {
    if (!isSyncConfigured()) {
      if (manual) toast("Укажите URL и секретный код");
      updateSyncUI();
      return;
    }
    if (!isValidGasUrl(syncCfg.url)) {
      syncRuntime.error = "Неверный формат URL — нужен адрес веб-приложения вида https://script.google.com/macros/s/.../exec (не /edit и не /dev).";
      updateSyncUI();
      if (manual) toast("Проверьте URL веб-приложения");
      return;
    }
    if (navigator.onLine === false) {
      if (manual) toast("Нет интернета — сохранено локально");
      updateSyncUI();
      return;
    }
    if (manual) syncRuntime.autoChainCount = 0;
    if (syncRuntime.inFlight) {
      if (syncRuntime.autoChainCount < 2) syncRuntime.queued = true;
      return;
    }

    syncRuntime.inFlight = true;
    syncRuntime.error = "";
    updateSyncUI();

    var sumsMap = {};
    state.projects.forEach(function(p) { sumsMap[p.id] = calcProjectSum(p); });

    var payload = {
      action: "sync",
      token: syncCfg.token,
      projects: state.projects,
      deleted: state.deleted || {},
      prices: state.prices,
      pricesUpdatedAt: state.pricesUpdatedAt || 0,
      sums: sumsMap
    };

    var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timeoutId = controller ? setTimeout(function() { controller.abort(); }, 20000) : null;

    // text/plain — CORS simple request (без preflight OPTIONS, который Apps Script не поддерживает)
    var fetchOpts = {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload),
      redirect: "follow"
    };
    if (controller) fetchOpts.signal = controller.signal;

    fetch(syncCfg.url, fetchOpts)
      .then(function(resp) {
        return resp.text().then(function(txt) {
          if (!resp.ok) throw new Error("HTTP " + resp.status);
          var data;
          try {
            data = JSON.parse(txt);
          } catch (e) {
            if (txt.indexOf("accounts.google.com") >= 0 || txt.indexOf("<html") >= 0 || txt.indexOf("<!DOCTYPE") >= 0) {
              throw new Error("Google вернул страницу входа вместо JSON. В Apps Script выберите «У кого есть доступ: Все (Anyone)» и разверните новую версию.");
            }
            throw new Error("Не удалось прочитать ответ Google Apps Script.");
          }
          return data;
        });
      })
      .then(function(data) {
        if (!data || !data.ok) {
          throw new Error((data && data.error) ? data.error : "Сервер отклонил запрос.");
        }

        // Локально могли произойти правки во время запроса — делаем повторное слияние и у себя
        var mergedLive = {};
        var mergedDel = {};
        var allIds = {};
        var remoteLiveMap = {};
        (Array.isArray(data.projects) ? data.projects : []).forEach(function(rp) {
          if (rp && rp.id) { remoteLiveMap[rp.id] = rp; allIds[rp.id] = true; }
        });
        var localLiveMap = {};
        state.projects.forEach(function(lp) {
          if (lp && lp.id) { localLiveMap[lp.id] = lp; allIds[lp.id] = true; }
        });
        var remoteDel = (data.deleted && typeof data.deleted === "object") ? data.deleted : {};
        var localDel = state.deleted || {};
        Object.keys(remoteDel).forEach(function(id) { allIds[id] = true; });
        Object.keys(localDel).forEach(function(id) { allIds[id] = true; });

        var localNewerLeft = false;
        Object.keys(allIds).forEach(function(id) {
          var rL = remoteLiveMap[id] || null;
          var lL = localLiveMap[id] || null;
          var rD = Number(remoteDel[id]) || 0;
          var lD = Number(localDel[id]) || 0;
          var bestL = (rL && lL) ? ((Number(lL.updatedAt) || 0) > (Number(rL.updatedAt) || 0) ? lL : rL) : (rL || lL);
          var bestD = Math.max(rD, lD);
          var lTs = bestL ? (Number(bestL.updatedAt) || 0) : 0;
          if (bestD > 0 && bestD >= lTs) {
            mergedDel[id] = bestD;
            if (lD > rD) localNewerLeft = true;
          } else if (bestL) {
            mergedLive[id] = bestL;
            var rLTs = rL ? (Number(rL.updatedAt) || 0) : -1;
            var lLTs = lL ? (Number(lL.updatedAt) || 0) : -1;
            if (lL && lLTs > rLTs) localNewerLeft = true;
          }
        });

        // Очистка устаревших записей об удалении (старше 90 дней)
        var pruneCutoff = Date.now() - 90 * 24 * 60 * 60 * 1000;
        var prunedDel = {};
        Object.keys(mergedDel).forEach(function(id) {
          var tsD = Number(mergedDel[id]) || 0;
          if (tsD >= pruneCutoff) prunedDel[id] = tsD;
        });

        state.projects = Object.keys(mergedLive).map(function(id) { return mergedLive[id]; })
          .sort(function(a, b) { return (Number(b.updatedAt) || 0) - (Number(a.updatedAt) || 0); });
        state.deleted = prunedDel;

        // Проверяем, не обновился ли в облаке проект, который сейчас открыт в расчёте
        var curActiveObj = (state.mode === "wardrobe") ? state.curW : (state.mode === "cabinet" ? state.curC : (state.mode === "installation" ? state.curI : (state.mode === "workzone" ? state.curZ : state.curK)));
        if (curActiveObj && curActiveObj.id && mergedLive[curActiveObj.id]) {
          var freshCloud = mergedLive[curActiveObj.id];
          if ((Number(freshCloud.updatedAt) || 0) > (Number(curActiveObj.updatedAt) || 0)) {
            syncRuntime.pendingCloudProject = clone(freshCloud);
            showCloudUpdateBanner(freshCloud);
          }
        }

        var pricesChanged = false;
        var rPricesTs = Number(data.pricesUpdatedAt) || 0;
        if (data.prices && typeof data.prices === "object" && rPricesTs > (state.pricesUpdatedAt || 0)) {
          state.prices = normalizePrices(data.prices);
          state.pricesUpdatedAt = rPricesTs;
          pricesChanged = true;
        } else if ((state.pricesUpdatedAt || 0) > rPricesTs) {
          localNewerLeft = true;
        }

        var hasSkipWarn = Array.isArray(data.warnings) && data.warnings.length > 0;
        syncCfg.lastSyncAt = Date.now();
        syncCfg.pending = localNewerLeft || hasSkipWarn;
        syncRuntime.error = hasSkipWarn ? ("Предупреждение сервера: " + data.warnings.join("; ")) : "";
        writeSyncCfg(syncCfg);
        writeStore({
          prices: state.prices,
          pricesUpdatedAt: state.pricesUpdatedAt || 0,
          projects: state.projects,
          deleted: state.deleted
        });

        updateLeadsTabBadge();
        refreshCalcLeadSelectors();
        if (state.tab === "projects") renderProjects();
        if (state.tab === "leads") { renderLeadsList(); if (typeof renderClientCard === "function") renderClientCard(); }
        if (pricesChanged) {
          var actTag = document.activeElement ? document.activeElement.tagName : "";
          var inPriceInput = (state.tab === "prices" && actTag === "INPUT");
          refreshDeliveryAndWorkSelects();
          if (state.tab === "prices" && !inPriceInput) renderPrices();
          if (state.tab === "calc" && actTag !== "INPUT") {
            if (state.mode === "kitchen") renderKitchen();
            else if (state.mode === "cabinet") renderCabinet(false);
            else if (state.mode === "installation") renderInstallation();
            else if (state.mode === "workzone") renderWorkzone();
            else renderWardrobe(false);
          }
        }

        if (hasSkipWarn) {
          toast("Синхронизировано с предупреждением — проверьте статус облака", 4000);
        } else if (manual) {
          toast("Общая память обновлена: " + state.projects.length + " шт.");
        }
        if (localNewerLeft && !hasSkipWarn && syncRuntime.autoChainCount < 2) {
          syncRuntime.queued = true;
        } else if (!localNewerLeft && !hasSkipWarn) {
          syncRuntime.autoChainCount = 0;
        }
      })
      .catch(function(err) {
        if (err && err.name === "AbortError") {
          syncRuntime.error = "Превышено время ожидания ответа от Google (20 сек).";
        } else {
          syncRuntime.error = (err && err.message) ? err.message : "Нет связи с Google Таблицей.";
        }
        syncRuntime.autoChainCount = 0;
        if (manual) toast("Ошибка синхронизации");
      })
      .finally(function() {
        if (timeoutId) clearTimeout(timeoutId);
        syncRuntime.inFlight = false;
        updateSyncUI();
        if (syncRuntime.queued && syncRuntime.autoChainCount < 2 && navigator.onLine !== false) {
          syncRuntime.queued = false;
          syncRuntime.autoChainCount++;
          scheduleCloudSync(400);
        } else {
          syncRuntime.queued = false;
        }
      });
  }
