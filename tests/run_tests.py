#!/usr/bin/env python3
"""
Автоматический консольный раннер проверок для «Калькулятор мебели 2026» (PWA).
Не требует Node.js или внешних зависимостей — использует Python 3 + установленный Edge/Chrome.

Запуск:
    python tests/run_tests.py
    python tests/run_tests.py --core-only   # только чистые формульные тесты + статика
"""
import argparse
import html as html_mod
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def check_static_integrity():
    errors = []

    # 1. manifest.json
    manifest_path = os.path.join(ROOT, "manifest.json")
    try:
        manifest = json.load(open(manifest_path, encoding="utf-8"))
        if not manifest.get("name") or not manifest.get("icons"):
            errors.append("manifest.json: отсутствуют обязательные поля name/icons")
    except Exception as e:
        errors.append(f"manifest.json: ошибка JSON ({e})")

    # 2. index.html <-> sw.js precache sync
    html_text = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    sw_text = open(os.path.join(ROOT, "sw.js"), encoding="utf-8").read()
    html_scripts = re.findall(r'<script\s+src="(\./js/[^"]+)"', html_text)
    sw_urls = set(re.findall(r'"(\./[^"]+)"', sw_text))

    for sc in html_scripts:
        if sc not in sw_urls:
            errors.append(f"sw.js: скрипт {sc} отсутствует в PRECACHE_URLS")
    for u in sorted(sw_urls):
        if u == "./":
            continue
        fp = os.path.join(ROOT, u[2:].replace("/", os.sep))
        if not os.path.exists(fp):
            errors.append(f"sw.js: файл {u} из PRECACHE_URLS не найден на диске")

    # 3. Duplicate HTML IDs
    ids = re.findall(r'\bid=["\']([^"\']+)["\']', html_text)
    seen = set()
    dups = set()
    for i in ids:
        if i in seen:
            dups.add(i)
        seen.add(i)
    if dups:
        errors.append(f"index.html: дублирующиеся id: {sorted(dups)[:10]}")

    # 4. CSS brace balance
    css_text = open(os.path.join(ROOT, "css", "app.css"), encoding="utf-8").read()
    css_clean = re.sub(r"/\*.*?\*/", "", css_text, flags=re.S)
    if css_clean.count("{") != css_clean.count("}"):
        errors.append(
            f"css/app.css: дисбаланс фигурных скобок ({{={css_clean.count('{')}, }}={css_clean.count('}')})"
        )

    return errors, len(html_scripts), len(sw_urls), len(seen)


