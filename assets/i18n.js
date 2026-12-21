// Kotoba Go 官網多語系：15 種語言（與 App 相同）。
// 頁面本身寫的是繁體中文；其他語言從 assets/i18n/<code>.json 載入，選擇記在瀏覽器本機，不傳送到任何地方。
(function () {
  var LANGS = [
    ["zh-Hant", "繁體中文"], ["zh-Hans", "简体中文"], ["en", "English"], ["ja", "日本語"],
    ["ko", "한국어"], ["fr", "Français"], ["de", "Deutsch"], ["es", "Español"],
    ["it", "Italiano"], ["pt", "Português"], ["ru", "Русский"], ["vi", "Tiếng Việt"],
    ["th", "ไทย"], ["id", "Bahasa Indonesia"], ["ar", "العربية"]
  ];
  var CODES = LANGS.map(function (l) { return l[0]; });
  var root = document.documentElement;
  var base = {};        // 繁中原文（從頁面讀出）
  var dict = {};        // 目前語言的字串
  var cache = {};
  var current = "zh-Hant";
  var listeners = [];

  function detect() {
    var q = new URLSearchParams(location.search).get("lang");
    if (q && CODES.indexOf(q) >= 0) return q;
    try {
      var s = localStorage.getItem("kg.lang15");
      if (s && CODES.indexOf(s) >= 0) return s;
      var old = localStorage.getItem("kg.lang");
      if (old === "en") return "en";
      if (old === "zh") return "zh-Hant";
    } catch (e) {}
    var prefs = navigator.languages || [navigator.language || "zh-Hant"];
    for (var i = 0; i < prefs.length; i++) {
      var p = String(prefs[i]).toLowerCase();
      if (p.indexOf("zh") === 0) {
        return (p.indexOf("hans") >= 0 || p === "zh-cn" || p === "zh-sg") ? "zh-Hans" : "zh-Hant";
      }
      var two = p.slice(0, 2);
      if (two === "in") two = "id";
      if (CODES.indexOf(two) >= 0) return two;
    }
    return "en";
  }

  function t(key) {
    if (dict[key] != null) return dict[key];
    if (current !== "zh-Hant" && cache.en && cache.en[key] != null) return cache.en[key];
    return base[key] != null ? base[key] : "";
  }

  function collectBase() {
    document.querySelectorAll("[data-i]").forEach(function (el) {
      var k = el.getAttribute("data-i");
      if (!(k in base)) base[k] = el.textContent;
    });
    document.querySelectorAll("[data-ih]").forEach(function (el) {
      var k = el.getAttribute("data-ih");
      if (!(k in base)) base[k] = el.innerHTML;
    });
    document.querySelectorAll("[data-i-content]").forEach(function (el) {
      var k = el.getAttribute("data-i-content");
      if (!(k in base)) base[k] = el.getAttribute("content");
    });
    document.querySelectorAll("[data-i-attr]").forEach(function (el) {
      el.getAttribute("data-i-attr").split(";").forEach(function (pair) {
        var p = pair.split(":"), k = p[1];
        if (k && !(k in base)) base[k] = el.getAttribute(p[0]);
      });
    });
    document.querySelectorAll("[data-rotate]").forEach(function (el) {
      var k = el.getAttribute("data-rotate");
      if (!(k in base)) base[k] = el.getAttribute("data-words") || "";
    });
  }

  function apply() {
    root.setAttribute("lang", current);
    root.setAttribute("dir", current === "ar" ? "rtl" : "ltr");
    root.setAttribute("data-zh", current.indexOf("zh") === 0 ? "1" : "0");
    document.querySelectorAll("[data-i]").forEach(function (el) {
      var v = t(el.getAttribute("data-i"));
      if (el.tagName === "TITLE") document.title = v; else el.textContent = v;
    });
    document.querySelectorAll("[data-ih]").forEach(function (el) { el.innerHTML = t(el.getAttribute("data-ih")); });
    document.querySelectorAll("[data-i-content]").forEach(function (el) { el.setAttribute("content", t(el.getAttribute("data-i-content"))); });
    document.querySelectorAll("[data-i-attr]").forEach(function (el) {
      el.getAttribute("data-i-attr").split(";").forEach(function (pair) {
        var p = pair.split(":");
        if (p[1]) el.setAttribute(p[0], t(p[1]));
      });
    });
    var sel = document.getElementById("lang-select");
    if (sel) sel.value = current;
    listeners.forEach(function (fn) { try { fn(current); } catch (e) {} });
  }

  function load(code) {
    if (code === "zh-Hant") return Promise.resolve({});
    if (cache[code]) return Promise.resolve(cache[code]);
    return fetch("assets/i18n/" + code + ".json", { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { cache[code] = j; return j; });
  }

  function setLang(code, save) {
    if (CODES.indexOf(code) < 0) code = "en";
    var needEn = code !== "zh-Hant" && code !== "en" && !cache.en;
    return Promise.all([load(code), needEn ? load("en").catch(function () { return {}; }) : null])
      .then(function (r) {
        current = code; dict = r[0] || {};
        if (save) { try { localStorage.setItem("kg.lang15", code); localStorage.setItem("kg.lang", code.indexOf("zh") === 0 ? "zh" : "en"); } catch (e) {} }
        apply();
      })
      .catch(function () { if (code !== "en") return setLang("en", false); });
  }

  window.KG = {
    t: t,
    lang: function () { return current; },
    onChange: function (fn) { listeners.push(fn); },
    setLang: setLang
  };

  document.addEventListener("DOMContentLoaded", function () {
    collectBase();
    var sel = document.getElementById("lang-select");
    if (sel) {
      LANGS.forEach(function (l) {
        var o = document.createElement("option");
        o.value = l[0]; o.textContent = l[1]; o.lang = l[0];
        sel.appendChild(o);
      });
      sel.addEventListener("change", function () { setLang(sel.value, true); });
    }
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
    var want = detect();
    if (want === "zh-Hant") apply(); else setLang(want, false);
  });
})();
