const API_BASE = "https://socialdown.wispbyte.app";

const translations = {
  en: {
    tag:"SOCIAL MEDIA DOWNLOADER",
    heading:"Your content. Ready to save.",
    description:"Download videos and images from supported social media platforms with one simple link.",
    inputLabel:"Paste a media link", paste:"Paste", fetch:"Get media",
    note:"Free, simple, and works on mobile and desktop.",
    readyLabel:"CONTENT FOUND", resultTitle:"Your media is ready",
    resultDescription:"Preview the available content, then choose download.",
    save:"Download media", adLabel:"Advertisement",
    whyEyebrow:"MADE TO BE SIMPLE", featuresTitle:"Why SocialDown?",
    feature1Title:"Quick", feature1Desc:"Get available media links in a few simple steps.",
    feature2Title:"Straightforward", feature2Desc:"No complicated process. Just paste a link.",
    feature3Title:"Everywhere", feature3Desc:"Designed for phones, tablets, and computers.",
    aboutEyebrow:"ABOUT THE PROJECT", aboutTitle:"One place for your media links",
    aboutDesc:"SocialDown is a simple online tool that helps you retrieve downloadable videos and images from supported social media platforms. Use it only for content you own or have permission to save.",
    rights:"All rights reserved.", footerText:"Made to keep things simple.",
    placeholder:"Paste video or image URL...", empty:"Please enter a media URL.",
    loading:"Getting your media ready...", ready:"Media retrieved successfully!",
    failed:"Something went wrong. Please try again.", clipboard:"Link pasted successfully.",
    clipboardError:"Unable to access clipboard. Paste the link manually.",
    invalid:"Please enter a valid HTTP or HTTPS URL."
  },
  ar: {
    tag:"أداة تنزيل من مواقع التواصل",
    heading:"محتواك.. جاهز للحفظ",
    description:"نزّل الفيديوهات والصور من منصات التواصل المدعومة باستخدام رابط واحد.",
    inputLabel:"الصق رابط المحتوى هنا", paste:"لصق", fetch:"جلب المحتوى",
    note:"مجاني وسهل ويعمل على الهاتف والحاسوب.",
    readyLabel:"تم العثور على المحتوى", resultTitle:"المحتوى جاهز للتنزيل",
    resultDescription:"عاين المحتوى المتاح، ثم اختر التنزيل.",
    save:"تنزيل المحتوى", adLabel:"إعلان",
    whyEyebrow:"صُمم ليكون بسيطاً", featuresTitle:"لماذا SocialDown؟",
    feature1Title:"سريع", feature1Desc:"احصل على روابط المحتوى بخطوات بسيطة.",
    feature2Title:"سهل", feature2Desc:"بدون تعقيد، فقط الصق الرابط.",
    feature3Title:"بكل مكان", feature3Desc:"مصمم للهواتف والأجهزة اللوحية والحواسيب.",
    aboutEyebrow:"عن المشروع", aboutTitle:"مكان واحد لروابط محتواك",
    aboutDesc:"SocialDown أداة إلكترونية بسيطة تساعدك على جلب روابط تنزيل الفيديوهات والصور من منصات التواصل المدعومة. استخدمها فقط للمحتوى الذي تملكه أو تملك إذناً بحفظه.",
    rights:"جميع الحقوق محفوظة.", footerText:"صُنع لتبسيط الأمور.",
    placeholder:"الصق رابط الفيديو أو الصورة...", empty:"يرجى إدخال رابط المحتوى.",
    loading:"جارٍ تجهيز المحتوى...", ready:"تم جلب المحتوى بنجاح!",
    failed:"حدث خطأ. حاول مرة أخرى.", clipboard:"تم لصق الرابط بنجاح.",
    clipboardError:"تعذر الوصول إلى الحافظة. الصق الرابط يدوياً.",
    invalid:"يرجى إدخال رابط صحيح يبدأ بـ HTTP أو HTTPS."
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
const videoDescription = $("videoDescription");
const videoPreview = $("videoPreview");
const thumbnailPreview = $("thumbnailPreview");
const saveBtn = $("saveBtn");

let language = localStorage.getItem("sd-language") || "en";
if (!translations[language]) language = "en";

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
  videoPreview.hidden = true;
  thumbnailPreview.removeAttribute("src");
  thumbnailPreview.hidden = true;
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
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) {
      throw new Error();
    }
  } catch {
    showStatus(t.invalid, "error");
    return;
  }

  resetResult();
  downloadBtn.disabled = true;
  showStatus(t.loading);

  try {
    const response = await fetch(`${API_BASE}/api/parse`, {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({url})
    });

    const data = await response.json();
    if (!response.ok || !data.success) {
      throw new Error(data.error || t.failed);
    }

    videoTitle.textContent = data.title || "SocialDown Media";
    videoDescription.textContent = t.resultDescription;

    const firstMedia = Array.isArray(data.media) ? data.media[0] : null;
    const isVideo = firstMedia && firstMedia.type === "video";

    if (isVideo) {
      videoPreview.src = firstMedia.url || data.download_url;
      videoPreview.hidden = false;
    } else if (data.thumbnail) {
      thumbnailPreview.src = data.thumbnail;
      thumbnailPreview.hidden = false;
    } else if (firstMedia && firstMedia.type === "image") {
      thumbnailPreview.src = firstMedia.url;
      thumbnailPreview.hidden = false;
    }

    const selectedUrl = data.download_url || (firstMedia && firstMedia.url);
    if (!selectedUrl) throw new Error(t.failed);

    const filename = data.filename || "SocialDown_Media.mp4";
    saveBtn.href = `${API_BASE}/api/download?url=${encodeURIComponent(selectedUrl)}&filename=${encodeURIComponent(filename)}`;

    resultBox.hidden = false;
    showStatus(t.ready, "success");
    resultBox.scrollIntoView({behavior:"smooth", block:"start"});
  } catch (error) {
    showStatus(error.message || t.failed, "error");
  } finally {
    downloadBtn.disabled = false;
  }
});

translatePage();
