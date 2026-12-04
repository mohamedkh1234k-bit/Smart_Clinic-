/* عيادة شفاء الذكية — script.js
   نسخة JavaScript خالص: من غير React ولا مكتبات ولا خطوة بناء.
   يشتغل بفتح index.html مباشرة في المتصفح، وبرضه على GitHub Pages.
   الشات الذكي (الجزء 7) بيشتغل أوفلاين تماماً: بيعيد استخدام
   triage() و SPECIALTIES، من غير API key ولا Backend.
   الجزء 8 (v2): وضع Gemini الاختياري — الزائر يدخل مفتاحه بنفسه
   (بيتحفظ في localStorage في متصفحه بس، ومش موجود في أي ملف هنا).
   من غير مفتاح، أو لو المفتاح غلط / الشبكة وقعت، الشات بيرجع
   تلقائياً للوضع الأوفلاين بتاع الجزء 7 من غير ما يبوظ. */

/* ============================================================
   الجزء 1: البيانات (Data)
   كل اللي تحت ده ثوابت: التخصصات، الكلمات المفتاحية لكل تخصص،
   والدكاترة ومواعيدهم. في مشروع حقيقي دي بتيجي من قاعدة بيانات.
   ملحوظة: اتضافت كلمتين بس لتخصص الباطنة ("بطن"، "صداع") لأن
   المرضى بيقولوهم كتير، و triage() نفسها متغيرتش.
============================================================ */
const SPECIALTIES = [
  {
    id: "internal",
    name: "باطنة",
    icon: "🩺",
    keywords: ["معده", "معدة", "بطن", "قئ", "قيء", "اسهال", "إسهال", "مغص", "حرقان", "حموضه", "حموضة", "امساك", "إمساك", "كبد", "غدد", "سكر", "ضغط", "صداع", "دوخه", "دوخة"],
    doctors: [
      { name: "د. أحمد سمير", days: ["السبت", "الاثنين", "الأربعاء"], slots: ["10:00", "11:00", "12:00", "13:00"] },
      { name: "د. منى عبد الرحمن", days: ["الأحد", "الثلاثاء", "الخميس"], slots: ["12:00", "13:00", "14:00", "15:00"] },
    ],
  },
  {
    id: "dental",
    name: "أسنان",
    icon: "🦷",
    keywords: ["سنه", "سنة", "ضرس", "اسنان", "أسنان", "لثه", "لثة", "تسوس", "خلع", "حشو", "تنضيف", "تنظيف"],
    doctors: [
      { name: "د. كريم فؤاد", days: ["السبت", "الأحد", "الثلاثاء"], slots: ["10:00", "11:00", "12:00"] },
      { name: "د. سارة محمد", days: ["الاثنين", "الأربعاء", "الخميس"], slots: ["13:00", "14:00", "15:00", "16:00"] },
    ],
  },
  {
    id: "eye",
    name: "عيون",
    icon: "👁️",
    keywords: ["عين", "عيون", "نظر", "رؤيه", "رؤية", "زغلله", "زغللة", "نضاره", "نظارة", "احمرار", "دموع"],
    doctors: [
      { name: "د. هيثم الشريف", days: ["السبت", "الاثنين"], slots: ["11:00", "12:00", "13:00"] },
      { name: "د. رانيا عادل", days: ["الأحد", "الأربعاء"], slots: ["12:00", "13:00", "14:00"] },
    ],
  },
  {
    id: "ortho",
    name: "عظام",
    icon: "🦴",
    keywords: ["عظم", "عظام", "كسر", "شرخ", "مفصل", "مفاصل", "ركبه", "ركبة", "ظهر", "رقبه", "رقبة", "كتف", "قدم", "رباط", "غضروف"],
    doctors: [
      { name: "د. تامر حسن", days: ["السبت", "الثلاثاء", "الخميس"], slots: ["10:00", "11:00", "12:00"] },
      { name: "د. دينا مصطفى", days: ["الأحد", "الاثنين", "الأربعاء"], slots: ["13:00", "14:00", "15:00"] },
    ],
  },
  {
    id: "peds",
    name: "أطفال",
    icon: "🧒",
    keywords: ["طفل", "اطفال", "أطفال", "رضيع", "بيبي", "ابني", "بنتي", "تطعيم", "حراره", "حمى", "سخونيه", "سخونية", "سخن"],
    doctors: [
      { name: "د. وليد ناصر", days: ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"], slots: ["10:00", "11:00", "12:00", "13:00"] },
    ],
  },
  {
    id: "skin",
    name: "جلدية",
    icon: "🧴",
    keywords: ["جلد", "جلديه", "جلدية", "حبوب", "طفح", "حكه", "حكة", "شعر", "صلع", "اكزيما", "إكزيما", "حساسيه", "حساسية"],
    doctors: [
      { name: "د. ياسمين فتحي", days: ["الأحد", "الثلاثاء", "الخميس"], slots: ["11:00", "12:00", "13:00", "14:00"] },
    ],
  },
  {
    id: "ent",
    name: "أنف وأذن",
    icon: "👂",
    keywords: ["ودان", "أذن", "اذن", "انف", "أنف", "حلق", "لوز", "زكام", "برد", "كحه", "كحة", "صوت", "جيوب"],
    doctors: [
      { name: "د. عمرو سيد", days: ["السبت", "الاثنين", "الأربعاء"], slots: ["12:00", "13:00", "14:00"] },
    ],
  },
  {
    id: "cardio",
    name: "قلب",
    icon: "❤️",
    keywords: ["قلب", "خفقان", "ضغط", "صدر", "ذبحه", "ذبحة", "نبض", "شرايين", "كوليسترول"],
    doctors: [
      { name: "د. شريف الجندي", days: ["الأحد", "الثلاثاء"], slots: ["10:00", "11:00", "12:00"] },
    ],
  },
];

const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"];

/* ============================================================
   الجزء 2: الذكاء الأول — مساعد الفرز (Triage)
   الفكرة: بنقارن كلمات المريض بقاموس كل تخصص، وكل كلمة متطابقة
   بتدّي نقطة. النسبة = نقاط التخصص / مجموع كل النقاط.
   ده نفس مبدأ الـ keyword classifier، وفي نسخة متقدمة ممكن
   نستبدله بموديل ML متدرب على جمل حقيقية.
   (الدالة دي زي ما هي بالظبط من النسخة الأصلية — الشات بيستخدمها
   من غير ما يعدّل فيها، بعد ما يطبّع الكلام في normalizeChatText)
============================================================ */
function triage(symptomsText) {
  const text = symptomsText.toLowerCase();
  const scores = SPECIALTIES.map((sp) => {
    let score = 0;
    const matched = [];
    sp.keywords.forEach((kw) => {
      if (text.includes(kw)) { score += 1; matched.push(kw); }
    });
    return { sp, score, matched };
  });
  const total = scores.reduce((s, x) => s + x.score, 0);
  if (total === 0) return null; // مفيش كلمة معروفة
  const ranked = scores
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => ({ sp: x.sp, score: x.score, matched: x.matched, pct: Math.round((x.score / total) * 100) }));
  return ranked; // أول عنصر هو التخصص المرشح
}

