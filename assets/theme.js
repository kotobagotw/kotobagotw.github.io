// 主題曲：電影院插畫，開演（燈暗＋布幕拉開＋載入 YouTube）
(function () {
  // 大螢幕預設播的影片（主題曲 8yCvWfNsJt4 改放電影牆；卡拉 OK 字幕只配主題曲，見 MAIN）
  var VID = "LZ8d_vqheFg";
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
  // 布幕拉開預設有聲音。瀏覽器若擋下有聲自動播放，改成先靜音播放，觀眾在頁面任何地方點一下就開聲音。
  var YT = "https://www.youtube-nocookie.com";
  var frame = null, ytTime = 0, ytState = -1, ytAt = 0, playT0 = 0, muted = false, gotInfo = false;
  function cmd(func, args) {
    if (frame && frame.contentWindow) frame.contentWindow.postMessage(JSON.stringify({ event: "command", func: func, args: args || [] }), YT);
  }
  addEventListener("message", function (e) {
    if (e.origin !== YT || !frame || e.source !== frame.contentWindow) return;
    var d; try { d = JSON.parse(e.data); } catch (x) { return; }
    if (!d || !d.info) return;
    gotInfo = true;
    if (typeof d.info.currentTime === "number") { ytTime = d.info.currentTime; ytAt = performance.now(); }
    if (typeof d.info.playerState === "number") ytState = d.info.playerState;
    if (typeof d.info.muted === "boolean") muted = d.info.muted;
  });
  // 目前播放秒數（YouTube 回報的時間，加上回報後經過的時間）
  window.thNow = function () {
    if (gotInfo) return ytTime + (ytState === 1 ? (performance.now() - ytAt) / 1000 : 0);
    return playT0 ? (performance.now() - playT0) / 1000 : 0;
  };
  // 播放器自己算成剛好 16:9 的像素大小、放在螢幕框正中央。
  // iPhone 轉向後，iframe 裡的 YouTube 常常不重算版面（影片偏一邊、被切掉），
  // 所以每次轉向或改變視窗大小都重新設定尺寸，逼它重排。
  function fitFrame(f) {
    f = f || document.querySelector(".screen iframe");
    var box = document.querySelector(".screen");
    if (!f || !box) return;
    var W = box.clientWidth, H = box.clientHeight;
    if (!W || !H) return;
    var w = Math.min(W, H * 16 / 9), h = w * 9 / 16;
    f.style.width = Math.round(w) + "px"; f.style.height = Math.round(h) + "px";
    f.style.left = Math.round((W - w) / 2) + "px"; f.style.top = Math.round((H - h) / 2) + "px";
  }
  function refit() { [0, 150, 500, 1200].forEach(function (d) { setTimeout(function () { fitFrame(); }, d); }); }
  window.addEventListener("resize", refit);
  window.addEventListener("orientationchange", refit);
  if (window.screen && screen.orientation) screen.orientation.addEventListener("change", refit);
  // 進頁面自動播放時一律靜音，畫面上有「點一下開聲音」讓觀眾自己開；自己按「開演」才直接有聲音
  function start(e) {
    if (cin.classList.contains("playing") || cin.dataset.starting) return;
    cin.dataset.starting = "1";
    var byTap = !!(e && e.type === "click");
    muted = !byTap;
    var f = document.createElement("iframe");
    f.src = YT + "/embed/" + VID + "?autoplay=1" + (byTap ? "" : "&mute=1") + "&rel=0&modestbranding=1&playsinline=1&enablejsapi=1&origin=" + encodeURIComponent(location.origin);
    // 播放器的無障礙名稱＝正在播的影片片名（兩旁海報上的片名）
    f.title = titleOf(VID) || (window.KG && KG.t("th.title")) || "Kotoba GO";
    f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    f.allowFullscreen = true;
    f.setAttribute("scrolling", "no");
    fitFrame(f);
    f.addEventListener("load", function () {
      // 請 YouTube 回報播放時間與狀態
      var n = 0, iv = setInterval(function () {
        if (gotInfo || ++n > 20) return clearInterval(iv);
        f.contentWindow.postMessage(JSON.stringify({ event: "listening", id: "th", channel: "widget" }), YT);
      }, 250);
      // 2.5 秒後還沒在播放 → 被瀏覽器擋下：改成靜音播放，等觀眾自己開聲音
      setTimeout(function () {
        if (ytState !== 1) { cmd("mute"); cmd("playVideo"); muted = true; }
      }, 2500);
    });
    frame = f;
    screen.innerHTML = "";
    screen.appendChild(f);
    playT0 = performance.now();
    setTimeout(function () {
      cin.classList.add("dark", "playing");
      document.dispatchEvent(new Event("th:playing"));
    }, 30);
  }
  play.addEventListener("click", start);
  // —— 電影牆：Kotoba GO 頻道的影片（新的放最上面）——
  // 有新影片時，把 [影片 ID, 片名, 中文片名（片名不是中文時才填）] 加在最前面就好；最新一支會掛 NEW。
  // 第 1、3、5… 支放左牆，第 2、4、6… 支放右牆。點一下就在大螢幕播（字幕只配主題曲，換片時先藏起來）。
  var VIDEOS = [
    ["LZ8d_vqheFg", "《たなかさん！ちょっと待って！》｜從 N5 考到 N1，田中都升部長了，結果今天請有給！？【JLPT 聽解神曲】"],
    ["StqDy-cch04", "神仙弁財天大戰VS漢字靈 日語檢定 JLPT學習遊戲"],
    ["8yCvWfNsJt4", "紅線牽心 月老連連看 15 語文主題曲"],
    ["3gIKcX1tO48", "KotobaGO Kagura Motion PCM", "KotobaGO 神樂劇曲宣傳片"],
    ["SkE9Ps3pU00", "月老連線APP連連看"],
    ["hW9Sx47niRg", "月下老人の赤い糸（月老的紅線 The Red Thread Of Fate）", "月下老人的紅線"],
    ["13udmhF42bA", "一個一個抓到手"]
  ];
  function titleOf(id) { var t = VIDEOS.filter(function (v) { return v[0] === id; })[0]; return t ? t[1] : ""; }
  function thumb(id, cls) {
    return '<span class="' + cls + '"><img alt="" loading="lazy" src="https://i.ytimg.com/vi/' + id +
      '/mqdefault.jpg" onerror="this.style.visibility=\'hidden\'"><span class="side-tri" aria-hidden="true"></span></span>';
  }
  var walls = [document.getElementById("wall-l"), document.getElementById("wall-r")];
  VIDEOS.forEach(function (v, i) {
    var w = walls[i % 2];
    if (!w) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "side"; b.dataset.vid = v[0]; b.title = v[1];
    b.innerHTML = thumb(v[0], "side-pic") + (i === 0 ? '<span class="side-new">NEW</span>' : "") + '<b class="side-t"></b>' +
      (v[2] ? '<span class="side-zh" lang="zh-Hant"></span>' : "");
    b.querySelector(".side-t").textContent = v[1];
    if (v[2]) { b.querySelector(".side-zh").textContent = v[2]; b.title = v[1] + "\n" + v[2]; }
    b.addEventListener("click", function () { pick(v[0]); });
    w.appendChild(b);
  });
  var sides = document.querySelectorAll(".side");
  function markOn(id) { sides.forEach(function (b) { b.classList.toggle("on", b.dataset.vid === id); }); }
  markOn(VID);
  // 任何一支影片都在大螢幕播
  function pick(id) {
    hideMore();
    markOn(id);
    setSong(id);
    if (frame && id !== VID) {
      VID = id;
      cmd("loadVideoById", [id]);
      frame.title = titleOf(id) || frame.title;
      ytTime = 0; ytAt = performance.now(); playT0 = performance.now(); gotInfo = false;
      if (muted) { cmd("unMute"); cmd("setVolume", [100]); muted = false; }
    } else if (!frame) {
      VID = id;
      start();
    }
    var top = document.getElementById("cin");
    if (top && top.getBoundingClientRect().top < -40) top.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  }
  // —— 推薦片單：YouTube 自己的推薦點了會跳去 YouTube，所以影片播完時改蓋上我們的片單（也可按 🎬 打開）——
  var more = document.getElementById("more"), moreRow = document.getElementById("more-row");
  var moreBtn = document.getElementById("more-btn"), moreX = document.getElementById("more-x");
  function showMore() {
    if (!more) return;
    moreRow.innerHTML = "";
    VIDEOS.filter(function (v) { return v[0] !== VID; }).forEach(function (v) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "more-card"; b.title = v[1];
      b.innerHTML = thumb(v[0], "more-pic") + '<span class="more-t"></span>' + (v[2] ? '<span class="more-zh" lang="zh-Hant"></span>' : "");
      b.querySelector(".more-t").textContent = v[1];
      if (v[2]) b.querySelector(".more-zh").textContent = v[2];
      b.addEventListener("click", function () { pick(v[0]); });
      moreRow.appendChild(b);
    });
    more.hidden = false;
  }
  function hideMore() { if (more) more.hidden = true; }
  if (moreBtn) moreBtn.addEventListener("click", function () { if (more && !more.hidden) hideMore(); else showMore(); });
  if (moreX) moreX.addEventListener("click", hideMore);
  // 影片播完（狀態 0）→ 蓋上片單
  var lastState = -1;
  setInterval(function () {
    if (ytState === lastState) return;
    lastState = ytState;
    if (ytState === 0) showMore();
  }, 400);
  // 聲音開關：🔊 有聲音／🔇 靜音
  var snd = document.getElementById("snd");
  var tapSnd = document.getElementById("tap-snd");
  function sndShow() {
    if (snd) { snd.classList.toggle("off", muted); snd.setAttribute("aria-pressed", muted ? "true" : "false"); }
    if (tapSnd) tapSnd.hidden = !(muted && cin.classList.contains("playing") && frame);
  }
  if (tapSnd) tapSnd.addEventListener("click", function () {
    cmd("unMute"); cmd("setVolume", [100]); cmd("playVideo"); muted = false; sndShow();
  });
  if (snd) snd.addEventListener("click", function () {
    if (!frame) { start(); return; }
    if (muted) { cmd("unMute"); cmd("setVolume", [100]); cmd("playVideo"); muted = false; }
    else { cmd("mute"); muted = true; }
    sndShow();
  });
  setInterval(sndShow, 500);
  // 整個電影院剛好填滿導覽列以下的畫面
  var hdr = document.querySelector(".lk-top");
  var hallEl = document.querySelector(".hall"), theatreEl = document.querySelector(".theatre");
  function fit() {
    document.documentElement.style.setProperty("--hdr", (hdr ? hdr.offsetHeight : 0) + "px");
    // 兩旁空白夠寬（≥150px）時電影牆放在電影院左右；不夠時只留各牆第一張，縮成插畫下方兩角的小海報
    if (hallEl && theatreEl) {
      var gap = (hallEl.clientWidth - theatreEl.offsetWidth) / 2;
      hallEl.classList.toggle("wide-sides", gap >= 150);
      hallEl.style.setProperty("--gap", Math.max(0, gap) + "px");
    }
  }
  fit();
  addEventListener("resize", fit);
  // 進頁面約一秒後自動拉開布幕、開始播放
  setTimeout(start, 1000);

  // 往下捲離開電影院時，影片縮成右下角的小視窗繼續播；捲回來再放回大螢幕（iframe 不搬家，不會重新載入）
  var stageEl = cin.querySelector(".stage");
  if ("IntersectionObserver" in window && stageEl) {
    new IntersectionObserver(function (es) {
      var e = es[0];
      var away = e.intersectionRatio < 0.35 && e.boundingClientRect.top < 0;
      cin.classList.toggle("mini", away && cin.classList.contains("playing"));
    }, { threshold: [0, 0.35, 0.6] }).observe(stageEl);
  }

  // —— 歌詞 ——
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function ruby(t) {
    return esc(t).replace(/\[([^|\]]+)\|([^\]]+)\]/g, "<ruby>$1<rt>$2</rt></ruby>");
  }
  // 每支影片各自的歌詞：主題曲在 theme-lyrics.js，其他在 TH_SONGS（例如 theme-lyrics-tanaka.js）。沒有歌詞的影片藏起字幕和歌詞區。
  var SONGS = window.TH_SONGS || {};
  if (window.TH_LYRICS) SONGS["8yCvWfNsJt4"] = { lead: "th.lyrSub", times: window.TH_TIMES, lyrics: window.TH_LYRICS };
  var LY = [], flat = [], T = null, cur = -1, songID = null;
  // 彈幕：觀眾吐槽從右往左飄過螢幕下方（每首歌自己的 danmaku 清單）
  var DM = [], dmI = 0, dmLast = -1, noSub = false, dmLane = [0, 0, 0, 0];
  var dmBox = document.createElement("div");
  dmBox.className = "dm"; dmBox.setAttribute("aria-hidden", "true");
  var flyEl = document.getElementById("fly");
  if (flyEl) flyEl.parentNode.insertBefore(dmBox, flyEl);
  var body = document.getElementById("lyr-body"), lyrSec = document.getElementById("lyr");
  var lead = lyrSec && lyrSec.querySelector(".lyr-lead");
  function renderLyrics() {
    if (!body) return;
    var html = "";
    LY.forEach(function (sec, si) {
      html += '<div class="ls' + (sec.inst ? " inst" : "") + '"><p class="ls-h"><b>' + esc(sec.sec) + "</b>" + (sec.lang ? "<span>" + esc(sec.lang) + "</span>" : "") + '</p><ol class="ls-l">';
      sec.lines.forEach(function (ln) {
        var i = flat.length; flat.push(ln);
        var o = ln.o ? '<span class="lo"' + (sec.rtl ? ' dir="rtl"' : "") + ">" + esc(ln.o) + "</span>" : "";
        var z = ln.z ? '<span class="lz" lang="zh-Hant">' + esc(ln.z) + "</span>" : "";
        var cls = ln.brand ? "ll brand" : "ll" + (ln.j && !ln.o ? " jp" : "");
        html += '<li class="' + cls + '" data-n="' + i + '">' + (ln.brand ? '<span class="lb">' + esc(ln.o) + "</span>" : o + '<span class="lj" lang="ja">' + ruby(ln.j) + "</span>" + z) + "</li>";
      });
      html += "</ol></div>";
    });
    body.innerHTML = html;
    // 捲到時一段一段浮現
    var secs = body.querySelectorAll(".ls");
    if ("IntersectionObserver" in window && !reduce) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -10% 0px" });
      secs.forEach(function (x) { io.observe(x); });
    } else secs.forEach(function (x) { x.classList.add("in"); });
  }
  function setSong(id) {
    if (id === songID) return;
    songID = id;
    var sg = SONGS[id];
    LY = sg ? sg.lyrics : []; T = sg ? sg.times : null; flat = []; cur = -1;
    DM = (sg && sg.danmaku) || []; dmI = 0; dmLast = -1; noSub = !!(sg && sg.noSub);
    if (dmBox) dmBox.innerHTML = "";
    cin.classList.toggle("alt", !sg);
    if (lyrSec) lyrSec.hidden = !sg;
    if (lead && sg && sg.lead) {
      lead.setAttribute("data-i", sg.lead);
      var t = window.KG && KG.t(sg.lead);
      if (t && t !== sg.lead) lead.textContent = t;
    }
    var subEl = document.getElementById("sub");
    if (subEl) { subEl.classList.remove("show"); subEl.innerHTML = ""; }
    renderLyrics();
    if (window.thSyncReset) thSyncReset();
  }
  // 卡拉 OK：有 TH_TIMES 才會跟著亮；字幕顯示在大螢幕下方，一次一行（只放日文翻譯和假名）
  var sub = document.getElementById("sub");
  setSong(VID);
  function lineHtml(ln) {
    if (ln.brand) return '<span class="sb">' + esc(ln.o) + "</span>";
    return '<span class="sj" lang="ja">' + ruby(ln.j) + "</span>";
  }
  // 彈幕跟著網站語言換：danmakuText[語言][第幾則]；沒有該語言就用原本的繁體中文
  function dmText(i) {
    var sg = SONGS[songID], lg = window.KG ? KG.lang() : "zh-Hant";
    var tr = sg && sg.danmakuText && sg.danmakuText[lg];
    return (tr && tr[i]) || DM[i][1];
  }
  if (window.KG) KG.onChange(function () { dmBox.innerHTML = ""; });
  function dmShoot(text) {
    var now = Date.now(), lane = 0;
    for (var i = 1; i < dmLane.length; i++) if (dmLane[i] < dmLane[lane]) lane = i;
    dmLane[lane] = now;
    var el = document.createElement("span");
    el.textContent = text;
    el.dir = "auto";
    var r = Math.random();
    if (r < 0.18) el.className = "pk"; else if (r < 0.3) el.className = "yl";
    el.style.top = (lane * 25 + 2) + "%";
    dmBox.appendChild(el);
    el.style.setProperty("--w", (dmBox.clientWidth + el.offsetWidth + 20) + "px");
    el.style.setProperty("--d", (reduce ? 12 : 8 + Math.random() * 2).toFixed(2) + "s");
    el.classList.add("go");
    el.addEventListener("animationend", function () { el.remove(); });
  }
  function dmTick(t) {
    if (!DM.length) return;
    // 拖動進度或重播時不補發，直接跳到目前時間
    if (dmLast < 0 || t < dmLast - 0.5 || t > dmLast + 2) {
      dmI = 0; while (dmI < DM.length && DM[dmI][0] <= t) dmI++;
    } else {
      while (dmI < DM.length && DM[dmI][0] <= t) { dmShoot(dmText(dmI)); dmI++; }
    }
    dmLast = t;
  }
  function tick() {
    if (DM.length && cin.classList.contains("playing") && !cin.classList.contains("mini")) dmTick(thNow());
    if (T && T.length && cin.classList.contains("playing")) {
      var t = thNow(), n = -1;
      for (var i = 0; i < T.length && i < flat.length; i++) if (T[i] != null && T[i] <= t) n = i;
      if (n !== cur) {
        var old = body && body.querySelector(".ll.on"); if (old) old.classList.remove("on");
        cur = n;
        if (n >= 0) {
          var el = body && body.querySelector('.ll[data-n="' + n + '"]'); if (el) el.classList.add("on");
          if (!noSub) {
            sub.innerHTML = '<div class="sl">' + lineHtml(flat[n]) + "</div>";
            sub.classList.add("show");
          }
        } else sub.classList.remove("show");
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  // —— 歌詞時間錄製（theme.html?sync）：邊聽邊按「下一句」或空白鍵 ——
  if (/[?&]sync\b/.test(location.search)) {
    var rec = [], box = document.createElement("div");
    box.className = "sync";
    box.innerHTML = '<p class="sy-next"></p><div class="sy-btns"><button type="button" class="sy-undo">↶</button><button type="button" class="sy-go">下一句 ▶ (Space)</button></div><textarea readonly rows="3"></textarea><button type="button" class="sy-copy">複製</button>';
    document.body.appendChild(box);
    var nx = box.querySelector(".sy-next"), ta = box.querySelector("textarea");
    function upd() {
      var ln = flat[rec.length];
      nx.innerHTML = ln ? (rec.length + 1) + "/" + flat.length + "　" + esc(ln.o || "") + "　" + esc((ln.j || "").replace(/\[([^|\]]+)\|[^\]]+\]/g, "$1")) : "完成！把下面的內容複製給我";
      ta.value = songID + " times: [" + rec.join(",") + "]";
    }
    function mark() { if (rec.length < flat.length) { rec.push(thNow().toFixed(2)); upd(); } }
    box.querySelector(".sy-go").addEventListener("click", function (e) { e.stopPropagation(); mark(); });
    box.querySelector(".sy-undo").addEventListener("click", function (e) { e.stopPropagation(); rec.pop(); upd(); });
    box.querySelector(".sy-copy").addEventListener("click", function () { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (x) { document.execCommand("copy"); } });
    addEventListener("keydown", function (e) { if (e.code === "Space") { e.preventDefault(); mark(); } });
    window.thSyncReset = function () { rec = []; upd(); };
    upd();
  }

  // —— 觀眾彈幕：表情＋日文應援從觀眾席飄上大螢幕 ——
  var E = [
    ["❤️", ["大好き！", "尊い…", "キュン♡", "推せる！"]],
    ["👏", ["最高！", "ブラボー！", "すごい！", "神曲！"]],
    ["😭", ["泣ける…", "エモい…", "涙が止まらない", "沁みる…"]],
    ["🍿", ["いい曲！", "もう一回！", "鳥肌立った", "コトバゴー！"]]
  ];
  var fly = document.getElementById("fly");
  function shoot(k, mine) {
    if (!fly) return;
    var e = E[k], el = document.createElement("span");
    el.className = "fx" + (mine ? " mine" : "");
    el.innerHTML = '<i>' + e[0] + "</i><b lang=\"ja\">" + e[1][Math.floor(Math.random() * e[1].length)] + "</b>";
    el.style.left = rnd(8, 82).toFixed(1) + "%";
    el.style.setProperty("--dx", rnd(-40, 40).toFixed(0) + "px");
    el.style.setProperty("--d", (reduce ? 2.5 : rnd(4.2, 6)).toFixed(2) + "s");
    fly.appendChild(el);
    el.addEventListener("animationend", function () { el.remove(); });
  }
  document.querySelectorAll("#react button[data-e]").forEach(function (b) {
    b.addEventListener("click", function () {
      shoot(+b.dataset.e, true);
      b.classList.remove("pop"); void b.offsetWidth; b.classList.add("pop");
    });
  });
  // 開演後平常也有人在送應援
  document.addEventListener("th:playing", function () {
    (function loop() {
      if (!document.hidden && fly.childElementCount < 6) shoot(Math.floor(Math.random() * 4), false);
      setTimeout(loop, rnd(1800, 4200));
    })();
  });

  // —— 撕票根：往下拉撕開，掉出 App Store QR code ——
  var tk = document.getElementById("tk"), stub = document.getElementById("tk-stub"), gift = document.getElementById("tk-gift");
  var d = new Date(), dd = document.getElementById("tk-date");
  if (dd) dd.textContent = d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0");
  var ac = null;
  function tearSound() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      var len = 0.42, sr = ac.sampleRate, buf = ac.createBuffer(1, sr * len, sr), ch = buf.getChannelData(0);
      // 紙張撕開：一連串細碎的噪音脈衝，越撕越快
      for (var i = 0; i < ch.length; i++) {
        var p = i / ch.length, grain = Math.random() < 0.18 + p * 0.5 ? 1 : 0.15;
        ch[i] = (Math.random() * 2 - 1) * grain * Math.pow(1 - p, 0.6);
      }
      var src = ac.createBufferSource(); src.buffer = buf;
      var bp = ac.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 0.7;
      var g = ac.createGain(); g.gain.value = 0.55;
      src.connect(bp); bp.connect(g); g.connect(ac.destination); src.start();
    } catch (x) {}
  }
  function tear() {
    if (tk.classList.contains("torn")) return;
    tearSound();
    if (navigator.vibrate) navigator.vibrate(30);
    tk.classList.add("torn");
    stub.style.transform = "";
    gift.hidden = false;
    stub.setAttribute("aria-hidden", "true");
    stub.tabIndex = -1;
  }
  if (stub) {
    var y0 = null, moved = 0;
    stub.addEventListener("pointerdown", function (e) { if (tk.classList.contains("torn")) return; y0 = e.clientY; moved = 0; stub.setPointerCapture(e.pointerId); tk.classList.add("pulling"); });
    stub.addEventListener("pointermove", function (e) {
      if (y0 == null) return;
      moved = Math.max(0, e.clientY - y0);
      var r = Math.min(moved, 140);
      stub.style.transform = "translateY(" + (r * 0.55).toFixed(1) + "px) rotate(" + (r * 0.04).toFixed(2) + "deg)";
      tk.style.setProperty("--pull", (r / 140).toFixed(2));
      if (moved > 110) { y0 = null; tk.classList.remove("pulling"); tear(); }
    });
    function end() { if (y0 == null) return; y0 = null; tk.classList.remove("pulling"); stub.style.transform = ""; tk.style.setProperty("--pull", 0); }
    stub.addEventListener("pointerup", function () { var m = moved; end(); if (m < 6) tear(); });
    stub.addEventListener("pointercancel", end);
    stub.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tear(); } });
    stub.style.touchAction = "none";
  }
})();
