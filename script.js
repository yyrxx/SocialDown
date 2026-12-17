
const API_BASE = "https://socialdown.wispbyte.app";

const translations = {
  en: {
    tag:"FREE SOCIAL MEDIA DOWNLOADER", heading:"Download Videos From Social Media",
    description:"Your free and easy way to download videos from supported social media platforms.",
    inputLabel:"Paste your video link here", paste:"Paste", download:"Download Video",
    note:"Fast, free and easy to use.", resultTitle:"Your video is ready!", save:"Download MP4",
    featuresTitle:"Why SocialDown?", feature1Title:"Fast",
    feature1Desc:"Get your video download link quickly.", feature2Title:"Free",
    feature2Desc:"Use our downloader without a subscription.", feature3Title:"Easy",
    feature3Desc:"Works on mobile and desktop devices.", aboutTitle:"About SocialDown",
    aboutDesc:"SocialDown helps you download videos from supported social media platforms. Only download content you own or have permission to save.",
    rights:"All rights reserved.", footerText:"Made for everyone.",
    placeholder:"Paste video URL here...", empty:"Please enter a video URL.",
    loading:"Processing your video...", ready:"Video extracted successfully!",
    failed:"Something went wrong. Please try again.", clipboard:"Link pasted successfully.",
    clipboardError:"Unable to access clipboard. Paste the link manually."
  },
  ar: {
    tag:"أداة مجانية لتنزيل فيديوهات التواصل", heading:"حمّل فيديوهاتك من مواقع التواصل",
    description:"طريقتك المجانية والسهلة لتنزيل الفيديوهات من منصات التواصل الاجتماعي المدعومة.",
    inputLabel:"الصق رابط الفيديو هنا", paste:"لصق", download:"تنزيل الفيديو",
    note:"سريع، مجاني وسهل الاستخدام.", resultTitle:"الفيديو جاهز!", save:"تنزيل MP4",
    featuresTitle:"لماذا SocialDown؟", feature1Title:"سريع",
    feature1Desc:"احصل على رابط الفيديو بسرعة.", feature2Title:"مجاني",
    feature2Desc:"استخدم أداة التنزيل بدون اشتراك.", feature3Title:"سهل",
    feature3Desc:"يعمل على الهاتف والحاسوب.", aboutTitle:"حول SocialDown",
    aboutDesc:"يساعدك SocialDown على تنزيل الفيديوهات من منصات التواصل المدعومة. نزّل فقط المحتوى الذي تملكه أو تملك إذناً بحفظه.",
    rights:"جميع الحقوق محفوظة.", footerText:"صُنع للجميع.",
    placeholder:"الصق رابط الفيديو هنا...", empty:"يرجى إدخال رابط الفيديو.",
    loading:"جاري معالجة الفيديو...", ready:"تم استخراج الفيديو بنجاح!",
    failed:"حدث خطأ، حاول مرة أخرى.", clipboard:"تم لصق الرابط بنجاح.",
    clipboardError:"تعذر الوصول للحافظة. الصق الرابط يدوياً."
  }
};

const $ = id => document.getElementById(id);
const languageBtn = $("languageBtn");
const themeBtn = $("themeBtn");
const downloadBtn = $("downloadBtn");
const pasteBtn = $("pasteBtn");
const videoInput = $("videoUrl");
const statusBox = $("status");
const resultBox = $("result");
const videoTitle = $("videoTitle");
const videoPreview = $("videoPreview");
const saveBtn = $("saveBtn");

let language = localStorage.getItem("sd-language") || "en";

function translatePage() {
  const t = translations[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
  document.body.dir = language === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach(el => {
    const value = t[el.dataset.i18n];
    if (value) el.textContent = value;
  });

  videoInput.placeholder = t.placeholder;
  languageBtn.textContent = language === "en" ? "العربية" : "English";
}

function showStatus(message, type = "") {
  statusBox.textContent = message;
  statusBox.className = "status " + type;
}

function resetResult() {
  resultBox.hidden = true;
  videoPreview.pause();
  videoPreview.removeAttribute("src");
  videoPreview.load();
  saveBtn.removeAttribute("href");
}

languageBtn.addEventListener("click", () => {
  language = language === "en" ? "ar" : "en";
  localStorage.setItem("sd-language", language);
  translatePage();
});

themeBtn.addEventListener("click", () => {
  const isLight = document.body.classList.toggle("light");
  localStorage.setItem("sd-theme", isLight ? "light" : "dark");
  themeBtn.textContent = isLight ? "🌙" : "☀️";
});

if (localStorage.getItem("sd-theme") === "light") {
  document.body.classList.add("light");
  themeBtn.textContent = "🌙";
}

pasteBtn.addEventListener("click", async () => {
  try {
    const value = await navigator.clipboard.readText();

    if (value) {
      videoInput.value = value;
      showStatus(translations[language].clipboard, "success");
    }
  } catch {
    showStatus(translations[language].clipboardError, "error");
    videoInput.focus();
  }
});

downloadBtn.addEventListener("click", async () => {
  const url = videoInput.value.trim();
  const t = translations[language];

  if (!url) {
    showStatus(t.empty, "error");
    videoInput.focus();
    return;
  }

  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol)) {
      throw new Error();
    }
  } catch {
    showStatus("Invalid URL.", "error");
    return;
  }

  resetResult();
  downloadBtn.disabled = true;
  showStatus(t.loading);

  try {
    const response = await fetch(`${API_BASE}/api/parse`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ url })
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || t.failed);
    }

    videoTitle.textContent = data.title;
    videoPreview.src = data.download_url;
    saveBtn.href = `${API_BASE}/api/download?url=${encodeURIComponent(data.download_url)}&filename=${encodeURIComponent(data.filename || "SocialDown_Video.mp4")}`;
saveBtn.removeAttribute("target");
saveBtn.removeAttribute("download");

    resultBox.hidden = false;
    showStatus(t.ready, "success");
    resultBox.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  } catch (error) {
    showStatus(error.message || t.failed, "error");
  } finally {
    downloadBtn.disabled = false;
  }
});

translatePage();
