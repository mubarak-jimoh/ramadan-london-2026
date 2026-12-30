import { fetchJson, quranUrl, hadithUrl, prayerUrl, calendarUrl, islamHouseBookUrl, islamHouseBookId, islamHouseBookPageUrl, hadithCategoryUrl, QURAN_ENGLISH_KEY, QURAN_TAFSIR_KEY } from "./api.js?v=15";
import { EAST_LONDON_SOURCE, EAST_LONDON_TIMETABLE, eastLondonEntry } from "./data/east-london-2027.js?v=15";
import { TIME_ZONE, RAMADAN_START, RAMADAN_DAYS, PRAYER_NAMES, PRAYER_METHODS, PRAYER_SOURCES, MOSQUE_TIMETABLES, TOTAL_QURAN_AYAHS, dailyAyahForDate, localDateKey, ramadanDates, ramadanDayForDate, getNextPrayer, getNextFastMoment, formatCountdown, safePercentage, readingPercentage, validRamadanDays, buildIcsCalendar } from "./logic.js?v=15";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const today = () => new Date();
const EXTRA_UI = {
  en: {
    calculationMethod: "Prayer time source", localGuidance: "Local mosque guidance ↗", offlineNotice: "Connection unavailable. Cached content is shown where available.", onlineNotice: "Back online.", openPdf: "Open PDF ↗", saved: "Saved privately", bookmarks: "Bookmarks & favourites", onThisDevice: "On this device", savedEmpty: "Your saved Quran verses, hadiths and official sources will appear here.", remove: "Remove", markRead: "Mark read", markUnread: "Mark unread", loadMore: "Load more ayahs", readCount: "ayahs read", noArabic: "Arabic record unavailable from the official source.", localComparison: "Calculation output can differ from a mosque timetable. Follow your local mosque for its published timetable and jama’ah times.", quranProgress: "Quran reading progress", quranOriginal: "Original Arabic Quran", quranEnglish: "English translation · Rowwad Translation Center", quranTafsir: "Arabic tafsir · Al-Yaseer in At-Tafseer", localizedRecord: "English record", dailyDhikr: "Daily dhikr & dua hadith", dhikrIntro: "A verified HadeethEnc record from the official dhikr and dua category.", explanation: "Explanation", grade: "Authenticity grade", hisnReaderIntro: "Read the exact publication through the official IslamHouse PDF. This viewer never rewrites or paraphrases the source.", duaSearch: "Search dhikr and dua", duaSearchPlaceholder: "Try: supplication", duaCategory: "Dhikr & dua", officialBook: "Official Hisn al-Muslim book", sourceError: "Source issue to report: preserve the URL, record ID, language and version before contacting the source team.", calendarLength: "Calendar length", provisionalCalendar: "29 or 30 days · provisional", reminders: "Optional reminders", remindersIntro: "Private, on-device reminders. They work while this app is open; your browser may pause them when it is closed.", suhoorReminder: "Suhoor reminder", iftarReminder: "Iftar reminder", quranReminder: "Quran reading reminder", enableReminders: "Enable selected reminders", remindersDisabled: "Reminders are off", remindersEnabled: "Reminders are active while this app is open", installApp: "Install app", installUnavailable: "Install is available from your browser menu.", installed: "App installed", mosqueSourceNote: "Published by East London Mosque. Follow your nearest mosque for jama’ah times.", calculatedSourceNote: "Calculated for London with Europe/London timezone. Local mosque timetables may differ.", mosqueOutsideRange: "The published East London Mosque snapshot covers 8 February–8 March 2027. Select a calculated source for today's prayer times.", mosqueTimetable: "Mosque timetable", officialMosque: "Official mosque timetable", calculatedPrayer: "Calculated prayer times", calendarExport: "Calendar download", calendarExportIntro: "Create a local .ics file for the selected source. Missing times are not invented.", exportSuhoor: "Suhoor ends", exportIftar: "Iftar / Maghrib", exportPrayers: "Five daily prayers", exportCalendar: "Download .ics calendar", calendarExported: "Calendar downloaded", calendarNoEvents: "Select at least one event type.", reportIssue: "Report an issue", reportIntro: "Review this report before opening an email to the official reporting route. No report is sent automatically.", reviewReport: "Review report", sendReport: "Open email draft", reportReference: "Reference", reportSource: "Source", reportVersion: "Version", reportDetails: "What appears to be wrong?", reportPreview: "Report preview", reportRoute: "Official route: admin@islamhouse.com", reportRequired: "Add a short description before reviewing.", sharingPage: "Mosque sharing page"
  },
  ar: {
    calculationMethod: "مصدر مواقيت الصلاة", localGuidance: "إرشادات المسجد المحلي ↗", offlineNotice: "تعذر الاتصال. سيظهر المحتوى المخزن مؤقتاً إن توفر.", onlineNotice: "عاد الاتصال.", openPdf: "فتح PDF ↗", saved: "المحفوظات الخاصة", bookmarks: "الإشارات والمفضلة", onThisDevice: "على هذا الجهاز", savedEmpty: "ستظهر هنا الآيات والأحاديث والمصادر الرسمية المحفوظة.", remove: "إزالة", markRead: "تحديد كمقروء", markUnread: "تحديد كغير مقروء", loadMore: "تحميل المزيد من الآيات", readCount: "آيات مقروءة", noArabic: "السجل العربي غير متاح من المصدر الرسمي.", localComparison: "قد تختلف نتيجة الحساب عن جدول المسجد. اتبع جدول مسجدك المحلي ومواقيت الجماعة المنشورة.", quranProgress: "تقدم قراءة القرآن", quranOriginal: "النص العربي الأصلي للقرآن", quranEnglish: "الترجمة الإنجليزية · مركز رواد الترجمة", quranTafsir: "التفسير العربي · اليسير في التفسير", localizedRecord: "السجل العربي", dailyDhikr: "حديث الذكر والدعاء اليوم", dhikrIntro: "سجل موثق من حديث إنك ضمن التصنيف الرسمي للذكر والدعاء.", explanation: "الشرح", grade: "درجة الحديث", hisnReaderIntro: "اقرأ الكتاب كما نُشر من خلال ملف PDF الرسمي من إسلام هاوس. لا يعيد هذا العارض كتابة المصدر أو إعادة صياغته.", duaSearch: "ابحث في الذكر والدعاء", duaSearchPlaceholder: "جرّب: الدعاء", duaCategory: "الذكر والدعاء", officialBook: "كتاب حصن المسلم الرسمي", sourceError: "للإبلاغ عن خطأ في المصدر: احتفظ بالرابط ومعرف السجل واللغة والإصدار قبل التواصل مع فريق المصدر.", calendarLength: "مدة التقويم", provisionalCalendar: "٢٩ أو ٣٠ يوماً · مبدئي", reminders: "تذكيرات اختيارية", remindersIntro: "تذكيرات خاصة على هذا الجهاز. تعمل أثناء فتح التطبيق؛ قد يوقفها المتصفح عند إغلاقه.", suhoorReminder: "تذكير السحور", iftarReminder: "تذكير الإفطار", quranReminder: "تذكير قراءة القرآن", enableReminders: "تفعيل التذكيرات المختارة", remindersDisabled: "التذكيرات متوقفة", remindersEnabled: "التذكيرات فعالة أثناء فتح التطبيق", installApp: "تثبيت التطبيق", installUnavailable: "التثبيت متاح من قائمة المتصفح.", installed: "تم تثبيت التطبيق", mosqueSourceNote: "منشور من مسجد شرق لندن. اتبع مسجدك الأقرب لأوقات الجماعة.", calculatedSourceNote: "محسوبة للندن بتوقيت Europe/London. قد تختلف عن جداول المساجد المحلية.", mosqueOutsideRange: "يغطي جدول مسجد شرق لندن المنشور الفترة من ٨ فبراير إلى ٨ مارس ٢٠٢٧. اختر مصدراً حسابياً لمواقيت اليوم.", mosqueTimetable: "جدول المسجد", officialMosque: "جدول مسجد رسمي", calculatedPrayer: "مواقيت محسوبة", calendarExport: "تنزيل التقويم", calendarExportIntro: "أنشئ ملف .ics محلياً للمصدر المختار. لا يتم اختراع المواقيت الناقصة.", exportSuhoor: "نهاية السحور", exportIftar: "الإفطار / المغرب", exportPrayers: "الصلوات الخمس", exportCalendar: "تنزيل تقويم .ics", calendarExported: "تم تنزيل التقويم", calendarNoEvents: "اختر نوع حدث واحداً على الأقل.", reportIssue: "الإبلاغ عن خطأ", reportIntro: "راجع البلاغ قبل فتح رسالة إلى جهة الإبلاغ الرسمية. لا يتم إرسال أي بلاغ تلقائياً.", reviewReport: "مراجعة البلاغ", sendReport: "فتح مسودة بريد", reportReference: "المرجع", reportSource: "المصدر", reportVersion: "الإصدار", reportDetails: "ما الخطأ الظاهر؟", reportPreview: "معاينة البلاغ", reportRoute: "الجهة الرسمية: admin@islamhouse.com", reportRequired: "أضف وصفاً مختصراً قبل المراجعة.", sharingPage: "صفحة مشاركة المسجد"
  }
};

