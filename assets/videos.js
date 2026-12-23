// Kotoba Go 影片書架：讀 assets/ads/videos.json，一支影片排成一本書；點書抽出來，在播放器裡播放。
// 網址加 #v=<id> 可以直接打開某一支影片（方便分享）。
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function (k) { return window.KG ? window.KG.t(k) : ""; };
  var lang = function () { return window.KG ? window.KG.lang() : "zh-Hant"; };
  var caseEl = document.getElementById("shelf-case");
  var emptyEl = document.getElementById("vd-empty");
  var dlg = document.getElementById("vd-player");
  var video = document.getElementById("vd-video");
  var list = [], cur = -1, lastWidth = 0;
  var counts = {}, played = false;   // 每支影片的播放次數（來自 counter.js）
  var C = function () { return window.KGCount; };

  // 標題、說明可以寫多種語言；沒有的語言用英文，再沒有就用繁中
  function pick(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    var l = lang();
    return obj[l] || (l.indexOf("zh") === 0 ? obj["zh-Hant"] : obj.en) || obj["zh-Hant"] || obj.en || "";
  }
  function dur(s) { s = Math.round(s || 0); return s ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : ""; }

  function bookEl(v, i) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "vbook"; b.dataset.i = i;
    if (v.color) b.style.setProperty("--c", v.color);
    var title = pick(v.title);
    b.setAttribute("aria-label", title);
    b.innerHTML = '<img alt="" loading="lazy" decoding="async">' +
      '<span class="vb-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22"><path fill="#fff" d="M8 5.5v13l11-6.5z"/></svg></span>' +
      (v.duration ? '<span class="vb-dur"></span>' : "") + '<span class="vb-views" hidden></span><span class="vb-title"></span>';
    b.querySelector("img").src = v.poster;
    b.querySelector(".vb-title").textContent = title;
    if (v.duration) b.querySelector(".vb-dur").textContent = dur(v.duration);
    paintBook(b, v);
    b.addEventListener("click", function () { open(i, b); });
    return b;
  }

  // 播放次數：書封上「▶ 1,234」，播放器裡「1,234 次觀看」
  function paintBook(b, v) {
    var el = b.querySelector(".vb-views"), n = counts[v.id];
    if (!el || !n || !C()) return;   // 0 次先不顯示
    el.hidden = false; el.textContent = "\u25B6 " + C().fmt(n);
    b.setAttribute("aria-label", pick(v.title) + " · " + C().T("vd.views").replace("{n}", C().fmt(n)));
  }
  function paintPlayer() {
    var el = document.getElementById("vd-views"), v = list[cur];
    if (!el || !v || !counts[v.id] || !C()) { if (el) el.hidden = true; return; }
    el.hidden = false; C().countUp(el, counts[v.id], C().T("vd.views"));
  }
  function setCount(v, n) {
    counts[v.id] = n;
    var i = list.indexOf(v), b = caseEl.querySelector('.vbook[data-i="' + i + '"]');
    if (b) paintBook(b, v);
    if (i === cur && dlg.open) paintPlayer();
  }
  function loadCounts() {
    if (!C()) return;
    list.forEach(function (v) { if (v.id) C().get("v-" + v.id).then(function (n) { setCount(v, n); }).catch(function () {}); });
  }

  // 依寬度把書分成幾層；手機上只有一層，左右滑
  function layout() {
    var w = caseEl.clientWidth;
    if (!list.length) { emptyEl.hidden = false; return; }
    emptyEl.hidden = true;
    caseEl.querySelectorAll(".shelf").forEach(function (s) { s.remove(); });
    var per = w <= 640 ? list.length : Math.max(1, Math.floor((w - 80 + 22) / (150 + 22)));
    if (per < list.length) per = Math.ceil(list.length / Math.ceil(list.length / per)); // 每層本數平均，不會剩一本孤零零
    for (var i = 0; i < list.length; i += per) {
      var row = document.createElement("div"); row.className = "shelf";
      list.slice(i, i + per).forEach(function (v, j) { row.appendChild(bookEl(v, i + j)); });
      caseEl.appendChild(row);
    }
    lastWidth = w;
  }

  function show(i) {
    var v = list[i]; if (!v) return;
    cur = i;
    document.getElementById("vd-no").textContent = "No." + String(i + 1).padStart(2, "0");
    document.getElementById("vd-title").textContent = pick(v.title);
    document.getElementById("vd-desc").textContent = pick(v.desc);
    document.getElementById("vd-prev").disabled = i === 0;
    document.getElementById("vd-next").disabled = i === list.length - 1;
    var ve = document.getElementById("vd-views"); if (ve) { ve.dataset.n = 0; }
    paintPlayer();
    played = false;
    video.poster = v.poster; video.src = v.src;
    var p = video.play(); if (p && p.catch) p.catch(function () {});
    if (v.id) history.replaceState(null, "", "#v=" + encodeURIComponent(v.id));
  }

  function open(i, el) {
    var go = function () {
      if (el) el.classList.remove("pull");
      if (!dlg.open) dlg.showModal();
      show(i);
    };
    if (el && !reduce) { el.classList.add("pull"); setTimeout(go, 260); } else go();
  }

  function close() { if (dlg.open) dlg.close(); }
  dlg.addEventListener("close", function () {
    video.pause(); video.removeAttribute("src"); video.load();
    history.replaceState(null, "", location.pathname + location.search);
    var b = caseEl.querySelector('.vbook[data-i="' + cur + '"]'); if (b) b.focus();
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg) close(); });
  document.getElementById("vd-close").addEventListener("click", close);
  document.getElementById("vd-prev").addEventListener("click", function () { show(cur - 1); });
  document.getElementById("vd-next").addEventListener("click", function () { show(cur + 1); });
  // 真的開始播放才算一次觀看（每次打開一支影片只算一次）
  video.addEventListener("playing", function () {
    var v = list[cur];
    if (played || !v || !v.id || !C()) return;
    played = true;
    C().hit("v-" + v.id).then(function (n) { setCount(v, n); }).catch(function () {});
  });
  video.addEventListener("ended", function () { if (cur < list.length - 1) document.getElementById("vd-next").focus(); });

  window.addEventListener("resize", function () { if (Math.abs(caseEl.clientWidth - lastWidth) > 40) layout(); });
  if (window.KG) window.KG.onChange(function () {
    layout();
    if (dlg.open && list[cur]) {
      document.getElementById("vd-title").textContent = pick(list[cur].title);
      document.getElementById("vd-desc").textContent = pick(list[cur].desc);
      paintPlayer();
    }
  });

  fetch("assets/ads/videos.json", { cache: "no-cache" })
    .then(function (r) { return r.ok ? r.json() : { videos: [] }; })
    .catch(function () { return { videos: [] }; })
    .then(function (j) {
      list = j.videos || [];
      layout();
      loadCounts();
      var m = location.hash.match(/^#v=(.+)$/);
      if (m) {
        var id = decodeURIComponent(m[1]);
        var k = list.findIndex(function (v) { return v.id === id; });
        if (k >= 0) open(k, null);
      }
    });
})();
