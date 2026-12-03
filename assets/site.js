(function () {
  var SUPPORTED = ["zh", "en", "ja"];
  var SUPPORT_EMAIL = "aomeios@yahoo.com.tw";

  function detectInitialLang() {
    try {
      var params = new URLSearchParams(window.location.search);
      var q = (params.get("lang") || "").toLowerCase();
      if (q.indexOf("zh") === 0) return "zh";
      if (q.indexOf("ja") === 0) return "ja";
      if (q.indexOf("en") === 0) return "en";
      var saved = localStorage.getItem("maxpace_site_lang");
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (_) {}
    var nav = (navigator.language || "en").toLowerCase();
    if (nav.indexOf("zh") === 0) return "zh";
    if (nav.indexOf("ja") === 0) return "ja";
    return "en";
  }

  function buildMailtoHref(lang) {
    var subject, body;
    if (lang === "zh") {
      subject = "[MaxPace 支援回報] 問題或建議摘要";
      body = [
        "您好，我需要協助排查以下問題：",
        "",
        "• 平台與系統版本（如 iOS 18.7 / Android 15）：",
        "• 裝置型號（如 iPhone 16 Pro / Pixel 9）：",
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
        "• OS とバージョン（例：iOS 18.7 / Android 15）：",
        "• 端末モデル（例：iPhone 16 Pro / Pixel 9）：",
        "• MaxPace バージョン（例：1.0）：",
        "• 発生手順と表示メッセージ：",
        "",
        "---",
        "[プライバシー確認] 個人情報を含む未マスク画像等は添付していません。"
      ].join("\n");
    } else {
      subject = "[MaxPace Support] Issue or Feedback Summary";
      body = [
        "Hello MaxPace Support,",
        "",
        "• OS & Version (e.g., iOS 18.7 / Android 15):",
        "• Device Model (e.g., iPhone 16 Pro / Pixel 9):",
        "• MaxPace App Version (e.g., 1.0):",
        "• Steps to Reproduce & Displayed Message:",
        "",
        "---",
        "[Privacy Check] No personal photos or unmasked private info attached."
      ].join("\n");
    }
    return "mailto:" + SUPPORT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function applyLang(lang) {
    if (SUPPORTED.indexOf(lang) === -1) lang = "en";
    document.documentElement.setAttribute("data-active-lang", lang);
    document.documentElement.setAttribute("lang", lang === "zh" ? "zh-Hant" : lang);
    try {
      localStorage.setItem("maxpace_site_lang", lang);
    } catch (_) {}

    var titleAttr = document.body.getAttribute("data-title-" + lang);
    if (titleAttr) {
      document.title = titleAttr;
    }

    var btns = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("active", btns[i].getAttribute("data-set-lang") === lang);
    }

    var mailBtns = document.querySelectorAll("[data-mailto-template]");
    var href = buildMailtoHref(lang);
    for (var j = 0; j < mailBtns.length; j++) {
      mailBtns[j].setAttribute("href", href);
    }

    var searchInput = document.getElementById("faq-search");
    if (searchInput) {
      var ph = {
        zh: "搜尋常見問題（例如：順延、OCR 目錄、恢復購買、備份、重置、區網同步）...",
        en: "Search FAQs (e.g., Rollover, OCR, Restore Purchases, Backup, Reset, LAN Sync)...",
        ja: "よくある質問を検索（例：繰り越し、OCR 目次、購入の復元、バックアップ、リセット、LAN同期）..."
      };
      searchInput.setAttribute("placeholder", ph[lang] || ph.en);
    }
  }

  var initialLang = detectInitialLang();
  document.documentElement.setAttribute("data-active-lang", initialLang);
  document.documentElement.setAttribute("lang", initialLang === "zh" ? "zh-Hant" : initialLang);

  document.addEventListener("DOMContentLoaded", function () {
    applyLang(detectInitialLang());

    var btns = document.querySelectorAll(".lang-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        applyLang(this.getAttribute("data-set-lang"));
      });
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

    var androidModal = document.getElementById("android-modal");
    var lastModalTrigger = null;

    function openAndroidModal(trigger) {
      if (!androidModal) return;
      lastModalTrigger = trigger || document.activeElement;
      androidModal.classList.add("open");
      androidModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("modal-open");
      var closeBtn = androidModal.querySelector("[data-close-android-modal]");
      if (closeBtn) closeBtn.focus();
    }

    function closeAndroidModal() {
      if (!androidModal || !androidModal.classList.contains("open")) return;
      androidModal.classList.remove("open");
      androidModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      if (lastModalTrigger && typeof lastModalTrigger.focus === "function") {
        lastModalTrigger.focus();
      }
    }

    if (androidModal) {
      var openBtns = document.querySelectorAll("[data-open-android-modal]");
      for (var m = 0; m < openBtns.length; m++) {
        openBtns[m].addEventListener("click", function (e) {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
          e.preventDefault();
          openAndroidModal(this);
        });
      }
      var closeBtns = androidModal.querySelectorAll("[data-close-android-modal]");
      for (var x = 0; x < closeBtns.length; x++) {
        closeBtns[x].addEventListener("click", closeAndroidModal);
      }
      androidModal.addEventListener("click", function (e) {
        if (e.target === androidModal) closeAndroidModal();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && androidModal.classList.contains("open")) {
          closeAndroidModal();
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