/* ============================================================
   الجزء 3: الذكاء التاني — اقتراح الموعد الأفضل
   الفكرة: load balancing بسيط. بنعد الحجوزات الموجودة في كل
   ميعاد، ونقترح أقل ميعاد زحمة عشان العيادة متتكدسش في وقت واحد.
============================================================ */
function suggestSlot(appointments, doctor, day) {
  const counts = doctor.slots.map((slot) => {
    const n = appointments.filter(
      (a) => a.doctor === doctor.name && a.day === day && a.slot === slot
    ).length;
    return { slot, n };
  });
  counts.sort((a, b) => a.n - b.n);
  return counts[0]; // أقل ميعاد فيه حجوزات
}

/* ============================================================
   الجزء 4: التخزين (localStorage)
   الحجوزات بتتحفظ في المتصفح، فلو قفلت وفتحت تاني هتلاقيها.
============================================================ */
const STORAGE_KEY = "smart-clinic-appointments";
function loadAppointments() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
  catch { return []; }
}
function saveAppointments() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
}

/* ============================================================
   الجزء 5: حالة التطبيق والعناصر (State + DOM)
============================================================ */
let appointments = loadAppointments();
let prefillSpecialty = "";
// تعبئة مسبقة من الشات: الدكتور + اليوم + الميعاد (بتتفضّى بعد أول استخدام)
let prefillDoctorName = "";
let prefillDay = "";
let prefillSlot = "";

const $ = (id) => document.getElementById(id);
const screens = { triage: $("screen-triage"), chat: $("screen-chat"), book: $("screen-book"), board: $("screen-board") };
const tabButtons = { triage: $("tab-triage"), chat: $("tab-chat"), book: $("tab-book"), board: $("tab-board") };

function showTab(tab) {
  Object.keys(screens).forEach((k) => { screens[k].hidden = k !== tab; });
  Object.keys(tabButtons).forEach((k) => { tabButtons[k].classList.toggle("active", k === tab); });
  if (tab === "book") resetBookingForm();
  if (tab === "board") renderBoard();
  if (tab === "chat") startChatIfNeeded();
}

/* ============================================================
   شاشة المساعد الذكي
============================================================ */
function renderTriageResult(result) {
  const box = $("triage-result");
  box.innerHTML = "";
  box.className = "triage-result";

  if (result === null) {
    const p = document.createElement("p");
    p.className = "warn";
    p.textContent = "مش قادر أحدد التخصص من الكلام ده. جرّب توصف أكتر (مكان الألم، نوعه).";
    box.appendChild(p);
    return;
  }
  if (!result || result.length === 0) return;

  const top = result[0];
  const h3 = document.createElement("h3");
  h3.textContent = "الترشيح: " + top.sp.icon + " " + top.sp.name;
  box.appendChild(h3);

  const why = document.createElement("p");
  why.className = "muted";
  why.textContent = "الكلمات اللي بنى عليها قراره: " + top.matched.join("، ");
  box.appendChild(why);

  // شريط نسبة الثقة لكل تخصص (أول ٣)
  result.slice(0, 3).forEach((r) => {
    const row = document.createElement("div");
    row.className = "conf-row" + (r === top ? " highlight" : "");

    const label = document.createElement("span");
    label.className = "conf-label";
    label.textContent = r.sp.name;

    const track = document.createElement("div");
    track.className = "conf-track";
    const fill = document.createElement("div");
    fill.className = "conf-fill";
    fill.style.width = r.pct + "%";
    track.appendChild(fill);

    const pct = document.createElement("span");
    pct.className = "conf-pct";
    pct.textContent = r.pct + "%";

    row.appendChild(label);
    row.appendChild(track);
    row.appendChild(pct);
    box.appendChild(row);
  });

  const btn = document.createElement("button");
  btn.className = "primary";
  btn.type = "button";
  btn.textContent = "احجز في " + top.sp.name + " ←";
  btn.addEventListener("click", () => {
    prefillSpecialty = top.sp.id;
    showTab("book");
  });
  box.appendChild(btn);
}

/* ============================================================
   شاشة الحجز
============================================================ */
const bookForm = { spId: "", doctorName: "", day: "", slot: "" };

function fillSelect(sel, placeholder, options) {
  sel.innerHTML = "";
  const first = document.createElement("option");
  first.value = "";
  first.textContent = placeholder;
  sel.appendChild(first);
  options.forEach((opt) => {
    const o = document.createElement("option");
    o.value = opt.value;
    o.textContent = opt.label;
    sel.appendChild(o);
  });
}

function resetBookingForm() {
  bookForm.spId = prefillSpecialty || "";
  // التعبئة المسبقة من الشات (دكتور/يوم/ميعاد) — بتتطبق مرة واحدة بس
  bookForm.doctorName = prefillDoctorName || "";
  bookForm.day = prefillDay || "";
  bookForm.slot = prefillSlot || "";
  $("book-name").value = "";

  fillSelect($("book-specialty"), "اختار التخصص",
    SPECIALTIES.map((s) => ({ value: s.id, label: s.icon + " " + s.name })));
  $("book-specialty").value = bookForm.spId;

  renderDoctorSelect();
  renderBooking();
  // فضّي تعبئة الدكتور/اليوم/الميعاد عشان متلزقش لو رجع لتبويب الحجز يدوياً
  prefillDoctorName = "";
  prefillDay = "";
  prefillSlot = "";
}

function currentSpecialty() { return SPECIALTIES.find((s) => s.id === bookForm.spId); }
function currentDoctor() {
  const sp = currentSpecialty();
  return sp && sp.doctors.find((d) => d.name === bookForm.doctorName);
}

function renderDoctorSelect() {
  const sp = currentSpecialty();
  const sel = $("book-doctor");
  if (!sp) { sel.hidden = true; return; }
  fillSelect(sel, "اختار الدكتور", sp.doctors.map((d) => ({ value: d.name, label: d.name })));
  sel.value = bookForm.doctorName;
  sel.hidden = false;
}

function renderDaySelect() {
  const doctor = currentDoctor();
  const sel = $("book-day");
  if (!doctor) { sel.hidden = true; return; }
  fillSelect(sel, "اختار اليوم", DAYS.filter((d) => doctor.days.includes(d)).map((d) => ({ value: d, label: d })));
  sel.value = bookForm.day;
  sel.hidden = false;
}

function renderSlots() {
  const doctor = currentDoctor();
  const wrap = $("book-slots-wrap");
  const list = $("book-slots");
  const hint = $("book-suggestion");
  list.innerHTML = "";
  hint.hidden = true;
  if (!doctor || !bookForm.day) { wrap.hidden = true; return; }

  wrap.hidden = false;
  $("book-slots-title").textContent = "المواعيد المتاحة يوم " + bookForm.day + ":";
  const suggested = suggestSlot(appointments, doctor, bookForm.day);

  doctor.slots.forEach((s) => {
    const taken = appointments.filter(
      (a) => a.doctor === doctor.name && a.day === bookForm.day && a.slot === s
    ).length;
    const isSuggested = suggested && suggested.slot === s;

    const b = document.createElement("button");
    b.type = "button";
    b.className = "slot" + (bookForm.slot === s ? " chosen" : "") + (isSuggested ? " suggested" : "");
    b.textContent = s;
    if (isSuggested) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = "✨ الأفضل";
      b.appendChild(tag);
    }
    if (taken > 0) {
      const tag = document.createElement("span");
      tag.className = "tag busy";
      tag.textContent = taken + " محجوز";
      b.appendChild(tag);
    }
    b.addEventListener("click", () => { bookForm.slot = s; renderSlots(); updateSubmit(); });
    list.appendChild(b);
  });

  if (suggested) {
    hint.textContent = "✨ النظام رشح " + suggested.slot + " لأنها أقل فترة زحمة (اقتراح ذكي).";
    hint.hidden = false;
  }
}

