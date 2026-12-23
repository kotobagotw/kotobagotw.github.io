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

  // 主角情侶（動漫風）：粗輪廓線、平塗加硬邊陰影、一撮一撮的頭髮和高光帶、看得到側臉。
  // 男生在左（亂髮、帽 T），女生把頭靠在他肩上（棕色長捲髮、米色緞帶、米白毛衣），扶手上一桶爆米花，小指間一條紅線。
  function featuredCouple() {
    var O = ' stroke="#120b10" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
    var o = ' stroke="#120b10" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round" fill="none"';
    var RIM = ' fill="none" stroke="#ffd3a1" stroke-width="2" stroke-linecap="round" opacity=".85"';
    return '<svg viewBox="0 0 400 260" class="hero-couple" aria-hidden="true">' +
      '<defs>' +
        '<pattern id="hcStripe" width="10" height="20" patternUnits="userSpaceOnUse"><rect width="5" height="20" fill="#d23744"/><rect x="5" width="5" height="20" fill="#f4ead8"/></pattern>' +
        '<linearGradient id="hcSeat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8e2030"/><stop offset=".4" stop-color="#4a0c17"/><stop offset="1" stop-color="#1c0408"/></linearGradient>' +
        '<filter id="hcGlow" x="-30%" y="-200%" width="160%" height="500%"><feGaussianBlur stdDeviation="2.4"/></filter>' +
      '</defs>' +

      // ===== 男生 =====
      // 帽 T
      '<path d="M50 260 L54 190 C60 158 96 142 150 139 C204 141 232 158 242 186 L248 260 Z" fill="#2f3556"' + O + '/>' +
      '<path d="M54 196 C60 168 84 152 112 146 C96 170 92 210 98 260 L50 260 Z" fill="#1d2140"/>' +
      '<path d="M150 150 C170 176 176 214 172 260" ' + o + ' opacity=".6"/>' +
      // 帽子堆在脖子後面
      '<path d="M104 150 C112 128 188 126 198 150 C190 166 112 168 104 150 Z" fill="#3a4168"' + O + '/>' +
      '<path d="M112 152 C126 160 176 160 190 152" ' + o + '/>' +
      '<path d="M206 146 C222 152 234 166 240 182"' + RIM + '/>' +
      // 脖子、耳朵、下巴側臉
      '<path d="M140 92 L162 92 L164 146 L138 146 Z" fill="#c4917f"' + O + '/>' +
      '<path d="M140 100 L150 100 L150 146 L138 146 Z" fill="#8f5e57"/>' +
      '<path d="M172 64 C192 66 198 92 190 108 C184 116 172 118 164 112 L166 80 Z" fill="#e9bba4"' + O + '/>' +
      '<path d="M166 98 C172 108 180 112 188 110" ' + o + ' opacity=".5"/>' +
      '<path d="M178 72 C188 70 192 82 188 94 C186 100 180 100 178 96 Z" fill="#dba792"' + O + '/>' +
      '<path d="M182 80 C185 82 185 88 183 92" ' + o + '/>' +
      // 頭髮：一撮一撮的亂髮
      '<path d="M112 92 C102 62 114 30 140 20 C158 12 184 16 196 34 C206 48 206 64 198 76 L208 84 L192 84 L190 100 L180 86 L172 108 L162 92 L154 114 L146 94 L136 110 L132 92 L120 104 L122 88 Z" fill="#232843"' + O + '/>' +
      '<path d="M112 92 C106 70 110 50 120 38 C116 60 122 80 132 92 L120 104 L122 88 Z" fill="#141729"/>' +
      '<path d="M196 34 L212 30 L200 44 Z M140 20 L136 6 L152 16 Z M168 16 L176 2 L180 20 Z" fill="#232843"' + O + '/>' +
      // 頭髮的高光帶
      '<path d="M124 50 C134 34 160 26 186 36 L182 44 L176 38 L172 48 L164 38 L160 50 L152 40 L146 52 L140 42 L134 54 Z" fill="#59649a"/>' +
      '<path d="M150 22 C140 40 138 60 142 76 M172 22 C178 44 176 64 170 82 M126 40 C122 56 124 74 130 86" ' + o + ' opacity=".7"/>' +
      '<path d="M146 18 C168 12 190 22 198 38"' + RIM + '/>' +

      // ===== 女生 =====
      // 毛衣
      '<path d="M226 260 L228 206 C234 182 258 168 292 168 C326 168 346 182 352 206 L356 260 Z" fill="#ece0cf"' + O + '/>' +
      '<path d="M228 210 C232 190 244 178 260 172 C252 196 252 230 258 260 L226 260 Z" fill="#bfae98"/>' +
      '<path d="M300 182 C298 206 304 232 300 258 M322 186 C318 210 326 234 322 258 M280 186 C276 210 282 236 278 258" stroke="#cbb9a2" stroke-width="2" fill="none" stroke-dasharray="3 3"/>' +
      '<path d="M298 172 C320 172 340 182 348 200"' + RIM + '/>' +
      // 脖子斜向男生
      '<path d="M288 178 L240 154" stroke="#120b10" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M288 178 L240 154" stroke="#e8b9a2" stroke-width="16" stroke-linecap="round"/>' +
      // 頭靠在男生肩上
      '<g transform="translate(-6 12) rotate(-28 232 122)">' +
        // 側臉（臉頰、睫毛、腮紅）
        '<path d="M244 100 C262 104 266 128 256 144 C250 150 240 150 236 146 Z" fill="#f6d2bd"' + O + '/>' +
        '<path d="M250 116 L260 113 M252 119 L261 119" ' + o + ' stroke-width="1.8"/>' +
        '<ellipse cx="253" cy="132" rx="5" ry="2.6" fill="#f29a9a" opacity=".7"/>' +
        // 後腦勺的頭髮
        '<path d="M206 122 C202 96 216 82 234 82 C252 82 264 94 260 110 C254 102 248 104 246 110 C242 122 248 134 240 148 C228 152 212 146 206 132 Z" fill="#9a5733"' + O + '/>' +
        '<path d="M206 122 C204 108 208 98 216 90 C214 110 220 132 232 148 C220 150 210 144 206 132 Z" fill="#6e3a1f"/>' +
        '<path d="M258 104 L266 124 L254 112 Z M250 96 L258 120 L246 106 Z" fill="#9a5733"' + O + '/>' +
        // 高光帶
        '<path d="M212 104 C218 90 236 86 252 92 L248 99 L243 94 L240 102 L234 94 L230 102 L225 96 L220 104 Z" fill="#d89262"/>' +
        '<path d="M226 86 C220 104 222 124 230 142 M242 86 C238 104 240 124 244 140" ' + o + ' opacity=".6"/>' +
        '<path d="M214 94 C226 82 246 82 258 96"' + RIM + '/>' +
      '</g>' +
      // 長捲髮順著背垂下
      '<g transform="translate(-6 10)">' +
      '<path d="M242 138 C258 152 266 172 260 192 C254 210 266 230 260 260 L322 260 C312 242 322 222 310 204 C298 186 282 168 268 142 C258 134 248 132 242 138 Z" fill="#9a5733"' + O + '/>' +
      '<path d="M248 146 C262 166 262 186 258 204 C254 222 262 240 258 260 L276 260 C272 236 276 212 270 192 C266 172 260 156 248 146 Z" fill="#6e3a1f"/>' +
      '<path d="M274 152 C288 172 300 190 306 210 C312 228 306 244 312 260 M266 176 C272 196 268 214 274 236" ' + o + ' opacity=".55"/>' +
      '<path d="M282 160 C294 176 302 190 308 206" stroke="#d89262" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '</g>' +
      // 緞帶
      '<g transform="translate(246 158) rotate(-20)">' +
        '<path d="M0 0 C-11 -11 -18 -2 -13 4 C-9 9 -3 4 0 0 Z M0 0 C11 -11 18 -2 13 4 C9 9 3 4 0 0 Z" fill="#f3e6c6"' + O + '/>' +
        '<path d="M-2 2 L-8 17 L-3 15 L0 4 Z M2 2 L7 18 L10 14 L1 3 Z" fill="#e2cfa6"' + o.replace('fill="none"', '') + '/>' +
        '<circle r="3.2" fill="#fff4dc"' + O + '/>' +
      '</g>' +

      // ===== 椅背、扶手 =====
      '<path d="M36 260 L36 220 C36 212 44 208 54 208 L226 208 C234 208 238 212 238 220 L238 260 Z" fill="url(#hcSeat)"' + O + '/>' +
      '<path d="M252 260 L252 220 C252 212 256 208 264 208 L372 208 C382 208 390 212 390 220 L390 260 Z" fill="url(#hcSeat)"' + O + '/>' +
      '<path d="M46 213 L226 213 M264 213 L380 213" stroke="#c9465a" stroke-width="2" opacity=".6"/>' +
      '<rect x="237" y="214" width="16" height="46" rx="4" fill="#12070a"/>' +
      // 爆米花
      '<path d="M228 176 L262 176 L257 220 L233 220 Z" fill="url(#hcStripe)"' + O + '/>' +
      '<path d="M228 176 L234 176 L237 220 L233 220 Z" fill="rgba(0,0,0,.3)"/>' +
      '<g' + O + '><circle cx="232" cy="172" r="5.6" fill="#f6dc96"/><circle cx="257" cy="172" r="5.4" fill="#f3d48a"/><circle cx="240" cy="166" r="6.2" fill="#fde9b4"/><circle cx="250" cy="167" r="6" fill="#f6dc96"/><circle cx="245" cy="174" r="5.2" fill="#fbe3a6"/></g>' +
      // 手和紅線
      '<path d="M204 212 C206 204 222 202 228 208 C230 214 222 218 212 218 C206 218 203 216 204 212 Z" fill="#c4917f"' + O + '/>' +
      '<path d="M264 208 C270 202 284 204 288 210 C288 216 280 218 272 218 C266 218 262 214 264 208 Z" fill="#f6d2bd"' + O + '/>' +
      '<path class="hc-thread" d="M226 212 C234 226 240 200 246 214 C252 228 260 204 266 212" stroke="#ff2f55" stroke-width="4" fill="none" filter="url(#hcGlow)"/>' +
      '<path class="hc-thread" d="M226 212 C234 226 240 200 246 214 C252 228 260 204 266 212" stroke="#ffd0d8" stroke-width="1.3" fill="none"/>' +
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