const UI = {
  en: {
    londonPreview: "London · Ramadan 2027", dashboard: "Dashboard", quranNav: "Quran", hadithNav: "Hadith", duasNav: "Duas", dhuhr: "Dhuhr", asr: "Asr", welcomeTitle: "Make space for what matters.", heroIntro: "Prayer times, scripture and small daily intentions — held together in one calm place.", provisional: "Provisional dates", provisionalText: "The first fast is expected on Monday 8 February 2027. Confirm with your local moon-sighting authority and mosque.", checkAuthority: "Check authority ↗", nextMoment: "Next moment", live: "Live", prayerTimes: "Prayer times", refresh: "Refresh", methodNote: "Muslim World League · London coordinates · Europe/London", prayerSource: "Calculated by", dailyRhythm: "Daily rhythm", keepTrack: "Keep track of your day", privateNote: "Saved only on this device. No account required.", resetToday: "Reset today", dailyQuran: "Daily Quran", dailyHadith: "Daily hadith", dailyDua: "Daily duas", hisnMuslim: "Hisn al-Muslim", duaIntro: "Read the exact Arabic and English text from the official Hisn al-Muslim publication. Use the page control to move through the collection.", pdfUnavailable: "The official PDF viewer is unavailable here.", openOriginal: "Open the original page ↗", source: "Source", share: "Share", shareSource: "Share source", openReader: "Open reader", openLibrary: "Open library", showArabic: "Show Arabic", ramadanCalendar: "Ramadan calendar", thirtyDays: "29 or 30 days, one view.", loading: "Loading…", day: "Day", date: "Date", fajr: "Fajr", maghrib: "Maghrib / Iftar", isha: "Isha", calendarLoading: "Loading official London timetable…", calendarSource: "Prayer times calculated with", calendarDisclaimer: "Local mosque timetables may differ.", quranReader: "Searchable Quran reader", surah: "Surah", translation: "Translation", search: "Search", searchSurah: "Search this surah", chooseSurah: "Choose a surah to load its official text.", loadSurah: "Load surah", readerEmpty: "The reader will show official Arabic text and the selected translation here.", versionRequired: "Translation version is shown with every ayah.", hadithLibrary: "Hadith library", searchHadith: "Search hadith", searchHadithPlaceholder: "Try: fasting", category: "Category", allCategories: "All categories", hadithEmpty: "Search the official library or choose a category to begin.", hadithNotice: "Original text, explanation and grade are displayed unchanged.", duaLibrary: "Dua library", officialCollection: "Official collection", officialCollectionText: "Browse the full Hisn al-Muslim publication in Arabic and English. The embedded reader always points to the official IslamHouse attachment; the app does not alter the text.", openIslamHouse: "Open on IslamHouse ↗", freeForAll: "Free for everyone", author: "Author: Saeed Bin Ali Bin Wahf Al-Qahtani.", footerText: "A private, source-first Ramadan companion for London.", notEndorsed: "Not affiliated with or endorsed by IslamHouse, QuranEnc or HadeethEnc.", loadingPrayer: "Loading prayer times…", prayerUnavailable: "Prayer times are unavailable. Check your connection and try again.", noContent: "Official content is unavailable right now. Nothing has been substituted.", searchTooShort: "Enter at least 3 characters.", loadingContent: "Loading official content…", showingCache: "Showing cached content", page: "Official page", prayer: "Prayer", suhoor: "Suhoor ends", iftar: "Iftar", nextPrayer: "Next prayer", ramadanBegins: "Ramadan begins provisionally in", today: "Today", showMore: "Read full hadith", back: "Back", copied: "Copied with source attribution.", shared: "Share sheet opened.", shareUnavailable: "Sharing is unavailable on this device.", resetDone: "Today’s tracker was reset.", refreshed: "Prayer times refreshed.", detailError: "Could not load this official record. Try again.", noMatches: "No official matches were found." },
  ar: {
    londonPreview: "لندن · رمضان ٢٠٢٧", dashboard: "لوحة رمضان", quranNav: "القرآن", hadithNav: "الحديث", duasNav: "الأدعية", dhuhr: "الظهر", asr: "العصر", welcomeTitle: "افسح مجالاً لما يهم.", heroIntro: "مواقيت الصلاة والقرآن والنوايا اليومية الصغيرة في مكان هادئ واحد.", provisional: "التواريخ مبدئية", provisionalText: "من المتوقع أن يكون أول صيام يوم الاثنين ٨ فبراير ٢٠٢٧. يرجى التأكد من جهة تحري الهلال والمسجد المحلي.", checkAuthority: "تحقق من الجهة ↗", nextMoment: "الموعد القادم", live: "مباشر", prayerTimes: "مواقيت الصلاة", refresh: "تحديث", methodNote: "رابطة العالم الإسلامي · إحداثيات لندن · Europe/London", prayerSource: "محسوبة بواسطة", dailyRhythm: "إيقاع اليوم", keepTrack: "تابع يومك", privateNote: "يُحفظ على هذا الجهاز فقط. لا حاجة إلى حساب.", resetToday: "إعادة ضبط اليوم", dailyQuran: "آية اليوم", dailyHadith: "حديث اليوم", dailyDua: "أدعية اليوم", hisnMuslim: "حصن المسلم", duaIntro: "اقرأ النص العربي والإنجليزي كما نُشر في كتاب حصن المسلم الرسمي. استخدم أزرار الصفحة للتنقل في المجموعة.", pdfUnavailable: "عارض ملف PDF الرسمي غير متاح هنا.", openOriginal: "افتح الصفحة الأصلية ↗", source: "المصدر", share: "مشاركة", shareSource: "مشاركة المصدر", openReader: "افتح القارئ", openLibrary: "افتح المكتبة", showArabic: "إظهار العربية", ramadanCalendar: "تقويم رمضان", thirtyDays: "٢٩ أو ٣٠ يوماً في عرض واحد.", loading: "جار التحميل…", day: "اليوم", date: "التاريخ", fajr: "الفجر", maghrib: "المغرب / الإفطار", isha: "العشاء", calendarLoading: "جار تحميل الجدول الرسمي للندن…", calendarSource: "محسوبة وفق", calendarDisclaimer: "قد تختلف مواقيت المساجد المحلية.", quranReader: "قارئ قرآن قابل للبحث", surah: "السورة", translation: "الترجمة", search: "بحث", searchSurah: "ابحث في السورة", chooseSurah: "اختر سورة لتحميل نصها الرسمي.", loadSurah: "تحميل السورة", readerEmpty: "سيعرض القارئ النص العربي الرسمي والترجمة المختارة هنا.", versionRequired: "يظهر إصدار الترجمة مع كل آية.", hadithLibrary: "مكتبة الحديث", searchHadith: "ابحث في الأحاديث", searchHadithPlaceholder: "جرّب: الصيام", category: "التصنيف", allCategories: "كل التصنيفات", hadithEmpty: "ابحث في المكتبة الرسمية أو اختر تصنيفاً للبدء.", hadithNotice: "يُعرض النص والشرح والدرجة كما هي دون تغيير.", duaLibrary: "مكتبة الأدعية", officialCollection: "المجموعة الرسمية", officialCollectionText: "تصفح كتاب حصن المسلم كاملاً بالعربية والإنجليزية. العارض المضمن يشير دائماً إلى المرفق الرسمي من إسلام هاوس؛ لا يغير التطبيق النص.", openIslamHouse: "افتح في إسلام هاوس ↗", freeForAll: "متاح مجاناً للجميع", author: "المؤلف: سعيد بن علي بن وهف القحطاني.", footerText: "رفيق خاص لرمضان في لندن، يقدّم المصادر أولاً.", notEndorsed: "لسنا تابعين لإسلام هاوس أو قرآن إنك أو حديث إنك ولسنا مؤيدين منهم.", loadingPrayer: "جار تحميل مواقيت الصلاة…", prayerUnavailable: "مواقيت الصلاة غير متاحة. تحقق من الاتصال وحاول مرة أخرى.", noContent: "المحتوى الرسمي غير متاح الآن. لم يتم استبداله بأي محتوى آخر.", searchTooShort: "أدخل ثلاثة أحرف على الأقل.", loadingContent: "جار تحميل المحتوى الرسمي…", showingCache: "يتم عرض المحتوى المخزن مؤقتاً", page: "الصفحة الرسمية", prayer: "الصلاة", suhoor: "نهاية السحور", iftar: "الإفطار", nextPrayer: "الصلاة القادمة", ramadanBegins: "يبدأ رمضان مبدئياً خلال", today: "اليوم", showMore: "اقرأ الحديث كاملاً", back: "رجوع", copied: "تم النسخ مع نسبة المصدر.", shared: "تم فتح نافذة المشاركة.", shareUnavailable: "المشاركة غير متاحة على هذا الجهاز.", resetDone: "تمت إعادة ضبط متتبع اليوم.", refreshed: "تم تحديث مواقيت الصلاة.", detailError: "تعذر تحميل السجل الرسمي. حاول مرة أخرى.", noMatches: "لم يتم العثور على نتائج رسمية." },
};