function renderBooking() {
  renderDaySelect();
  renderSlots();
  updateSubmit();
}

function updateSubmit() {
  const ok = $("book-name").value.trim() && currentSpecialty() && currentDoctor() && bookForm.day && bookForm.slot;
  $("book-submit").disabled = !ok;
}

function submitBooking() {
  const sp = currentSpecialty();
  const doctor = currentDoctor();
  const name = $("book-name").value.trim();
  if (!name || !sp || !doctor || !bookForm.day || !bookForm.slot) return;

  appointments.push({
    id: Date.now(),
    patient: name,
    specialty: sp.name,
    icon: sp.icon,
    doctor: doctor.name,
    day: bookForm.day,
    slot: bookForm.slot,
    queue: appointments.filter(
      (a) => a.doctor === doctor.name && a.day === bookForm.day && a.slot === bookForm.slot
    ).length + 1,
  });
  saveAppointments();
  showTab("board");
}

/* ============================================================
   الجزء 6: اللوحة — رسم بياني بالـ CSS + قائمة الحجوزات
============================================================ */
function renderBoard() {
  // رسم زحمة الأسبوع
  const perDay = DAYS.map((d) => ({ day: d, n: appointments.filter((a) => a.day === d).length }));
  const max = Math.max(1, ...perDay.map((x) => x.n));
  const chart = $("board-chart");
  chart.innerHTML = "";
  perDay.forEach((x) => {
    const col = document.createElement("div");
    col.className = "bar-col";

    const num = document.createElement("span");
    num.className = "bar-num";
    num.textContent = x.n;

    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = (x.n / max) * 100 + "%";

    const label = document.createElement("span");
    label.className = "bar-label";
    label.textContent = x.day;

    col.appendChild(num);
    col.appendChild(bar);
    col.appendChild(label);
    chart.appendChild(col);
  });

  // قائمة الحجوزات
  $("board-count").textContent = "📋 الحجوزات (" + appointments.length + ")";
  const list = $("board-list");
  list.innerHTML = "";
  if (appointments.length === 0) {
    const p = document.createElement("p");
    p.className = "muted";
    p.textContent = "مفيش حجوزات لسه.";
    list.appendChild(p);
    return;
  }
  appointments.forEach((a) => {
    const row = document.createElement("div");
    row.className = "appt";

    const icon = document.createElement("span");
    icon.className = "appt-icon";
    icon.textContent = a.icon;

    const body = document.createElement("div");
    body.className = "appt-body";
    const strong = document.createElement("strong");
    strong.textContent = a.patient;
    body.appendChild(strong);
    body.appendChild(document.createTextNode(" — " + a.specialty + " مع " + a.doctor));
    const meta = document.createElement("div");
    meta.className = "muted";
    meta.textContent = a.day + " الساعة " + a.slot + " · دورك رقم " + a.queue +
      " في الفترة دي · وقت انتظار متوقع ~" + (a.queue - 1) * 15 + " دقيقة";
    body.appendChild(meta);

    const cancel = document.createElement("button");
    cancel.className = "danger";
    cancel.type = "button";
    cancel.textContent = "إلغاء";
    cancel.addEventListener("click", () => {
      appointments = appointments.filter((x) => x.id !== a.id);
      saveAppointments();
      renderBoard();
    });

    row.appendChild(icon);
    row.appendChild(body);
    row.appendChild(cancel);
    list.appendChild(row);
  });
}

/* ============================================================
   الجزء 7: الشات الذكي — محادثة توصل لأفضل دكتور
   بيشتغل أوفلاين 100%: بيعيد استخدام triage() و SPECIALTIES
   و suggestSlot() و localStorage. مفيش أي طلب شبكة ولا API key.
   خطوات المحادثة (state machine):
     greeting -> ask symptoms -> follow-ups (بحد أقصى 3) -> route
   ولو مفيش كلمات متطابقة -> clarify (أسئلة توضيحية + اختيارات)
   ولو في علامة خطر -> emergency فوراً (إسعاف 123)، مش حجز عادي.
============================================================ */

/* --- تطبيع الكلام قبل الفرز: إنجليزي + عامية مصرية -> كلمات triage يعرفها --- */
const EN_TO_AR = {
  tooth: "ضرس", teeth: "أسنان", toothache: "ضرس",
  stomach: "معدة", headache: "صداع", chest: "صدر",
  eye: "عين", eyes: "عيون", knee: "ركبة", skin: "جلد",
  ear: "أذن", throat: "حلق", nose: "أنف", back: "ظهر",
  fever: "حرارة", cough: "كحة", diarrhea: "إسهال",
  vomiting: "قيء", vomit: "قيء", child: "طفل", baby: "رضيع",
  kid: "طفل", rash: "طفح", dizzy: "دوخة", dizziness: "دوخة",
};
const AR_DIALECT = {
  "بطني": "معدة", "راسي": "صداع", "رأسي": "صداع", "سناني": "أسنان",
  "عيني": "عين", "ضهري": "ظهر", "ركبتي": "ركبة", "جلدي": "جلد",
  "ودني": "أذن", "زوري": "حلق",
};
function normalizeChatText(text) {
  let t = " " + String(text).toLowerCase() + " ";
  t = t.replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)); // أرقام عربية -> إنجليزية
  Object.keys(AR_DIALECT).forEach((k) => { t = t.split(k).join(" " + AR_DIALECT[k] + " "); });
  Object.keys(EN_TO_AR).forEach((k) => {
    t = t.replace(new RegExp("\\b" + k + "\\b", "g"), " " + EN_TO_AR[k] + " ");
  });
  return t;
}
function chatTriage(text) { return triage(normalizeChatText(text)); }

/* --- علامات الخطر: لازم تتفحص قبل أي توجيه عادي --- */
const EMERGENCY_PHRASES = [
  "ألم صدر", "ألم في الصدر", "الم في الصدر", "ألم الصدر",
  "ضيق نفس", "ضيق تنفس", "مش قادر اتنفس", "مش قادر أتنفس",
  "فقدان وعي", "فاقد الوعي", "مغمى", "إغماء", "اغماء",
  "نزيف شديد", "نزيف كتير", "نزيف مستمر",
  "chest pain", "shortness of breath", "unconscious", "heavy bleeding",
];
function isEmergency(text) {
  const t = normalizeChatText(text);
  return EMERGENCY_PHRASES.some((p) => t.includes(p));
}

