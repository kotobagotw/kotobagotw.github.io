// 主題曲：電影院。觀眾席插畫、開演（燈暗＋布幕拉開＋載入 YouTube）
(function () {
  var VID = "8yCvWfNsJt4";
  var cin = document.getElementById("cin");
  var screen = document.getElementById("screen");
  var play = document.getElementById("play");
  var lights = document.getElementById("lights");
  var aud = document.getElementById("audience");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  // —— 觀眾席：月下老人紅線情侶的插畫，上緣淡入戲院的暗處；光束裡飄著灰塵 ——
  function build() {
    aud.innerHTML = '<img class="aud-art" src="assets/media/theme-couple.webp" ' +
      'srcset="assets/media/theme-couple-900.webp 900w, assets/media/theme-couple.webp 1800w" sizes="(max-width: 900px) 100vw, 1100px" ' +
      'alt="" width="1800" height="914" decoding="async"><span class="aud-glow"></span>';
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
