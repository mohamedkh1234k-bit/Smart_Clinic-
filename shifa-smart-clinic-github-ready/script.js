const { useState, useEffect, useMemo } = React;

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
    .map((x) => ({ ...x, pct: Math.round((x.score / total) * 100) }));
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

/* ============================================================
   الجزء 5: المكونات (Components)
============================================================ */

// شريط نسبة الثقة في نتيجة الفرز
function ConfidenceBar({ label, pct, highlight }) {
  return (
    <div className={"conf-row" + (highlight ? " highlight" : "")}>
      <span className="conf-label">{label}</span>
      <div className="conf-track">
        <div className="conf-fill" style={{ width: pct + "%" }}></div>
      </div>
      <span className="conf-pct">{pct}%</span>
    </div>
  );
}

// شاشة المساعد الذكي: المريض يكتب أعراضه
function TriageAssistant({ onPick }) {
  const [text, setText] = useState("");
  const [result, setResult] = useState(undefined);

  function analyze() {
    if (!text.trim()) return;
    setResult(triage(text));
  }

  return (
    <section className="card">
      <h2>🤖 المساعد الذكي</h2>
      <p className="muted">اكتب الأعراض اللي حاسس بيها، والمساعد هيرشح لك أنسب تخصص.</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="مثال: عندي ألم في ضرسي ونزيف في اللثة..."
        rows={3}
      />
      <button className="primary" onClick={analyze}>حلّل الأعراض</button>

      {result === null && (
        <p className="warn">مش قادر أحدد التخصص من الكلام ده. جرّب توصف أكتر (مكان الألم، نوعه).</p>
      )}

      {result && result.length > 0 && (
        <div className="triage-result">
          <h3>الترشيح: {result[0].sp.icon} {result[0].sp.name}</h3>
          <p className="muted">
            الكلمات اللي بنى عليها قراره: {result[0].matched.join("، ")}
          </p>
          {result.slice(0, 3).map((r) => (
            <ConfidenceBar
              key={r.sp.id}
              label={r.sp.name}
              pct={r.pct}
              highlight={r === result[0]}
            />
          ))}
          <button className="primary" onClick={() => onPick(result[0].sp.id)}>
            احجز في {result[0].sp.name} ←
          </button>
        </div>
      )}
    </section>
  );
}