/* --- حالة المحادثة --- */
const chatState = {
  stage: "awaiting-symptoms", // awaiting-symptoms | followup | clarify | done | emergency | llm-followup
  symptomsText: "",
  ranked: null,
  followups: [],
  followupIndex: 0,
  answers: {},
  isChild: null, // null = مش معروف، true = لطفل
  severity: null, // 1-10
  alt: null, // البديل (التخصص التاني) لو قريب في النتيجة
  llmRanked: null, // نتيجة Gemini (لو استخدمناه) بنفس شكل نتيجة triage()
  llmFollowupsAsked: 0, // عدد أسئلة المتابعة اللي Gemini سألها في المحادثة دي
  llmNoteShown: false, // عشان ملحوظة "وضع أوفلاين" تظهر مرة واحدة بس
};
let chatStarted = false;

const STARTER_CHIPS = [
  { label: "🦷 ألم في الأسنان", value: "عندي ألم في ضرسي" },
  { label: "🤢 مغص في المعدة", value: "عندي مغص في المعدة" },
  { label: "🤧 برد وكحة", value: "عندي برد وكحة" },
  { label: "🦴 ألم في الظهر", value: "عندي ألم في ظهري" },
  { label: "👁️ مشكلة في عيني", value: "عيني حمرا ومش شايف كويس" },
  { label: "🧒 ابني سخن", value: "ابني سخن وعنده حرارة" },
  { label: "🤕 صداع", value: "عندي صداع شديد" },
  { label: "🧴 حبوب في الجلد", value: "عندي حبوب وطفح في الجلد" },
];
const LOCATION_CHIPS = {
  dental: ["الضرس", "اللثة", "سنة أمامية", "كل الأسنان"],
  ortho: ["الركبة", "الظهر", "الرقبة", "الكتف", "القدم"],
  eye: ["العين اليمين", "العين الشمال", "الاتنين"],
  internal: ["المعدة", "البطن", "الصدر"],
  skin: ["الوش", "الإيد", "الرجل", "الجسم كله"],
  ent: ["الأنف", "الأذن", "الحلق"],
  cardio: ["الصدر", "القلب"],
  peds: ["الحرارة", "البطن", "الصدر"],
};

/* --- أدوات واجهة الشات --- */
function scrollChat() {
  const box = $("chat-messages");
  box.scrollTop = box.scrollHeight;
}
function addChatMessage(who, text) {
  const row = document.createElement("div");
  row.className = "msg " + who;
  const bubble = document.createElement("div");
  bubble.className = "bubble";
  bubble.textContent = text;
  row.appendChild(bubble);
  $("chat-messages").appendChild(row);
  scrollChat();
  return row;
}
function renderChips(chips) {
  const box = $("chat-chips");
  box.innerHTML = "";
  (chips || []).forEach((chip) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.textContent = chip.label;
    b.addEventListener("click", () => {
      addChatMessage("user", chip.label);
      clearChips();
      processChatInput(chip.value);
    });
    box.appendChild(b);
  });
}
function clearChips() { $("chat-chips").innerHTML = ""; }
function showTyping() {
  const row = document.createElement("div");
  row.className = "msg bot typing-row";
  const bubble = document.createElement("div");
  bubble.className = "bubble typing";
  bubble.textContent = "● ● ●";
  row.appendChild(bubble);
  $("chat-messages").appendChild(row);
  scrollChat();
  return row;
}
// رد البوت بعد مؤشر "بيكتب..." — عشان المحادثة تحس إنها طبيعية
function botSay(text, chips) {
  const typing = showTyping();
  setTimeout(() => {
    typing.remove();
    addChatMessage("bot", text);
    renderChips(chips || []);
  }, 600);
}

/* --- ترتيب الدكاترة داخل التخصص: الأقل حجوزات، وأقرب يوم/ميعاد --- */
function rankDoctors(sp, preferEarliest) {
  return sp.doctors.map((d) => {
    const total = appointments.filter((a) => a.doctor === d.name).length;
    let day = null, slot = null;
    for (const dy of DAYS) {
      if (!d.days.includes(dy)) continue;
      const s = suggestSlot(appointments, d, dy);
      if (s) { day = dy; slot = s.slot; break; }
    }
    return { doctor: d, total, day, slot, dayIndex: day ? DAYS.indexOf(day) : 99 };
  }).sort((a, b) => preferEarliest
    ? (a.dayIndex - b.dayIndex) || (a.total - b.total)
    : (a.total - b.total) || (a.dayIndex - b.dayIndex));
}

/* --- "اللي باين من كلامك" في الوضع الأوفلاين: جملة بسيطة من الكلمات المتطابقة ---
   دي مش تشخيص — ترجيح مبدئي بس، والدكتور هو اللي يأكده في الكشف. */
const LIKELY_DISCLAIMER = "⚠️ ده ترجيح مبدئي من الأعراض بس، مش تشخيص مؤكد — الدكتور هو اللي يأكده في الكشف.";
function likelyConditionFromKeywords(top) {
  const m = top.matched || [];
  const has = (...words) => words.some((w) => m.includes(w));
  switch (top.sp.id) {
    case "dental":
      if (has("تسوس")) return "تسوس في الأسنان محتمل";
      if (has("لثه", "لثة")) return "التهاب لثة محتمل";
      return "ألم أسنان / مشكلة في الأسنان محتملة";
    case "internal":
      if (has("صداع", "دوخه", "دوخة")) return "صداع محتمل — وممكن يكون ليه أسباب كتير";
      if (has("اسهال", "إسهال")) return "إسهال / التهاب معدة محتمل";
      if (has("مغص")) return "مغص / التهاب معدة محتمل";
      if (has("ضغط", "سكر")) return "مشكلة في الضغط أو السكر محتملة — محتاجة قياس وكشف";
      return "مشكلة باطنة محتملة";
    case "eye":
      return "مشكلة في العين محتملة (احمرار / ضعف نظر)";
    case "ortho":
      if (has("كسر", "شرخ")) return "كسر أو شرخ محتمل — محتاج أشعة وكشف";
      if (has("ركبه", "ركبة")) return "مشكلة في الركبة محتملة";
      if (has("ظهر")) return "ألم ظهر محتمل";
      if (has("رقبه", "رقبة")) return "ألم رقبة محتمل";
      return "مشكلة في العظام أو المفاصل محتملة";
    case "peds":
      if (has("حراره", "حمى", "سخونيه", "سخونية", "سخن")) return "حرارة / التهاب محتمل عند طفل";
      return "مشكلة عند طفل محتملة";
    case "skin":
      if (has("حبوب", "طفح")) return "حساسية جلد أو طفح محتمل";
      if (has("شعر", "صلع")) return "مشكلة في الشعر محتملة";
      return "مشكلة جلدية محتملة";
    case "ent":
      if (has("اذن", "أذن", "ودان")) return "التهاب أذن محتمل";
      if (has("كحه", "كحة", "برد", "زكام")) return "برد أو التهاب حلق محتمل";
      return "مشكلة أنف وأذن محتملة";
    case "cardio":
      return "مشكلة في القلب أو الصدر محتملة — ولو الألم شديد روح الطوارئ";
    default:
      return "مشكلة في تخصص " + top.sp.name + " محتملة";
  }
}