const state = {
  locale: localStorage.getItem("ramadan-london:locale") || "en",
  theme: localStorage.getItem("ramadan-london:theme") || "light",
  prayerMethod: Number(localStorage.getItem("ramadan-london:prayer-method") || 3),
  prayerSource: localStorage.getItem("ramadan-london:prayer-source") || `calculated-${Number(localStorage.getItem("ramadan-london:prayer-method") || 3)}`,
  ramadanDays: validRamadanDays(localStorage.getItem("ramadan-london:ramadan-days") || RAMADAN_DAYS),
  prayer: null,
  calendar: [],
  translations: [],
  selectedTranslation: QURAN_ENGLISH_KEY,
  quran: null,
  hadith: null,
  hadithArabic: null,
  hadithCandidates: [],
  duaCandidates: [],
  duaHadith: null,
  duaHadithArabic: null,
  duaBooks: { en: null, ar: null },
  quranReader: [],
  quranVisibleCount: 60,
  duaPage: 9,
  bookmarks: localStorageJson("ramadan-london:bookmarks", []),
  readingProgress: new Set(localStorageJson("ramadan-london:quran-read", [])),
  reminders: { suhoor: false, iftar: false, quran: false, quranTime: "20:00", ...localStorageJson("ramadan-london:reminders", {}) },
  reminderTimer: null,
  installPrompt: null,
  countdownTimer: null,
};

