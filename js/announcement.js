// Announcement banner: Telegram bot /announce se set hota hai.
// Login page + dashboard dono par same design me dikhta hai.
(function () {
  var DISMISS_KEY = "bunty_announcement_dismissed";

  function injectStyle() {
    if (document.getElementById("announcement-banner-style")) return;
    var style = document.createElement("style");
    style.id = "announcement-banner-style";
    style.textContent =
      ".announcement-banner{display:flex;order:-1;grid-column:1/-1;gap:12px;align-items:flex-start;" +
      "background:var(--glass,rgba(255,255,255,.06));" +
      "border:1px solid var(--glass-border,rgba(255,255,255,.12));" +
      "border-left:3px solid var(--warning,#f59e0b);" +
      "border-radius:var(--radius-sm,12px);padding:14px 16px;" +
      "margin:0 auto 16px;width:100%;box-sizing:border-box;" +
      "backdrop-filter:blur(14px);color:var(--text,#f5f7ff);" +
      "font-family:inherit;text-align:left;animation:fadeIn .4s ease}" +
      ".announcement-banner .ab-icon{font-size:18px;line-height:1.4}" +
      ".announcement-banner .ab-body{flex:1;min-width:0}" +
      ".announcement-banner .ab-title{font-size:12px;font-weight:700;" +
      "letter-spacing:.08em;text-transform:uppercase;color:var(--warning,#f59e0b);margin-bottom:2px}" +
      ".announcement-banner .ab-text{font-size:14px;line-height:1.55;" +
      "color:var(--text,#f5f7ff);white-space:pre-wrap;word-break:break-word}" +
      ".announcement-banner .ab-close{background:none;border:none;cursor:pointer;" +
      "color:var(--text-dim,#9aa4b2);font-size:16px;line-height:1;padding:2px}" +
      ".announcement-banner .ab-close:hover{color:var(--text,#f5f7ff)}";
    document.head.appendChild(style);
  }

  function buildBanner(announcement) {
    var banner = document.createElement("div");
    banner.className = "announcement-banner";
    banner.setAttribute("role", "status");
    var icon = document.createElement("div");
    icon.className = "ab-icon";
    icon.textContent = "📢";
    var body = document.createElement("div");
    body.className = "ab-body";
    var title = document.createElement("div");
    title.className = "ab-title";
    title.textContent = "Announcement";
    var text = document.createElement("div");
    text.className = "ab-text";
    text.textContent = announcement.message;
    body.appendChild(title);
    body.appendChild(text);
    var close = document.createElement("button");
    close.className = "ab-close";
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss announcement");
    close.textContent = "✕";
    close.addEventListener("click", function () {
      try { localStorage.setItem(DISMISS_KEY, announcement.updatedAt || announcement.message); } catch (e) {}
      banner.remove();
    });
    banner.appendChild(icon);
    banner.appendChild(body);
    banner.appendChild(close);
    return banner;
  }

  function place(banner) {
    var authCard = document.querySelector(".auth-card");
    if (authCard && authCard.parentNode) {
      banner.style.maxWidth = "420px";
      authCard.parentNode.insertBefore(banner, authCard);
      return true;
    }
    var host = document.querySelector("main, .main-content, #app");
    if (host) {
      host.insertBefore(banner, host.firstChild);
      return true;
    }
    if (document.body) {
      document.body.insertBefore(banner, document.body.firstChild);
      return true;
    }
    return false;
  }

  function show(announcement) {
    if (!announcement || !announcement.message) return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === (announcement.updatedAt || announcement.message)) return;
    } catch (e) {}
    injectStyle();
    var banner = buildBanner(announcement);
    if (!place(banner)) return;
    var tries = 0;
    var observer = new MutationObserver(function () {
      var mainEl = document.querySelector("main"); if ((!document.contains(banner) || (mainEl && banner.parentNode !== mainEl)) && tries < 50) {
        tries++;
        place(banner);
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(function () { observer.disconnect(); }, 10000);
  }

  function load() {
    fetch("/api/announcement", { cache: "no-store" })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) { if (data) show(data.announcement); })
      .catch(function () {});
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", load);
  } else {
    load();
  }
})();

// Dashboard render ke baad banner ko main ke top par rakho.
(function () {
  var n = 0;
  var timer = setInterval(function () {
    n++;
    var b = document.querySelector(".announcement-banner");
    var m = document.querySelector("main");
    if (b && m && b.parentNode !== m) m.insertBefore(b, m.firstChild);
    if (n > 20) clearInterval(timer);
  }, 500);
})();
