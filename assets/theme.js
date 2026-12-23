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
  // 從後面看的觀眾，一男一女坐成一對。男生肩膀寬、短髮或棒球帽；女生肩膀窄、長髮／鮑伯頭／包包頭／馬尾。
  // 前面擋著戲院椅背；螢幕的光只在頭頂留下一道細細的亮邊。
  // 頭和身體分開畫，靠過去時只有頭在脖子處歪過去，身體還坐在椅子上
  function headPath(m) {
    var hx = m ? 21 : 18.5, neck = m ? 9 : 6.5, L = 50 - hx, R = 50 + hx;
    return "M50 10 C" + (50 + hx * .62) + " 10 " + R + " 19 " + R + " 33 C" + R + " 42 " + (R - 2) + " 49 " + (R - 5) + " 54 " +
      "C" + (R - 7) + " 58 " + (50 + neck + 2) + " 61 " + (50 + neck) + " 64 L" + (50 - neck) + " 64 " +
      "C" + (50 - neck - 2) + " 61 " + (L + 7) + " 58 " + (L + 5) + " 54 C" + (L + 2) + " 49 " + L + " 42 " + L + " 33 C" + L + " 19 " + (50 - hx * .62) + " 10 50 10 Z";
  }
  function torsoPath(m) {
    var sw = m ? 44 : 35, neck = m ? 9 : 6.5, ny = m ? 69 : 70;
    return "M" + (50 + neck) + " 58 L" + (50 + neck) + " " + ny + " C" + (50 + neck + 10) + " " + (ny + 2) + " " + (50 + sw - 6) + " " + (ny + 5) + " " + (50 + sw) + " " + (ny + 14) +
      " L" + (50 + sw + 3) + " 140 L" + (50 - sw - 3) + " 140 L" + (50 - sw) + " " + (ny + 14) + " C" + (50 - sw + 6) + " " + (ny + 5) + " " + (50 - neck - 10) + " " + (ny + 2) + " " + (50 - neck) + " " + ny + " L" + (50 - neck) + " 58 Z";
  }
  var EARS = '<ellipse cx="29" cy="39" rx="2.4" ry="5"/><ellipse cx="71" cy="39" rx="2.4" ry="5"/>';
  var HAIR = {
    // 男生
    short: { m: 1, d: "", ears: true, rim: "M33 24 C38 14 62 14 67 24" },
    crew:  { m: 1, d: '<path d="M29 30 C29 14 40 7 50 7 C60 7 71 14 71 30 C66 22 58 19 50 19 C42 19 34 22 29 30 Z"/>', ears: true, rim: "M32 22 C38 11 62 11 68 22" },
    cap:   { m: 1, d: '<path d="M27 32 C27 14 38 6 50 6 C62 6 73 14 73 32 Z"/><path d="M45 32 L55 32 L54 36 L46 36 Z"/>', ears: true, rim: "M30 22 C36 9 64 9 70 22" },
    // 女生
    long:  { m: 0, d: '<path d="M30 30 C28 52 30 72 22 94 C34 100 66 100 78 94 C70 72 72 52 70 30 C69 16 61 8 50 8 C39 8 31 16 30 30 Z"/>', rim: "M33 20 C38 10 62 10 67 20" },
    wave:  { m: 0, d: '<path d="M29 30 C25 50 31 62 25 76 C22 86 28 96 36 96 C44 100 56 100 64 96 C72 96 78 86 75 76 C69 62 75 50 71 30 C70 16 61 7 50 7 C39 7 30 16 29 30 Z"/>', rim: "M32 20 C38 9 62 9 68 20" },
    bob:   { m: 0, d: '<path d="M28 32 C27 48 29 58 31 64 C40 67 60 67 69 64 C71 58 73 48 72 32 C71 17 62 8 50 8 C38 8 29 17 28 32 Z"/>', rim: "M32 20 C38 10 62 10 68 20" },
    bun:   { m: 0, d: '<circle cx="50" cy="8" r="9"/>', rim: "M43 3 C46 -1 54 -1 57 3" },
    tail:  { m: 0, d: '<path d="M46 24 C39 40 42 62 50 76 C58 62 61 40 54 24 Z"/><ellipse cx="50" cy="23" rx="6" ry="4"/>', rim: "M34 22 C39 13 61 13 66 22" }
  };
  var MEN = ["short", "short", "crew", "crew", "cap"], WOMEN = ["long", "long", "wave", "bob", "bun", "tail"];
  function pick(a) { return a[(Math.random() * a.length) | 0]; }

  function person(row, opt) {
    var h = HAIR[opt.style], m = h.m;
    var dy = opt.kid ? 26 : rnd(-2, 3) + (m ? -2 : 2), sc = opt.kid ? 0.76 : (m ? rnd(1.0, 1.07) : rnd(0.92, 0.98));
    var lean = opt.lean || 0, shift = opt.shift || 0;
    // 身體：只跟著微微偏一點；頭：以脖子 (50,64) 為支點歪向伴侶
    var g = '<g fill="url(#thBody' + row + ')" transform="translate(50 ' + (70 + dy) + ') scale(' + sc + ') translate(-50 -70)">' +
      '<path d="' + torsoPath(m) + '" transform="rotate(' + (lean * 0.15 + opt.tilt * 0.3).toFixed(1) + ' 50 120) translate(' + (shift * 0.25).toFixed(1) + ' 0)"/>' +
      '<g transform="translate(' + shift + ' ' + (opt.drop || 0) + ') rotate(' + (lean || opt.tilt) + ' 50 64)">' +
      '<path d="' + headPath(m) + '"/>' + (h.ears ? EARS : "") + h.d +
      '<path class="rim" d="' + h.rim + '" fill="none" stroke="url(#thRim)" stroke-width="1.6" stroke-linecap="round"/>' +
      "</g></g>";
    var seat = '<path d="M4 140 L4 100 C4 92 10 88 18 88 L82 88 C90 88 96 92 96 100 L96 140 Z" fill="url(#thSeat' + row + ')"/>' +
      '<path d="M8 91 C10 89 14 89 18 89 L82 89 C86 89 90 89 92 91" stroke="rgba(255,255,255,.07)" stroke-width="1.4" fill="none"/>';
    return '<svg viewBox="0 -4 100 144" preserveAspectRatio="xMidYMax meet">' + (opt.empty ? "" : g) + seat + "</svg>";
  }

  function defs() {
    if (document.getElementById("thDefs")) return;
    var d = document.createElement("div");
    d.innerHTML = '<svg id="thDefs" width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="thRim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9fc4ff" stop-opacity="0"/><stop offset=".5" stop-color="#cfe0ff" stop-opacity=".55"/><stop offset="1" stop-color="#9fc4ff" stop-opacity="0"/></linearGradient>' +
      [["#3a2a34", "#1a1016"], ["#2e2029", "#120a0f"], ["#251a21", "#0a0609"]].map(function (c, i) {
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
      // 一對一對地排：每對一男一女（順序隨機），對與對之間留一點空隙
      for (var i = 0; i < n; i += 2) {
        var emptyPair = Math.random() < 0.06;
        var manLeft = Math.random() < 0.5;
        var lean = !emptyPair && Math.random() < 0.5;   // 女生把頭靠在男生肩上
        var kidPair = !emptyPair && !lean && Math.random() < 0.08;
        for (var j = 0; j < 2; j++) {
          var s = document.createElement("div");
          var isMan = (j === 0) === manLeft;
          var kid = kidPair && j === 1;
          var toward = j === 0 ? 1 : -1;            // 往伴侶那一側
          var tilt = rnd(-3, 3), shift = 0, drop = 0;
          var headLean = 0;
          if (lean) {
            if (isMan) { headLean = toward * rnd(10, 14); shift = toward * 6; }
            else { headLean = toward * rnd(30, 36); shift = toward * 14; drop = 4; }
          }
          s.className = "seat" + (emptyPair || lean ? "" : (Math.random() < 0.5 ? " sway" : "") + (Math.random() < 0.3 ? " bob" : ""));
          s.style.width = w + "px";
          if (j === 1) s.style.marginRight = (w * 0.12) + "px";
          s.style.setProperty("--d", rnd(5, 9).toFixed(1) + "s");
          s.style.setProperty("--dl", (-rnd(0, 6)).toFixed(1) + "s");
          s.style.setProperty("--a", (lean ? rnd(0.3, 0.7) : rnd(0.6, 1.6)).toFixed(1) + "deg");
          s.innerHTML = person(ri, { empty: emptyPair, kid: kid, tilt: tilt.toFixed(1), shift: shift, drop: drop, lean: headLean, style: kid ? pick(MEN.concat(WOMEN)) : pick(isMan ? MEN : (lean ? ["bun", "bob", "tail", "bun"] : WOMEN)) });
          row.appendChild(s);
        }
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
