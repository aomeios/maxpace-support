(function () {
  var SUPPORTED = ["zh", "en", "ja", "ko"];
  var SUPPORT_EMAIL = "aomeios.support@gmail.com";

  function parseQueryLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get("lang") || "").toLowerCase();
      if (q.indexOf("zh") === 0) return "zh";
      if (q.indexOf("ja") === 0) return "ja";
      if (q.indexOf("ko") === 0) return "ko";
      if (q.indexOf("en") === 0) return "en";
    } catch (_) {}
    return null;
  }

  function detectPreferredLang() {
    var q = parseQueryLang();
    if (q) return q;
    try {
      var saved = localStorage.getItem("maxpace_site_lang");
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh";
    if (nav.indexOf("ja") === 0) return "ja";
    if (nav.indexOf("ko") === 0) return "ko";
    return "en";
  }

  var htmlEl = document.documentElement;
  var pageName = htmlEl.getAttribute("data-page") || "index";
  var pageLang = htmlEl.getAttribute("data-page-lang") || "en";
  var isRootGateway = htmlEl.getAttribute("data-root-gateway") === "true";

  // Route root gateway or explicit ?lang= override to dedicated single-language page
  var explicitLang = parseQueryLang();
  if (isRootGateway) {
    var target = detectPreferredLang();
    if (explicitLang) {
      try { localStorage.setItem("maxpace_site_lang", explicitLang); } catch (_) {}
    }
    if (target === "zh" || target === "ja" || target === "ko" || explicitLang === "en") {
      window.location.replace("./" + target + "/" + pageName + ".html" + (window.location.hash || ""));
      return;
    }
  } else if (explicitLang && explicitLang !== pageLang) {
    try { localStorage.setItem("maxpace_site_lang", explicitLang); } catch (_) {}
    window.location.replace("../" + explicitLang + "/" + pageName + ".html" + (window.location.hash || ""));
    return;
  }

  function buildMailtoHref(lang) {
    var subject, body;
    if (lang === "zh") {
      subject = "[MaxPace 支援回報] 問題或建議摘要";
      body = [
        "您好，我需要協助排查以下問題：",
        "",
        "• 平台與系統版本（如 iOS 18.7 / Android 15）：",
        "• 裝置型號（如 iPhone 16 / Android 手機）：",
        "• MaxPace 版本號（如 1.0）：",
        "• 問題發生步驟與畫面提示訊息：",
        "",
        "---",
        "[隱私確認] 信中未夾帶個人敏感照片或未遮罩個資截圖。"
      ].join("\n");
    } else if (lang === "ja") {
      subject = "[MaxPace サポート] お問い合わせ件名";
      body = [
        "以下の内容についてサポートをお願いします：",
        "",
        "・OS とバージョン（例：iOS 18.7 / Android 15）：",
        "・端末モデル（例：iPhone 16 / Android 端末）：",
        "・MaxPace バージョン（例：1.0）：",
        "・発生手順と表示メッセージ：",
        "",
        "---",
        "[プライバシー確認] 個人情報を含む未マスク画像等は添付していません。"
      ].join("\n");
    } else if (lang === "ko") {
      subject = "[MaxPace 고객 지원] 문의 및 제안 요약";
      body = [
        "안녕하세요, 아래 내용에 대해 도움이 필요합니다:",
        "",
        "- 기기 OS 및 버전 (예: iOS 18.7 / Android 15):",
        "- 기기 모델명 (예: iPhone 16 / Galaxy S24):",
        "- MaxPace 앱 버전 (예: 1.0):",
        "- 발생 과정 및 화면에 표시된 메시지:",
        "",
        "---",
        "[개인정보 확인] 민감한 개인정보가 포함된 사진이나 스크린샷은 첨부하지 않았습니다."
      ].join("\n");
    } else {
      subject = "[MaxPace Support] Issue or Feedback Summary";
      body = [
        "Hello MaxPace Support,",
        "",
        "- OS & Version (e.g., iOS 18.7 / Android 15):",
        "- Device Model (e.g., iPhone 16 Pro / Pixel 9):",
        "- MaxPace App Version (e.g., 1.0):",
        "- Steps to Reproduce & Displayed Message:",
        "",
        "---",
        "[Privacy Check] No personal photos or unmasked private info attached."
      ].join("\n");
    }
    return "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var langLinks = document.querySelectorAll("[data-set-lang]");
    for (var i = 0; i < langLinks.length; i++) {
      langLinks[i].addEventListener("click", function () {
        var chosen = this.getAttribute("data-set-lang");
        if (SUPPORTED.indexOf(chosen) !== -1) {
          try { localStorage.setItem("maxpace_site_lang", chosen); } catch (_) {}
        }
      });
    }

    var mailBtns = document.querySelectorAll("[data-mailto-template]");
    var href = buildMailtoHref(pageLang);
    for (var j = 0; j < mailBtns.length; j++) {
      mailBtns[j].setAttribute("href", href);
    }

    var copyBtns = document.querySelectorAll("[data-copy-email]");
    var toast = document.getElementById("copy-toast");
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(SUPPORT_EMAIL);
        }
        if (toast) {
          toast.classList.add("show");
          setTimeout(function () {
            toast.classList.remove("show");
          }, 2200);
        }
      });
    }

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      searchInput.addEventListener("input", function () {
        var q = this.value.trim().toLowerCase();
        var items = document.querySelectorAll("details.faq-item");
        for (var k = 0; k < items.length; k++) {
          var text = items[k].textContent.toLowerCase();
          items[k].style.display = (!q || text.indexOf(q) !== -1) ? "" : "none";
        }
      });
    }

    if (window.location.hash) {
      var targetFaq = document.querySelector(window.location.hash);
      if (targetFaq && targetFaq.tagName && targetFaq.tagName.toLowerCase() === "details") {
        targetFaq.setAttribute("open", "open");
      }
    }
  });
})();
