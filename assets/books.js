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

  // ---------- 書桌上的書：寬螢幕攤開兩頁，窄螢幕一次一頁 ----------
  var book = document.getElementById("book");
  function pageImg(name, eager) {
    return '<img src="assets/shots/p-' + name + '.webp" srcset="assets/shots/p-' + name + '.webp 600w, assets/shots/p-' + name + '@2.webp 1110w" sizes="(max-width: 720px) 92vw, 46vw" alt="" width="1110" height="1742"' + (eager ? '' : ' loading="lazy"') + '>';
  }
  if (book) {
    book.setAttribute("dir", "ltr");
    var names = book.getAttribute("data-pages").split(/\s+/);
    var titleHTML = document.getElementById("tp-title").outerHTML.replace('id="tp-title"', "");
    var endHTML = document.getElementById("tp-end").outerHTML.replace('id="tp-end"', "");
    // 書頁內容：扉頁、App 截圖、封底頁
    var pages = [titleHTML].concat(names.map(function (n, i) { return pageImg(n, i < 2); })).concat([endHTML]);
    var leaves = [], n = 0, idx = 0, busy = false, userTouched = false, single = false;
    var counter = document.getElementById("fb-count");
    var edgeL, edgeR;

    function build() {
      single = window.matchMedia("(max-width: 720px)").matches;
      book.classList.toggle("single", single);
      var h = '<i class="edge edge-l"></i><i class="edge edge-r"></i>';
      if (single) {
        // 一次一頁：每一頁是一張紙，翻過去後背面是空白
        h += '<div class="pg pg-r">' + pages[pages.length - 1] + '</div>';
        for (var i = 0; i < pages.length - 1; i++) h += '<div class="leaf"><div class="face front">' + pages[i] + '</div><div class="face back blank"></div></div>';
      } else {
        // 攤開兩頁：左邊扉頁，右邊一疊紙，每一張正面、背面各是一頁
        h += '<div class="pg pg-l">' + pages[0] + '</div><div class="pg pg-r">' + pages[pages.length - 1] + '</div>';
        for (var k = 1; k < pages.length - 1; k += 2) h += '<div class="leaf"><div class="face front">' + pages[k] + '</div><div class="face back">' + (pages[k + 1] || "") + '</div></div>';
      }
      h += '<div class="spine"></div>';
      var keep = idx;
      book.innerHTML = h;
      leaves = Array.prototype.slice.call(book.querySelectorAll(".leaf"));
      leaves.forEach(function (l) { var s = document.createElement("div"); s.className = "shade"; l.appendChild(s); });
      n = leaves.length; edgeL = book.querySelector(".edge-l"); edgeR = book.querySelector(".edge-r");
      idx = Math.min(keep, n);
      leaves.forEach(function (l, i) { l.classList.toggle("flipped", i < idx); });
      layer(); updateCount();
    }
    function layer() {
      leaves.forEach(function (l, i) { l.style.zIndex = l.classList.contains("flipped") ? String(10 + i) : String(10 + n - i); });
      // 書頁的厚度跟著翻到哪裡改變
      var max = 14;
      if (edgeL) edgeL.style.width = (2 + max * idx / n) + "px";
      if (edgeR) edgeR.style.width = (2 + max * (n - idx) / n) + "px";
    }
    function updateCount() { if (counter) counter.textContent = (idx + 1) + " / " + (n + 1); }
    function turn(leaf, forward, withSound) {
      leaf.style.zIndex = "40";
      leaf.classList.add("turning");
      leaf.classList.toggle("flipped", forward);
      if (withSound) paperSound();
      setTimeout(function () { leaf.classList.remove("turning"); layer(); }, reduce ? 0 : 1050);
    }
    function next(withSound) {
      if (busy) return;
      if (idx < n) { turn(leaves[idx], true, withSound); idx++; }
      else {
        // 讀完了：整本闔回第一頁
        busy = true;
        for (var i = n - 1; i >= 0; i--) (function (j, k) { setTimeout(function () { turn(leaves[j], false, withSound && k === 0); }, k * 110); })(i, n - 1 - i);
        idx = 0;
        setTimeout(function () { busy = false; layer(); }, n * 110 + 1000);
      }
      updateCount();
    }
    function prev(withSound) {
      if (busy || idx === 0) return;
      idx--; turn(leaves[idx], false, withSound);
      updateCount();
    }
    build();
    var mq = window.matchMedia("(max-width: 720px)");
    (mq.addEventListener ? mq.addEventListener.bind(mq, "change") : mq.addListener.bind(mq))(function () {
      // 換模式時對齊到同一頁附近
      idx = single ? Math.ceil(idx / 2) : idx * 2; build();
    });

    function touched() { userTouched = true; }
    document.getElementById("fb-next").addEventListener("click", function () { touched(); next(true); });
    document.getElementById("fb-prev").addEventListener("click", function () { touched(); prev(true); });
    book.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight") { e.preventDefault(); touched(); next(true); }
      if (e.key === "ArrowLeft") { e.preventDefault(); touched(); prev(true); }
    });

    // 拖著翻：右邊往左拖＝下一頁；左邊往右拖＝上一頁（一次一頁時，往右拖翻回上一頁）
    var drag = null;
    book.addEventListener("pointerdown", function (e) {
      if (e.target.closest("a")) return;
      var r = book.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, right: single ? true : e.clientX > r.left + r.width / 2, w: single ? r.width : r.width / 2, leaf: null, fwd: true, angle: 0, moved: false };
    });
    book.addEventListener("pointermove", function (e) {
      if (!drag || busy) return;
      var dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - drag.y)) return;
        drag.moved = true; touched();
        if (dx < 0 && (drag.right || single) && idx < n) { drag.leaf = leaves[idx]; drag.fwd = true; }
        else if (dx > 0 && (!drag.right || single) && idx > 0) { drag.leaf = leaves[idx - 1]; drag.fwd = false; }
        if (drag.leaf) { drag.leaf.classList.add("dragging", "turning"); drag.leaf.style.zIndex = "40"; try { book.setPointerCapture(e.pointerId); } catch (er) {} }
      }
      if (!drag.leaf) return;
      var p = Math.max(0, Math.min(1, Math.abs(dx) / (drag.w * 1.5)));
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
        if (d.fwd) { if (d.angle < -50) { idx++; turn(leaf, true, true); } else turn(leaf, false, false); }
        else { if (d.angle > -130) { idx--; turn(leaf, false, true); } else turn(leaf, true, false); }
        updateCount();
      } else if (!d.moved && e && e.type === "pointerup") {
        touched();
        if (single) { var r = book.getBoundingClientRect(); if (e.clientX < r.left + r.width * 0.3) prev(true); else next(true); }
        else if (d.right) next(true); else prev(true);
      }
    }
    book.addEventListener("pointerup", endDrag);
    book.addEventListener("pointercancel", endDrag);

    // 沒人操作時慢慢自己翻（不出聲），一看就知道這是一本會翻的書
    var visible = false;
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.35 }).observe(book);
    if (!reduce) setInterval(function () { if (visible && !userTouched && !document.hidden) next(false); }, 3400);

    var sb = document.getElementById("fb-sound"), sl = document.getElementById("fb-sound-label");
    function soundLabel() { sl.textContent = T(soundOn ? "bk.flip.soundOn" : "bk.flip.soundOff") || (soundOn ? "翻書聲：開" : "翻書聲：關"); sb.setAttribute("aria-pressed", soundOn ? "true" : "false"); }
    sb.addEventListener("click", function () { soundOn = !soundOn; soundLabel(); if (soundOn) paperSound(); });
    if (window.KG) window.KG.onChange(soundLabel);
  }

  // ---------- App 實際翻頁畫面輪播 ----------
  var cyc = document.getElementById("curl-cycle");
  if (cyc && !reduce) {
    var cimgs = cyc.querySelectorAll("img"), ci = 0;
    setInterval(function () { if (document.hidden) return; cimgs[ci].classList.remove("on"); ci = (ci + 1) % cimgs.length; cimgs[ci].classList.add("on"); }, 1700);
  }

  // ---------- 帶數字的文字：小學{0}年級、{0} 字… ----------
  var ZH = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
  function fill() {
    var lang = window.KG ? window.KG.lang() : "zh-Hant";
    document.querySelectorAll("[data-tpl]").forEach(function (el) {
      var tpl = T(el.getAttribute("data-tpl")); if (!tpl) return;
      var v = el.getAttribute("data-n") || el.getAttribute("data-s") || "";
      if (el.getAttribute("data-tpl") === "bk.g.elem" && /^(zh|ja)/.test(lang)) v = ZH[+v] || v;
      if (el.getAttribute("data-tpl") === "bk.n.chars" || el.getAttribute("data-tpl") === "bk.n.pages") v = (+v).toLocaleString(lang);
      el.textContent = tpl.replace("{0}", v);
    });
  }
  if (window.KG) window.KG.onChange(fill);
  fill();

  // ---------- 目次書：點目次，右頁翻到那一卷 ----------
  document.querySelectorAll("[data-tocbook]").forEach(function (tb) {
    var sheet = tb.querySelector(".tb-sheet"), items = Array.prototype.slice.call(tb.querySelectorAll(".tb-item"));
    function content(btn) {
      var img = btn.getAttribute("data-img");
      if (img) return pageImg(img, false);
      // 沒有截圖的那一卷：放一張章名頁
      var no = btn.querySelector(".tb-no").textContent, lang = window.KG ? window.KG.lang() : "zh-Hant";
      var big = /^\d+$/.test(no) ? T("bk.ph.vol").replace("{0}", /^(zh|ja)/.test(lang) ? ZH[+no] : no) : no;
      return '<div class="tb-ph"><b>' + big + '</b><strong>' + btn.querySelector(".tb-name").textContent + '</strong><span>' + btn.querySelector(".tb-meta").textContent + '</span><em>' + T("bk.ph.p") + '</em></div>';
    }
    var cur = null;
    function show(btn, animate) {
      if (btn === cur && animate) return;
      items.forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      var old = sheet.innerHTML;
      sheet.innerHTML = content(btn);
      if (animate && old && !reduce) {
        var f = document.createElement("div"); f.className = "tb-flip"; f.innerHTML = old;
        sheet.parentNode.appendChild(f);
        requestAnimationFrame(function () { requestAnimationFrame(function () { f.classList.add("go"); }); });
        setTimeout(function () { f.remove(); }, 950);
        paperSound();
      }
      cur = btn;
    }
    items.forEach(function (b) { b.addEventListener("click", function () { show(b, true); }); });
    show(items[0], false);
    if (window.KG) window.KG.onChange(function () { if (cur && !cur.getAttribute("data-img")) sheet.innerHTML = content(cur); });
  });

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
      // 在「才」這一頁：紅筆圈大字、螢光筆畫例句、藍筆在第二句底下畫線
      var circle = [], k;
      for (k = 0; k <= 46; k++) {
        var a = -Math.PI * 0.62 + k / 46 * Math.PI * 2.12, wob = 1 + Math.sin(k * 0.7) * 0.03;
        circle.push({ x: 0.137 + Math.cos(a) * 0.135 * wob, y: 0.088 + Math.sin(a) * 0.088 * wob, p: 0.55 + Math.sin(k / 46 * Math.PI) * 0.35 });
      }
      var hl = []; for (k = 0; k <= 20; k++) hl.push({ x: 0.075 + k / 20 * 0.55, y: 0.842 + Math.sin(k * 0.9) * 0.002, p: 0.5 });
      var line = []; for (k = 0; k <= 16; k++) line.push({ x: 0.075 + k / 16 * 0.63, y: 0.958 + Math.sin(k * 1.3) * 0.002, p: 0.6 });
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