/* --- بطاقة أفضل دكتور + زرار الحجز المباشر --- */
function renderDoctorCard(top, best) {
  const card = document.createElement("div");
  card.className = "doctor-card";

  const title = document.createElement("div");
  title.className = "doctor-card-title";
  title.textContent = "⭐ روح لدكتور " + best.doctor.name;
  card.appendChild(title);

  const name = document.createElement("div");
  name.className = "doctor-card-name";
  name.textContent = best.doctor.name;
  card.appendChild(name);

  const spec = document.createElement("div");
  spec.className = "muted";
  spec.textContent = top.sp.icon + " تخصص " + top.sp.name + " · ثقة الترشيح " + top.pct + "%";
  card.appendChild(spec);

  const why = document.createElement("p");
  why.textContent = "ليه الدكتور ده؟ كلامك طابق: " + top.matched.join("، ") +
    "، وهو أقل دكتور زحمة في التخصص (" + best.total + " حجوزات)، وأقرب ميعاد متاح ليه.";
  card.appendChild(why);

  const note = document.createElement("p");
  note.className = "doctor-disclaimer";
  note.textContent = LIKELY_DISCLAIMER;
  card.appendChild(note);

  if (chatState.severity !== null && chatState.severity >= 7) {
    const sev = document.createElement("p");
    sev.className = "warn";
    sev.textContent = "⚠️ الألم شديد (‏" + chatState.severity + "‏/10) — رشحت لك أقرب يوم متاح، ولو الألم زاد روح الطوارئ.";
    card.appendChild(sev);
  }

  const avail = document.createElement("p");
  avail.className = "doctor-avail";
  avail.textContent = "📅 أقرب ميعاد: " + best.day + " الساعة " + best.slot;
  card.appendChild(avail);

  const btn = document.createElement("button");
  btn.className = "primary";
  btn.type = "button";
  btn.textContent = "احجز مع الدكتور ده";
  btn.addEventListener("click", () => bookWithDoctor(top.sp.id, best.doctor.name, best.day, best.slot));
  card.appendChild(btn);
  return card;
}
function appendDoctorCard(top, best) {
  const row = document.createElement("div");
  row.className = "msg bot";
  row.appendChild(renderDoctorCard(top, best));
  $("chat-messages").appendChild(row);
  scrollChat();
}

/* --- التوجيه لأفضل دكتور --- */
function routeToBestDoctor(forcedSpId) {
  // v2: لو Gemini رجّع تخصص، استخدم نتيجته بدل الفرز بالكلمات.
  // التوجيه للدكتور نفسه لسه محلي 100% (rankDoctors / suggestSlot).
  let ranked = forcedSpId
    ? [{ sp: SPECIALTIES.find((s) => s.id === forcedSpId), score: 1, matched: [SPECIALTIES.find((s) => s.id === forcedSpId).name], pct: 100 }]
    : (chatState.llmRanked || chatTriage(chatState.symptomsText));
  if (!ranked) { askClarify(); return; }

  let top = ranked[0];
  // لو الأعراض لطفل، الأولوية لدكتور الأطفال حتى لو تخصص تاني كسب بالنقاط
  if (chatState.isChild === true && top.sp.id !== "peds") {
    const peds = SPECIALTIES.find((s) => s.id === "peds");
    top = { sp: peds, score: top.score, matched: top.matched.concat(["طفل"]), pct: top.pct, likely_condition: top.likely_condition };
  }
  // "اللي باين من كلامك": من Gemini لو موجود، وإلا جملة مولّدة من الكلمات المتطابقة
  const likely = top.likely_condition || likelyConditionFromKeywords(top);
  // البديل: التخصص التاني لو نتيجته قريبة (فرق 20% أو أقل)
  const second = (!forcedSpId && ranked[1] && (top.pct - ranked[1].pct) <= 20) ? ranked[1] : null;

  const severe = chatState.severity !== null && chatState.severity >= 7;
  const best = rankDoctors(top.sp, severe)[0];
  chatState.alt = second ? { top: second, best: rankDoctors(second.sp, severe)[0] } : null;
  chatState.stage = "done";

  addChatMessage("bot", "اللي باين من كلامك: عندك " + likely + ".\n" + LIKELY_DISCLAIMER);
  appendDoctorCard(top, best);
  if (second) {
    botSay("وفي بديل قريب: تخصص " + second.sp.name + " بنسبة " + second.pct + "%. لو تحب تشوف أفضل دكتور فيه، دوس «شوف البديل».",
      [
        { label: "🔀 شوف البديل", value: "__ALT__" },
        { label: "↺ ابدأ من جديد", value: "__RESTART__" },
      ]);
  } else {
    renderChips([{ label: "↺ ابدأ من جديد", value: "__RESTART__" }]);
  }
}
function showAltDoctor() {
  if (!chatState.alt) return;
  addChatMessage("bot", "البديل 👇");
  appendDoctorCard(chatState.alt.top, chatState.alt.best);
  renderChips([{ label: "↺ ابدأ من جديد", value: "__RESTART__" }]);
}

/* --- أسئلة المتابعة (بحد أقصى 3) --- */
function parseSeverity(text) {
  const t = normalizeChatText(text);
  if (t.includes("شديد") || t.includes("جامد") || t.includes("مش قادر")) return 8;
  if (t.includes("متوسط")) return 5;
  if (t.includes("خفيف") || t.includes("بسيط")) return 2;
  const m = t.match(/\b(10|[1-9])\b/);
  return m ? parseInt(m[1], 10) : null;
}
function buildFollowups(ranked) {
  const top = ranked[0];
  const txt = chatState.symptomsText;
  const list = [];
  list.push({
    key: "location",
    text: "الألم فين بالظبط؟ اختار أقرب وصف:",
    chips: (LOCATION_CHIPS[top.sp.id] || ["الرأس", "البطن", "الصدر", "الظهر"])
      .map((c) => ({ label: c, value: c }))
      .concat([{ label: "مش قادر أحدد", value: "مش قادر أحدد" }]),
  });
  // اسأل عن المدة بس لو المريض مقالش عليها أصلاً
  if (!/أسبوع|شهر|يوم|بقال|امبارح|ساعة|ساعات/.test(txt)) {
    list.push({
      key: "duration",
      text: "بقاله قد إيه؟",
      chips: ["أقل من يوم", "يومين لـ 3 أيام", "حوالي أسبوع", "أكتر من أسبوع"]
        .map((c) => ({ label: c, value: c })),
    });
  }
  // اسأل عن الشدة بس لو المريض مقالش عليها أصلاً
  if (!/شديد|جامد|خفيف|بسيط|مش قادر|متوسط/.test(txt) && !/\b(10|[1-9])\b/.test(txt)) {
    list.push({
      key: "severity",
      text: "من 1 لـ 10، شدة الألم قد إيه؟",
      chips: [
        { label: "خفيف (1-3)", value: "خفيف" },
        { label: "متوسط (4-6)", value: "متوسط" },
        { label: "شديد (7-10)", value: "شديد" },
        { label: "👶 دي أعراض لطفل", value: "__CHILD__" },
      ],
    });
  }
  return list.slice(0, 3); // بحد أقصى 3 أسئلة، وبعدها بنوجّه حتى لو الإجابات غامضة
}
function askNextFollowup() {
  if (chatState.followupIndex >= chatState.followups.length) {
    routeToBestDoctor();
    return;
  }
  const q = chatState.followups[chatState.followupIndex];
  botSay(q.text, q.chips);
}
function handleFollowupAnswer(text) {
  const q = chatState.followups[chatState.followupIndex];
  if (!q) { routeToBestDoctor(); return; }
  if (text === "__CHILD__") {
    chatState.isChild = true;
  } else if (q.key === "location") {
    if (text !== "مش قادر أحدد") chatState.symptomsText += " " + text; // مكان الألم بيحسّن الفرز
  } else if (q.key === "severity") {
    chatState.severity = parseSeverity(text);
  } else if (q.key === "duration") {
    chatState.answers.duration = text;
  }
  chatState.followupIndex++;
  askNextFollowup();
}

