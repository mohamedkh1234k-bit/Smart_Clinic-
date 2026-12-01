/* عيادة شفاء الذكية — script.js
   نسخة JavaScript خالص: من غير React ولا مكتبات ولا خطوة بناء.
   يشتغل بفتح index.html مباشرة في المتصفح. */

/* ============================================================
   الجزء 1: البيانات (Data)
   كل اللي تحت ده ثوابت: التخصصات، الكلمات المفتاحية لكل تخصص،
   والدكاترة ومواعيدهم. في مشروع حقيقي دي بتيجي من قاعدة بيانات.
============================================================ */
const SPECIALTIES = [
  {
    id: "internal",
    name: "باطنة",
    icon: "🩺",
    keywords: ["معده", "معدة", "قئ", "قيء", "اسهال", "إسهال", "مغص", "حرقان", "حموضه", "حموضة", "امساك", "إمساك", "كبد", "غدد", "سكر", "ضغط"],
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
    keywords: ["طفل", "اطفال", "أطفال", "رضيع", "بيبي", "ابني", "بنتي", "تطعيم", "حراره", "حمى", "سخونيه", "سخونية"],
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

const $ = (id) => document.getElementById(id);
const screens = { triage: $("screen-triage"), book: $("screen-book"), board: $("screen-board") };
const tabButtons = { triage: $("tab-triage"), book: $("tab-book"), board: $("tab-board") };

function showTab(tab) {
  Object.keys(screens).forEach((k) => { screens[k].hidden = k !== tab; });
  Object.keys(tabButtons).forEach((k) => { tabButtons[k].classList.toggle("active", k === tab); });
  if (tab === "book") resetBookingForm();
  if (tab === "board") renderBoard();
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
  bookForm.doctorName = "";
  bookForm.day = "";
  bookForm.slot = "";
  $("book-name").value = "";

  fillSelect($("book-specialty"), "اختار التخصص",
    SPECIALTIES.map((s) => ({ value: s.id, label: s.icon + " " + s.name })));
  $("book-specialty").value = bookForm.spId;

  renderDoctorSelect();
  renderBooking();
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
   الربط: التبويبات والأحداث
============================================================ */
tabButtons.triage.addEventListener("click", () => showTab("triage"));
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

showTab("triage");
