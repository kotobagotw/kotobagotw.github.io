// Kotoba Go 觀看人次：用免費的 Abacus 計數服務（abacus.jasoncameron.dev，不用帳號、不用 Cookie）。
// 只累計次數，不送出任何個人資料。網站本身是靜態網頁，所以數字存在 Abacus 那邊。
// - 全站瀏覽人次：每個瀏覽器分頁階段（session）只算一次，顯示在每一頁的頁尾。
// - 影片播放次數：由 videos.js 呼叫 KGCount.hit("v-<id>")。
// 不是正式網址（例如本機測試）時只讀數字、不加一，避免灌水。
(function () {
  var API = "https://abacus.jasoncameron.dev";
  var NS = "kotobagotw";
  var LIVE = location.hostname === "kotobagotw.github.io";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var DEF = { "ft.views": "累計瀏覽 {n} 人次", "vd.views": "{n} 次觀看" };
  function T(k) { var s = window.KG ? window.KG.t(k) : ""; return s || DEF[k] || ""; }
  function lang() { return window.KG ? window.KG.lang() : "zh-Hant"; }
  function fmt(n) { try { return new Intl.NumberFormat(lang()).format(n); } catch (e) { return String(n); } }

  function call(kind, key) {
    return fetch(API + "/" + kind + "/" + NS + "/" + encodeURIComponent(key), { cache: "no-store" })
      .then(function (r) {
        if (r.status === 404) return { value: 0 };   // 還沒有人看過：當作 0
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (j) { return typeof j.value === "number" && j.value >= 0 ? j.value : 0; });
  }
  function get(key) { return call("get", key); }
  function hit(key) { return LIVE ? call("hit", key) : get(key); }

  // 數字由小往上跳到目標值
  function countUp(el, to, tpl) {
    var from = Number(el.dataset.n || 0); el.dataset.n = to;
    var paint = function (n) { el.textContent = (tpl || "{n}").replace("{n}", fmt(n)); };
    if (reduce || to - from < 2) { paint(to); return; }
    var start = performance.now(), ms = Math.min(1600, 500 + (to - from) * 4);
    (function step(now) {
      var p = Math.min(1, (now - start) / ms), e = 1 - Math.pow(1 - p, 3);
      paint(Math.round(from + (to - from) * e));
      if (p < 1) requestAnimationFrame(step);
    })(start);
  }

  window.KGCount = { get: get, hit: hit, fmt: fmt, T: T, countUp: countUp };

  // 頁尾：全站累計瀏覽人次
  var box = document.getElementById("site-views");
  if (!box) return;
  var out = box.querySelector(".v-num");
  var counted = false;
  try { counted = sessionStorage.getItem("kg-site-hit") === "1"; } catch (e) {}
  (counted ? get("site") : hit("site")).then(function (n) {
    try { sessionStorage.setItem("kg-site-hit", "1"); } catch (e) {}
    box.hidden = false;
    countUp(out, n, T("ft.views"));
    if (window.KG) window.KG.onChange(function () { countUp(out, n, T("ft.views")); });
  }).catch(function () { /* 計數服務連不上就不顯示 */ });
})();
