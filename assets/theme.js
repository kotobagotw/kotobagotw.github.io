// 主題曲：電影院。觀眾剪影、開演（燈暗＋布幕拉開＋載入 YouTube）
(function () {
  var VID = "hW9Sx47niRg";
  var cin = document.getElementById("cin");
  var screen = document.getElementById("screen");
  var play = document.getElementById("play");
  var lights = document.getElementById("lights");
  var aud = document.getElementById("audience");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // —— 觀眾：三排從後面看過去的剪影（後排小、前排大） ——
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function person(kind, shade) {
    // kind: 0 短髮 1 長髮 2 馬尾 3 帽子 4 情侶靠頭 5 小孩
    var c = shade, rim = "rgba(170,200,255,.55)";
    var head = '<ellipse cx="50" cy="38" rx="17" ry="20" fill="' + c + '"/>';
    var body = '<path d="M8 120 C10 84 26 70 50 70 C74 70 90 84 92 120 Z" fill="' + c + '"/>';
    var extra = "";
    if (kind === 1) extra = '<path d="M31 34 C30 60 28 78 34 86 L66 86 C72 78 70 60 69 34 Z" fill="' + c + '"/>';
    if (kind === 2) extra = '<ellipse cx="50" cy="22" rx="8" ry="7" fill="' + c + '"/><path d="M47 24 C40 40 44 56 50 64 C56 56 60 40 53 24Z" fill="' + c + '"/>';
    if (kind === 3) extra = '<path d="M28 30 C30 14 70 14 72 30 Z" fill="' + c + '"/><rect x="24" y="28" width="52" height="5" rx="2.5" fill="' + c + '"/>';
    var rimEl = '<path class="rim" d="M35 24 C42 16 58 16 65 24" stroke="' + rim + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>';
    return '<svg viewBox="0 0 100 120">' + body + extra + head + rimEl + "</svg>";
  }
  function build() {
    aud.innerHTML = "";
    var W = aud.clientWidth || innerWidth;
    var rows = [
      { y: 0, w: W / 15, shade: "#1a1016", n: Math.ceil(W / (W / 15)) + 2 },
      { y: 22, w: W / 10.5, shade: "#110a0f", n: Math.ceil(W / (W / 10.5)) + 2 },
      { y: 48, w: W / 7, shade: "#070407", n: Math.ceil(W / (W / 7)) + 2 }
    ];
    rows.forEach(function (r, ri) {
      var row = document.createElement("div");
      row.className = "row";
      row.style.top = r.y + "%";
      row.style.marginLeft = (ri % 2 ? -r.w / 2 : 0) + "px";
      for (var i = 0; i < r.n; i++) {
        var s = document.createElement("div");
        var empty = Math.random() < 0.06;
        s.className = "seat" + (empty ? "" : (Math.random() < 0.55 ? " sway" : "") + (Math.random() < 0.35 ? " bob" : ""));
        var w = r.w * rnd(0.88, 1.12);
        s.style.width = w + "px";
        s.style.marginTop = rnd(-4, 6) + "px";
        s.style.setProperty("--d", rnd(4, 8).toFixed(1) + "s");
        s.style.setProperty("--dl", (-rnd(0, 6)).toFixed(1) + "s");
        s.style.setProperty("--a", rnd(0.8, 2.4).toFixed(1) + "deg");
        if (!empty) s.innerHTML = person((Math.random() * 4) | 0, r.shade);
        else s.style.visibility = "hidden";
        row.appendChild(s);
      }
      aud.appendChild(row);
    });
  }
  build();
  var t;
  addEventListener("resize", function () { clearTimeout(t); t = setTimeout(build, 200); });

  // —— 開演 ——
  function start() {
    if (cin.classList.contains("playing")) return;
    cin.classList.add("dark", "playing");
    setLabel(true);
    var load = function () {
      var f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + VID + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
      f.title = (window.KG && KG.t("th.title")) || "Kotoba Go 主題曲";
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.allowFullscreen = true;
      screen.innerHTML = "";
      screen.appendChild(f);
    };
    // 等布幕拉開一點再出畫面（使用者點擊的那一刻就建立 iframe，手機才允許自動播放）
    load();
    if (!reduce) setTimeout(function () {
      var top = cin.querySelector(".stage").getBoundingClientRect().top + scrollY - 70;
      if (Math.abs(scrollY - top) > 40) scrollTo({ top: top, behavior: "smooth" });
    }, 200);
  }
  play.addEventListener("click", start);

  // 燈暗時按鈕寫「開燈」，燈亮時寫「關燈」；換語言時也跟著狀態
  function setLabel(dark) {
    var k = dark ? "th.lights" : "th.lightsOff";
    lights.setAttribute("data-i", k);
    lights.textContent = (window.KG && KG.t(k)) || (dark ? "開燈" : "關燈");
  }
  lights.addEventListener("click", function () { setLabel(cin.classList.toggle("dark")); });
})();