/* --- لما مفيش كلمات متطابقة: أسئلة توضيحية + اختيار يدوي --- */
function specialtyChips() {
  return SPECIALTIES.map((s) => ({ label: s.icon + " " + s.name, value: s.name }));
}
function askClarify() {
  chatState.stage = "clarify";
  botSay("ممم، مش قادر أحدد التخصص من الوصف ده. ممكن توصف أكتر — مكان الألم؟ نوعه؟ — أو اختار التخصص من دول 👇", specialtyChips());
}
function handleClarifyAnswer(text) {
  const t = normalizeChatText(text);
  const sp = SPECIALTIES.find((s) => t.includes(s.name) || s.keywords.some((k) => t.includes(k)));
  if (sp) { routeToBestDoctor(sp.id); return; }
  // لسه مش واضح: ضم الكلام الجديد للوصف وحاول تاني، ولو فشل اعرض الاختيارات تاني
  chatState.symptomsText += " " + text;
  if (chatTriage(chatState.symptomsText)) { processSymptoms(""); return; }
  askClarify();
}

/* --- الطوارئ: تحذير فوري، ومن غير زرار حجز عادي --- */
function showEmergency() {
  chatState.stage = "emergency";
  clearChips();
  addChatMessage("bot", "⚠️ دي أعراض ممكن تكون طارئة — متستناش الحجز العادي.");
  const card = document.createElement("div");
  card.className = "emergency-card";
  const strong = document.createElement("strong");
  strong.textContent = "🚨 اتصل بالإسعاف فوراً: 123 — أو روح أقرب طوارئ دلوقتي.";
  card.appendChild(strong);
  const p = document.createElement("p");
  p.textContent = "ألم الصدر وضيق النفس وفقدان الوعي والنزيف الشديد محتاجين تقييم فوري في الطوارئ، مش موعد عيادة.";
  card.appendChild(p);
  const call = document.createElement("a");
  call.className = "emergency-call";
  call.href = "tel:123";
  call.textContent = "📞 اتصل بالإسعاف: 123";
  card.appendChild(call);
  const row = document.createElement("div");
  row.className = "msg bot";
  row.appendChild(card);
  $("chat-messages").appendChild(row);
  scrollChat();
  renderChips([{ label: "↺ ابدأ محادثة جديدة", value: "__RESTART__" }]);
}

/* --- معالجة أول وصف للأعراض --- */
function processSymptoms(text) {
  if (text) chatState.symptomsText = (chatState.symptomsText + " " + text).trim();
  if (/طفل|اطفال|أطفال|رضيع|بيبي|ابني|بنتي|child|baby|kid/i.test(chatState.symptomsText)) {
    chatState.isChild = true;
  }
  const ranked = chatTriage(chatState.symptomsText);
  if (!ranked) { askClarify(); return; }
  chatState.ranked = ranked;
  chatState.followups = buildFollowups(ranked);
  chatState.followupIndex = 0;
  chatState.stage = "followup";
  askNextFollowup();
}

/* --- الموجّه الرئيسي لأي رسالة (من الكتابة أو من الـ chips) ---
   v2: لو وضع Gemini شغال، أول وصف للأعراض بيروح لـ Gemini الأول
   (async). أي فشل هناك بيرجع تلقائياً للمسار الأوفلاين بتاع v1. */
function processChatInput(text) {
  if (text === "__RESTART__") { resetChat(); return; }
  if (text === "__TRIAGE__") { showTab("triage"); return; }
  if (text === "__ALT__") { showAltDoctor(); return; }
  if (isEmergency(text)) { showEmergency(); return; }

  if (chatState.stage === "done" || chatState.stage === "emergency") {
    // بعد ما خلصنا، أي كلام جديد = شكوى جديدة
    chatState.symptomsText = "";
    chatState.answers = {};
    chatState.isChild = null;
    chatState.severity = null;
    chatState.alt = null;
    chatState.llmRanked = null;
    chatState.llmFollowupsAsked = 0;
    chatState.stage = "awaiting-symptoms";
    handleSymptomsWithLlm(text); return; // الشات الذكي أولاً (باك إند)، والأوفلاين بديل جوّه
  }
  if (chatState.stage === "clarify") { handleClarifyAnswer(text); return; }
  if (chatState.stage === "followup") { handleFollowupAnswer(text); return; }
  if (chatState.stage === "llm-followup") { handleLlmFollowupAnswer(text); return; }
  handleSymptomsWithLlm(text); // awaiting-symptoms — الشات الذكي أولاً، والأوفلاين بديل جوّه
}

function sendChat() {
  const input = $("chat-input");
  const text = input.value.trim();
  if (!text) return;
  input.value = "";
  addChatMessage("user", text);
  processChatInput(text);
}

/* --- بداية/إعادة المحادثة --- */
function resetChat() {
  $("chat-messages").innerHTML = "";
  clearChips();
  chatState.stage = "awaiting-symptoms";
  chatState.symptomsText = "";
  chatState.ranked = null;
  chatState.followups = [];
  chatState.followupIndex = 0;
  chatState.answers = {};
  chatState.isChild = null;
  chatState.severity = null;
  chatState.alt = null;
  chatState.llmRanked = null;
  chatState.llmFollowupsAsked = 0;
  chatState.llmNoteShown = false;
  addChatMessage("bot", "أهلاً بيك في عيادة شفاء! 👋 أنا المساعد الذكي، احكيلي إيه اللي تاعبك وأنا هوصّلك لأفضل دكتور — مش بس التخصص. مثال: «عندي ألم في ضرسي بقاله يومين».");
  renderChips(STARTER_CHIPS);
}
function startChatIfNeeded() {
  if (!chatStarted) { chatStarted = true; resetChat(); }
}

/* --- من كارت الدكتور: عبّي نموذج الحجز وروّح لتبويب الحجز --- */
function bookWithDoctor(spId, doctorName, day, slot) {
  prefillSpecialty = spId;
  prefillDoctorName = doctorName;
  prefillDay = day;
  prefillSlot = slot;
  showTab("book");
}