// شاشة الحجز
function BookingForm({ prefillSpecialty, appointments, onBook }) {
  const [name, setName] = useState("");
  const [spId, setSpId] = useState(prefillSpecialty || "");
  const [doctorName, setDoctorName] = useState("");
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");

  useEffect(() => { if (prefillSpecialty) setSpId(prefillSpecialty); }, [prefillSpecialty]);

  const sp = SPECIALTIES.find((s) => s.id === spId);
  const doctor = sp && sp.doctors.find((d) => d.name === doctorName);
  const suggested = doctor && day ? suggestSlot(appointments, doctor, day) : null;

  function submit() {
    if (!name.trim() || !sp || !doctor || !day || !slot) return;
    onBook({
      id: Date.now(),
      patient: name.trim(),
      specialty: sp.name,
      icon: sp.icon,
      doctor: doctor.name,
      day,
      slot,
      queue: appointments.filter((a) => a.doctor === doctor.name && a.day === day && a.slot === slot).length + 1,
    });
    setName(""); setSlot("");
  }

  return (
    <section className="card">
      <h2>📅 حجز موعد</h2>
      <input value={name} onChange={(e) => setName(e.target.value)} placeholder="اسم المريض" />

      <select value={spId} onChange={(e) => { setSpId(e.target.value); setDoctorName(""); setDay(""); setSlot(""); }}>
        <option value="">اختار التخصص</option>
        {SPECIALTIES.map((s) => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
      </select>

      {sp && (
        <select value={doctorName} onChange={(e) => { setDoctorName(e.target.value); setDay(""); setSlot(""); }}>
          <option value="">اختار الدكتور</option>
          {sp.doctors.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)}
        </select>
      )}

      {doctor && (
        <select value={day} onChange={(e) => { setDay(e.target.value); setSlot(""); }}>
          <option value="">اختار اليوم</option>
          {DAYS.filter((d) => doctor.days.includes(d)).map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      )}

      {doctor && day && (
        <div>
          <p className="muted">المواعيد المتاحة يوم {day}:</p>
          <div className="slots">
            {doctor.slots.map((s) => {
              const taken = appointments.filter((a) => a.doctor === doctor.name && a.day === day && a.slot === s).length;
              const isSuggested = suggested && suggested.slot === s;
              return (
                <button
                  key={s}
                  className={"slot" + (slot === s ? " chosen" : "") + (isSuggested ? " suggested" : "")}
                  onClick={() => setSlot(s)}
                >
                  {s}
                  {isSuggested && <span className="tag">✨ الأفضل</span>}
                  {taken > 0 && <span className="tag busy">{taken} محجوز</span>}
                </button>
              );
            })}
          </div>
          {suggested && (
            <p className="hint">✨ النظام رشح {suggested.slot} لأنها أقل فترة زحمة (اقتراح ذكي).</p>
          )}
        </div>
      )}

      <button className="primary" disabled={!name.trim() || !sp || !doctor || !day || !slot} onClick={submit}>
        تأكيد الحجز
      </button>
    </section>
  );
}

// لوحة الحجوزات الحالية
function AppointmentsList({ appointments, onCancel }) {
  return (
    <section className="card">
      <h2>📋 الحجوزات ({appointments.length})</h2>
      {appointments.length === 0 && <p className="muted">مفيش حجوزات لسه.</p>}
      {appointments.map((a) => (
        <div key={a.id} className="appt">
          <span className="appt-icon">{a.icon}</span>
          <div className="appt-body">
            <strong>{a.patient}</strong> — {a.specialty} مع {a.doctor}
            <div className="muted">{a.day} الساعة {a.slot} · دورك رقم {a.queue} في الفترة دي · وقت انتظار متوقع ~{(a.queue - 1) * 15} دقيقة</div>
          </div>
          <button className="danger" onClick={() => onCancel(a.id)}>إلغاء</button>
        </div>
      ))}
    </section>
  );
}

// الجزء 6: الرسومات — رسم بياني بسيط بالـ CSS للحجوزات حسب اليوم
function StatsBoard({ appointments }) {
  const perDay = useMemo(
    () => DAYS.map((d) => ({ day: d, n: appointments.filter((a) => a.day === d).length })),
    [appointments]
  );
  const max = Math.max(1, ...perDay.map((x) => x.n));
  return (
    <section className="card">
      <h2>📊 زحمة الأسبوع</h2>
      <div className="chart">
        {perDay.map((x) => (
          <div key={x.day} className="bar-col">
            <span className="bar-num">{x.n}</span>
            <div className="bar" style={{ height: (x.n / max) * 100 + "%" }}></div>
            <span className="bar-label">{x.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ============================================================
   التطبيق الرئيسي: بيربط كل المكونات ببعض
============================================================ */
function App() {
  const [tab, setTab] = useState("triage");
  const [prefillSpecialty, setPrefillSpecialty] = useState("");
  const [appointments, setAppointments] = useState(loadAppointments);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
  }, [appointments]);

  function handlePickSpecialty(spId) {
    setPrefillSpecialty(spId);
    setTab("book");
  }

  return (
    <div className="app">
      <header>
        <h1>🏥 عيادة شفاء الذكية</h1>
        <p className="muted">حجز ذكي + مساعد فرز بالذكاء الاصطناعي</p>
      </header>

      <nav className="tabs">
        <button className={tab === "triage" ? "active" : ""} onClick={() => setTab("triage")}>🤖 المساعد الذكي</button>
        <button className={tab === "book" ? "active" : ""} onClick={() => setTab("book")}>📅 الحجز</button>
        <button className={tab === "board" ? "active" : ""} onClick={() => setTab("board")}>📊 اللوحة</button>
      </nav>

      {tab === "triage" && <TriageAssistant onPick={handlePickSpecialty} />}
      {tab === "book" && (
        <BookingForm
          prefillSpecialty={prefillSpecialty}
          appointments={appointments}
          onBook={(a) => { setAppointments([...appointments, a]); setTab("board"); }}
        />
      )}
      {tab === "board" && (
        <div>
          <StatsBoard appointments={appointments} />
          <AppointmentsList
            appointments={appointments}
            onCancel={(id) => setAppointments(appointments.filter((a) => a.id !== id))}
          />
        </div>
      )}

      <footer className="muted">مشروع تخرج — عيادة شفاء الذكية · مبني بـ React</footer>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