function t(key) { return UI[state.locale][key] || EXTRA_UI[state.locale]?.[key] || UI.en[key] || EXTRA_UI.en[key] || key; }
function escapeHtml(value = "") { return String(value).replace(/[&<>'"]/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[character])); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2600); }
function setError(target, message = t("noContent")) { target.innerHTML = `<div class="error-state">${escapeHtml(message)}</div>`; }
function localStorageJson(key, fallback) { try { return JSON.parse(localStorage.getItem(key) || "null") ?? fallback; } catch { return fallback; } }
function saveJson(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* optional local persistence */ } }
function formatTime(value) { const date = new Date(value); if (Number.isNaN(date.getTime())) return value || "—"; return new Intl.DateTimeFormat(state.locale === "ar" ? "ar-GB" : "en-GB", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false }).format(date); }
function formatDate(key, options = {}) { return new Intl.DateTimeFormat(state.locale === "ar" ? "ar-GB" : "en-GB", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric", ...options }).format(new Date(`${key}T12:00:00Z`)); }
function currentDay() { return Math.min(ramadanDayForDate(today()) || 1, state.ramadanDays); }

function applyTranslations() {
  document.documentElement.lang = state.locale;
  document.documentElement.dir = state.locale === "ar" ? "rtl" : "ltr";
  document.body.classList.toggle("dark", state.theme === "dark");
  $$('[data-i18n]').forEach((element) => { element.textContent = t(element.dataset.i18n); });
  $$('[data-i18n-placeholder]').forEach((element) => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  $("#languageButton").textContent = state.locale === "en" ? "عربي" : "EN";
  if (state.prayer) renderPrayer(state.prayer);
  renderHabits();
  renderPrayerMethods();
  renderBookmarks();
  renderReadingProgress();
  if (state.quran) {
    $("#quranArabicLabel").textContent = t("quranOriginal");
    $("#quranContentLabel").textContent = translationLabel();
    $("#quranSource").innerHTML = `${escapeHtml(t("source"))}: <a href="https://quranenc.com/en/home/api" target="_blank" rel="noreferrer">QuranEnc.com ↗</a> · ${escapeHtml(state.quran.meta.title)} · v${escapeHtml(state.quran.meta.version || "—")}`;
  }
  if (state.hadith) renderDailyHadith();
  if (state.duaHadith) renderDailyDua();
  renderReminders();
  renderInstallButton();
  updateConnectionStatus();
}

function renderDate() {
  const now = today();
  $("#gregorianDate").textContent = new Intl.DateTimeFormat(state.locale === "ar" ? "ar-GB" : "en-GB", { timeZone: TIME_ZONE, dateStyle: "full" }).format(now);
  $("#hijriDate").textContent = new Intl.DateTimeFormat(state.locale === "ar" ? "ar-SA-u-ca-islamic" : "en-GB-u-ca-islamic", { timeZone: TIME_ZONE, day: "numeric", month: "long", year: "numeric" }).format(now);
}

function renderPrayer(payload) {
  const timings = payload?.timings;
  const list = $("#prayerList");
  if (!timings) return setError(list, t("prayerUnavailable"));
  const next = getNextPrayer(new Date(), timings);
  list.innerHTML = PRAYER_NAMES.map((name) => `<div class="prayer-row ${next?.name === name ? "next" : ""}"><span class="prayer-name">${escapeHtml(name === "Maghrib" ? t("maghrib") : name === "Isha" ? t("isha") : name === "Fajr" ? t("fajr") : name === "Dhuhr" ? t("dhuhr") : name === "Asr" ? t("asr") : name)}</span><span class="prayer-description">${next?.name === name ? escapeHtml(t("nextPrayer")) : escapeHtml(t("prayer"))}</span><strong class="prayer-time">${escapeHtml(formatTime(timings[name]))}</strong></div>`).join("");
  $("#prayerDate").textContent = formatDate(payload.date?.gregorian?.date?.split("-").reverse().join("-") || localDateKey());
  updateCountdown();
}

function selectedPrayerMethod() { return PRAYER_METHODS.find((method) => method.id === state.prayerMethod) || PRAYER_METHODS[0]; }
function selectedPrayerSource() { return PRAYER_SOURCES.find((source) => source.id === state.prayerSource) || PRAYER_SOURCES.find((source) => source.id === `calculated-${state.prayerMethod}`) || PRAYER_SOURCES[0]; }

function renderPrayerMethods() {
  const select = $("#prayerMethod");
  if (!select) return;
  state.prayerSource = selectedPrayerSource().id;
  const verifiedSources = PRAYER_SOURCES.filter((source) => source.type !== "official" || MOSQUE_TIMETABLES.some((mosque) => mosque.id === source.id && mosque.status === "verified"));
  select.innerHTML = verifiedSources.map((source) => `<option value="${escapeHtml(source.id)}">${escapeHtml(source.name)} · ${escapeHtml(source.note)}</option>`).join("");
  select.value = state.prayerSource;
  const sourceConfig = selectedPrayerSource();
  const method = sourceConfig.type === "calculated" ? selectedPrayerMethod() : null;
  const calendarLength = $("#calendarLength");
  if (calendarLength) calendarLength.value = String(state.ramadanDays);
  $("#methodNote").textContent = sourceConfig.type === "official" ? `${sourceConfig.note} · ${t("mosqueSourceNote")}` : `${method.name} · London · ${TIME_ZONE} · ${t("calculatedSourceNote")}`;
  const source = $(".calendar-source a");
  if (source) {
    source.textContent = sourceConfig.type === "official" ? `${EAST_LONDON_SOURCE.name} ↗` : `${method.name} (method ${method.id}) ↗`;
    source.href = sourceConfig.type === "official" ? EAST_LONDON_SOURCE.url : "https://aladhan.com/calculation-methods";
  }
  const prayerSourceLink = $("#prayerSourceLink");
  if (prayerSourceLink) { prayerSourceLink.textContent = sourceConfig.type === "official" ? `${EAST_LONDON_SOURCE.name} ↗` : "AlAdhan API ↗"; prayerSourceLink.href = sourceConfig.type === "official" ? EAST_LONDON_SOURCE.url : "https://aladhan.com/prayer-times-api"; }
}

async function loadPrayer(dateKey = localDateKey()) {
  const list = $("#prayerList");
  list.innerHTML = '<div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div><div class="skeleton-row"></div>';
  try {
    const sourceConfig = selectedPrayerSource();
    const officialEntry = sourceConfig.type === "official" ? eastLondonEntry(dateKey) : null;
    if (sourceConfig.type === "official" && !officialEntry) throw new Error("The published mosque timetable does not cover this date");
    const result = officialEntry ? { data: { data: { ...officialEntry, source: sourceConfig } }, fromCache: true } : await fetchJson(prayerUrl(dateKey, state.prayerMethod), { cacheKey: `prayer:${state.prayerMethod}:${dateKey}`, maxAge: 1000 * 60 * 60 * 12 });
    state.prayer = result.data.data;
    renderPrayer(state.prayer);
    if (!result.fromCache) showToast(t("refreshed"));
  } catch { state.prayer = null; const message = selectedPrayerSource().type === "official" ? t("mosqueOutsideRange") : t("prayerUnavailable"); setError(list, message); $("#countdownLabel").textContent = message; $("#countdown").textContent = "—"; }
}

function updateCountdown() {
  if (!state.prayer?.timings) return;
  const now = new Date();
  const fast = getNextFastMoment(now, state.prayer.timings);
  const prayer = getNextPrayer(now, state.prayer.timings);
  const chosen = fast || prayer;
  if (!chosen) return;
  $("#countdownLabel").textContent = chosen.name === "Iftar" ? t("iftar") : chosen.name === "Suhoor ends" ? t("suhoor") : `${t("nextPrayer")}: ${chosen.name}`;
  $("#countdown").textContent = formatCountdown(chosen.at - now);
  $("#countdownSubtext").textContent = `${formatTime(chosen.at)} · ${TIME_ZONE}`;
}

function reminderTarget(kind, now = new Date()) {
  if (kind === "quran") {
    const [hours, minutes] = String(state.reminders.quranTime || "20:00").split(":").map(Number);
    const target = new Date(now);
    target.setHours(hours || 20, minutes || 0, 0, 0);
    if (target <= now) target.setDate(target.getDate() + 1);
    return target;
  }
  const source = state.prayer?.timings?.[kind === "suhoor" ? "Imsak" : "Maghrib"] || state.prayer?.timings?.[kind === "suhoor" ? "Fajr" : "Maghrib"];
  const target = source ? new Date(source) : null;
  if (!target || Number.isNaN(target.getTime())) return null;
  if (target <= now) target.setDate(target.getDate() + 1);
  return target;
}

function scheduleReminders() {
  clearTimeout(state.reminderTimer);
  if (!state.reminders.active || typeof Notification === "undefined" || Notification.permission !== "granted") return;
  const targets = ["suhoor", "iftar", "quran"].filter((kind) => state.reminders[kind]).map((kind) => ({ kind, at: reminderTarget(kind) })).filter((item) => item.at);
  if (!targets.length) return;
  const next = targets.sort((a, b) => a.at - b.at)[0];
  const delay = Math.max(1000, next.at.getTime() - Date.now());
  state.reminderTimer = setTimeout(() => {
    const label = next.kind === "suhoor" ? t("suhoor") : next.kind === "iftar" ? t("iftar") : t("quranReminder");
    new Notification(`Ramadan London · ${label}`, { body: `${formatTime(next.at)} · ${TIME_ZONE}` });
    scheduleReminders();
  }, Math.min(delay, 2147483647));
}

function renderReminders() {
  const controls = [["suhoorReminder", "suhoor"], ["iftarReminder", "iftar"], ["quranReminder", "quran"]];
  controls.forEach(([id, key]) => { const input = $(`#${id}`); if (input) input.checked = Boolean(state.reminders[key]); });
  const time = $("#quranReminderTime"); if (time) time.value = state.reminders.quranTime || "20:00";
  const status = $("#reminderStatus"); if (status) status.textContent = state.reminders.active ? t("remindersEnabled") : t("remindersDisabled");
}

async function enableReminders() {
  state.reminders = { ...state.reminders, suhoor: $("#suhoorReminder").checked, iftar: $("#iftarReminder").checked, quran: $("#quranReminder").checked, quranTime: $("#quranReminderTime").value || "20:00" };
  if (!state.reminders.suhoor && !state.reminders.iftar && !state.reminders.quran) { state.reminders.active = false; saveJson("ramadan-london:reminders", state.reminders); renderReminders(); return; }
  if (typeof Notification === "undefined") { showToast("Browser notifications are unavailable on this device."); return; }
  const permission = Notification.permission === "default" ? await Notification.requestPermission() : Notification.permission;
  if (permission !== "granted") { state.reminders.active = false; saveJson("ramadan-london:reminders", state.reminders); renderReminders(); showToast("Notification permission was not granted."); return; }
  state.reminders.active = true;
  saveJson("ramadan-london:reminders", state.reminders);
  renderReminders();
  scheduleReminders();
}

function renderInstallButton() {
  const button = $("#installButton");
  if (!button) return;
  button.hidden = !state.installPrompt;
  button.textContent = t("installApp");
}

async function installApp() {
  if (!state.installPrompt) { showToast(t("installUnavailable")); return; }
  state.installPrompt.prompt();
  await state.installPrompt.userChoice;
  state.installPrompt = null;
  renderInstallButton();
}

async function loadCalendar() {
  const body = $("#calendarBody");
  body.innerHTML = `<tr><td colspan="5" class="loading-state">${escapeHtml(t("calendarLoading"))}</td></tr>`;
  try {
    const sourceConfig = selectedPrayerSource();
    if (sourceConfig.type === "official") {
      state.calendar = EAST_LONDON_TIMETABLE.filter((entry) => new Set(ramadanDates(RAMADAN_START, state.ramadanDays)).has(entry.date));
      if (!state.calendar.length) throw new Error("No official mosque timetable rows");
      renderCalendarRows(state.calendar);
      $("#calendarStatus").textContent = `${state.calendar.length} published days · East London Mosque${state.ramadanDays === 30 ? " · day 30 not yet published" : ""}`;
      renderPrayerMethods();
      return;
    }
    const [february, march] = await Promise.all([
      fetchJson(calendarUrl(2027, 2, state.prayerMethod), { cacheKey: `calendar:${state.prayerMethod}:2027-02`, maxAge: 1000 * 60 * 60 * 24 * 14 }),
      fetchJson(calendarUrl(2027, 3, state.prayerMethod), { cacheKey: `calendar:${state.prayerMethod}:2027-03`, maxAge: 1000 * 60 * 60 * 24 * 14 }),
    ]);
    const wanted = new Set(ramadanDates(RAMADAN_START, state.ramadanDays));
    state.calendar = [...(february.data.data || []), ...(march.data.data || [])].filter((entry) => wanted.has(toIsoDate(entry.date?.gregorian?.date)));
    if (!state.calendar.length) throw new Error("No calendar data");
    renderCalendarRows(state.calendar);
    $("#calendarStatus").textContent = february.fromCache || march.fromCache ? t("showingCache") : "Live · AlAdhan";
    renderPrayerMethods();
  } catch { body.innerHTML = `<tr><td colspan="5" class="error-state">${escapeHtml(t("noContent"))}</td></tr>`; $("#calendarStatus").textContent = t("noContent"); }
}

function renderCalendarRows(entries) {
  const body = $("#calendarBody");
  body.innerHTML = entries.map((entry, index) => {
      const key = typeof entry.date === "string" ? entry.date : toIsoDate(entry.date.gregorian.date);
      const isToday = key === localDateKey();
      return `<tr class="${isToday ? "today" : ""}"><td>${index + 1}</td><td>${escapeHtml(formatDate(key, { weekday: "short" }))}</td><td>${escapeHtml(formatTime(entry.timings.Fajr))}</td><td>${escapeHtml(formatTime(entry.timings.Maghrib))}</td><td>${escapeHtml(formatTime(entry.timings.Isha))}</td></tr>`;
  }).join("");
}

function downloadCalendar() {
  const include = { suhoor: $("#exportSuhoor")?.checked, iftar: $("#exportIftar")?.checked, prayers: $("#exportPrayers")?.checked };
  if (!Object.values(include).some(Boolean)) return showToast(t("calendarNoEvents"));
  const ics = buildIcsCalendar(state.calendar, { include });
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `ramadan-london-2027-${state.prayerSource}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t("calendarExported"));
}

function toIsoDate(ddmmyyyy = "") { const [day, month, year] = ddmmyyyy.split("-"); return `${year}-${month}-${day}`; }

async function loadTranslations() {
  try {
    const result = await fetchJson(quranUrl("translations/list/en?localization=en"), { cacheKey: "quran:translations:en", maxAge: 1000 * 60 * 60 * 24 * 7 });
    const rowwad = (result.data.translations || []).find((item) => item.key === QURAN_ENGLISH_KEY);
    if (!rowwad) throw new Error("Rowwad translation metadata unavailable");
    state.translations = [rowwad, { key: QURAN_TAFSIR_KEY, direction: "rtl", language_iso_code: "ar", version: "1.0.22", title: "Al-Yaseer in At-Tafseer", description: "Arabic tafsir", sourcePage: "https://quranenc.com/en/browse/arabic_yaseer" }];
    state.selectedTranslation = [QURAN_ENGLISH_KEY, QURAN_TAFSIR_KEY].includes(state.selectedTranslation) ? state.selectedTranslation : QURAN_ENGLISH_KEY;
    $("#translationSelect").innerHTML = state.translations.map((item) => `<option value="${escapeHtml(item.key)}">${escapeHtml(item.title)} · v${escapeHtml(item.version || "—")}</option>`).join("");
    $("#translationSelect").value = state.selectedTranslation;
    await loadQuranDaily();
  } catch { setError($("#quranArabic"), t("noContent")); $("#quranTranslation").textContent = ""; $("#quranSource").textContent = ""; }
}

function translationMeta(key = state.selectedTranslation) { return state.translations.find((item) => item.key === key) || { title: "QuranEnc content", version: "—" }; }
function translationLabel(key = state.selectedTranslation) { return key === QURAN_TAFSIR_KEY ? t("quranTafsir") : t("quranEnglish"); }

async function loadQuranDaily() {
  const coordinate = dailyAyahForDate(today());
  try {
    const result = await fetchJson(quranUrl(`translation/aya/${encodeURIComponent(state.selectedTranslation)}/${coordinate.surah}/${coordinate.ayah}`), { cacheKey: `quran:daily:${state.selectedTranslation}:${coordinate.surah}:${coordinate.ayah}`, maxAge: 1000 * 60 * 60 * 24 * 30 });
    const verse = result.data.result;
    if (!verse?.arabic_text || !verse.translation) throw new Error("Incomplete Quran response");
    state.quran = { ...verse, coordinate, meta: translationMeta() };
    $("#quranDailyTitle").textContent = `Al-Baqarah · ${coordinate.surah}:${coordinate.ayah}`;
    $("#quranArabic").textContent = verse.arabic_text;
    $("#quranArabicLabel").textContent = t("quranOriginal");
    $("#quranContentLabel").textContent = translationLabel();
    $("#quranTranslation").textContent = verse.translation;
    $("#quranTranslation").dir = state.selectedTranslation === QURAN_TAFSIR_KEY ? "rtl" : "ltr";
    $("#quranTranslation").lang = state.selectedTranslation === QURAN_TAFSIR_KEY ? "ar" : "en";
    $("#quranSource").innerHTML = `${escapeHtml(t("source"))}: <a href="https://quranenc.com/en/home/api" target="_blank" rel="noreferrer">QuranEnc.com ↗</a> · ${escapeHtml(state.quran.meta.title)} · v${escapeHtml(state.quran.meta.version || "—")}`;
    updateBookmarkButtons();
  } catch { setError($("#quranArabic"), t("noContent")); $("#quranTranslation").textContent = ""; }
}

function populateSurahs() {
  const names = ["Al-Fatihah", "Al-Baqarah", "Al-Imran", "An-Nisa", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Tawbah", "Yunus", "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra", "Al-Kahf", "Maryam", "Ta-Ha", "Al-Anbiya", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Ash-Shu'ara", "An-Naml", "Al-Qasas", "Al-Ankabut", "Ar-Rum", "Luqman", "As-Sajdah", "Al-Ahzab", "Saba", "Fatir", "Ya-Sin", "As-Saffat", "Sad", "Az-Zumar", "Ghafir", "Fussilat", "Ash-Shura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jathiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf", "Adh-Dhariyat", "At-Tur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hashr", "Al-Mumtahanah", "As-Saff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "At-Talaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij", "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddaththir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba", "An-Nazi'at", "Abasa", "At-Takwir", "Al-Infitar", "Al-Mutaffifin", "Al-Inshiqaq", "Al-Buruj", "At-Tariq", "Al-A'la", "Al-Ghashiyah", "Al-Fajr", "Al-Balad", "Ash-Shams", "Al-Layl", "Ad-Duha", "Ash-Sharh", "At-Tin", "Al-Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-Adiyat", "Al-Qari'ah", "At-Takathur", "Al-Asr", "Al-Humazah", "Al-Fil", "Quraysh", "Al-Ma'un", "Al-Kawthar", "Al-Kafirun", "An-Nasr", "Al-Masad", "Al-Ikhlas", "Al-Falaq", "An-Nas"];
  $("#surahSelect").innerHTML = names.map((name, index) => `<option value="${index + 1}">${index + 1}. ${escapeHtml(name)}</option>`).join("");
  $("#surahSelect").value = "2";
}

async function loadSurah() {
  const surah = $("#surahSelect").value;
  const list = $("#ayahList");
  list.innerHTML = `<div class="loading-state">${escapeHtml(t("loadingContent"))}</div>`;
  try {
    const result = await fetchJson(quranUrl(`translation/sura/${encodeURIComponent(state.selectedTranslation)}/${surah}`), { cacheKey: `quran:sura:${state.selectedTranslation}:${surah}`, maxAge: 1000 * 60 * 60 * 24 * 30 });
    state.quranReader = result.data.result || [];
    state.quranVisibleCount = 60;
    renderAyahs();
  } catch { setError(list, t("noContent")); }
}

function renderAyahs() {
  const query = $("#quranSearch").value.trim().toLowerCase();
  const items = (state.quranReader || []).filter((verse) => !query || `${verse.translation} ${verse.arabic_text}`.toLowerCase().includes(query));
  $("#readerStatus").textContent = `${items.length} ayah${items.length === 1 ? "" : "s"} · ${translationMeta().title} · v${translationMeta().version || "—"}`;
  const visible = query ? items : items.slice(0, state.quranVisibleCount);
  const rendered = visible.map((verse) => {
    const key = `${$("#surahSelect").value}:${verse.aya}`;
    const read = state.readingProgress.has(key);
    const contentDir = state.selectedTranslation === QURAN_TAFSIR_KEY ? "rtl" : "ltr";
    const footnotes = verse.footnotes ? `<p class="content-footnote">${escapeHtml(verse.footnotes)}</p>` : "";
    return `<article class="ayah-row ${read ? "is-read" : ""}" data-ayah-key="${escapeHtml(key)}"><div class="ayah-heading"><span class="ayah-number">${escapeHtml(verse.aya)}</span><button class="text-button mark-ayah-button" type="button">${escapeHtml(read ? t("markUnread") : t("markRead"))}</button></div><p class="content-label">${escapeHtml(t("quranOriginal"))}</p><p class="arabic-text" lang="ar" dir="rtl">${escapeHtml(verse.arabic_text)}</p><p class="content-label">${escapeHtml(translationLabel())}</p><p class="translation-text" lang="${state.selectedTranslation === QURAN_TAFSIR_KEY ? "ar" : "en"}" dir="${contentDir}">${escapeHtml(verse.translation)}</p>${footnotes}<p class="ayah-version">${escapeHtml(t("source"))}: QuranEnc.com · ${escapeHtml(translationMeta().title)} · v${escapeHtml(translationMeta().version || "—")}</p></article>`;
  }).join("");
  const more = !query && visible.length < items.length ? `<button class="secondary-button load-more-button" type="button">${escapeHtml(t("loadMore"))}</button>` : "";
  $("#ayahList").innerHTML = items.length ? rendered + more : `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
}

async function loadHadithCandidates() {
  if (state.hadithCandidates.length) return state.hadithCandidates;
  const response = await fetchJson(hadithUrl("hadeeths/search/?phrase=fasting&language=en"), { cacheKey: "hadith:candidates:fasting:en", maxAge: 1000 * 60 * 60 * 24 * 7 });
  state.hadithCandidates = (response.data || []).filter((item) => item.id).map((item) => item.id);
  return state.hadithCandidates;
}

async function loadDailyHadith() {
  try {
    const ids = await loadHadithCandidates();
    if (!ids.length) throw new Error("No official hadith candidates");
    const id = ids[(currentDay() - 1) % ids.length];
    const [englishResult, arabicResult] = await Promise.allSettled([
      fetchJson(hadithUrl(`hadeeths/one/?id=${id}&language=en`), { cacheKey: `hadith:${id}:en`, maxAge: 1000 * 60 * 60 * 24 * 30 }),
      fetchJson(hadithUrl(`hadeeths/one/?id=${id}&language=ar`), { cacheKey: `hadith:${id}:ar`, maxAge: 1000 * 60 * 60 * 24 * 30 }),
    ]);
    const english = englishResult.status === "fulfilled" ? englishResult.value : null;
    const arabic = arabicResult.status === "fulfilled" ? arabicResult.value : null;
    if (!english.data?.hadeeth || !english.data?.grade || !english.data?.explanation) throw new Error("Incomplete hadith response");
    state.hadith = english.data;
    state.hadithArabic = arabic?.data || null;
    renderDailyHadith();
  } catch { setError($("#hadithEnglish"), t("noContent")); $("#hadithExplanation").textContent = ""; $("#hadithSource").textContent = ""; }
}

function renderDailyHadith() {
  const hadith = state.hadith;
  const localized = state.locale === "ar" && state.hadithArabic?.hadeeth ? state.hadithArabic : hadith;
  $("#hadithDailyTitle").textContent = localized.title || hadith.title;
  $("#hadithEnglish").textContent = localized.hadeeth;
  $("#hadithEnglish").setAttribute("lang", state.locale === "ar" ? "ar" : "en");
  $("#hadithEnglish").setAttribute("dir", state.locale === "ar" ? "rtl" : "ltr");
  $("#hadithArabic").textContent = state.hadithArabic?.hadeeth || hadith.hadeeth_ar || t("noArabic");
  $("#hadithGrade").textContent = hadith.grade || "—";
  $("#hadithExplanation").textContent = localized.explanation || hadith.explanation || "";
  $("#hadithSource").innerHTML = `${escapeHtml(t("source"))}: <a href="https://hadeethenc.com/en/home" target="_blank" rel="noreferrer">HadeethEnc.com ↗</a> · ${escapeHtml(hadith.attribution || hadith.grade || "")}`;
  updateBookmarkButtons();
}

async function loadHadithCategories() {
  try {
    const result = await fetchJson(hadithUrl(`categories/roots/?language=${state.locale}`), { cacheKey: `hadith:categories:${state.locale}`, maxAge: 1000 * 60 * 60 * 24 * 7 });
    $("#hadithCategory").innerHTML = `<option value="">${escapeHtml(t("allCategories"))}</option>` + (result.data || []).map((category) => `<option value="${escapeHtml(category.id)}">${escapeHtml(category.title)} (${escapeHtml(category.hadeeths_count)})</option>`).join("");
  } catch { /* The search field remains usable even if category discovery is offline. */ }
}

async function searchHadith() {
  const phrase = $("#hadithSearch").value.trim();
  const category = $("#hadithCategory").value;
  if (phrase && phrase.length < 3) return showToast(t("searchTooShort"));
  const results = $("#hadithResults");
  results.innerHTML = `<div class="loading-state">${escapeHtml(t("loadingContent"))}</div>`;
  try {
    let data;
    if (phrase) {
      const response = await fetchJson(hadithUrl(`hadeeths/search/?phrase=${encodeURIComponent(phrase)}&language=${state.locale}`), { cacheKey: `hadith:search:${state.locale}:${phrase.toLowerCase()}`, maxAge: 1000 * 60 * 60 * 24 });
      data = response.data || [];
    } else if (category) {
      const response = await fetchJson(hadithUrl(`hadeeths/list/?language=${state.locale}&category_id=${encodeURIComponent(category)}&page=1&per_page=20`), { cacheKey: `hadith:category:${state.locale}:${category}`, maxAge: 1000 * 60 * 60 * 24 });
      data = response.data?.data || [];
    } else { return setError(results, t("hadithEmpty")); }
    if (!data.length) return setError(results, t("noMatches"));
    results.innerHTML = data.map((item) => `<article class="hadith-result" data-id="${escapeHtml(item.id)}"><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.hadith_text || item.hadeeth || t("showMore"))}</p><div class="result-actions"><span class="source-line">${escapeHtml(t("source"))}: HadeethEnc.com</span><button class="text-button hadith-detail-button" type="button">${escapeHtml(t("showMore"))}</button></div></article>`).join("");
  } catch { setError(results, t("noContent")); }
}

async function showHadithDetail(card) {
  const id = card.dataset.id;
  card.innerHTML = `<div class="loading-state">${escapeHtml(t("loadingContent"))}</div>`;
  try {
    const [englishResult, arabicResult] = await Promise.allSettled([fetchJson(hadithUrl(`hadeeths/one/?id=${id}&language=en`), { cacheKey: `hadith:${id}:en`, maxAge: 1000 * 60 * 60 * 24 * 30 }), fetchJson(hadithUrl(`hadeeths/one/?id=${id}&language=ar`), { cacheKey: `hadith:${id}:ar`, maxAge: 1000 * 60 * 60 * 24 * 30 })]);
    if (englishResult.status !== "fulfilled") throw new Error("English hadith unavailable");
    const h = englishResult.value.data; const ar = arabicResult.status === "fulfilled" ? arabicResult.value.data : null;
    card.innerHTML = `<h3>${escapeHtml(h.title)}</h3><p class="hadith-text">${escapeHtml(h.hadeeth)}</p><details class="arabic-details" open><summary>${escapeHtml(t("showArabic"))}</summary><p class="arabic-text compact" lang="ar" dir="rtl">${escapeHtml(ar?.hadeeth || h.hadeeth_ar || t("noArabic"))}</p></details><div class="explanation-block"><span class="grade-badge">${escapeHtml(h.grade || "—")}</span><p>${escapeHtml(h.explanation || "")}</p></div><div class="result-actions"><span class="source-line">${escapeHtml(t("source"))}: <a href="https://hadeethenc.com/en/home" target="_blank" rel="noreferrer">HadeethEnc.com ↗</a></span><button class="text-button hadith-back-button" type="button">${escapeHtml(t("back"))}</button></div>`;
  } catch { setError(card, t("detailError")); }
}

async function loadDuaBooks() {
  const entries = await Promise.allSettled(["en", "ar"].map((language) => fetchJson(islamHouseBookUrl(language), { cacheKey: `islamhouse:hisn:${language}:${islamHouseBookId(language)}`, maxAge: 1000 * 60 * 60 * 24 * 7 })));
  entries.forEach((entry, index) => {
    if (entry.status === "fulfilled" && entry.value.data?.attachments?.length) state.duaBooks[["en", "ar"][index]] = entry.value.data;
  });
  renderDuaBook();
  updateDuaPage(0);
}

function activeDuaBook() { return state.duaBooks[state.locale] || state.duaBooks.en || state.duaBooks.ar; }

function renderDuaBook() {
  const book = activeDuaBook();
  const attachment = book?.attachments?.[0];
  const language = state.locale === "ar" && state.duaBooks.ar ? "ar" : "en";
  const pageUrl = islamHouseBookPageUrl(language);
  const pageLink = $("#duaBookSource");
  const pdfLink = $("#duaPdfLink");
  const collectionLink = $("#duaCollectionLink");
  const fallbackLink = $("#duaBookSourceFallback");
  if (pageLink) { pageLink.href = pageUrl; pageLink.textContent = `${book?.title || t("officialBook")} ↗`; }
  if (pdfLink) { pdfLink.href = attachment?.url || pageUrl; }
  if (collectionLink) collectionLink.href = pageUrl;
  if (fallbackLink) fallbackLink.href = pageUrl;
  const title = $("#hisnBookTitle");
  if (title) title.textContent = book?.title || t("officialBook");
  const meta = $("#duaBookMeta");
  if (meta) meta.textContent = attachment ? `${attachment.extension_type || "PDF"} · ${attachment.size || ""} · ${t("freeForAll")}` : t("noContent");
  const source = $("#duaBookSourceLine");
  if (source) source.innerHTML = `${escapeHtml(t("source"))}: <a href="${escapeHtml(pageUrl)}" target="_blank" rel="noreferrer">IslamHouse.com ↗</a>`;
}

async function duaDetail(id) {
  const [englishResult, arabicResult] = await Promise.allSettled([
    fetchJson(hadithUrl(`hadeeths/one/?id=${encodeURIComponent(id)}&language=en`), { cacheKey: `dua-hadith:${id}:en`, maxAge: 1000 * 60 * 60 * 24 * 30 }),
    fetchJson(hadithUrl(`hadeeths/one/?id=${encodeURIComponent(id)}&language=ar`), { cacheKey: `dua-hadith:${id}:ar`, maxAge: 1000 * 60 * 60 * 24 * 30 }),
  ]);
  const english = englishResult.status === "fulfilled" ? englishResult.value.data : null;
  const arabic = arabicResult.status === "fulfilled" ? arabicResult.value.data : null;
  if (!english?.hadeeth) throw new Error("English dhikr/dua record unavailable");
  state.duaHadith = english;
  state.duaHadithArabic = arabic;
  renderDailyDua();
  return { english, arabic };
}

function renderDailyDua() {
  const dua = state.duaHadith;
  if (!dua) return;
  const localized = state.locale === "ar" && state.duaHadithArabic?.hadeeth ? state.duaHadithArabic : dua;
  $("#dailyDuaTitle").textContent = localized.title || dua.title;
  $("#dailyDuaContentLabel").textContent = t("localizedRecord");
  $("#dailyDuaEnglish").textContent = localized.hadeeth;
  $("#dailyDuaEnglish").setAttribute("lang", state.locale === "ar" ? "ar" : "en");
  $("#dailyDuaEnglish").setAttribute("dir", state.locale === "ar" ? "rtl" : "ltr");
  $("#dailyDuaArabic").textContent = state.duaHadithArabic?.hadeeth || dua.hadeeth_ar || t("noArabic");
  $("#dailyDuaGrade").textContent = localized.grade || dua.grade || "—";
  $("#dailyDuaExplanation").textContent = localized.explanation || dua.explanation || "";
  $("#dailyDuaSource").innerHTML = `${escapeHtml(t("source"))}: <a href="${escapeHtml(`https://hadeethenc.com/${state.locale}/home`)}" target="_blank" rel="noreferrer">HadeethEnc.com ↗</a> · ${escapeHtml(localized.attribution || localized.grade || "")}`;
  updateBookmarkButtons();
}

function renderDuaResults(items = state.duaCandidates) {
  const results = $("#duaResults");
  if (!results) return;
  const query = $("#duaSearch")?.value.trim().toLowerCase() || "";
  const filtered = items.filter((item) => !query || `${item.title} ${item.hadith_text || ""}`.toLowerCase().includes(query));
  results.innerHTML = filtered.length ? filtered.map((item) => `<article class="hadith-result dua-result" data-id="${escapeHtml(item.id)}"><h3>${escapeHtml(item.title)}</h3><div class="result-actions"><span class="source-line">${escapeHtml(t("source"))}: HadeethEnc.com</span><button class="text-button dua-detail-button" type="button">${escapeHtml(t("showMore"))}</button></div></article>`).join("") : `<div class="empty-state">${escapeHtml(t("noMatches"))}</div>`;
}

async function loadDuaLibrary() {
  const results = $("#duaResults");
  if (results) results.innerHTML = `<div class="loading-state">${escapeHtml(t("loadingContent"))}</div>`;
  try {
    const response = await fetchJson(hadithUrl(`hadeeths/list/?language=${state.locale}&category_id=268&page=1&per_page=50`), { cacheKey: `dua-hadith:list:${state.locale}:268`, maxAge: 1000 * 60 * 60 * 24 });
    state.duaCandidates = response.data?.data || [];
    if ($("#duaRecordCount")) $("#duaRecordCount").textContent = String(response.data?.meta?.total_items || state.duaCandidates.length || "—");
    if (!state.duaCandidates.length) throw new Error("No official dhikr/dua records");
    const daily = state.duaCandidates[(currentDay() - 1) % state.duaCandidates.length];
    await duaDetail(daily.id);
    renderDuaResults();
  } catch { if (results) setError(results, t("noContent")); setError($("#dailyDuaEnglish"), t("noContent")); }
}

async function showDuaDetail(card) {
  const id = card.dataset.id;
  card.innerHTML = `<div class="loading-state">${escapeHtml(t("loadingContent"))}</div>`;
  try {
    const { english, arabic } = await duaDetail(id);
    card.innerHTML = `<h3>${escapeHtml(english.title)}</h3><p class="hadith-text">${escapeHtml(english.hadeeth)}</p><details class="arabic-details" open><summary>${escapeHtml(t("showArabic"))}</summary><p class="arabic-text compact" lang="ar" dir="rtl">${escapeHtml(arabic?.hadeeth || english.hadeeth_ar || t("noArabic"))}</p></details><div class="explanation-block"><span class="grade-badge">${escapeHtml(english.grade || "—")}</span><p>${escapeHtml(english.explanation || "")}</p></div><div class="result-actions"><span class="source-line">${escapeHtml(t("source"))}: <a href="https://hadeethenc.com/${state.locale}/home" target="_blank" rel="noreferrer">HadeethEnc.com ↗</a></span><button class="text-button dua-back-button" type="button">${escapeHtml(t("back"))}</button></div>`;
  } catch { setError(card, t("detailError")); }
}

function renderHabits() {
  const labels = state.locale === "ar" ? ["الفجر", "الظهر", "العصر", "المغرب", "العشاء", "قراءة القرآن"] : ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha", "Quran reading"];
  const key = `ramadan-london:habits:${localDateKey()}`;
  const values = localStorageJson(key, {});
  $("#habitList").innerHTML = labels.map((label, index) => `<label class="habit-row ${values[index] ? "is-done" : ""}"><input type="checkbox" data-habit="${index}" ${values[index] ? "checked" : ""} /><span>${escapeHtml(label)}</span></label>`).join("");
  const complete = Object.values(values).filter(Boolean).length;
  const percent = safePercentage(complete, labels.length);
  $("#progressValue").textContent = `${percent}%`;
  $("#progressRing").style.background = `conic-gradient(var(--gold) ${percent * 3.6}deg, var(--mint) 0deg)`;
  $("#progressRing").setAttribute("aria-label", `${percent}% complete`);
}

function updateHabit(index, checked) {
  const key = `ramadan-london:habits:${localDateKey()}`; const values = localStorageJson(key, {}); values[index] = checked; saveJson(key, values); renderHabits();
}

function persistReadingProgress() { saveJson("ramadan-london:quran-read", [...state.readingProgress]); }

function renderReadingProgress() {
  const count = state.readingProgress.size;
  const percent = readingPercentage(count);
  const text = $("#readingProgressText");
  const bar = $("#readingProgressBar");
  if (text) text.textContent = `${count.toLocaleString(state.locale === "ar" ? "ar-GB" : "en-GB")} / ${TOTAL_QURAN_AYAHS.toLocaleString(state.locale === "ar" ? "ar-GB" : "en-GB")} ${t("readCount")}`;
  if (bar) bar.style.width = `${percent}%`;
}

function toggleAyahRead(key) {
  if (state.readingProgress.has(key)) state.readingProgress.delete(key); else state.readingProgress.add(key);
  persistReadingProgress();
  renderReadingProgress();
  renderAyahs();
}

function bookmarkPayload(type) {
  if (type === "quran" && state.quran) return { id: `quran:${state.quran.meta.key}:${state.quran.coordinate.surah}:${state.quran.coordinate.ayah}`, type, title: `Quran ${state.quran.coordinate.surah}:${state.quran.coordinate.ayah}`, detail: `${state.quran.translation}\n${state.quran.meta.title} · v${state.quran.meta.version || "—"}`, source: "QuranEnc.com", href: state.quran.meta.sourcePage || "https://quranenc.com/en/home/api" };
  if (type === "hadith" && state.hadith) return { id: `hadith:${state.hadith.id || state.hadith.title}`, type, title: state.hadith.title, detail: state.hadith.hadeeth, source: "HadeethEnc.com", href: "https://hadeethenc.com/en/home" };
  if (type === "dua" && state.duaHadith) return { id: `dua-hadith:${state.duaHadith.id}`, type, title: state.duaHadith.title, detail: `${state.duaHadith.hadeeth}\n${state.duaHadith.explanation || ""}\nGrade: ${state.duaHadith.grade || "—"}`, source: "HadeethEnc.com", href: hadithCategoryUrl(state.locale) };
  if (type === "hisn") { const book = activeDuaBook(); return book ? { id: `hisn:${state.locale}:${state.duaPage}`, type, title: `${book.title} · page ${state.duaPage}`, detail: t("hisnReaderIntro"), source: "IslamHouse.com", href: islamHouseBookPageUrl(state.locale) } : null; }
  return null;
}

function updateBookmarkButtons() {
  $$(".bookmark-button").forEach((button) => {
    const payload = bookmarkPayload(button.dataset.bookmarkType);
    const saved = payload && state.bookmarks.some((item) => item.id === payload.id);
    button.classList.toggle("is-saved", Boolean(saved));
    button.textContent = saved ? "♥" : "♡";
    button.setAttribute("aria-pressed", String(Boolean(saved)));
  });
}

function renderBookmarks() {
  const target = $("#savedItems");
  if (!target) return;
  const allowedHosts = ["quranenc.com", "hadeethenc.com", "islamhouse.com", "d1.islamhouse.com"];
  const safeLink = (value) => { try { const url = new URL(value); return url.protocol === "https:" && allowedHosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`)) ? url.href : null; } catch { return null; } };
  target.innerHTML = state.bookmarks.length ? state.bookmarks.slice().reverse().map((item) => { const href = safeLink(item.href); const source = href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noreferrer">${escapeHtml(item.source)} ↗</a>` : escapeHtml(item.source); return `<article class="saved-item"><div><strong>${escapeHtml(item.title)}</strong><p>${escapeHtml(item.detail || "")}</p><small>${escapeHtml(t("source"))}: ${source}</small></div><button class="text-button remove-bookmark-button" type="button" data-remove-bookmark="${escapeHtml(item.id)}">${escapeHtml(t("remove"))}</button></article>`; }).join("") : `<div class="empty-state">${escapeHtml(t("savedEmpty"))}</div>`;
}

function toggleBookmark(type) {
  const payload = bookmarkPayload(type);
  if (!payload) return showToast(t("noContent"));
  const existing = state.bookmarks.findIndex((item) => item.id === payload.id);
  if (existing >= 0) state.bookmarks.splice(existing, 1); else state.bookmarks.push({ ...payload, savedAt: Date.now() });
  saveJson("ramadan-london:bookmarks", state.bookmarks);
  updateBookmarkButtons();
  renderBookmarks();
}

async function shareContent(type) {
  let title = "Ramadan London 2027"; let text = "";
  if (type === "quran" && state.quran) { title = `Quran ${state.quran.coordinate.surah}:${state.quran.coordinate.ayah}`; text = `Original Arabic Quran:\n${state.quran.arabic_text}\n\n${translationLabel()}:\n${state.quran.translation}\n\nSource: QuranEnc.com · ${state.quran.meta.title} · version ${state.quran.meta.version || "—"}`; }
  if (type === "hadith" && state.hadith) { title = state.hadith.title; text = `${state.hadith.hadeeth}\n\n${state.hadith.explanation || ""}\n\nGrade: ${state.hadith.grade || "—"}\nSource: HadeethEnc.com`; }
  if (type === "dua" && state.duaHadith) { title = state.duaHadith.title; text = `${state.duaHadith.hadeeth}\n\n${state.duaHadith.explanation || ""}\n\nGrade: ${state.duaHadith.grade || "—"}\nSource: HadeethEnc.com · ${hadithCategoryUrl(state.locale)}`; }
  if (type === "hisn") { const book = activeDuaBook(); title = book?.title || "Hisn al-Muslim"; text = `${book?.title || "Hisn al-Muslim"} · official page ${state.duaPage}\nSource: IslamHouse.com · ${islamHouseBookPageUrl(state.locale)}`; }
  if (!text) return showToast(t("noContent"));
  try { if (navigator.share) { await navigator.share({ title, text }); showToast(t("shared")); } else if (navigator.clipboard) { await navigator.clipboard.writeText(text); showToast(t("copied")); } else showToast(t("shareUnavailable")); } catch { /* User cancelled the share sheet. */ }
}

function updateDuaPage(delta = 0, explicitPage = null) {
  const page = explicitPage === null ? state.duaPage + delta : Number(explicitPage);
  state.duaPage = Math.min(999, Math.max(1, Number.isFinite(page) ? page : 1));
  const input = $("#duaPageInput");
  if (input) input.value = String(state.duaPage);
  const attachment = activeDuaBook()?.attachments?.[0];
  if ($("#duaFrame") && attachment?.url) $("#duaFrame").src = `${attachment.url}#page=${state.duaPage}`;
  updateBookmarkButtons();
}

function reportPayload(type = "quran") {
  if (type === "quran" && state.quran) return { reference: `Quran ${state.quran.coordinate.surah}:${state.quran.coordinate.ayah}`, source: "QuranEnc.com", version: `${state.quran.meta.title} · ${state.quran.meta.version || "—"}`, excerpt: `${state.quran.arabic_text}\n${state.quran.translation}`, href: state.quran.meta.sourcePage || "https://quranenc.com/en/home/api" };
  if (type === "hadith" && state.hadith) return { reference: `${state.hadith.title} · ID ${state.hadith.id || "—"}`, source: "HadeethEnc.com", version: state.hadith.grade || "Not supplied", excerpt: state.hadith.hadeeth, href: "https://hadeethenc.com/en/home" };
  if (type === "dua" && state.duaHadith) return { reference: `${state.duaHadith.title} · ID ${state.duaHadith.id || "—"}`, source: "HadeethEnc.com · category 268", version: state.duaHadith.grade || "Not supplied", excerpt: state.duaHadith.hadeeth, href: hadithCategoryUrl(state.locale) };
  if (type === "hisn") { const book = activeDuaBook(); return { reference: `${book?.title || "Hisn al-Muslim"} · page ${state.duaPage}`, source: "IslamHouse.com", version: book?.updated_at || "Not supplied", excerpt: "Official Hisn al-Muslim publication viewer", href: islamHouseBookPageUrl(state.locale) }; }
  return { reference: "Ramadan London source content", source: "Ramadan London", version: "Not supplied", excerpt: "" , href: "https://ramadanlondon.netlify.app/" };
}

function openReportDialog(type = "quran") {
  const dialog = $("#reportDialog");
  if (!dialog) return;
  const payload = reportPayload(type);
  $("#reportReference").value = payload.reference;
  $("#reportSource").value = payload.source;
  $("#reportVersion").value = payload.version;
  $("#reportDetails").value = "";
  $("#reportPreview").hidden = true;
  $("#sendReportButton").hidden = true;
  dialog.dataset.href = payload.href;
  dialog.dataset.excerpt = payload.excerpt;
  dialog.showModal();
}

function reviewReport(event) {
  event.preventDefault();
  const details = $("#reportDetails").value.trim();
  if (!details) return showToast(t("reportRequired"));
  const payload = [
    `${t("reportReference")}: ${$("#reportReference").value.trim()}`,
    `${t("reportSource")}: ${$("#reportSource").value.trim()}`,
    `${t("reportVersion")}: ${$("#reportVersion").value.trim() || "Not supplied"}`,
    `Official URL: ${$("#reportDialog").dataset.href || "https://ramadanlondon.netlify.app/"}`,
    `Reported issue: ${details}`,
    `Displayed excerpt/reference: ${$("#reportDialog").dataset.excerpt || "Not available"}`,
  ].join("\n");
  $("#reportPreviewText").textContent = payload;
  $("#reportPreview").hidden = false;
  $("#sendReportButton").hidden = false;
}

function sendReport() {
  const subject = encodeURIComponent(`Ramadan London source report · ${$("#reportReference").value.trim()}`);
  const body = encodeURIComponent($("#reportPreviewText").textContent);
  window.location.href = `mailto:admin@islamhouse.com?subject=${subject}&body=${body}`;
}

function updateConnectionStatus(offline = null) {
  const bar = $("#offlineBar");
  if (!bar) return;
  const isOffline = offline === null ? !navigator.onLine : offline;
  bar.hidden = !isOffline;
}

function initNavigation() {
  const menu = $("#mobileNav"); $("#menuButton").addEventListener("click", () => { const open = menu.hidden; menu.hidden = !open; $("#menuButton").setAttribute("aria-expanded", String(open)); });
  $$('[data-nav]').forEach((link) => link.addEventListener("click", () => { menu.hidden = true; $("#menuButton").setAttribute("aria-expanded", "false"); }));
  const observer = new IntersectionObserver((entries) => entries.forEach((entry) => { if (entry.isIntersecting) $$(`[data-nav="${entry.target.id}"]`).forEach((link) => link.classList.add("active")); }), { rootMargin: "-20% 0px -70%" });
  ["dashboard", "quran", "hadith", "duas"].forEach((id) => { const section = document.getElementById(id); if (section) observer.observe(section); });
}

function initEvents() {
  $("#languageButton").addEventListener("click", async () => { state.locale = state.locale === "en" ? "ar" : "en"; localStorage.setItem("ramadan-london:locale", state.locale); const duaSearch = $("#duaSearch"); if (duaSearch) duaSearch.value = ""; applyTranslations(); renderDuaBook(); updateDuaPage(0); await Promise.all([loadDailyHadith(), loadHadithCategories(), loadDuaLibrary()]); });
  $("#themeButton").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; localStorage.setItem("ramadan-london:theme", state.theme); applyTranslations(); });
  $("#refreshPrayerButton").addEventListener("click", () => loadPrayer(localDateKey()));
  $("#prayerMethod").addEventListener("change", async (event) => { state.prayerSource = event.target.value; const selected = selectedPrayerSource(); if (selected.type === "calculated") state.prayerMethod = selected.method; localStorage.setItem("ramadan-london:prayer-source", state.prayerSource); localStorage.setItem("ramadan-london:prayer-method", String(state.prayerMethod)); renderPrayerMethods(); await Promise.all([loadPrayer(), loadCalendar()]); });
  $("#calendarLength").addEventListener("change", async (event) => { state.ramadanDays = validRamadanDays(event.target.value); localStorage.setItem("ramadan-london:ramadan-days", String(state.ramadanDays)); await loadCalendar(); });
  $("#downloadCalendarButton")?.addEventListener("click", downloadCalendar);
  $("#resetTrackerButton").addEventListener("click", () => { localStorage.removeItem(`ramadan-london:habits:${localDateKey()}`); renderHabits(); showToast(t("resetDone")); });
  $("#habitList").addEventListener("change", (event) => { if (event.target.matches("[data-habit]")) updateHabit(event.target.dataset.habit, event.target.checked); });
  $$(".bookmark-button").forEach((button) => button.addEventListener("click", () => toggleBookmark(button.dataset.bookmarkType)));
  $("#savedItems").addEventListener("click", (event) => { const button = event.target.closest("[data-remove-bookmark]"); if (!button) return; state.bookmarks = state.bookmarks.filter((item) => item.id !== button.dataset.removeBookmark); saveJson("ramadan-london:bookmarks", state.bookmarks); renderBookmarks(); updateBookmarkButtons(); });
  $$('[data-share]').forEach((button) => button.addEventListener("click", () => shareContent(button.dataset.share)));
  $("#duaPrevious").addEventListener("click", () => updateDuaPage(-1)); $("#duaNext").addEventListener("click", () => updateDuaPage(1)); $("#duaPageInput").addEventListener("change", (event) => updateDuaPage(0, event.target.value)); $("#duaPageInput").addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); updateDuaPage(0, event.target.value); event.target.blur(); } });
  $("#loadSurahButton").addEventListener("click", loadSurah); $("#translationSelect").addEventListener("change", async (event) => { state.selectedTranslation = event.target.value; await loadQuranDaily(); await loadSurah(); }); $("#quranSearch").addEventListener("input", renderAyahs);
  $("#ayahList").addEventListener("click", (event) => { if (event.target.closest(".load-more-button")) { state.quranVisibleCount += 60; renderAyahs(); return; } const button = event.target.closest(".mark-ayah-button"); if (button) toggleAyahRead(button.closest(".ayah-row").dataset.ayahKey); });
  $("#loadHadithButton").addEventListener("click", searchHadith); $("#hadithSearch").addEventListener("keydown", (event) => { if (event.key === "Enter") searchHadith(); }); $("#hadithResults").addEventListener("click", (event) => { const button = event.target.closest(".hadith-detail-button"); if (button) showHadithDetail(button.closest(".hadith-result")); if (event.target.closest(".hadith-back-button")) searchHadith(); });
  $("#duaSearch").addEventListener("input", () => renderDuaResults()); $("#duaResults").addEventListener("click", (event) => { const button = event.target.closest(".dua-detail-button"); if (button) showDuaDetail(button.closest(".dua-result")); if (event.target.closest(".dua-back-button")) renderDuaResults(); });
  $("#enableRemindersButton").addEventListener("click", enableReminders);
  $("#reportForm")?.addEventListener("submit", reviewReport);
  $("#sendReportButton")?.addEventListener("click", sendReport);
  $("#closeReportButton")?.addEventListener("click", () => $("#reportDialog")?.close());
  $$('[data-report]').forEach((button) => button.addEventListener("click", () => openReportDialog(button.dataset.report)));
  $("#installButton").addEventListener("click", installApp);
  window.addEventListener("beforeinstallprompt", (event) => { event.preventDefault(); state.installPrompt = event; renderInstallButton(); });
  window.addEventListener("appinstalled", () => { state.installPrompt = null; renderInstallButton(); showToast(t("installed")); });
  window.addEventListener("ramadan:cache-fallback", () => updateConnectionStatus(!navigator.onLine));
  window.addEventListener("online", () => { updateConnectionStatus(false); showToast(t("onlineNotice")); }); window.addEventListener("offline", () => { updateConnectionStatus(true); });
}

async function init() {
  applyTranslations(); renderDate(); populateSurahs(); initNavigation(); initEvents(); updateBookmarkButtons(); renderReminders(); renderInstallButton();
  const calendarLength = $("#calendarLength"); if (calendarLength) calendarLength.value = String(state.ramadanDays);
  state.countdownTimer = setInterval(() => { renderDate(); updateCountdown(); }, 1000);
  await Promise.all([loadPrayer(), loadCalendar(), loadTranslations(), loadDailyHadith(), loadHadithCategories(), loadDuaBooks(), loadDuaLibrary()]);
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) navigator.serviceWorker.register("sw.js").catch(() => {});
}

init();