/* ============================================================
   الجزء 8 (v2): وضع Gemini الاختياري — فهم الكلام الحر
   - المفتاح بيدخله الزائر بنفسه في واجهة الشات، وبيتحفظ في
     localStorage في متصفحه بس. مفيش مفتاح في أي ملف هنا،
     والمفتاح بيتبعت مباشرة لـ generativelanguage.googleapis.com
     ومش بيعدي على أي سيرفر تاني.
   - من غير مفتاح، أو لو المفتاح غلط / الشبكة وقعت / الرد مش
     JSON سليم، الشات بيرجع تلقائياً للوضع الأوفلاين (الجزء 7)
     من غير ما يبوظ — وبيظهر ملحوظة صغيرة بكده.
   - Gemini بيختار التخصص بس. الدكتور بييجي دايماً من البيانات
     المحلية (SPECIALTIES) عن طريق rankDoctors() / suggestSlot().
============================================================ */
const GEMINI_KEY_STORAGE = "smart-clinic-gemini-key";
const GEMINI_MODEL = "gemini-2.5-flash-lite";
const GEMINI_FALLBACK_MODEL = "gemini-3.5-flash-lite";
const GEMINI_FALLBACK_MODEL_2 = "gemini-3.6-flash";
// الباك إند بتاع العيادة (Vercel): بيكلم Gemini بمفتاح العيادة، فالشات الذكي
// يشتغل لكل الزوار من غير ما حد يحتاج مفتاح خاص بيه.
const BACKEND_CHAT_URL = "https://smart-clinic-backend-moh-86fa.vercel.app/api/chat";
const LLM_SPECIALTY_IDS = ["internal", "dental", "eye", "ortho", "peds", "skin", "ent", "cardio"];
let llmLastError = "";

function geminiApiUrl(model) {
  return "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent";
}
function getGeminiKey() {
  try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim(); }
  catch { return ""; }
}
function isLlmActive() { return getGeminiKey().length > 0; }

function updateLlmStatus() {
  const statusEl = $("llm-status");
  const noteEl = $("llm-mode-note");
  const inputEl = $("llm-key-input");
  if (!statusEl) return;
  if (isLlmActive()) {
    statusEl.textContent = "✅ Gemini مفعّل — الشات الذكي شغال عن طريق الباك إند، ومفتاحك الشخصي موجود كبديل لو الباك إند وقع." +
      (llmLastError ? " آخر محاولة فشلت: " + llmLastError : "");
    statusEl.className = "muted llm-status llm-ok" + (llmLastError ? " llm-error" : "");
    if (noteEl) { noteEl.textContent = "🟢 وضع Gemini شغال — بيفهم الكلام الحر"; noteEl.className = "muted llm-mode-note llm-on"; }
    if (inputEl) inputEl.value = "••••••••••••••••";
  } else {
    statusEl.textContent = "✅ الشات الذكي شغال عن طريق الباك إند — من غير ما تحتاج مفتاح." + (llmLastError ? " آخر محاولة: " + llmLastError : "");
    statusEl.className = "muted llm-status llm-ok" + (llmLastError ? " llm-error" : "");
    if (noteEl) { noteEl.textContent = "🟢 الشات الذكي شغال — بيفهم الكلام الحر (عن طريق الباك إند)"; noteEl.className = "muted llm-mode-note llm-on"; }
    if (inputEl && inputEl.value === "••••••••••••••••") inputEl.value = "";
  }
}
function saveGeminiKey() {
  const input = $("llm-key-input");
  const key = (input.value || "").trim();
  if (key === "••••••••••••••••") { updateLlmStatus(); return; } // المفتاح محفوظ أصلاً
  if (!key) { llmLastError = "اكتب المفتاح الأول."; updateLlmStatus(); return; }
  if (!/^(AIza[0-9A-Za-z\-_]{20,}|AQ\.[A-Za-z0-9\-_\.]{20,})$/.test(key)) {
    llmLastError = "المفتاح ده شكله مش مفتاح Gemini (لازم يبدأ بـ AIza أو AQ.).";
    updateLlmStatus();
    return;
  }
  try { localStorage.setItem(GEMINI_KEY_STORAGE, key); } catch { /* التخزين مش متاح */ }
  llmLastError = "";
  input.value = "••••••••••••••••";
  updateLlmStatus();
}
function clearGeminiKey() {
  try { localStorage.removeItem(GEMINI_KEY_STORAGE); } catch { /* مفيش حاجة تتمسح */ }
  llmLastError = "";
  const input = $("llm-key-input");
  if (input) input.value = "";
  updateLlmStatus();
}

/* --- الـ prompt اللي بيتبعت لـ Gemini: JSON صارم بس --- */
function buildGeminiPrompt(conversationText) {
  const list = SPECIALTIES.map((s) => s.id + " (" + s.name + ")").join("، ");
  return [
    "أنت مساعد فرز طبي في عيادة. رد بـ JSON فقط، من غير أي كلام تاني.",
    "التخصصات المتاحة: " + list + ".",
    "من كلام المريض، حدد: 1) هل دي حالة طارئة (ألم صدر، ضيق نفس، فقدان وعي، نزيف شديد)؟ 2) لو الأعراض غامضة جداً اسأل سؤال متابعة واحد بس. 3) غير كده اختر أنسب تخصص، واكتب اللي باين من الأعراض في جملة عربية قصيرة بصيغة احتمالية (مثال: تسوس أو التهاب لثة محتمل).",
    "رجّع JSON بالشكل ده بالظبط: {\"specialty_id\": \"dental\" أو null, \"confidence\": 0-100, \"reason\": \"سبب قصير بالعربي\", \"likely_condition\": \"تسوس أو التهاب لثة محتمل أو null\", \"is_emergency\": true/false, \"follow_up\": \"سؤال أو null\"}.",
    "ممنوع تشخّص مرض مؤكد — اللي بتقوله ترجيح مبدئي بس، ولازم يبقى بصيغة «محتمل». وممنوع تخترع اسم دكتور — التخصص بس.",
    "كلام المريض: " + conversationText,
  ].join("\n");
}

