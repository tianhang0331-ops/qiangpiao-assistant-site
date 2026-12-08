/*
 * 抢票助手 · 官网交互脚本
 * 负责：导航滚动、区块动效、实时时钟与 HTTP 对时、开抢倒计时、
 *      config.json 在线生成（校验 / 高亮 / 复制 / 下载）、下载链接注入。
 * 作者：tianhang0331-ops
 * 许可：MIT License
 */

(function(){
  "use strict";

  var $ = function(id){ return document.getElementById(id); };
  var pad = function(n, len){ n = String(n); while(n.length < (len || 2)) n = "0" + n; return n; };
  var toastTimer = null;
  function toast(msg){
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ el.classList.remove("show"); }, 1800);
  }
  function copyText(text, okMsg){
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy"); toast(okMsg); }
      catch(e){ toast("复制失败，请手动选择"); }
      document.body.removeChild(ta);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function(){ toast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- navigator ---------- */
  var nav = $("nav");
  function onScroll(){ nav.classList.toggle("scrolled", window.scrollY > 18); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(en){
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function(el){ io.observe(el); });
  } else {
    reveals.forEach(function(el){ el.classList.add("in"); });
  }

  /* ---------- clock & server offset ---------- */
  var serverOffset = 0;
  var synced = false;
  function syncClock(){
    var t0 = performance.now();
    fetch(location.href, { method: "HEAD", cache: "no-store" })
      .then(function(res){
        var t1 = performance.now();
        var date = res.headers.get("date");
        if (!date) throw new Error("no date header");
        var serverNow = new Date(date).getTime() + (t1 - t0) / 2;
        serverOffset = serverNow - Date.now();
        synced = true;
        var line = $("syncLine");
        line.classList.add("ok");
        $("syncText").textContent = "HTTP 对时 · 站点服务器偏差 " + (serverOffset >= 0 ? "+" : "") + Math.round(serverOffset) + " ms";
      })
      .catch(function(){
        synced = false;
        $("syncText").textContent = "本机时钟 · 无法读取站点服务器时间";
      });
  }
  syncClock();
  setInterval(syncClock, 60000);

  var weekdays = ["周日","周一","周二","周三","周四","周五","周六"];
  function renderClock(now){
    var d = new Date(now);
    $("liveClock").textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()) + ":" + pad(d.getSeconds());
    $("liveMs").textContent = "." + pad(d.getMilliseconds(), 3);
    $("liveDate").textContent = d.getFullYear() + " 年 " + (d.getMonth() + 1) + " 月 " + d.getDate() + " 日 · " + weekdays[d.getDay()];
  }

  /* ---------- countdown ---------- */
  var targetTs = null;
  var targetLabel = "";
  var lastText = "";
  function parseTarget(str){
    str = (str || "").trim();
    var m = str.match(/^(\d{1,2}):(\d{2}):(\d{2})$/);
    if (m) {
      var h = +m[1], mi = +m[2], s = +m[3];
      if (h > 23 || mi > 59 || s > 59) return null;
      var now = new Date();
      var t = new Date(now.getFullYear(), now.getMonth(), now.getDate(), h, mi, s, 0).getTime();
      if (t <= Date.now() + serverOffset) t += 86400000;
      return t;
    }
    m = str.match(/^(\d{1,2})-(\d{1,2})\s+(\d{1,2}):(\d{2}):(\d{2})$/);
    if (m) {
      var mo = +m[1], day = +m[2], hh = +m[3], mm = +m[4], ss = +m[5];
      if (mo < 1 || mo > 12 || day < 1 || day > 31 || hh > 23 || mm > 59 || ss > 59) return null;
      var y = new Date().getFullYear();
      return new Date(y, mo - 1, day, hh, mm, ss, 0).getTime();
    }
    return null;
  }
  function setTarget(){
    var input = $("targetInput");
    var raw = input.value.trim();
    if (!raw) { toast("请先填写开抢时间"); input.focus(); return; }
    var ts = parseTarget(raw);
    if (ts === null) { toast("时间格式不对，例如 19:59:58 或 12-20 19:59:58"); input.focus(); return; }
    targetTs = ts;
    targetLabel = raw;
    try { localStorage.setItem("qp_target", raw); } catch(e) {}
    $("countWrap").classList.remove("hot");
    toast("已锁定目标时间 " + raw);
  }
  $("lockBtn").addEventListener("click", setTarget);
  $("targetInput").addEventListener("keydown", function(e){ if (e.key === "Enter") setTarget(); });
  try {
    var savedTarget = localStorage.getItem("qp_target");
    if (savedTarget) { $("targetInput").value = savedTarget; }
  } catch(e) {}

  function renderCountdown(now){
    if (!targetTs) return;
    var remain = targetTs - now;
    if (remain < 0) remain = 0;
    var total = Math.floor(remain);
    var h = Math.floor(total / 3600000);
    var m = Math.floor(total % 3600000 / 60000);
    var s = Math.floor(total % 60000 / 1000);
    var ms = total % 1000;
    var text = pad(h) + ":" + pad(m) + ":" + pad(s) + "." + pad(ms, 3);
    if (text !== lastText) {
      $("cdH").textContent = pad(h);
      $("cdM").textContent = pad(m);
      $("cdS").textContent = pad(s);
      $("cdMs").textContent = pad(ms, 3);
      lastText = text;
    }
    var cap = $("countCaption");
    if (remain <= 0) {
      cap.innerHTML = "<b>时间到，开抢！</b> 请关注浏览器中的订单状态";
      $("countWrap").classList.add("hot");
    } else {
      var dayPart = "";
      if (h >= 24) dayPart = Math.floor(h / 24) + " 天 ";
      cap.innerHTML = "距 <b>" + targetLabel + "</b> 还有 " + dayPart + (h % 24) + " 小时 " + m + " 分";
    }
  }

  function tick(){
    var now = Date.now() + serverOffset;
    renderClock(now);
    renderCountdown(now);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  /* ---------- config ---------- */
  var UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
  var BUY_SELECTORS = ["text=立即购买", "text=立即预订", "text=立即抢购", "text=特惠购票"];
  var SUBMIT_SELECTORS = ["text=提交订单", "text=立即提交", "text=确认订单"];
  var lastJson = "";

  function buildConfig(){
    var url = $("cfgUrl").value.trim();
    var time = $("cfgTime").value.trim();
    var tier = $("cfgTier").value.trim();
    var leadRaw = $("cfgLead").value.trim();
    var key = $("cfgKey").value.trim();
    var lead = leadRaw === "" ? 300 : parseInt(leadRaw, 10);

    var steps = [
      { action: "goto", url: url },
      { action: "wait_any", selectors: BUY_SELECTORS.slice(), timeout: 40000 },
      { action: "click_any", selectors: BUY_SELECTORS.slice(), timeout: 8000 }
    ];
    if (tier) {
      steps.push({ action: "click_any", selectors: ["text=" + tier], timeout: 6000 });
    }
    steps.push({ action: "wait_any", selectors: SUBMIT_SELECTORS.slice(), timeout: 25000 });
    steps.push({ action: "click_any", selectors: SUBMIT_SELECTORS.slice(), timeout: 8000 });

    return {
      cdp: "http://127.0.0.1:9222",
      user: {
        event_url: url,
        fire_at: time,
        tier: tier,
        lead_ms: isNaN(lead) ? 300 : lead,
        serverchan: key
      },
      watch: {
        url: "",
        headers: {
          "User-Agent": UA,
          "Accept": "application/json, text/plain, */*",
          "Referer": ""
        },
        interval_ms: [800, 1600],
        hit_keywords: ["有票", "剩余", "立即购买", "立即预订"],
        miss_keywords: ["缺货", "无票", "售罄", "已结束"],
        notify: { serverchan_key: key, beep: true }
      },
      fire: {
        steps: steps,
        deadline_sec: 300,
        max_retry: 30,
        retry_backoff_ms: [200, 400, 800, 1500],
        stop_on_text: "支付"
      }
    };
  }

  function escapeHtml(str){
    return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function highlight(json){
    return escapeHtml(json).replace(
      /("(\\u[a-fA-F0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
      function(match){
        var cls = "tok-num";
        if (/^"/.test(match)) {
          cls = /:$/.test(match) ? "tok-key" : "tok-str";
        } else if (/true|false|null/.test(match)) {
          cls = "tok-bool";
        }
        return '<span class="' + cls + '">' + match + "</span>";
      }
    );
  }

  function renderPreview(){
    lastJson = JSON.stringify(buildConfig(), null, 2);
    $("jsonPreview").innerHTML = highlight(lastJson);
  }

  function validate(){
    var ok = true;
    var url = $("cfgUrl").value.trim();
    var time = $("cfgTime").value.trim();
    var leadRaw = $("cfgLead").value.trim();
    var lead = leadRaw === "" ? 300 : parseInt(leadRaw, 10);

    if (!/^https?:\/\/.+/i.test(url)) { $("fUrl").classList.add("error"); ok = false; }
    else { $("fUrl").classList.remove("error"); }

    if (!/^(\d{1,2}:\d{2}:\d{2}|\d{1,2}-\d{1,2}\s+\d{1,2}:\d{2}:\d{2})$/.test(time)) {
      $("fTime").classList.add("error"); ok = false;
    } else { $("fTime").classList.remove("error"); }

    if (isNaN(lead) || lead < 0 || lead > 5000) { $("cfgLead").parentNode.classList.add("error"); ok = false; }
    else { $("cfgLead").parentNode.classList.remove("error"); }

    return ok;
  }

  ["cfgUrl","cfgTime","cfgTier","cfgLead","cfgKey"].forEach(function(id){
    $(id).addEventListener("input", function(){
      var field = $(id).closest(".field");
      if (field) field.classList.remove("error");
      renderPreview();
    });
  });

  $("genBtn").addEventListener("click", function(){
    if (validate()) { renderPreview(); toast("配置已生成，可复制或下载"); }
    else { toast("请先修正标红的字段"); }
  });
  $("copyBtn").addEventListener("click", function(){
    if (!validate()) { toast("请先修正标红的字段"); return; }
    renderPreview();
    copyText(lastJson, "config.json 内容已复制");
  });
  $("dlBtn").addEventListener("click", function(){
    if (!validate()) { toast("请先修正标红的字段"); return; }
    renderPreview();
    var blob = new Blob([lastJson], { type: "application/json;charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "config.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1200);
    toast("已下载 config.json");
  });
  $("copyPath").addEventListener("click", function(){
    copyText("%LOCALAPPDATA%\\抢票助手\\config.json", "路径已复制，粘贴到资源管理器地址栏即可");
  });

  var HASH = "36575ffe0f54c0a79bad2467230c952ec4ffeca32c1ad2d44220c14455ec8bb5";
  $("shaBtn").addEventListener("click", function(){ copyText(HASH, "SHA-256 已复制"); });
  $("shaBtn2").addEventListener("click", function(){ copyText(HASH, "SHA-256 已复制"); });

  renderPreview();
})();

/* ---------- 下载地址 ----------
 * 程序二进制不在本仓库中，默认指向官方站点。
 * 如需自托管：把 qiangpiao-assistant.exe 上传到 GitHub Releases，
 * 再把下面的地址改为：
 * https://github.com/tianhang0331-ops/qiangpiao-assistant-site/releases/latest/download/qiangpiao-assistant.exe
 */
var DOWNLOAD_URL = "https://37o9s6bqkn7f136nxcl.traesite.cn/qiangpiao-assistant.exe";
document.querySelectorAll("[data-download]").forEach(function (a) {
  a.setAttribute("href", DOWNLOAD_URL);
});
