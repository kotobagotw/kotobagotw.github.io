// 日語武林大會・英雄帖（creators.html）
// 全部在瀏覽器裡執行：不儲存、不傳送任何資料，不連外部服務。
// 回帖單只會組出一封寫好的信，交給使用者裝置上的郵件 App 寄出。
(function () {
  var MAIL = "kotobago.tw@gmail.com";
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (id) { return document.getElementById(id); };
  var lang = function () { return (window.KG && KG.lang) ? KG.lang() : "zh-Hant"; };
  // 只在 JS 裡用到的字串（繁中預設；其他語言在 assets/i18n/*.json）
  var Z = {
    "cr.q1": "寄出這封邀請函，信封上要貼哪一樣？",
    "cr.q.hint": "選一個日文單字，看看你和天神有沒有默契。",
    "cr.q.next": "下一題",
    "cr.copied": "已複製",
    "cr.copyfail": "無法自動複製，請長按文字手動複製。",
    "cr.e.name": "請填寫你的稱呼或頻道名稱",
    "cr.e.plat": "請至少勾選一個平台",
    "cr.e.url": "請填寫正確的網址，例如 https://www.youtube.com/@你的頻道",
    "cr.e.plan": "請選擇回帖方式",
    "cr.e.ok": "請勾選同意資料使用說明",
    "cr.e.title": "還差一點：",
    "cr.q1.h0": "手紙（てがみ）是「信」。要貼在信封上的是郵票，再試一次吧。",
    "cr.q1.h1": "答對了！切手（きって）就是郵票。切手を貼る，意思是「貼郵票」。",
    "cr.q1.h2": "切符（きっぷ）是「車票」，搭電車會用到。寄信要貼的是郵票，再猜猜看。",
    "cr.q2": "「招待状」怎麼唸？",
    "cr.q2.h0": "「待」唸 たい，不是 だい。再試一次！",
    "cr.q2.h1": "答對了！招待状（しょうたいじょう）就是邀請函，也就是這封英雄帖。",
    "cr.q2.h2": "「状」要拉長音，唸 じょう。再試一次！",
    "cr.q3": "天神菅原道真最愛的花，日文是哪一個？",
    "cr.q3.h0": "桜（さくら）是櫻花。天神最愛的花開得更早，在早春，再猜猜看。",
    "cr.q3.h1": "答對了！梅（うめ）。道真寫過「東風吹かば にほひおこせよ 梅の花」，所以各地的天滿宮常種梅樹。",
    "cr.q3.h2": "菊（きく）是菊花，秋天才開。天神最愛的花在早春開，再猜猜看。",
    "cr.q.done": "三題全過！更多題目在 App 裡等你。",
    "cr.q.again": "再玩一次"
  };
  function T(k) { var s = window.KG ? KG.t(k) : ""; return s || Z[k] || ""; }

  function copyText(text, btn) {
    var label = btn && btn.querySelector("span") || btn, old = label ? label.textContent : "";
    function ok() { if (label) { label.textContent = "✓ " + T("cr.copied"); setTimeout(function () { label.textContent = old; }, 1800); } }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.top = "-1000px";
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var done = false; try { done = document.execCommand("copy"); } catch (e) {}
      ta.remove();
      if (done) ok(); else alert(T("cr.copyfail"));
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  }

  // ---------- 主視覺進場、花瓣只在看得到時飄 ----------
  var hero = document.querySelector(".cr-hero");
  function ready() { document.body.classList.add("cr-ready"); }
  var art = hero && hero.querySelector(".cr-art img");
  if (art && !art.complete) { art.addEventListener("load", ready); art.addEventListener("error", ready); setTimeout(ready, 1200); } else ready();
  if ("IntersectionObserver" in window) {
    var vis = new IntersectionObserver(function (es) {
      es.forEach(function (e) { e.target.classList.toggle("cr-paused", !e.isIntersecting); });
    });
    document.querySelectorAll(".cr-hero, .cr-end").forEach(function (s) { vis.observe(s); });
  }

  // ---------- 捲動進場 ----------
  var rv = document.querySelectorAll(".cr-rv");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: .25, rootMargin: "0px 0px -8% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add("in"); });

  // ---------- 拆信 ----------
  var env = $("cr-env"), paper = $("cr-paper"), wax = $("cr-wax");
  if (env && !reduce && "IntersectionObserver" in window) {
    env.classList.add("sealed", "sealing");
    wax.setAttribute("aria-expanded", "false");
    var opened = false;
    var open = function () {
      if (opened) return; opened = true;
      paper.style.height = "300px";
      void paper.offsetHeight;
      env.classList.add("open");
      env.classList.remove("sealed");
      wax.setAttribute("aria-expanded", "true");
      paper.style.height = paper.scrollHeight + "px";
      setTimeout(function () { paper.style.height = ""; env.classList.remove("sealing"); }, 2000);
    };
    wax.addEventListener("click", open);
    var timer;
    var eo = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        clearTimeout(timer);
        if (e.isIntersecting) timer = setTimeout(function () { open(); eo.disconnect(); }, 900);
      });
    }, { threshold: .7 });
    eo.observe(env);
  }

  // ---------- 標示文字 ----------
  var cs = $("cr-copy-sample");
  if (cs) cs.addEventListener("click", function () { copyText($("cr-sample").textContent.trim(), cs); });

  // ---------- 天神出題 ----------
  var QS = [
    { q: "cr.q1", o: ["手紙", "切手", "切符"], a: 1 },
    { q: "cr.q2", o: ["しょうだいじょう", "しょうたいじょう", "しょうたいじょ"], a: 1 },
    { q: "cr.q3", o: ["桜", "梅", "菊"], a: 1 }
  ];
  var qi = 0, solved = false, finished = false;
  var box = $("cr-answers"), qtext = $("cr-qtext"), qno = $("cr-qno"), ex = $("cr-explain"), next = $("cr-qnext");
  function renderQ(swap) {
    var Q = QS[qi];
    qtext.textContent = T(Q.q);
    qno.textContent = (qi + 1) + " / " + QS.length;
    box.innerHTML = "";
    box.classList.toggle("long", Q.o.some(function (s) { return s.length > 3; }));
    Q.o.forEach(function (w, i) {
      var b = document.createElement("button");
      b.type = "button"; b.lang = "ja"; b.textContent = w; b.dataset.i = i;
      box.appendChild(b);
    });
    ex.className = "cr-explain"; ex.textContent = T("cr.q.hint");
    next.hidden = true; solved = false; finished = false;
    if (swap && !reduce) { qtext.parentNode.classList.remove("cr-qtext-swap"); void qtext.offsetWidth; qtext.parentNode.classList.add("cr-qtext-swap"); }
  }
  function explain(i) {
    var Q = QS[qi];
    if (i === Q.a) {
      ex.className = "cr-explain hit";
      ex.textContent = T(Q.q + ".h" + i) + (qi === QS.length - 1 ? "　" + T("cr.q.done") : "");
    } else { ex.className = "cr-explain miss"; ex.textContent = T(Q.q + ".h" + i); }
  }
  var lastPick = null;
  if (box) {
    // 題目與提示改由 JS 依語言填入
    qtext.removeAttribute("data-i"); ex.removeAttribute("data-i");
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b || solved) return;
      var i = +b.dataset.i, Q = QS[qi];
      lastPick = i;
      if (i === Q.a) {
        b.classList.add("hit"); solved = true;
        Array.prototype.forEach.call(box.children, function (x) { if (x !== b) x.disabled = true; });
        finished = qi === QS.length - 1;
        next.querySelector("span").textContent = finished ? T("cr.q.again") : T("cr.q.next");
        next.hidden = false;
      } else { b.classList.add("miss"); b.disabled = true; }
      explain(i);
    });
    next.addEventListener("click", function () {
      qi = finished ? 0 : qi + 1; lastPick = null; renderQ(true);
      var first = box.querySelector("button"); if (first) first.focus();
    });
    renderQ(false);
    if (window.KG && KG.onChange) KG.onChange(function () {
      qtext.textContent = T(QS[qi].q);
      if (lastPick === null) ex.textContent = T("cr.q.hint"); else explain(lastPick);
      if (!next.hidden) next.querySelector("span").textContent = finished ? T("cr.q.again") : T("cr.q.next");
    });
  }

  // ---------- 回帖單 → 郵件 ----------
  var form = $("cr-form"), errs = $("cr-errors"), done = $("cr-done");
  var PLAT_EN = { "Facebook 粉專": "Facebook 粉專 (Page)", "Facebook 社團": "Facebook 社團 (Group)", "部落格": "部落格 (Blog)", "其他": "其他 (Other)" };
  var lastMail = "", lastText = "";
  function clean(s, multi) { s = String(s || "").replace(/\r/g, ""); return (multi ? s : s.replace(/\s+/g, " ")).trim(); }
  function normUrl(s) {
    s = clean(s); if (!s) return "";
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(s)) s = "https://" + s.replace(/^\/+/, "");
    try { var u = new URL(s); if (!/^https?:$/.test(u.protocol) || u.hostname.indexOf(".") < 1 || /\s/.test(s)) return ""; return u.href; } catch (e) { return ""; }
  }
  function setBad(el, bad) {
    if (!el) return;
    if (el.tagName === "FIELDSET") el.classList.toggle("bad", bad);
    else el.setAttribute("aria-invalid", bad ? "true" : "false");
  }
  function build(d) {
    var zh = lang().indexOf("zh") === 0;
    var L = zh
      ? { head: "英雄帖報名", name: "稱呼", plat: "平台", url: "網址", aud: "粉絲／成員數", plan: "回帖方式", msg: "想說的話", none: "（未填）", ok: "☑ 同意 Kotoba GO 使用以上資料，只用於評估與聯繫本次合作。", src: "這封信由 Kotoba GO 官網英雄帖頁面產生：https://kotobagotw.github.io/creators.html" }
      : { head: "英雄帖報名 / Creator application", name: "稱呼 / Name", plat: "平台 / Platforms", url: "網址 / URL", aud: "粉絲／成員數 / Audience", plan: "回帖方式 / Collaboration", msg: "想說的話 / Message", none: "-", ok: "☑ 同意 Kotoba GO 使用以上資料，只用於評估與聯繫本次合作。 / I agree that Kotoba GO may use this information only to evaluate and contact me about this collaboration.", src: "Sent from https://kotobagotw.github.io/creators.html (language: " + lang() + ")" };
    var plan = d.plan === "public" ? "公開介紹（貼文、短影音或直播）" : "私下試用報告";
    if (!zh) plan += d.plan === "public" ? " / Public post, short video or livestream" : " / Private trial report";
    var plats = d.plat.map(function (p) { return zh ? p : (PLAT_EN[p] || p); }).join(zh ? "、" : ", ");
    var line = "────────────";
    var body = [
      L.head, line,
      L.name + "：" + d.name,
      L.plat + "：" + plats,
      L.url + "：" + d.url,
      L.aud + "：" + (d.aud || L.none),
      L.plan + "：" + plan,
      L.msg + "：" + (d.msg ? "\n" + d.msg : L.none),
      line, L.ok, "", L.src
    ].join("\n");
    var subject = "英雄帖報名｜" + d.name;
    return { subject: subject, body: body };
  }
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = clean(form.name.value), url = normUrl(form.url.value), aud = clean(form.aud.value), msg = clean(form.msg.value, true).slice(0, 300);
      var plat = Array.prototype.filter.call(form.querySelectorAll('input[name="plat"]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      var planEl = form.querySelector('input[name="plan"]:checked'), plan = planEl ? planEl.value : "";
      var ok = $("cr-ok").checked;
      var problems = [];
      function check(cond, el, key, focusEl) { setBad(el, !cond); if (!cond) problems.push({ el: focusEl || el, key: key }); }
      check(!!name, form.name, "cr.e.name");
      check(plat.length > 0, $("cr-plat"), "cr.e.plat", form.querySelector('input[name="plat"]'));
      check(!!url, form.url, "cr.e.url");
      check(!!plan, $("cr-planset"), "cr.e.plan", form.querySelector('input[name="plan"]'));
      check(ok, $("cr-ok"), "cr.e.ok");
      if (problems.length) {
        errs.innerHTML = "";
        var p = document.createElement("p"); p.style.margin = "0 0 4px"; p.textContent = T("cr.e.title"); errs.appendChild(p);
        var ul = document.createElement("ul");
        problems.forEach(function (pr) { var li = document.createElement("li"); li.textContent = T(pr.key); ul.appendChild(li); });
        errs.appendChild(ul); errs.hidden = false;
        problems[0].el.focus();
        return;
      }
      errs.hidden = true;
      if (form.url.value !== url) form.url.value = url;
      var m = build({ name: name, plat: plat, url: url, aud: aud, plan: plan, msg: msg });
      var crlf = function (s) { return s.replace(/\n/g, "\r\n"); };
      lastMail = "mailto:" + MAIL + "?subject=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(crlf(m.body));
      lastText = "To: " + MAIL + "\n" + (lang().indexOf("zh") === 0 ? "主旨" : "Subject") + ": " + m.subject + "\n\n" + m.body;
      $("cr-mailto").href = lastMail;
      $("cr-preview").value = lastText;
      form.hidden = true; done.hidden = false;
      done.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
      done.focus({ preventScroll: true });
      try { window.location.href = lastMail; } catch (err) {}
    });
    form.addEventListener("input", function (e) {
      var t = e.target; if (t.getAttribute("aria-invalid") === "true") t.setAttribute("aria-invalid", "false");
      var fs = t.closest("fieldset"); if (fs) fs.classList.remove("bad");
    });
    $("cr-copy-all").addEventListener("click", function () { copyText(lastText, $("cr-copy-all")); });
    $("cr-copy-addr").addEventListener("click", function () { copyText(MAIL, $("cr-copy-addr")); });
    $("cr-edit").addEventListener("click", function () { done.hidden = true; form.hidden = false; form.name.focus(); });
  }
})();
