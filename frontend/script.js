// Same-origin by default (the backend serves this page).
// If you host the frontend somewhere else (GitHub Pages, Netlify...),
// set window.SOCIALDOWN_API_BASE before this file loads, e.g.
//   <script>window.SOCIALDOWN_API_BASE = "https://your-backend.example.com";</script>
const API_BASE = (typeof window !== "undefined" && window.SOCIALDOWN_API_BASE) || "";

const translations = {
  en: {
    tag:"FREE SOCIAL MEDIA DOWNLOADER",
    heading:"Download videos & photos from social media",
    description:"Your simple place to get videos and photos from supported platforms. Paste a link, preview the content, and save it.",
    inputLabel:"Paste a video or photo link", paste:"Paste", getContent:"Get content",
    note:"Fast, simple, and free to use.", resultEyebrow:"CONTENT PREVIEW",
    resultTitle:"Your content is ready",
    contentDescription:"Preview your content, then choose an available download option.",
    platformEyebrow:"ONE PLACE, MANY PLATFORMS", platformTitle:"Platforms we support",
    platformNote:"Availability depends on the platform and the source link.",
    featuresEyebrow:"MADE TO BE SIMPLE", featuresTitle:"Why SocialDown?",
    feature1Title:"Quick", feature1Desc:"Get available content links in a few simple steps.",
    feature2Title:"Easy to use", feature2Desc:"Just paste a link and view the available options.",
    feature3Title:"Phone friendly", feature3Desc:"A responsive experience on phones, tablets, and computers.",
    aboutEyebrow:"ABOUT THE PROJECT", aboutTitle:"Everything you need in one place",
    aboutDesc:"SocialDown is a simple online tool that helps you access downloadable videos and photos from supported social media platforms. Paste a public link, preview the available content, and choose an option. Only save content you own or have permission to download.",
    rights:"All rights reserved.", footerText:"Download · Save · Share",
    placeholder:"Paste a social media link here...", empty:"Please enter a valid video or photo URL.",
    loading:"Fetching your content...", ready:"Content retrieved successfully!",
    failed:"Something went wrong. Please try again.",
    clipboard:"Link pasted successfully.", clipboardError:"Unable to access clipboard. Paste the link manually.",
    invalid:"Please enter a valid HTTP or HTTPS URL.",
    download:"Download", video:"Video", image:"Image", audio:"Audio",
    option:"Download option", noOptions:"No downloadable options were returned."
  },
  ar: {
    tag:"أداة مجانية لتنزيل محتوى التواصل",
    heading:"حمّل الفيديوهات والصور من مواقع التواصل",
    description:"مكانك السهل للحصول على الفيديوهات والصور من المنصات المدعومة. الصق الرابط، عاين المحتوى، ثم نزّله.",
    inputLabel:"الصق رابط الفيديو أو الصورة", paste:"لصق", getContent:"جلب المحتوى",
    note:"سريع وبسيط ومجاني للاستخدام.", resultEyebrow:"معاينة المحتوى",
    resultTitle:"المحتوى جاهز",
    contentDescription:"عاين المحتوى، ثم اختر أحد خيارات التنزيل المتاحة.",
    platformEyebrow:"منصة واحدة، منصات متعددة", platformTitle:"المنصات المدعومة",
    platformNote:"توفر التنزيل يعتمد على المنصة والرابط المُرسل.",
    featuresEyebrow:"صُمم ليكون بسيطاً", featuresTitle:"لماذا SocialDown؟",
    feature1Title:"سريع", feature1Desc:"احصل على روابط المحتوى المتاحة بخطوات بسيطة.",
    feature2Title:"سهل الاستخدام", feature2Desc:"الصق الرابط فقط وشاهد خيارات التنزيل المتاحة.",
    feature3Title:"مناسب للهاتف", feature3Desc:"تصميم متجاوب للهاتف والتابلت والحاسوب.",
    aboutEyebrow:"عن المشروع", aboutTitle:"كل ما تحتاجه في مكان واحد",
    aboutDesc:"SocialDown أداة إلكترونية بسيطة تساعدك على الوصول إلى الفيديوهات والصور القابلة للتنزيل من منصات التواصل المدعومة. الصق رابطاً عاماً، عاين المحتوى المتاح، واختر طريقة التنزيل. احفظ فقط المحتوى الذي تملكه أو لديك إذن بتنزيله.",
    rights:"جميع الحقوق محفوظة.", footerText:"حمّل · احفظ · شارك",
    placeholder:"الصق رابطاً من مواقع التواصل هنا...", empty:"يرجى إدخال رابط فيديو أو صورة صحيح.",
    loading:"جاري جلب المحتوى...", ready:"تم جلب المحتوى بنجاح!",
    failed:"حدث خطأ، حاول مرة أخرى.",
    clipboard:"تم لصق الرابط بنجاح.", clipboardError:"تعذر الوصول إلى الحافظة. الصق الرابط يدوياً.",
    invalid:"أدخل رابطاً صحيحاً يبدأ بـ HTTP أو HTTPS.",
    download:"تنزيل", video:"فيديو", image:"صورة", audio:"صوت",
    option:"خيار التنزيل", noOptions:"لم يتم العثور على خيارات تنزيل."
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
const thumbnailPreview = $("thumbnailPreview");
const mediaOptions = $("mediaOptions");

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
  videoTitle.textContent = "";
  mediaOptions.replaceChildren();
}

function makeDownloadUrl(mediaUrl, filename) {
  return `${API_BASE}/api/download?url=${encodeURIComponent(mediaUrl)}&filename=${encodeURIComponent(filename || "SocialDown_Media")}`;
}

function renderMediaOptions(items) {
  const t = translations[language];
  mediaOptions.replaceChildren();

  if (!Array.isArray(items) || items.length === 0) {
    const empty = document.createElement("p");
    empty.className = "content-description";
    empty.textContent = t.noOptions;
    mediaOptions.appendChild(empty);
    return;
  }

  items.forEach((item, index) => {
    if (!item || typeof item.url !== "string") return;

    const type = String(item.type || "media").toLowerCase();
    const typeLabel = t[type] || type;
    const quality = item.quality || item.extension || typeLabel;
    const filename = item.filename || `SocialDown_${type}_${index + 1}`;
    const link = document.createElement("a");
    link.className = "media-download";
    link.href = makeDownloadUrl(item.url, filename);
    link.setAttribute("download", filename);
    link.rel = "noopener";
    link.innerHTML = "";

    const label = document.createElement("span");
    label.textContent = `${typeLabel} · ${quality}`;
    const action = document.createElement("span");
    action.textContent = `↓ ${t.download}`;
    link.append(label, action);
    mediaOptions.appendChild(link);
  });

  if (!mediaOptions.children.length) {
    const empty = document.createElement("p");
    empty.className = "content-description";
    empty.textContent = t.noOptions;
    mediaOptions.appendChild(empty);
  }
}

languageBtn.addEventListener("click", () => {
  language = language === "en" ? "ar" : "en";
  localStorage.setItem("sd-language", language);
  translatePage();
});

function applyTheme(theme) {
  const light = theme === "light";
  document.body.classList.toggle("light", light);
  themeBtn.textContent = light ? "☾" : "☀";
  themeBtn.setAttribute("aria-label", light ? "Switch to dark theme" : "Switch to light theme");
}

applyTheme(localStorage.getItem("sd-theme") || "dark");

themeBtn.addEventListener("click", () => {
  const next = document.body.classList.contains("light") ? "dark" : "light";
  localStorage.setItem("sd-theme", next);
  applyTheme(next);
});

pasteBtn.addEventListener("click", async () => {
  try {
    const value = await navigator.clipboard.readText();
    if (value) {
      videoInput.value = value.trim();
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
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname) throw new Error();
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

    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.success) {
      throw new Error(data.error || t.failed);
    }

    videoTitle.textContent = data.title || "SocialDown Media";

    if (data.thumbnail && /^https?:\/\//i.test(data.thumbnail)) {
      thumbnailPreview.src = data.thumbnail;
      thumbnailPreview.alt = data.title || "Content thumbnail";
      thumbnailPreview.hidden = false;
    }

    if (data.download_url && data.media?.some(item => item.type === "video")) {
      const streamUrl = data.stream_url
        ? (data.stream_url.startsWith("/") ? `${API_BASE}${data.stream_url}` : data.stream_url)
        : "";
      videoPreview.src = streamUrl || data.download_url;
      videoPreview.hidden = false;
    }

    renderMediaOptions(data.media);
    resultBox.hidden = false;
    showStatus(t.ready, "success");
    resultBox.scrollIntoView({behavior:"smooth", block:"start"});
  } catch (error) {
    showStatus(error.message || t.failed, "error");
  } finally {
    downloadBtn.disabled = false;
  }
});

videoInput.addEventListener("keydown", event => {
  if (event.key === "Enter") downloadBtn.click();
});

translatePage();
