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

  // 6. 試玩：跟 App 一樣的小測驗（考卷、紅筆批改、錯題怪獸、例句）
  (function () {
    var qz = document.getElementById("qz"); if (!qz) return;
    var $ = function (id) { return document.getElementById(id); };
    var Q = [
      { w: "青[あお]", say: "あお", ok: 0, ex: "空[そら]が{青[あお]}くてきれいですね。", exSay: "空が青くてきれいですね。", mon: "ao" },
      { w: "会[あ]う", say: "あう", ok: 1, ex: "明日[あす]、駅[えき]で友達[ともだち]に{会[あ]}います。", exSay: "明日、駅で友達に会います。", mon: "au" },
      { w: "夜[よる]", say: "よる", ok: 3, ex: "{夜[よる]}は早[はや]く寝[ね]ます。", exSay: "夜は早く寝ます。", mon: "yoru" }
    ];
    var KANA = ["ア", "イ", "ウ", "エ"];
    var idx = 0, picked = -1, right = 0, faved = {};
    var fill = function (k, a, b) { return T(k).replace("{0}", a).replace("{1}", b == null ? "" : b); };
    function esc(t) { return t.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function ruby(m) {
      return esc(m).replace(/\{([^}]*)\}/g, "<em>$1</em>")
        .replace(/([\u3005\u4e00-\u9fff]+)\[([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
    }
    function plain(m) { return m.replace(/[{}]/g, "").replace(/\[[^\]]+\]/g, ""); }
    function speak(text) {
      if (!("speechSynthesis" in window)) return;
      try {
        speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(text); u.lang = "ja-JP"; u.rate = 0.9;
        var v = speechSynthesis.getVoices().filter(function (x) { return /^ja/i.test(x.lang); })[0]; if (v) u.voice = v;
        speechSynthesis.speak(u);
      } catch (e) {}
    }
    function dateText() {
      var l = lang(); l = l === "zh-Hant" ? "zh-TW" : l === "zh-Hans" ? "zh-CN" : l;
      try { return new Intl.DateTimeFormat(l, { year: "numeric", month: "long", day: "numeric" }).format(new Date()); } catch (e) { return new Date().toISOString().slice(0, 10); }
    }
    var ELLIPSE = '<svg class="qz-ring" viewBox="0 0 400 64" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M58 9 C150 1 330 2 388 22 C410 32 392 54 300 59 C200 64 70 62 22 50 C-4 42 4 20 40 12 C90 3 170 2 236 6"/></svg>';
    function labels() {
      $("qz-date").textContent = dateText();
      if (idx < Q.length) {
        $("qz-count").innerHTML = esc(fill("demo.count", idx + 1, Q.length)).replace(/(\d+)/, "<b>$1</b>");
        $("qz-no").textContent = fill("demo.qno", idx + 1);
        Array.prototype.forEach.call($("qz-opts").children, function (b, i) { b.querySelector(".t").textContent = T("demo.q" + (idx + 1) + ".o" + (i + 1)); });
      }
      if (qz.classList.contains("fb-open")) feedbackText();
      if (!$("qz-end").hidden) endText();
    }
    function render() {
      var q = Q[idx]; picked = -1;
      qz.classList.remove("fb-open", "is-ok", "is-ng", "answered");
      $("qz-check").classList.remove("on");
      $("qz-word").innerHTML = ruby(q.w);
      var box = $("qz-opts"); box.innerHTML = "";
      KANA.forEach(function (k, i) {
        var b = document.createElement("button"); b.type = "button"; b.className = "qz-opt";
        b.innerHTML = '<span class="m">' + k + '</span><span class="t"></span>';
        b.addEventListener("click", function (e) { choose(i, b, e); });
        box.appendChild(b);
      });
      labels();
      $("qz-body").classList.remove("swap"); void $("qz-body").offsetWidth; $("qz-body").classList.add("swap");
    }
    function paw(b, e) {
      if (reduce) return;
      var r = b.getBoundingClientRect(), p = document.createElement("span"); p.className = "qz-paw";
      p.style.left = ((e && e.clientX ? e.clientX : r.left + r.width / 2) - r.left) + "px";
      p.style.top = ((e && e.clientY ? e.clientY : r.top + r.height / 2) - r.top) + "px";
      p.innerHTML = '<svg viewBox="0 0 40 40" aria-hidden="true"><ellipse cx="20" cy="26" rx="9" ry="7.5"/><circle cx="9" cy="15" r="4"/><circle cx="16" cy="9" r="4"/><circle cx="24" cy="9" r="4"/><circle cx="31" cy="15" r="4"/></svg>';
      b.appendChild(p); setTimeout(function () { p.remove(); }, 900);
    }
    function choose(i, b, e) {
      if (picked >= 0) return;
      picked = i; var q = Q[idx], ok = i === q.ok; if (ok) right++;
      paw(b, e);
      qz.classList.add("answered", ok ? "is-ok" : "is-ng");
      var opts = $("qz-opts").children;
      Array.prototype.forEach.call(opts, function (o, j) {
        o.disabled = true;
        if (j === q.ok) { o.classList.add("ok"); o.insertAdjacentHTML("beforeend", ELLIPSE); }
        else if (j === i) o.classList.add("ng");
        else o.classList.add("dim");
      });
      if (ok) $("qz-check").classList.add("on");
      setTimeout(function () { feedbackText(); qz.classList.add("fb-open"); lift(); $("qz-next").focus({ preventScroll: true }); qz.scrollTop = 0; }, reduce ? 0 : 650);
    }
    // 解說卡蓋住下半張考卷時，把考卷往上推，讓紅筆圈起來的正確答案露出來（跟 App 一樣）
    function lift() {
      var paper = qz.querySelector(".qz-paper"), okb = $("qz-opts").children[Q[idx].ok];
      if (!okb) return;
      var fbTop = qz.offsetHeight - $("qz-fb").offsetHeight;
      var bottom = okb.offsetTop + okb.offsetHeight + 16;
      for (var el = okb.offsetParent; el && el !== qz; el = el.offsetParent) bottom += el.offsetTop;
      var shift = Math.max(0, bottom - fbTop);
      paper.style.transform = shift ? "translateY(" + (-shift) + "px)" : "";
    }
    function unlift() { qz.querySelector(".qz-paper").style.transform = ""; }
    function feedbackText() {
      var q = Q[idx], n = idx + 1, ok = picked === q.ok;
      $("qz-fb-pic").src = ok ? "assets/media/quiz-mascot.webp" : "assets/media/quiz-mon-" + q.mon + ".webp";
      $("qz-fb-pic").className = "qz-fb-pic" + (ok ? " round" : "");
      $("qz-fb-mon").textContent = ok ? "" : fill("demo.monster", T("demo.q" + n + ".mon"));
      $("qz-fb-mon").hidden = ok; $("qz-fb-ans").hidden = ok;
      $("qz-fb-say").textContent = T(ok ? "demo.ok" + (idx % 3 + 1) : "demo.ng" + (idx % 3 + 1));
      $("qz-fb-w").innerHTML = ruby(q.w);
      $("qz-fb-mean").textContent = plain(q.w) + "（" + q.say + "）" + (lang().indexOf("zh") === 0 || lang() === "ja" ? "：" : ": ") + T("demo.q" + n + ".o" + (q.ok + 1));
      $("qz-ex-ja").innerHTML = ruby(q.ex);
      $("qz-ex-tr").textContent = T("demo.q" + n + ".ex");
      $("qz-heart").classList.toggle("on", !!faved[idx]);
    }
    function endText() {
      $("qz-end-t").textContent = right === Q.length ? T("demo.endall") : fill("demo.end", right);
    }
    function next() {
      qz.classList.remove("fb-open"); unlift();
      idx++;
      if (idx < Q.length) { setTimeout(render, reduce ? 0 : 220); return; }
      setTimeout(function () {
        qz.classList.remove("answered", "is-ok", "is-ng");
        $("qz-body").hidden = true; $("qz-end").hidden = false; endText();
        var sc = $("qz-score"); sc.textContent = Math.round(right / Q.length * 100); sc.classList.remove("on"); void sc.offsetWidth; sc.classList.add("on");
        $("qz-count").innerHTML = "";
      }, reduce ? 0 : 220);
    }
    function restart() {
      idx = 0; right = 0; faved = {};
      $("qz-score").textContent = ""; $("qz-score").classList.remove("on");
      $("qz-end").hidden = true; $("qz-body").hidden = false; render();
    }
    $("qz-next").addEventListener("click", next);
    $("qz-again").addEventListener("click", restart);
    $("qz-speak").addEventListener("click", function () { speak(Q[idx] ? Q[idx].say : ""); });
    $("qz-fb-speak").addEventListener("click", function () { speak(Q[idx].say); });
    $("qz-ex-speak").addEventListener("click", function () { speak(Q[idx].exSay); });
    $("qz-heart").addEventListener("click", function () { faved[idx] = !faved[idx]; this.classList.toggle("on", faved[idx]); });
    if (window.KG) window.KG.onChange(labels);
    render();
  })();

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

  // 10. 下載區上架動畫：預設靜音循環，按喇叭從頭播放並開聲音
  var lv = document.getElementById("dl-launch"), lb = document.getElementById("dl-sound");
  if (lv && lb) {
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { lv.removeAttribute("autoplay"); lv.pause(); }
    lb.addEventListener("click", function () {
      var on = lv.muted;
      lv.muted = !on;
      lb.setAttribute("aria-pressed", on ? "true" : "false");
      if (on) { lv.currentTime = 0; }
      var pr = lv.play(); if (pr && pr.catch) pr.catch(function () {});
    });
  }
})();
