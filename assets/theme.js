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

  // 主角情侶：觀眾席前方正中間。女生把頭靠在男生肩上，中間一桶爆米花，兩人小指之間一條發光的紅線
  function featuredCouple() {
    var rim = 'fill="none" stroke="url(#thRim)" stroke-linecap="round"';
    return '<svg viewBox="0 0 400 260" class="hero-couple" aria-hidden="true">' +
      '<defs>' +
        '<linearGradient id="hcHood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2a3c"/><stop offset=".55" stop-color="#14121d"/></linearGradient>' +
        '<linearGradient id="hcSweater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8076"/><stop offset=".65" stop-color="#3a312b"/></linearGradient>' +
        '<linearGradient id="hcPopShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="rgba(0,0,0,.45)"/><stop offset=".45" stop-color="rgba(0,0,0,.1)"/><stop offset="1" stop-color="rgba(0,0,0,.55)"/></linearGradient>' +
        '<linearGradient id="hcHairB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a3e29"/><stop offset=".7" stop-color="#2c180f"/></linearGradient>' +
        '<radialGradient id="hcHairM" cx=".5" cy=".25" r=".8"><stop offset="0" stop-color="#2c2840"/><stop offset=".8" stop-color="#0e0c16"/></radialGradient>' +
        '<linearGradient id="hcSeat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a1420"/><stop offset=".45" stop-color="#2a070e"/><stop offset="1" stop-color="#120306"/></linearGradient>' +
        '<pattern id="hcStripe" width="10" height="20" patternUnits="userSpaceOnUse"><rect width="5" height="20" fill="#c22f3b"/><rect x="5" width="5" height="20" fill="#eee2cf"/></pattern>' +
        '<filter id="hcGlow" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '</defs>' +
      // —— 男生 ——
      '<path d="M56 260 L60 188 C66 158 100 140 150 137 C200 139 230 156 240 182 L246 260 Z" fill="url(#hcHood)"/>' +
      '<path d="M112 146 C122 130 178 130 188 146 C176 156 124 156 112 146 Z" fill="#1c1a29"/>' +
      '<rect x="137" y="98" width="26" height="44" rx="10" fill="#16131f"/>' +
      '<path d="M114 84 C106 60 114 34 134 26 C140 14 160 10 172 18 C188 18 200 34 196 54 L204 52 L196 66 C198 80 192 92 186 100 L180 92 L176 106 L168 94 L160 110 L152 96 L144 110 L138 94 L130 106 L126 92 L118 100 Z" fill="url(#hcHairM)"/>' +
      '<ellipse cx="190" cy="84" rx="5" ry="10" fill="#1f1b2a"/>' +
      '<path d="M118 52 C128 28 160 18 188 34" ' + rim + ' stroke-width="2.4"/>' +
      '<path d="M196 150 C214 156 230 168 238 182" ' + rim + ' stroke-width="1.8"/>' +
      // —— 女生（身體在右邊座位，米白毛衣）——
      '<path d="M226 260 L228 206 C234 182 258 168 292 168 C326 168 346 182 352 206 L356 260 Z" fill="url(#hcSweater)"/>' +
      '<path d="M244 184 C260 172 320 170 338 186" ' + rim + ' stroke-width="1.6"/>' +
      // 脖子往男生那邊斜
      '<path d="M286 174 L246 140" stroke="#2a1b15" stroke-width="18" stroke-linecap="round"/>' +
      // 頭靠在男生肩上：後腦勺被頭髮蓋住
      '<g transform="rotate(-32 230 122)">' +
        '<ellipse cx="230" cy="120" rx="26" ry="31" fill="url(#hcHairB)"/>' +
        '<path d="M206 110 C207 92 218 88 230 88 C243 88 254 93 254 110" ' + rim + ' stroke-width="2.2"/>' +
        '<path d="M214 104 C218 116 216 132 220 146 M238 96 C244 112 242 130 246 148" stroke="rgba(255,200,160,.10)" stroke-width="1.4" fill="none"/>' +
      '</g>' +
      // 低馬尾綁著米色緞帶，長捲髮順著重力垂在背上
      '<path d="M244 140 C256 156 262 176 258 196 C254 214 264 232 262 260 L318 260 C312 238 318 220 308 202 C298 184 280 168 266 144 C258 138 250 136 244 140 Z" fill="url(#hcHairB)"/>' +
      '<path d="M266 150 C280 170 296 186 306 206 M256 170 C262 190 258 212 268 236" stroke="rgba(255,200,160,.12)" stroke-width="1.3" fill="none"/>' +
      '<path d="M266 146 C278 168 294 184 306 204" ' + rim + ' stroke-width="1.2" opacity=".55"/>' +
      '<g class="hc-ribbon" transform="translate(254 148) rotate(-20)">' +
        '<path d="M0 0 C-10 -10 -16 -2 -12 4 C-8 8 -3 4 0 0 Z M0 0 C10 -10 16 -2 12 4 C8 8 3 4 0 0 Z" fill="#eadbbd"/>' +
        '<path d="M-2 2 L-7 16 L-3 15 L0 4 Z M2 2 L6 17 L9 14 L1 3 Z" fill="#dccaa6"/>' +
        '<circle r="3" fill="#f6ebd2"/>' +
      '</g>' +
      // —— 椅背 ——
      '<path d="M36 260 L36 220 C36 212 44 208 54 208 L226 208 C234 208 238 212 238 220 L238 260 Z" fill="url(#hcSeat)"/>' +
      '<path d="M252 260 L252 220 C252 212 256 208 264 208 L372 208 C382 208 390 212 390 220 L390 260 Z" fill="url(#hcSeat)"/>' +
      '<path d="M42 210 C46 209 50 209 54 209 L226 209 M264 209 L372 209 C376 209 380 209 384 210" stroke="rgba(255,255,255,.1)" stroke-width="2" fill="none"/>' +
      // 中間的扶手和杯架，爆米花放在上面
      '<rect x="236" y="214" width="18" height="46" rx="4" fill="#0e0507"/>' +
      '<g class="hc-pop">' +
        '<path d="M228 176 L262 176 L257 218 L233 218 Z" fill="url(#hcStripe)"/>' +
        '<path d="M228 176 L262 176 L257 218 L233 218 Z" fill="url(#hcPopShade)"/>' +
        '<circle cx="232" cy="173" r="5.6" fill="#e8cd8c"/><circle cx="240" cy="168" r="6.2" fill="#f3dda3"/><circle cx="249" cy="169" r="6" fill="#e2c27c"/><circle cx="257" cy="173" r="5.4" fill="#eed497"/><circle cx="245" cy="175" r="5.2" fill="#dab570"/><circle cx="236" cy="177" r="4" fill="#efd8a0"/><circle cx="254" cy="177" r="4" fill="#e6c886"/>' +
      '</g>' +
      // 兩人的手搭在扶手邊，小指之間繫著一條發光的紅線
      '<ellipse cx="216" cy="212" rx="11" ry="6" fill="#1a1622"/>' +
      '<ellipse cx="276" cy="212" rx="10" ry="5.5" fill="#3a302a"/>' +
      '<path class="hc-thread" d="M224 213 C232 226 240 200 246 214 C252 228 262 204 268 213" stroke="#ff2f55" stroke-width="4" fill="none" filter="url(#hcGlow)"/>' +
      '<path class="hc-thread" d="M224 213 C232 226 240 200 246 214 C252 228 262 204 268 213" stroke="#ffc2cd" stroke-width="1.2" fill="none"/>' +
      '</svg>';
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
    // 主角情侶在最前面
    var hero = document.createElement("div");
    hero.className = "hero";
    hero.innerHTML = featuredCouple();
    aud.appendChild(hero);
    // 光束裡飄的灰塵
    var dust = document.createElement("div");
    dust.className = "dust";
    for (var d = 0; d < 26; d++) {
      var p = document.createElement("i");
      p.style.left = rnd(10, 90) + "%";
      p.style.bottom = rnd(0, 60) + "%";
      p.style.setProperty("--t", rnd(7, 14).toFixed(1) + "s");
      p.style.setProperty("--dl", (-rnd(0, 14)).toFixed(1) + "s");
      p.style.setProperty("--dx", rnd(-30, 30).toFixed(0) + "px");
      p.style.transform = "scale(" + rnd(.5, 1.4).toFixed(2) + ")";
      dust.appendChild(p);
    }
    aud.appendChild(dust);
    // 兩側走道的階梯燈
    [3, 6, 94, 97].forEach(function (x, i) {
      var a = document.createElement("span");
      a.className = "aisle";
      a.style.left = x + "%";
      a.style.bottom = (i % 2 ? 4 : 16) + "%";
      aud.appendChild(a);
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