// ---------- 書內搜尋示範：打字 → 結果一筆一筆出來 ----------
(function () {
  var demo = document.getElementById("sr-demo"); if (!demo) return;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var T = function (k) { return window.KG ? window.KG.t(k) : ""; };
  var qEl = document.getElementById("sr-q"), list = document.getElementById("sr-list"), countEl = document.getElementById("sr-count"),
      tagEl = document.getElementById("sr-tag"), scope = document.getElementById("sr-scope").children, chips = demo.querySelectorAll(".sr-chips button");
  // h 寫法、r 讀音、m 意思（翻譯 key）、p 頁碼、v 卷（跨書時的標籤）、hl 哪裡命中、ex 例句
  var DATA = {
    "taberu":   { all: null, rows: [ { h: "食べる", r: "たべる", m: "bk.sr.m.eat", p: 412, hl: "r", hlt: "たべる" },
                                     { h: "パン", r: "パン", m: "bk.sr.m.bread", p: 520, hl: "x", ex: "bk.sr.ex1", hlt: "食べる" } ] },
    "たべ":     { all: null, rows: [ { h: "食べる", r: "たべる", m: "bk.sr.m.eat", p: 412, hl: "r", hlt: "たべ" },
                                     { h: "食べ物", r: "たべもの", m: "bk.sr.m.food", p: 413, hl: "r", hlt: "たべ" },
                                     { h: "パン", r: "パン", m: "bk.sr.m.bread", p: 520, hl: "x", ex: "bk.sr.ex1", hlt: "食べ" } ] },
    "@meaning": { all: null, rows: [ { h: "食べる", r: "たべる", m: "bk.sr.m.eat", p: 412, hl: "m" },
                                     { h: "外食", r: "がいしょく", m: "bk.sr.m.eatout", p: 96, hl: "m" } ] },
    "〜てから": { all: "bk.sr.scope.grammar", rows: [ { h: "〜てから", r: "", m: "bk.sr.m.after", p: 58, v: "N5", hl: "h", hlt: "てから" },
                                     { h: "〜てからというもの", r: "", m: "bk.sr.m.since", p: 214, v: "N2", hl: "h", hlt: "てから" } ] },
    "kou":      { all: "bk.sr.scope.kanji", rows: [ { h: "校", r: "コウ", m: "bk.sr.m.school", p: 62, v: 1, hl: "r", hlt: "コウ" },
                                     { h: "高", r: "コウ・たか(い)", m: "bk.sr.m.high", p: 75, v: 2, hl: "r", hlt: "コウ" },
                                     { h: "考", r: "コウ・かんが(える)", m: "bk.sr.m.think", p: 51, v: 2, hl: "r", hlt: "コウ" },
                                     { h: "光", r: "コウ・ひかり", m: "bk.sr.m.light", p: 46, v: 2, hl: "r", hlt: "コウ" } ] }
  };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function mark(text, needle) {
    if (!needle) return esc(text);
    var i = text.toLowerCase().indexOf(needle.toLowerCase());
    if (i < 0) return esc(text);
    return esc(text.slice(0, i)) + "<mark>" + esc(text.slice(i, i + needle.length)) + "</mark>" + esc(text.slice(i + needle.length));
  }
  var cur = null, timers = [], auto = true, autoIdx = 0, visible = false;
  function clear() { timers.forEach(clearTimeout); timers = []; }
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function queryText(key) { return key === "@meaning" ? T("bk.sr.m.eat") : key; }
  function render(key, animate) {
    var d = DATA[key], q = queryText(key), meaningQ = T("bk.sr.m.eat");
    scope[0].classList.toggle("on", !d.all); scope[1].classList.toggle("on", !!d.all);
    var lab = T(d.all || "bk.sr.scope.all"); if (lab) scope[1].textContent = lab;
    countEl.textContent = T("bk.sr.found").replace("{0}", d.rows.length);
    list.innerHTML = d.rows.map(function (r, i) {
      var m = T(r.m), badge = r.v ? (typeof r.v === "number" ? T("bk.ph.vol").replace("{0}", /^(zh|ja)/.test((window.KG && window.KG.lang && window.KG.lang()) || document.documentElement.lang || "zh") ? "一二三四五六七八九十".charAt(r.v - 1) : r.v) : r.v) : "";
      var ex = r.ex ? '<span class="sr-ex"><em>' + esc(T("bk.sr.ex")) + "</em>" + mark(T(r.ex), r.hlt) + "</span>" : "";
      return '<li style="--d:' + (animate ? i * 110 : 0) + 'ms"><div class="sr-main"><span class="sr-h">' + (r.hl === "h" ? mark(r.h, r.hlt) : esc(r.h)) + "</span>" +
        (r.r ? '<span class="sr-r">' + (r.hl === "r" ? mark(r.r, r.hlt) : esc(r.r)) + "</span>" : "") +
        '<span class="sr-m">' + (r.hl === "m" ? mark(m, meaningQ) : esc(m)) + "</span>" + ex + "</div>" +
        '<div class="sr-side">' + (badge ? '<span class="sr-badge">' + esc(badge) + "</span>" : "") +
        '<span class="sr-p">' + esc(T("bk.sr.page").replace("{0}", r.p)) + "</span></div></li>";
    }).join("");
    demo.classList.toggle("sr-anim", !!animate);
    qEl.textContent = q;
  }
  function run(btn, animate) {
    clear();
    var key = btn.getAttribute("data-q"); cur = btn;
    chips.forEach(function (c) { c.setAttribute("aria-pressed", c === btn ? "true" : "false"); });
    tagEl.textContent = T(btn.getAttribute("data-tag"));
    if (!animate || reduce) { render(key, false); return; }
    var q = queryText(key), chars = Array.from(q);
    list.innerHTML = ""; countEl.textContent = ""; qEl.textContent = "";
    chars.forEach(function (c, i) { later(function () { qEl.textContent = chars.slice(0, i + 1).join(""); }, 120 * i); });
    later(function () { render(key, true); }, 120 * chars.length + 260);
  }
  function loop() {
    if (!auto || !visible) return;
    run(chips[autoIdx % chips.length], true);
    autoIdx++;
    later(loop, 4200);
  }
  chips.forEach(function (c) {
    c.addEventListener("click", function () { auto = false; run(c, true); });
  });
  if ("IntersectionObserver" in window && !reduce) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var was = visible; visible = e.isIntersecting;
        if (visible && !was && auto) loop();
        if (!visible && auto) clear();
      });
    }, { threshold: 0.35 }).observe(demo);
  }
  run(chips[0], false);
  if (window.KG) window.KG.onChange(function () { if (cur) run(cur, false); });
})();
