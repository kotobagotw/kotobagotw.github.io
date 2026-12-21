// 語言切換（中文／English）：記在瀏覽器本機，不傳送到任何地方
(function () {
  var root = document.documentElement;
  var saved = null;
  try {
    var l15 = localStorage.getItem("kg.lang15");
    saved = l15 ? (l15.indexOf("zh") === 0 ? "zh" : "en") : localStorage.getItem("kg.lang");
  } catch (e) {}
  var param = new URLSearchParams(location.search).get("lang");
  var guess = (navigator.language || "zh").toLowerCase().indexOf("zh") === 0 ? "zh" : "en";
  var lang = param === "en" || param === "zh" ? param : (saved || guess);

  function apply(l) {
    root.setAttribute("data-ui", l);
    root.setAttribute("lang", l === "zh" ? "zh-Hant" : "en");
    var btn = document.getElementById("lang-btn");
    if (btn) {
      btn.textContent = l === "zh" ? "English" : "中文";
      btn.setAttribute("aria-label", l === "zh" ? "Switch to English" : "切換成中文");
    }
    var t = document.querySelector('meta[name="title-' + l + '"]');
    if (t) document.title = t.content;
  }

  apply(lang);
  document.addEventListener("DOMContentLoaded", function () {
    apply(lang);
    var btn = document.getElementById("lang-btn");
    if (btn) btn.addEventListener("click", function () {
      lang = lang === "zh" ? "en" : "zh";
      try { localStorage.setItem("kg.lang", lang); localStorage.setItem("kg.lang15", lang === "zh" ? "zh-Hant" : "en"); } catch (e) {}
      apply(lang);
    });
    var y = document.getElementById("year");
    if (y) y.textContent = String(new Date().getFullYear());
  });
})();
