// Kotoba Go 官方連結頁：飄浮的金色假名、卡片全息傾斜、點擊漣漪、複製連結
(function () {
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1) 夜空：星星＋慢慢往上飄的金色假名
  var cv = document.getElementById("lk-sky");
  var ctx = cv && cv.getContext("2d");
  var KANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん言字靈語日本".split("");
  var stars = [], glyphs = [], W = 0, H = 0, dpr = 1;
  function resize() {
    if (!cv) return;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    stars = [];
    var n = Math.round(W * H / 5000);
    for (var i = 0; i < n; i++) stars.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.3 + .2, p: Math.random() * 6.28 });
    glyphs = [];
    var g = Math.max(10, Math.round(W / 40));
    for (var j = 0; j < g; j++) glyphs.push(newGlyph(true));
  }
  function newGlyph(anywhere) {
    return {
      ch: KANA[(Math.random() * KANA.length) | 0],
      x: Math.random() * W,
      y: anywhere ? Math.random() * H : H + 30,
      s: 12 + Math.random() * 22,
      v: .15 + Math.random() * .45,
      a: .08 + Math.random() * .28,
      w: Math.random() * 6.28
    };
  }
  function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      ctx.globalAlpha = .35 + .35 * Math.sin(t / 900 + s.p);
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill();
    }
    ctx.textAlign = "center";
    for (var k = 0; k < glyphs.length; k++) {
      var g = glyphs[k];
      g.y -= g.v; g.w += .01;
      if (g.y < -40) glyphs[k] = g = newGlyph(false);
      ctx.globalAlpha = g.a;
      ctx.font = "900 " + g.s + "px 'Hiragino Mincho ProN','Noto Serif JP',serif";
      ctx.shadowColor = "rgba(245,196,81,.9)"; ctx.shadowBlur = 12;
      ctx.fillStyle = "#f5c451";
      ctx.fillText(g.ch, g.x + Math.sin(g.w) * 14, g.y);
      ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
    if (!reduce) requestAnimationFrame(frame);
  }
  if (ctx) {
    resize();
    addEventListener("resize", resize);
    requestAnimationFrame(frame);
  }

  // 2) 卡片：跟著游標/手指傾斜＋全息光澤；點擊漣漪
  document.querySelectorAll(".lk-card").forEach(function (el) {
    function move(x, y) {
      var r = el.getBoundingClientRect();
      var px = (x - r.left) / r.width, py = (y - r.top) / r.height;
      el.style.setProperty("--mx", (px * 100) + "%");
      el.style.setProperty("--my", (py * 100) + "%");
      if (!reduce) {
        el.style.setProperty("--ry", ((px - .5) * 10) + "deg");
        el.style.setProperty("--rx", ((.5 - py) * 10) + "deg");
      }
    }
    function reset() { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); el.classList.remove("lk-touch"); }
    el.addEventListener("pointermove", function (e) { move(e.clientX, e.clientY); });
    el.addEventListener("pointerleave", reset);
    el.addEventListener("pointerdown", function (e) {
      el.classList.add("lk-touch");
      move(e.clientX, e.clientY);
      var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) / 2;
      var rip = document.createElement("span");
      rip.className = "lk-ripple";
      rip.style.width = rip.style.height = d + "px";
      rip.style.left = (e.clientX - r.left - d / 2) + "px";
      rip.style.top = (e.clientY - r.top - d / 2) + "px";
      el.appendChild(rip);
      setTimeout(function () { rip.remove(); }, 650);
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {}
    });
    el.addEventListener("pointerup", function () { setTimeout(reset, 250); });
    el.addEventListener("pointercancel", reset);
  });

  // 3) 複製這一頁的連結
  var btn = document.getElementById("lk-copy");
  if (btn) btn.addEventListener("click", function () {
    var url = "https://kotobagotw.github.io/links.html";
    var done = function () {
      var old = btn.textContent;
      btn.textContent = (window.KG && KG.t("lk.copied")) || "已複製！";
      setTimeout(function () { btn.textContent = (window.KG && KG.t("lk.copy")) || old; }, 1600);
    };
    if (navigator.share && /Mobi|Android|iPhone|iPad/.test(navigator.userAgent)) {
      navigator.share({ title: "Kotoba Go", url: url }).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(done, done);
    }
  });
})();
