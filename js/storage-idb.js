/* =====================================================================
   MebelApp — js/storage-idb.js (v53 modular: Хранилище IndexedDB + fallback)
   Снимает лимит ~5 МБ localStorage для проектов и заявок, с прозрачной
   автомиграцией и безопасным откатом на localStorage при недоступности IDB.
   ===================================================================== */
window.MebelApp = window.MebelApp || {};

  var IDB_NAME = "mebel_calc_2026_db";
  var IDB_VERSION = 1;
  var IDB_STORE = "kv";

  var MebelIDB = (function() {
    var dbPromise = null;
    var stateInfo = {
      supported: (typeof window !== "undefined" && !!window.indexedDB),
      ready: false,
      hydrated: false,
      lsOverflow: false,
      approxBytes: 0,
      lastWriteAt: 0,
      lastError: ""
    };

    function openDB() {
      if (!stateInfo.supported) return Promise.reject(new Error("IndexedDB unavailable"));
      if (dbPromise) return dbPromise;
      dbPromise = new Promise(function(resolve, reject) {
        try {
          var req = window.indexedDB.open(IDB_NAME, IDB_VERSION);
          req.onupgradeneeded = function(ev) {
            var db = ev.target.result;
            if (!db.objectStoreNames.contains(IDB_STORE)) {
              db.createObjectStore(IDB_STORE, { keyPath: "key" });
            }
          };
          req.onsuccess = function(ev) {
            var db = ev.target.result;
            stateInfo.ready = true;
            stateInfo.lastError = "";
            db.onversionchange = function() {
              try { db.close(); } catch (e) {}
              dbPromise = null;
              stateInfo.ready = false;
            };
            db.onclose = function() {
              dbPromise = null;
              stateInfo.ready = false;
            };
            resolve(db);
          };
          req.onerror = function() {
            dbPromise = null;
            stateInfo.ready = false;
            stateInfo.lastError = (req.error && req.error.message) ? req.error.message : "IDB open error";
            reject(req.error || new Error(stateInfo.lastError));
          };
          req.onblocked = function() {
            stateInfo.lastError = "IDB blocked by another tab";
          };
        } catch (err) {
          dbPromise = null;
          stateInfo.ready = false;
          stateInfo.lastError = (err && err.message) ? err.message : "IDB exception";
          reject(err);
        }
      });
      return dbPromise;
    }

    function put(key, data) {
      if (!stateInfo.supported) return Promise.resolve(false);
      var rec = { key: String(key), data: data, savedAt: Date.now() };
      return openDB().then(function(db) {
        return new Promise(function(resolve, reject) {
          try {
            var tx = db.transaction(IDB_STORE, "readwrite");
            var st = tx.objectStore(IDB_STORE);
            st.put(rec);
            tx.oncomplete = function() {
              stateInfo.lastWriteAt = rec.savedAt;
              stateInfo.lastError = "";
              try {
                if (key === "store") stateInfo.approxBytes = JSON.stringify(data).length * 2;
              } catch (e) {}
              resolve(true);
            };
            tx.onerror = function() {
              stateInfo.lastError = (tx.error && tx.error.message) ? tx.error.message : "IDB write error";
              reject(tx.error || new Error(stateInfo.lastError));
            };
            tx.onabort = function() {
              stateInfo.lastError = (tx.error && tx.error.message) ? tx.error.message : "IDB write aborted";
              reject(tx.error || new Error(stateInfo.lastError));
            };
          } catch (err) {
            stateInfo.lastError = (err && err.message) ? err.message : "IDB tx error";
            reject(err);
          }
        });
      }).catch(function() {
        return false;
      });
    }

    function get(key) {
      if (!stateInfo.supported) return Promise.resolve(null);
      return openDB().then(function(db) {
        return new Promise(function(resolve) {
          try {
            var tx = db.transaction(IDB_STORE, "readonly");
            var st = tx.objectStore(IDB_STORE);
            var req = st.get(String(key));
            req.onsuccess = function() {
              var res = req.result || null;
              if (res && key === "store" && res.data) {
                try { stateInfo.approxBytes = JSON.stringify(res.data).length * 2; } catch (e) {}
              }
              resolve(res);
            };
            req.onerror = function() { resolve(null); };
          } catch (err) {
            resolve(null);
          }
        });
      }).catch(function() {
        return null;
      });
    }

    function del(key) {
      if (!stateInfo.supported) return Promise.resolve(false);
      return openDB().then(function(db) {
        return new Promise(function(resolve) {
          try {
            var tx = db.transaction(IDB_STORE, "readwrite");
            tx.objectStore(IDB_STORE).delete(String(key));
            tx.oncomplete = function() { resolve(true); };
            tx.onerror = function() { resolve(false); };
          } catch (err) { resolve(false); }
        });
      }).catch(function() { return false; });
    }

    function getInfo() {
      var engine = "localStorage";
      if (stateInfo.supported && stateInfo.ready) {
        engine = stateInfo.lsOverflow ? "IndexedDB (основное)" : "IndexedDB + localStorage";
      } else if (stateInfo.supported) {
        engine = "IndexedDB (инициализация)";
      }
      return {
        supported: stateInfo.supported,
        ready: stateInfo.ready,
        hydrated: stateInfo.hydrated,
        lsOverflow: stateInfo.lsOverflow,
        engine: engine,
        approxKB: Math.round((stateInfo.approxBytes || 0) / 1024),
        lastWriteAt: stateInfo.lastWriteAt,
        lastError: stateInfo.lastError
      };
    }

    function setLsOverflow(flag) { stateInfo.lsOverflow = !!flag; }
    function markHydrated() { stateInfo.hydrated = true; }

    return {
      isSupported: function() { return stateInfo.supported; },
      openDB: openDB,
      put: put,
      get: get,
      del: del,
      getInfo: getInfo,
      setLsOverflow: setLsOverflow,
      markHydrated: markHydrated
    };
  })();
