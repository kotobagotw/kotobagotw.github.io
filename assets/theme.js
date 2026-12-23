// 主題曲：電影院。觀眾剪影、開演（燈暗＋布幕拉開＋載入 YouTube）
(function () {
  var VID = "8yCvWfNsJt4";
  var cin = document.getElementById("cin");
  var screen = document.getElementById("screen");
  var play = document.getElementById("play");
  var lights = document.getElementById("lights");
  var aud = document.getElementById("audience");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // —— 觀眾：三排從後面看過去的剪影（後排小、前排大） ——
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // 從後面看的觀眾：頭（含耳朵）、脖子、斜肩，加上不同髮型；前面擋著戲院椅背。
  // 螢幕的光沿著頭頂輪廓打出一圈亮邊。
  var HEAD = "M50 10 C63 10 71 19 71 33 C71 42 69 49 66 54 C64 58 61 61 59 63 L59 69 " +
             "C69 71 83 75 90 83 L94 140 L6 140 L10 83 C17 75 31 71 41 69 L41 63 " +
             "C39 61 36 58 34 54 C31 49 29 42 29 33 C29 19 37 10 50 10 Z";
  var EARS = '<ellipse cx="28.5" cy="38" rx="3.2" ry="6"/><ellipse cx="71.5" cy="38" rx="3.2" ry="6"/>';
  var RIM_HEAD = "M30 36 C29 20 38 11 50 11 C62 11 71 20 70 36";
  var HAIR = {
    short: { d: "", rim: RIM_HEAD },
    long:  { d: '<path d="M29 30 C27 50 29 66 24 82 C34 86 66 86 76 82 C71 66 73 50 71 30 C70 16 62 8 50 8 C38 8 30 16 29 30 Z"/>', rim: "M29 34 C28 18 38 8 50 8 C62 8 72 18 71 34", ears: false },
    bob:   { d: '<path d="M27 32 C26 48 28 58 30 62 L70 62 C72 58 74 48 73 32 C72 17 63 8 50 8 C37 8 28 17 27 32 Z"/>', rim: "M28 34 C27 18 38 8 50 8 C62 8 73 18 72 34", ears: false },
    bun:   { d: '<circle cx="50" cy="7" r="9"/>', rim: "M41 6 C42 -1 58 -1 59 6 M30 36 C29 20 38 12 50 12 C62 12 71 20 70 36" },
    tail:  { d: '<path d="M47 20 C41 34 43 54 49 66 C55 54 58 34 53 20 Z"/><ellipse cx="50" cy="20" rx="6" ry="4"/>', rim: RIM_HEAD },
    curly: { d: '<path d="M27 40 C22 34 24 26 28 22 C27 14 34 8 40 8 C44 3 56 3 60 8 C66 8 73 14 72 22 C76 26 78 34 73 40 C72 46 68 50 66 52 L34 52 C32 50 28 46 27 40 Z"/>', rim: "M26 32 C24 22 30 12 40 9 C45 4 55 4 60 9 C70 12 76 22 74 32", ears: false },
    cap:   { d: '<path d="M28 31 C28 14 38 7 50 7 C62 7 72 14 72 31 Z"/>', rim: "M28 31 C28 14 38 7 50 7 C62 7 72 14 72 31" }
  };
  var STYLES = ["short", "short", "short", "long", "long", "bob", "bun", "tail", "curly", "cap"];

  function person(row, opt) {
    var h = HAIR[opt.style];
    var tilt = opt.tilt || 0, dy = opt.kid ? 26 : rnd(-3, 4), sc = opt.kid ? 0.78 : rnd(0.94, 1.06);
    var g = '<g fill="url(#thBody' + row + ')" transform="translate(50 ' + (70 + dy) + ') rotate(' + tilt + ') scale(' + sc + ') translate(-50 -70)">' +
      '<path d="' + HEAD + '"/>' + (h.ears === false ? "" : EARS) + h.d +
      '<path class="rim" d="' + h.rim + '" fill="none" stroke="url(#thRim)" stroke-width="2.2" stroke-linecap="round"/>' +
      "</g>";
    // 戲院椅背（在人前面）
    var seat = '<path d="M4 140 L4 100 C4 92 10 88 18 88 L82 88 C90 88 96 92 96 100 L96 140 Z" fill="url(#thSeat' + row + ')"/>' +
      '<path d="M8 91 C10 89 14 89 18 89 L82 89 C86 89 90 89 92 91" stroke="rgba(255,255,255,.07)" stroke-width="1.4" fill="none"/>';
    return '<svg viewBox="0 -4 100 144" preserveAspectRatio="xMidYMax meet">' + (opt.empty ? "" : g) + seat + "</svg>";
  }

  function defs() {
    if (document.getElementById("thDefs")) return;
    var d = document.createElement("div");
    d.innerHTML = '<svg id="thDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="thRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fc4ff" stop-opacity=".15"/><stop offset=".5" stop-color="#d8e8ff" stop-opacity=".85"/><stop offset="1" stop-color="#9fc4ff" stop-opacity=".15"/></linearGradient>' +
      [["#2a1c24", "#140c11"], ["#1c1218", "#0b070a"], ["#100a0e", "#040203"]].map(function (c, i) {
        return '<linearGradient id="thBody' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".6" stop-color="' + c[1] + '"/></linearGradient>';
      }).join("") +
      [["#3a1520", "#1a080d"], ["#2a0e16", "#120508"], ["#1a070c", "#070204"]].map(function (c, i) {
        return '<linearGradient id="thSeat' + i + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".5" stop-color="' + c[1] + '"/></linearGradient>';
      }).join("") +
      "</defs></svg>";
    document.body.appendChild(d.firstChild);
  }

  function build() {
    defs();
    aud.innerHTML = "";
    var W = aud.clientWidth || innerWidth;
    var rows = [
      { y: 0, per: W < 600 ? 7 : 14 },
      { y: 20, per: W < 600 ? 5 : 10 },
      { y: 44, per: W < 600 ? 3.6 : 6.8 }
    ];
    rows.forEach(function (r, ri) {
      var row = document.createElement("div");
      row.className = "row r" + ri;
      row.style.top = r.y + "%";
      var w = W / r.per, n = Math.ceil(r.per) + 2;
      row.style.marginLeft = (ri % 2 ? -w / 2 : 0) + "px";
      var prevLean = 0;
      for (var i = 0; i < n; i++) {
        var s = document.createElement("div");
        var empty = Math.random() < 0.07;
        var kid = !empty && Math.random() < 0.08;
        // 偶爾一對靠在一起（右邊的人往左靠）
        var tilt = prevLean ? -rnd(6, 10) : rnd(-4, 4);
        prevLean = !empty && !kid && Math.random() < 0.1 ? 1 : 0;
        if (prevLean) tilt = rnd(6, 10);
        s.className = "seat" + (empty ? "" : (Math.random() < 0.5 ? " sway" : "") + (Math.random() < 0.3 ? " bob" : ""));
        s.style.width = w + "px";
        s.style.setProperty("--d", rnd(5, 9).toFixed(1) + "s");
        s.style.setProperty("--dl", (-rnd(0, 6)).toFixed(1) + "s");
        s.style.setProperty("--a", rnd(0.6, 1.6).toFixed(1) + "deg");
        s.innerHTML = person(ri, { empty: empty, kid: kid, tilt: tilt.toFixed(1), style: STYLES[(Math.random() * STYLES.length) | 0] });
        row.appendChild(s);
      }
      aud.appendChild(row);
    });
  }
  // 布幕的布褶：k=0 在最外側。收好後整束布幕要完全落在螢幕外框的外面，不蓋到影片。
  // 單位都是「螢幕外框寬度的 %」：布幕寬 56、左邊從 -4 開始，所以外框左緣在布幕座標的 4。
  function curtains() {
    var N = 18, W = 56, EDGE = 4;
    document.querySelectorAll(".curtain").forEach(function (c) {
      c.style.setProperty("--n", N);
      var html = "", ws = [];
      for (var k = 0; k < N; k++) ws.push(rnd(1.5, 2.3));
      // 收好後：整束靠在外框外側，越外面越擠
      var acc = EDGE - 0.8;
      var tos = [];
      for (var j = N - 1; j >= 0; j--) {
        var fw = W / N * ws[j];
        tos[j] = acc - fw;
        acc -= W / N * 0.52;
      }
      for (var k = 0; k < N; k++) {
        var fw2 = W / N * ws[k];
        var x = (tos[k] - k * W / N) / fw2 * 100;
        html += '<div class="fold" style="--k:' + k + ";--w:" + ws[k].toFixed(2) + ";--x:" + x.toFixed(1) + "%;--od:" + ((N - 1 - k) * 0.03).toFixed(3) + 's">' +
          '<div class="cloth" style="--b:' + rnd(0.82, 1.12).toFixed(2) + ";--t:" + rnd(6, 10).toFixed(1) + "s;--dl:" + (-rnd(0, 8)).toFixed(1) + "s;--s:" + rnd(.2, .6).toFixed(2) + 'deg"></div></div>';
      }
      c.innerHTML = html;
    });
  }
  curtains();
  build();
  var t;
  addEventListener("resize", function () { clearTimeout(t); t = setTimeout(build, 200); });

  // —— 開演 ——
  function start() {
    if (cin.classList.contains("playing") || cin.dataset.starting) return;
    cin.dataset.starting = "1";
    // 點擊的那一刻就建立 iframe（手機才允許自動播放），先藏在布幕後面
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + VID + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    f.title = (window.KG && KG.t("th.title")) || "Kotoba Go 主題曲";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    screen.innerHTML = "";
    screen.appendChild(f);
    // 先把大螢幕捲到畫面中，捲完再拉開布幕（同時捲動和拉幕會卡）
    var top = cin.querySelector(".stage").getBoundingClientRect().top + scrollY - 70;
    var need = !reduce && Math.abs(scrollY - top) > 40;
    if (need) scrollTo({ top: top, behavior: "smooth" });
    setTimeout(function () {
      cin.classList.add("dark", "playing");
      setLabel(true);
    }, need ? 550 : 30);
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
