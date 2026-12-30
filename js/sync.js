/* =====================================================================
   MebelApp — js/sync.js (v36 modular)
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  /* =====================================================================
     СОСТОЯНИЕ И РЕНДЕР UI
     ===================================================================== */
  function readSyncCfg() {
    var def = { url: "", token: "", autoSync: true, lastSyncAt: 0, pending: false, clockOffsetMs: 0 };
    try {
      var raw = window.localStorage.getItem(LS_SYNC_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return {
        url: String(parsed.url || "").trim(),
        token: String(parsed.token || "").trim(),
        autoSync: parsed.autoSync !== false,
        lastSyncAt: Number(parsed.lastSyncAt) || 0,
        pending: !!parsed.pending,
        clockOffsetMs: isFinite(Number(parsed.clockOffsetMs)) ? Number(parsed.clockOffsetMs) : 0
      };
    } catch (e) { return def; }
  }
  function writeSyncCfg(cfg) {
    try { window.localStorage.setItem(LS_SYNC_KEY, JSON.stringify(cfg)); } catch (e) {}
  }

  var _lastMonoTs = 0;
  function nextMonotonicTs(prevTs) {
    var offset = (syncCfg && isFinite(Number(syncCfg.clockOffsetMs))) ? Number(syncCfg.clockOffsetMs) : 0;
    var base = Date.now() + offset;
    var floor = Math.max(Number(prevTs) || 0, _lastMonoTs);
    var next = base > floor ? base : (floor + 1);
    _lastMonoTs = next;
    return next;
  }

  function stampProjectSave(proj, prevProj) {
    if (!proj || typeof proj !== "object") return proj;
    var prevTs = Math.max(Number(proj.updatedAt) || 0, Number(prevProj && prevProj.updatedAt) || 0);
    var prevRev = Math.max(Number(proj._rev) || 0, Number(prevProj && prevProj._rev) || 0);
    proj.updatedAt = nextMonotonicTs(prevTs);
    proj._rev = prevRev + 1;
    return proj;
  }

  function pickNewerProject(localP, remoteP) {
    if (!localP) return { winner: remoteP, localWon: false };
    if (!remoteP) return { winner: localP, localWon: true };
    var lTs = Number(localP.updatedAt) || 0;
    var rTs = Number(remoteP.updatedAt) || 0;
    if (lTs > rTs) return { winner: localP, localWon: true };
    if (rTs > lTs) return { winner: remoteP, localWon: false };
    var lRev = Number(localP._rev) || 0;
    var rRev = Number(remoteP._rev) || 0;
    if (lRev > rRev) return { winner: localP, localWon: true };
    return { winner: remoteP, localWon: false };
  }

  var GAS_CELL_WARN_LIMIT = 48000;
  function checkSyncPayloadLimits(projects) {
    var warns = [];
    (projects || []).forEach(function(p) {
      if (!p || typeof p !== "object") return;
      try {
        var len = JSON.stringify(p).length;
        if (len > GAS_CELL_WARN_LIMIT) {
          warns.push("Проект «" + (p.name || p.id) + "» (" + Math.round(len / 1000) + " КБ) близок к лимиту ячейки Google Таблицы (50 КБ)");
        }
      } catch (e) {}
    });
    return warns;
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
    curK: null, curW: null, curC: null, curI: null, curZ: null, curH: null, curD: null, curLead: null
  };
  var syncCfg = readSyncCfg();
  var syncRuntime = { inFlight: false, queued: false, autoChainCount: 0, timer: null, status: "idle", error: "", warnings: [], pendingCloudProject: null };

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
  var baseH = state.projects.find(function(x) { return x.kind === "hallway"; }) || defaultHallway();
  var baseD = state.projects.find(function(x) { return x.kind === "dressing"; }) || defaultDressing();
  state.curK = normalizeKitchen(clone((savedDraft && savedDraft.curK) ? savedDraft.curK : baseK));
  state.curW = normalizeWardrobe(clone((savedDraft && savedDraft.curW) ? savedDraft.curW : baseW));
  state.curC = normalizeCabinet(clone((savedDraft && savedDraft.curC) ? savedDraft.curC : baseC));
  state.curI = normalizeInstallation(clone((savedDraft && savedDraft.curI) ? savedDraft.curI : baseI));
  state.curZ = normalizeWorkzone(clone((savedDraft && savedDraft.curZ) ? savedDraft.curZ : baseZ));
  state.curH = normalizeHallway(clone((savedDraft && savedDraft.curH) ? savedDraft.curH : baseH));
  state.curD = normalizeDressing(clone((savedDraft && savedDraft.curD) ? savedDraft.curD : baseD));
  if (savedDraft && isValidMode(savedDraft.mode)) state.mode = savedDraft.mode;
  if (!state.curK.appliances) state.curK.appliances = defaultAppliances();

  var draftTimer = null;
  var userInteractedSinceBoot = false;
  function saveDraftDebounced() {
    userInteractedSinceBoot = true;
    if (draftTimer) clearTimeout(draftTimer);
    draftTimer = setTimeout(function() {
      draftTimer = null;
      var draftObj = {
        mode: state.mode, curK: state.curK, curW: state.curW, curC: state.curC, curI: state.curI, curZ: state.curZ, curH: state.curH, curD: state.curD, ts: Date.now()
      };
      if (typeof MebelIDB !== "undefined" && MebelIDB && MebelIDB.isSupported()) {
        MebelIDB.put("draft", draftObj);
      }
      try {
        window.localStorage.setItem(LS_DRAFT_KEY, JSON.stringify(draftObj));
      } catch (e) {}
    }, 250);
  }

  function hydrateFromIndexedDB() {
    if (typeof MebelIDB === "undefined" || !MebelIDB || !MebelIDB.isSupported()) return Promise.resolve(false);
    return Promise.all([MebelIDB.get("store"), MebelIDB.get("draft")]).then(function(res) {
      var idbStoreRec = res[0];
      var idbDraftRec = res[1];
      MebelIDB.markHydrated();
      var idbStore = idbStoreRec && idbStoreRec.data;
      var idbSavedAt = Number((idbStore && idbStore._savedAt) || (idbStoreRec && idbStoreRec.savedAt)) || 0;
      var shouldApplyStore = !!(idbStore && Array.isArray(idbStore.projects) && (
        storeNeedsIdbHydration ||
        !stored ||
        (idbSavedAt > 0 && idbSavedAt > (storeSavedAtFromLS || 0))
      ));

      if (shouldApplyStore) {
        if (idbStore.prices && typeof idbStore.prices === "object") {
          state.prices = normalizePrices(idbStore.prices);
          state.pricesUpdatedAt = Number(idbStore.pricesUpdatedAt) || 0;
        }
        state.projects = idbStore.projects.slice();
        state.deleted = (idbStore.deleted && typeof idbStore.deleted === "object") ? idbStore.deleted : {};
        if (!userInteractedSinceBoot) {
          var idbDraft = idbDraftRec && idbDraftRec.data;
          if (idbDraft && typeof idbDraft === "object") {
            if (idbDraft.curK) state.curK = normalizeKitchen(clone(idbDraft.curK));
            if (idbDraft.curW) state.curW = normalizeWardrobe(clone(idbDraft.curW));
            if (idbDraft.curC) state.curC = normalizeCabinet(clone(idbDraft.curC));
            if (idbDraft.curI) state.curI = normalizeInstallation(clone(idbDraft.curI));
            if (idbDraft.curZ) state.curZ = normalizeWorkzone(clone(idbDraft.curZ));
            if (idbDraft.curH) state.curH = normalizeHallway(clone(idbDraft.curH));
            if (idbDraft.curD) state.curD = normalizeDressing(clone(idbDraft.curD));
          } else {
            MODE_KEYS.forEach(function(mk) {
              var found = state.projects.find(function(x) { return x && x.kind === mk; });
              if (found) state[MODES[mk].curKey] = MODES[mk].normalize(clone(found));
            });
          }
          MODE_KEYS.forEach(function(mk) {
            if (typeof resetHistoryStack === "function") resetHistoryStack(mk, state[MODES[mk].curKey]);
          });
        }
        if (typeof updateLeadsTabBadge === "function") updateLeadsTabBadge();
        if (typeof refreshCalcLeadSelectors === "function") refreshCalcLeadSelectors();
        if (typeof refreshDeliveryAndWorkSelects === "function") refreshDeliveryAndWorkSelects();
        if (typeof refreshDynamicPriceLabels === "function") refreshDynamicPriceLabels();
        if (state.tab === "projects" && typeof renderProjects === "function") renderProjects();
        else if (state.tab === "leads" && typeof renderLeadsTab === "function") renderLeadsTab();
        else if (state.tab === "prices" && typeof renderPrices === "function") renderPrices();
        else if (state.tab === "calc") renderMode(state.mode, true);
        updateDirtyIndicators();
        updateSyncUI();
        return true;
      }

      // Первый запуск после обновления: мигрируем существующую базу localStorage -> IndexedDB
      if (!idbStore && stored) {
        MebelIDB.put("store", {
          prices: state.prices,
          pricesUpdatedAt: state.pricesUpdatedAt || 0,
          projects: state.projects,
          deleted: state.deleted || {},
          _savedAt: storeSavedAtFromLS || Date.now()
        }).then(function() { updateSyncUI(); });
      } else {
        updateSyncUI();
      }
      if (!idbDraftRec && savedDraft) {
        MebelIDB.put("draft", savedDraft);
      }
      return false;
    }).catch(function() { return false; });
  }

  function cleanSnapshot(obj) {
    if (!obj) return "";
    var c = clone(obj);
    delete c.updatedAt;
    delete c._rev;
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
    var dirtyByMode = {};
    MODE_KEYS.forEach(function(mk) {
      var def = MODES[mk];
      var isD = isProjectDirty(state[def.curKey]);
      dirtyByMode[mk] = isD;
      var btn = document.getElementById(def.saveBtnId);
      if (btn) { btn.textContent = isD ? "Сохранить •" : "Сохранить"; btn.classList.toggle("btn-dirty", isD); }
    });
    var msbSave = document.getElementById("msbSaveBtn");
    if (msbSave) {
      var curD = !!dirtyByMode[state.mode];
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
      return getModeDef(p.kind, "wardrobe").calc(p).rounded;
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
    var storNote = "";
    if (typeof MebelIDB !== "undefined" && MebelIDB) {
      var si = MebelIDB.getInfo();
      storNote = " [Хранилище: " + si.engine + (si.approxKB > 0 ? (", ~" + si.approxKB + " КБ") : "") + "]";
    }
    meta.textContent = msg + storNote;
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
    syncRuntime.warnings = checkSyncPayloadLimits(state.projects);
    updateSyncUI();

    var sumsMap = {};
    state.projects.forEach(function(p) { sumsMap[p.id] = calcProjectSum(p); });

    var payload = {
      action: "sync",
      token: syncCfg.token,
      clientTime: Date.now(),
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

    var respDateHeader = null;
    fetch(syncCfg.url, fetchOpts)
      .then(function(resp) {
        try { respDateHeader = resp.headers ? resp.headers.get("Date") : null; } catch (e) {}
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

        // Коррекция рассинхрона часов по серверному времени (data.serverTime или заголовок Date)
        var srvTs = Number(data.serverTime) || (respDateHeader ? Date.parse(respDateHeader) : 0);
        if (isFinite(srvTs) && srvTs > 1700000000000) {
          var drift = srvTs - Date.now();
          if (Math.abs(drift) > 2000 && Math.abs(drift) < 30 * 24 * 60 * 60 * 1000) {
            syncCfg.clockOffsetMs = Math.round(drift);
          } else if (Math.abs(drift) <= 2000) {
            syncCfg.clockOffsetMs = 0;
          }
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
          var picked = pickNewerProject(lL, rL);
          var bestL = picked.winner;
          var bestD = Math.max(rD, lD);
          var lTs = bestL ? (Number(bestL.updatedAt) || 0) : 0;
          if (bestD > 0 && bestD >= lTs) {
            mergedDel[id] = bestD;
            if (lD > rD) localNewerLeft = true;
          } else if (bestL) {
            mergedLive[id] = bestL;
            if (lL && picked.localWon && (!rL || (Number(lL.updatedAt) || 0) > (Number(rL.updatedAt) || 0) || (Number(lL._rev) || 0) > (Number(rL._rev) || 0))) {
              localNewerLeft = true;
            }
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
        var curActiveObj = getCurProject(state.mode);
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

        var allWarns = (syncRuntime.warnings || []).concat(Array.isArray(data.warnings) ? data.warnings : []);
        var hasSkipWarn = allWarns.length > 0;
        syncCfg.lastSyncAt = Date.now();
        syncCfg.pending = localNewerLeft || hasSkipWarn;
        syncRuntime.error = hasSkipWarn ? ("Предупреждение: " + allWarns.join("; ")) : "";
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
            renderMode(state.mode, false);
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
