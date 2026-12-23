// Kotoba Go 網站特效（全部在瀏覽器裡畫，不連任何外部服務）
// 1. 開場：金色毛筆依筆順寫出「言」字，書本展開、光芒爆開（首頁，每次開啟瀏覽器只播一次）
// 2. 神仙卡片：跟著滑鼠立體傾斜、全息光澤流動，點一下翻面看四招（首頁）
// 3. 捲動時漢字字靈從兩側飛來，被封印進右下角的書裡（首頁）
// 4. 游標拖出金色小假名；手機點螢幕爆出一小團（每一頁）
// 使用者在系統設定「減少動態效果」時，全部改成靜態或不顯示。
(function () {
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia && matchMedia("(pointer: fine)").matches;
  var T = function (k, d) { var s = window.KG ? window.KG.t(k) : ""; return s || d; };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  // ---------- 1. 開場「言」字 ----------
  // 筆順路徑：KanjiVG（© Ulrich Apel，CC BY-SA 3.0），「言」字的七畫
  var GEN = [
    "M48.4,11.2c4.4,2.5,8.9,7.8,10.4,11.5",
    "M14.9,34c2.5,0.5,6.9,0.8,9.4,0.5c22.9-2,40.8-4,60-4.7c4.2-0.2,6.7,0.3,8.8,0.5",
    "M38.6,46.6C40,47,41,47,42.5,46.9c7.1-0.6,18.6-2.3,22.8-2.6c1.9-0.1,3.4-0.1,4.7,0.2",
    "M37.9,61.4c1.5,0.2,2.8,0.3,4.2,0.2c7.7-0.7,20.2-2.3,24.8-2.9c2.2-0.3,3.7-0.1,5.2,0.2",
    "M37,74.8c0.8,0.8,1.4,1.8,1.5,2.8c0.8,6.7,1.9,11.4,2.9,18.4c0.2,1.2,0.3,2.4,0.5,3.5",
    "M39.5,76.7c9.2-1.7,22.6-3.4,30.3-4.2c2.2-0.2,3.5,1.2,3.2,2.3c-0.7,2.5-3.7,12.7-4.9,17",
    "M42.2,95.2c6.2-0.5,16.6-1.4,25.3-2.2c1.3-0.1,2.7-0.1,4-0.1"
  ];
  function intro() {
    if (!document.body.classList.contains("home")) return;
    var seen = false;
    try { seen = sessionStorage.getItem("kg-intro") === "1"; sessionStorage.setItem("kg-intro", "1"); } catch (e) {}
    if (seen || reduce || /[?&]nointro\b/.test(location.search)) { document.documentElement.classList.remove("fx-pre"); return; }
    var ns = "http://www.w3.org/2000/svg";
    var ov = document.createElement("div");
    ov.className = "fx-intro"; ov.setAttribute("aria-hidden", "true");
    ov.innerHTML =
      '<div class="fx-rays"></div>' +
      '<svg class="fx-gen" viewBox="0 0 109 109"><defs><linearGradient id="fxg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#fff3c4"/><stop offset=".45" stop-color="#f2c45a"/><stop offset="1" stop-color="#c8862a"/></linearGradient></defs><g class="fx-strokes"></g></svg>' +
      '<svg class="fx-book" viewBox="0 0 200 70"><path class="pg l" d="M100 60 C76 46 40 44 6 52 L14 18 C44 10 78 14 100 30 Z"/>' +
      '<path class="pg r" d="M100 60 C124 46 160 44 194 52 L186 18 C156 10 122 14 100 30 Z"/></svg>' +
      '<button type="button" class="fx-skip">' + T("fx.skip", "略過") + "</button>";
    var g = ov.querySelector(".fx-strokes");
    var t0 = 250, per = [260, 520, 360, 360, 300, 420, 300], delay = t0;
    GEN.forEach(function (d, i) {
      var p = document.createElementNS(ns, "path");
      p.setAttribute("d", d); g.appendChild(p);
      p.dataset.delay = delay; p.dataset.dur = per[i];
      delay += per[i] + 40;
    });
    document.documentElement.classList.add("fx-lock");
    document.body.appendChild(ov);
    document.documentElement.classList.remove("fx-pre");
    g.querySelectorAll("path").forEach(function (p) {
      var L = p.getTotalLength();
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }],
        { duration: +p.dataset.dur, delay: +p.dataset.delay, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    });
    var bookAt = delay + 80;
    ov.querySelector(".fx-book").animate([{ opacity: 0, transform: "translateY(20px) scaleX(.2)" }, { opacity: 1, transform: "none" }],
      { duration: 520, delay: bookAt, easing: "cubic-bezier(.2,1.4,.4,1)", fill: "forwards" });
    ov.querySelector(".fx-gen").animate([{ transform: "scale(1)", filter: "drop-shadow(0 0 0 rgba(255,210,110,0))" },
      { transform: "scale(1.08)", filter: "drop-shadow(0 0 26px rgba(255,210,110,.95))" }, { transform: "scale(1)", filter: "drop-shadow(0 0 12px rgba(255,210,110,.6))" }],
      { duration: 700, delay: bookAt + 200, fill: "forwards" });
    ov.querySelector(".fx-rays").animate([{ opacity: 0, transform: "scale(.4) rotate(0deg)" }, { opacity: 1, transform: "scale(1.15) rotate(25deg)" }],
      { duration: 900, delay: bookAt + 200, easing: "ease-out", fill: "forwards" });
    var done = false;
    function finish() {
      if (done) return; done = true;
      document.documentElement.classList.remove("fx-lock");
      var a = ov.animate([{ opacity: 1 }, { opacity: 0, transform: "scale(1.06)" }], { duration: 500, easing: "ease-in", fill: "forwards" });
      a.onfinish = function () { ov.remove(); };
    }
    var timer = setTimeout(finish, bookAt + 1300);
    ov.addEventListener("click", function () { clearTimeout(timer); finish(); });
    document.addEventListener("keydown", function k(e) { if (e.key === "Escape") { clearTimeout(timer); finish(); document.removeEventListener("keydown", k); } });
  }

  // ---------- 2. 神仙全息卡 ----------
  var EL = { flame: ["火", "#ff7a3d", "#7a1420"], star: ["星", "#ffd84a", "#3a2a7a"], sun: ["日", "#ffcf5a", "#a3351a"],
    water: ["水", "#5ad2ff", "#123a7a"], flower: ["花", "#ff8fc0", "#5a1f5a"], moon: ["月", "#c9b8ff", "#1a1a4a"] };
  var DEI = [
    ["sakuya", "木花咲耶姫", "このはなさくやひめ", "flame", "蓄積・爆発", ["桜花風暴", "富士熔岩", "桜富士開花", "富士噴火"]],
    ["raijin", "雷神", "らいじん", "star", "連撃", ["落雷", "雷鼓", "万雷轟頂", "雷公降臨"]],
    ["amaterasu", "天照大御神", "あまてらすおおみかみ", "sun", "日輪", ["光箭", "八咫鏡", "天岩戸開", "八咫烏"]],
    ["benzaiten", "弁財天", "べんざいてん", "water", "支援・回復", ["琵琶音波", "白龍護盾", "天籟奏鳴", "白龍昇天"]],
    ["susanoo", "須佐之男命", "すさのおのみこと", "water", "破壊", ["海浪", "雷鳴", "天叢雲剣", "八岐大蛇斬"]],
    ["inari", "稲荷神", "いなりしん", "flower", "召喚", ["狐火", "千狐召喚", "千本鳥居", "豊収神楽"]],
    ["tsukuyomi", "月読命", "つくよみのみこと", "moon", "暗殺", ["月刃", "星屑", "永夜月蝕", "月神降臨"]]
  ];
  function cards() {
    var box = document.getElementById("deity-cards");
    if (!box) return;
    DEI.forEach(function (d, i) {
      var e = EL[d[3]], b = document.createElement("button");
      b.type = "button"; b.className = "dcard"; b.style.setProperty("--a", e[1]); b.style.setProperty("--b", e[2]);
      b.style.setProperty("--i", i - 3);
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", d[1] + "（" + d[2] + "）");
      b.innerHTML =
        '<span class="dc-in">' +
          '<span class="dc-face dc-front"><span class="dc-el">' + e[0] + "</span>" +
            '<img src="assets/media/deity-' + d[0] + '.webp" alt="" loading="lazy" decoding="async">' +
            '<span class="dc-name">' + d[1] + "</span><span class=\"dc-holo\"></span><span class=\"dc-glare\"></span></span>" +
          '<span class="dc-face dc-back"><span class="dc-el">' + e[0] + "</span>" +
            '<span class="dc-bname">' + d[1] + '</span><span class="dc-kana">' + d[2] + "</span>" +
            '<span class="dc-role">' + d[4] + "</span>" +
            "<ol>" + d[5].map(function (m, k) { return '<li><b>' + (k + 1) + "</b>" + m + "</li>"; }).join("") + "</ol>" +
            '<span class="dc-holo"></span></span>' +
        "</span>";
      b.addEventListener("click", function () {
        var on = b.classList.toggle("flip");
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (fine && !reduce) {
        b.addEventListener("pointermove", function (ev) {
          var r = b.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
          b.style.setProperty("--rx", ((0.5 - y) * 22).toFixed(2) + "deg");
          b.style.setProperty("--ry", ((x - 0.5) * 26).toFixed(2) + "deg");
          b.style.setProperty("--mx", (x * 100).toFixed(1) + "%");
          b.style.setProperty("--my", (y * 100).toFixed(1) + "%");
          b.classList.add("hot");
        });
        b.addEventListener("pointerleave", function () {
          b.classList.remove("hot");
          ["--rx", "--ry", "--mx", "--my"].forEach(function (k) { b.style.removeProperty(k); });
        });
      }
      box.appendChild(b);
    });
  }

  // ---------- 3. 捲動時字靈飛進書裡 ----------
  var SPIRITS = "日月火水木金土山川花雨雪風雷光夢言語学友心空海星森道春夏秋冬".split("");
  function spirits() {
    if (reduce || !document.body.classList.contains("home")) return;
    var book = document.createElement("div");
    book.className = "fx-seal"; book.setAttribute("aria-hidden", "true");
    book.innerHTML = '<svg viewBox="0 0 64 48"><path d="M32 42C24 36 12 35 2 38l4-30c10-3 20-1 26 6Z" fill="#fff6dc" stroke="#c8962e" stroke-width="2"/>' +
      '<path d="M32 42c8-6 20-7 30-4L58 8c-10-3-20-1-26 6Z" fill="#fff6dc" stroke="#c8962e" stroke-width="2"/><path d="M32 14v28" stroke="#c8962e" stroke-width="2"/></svg>' +
      '<b class="fx-seal-n">0</b>';
    document.body.appendChild(book);
    var n = 0, acc = 0, lastY = window.scrollY, live = 0, shown = false;
    window.addEventListener("scroll", function () {
      var y = window.scrollY, dy = Math.abs(y - lastY); lastY = y;
      if (!shown && y > 300) { shown = true; book.classList.add("on"); }
      acc += dy;
      if (acc < 380 || live > 3) return;
      acc = 0; fly();
    }, { passive: true });
    function fly() {
      var r = book.getBoundingClientRect(), tx = r.left + r.width / 2, ty = r.top + r.height / 2 - 4;
      var left = Math.random() < .5, sx = left ? -40 : window.innerWidth + 40, sy = rnd(.2, .7) * window.innerHeight;
      var s = document.createElement("span");
      s.className = "fx-spirit"; s.textContent = pick(SPIRITS); s.setAttribute("aria-hidden", "true");
      s.style.setProperty("--h", Math.floor(rnd(20, 50)));
      document.body.appendChild(s); live++;
      var mx = left ? rnd(.25, .5) * window.innerWidth : rnd(.5, .75) * window.innerWidth, my = sy - rnd(80, 180);
      var a = s.animate([
        { transform: "translate(" + sx + "px," + sy + "px) scale(.6) rotate(" + (left ? -30 : 30) + "deg)", opacity: 0 },
        { transform: "translate(" + mx + "px," + my + "px) scale(1.25) rotate(0deg)", opacity: 1, offset: .45 },
        { transform: "translate(" + (mx + tx) / 2 + "px," + (my + ty) / 2 + "px) scale(.9) rotate(" + (left ? 200 : -200) + "deg)", opacity: 1, offset: .75 },
        { transform: "translate(" + tx + "px," + ty + "px) scale(.15) rotate(" + (left ? 360 : -360) + "deg)", opacity: .2 }
      ], { duration: 1500, easing: "cubic-bezier(.45,.05,.4,1)", fill: "forwards" });
      a.onfinish = function () {
        s.remove(); live--; n++;
        book.querySelector(".fx-seal-n").textContent = n;
        book.classList.remove("gulp"); void book.offsetWidth; book.classList.add("gulp");
      };
    }
  }

  // ---------- 4. 游標金色假名 ----------
  var KANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをんアイウエオカキクケコサシスセソ言".split("");
  function trail() {
    if (reduce) return;
    var layer = document.createElement("div");
    layer.className = "fx-trail"; layer.setAttribute("aria-hidden", "true");
    document.body.appendChild(layer);
    var lx = -99, ly = -99, count = 0;
    function drop(x, y, vx, vy, size) {
      if (count > 40) return;
      var s = document.createElement("span");
      s.textContent = pick(KANA);
      s.style.left = x + "px"; s.style.top = y + "px"; s.style.fontSize = size + "px";
      layer.appendChild(s); count++;
      var a = s.animate([{ transform: "translate(-50%,-50%) scale(1) rotate(0deg)", opacity: .95 },
        { transform: "translate(calc(-50% + " + vx + "px), calc(-50% + " + vy + "px)) scale(.4) rotate(" + rnd(-90, 90) + "deg)", opacity: 0 }],
        { duration: rnd(700, 1100), easing: "cubic-bezier(.2,.6,.3,1)", fill: "forwards" });
      a.onfinish = function () { s.remove(); count--; };
    }
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var dx = e.clientX - lx, dy = e.clientY - ly;
      if (dx * dx + dy * dy < 1600) return;
      lx = e.clientX; ly = e.clientY;
      drop(lx, ly, rnd(-14, 14), rnd(-50, -28), rnd(17, 25));
    }, { passive: true });
    document.addEventListener("pointerdown", function (e) {
      if (e.pointerType === "mouse") return;
      for (var i = 0; i < 7; i++) {
        var ang = (i / 7) * Math.PI * 2 + rnd(-.3, .3), d = rnd(40, 70);
        drop(e.clientX, e.clientY, Math.cos(ang) * d, Math.sin(ang) * d, rnd(18, 26));
      }
    }, { passive: true });
  }

  function start() { intro(); cards(); spirits(); trail(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
