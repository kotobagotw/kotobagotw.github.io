// Kotoba Go 首頁互動：進場動畫、漢字飄落、數字跳動、輪播字、影片聲音、試玩題、日檢進度條、傾斜與視差、跑馬燈
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function (k) { return window.KG ? window.KG.t(k) : ""; };
  var lang = function () { return window.KG ? window.KG.lang() : "zh-Hant"; };

  // 1. 進場動畫（同一區塊內依序出現）
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
      if (e.target.matches(".count")) countUp(e.target.querySelector("[data-count]"));
      if (e.target.id === "levels") lightLevels(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }) : null;
  var groups = new Map();
  document.querySelectorAll(".reveal, #levels").forEach(function (el) {
    var parent = el.closest("section") || document.body;
    var n = groups.get(parent) || 0; groups.set(parent, n + 1);
    el.style.setProperty("--d", Math.min(n * 0.07, 0.5) + "s");
    if (io && !reduce) io.observe(el); else { el.classList.add("in"); if (el.matches(".count")) countUp(el.querySelector("[data-count]"), true); if (el.id === "levels") lightLevels(el); }
  });
  document.querySelectorAll(".count").forEach(function (c) { if (!c.classList.contains("reveal")) countUp(c.querySelector("[data-count]")); });

  // 2. 數字跳動
  function fmt(n) { try { return n.toLocaleString(lang() === "ar" ? "ar" : lang()); } catch (e) { return String(n); } }
  function countUp(el, instant) {
    if (!el || el._done) return; el._done = true;
    var to = +el.getAttribute("data-count"), plus = el.hasAttribute("data-plus") ? "+" : "";
    if (reduce || instant) { el.textContent = fmt(to) + plus; return; }
    var dur = 1600 + Math.min(to, 14000) / 14000 * 600, t0 = performance.now();
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
      el.textContent = fmt(Math.round(to * e)) + (p === 1 ? plus : "");
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  if (window.KG) window.KG.onChange(function () {
    document.querySelectorAll("[data-count]").forEach(function (el) { if (el._done) el.textContent = fmt(+el.getAttribute("data-count")) + (el.hasAttribute("data-plus") ? "+" : ""); });
  });

  // 3. 漢字飄落
  var rain = document.getElementById("kanji-rain");
  if (rain && !reduce) {
    var chars = "言語学日本読書話聞漢字文道夢合格七水火山川花月星風雲光心力友愛学".split("");
    var count = window.innerWidth < 700 ? 14 : 26;
    for (var i = 0; i < count; i++) {
      var s = document.createElement("span");
      s.textContent = chars[(Math.random() * chars.length) | 0];
      if (Math.random() < 0.35) s.className = "g";
      s.style.left = (Math.random() * 100) + "%";
      s.style.fontSize = (22 + Math.random() * 46) + "px";
      s.style.animationDuration = (14 + Math.random() * 16) + "s";
      s.style.animationDelay = (-Math.random() * 30) + "s";
      rain.appendChild(s);
    }
  }

  // 4. 輪播字
  var rw = document.getElementById("rotate-word"), ri = 0;
  function words() { return (T("hero.rotate") || rw.getAttribute("data-words") || "").split("|").filter(Boolean); }
  if (rw) {
    var tick = function () {
      var w = words(); if (!w.length) return;
      ri = (ri + 1) % w.length; rw.textContent = w[ri];
      rw.classList.remove("flip"); void rw.offsetWidth; rw.classList.add("flip");
    };
    if (window.KG) window.KG.onChange(function () { var w = words(); ri = 0; if (w.length) rw.textContent = w[0]; });
    if (!reduce) setInterval(tick, 1900);
  }

  // 5. 影片聲音
  var v = document.getElementById("promo"), sb = document.getElementById("sound-btn"), sl = document.getElementById("sound-label");
  function soundLabel() { sl.textContent = v.muted ? T("video.sound") : T("video.mute"); sb.setAttribute("aria-pressed", v.muted ? "false" : "true"); }
  if (v && sb) {
    sb.addEventListener("click", function () { v.muted = !v.muted; if (v.paused) v.play().catch(function () {}); soundLabel(); });
    if (window.KG) window.KG.onChange(soundLabel);
    if (reduce) { v.removeAttribute("autoplay"); v.pause(); }
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (reduce) return; if (e.isIntersecting) v.play().catch(function () {}); else v.pause(); });
    }).observe(v);
  }

  // 6. 試玩題
  var stage = document.getElementById("demo-stage"), msg = document.getElementById("demo-msg"), after = document.getElementById("demo-after");
  var opts = Array.prototype.slice.call(document.querySelectorAll(".opt"));
  function resetDemo() {
    opts.forEach(function (o) { o.classList.remove("right", "wrong"); o.disabled = false; });
    stage.classList.remove("won", "miss"); msg.textContent = ""; after.hidden = true;
  }
  opts.forEach(function (o) {
    o.addEventListener("click", function () {
      if (o.getAttribute("data-ok") === "1") {
        o.classList.add("right"); opts.forEach(function (x) { x.disabled = true; });
        stage.classList.remove("miss"); stage.classList.add("won");
        msg.innerHTML = ""; msg.appendChild(document.createTextNode(T("demo.ok")));
        var sm = document.createElement("small"); sm.textContent = T("demo.okd"); msg.appendChild(sm);
        after.hidden = false; confetti();
      } else {
        o.classList.add("wrong"); o.disabled = true;
        stage.classList.remove("miss"); void stage.offsetWidth; stage.classList.add("miss");
        msg.textContent = T("demo.no");
      }
    });
  });
  var again = document.getElementById("demo-again");
  if (again) again.addEventListener("click", resetDemo);

  function confetti() {
    var c = document.getElementById("confetti"); if (!c || reduce) return;
    var ctx = c.getContext("2d"), W = c.width = c.offsetWidth * 2, H = c.height = c.offsetHeight * 2;
    var colors = ["#edbb51", "#c61714", "#ffffff", "#6ec1ff", "#ffd98a"], ps = [];
    for (var i = 0; i < 120; i++) ps.push({ x: W / 2, y: H / 2, vx: (Math.random() - .5) * 26, vy: -Math.random() * 26 - 6, r: 4 + Math.random() * 8,
      c: colors[i % colors.length], a: Math.random() * 6, va: (Math.random() - .5) * .4 });
    var t0 = performance.now();
    (function draw(now) {
      var dt = Math.min(1, (now - t0) / 2200); ctx.clearRect(0, 0, W, H);
      ps.forEach(function (p) {
        p.vy += 0.9; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.a += p.va;
        ctx.save(); ctx.globalAlpha = 1 - dt; ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.c; ctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); ctx.restore();
      });
      if (dt < 1) requestAnimationFrame(draw); else ctx.clearRect(0, 0, W, H);
    })(t0);
  }

  // 7. 日檢 N5→N1 進度條
  function lightLevels(box) {
    var spans = box.querySelectorAll("span"), bar = box.querySelector(".bar i");
    if (reduce) { spans.forEach(function (s) { s.classList.add("lit"); }); bar.style.width = "100%"; return; }
    setTimeout(function () { bar.style.width = "100%"; }, 150);
    spans.forEach(function (s, i) { setTimeout(function () { s.classList.add("lit"); }, 200 + i * 480); });
  }

  // 8. 指標傾斜（桌機）＋神仙視差
  var fine = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  if (fine && !reduce) {
    document.querySelectorAll(".tilt, .video-phone").forEach(function (el) {
      el.addEventListener("pointermove", function (ev) {
        var r = el.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width - .5, y = (ev.clientY - r.top) / r.height - .5;
        el.style.transform = "perspective(900px) rotateY(" + (x * 12) + "deg) rotateX(" + (-y * 10) + "deg) translateY(-4px)";
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
  }
  var row = document.getElementById("deity-row");
  if (row && !reduce) {
    var imgs = row.querySelectorAll("img"), ticking = false;
    var par = function () {
      ticking = false;
      var r = row.getBoundingClientRect(), mid = r.top + r.height / 2 - window.innerHeight / 2;
      imgs.forEach(function (im) { im.style.transform = "translateY(" + Math.max(0, Math.min(90, mid * 0.14 * (+im.getAttribute("data-depth") || 0))) + "px)"; });
    };
    window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(par); } }, { passive: true });
    par();
  }

  // 9. 跑馬燈：複製一份接成無限循環
  var track = document.getElementById("marquee-track");
  if (track) track.innerHTML += track.innerHTML;
})();