def find_browser():
    import shutil
    candidates = [
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        "/usr/bin/google-chrome",
        "/usr/bin/google-chrome-stable",
        "/usr/bin/chromium",
        "/usr/bin/chromium-browser",
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    ]
    for c in candidates:
        if os.path.exists(c):
            return c
    for cmd in ("google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "msedge"):
        found = shutil.which(cmd)
        if found:
            return found
    return None


def run_browser_tests(core_only=False):
    browser = find_browser()
    if not browser:
        return None, "Не найден Edge/Chrome для запуска JS-тестов"

    html_text = open(os.path.join(ROOT, "index.html"), encoding="utf-8").read()
    base_href = "file:///" + ROOT.replace("\\", "/").rstrip("/") + "/"
    fn_call = "window.runCoreFormulaTests()" if core_only else "window.runFormulaSelfTest()"

    runner_js = f"""
<script>
window.addEventListener("load", function() {{
  function finish(payload) {{
    var out = document.createElement("pre");
    out.id = "__CLI_TEST_REPORT__";
    out.textContent = JSON.stringify(payload);
    document.body.appendChild(out);
  }}
  try {{
    var rep = {fn_call};
    var idbRoundtrip = Promise.resolve({{ tested: false, ok: true }});
    if (window.MebelApp && window.MebelApp.MebelIDB && window.MebelApp.MebelIDB.isSupported()) {{
      var testObj = {{ ping: "ok_v53", ts: Date.now() }};
      idbRoundtrip = window.MebelApp.MebelIDB.put("__selftest_ping__", testObj)
        .then(function(putOk) {{
          if (!putOk) return {{ tested: true, ok: false, reason: "put failed" }};
          return window.MebelApp.MebelIDB.get("__selftest_ping__").then(function(rec) {{
            var readOk = !!(rec && rec.data && rec.data.ping === "ok_v53");
            return window.MebelApp.MebelIDB.del("__selftest_ping__").then(function() {{
              return {{ tested: true, ok: readOk, info: window.MebelApp.MebelIDB.getInfo() }};
            }});
          }});
        }})
        .catch(function(err) {{
          return {{ tested: true, ok: false, reason: String(err) }};
        }});
    }}
    idbRoundtrip.then(function(idbRes) {{
      finish({{
        version: window.MebelApp ? window.MebelApp.version : "",
        passed: rep.passed,
        total: rep.total,
        corePassed: rep.corePassed != null ? rep.corePassed : rep.passed,
        coreTotal: rep.coreTotal != null ? rep.coreTotal : rep.total,
        uiPassed: rep.uiPassed != null ? rep.uiPassed : 0,
        uiTotal: rep.uiTotal != null ? rep.uiTotal : 0,
        failed: (rep.results || []).filter(function(r) {{ return !r.ok; }}),
        idb: idbRes
      }});
    }});
  }} catch (err) {{
    finish({{ error: String(err && err.stack || err) }});
  }}
}});
</script>
"""
    wrapped = html_text.replace("<head>", f'<head>\n<base href="{base_href}">', 1).replace(
        "</body>", runner_js + "\n</body>", 1
    )

    fd, tmp_path = tempfile.mkstemp(prefix="mebel_selftest_", suffix=".html")
    os.close(fd)
    try:
        with open(tmp_path, "w", encoding="utf-8") as f:
            f.write(wrapped)
        file_url = "file:///" + tmp_path.replace("\\", "/")
        proc = subprocess.run(
            [
                browser,
                "--headless=new",
                "--disable-gpu",
                "--no-sandbox",
                "--allow-file-access-from-files",
                "--virtual-time-budget=12000",
                "--dump-dom",
                file_url,
            ],
            capture_output=True,
            text=True,
            timeout=35,
        )
        m = re.search(r'<pre id="__CLI_TEST_REPORT__">(.*?)</pre>', proc.stdout, re.S)
        if not m:
            return None, f"Отчёт не получен (exit={proc.returncode})"
        return json.loads(html_mod.unescape(m.group(1))), None
    finally:
        try:
            os.remove(tmp_path)
        except OSError:
            pass


def main():
    parser = argparse.ArgumentParser(description="Запуск проверок Калькулятор мебели 2026")
    parser.add_argument("--core-only", action="store_true", help="Запустить только чистые формульные тесты (без DOM)")
    args = parser.parse_args()

    print("=== 1. Статическая проверка целостности (HTML / CSS / SW / Manifest) ===")
    static_errs, n_js, n_sw, n_ids = check_static_integrity()
    if static_errs:
        for e in static_errs:
            print("  [FAIL]", e)
        sys.exit(1)
    print(f"  [OK] {n_js} JS-модулей, {n_sw} записей в sw.js, {n_ids} уникальных id, CSS валиден")

    print("\n=== 2. Запуск автотестов в браузерном движке ===")
    report, err = run_browser_tests(core_only=args.core_only)
    if err or not report:
        print("  [FAIL]", err)
        sys.exit(1)
    if report.get("error"):
        print("  [FAIL] JS exception:", report["error"])
        sys.exit(1)

    ver = report.get("version", "?")
    passed, total = report["passed"], report["total"]
    c_p, c_t = report["corePassed"], report["coreTotal"]
    u_p, u_t = report["uiPassed"], report["uiTotal"]
    print(f"  Версия: {ver}")
    if args.core_only:
        print(f"  Формулы (core): {c_p} / {c_t}")
    else:
        print(f"  Итого: {passed} / {total} (Формулы: {c_p}/{c_t} · UI/DOM: {u_p}/{u_t})")

    idb = report.get("idb") or {}
    if idb.get("tested"):
        status = "OK" if idb.get("ok") else "FAIL"
        eng = (idb.get("info") or {}).get("engine", "IndexedDB")
        print(f"  IndexedDB roundtrip (put/get/del): [{status}] ({eng})")
        if not idb.get("ok"):
            print("   Причина:", idb.get("reason"))
            sys.exit(1)

    failed = report.get("failed") or []
    if failed:
        print(f"\n  Провалено проверок: {len(failed)}")
        for f_item in failed:
            print(f"    [FAIL] {f_item.get('name')} ({f_item.get('detail', '')})")
        sys.exit(1)

    print("\nALL CHECKS PASSED!")
    sys.exit(0)


if __name__ == "__main__":
    main()
