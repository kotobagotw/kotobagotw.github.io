// Kotoba Go 電子書頁：翻頁書（點、拖、鍵盤、翻書聲）、試寫區、三種書分頁、桌燈灰塵
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function (k) { return window.KG ? window.KG.t(k) : ""; };

  // ---------- 翻書聲（WebAudio 合成：紙張摩擦的沙沙聲＋落下的輕響） ----------
  var actx = null, soundOn = true;
  function paperSound() {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      var now = actx.currentTime, dur = 0.5;
      var buf = actx.createBuffer(1, Math.floor(actx.sampleRate * dur), actx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < d.length; i++) {
        var t = i / actx.sampleRate;
        // 幾段不規則的摩擦：讓聲音像紙，不像白噪音
        var grain = 0.55 + 0.45 * Math.sin(t * 90 + Math.sin(t * 23) * 3);
        d[i] = (Math.random() * 2 - 1) * grain;
      }
      var src = actx.createBufferSource(); src.buffer = buf;
      var bp = actx.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.setValueAtTime(1800, now); bp.frequency.linearRampToValueAtTime(3600, now + 0.35); bp.Q.value = 0.7;
      var hp = actx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 600;
      var g = actx.createGain();
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.22, now + 0.05);
      g.gain.exponentialRampToValueAtTime(0.09, now + 0.22);
      g.gain.exponentialRampToValueAtTime(0.16, now + 0.32);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(actx.destination);
      src.start(now); src.stop(now + dur);
      // 紙頁落下的輕響
      var o = actx.createOscillator(), og = actx.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(180, now + 0.42); o.frequency.exponentialRampToValueAtTime(90, now + 0.55);
      og.gain.setValueAtTime(0.0001, now + 0.42); og.gain.exponentialRampToValueAtTime(0.08, now + 0.44); og.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      o.connect(og); og.connect(actx.destination); o.start(now + 0.42); o.stop(now + 0.62);
    } catch (e) {}
  }

  // ---------- 翻頁書 ----------
  var book = document.getElementById("flipbook");
  if (book) {
    book.setAttribute("dir", "ltr");
    var leaves = Array.prototype.slice.call(book.querySelectorAll(".leaf"));
    leaves.forEach(function (l) { var s = document.createElement("div"); s.className = "shade"; l.appendChild(s); });
    var n = leaves.length, idx = 0, busy = false, userTouched = false;
    var counter = document.getElementById("fb-count");

    function layer() {
      leaves.forEach(function (l, i) {
        l.style.zIndex = l.classList.contains("flipped") ? String(10 + i) : String(10 + n - i);
      });
    }
    function updateCount() { if (counter) counter.textContent = (idx + 1) + " / " + (n + 1); }
    function turn(leaf, forward, withSound) {
      leaf.style.zIndex = "40";
      leaf.classList.add("turning");
      leaf.classList.toggle("flipped", forward);
      if (withSound) paperSound();
      setTimeout(function () { leaf.classList.remove("turning"); layer(); }, reduce ? 0 : 1000);
    }
    function next(withSound) {
      if (busy) return;
      if (idx < n) { turn(leaves[idx], true, withSound); idx++; }
      else {
        // 讀完了：整本闔回第一頁
        busy = true;
        for (var i = n - 1; i >= 0; i--) (function (j, k) { setTimeout(function () { turn(leaves[j], false, withSound && k === 0); }, k * 140); })(i, n - 1 - i);
        idx = 0;
        setTimeout(function () { busy = false; }, n * 140 + 900);
      }
      updateCount();
    }
    function prev(withSound) {
      if (busy || idx === 0) return;
      idx--; turn(leaves[idx], false, withSound);
      updateCount();
    }
    layer(); updateCount();

    function touched() { userTouched = true; }
    document.getElementById("fb-next").addEventListener("click", function () { touched(); next(true); });
    document.getElementById("fb-prev").addEventListener("click", function () { touched(); prev(true); });
    book.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); touched(); next(true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); touched(); prev(true); }
    });

    // 拖著翻：右半頁往左拖＝下一頁；左半頁往右拖＝上一頁
    var drag = null;
    book.addEventListener("pointerdown", function (e) {
      var r = book.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, right: e.clientX > r.left + r.width / 2, w: r.width / 2, leaf: null, fwd: true, angle: 0, moved: false };
    });
    book.addEventListener("pointermove", function (e) {
      if (!drag || busy) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        drag.moved = true; touched();
        if (drag.right && dx < 0 && idx < n) { drag.leaf = leaves[idx]; drag.fwd = true; }
        else if (!drag.right && dx > 0 && idx > 0) { drag.leaf = leaves[idx - 1]; drag.fwd = false; }
        if (drag.leaf) { drag.leaf.classList.add("dragging", "turning"); drag.leaf.style.zIndex = "40"; try { book.setPointerCapture(e.pointerId); } catch (er) {} }
      }
      if (!drag.leaf) return;
      var p = Math.max(0, Math.min(1, Math.abs(dx) / (drag.w * 1.6)));
      drag.angle = drag.fwd ? -180 * p : -180 * (1 - p);
      drag.leaf.style.transform = "rotateY(" + drag.angle + "deg)";
    });
    function endDrag(e) {
      if (!drag) return;
      var d = drag; drag = null;
      if (d.leaf) {
        var leaf = d.leaf;
        leaf.classList.remove("dragging");
        leaf.style.transform = "";
        if (d.fwd) { if (d.angle < -60) { idx++; turn(leaf, true, true); } else turn(leaf, false, false); }
        else { if (d.angle > -120) { idx--; turn(leaf, false, true); } else turn(leaf, true, false); }
        updateCount();
      } else if (!d.moved && e && e.type === "pointerup") {
        touched();
        if (d.right) next(true); else prev(true);
      }
    }
    book.addEventListener("pointerup", endDrag);
    book.addEventListener("pointercancel", endDrag);

    // 沒人操作時自動翻頁（不出聲），看得出這是一本會翻的書
    var visible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.4 }).observe(book);
    if (!reduce) setInterval(function () { if (visible && !userTouched && !document.hidden) next(false); }, 3600);

    var sb = document.getElementById("fb-sound"), sl = document.getElementById("fb-sound-label");
    function soundLabel() { sl.textContent = T(soundOn ? "bk.flip.soundOn" : "bk.flip.soundOff") || (soundOn ? "翻書聲：開" : "翻書聲：關"); sb.setAttribute("aria-pressed", soundOn ? "true" : "false"); }
    sb.addEventListener("click", function () { soundOn = !soundOn; soundLabel(); if (soundOn) paperSound(); });
    if (window.KG) window.KG.onChange(soundLabel);
  }

  // ---------- 桌燈下的灰塵 ----------
  var dust = document.getElementById("bk-dust");
  if (dust && !reduce) {
    for (var i = 0; i < 22; i++) {
      var s = document.createElement("i");
      s.style.left = (45 + Math.random() * 50) + "%";
      s.style.top = (20 + Math.random() * 70) + "%";
      s.style.animationDuration = (7 + Math.random() * 8) + "s";
      s.style.animationDelay = (-Math.random() * 12) + "s";
      dust.appendChild(s);
    }
  }

  // ---------- 試寫區 ----------
  var cv = document.getElementById("ink");
  if (cv) {
    var ctx = cv.getContext("2d"), strokes = [], cur = null;
    var pen = { color: "#d1272b", w: 4 };
    var hint = document.getElementById("ink-hint");
    function size() {
      var r = cv.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    }
    function drawStroke(s) {
      var W = cv.getBoundingClientRect().width, H = cv.getBoundingClientRect().height, pts = s.pts;
      if (!pts.length) return;
      ctx.strokeStyle = s.color; ctx.lineCap = "round"; ctx.lineJoin = "round";
      var hl = s.w > 10;
      if (hl) {
        ctx.lineWidth = s.w * W / 340; ctx.beginPath(); ctx.moveTo(pts[0].x * W, pts[0].y * H);
        for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x * W, pts[i].y * H);
        ctx.stroke(); return;
      }
      // 墨水筆：依壓力粗細，用中點二次曲線讓線條滑順
      for (var j = 1; j < pts.length; j++) {
        var a = pts[j - 1], b = pts[j], c = pts[j + 1] || b;
        ctx.lineWidth = s.w * (W / 340) * (0.55 + (b.p || 0.5) * 0.9);
        ctx.beginPath();
        ctx.moveTo(((a.x + b.x) / 2) * W, ((a.y + b.y) / 2) * H);
        ctx.quadraticCurveTo(b.x * W, b.y * H, ((b.x + c.x) / 2) * W, ((b.y + c.y) / 2) * H);
        ctx.stroke();
      }
    }
    function redraw() {
      var r = cv.getBoundingClientRect();
      ctx.clearRect(0, 0, r.width, r.height);
      strokes.forEach(drawStroke); if (cur) drawStroke(cur);
    }
    function pt(e) {
      var r = cv.getBoundingClientRect();
      var p = e.pointerType === "pen" ? (e.pressure || 0.5) : 0.5;
      return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height, p: p };
    }
    cv.addEventListener("pointerdown", function (e) {
      e.preventDefault(); stopDemo();
      try { cv.setPointerCapture(e.pointerId); } catch (er) {}
      cur = { color: pen.color, w: pen.w, pts: [pt(e)] };
      if (hint) hint.classList.add("hide");
    });
    cv.addEventListener("pointermove", function (e) {
      if (!cur) return;
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      evs.forEach(function (ev) { cur.pts.push(pt(ev)); });
      redraw();
    });
    function up() { if (cur) { if (cur.pts.length === 1) cur.pts.push({ x: cur.pts[0].x + 0.002, y: cur.pts[0].y, p: cur.pts[0].p }); strokes.push(cur); cur = null; redraw(); } }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);

    document.querySelectorAll(".ink-color").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll(".ink-color").forEach(function (x) { x.classList.remove("on"); });
        b.classList.add("on"); pen = { color: b.getAttribute("data-color"), w: +b.getAttribute("data-w") };
      });
    });
    document.getElementById("ink-clear").addEventListener("click", function () { stopDemo(); strokes = []; redraw(); });
    window.addEventListener("resize", size);
    var img = cv.parentNode.querySelector("img");
    if (img.complete) size(); else img.addEventListener("load", size);

    // 示範：先用紅筆圈起「花」、用螢光筆畫例句，讓人一看就懂
    var demoTimer = null, demoDone = false;
    function stopDemo() { if (demoTimer) { clearInterval(demoTimer); demoTimer = null; } }
    function demoPaths() {
      var circle = [], k;
      for (k = 0; k <= 46; k++) {
        var a = -Math.PI * 0.62 + k / 46 * Math.PI * 2.12, wob = 1 + Math.sin(k * 0.7) * 0.03;
        circle.push({ x: 0.495 + Math.cos(a) * 0.2 * wob, y: 0.376 + Math.sin(a) * 0.088 * wob, p: 0.55 + Math.sin(k / 46 * Math.PI) * 0.35 });
      }
      var hl = []; for (k = 0; k <= 20; k++) hl.push({ x: 0.21 + k / 20 * 0.53, y: 0.676 + Math.sin(k * 0.9) * 0.002, p: 0.5 });
      var line = []; for (k = 0; k <= 16; k++) line.push({ x: 0.3 + k / 16 * 0.4, y: 0.538 + Math.sin(k * 1.3) * 0.003, p: 0.6 });
      return [{ color: "#d1272b", w: 4, pts: circle }, { color: "rgba(255,206,40,.45)", w: 22, pts: hl }, { color: "#2459c9", w: 4, pts: line }];
    }
    function runDemo() {
      if (demoDone || reduce) return; demoDone = true;
      var paths = demoPaths(), si = 0, pi = 0;
      cur = null;
      demoTimer = setInterval(function () {
        var p = paths[si]; if (!p) { stopDemo(); cur = null; redraw(); return; }
        if (!cur) cur = { color: p.color, w: p.w, pts: [] };
        cur.pts.push(p.pts[pi]); pi++;
        if (pi >= p.pts.length) { strokes.push(cur); cur = null; si++; pi = 0; }
        redraw();
      }, 26);
    }
    if ("IntersectionObserver" in window) {
      var io2 = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { setTimeout(runDemo, 500); io2.disconnect(); } }, { threshold: 0.5 });
      io2.observe(cv);
    }
  }

  // ---------- 三種書分頁 ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll(".bk-tabs [role=tab]"));
  function select(t, focus) {
    tabs.forEach(function (x) {
      var on = x === t;
      x.setAttribute("aria-selected", on ? "true" : "false");
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.tabIndex = i === 0 ? 0 : -1;
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var rtl = document.documentElement.dir === "rtl", d = 0;
      if (e.key === "ArrowRight") d = rtl ? -1 : 1;
      if (e.key === "ArrowLeft") d = rtl ? 1 : -1;
      if (d) { e.preventDefault(); select(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
})();
