// 主題曲：電影院插畫，開演（燈暗＋布幕拉開＋載入 YouTube）
(function () {
  var VID = "8yCvWfNsJt4";
  var cin = document.getElementById("cin");
  var screen = document.getElementById("screen");
  var play = document.getElementById("play");
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function rnd(a, b) { return a + Math.random() * (b - a); }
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

  // —— 開演 ——
  function start(auto) {
    if (cin.classList.contains("playing") || cin.dataset.starting) return;
    cin.dataset.starting = "1";
    // 建立 iframe，先藏在布幕後面。進頁面自動開演時瀏覽器只允許靜音自動播放，按喇叭即可開聲音
    var f = document.createElement("iframe");
    f.src = "https://www.youtube-nocookie.com/embed/" + VID + "?autoplay=1&rel=0&modestbranding=1&playsinline=1" + (auto === true ? "&mute=1" : "");
    f.title = (window.KG && KG.t("th.title")) || "Kotoba Go 主題曲";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    screen.innerHTML = "";
    screen.appendChild(f);
    setTimeout(function () {
      cin.classList.add("dark", "playing");
    }, 30);
  }
  play.addEventListener("click", start);
  // 整個電影院剛好填滿導覽列以下的畫面
  var hdr = document.querySelector(".lk-top");
  function fit() { document.documentElement.style.setProperty("--hdr", (hdr ? hdr.offsetHeight : 0) + "px"); }
  fit();
  addEventListener("resize", fit);
  // 進頁面約一秒後自動拉開布幕、開始播放
  setTimeout(function () { start(true); }, 1000);

})();