/* --- تحليل رد Gemini: يشيل ```json fences، ويتأكد إن الحقول سليمة --- */
function validateLlmResult(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return null;
  let specialty_id = (obj.specialty_id === null || obj.specialty_id === undefined)
    ? null : String(obj.specialty_id).trim();
  if (specialty_id && !LLM_SPECIALTY_IDS.includes(specialty_id)) return null;
  let confidence = Number(obj.confidence);
  if (!Number.isFinite(confidence)) confidence = specialty_id ? 60 : 0;
  confidence = Math.max(0, Math.min(100, Math.round(confidence)));
  const reason = (typeof obj.reason === "string" && obj.reason.trim())
    ? obj.reason.trim().slice(0, 200) : "";
  const likely_condition = (typeof obj.likely_condition === "string" && obj.likely_condition.trim())
    ? obj.likely_condition.trim().slice(0, 200) : null;
  const is_emergency = obj.is_emergency === true;
  let follow_up = (typeof obj.follow_up === "string" && obj.follow_up.trim())
    ? obj.follow_up.trim().slice(0, 200) : null;
  if (is_emergency) follow_up = null;
  return { specialty_id, confidence, reason, likely_condition, is_emergency, follow_up };
}
function parseLlmJson(raw) {
  if (!raw || typeof raw !== "string") return null;
  let t = raw.trim();
  t = t.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/\s*```\s*$/, "");
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) return null;
  try { return validateLlmResult(JSON.parse(t.slice(start, end + 1))); }
  catch { return null; }
}

/* --- الباك إند: بيكلم Gemini بمفتاح العيادة، فالشات الذكي يشتغل لكل الزوار من غير مفتاح --- */
async function callBackendChat(conversationText) {
  try {
    const res = await fetch(BACKEND_CHAT_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: conversationText }),
    });
    if (!res.ok) {
      llmLastError = "الباك إند رجّع خطأ " + res.status + ".";
      return null;
    }
    const data = await res.json();
    const parsed = validateLlmResult(data);
    if (!parsed) { llmLastError = "الباك إند رجّع رد مش مفهوم."; return null; }
    return parsed;
  } catch (e) {
    llmLastError = "مش قادر أوصل للباك إند — اتأكد من النت.";
    return null;
  }
}

/* --- استدعاء Gemini: الباك إند أولاً، وبعدين مفتاحك الشخصي لو موجود، أو null عند أي فشل --- */
async function callGemini(conversationText) {
  llmLastError = "";
  if (typeof fetch !== "function") { llmLastError = "المتصفح ده مش بيدعم fetch."; return null; }
  // 1) الباك إند — شغال لكل الزوار من غير مفتاح
  const viaBackend = await callBackendChat(conversationText);
  if (viaBackend) return viaBackend;
  const backendError = llmLastError;
  // 2) مفتاحك الشخصي (لو حاطط واحد) — بديل لو الباك إند وقع
  const key = getGeminiKey();
  if (!key) { llmLastError = backendError; return null; }
  const models = [GEMINI_MODEL, GEMINI_FALLBACK_MODEL, GEMINI_FALLBACK_MODEL_2];
  for (const model of models) {
    try {
      const res = await fetch(geminiApiUrl(model) + "?key=" + encodeURIComponent(key), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: buildGeminiPrompt(conversationText) }] }],
          generationConfig: { maxOutputTokens: 300 },
        }),
      });
      if (!res.ok) {
        llmLastError = "Gemini رجّع خطأ " + res.status + " (" + model + ")" +
          ((res.status === 400 || res.status === 403) ? " — المفتاح غالباً غلط أو مش مفعّل." : "");
        if (res.status === 400 || res.status === 403 || res.status === 429) return null;
        continue; // جرّب الموديل البديل (404 أو غيره)
      }
      const data = await res.json();
      const parts = data && data.candidates && data.candidates[0] &&
        data.candidates[0].content && data.candidates[0].content.parts;
      const text = parts ? parts.map((p) => p.text || "").join("") : "";
      if (!text.trim()) { llmLastError = "Gemini رجّع رد فاضي."; return null; }
      const parsed = parseLlmJson(text);
      if (!parsed) { llmLastError = "Gemini رجّع رد مش مفهوم."; return null; }
      return parsed;
    } catch (e) {
      llmLastError = "مش قادر أوصل لـ Gemini — اتأكد من النت.";
      return null;
    }
  }
  return null;
}

/* --- ملحوظة الوضع الأوفلاين: مرة واحدة بس في المحادثة --- */
function showOfflineNote() {
  if (chatState.llmNoteShown) return;
  chatState.llmNoteShown = true;
  updateLlmStatus();
  addChatMessage("bot", "ℹ️ ملحوظة: شغال دلوقتي في الوضع الأوفلاين (الفرز بالكلمات) — Gemini مش متاح حالياً." +
    (llmLastError ? " (" + llmLastError + ")" : "") + " تقدر تكمل عادي.");
}

/* --- مسار Gemini للأعراض: سؤال متابعة واحد في المرة، وبحد أقصى سؤالين --- */
function askLlmFollowup(question) {
  chatState.stage = "llm-followup";
  chatState.llmFollowupsAsked++;
  botSay(question);
}
async function handleSymptomsWithLlm(text) {
  if (text) chatState.symptomsText = (chatState.symptomsText + " " + text).trim();
  if (/طفل|اطفال|أطفال|رضيع|بيبي|ابني|بنتي|child|baby|kid/i.test(chatState.symptomsText)) {
    chatState.isChild = true;
  }
  const sev = parseSeverity(chatState.symptomsText);
  if (sev !== null) chatState.severity = sev;

  const typing = showTyping();
  let result = null;
  try { result = await callGemini(chatState.symptomsText); } catch { result = null; }
  typing.remove();

  if (!result) { showOfflineNote(); processSymptoms(""); return; }
  if (result.is_emergency) { showEmergency(); return; }
  if (result.specialty_id) {
    const sp = SPECIALTIES.find((s) => s.id === result.specialty_id);
    chatState.llmRanked = [{
      sp,
      score: 1,
      matched: result.reason ? [result.reason] : [sp.name],
      pct: result.confidence,
      likely_condition: result.likely_condition || null,
    }];
    // لو الثقة قليلة ولسه مسألناش كتير، اسأل سؤال المتابعة الأول قبل التوجيه
    if (result.follow_up && result.confidence < 60 && chatState.llmFollowupsAsked < 2) {
      askLlmFollowup(result.follow_up);
      return;
    }
    routeToBestDoctor();
    return;
  }
  if (result.follow_up && chatState.llmFollowupsAsked < 2) { askLlmFollowup(result.follow_up); return; }
  // لا تخصص ولا سؤال: رجوع صامت للأوفلاين
  showOfflineNote();
  processSymptoms("");
}
function handleLlmFollowupAnswer(text) {
  chatState.symptomsText += " " + text;
  const sev = parseSeverity(text);
  if (sev !== null) chatState.severity = sev;
  // بعد سؤالين كفاية — handleSymptomsWithLlm هتوجّه باللي عندها
  // (فرع المتابعة فيه مش هيتفتح تاني لأن العداد وصل 2)
  handleSymptomsWithLlm("");
}

/* ============================================================
   الربط: التبويبات والأحداث
============================================================ */
tabButtons.triage.addEventListener("click", () => showTab("triage"));
tabButtons.chat.addEventListener("click", () => showTab("chat"));
tabButtons.book.addEventListener("click", () => showTab("book"));
tabButtons.board.addEventListener("click", () => showTab("board"));

$("triage-analyze").addEventListener("click", () => {
  const text = $("triage-text").value;
  if (!text.trim()) return;
  renderTriageResult(triage(text));
});

$("book-specialty").addEventListener("change", (e) => {
  bookForm.spId = e.target.value;
  bookForm.doctorName = "";
  bookForm.day = "";
  bookForm.slot = "";
  renderDoctorSelect();
  renderBooking();
});
$("book-doctor").addEventListener("change", (e) => {
  bookForm.doctorName = e.target.value;
  bookForm.day = "";
  bookForm.slot = "";
  renderBooking();
});
$("book-day").addEventListener("change", (e) => {
  bookForm.day = e.target.value;
  bookForm.slot = "";
  renderBooking();
});
$("book-name").addEventListener("input", updateSubmit);
$("book-submit").addEventListener("click", submitBooking);

// الشات: زرار الإرسال + Enter + إعادة البدء
$("chat-send").addEventListener("click", sendChat);
$("chat-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); sendChat(); }
});
$("chat-restart").addEventListener("click", () => { resetChat(); });

// Gemini (v2): حفظ / حذف المفتاح + حالة الوضع عند التحميل
$("llm-save-key").addEventListener("click", saveGeminiKey);
$("llm-remove-key").addEventListener("click", clearGeminiKey);
$("llm-key-input").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); saveGeminiKey(); }
});
updateLlmStatus();

showTab("triage");
