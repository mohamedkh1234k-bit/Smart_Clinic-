import React, { useEffect, useMemo, useState } from "react";

const SPECIALTIES = [
  {
    id: "internal",
    name: "باطنة",
    icon: "🩺",
    keywords: [
      "معده", "معدة", "قئ", "قيء", "اسهال", "إسهال", "مغص",
      "حرقان", "حموضه", "حموضة", "امساك", "إمساك", "كبد",
      "غدد", "سكر", "ضغط"
    ],
    doctors: [
      { name: "د. أحمد سمير", days: ["السبت", "الاثنين", "الأربعاء"], slots: ["10:00", "11:00", "12:00", "13:00"] },
      { name: "د. منى عبد الرحمن", days: ["الأحد", "الثلاثاء", "الخميس"], slots: ["12:00", "13:00", "14:00", "15:00"] }
    ]
  },
  {
    id: "dental",
    name: "أسنان",
    icon: "🦷",
    keywords: [
      "سنه", "سنة", "ضرس", "اسنان", "أسنان", "لثه", "لثة",
      "تسوس", "خلع", "حشو", "تنضيف", "تنظيف"
    ],
    doctors: [
      { name: "د. كريم فؤاد", days: ["السبت", "الأحد", "الثلاثاء"], slots: ["10:00", "11:00", "12:00"] },
      { name: "د. سارة محمد", days: ["الاثنين", "الأربعاء", "الخميس"], slots: ["13:00", "14:00", "15:00", "16:00"] }
    ]
  },
  {
    id: "eye",
    name: "عيون",
    icon: "👁️",
    keywords: [
      "عين", "عيون", "نظر", "رؤيه", "رؤية", "زغلله", "زغللة",
      "نضاره", "نظارة", "احمرار", "دموع"
    ],
    doctors: [
      { name: "د. هيثم الشريف", days: ["السبت", "الاثنين"], slots: ["11:00", "12:00", "13:00"] },
      { name: "د. رانيا عادل", days: ["الأحد", "الأربعاء"], slots: ["12:00", "13:00", "14:00"] }
    ]
  },
  {
    id: "ortho",
    name: "عظام",
    icon: "🦴",
    keywords: [
      "عظم", "عظام", "كسر", "شرخ", "مفصل", "مفاصل", "ركبه",
      "ركبة", "ظهر", "رقبه", "رقبة", "كتف", "قدم", "رباط", "غضروف"
    ],
    doctors: [
      { name: "د. تامر حسن", days: ["السبت", "الثلاثاء", "الخميس"], slots: ["10:00", "11:00", "12:00"] },
      { name: "د. دينا مصطفى", days: ["الأحد", "الاثنين", "الأربعاء"], slots: ["13:00", "14:00", "15:00"] }
    ]
  },
  {
    id: "peds",
    name: "أطفال",
    icon: "🧒",
    keywords: [
      "طفل", "اطفال", "أطفال", "رضيع", "بيبي", "ابني", "بنتي",
      "تطعيم", "حراره", "حرارة", "حمى", "سخونيه", "سخونية"
    ],
    doctors: [
      { name: "د. وليد ناصر", days: ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"], slots: ["10:00", "11:00", "12:00", "13:00"] }
    ]
  },
  {
    id: "skin",
    name: "جلدية",
    icon: "🧴",
    keywords: [
      "جلد", "جلديه", "جلدية", "حبوب", "طفح", "حكه", "حكة",
      "شعر", "صلع", "اكزيما", "إكزيما", "حساسيه", "حساسية"
    ],
    doctors: [
      { name: "د. ياسمين فتحي", days: ["الأحد", "الثلاثاء", "الخميس"], slots: ["11:00", "12:00", "13:00", "14:00"] }
    ]
  },
  {
    id: "ent",
    name: "أنف وأذن",
    icon: "👂",
    keywords: [
      "ودان", "أذن", "اذن", "انف", "أنف", "حلق", "لوز",
      "زكام", "برد", "كحه", "كحة", "صوت", "جيوب"
    ],
    doctors: [
      { name: "د. عمرو سيد", days: ["السبت", "الاثنين", "الأربعاء"], slots: ["12:00", "13:00", "14:00"] }
    ]
  },
  {
    id: "cardio",
    name: "قلب",
    icon: "❤️",
    keywords: [
      "قلب", "خفقان", "ضغط", "صدر", "ذبحه", "ذبحة",
      "نبض", "شرايين", "كوليسترول"
    ],
    doctors: [
      { name: "د. شريف الجندي", days: ["الأحد", "الثلاثاء"], slots: ["10:00", "11:00", "12:00"] }
    ]
  }
];

const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس"];
const STORAGE_KEY = "smart-clinic-appointments";
const MAX_APPOINTMENTS_PER_SLOT = 3;

// توحيد بعض أشكال الحروف العربية لتقليل اختلافات الكتابة.
function normalizeArabic(value = "") {
  return value
    .toLowerCase()
    .replace(/[أإآ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[ًٌٍَُِّْـ]/g, "")
    .trim();
}

// هذه قواعد كلمات فقط وليست تشخيصًا طبيًا أو ذكاءً اصطناعيًا.
const EMERGENCY_KEYWORDS = [
  "صعوبة في التنفس",
  "مش قادر اتنفس",
  "مش قادره اتنفس",
  "الم شديد في الصدر",
  "الم في الصدر",
  "فقدان الوعي",
  "اغماء",
  "نزيف شديد",
  "شلل مفاجئ",
  "ضعف مفاجئ في جانب",
  "تشنجات مستمره"
];

function triage(symptomsText) {
  const normalizedText = normalizeArabic(symptomsText);

  const emergency = EMERGENCY_KEYWORDS.some((keyword) =>
    normalizedText.includes(normalizeArabic(keyword))
  );

  if (emergency) {
    return { emergency: true, results: [] };
  }

  const scores = SPECIALTIES.map((specialty) => {
    const matched = specialty.keywords.filter((keyword) =>
      normalizedText.includes(normalizeArabic(keyword))
    );

    return {
      specialty,
      score: matched.length,
      matched
    };
  });

  const ranked = scores
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (ranked.length === 0) {
    return { emergency: false, results: [] };
  }

  const totalMatches = ranked.reduce((sum, item) => sum + item.score, 0);

  return {
    emergency: false,
    results: ranked.slice(0, 3).map((item) => ({
      ...item,
      // هذه نسبة توزيع للكلمات المتطابقة وليست احتمالًا طبيًا.
      matchPercentage: Math.round((item.score / totalMatches) * 100)
    }))
  };
}

function countSlotAppointments(appointments, doctorName, day, slot) {
  return appointments.filter(
    (appointment) =>
      appointment.doctor === doctorName &&
      appointment.day === day &&
      appointment.slot === slot
  ).length;
}

function suggestSlot(appointments, doctor, day) {
  const availableSlots = doctor.slots
    .map((slot) => ({
      slot,
      count: countSlotAppointments(appointments, doctor.name, day, slot)
    }))
    .filter((item) => item.count < MAX_APPOINTMENTS_PER_SLOT)
    .sort((a, b) => a.count - b.count);

  return availableSlots[0] || null;
}

function createAppointmentId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function loadAppointments() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Could not load appointments:", error);
    return [];
  }
}

function ConfidenceBar({ label, percentage, highlight }) {
  return (
    <div className={`conf-row${highlight ? " highlight" : ""}`}>
      <span className="conf-label">{label}</span>
      <div className="conf-track">
        <div
          className="conf-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="conf-pct">{percentage}%</span>
    </div>
  );
}

function TriageAssistant({ onPick }) {
  const [symptoms, setSymptoms] = useState("");
  const [result, setResult] = useState(null);

  function analyze() {
    if (!symptoms.trim()) {
      setResult(null);
      return;
    }

    setResult(triage(symptoms));
  }

  return (
    <section className="card">
      <h2>🤖 المساعد الذكي</h2>
      <p className="muted">
        اكتب الأعراض، وسيعرض النظام تخصصًا مقترحًا بناءً على الكلمات الموجودة في وصفك.
      </p>

      <textarea
        value={symptoms}
        onChange={(event) => setSymptoms(event.target.value)}
        placeholder="مثال: عندي ألم في ضرسي ونزيف في اللثة..."
        rows={3}
      />

      <button
        className="primary"
        onClick={analyze}
        disabled={!symptoms.trim()}
      >
        حلّل الأعراض
      </button>

      {result?.emergency && (
        <div className="warn" role="alert">
          الأعراض التي كتبتها قد تشير إلى حالة طارئة. لا تستخدم الحجز العادي؛
          اطلب الإسعاف أو توجّه إلى أقرب قسم طوارئ فورًا.
        </div>
      )}

      {result && !result.emergency && result.results.length === 0 && (
        <p className="warn">
          لم يتم العثور على كلمات كافية لترشيح تخصص. جرّب وصف مكان الألم وطبيعته.
        </p>
      )}

      {result && !result.emergency && result.results.length > 0 && (
        <div className="triage-result">
          <h3>
            التخصص المقترح: {result.results[0].specialty.icon}{" "}
            {result.results[0].specialty.name}
          </h3>

          <p className="muted">
            الكلمات المطابقة: {result.results[0].matched.join("، ")}
          </p>

          <p className="muted">
            النسب التالية توضح توزيع الكلمات المتطابقة فقط، وليست نسبة ثقة طبية.
          </p>

          {result.results.map((item, index) => (
            <ConfidenceBar
              key={item.specialty.id}
              label={item.specialty.name}
              percentage={item.matchPercentage}
              highlight={index === 0}
            />
          ))}

          <button
            className="primary"
            onClick={() => onPick(result.results[0].specialty.id)}
          >
            احجز في {result.results[0].specialty.name} ←
          </button>
        </div>
      )}

      <p className="muted">
        تنبيه: هذا النظام لا يشخّص الأمراض ولا يغني عن استشارة الطبيب.
      </p>
    </section>
  );
}

function BookingForm({ prefillSpecialty, appointments, onBook }) {
  const [patientName, setPatientName] = useState("");
  const [specialtyId, setSpecialtyId] = useState(prefillSpecialty || "");
  const [doctorName, setDoctorName] = useState("");
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (prefillSpecialty) {
      setSpecialtyId(prefillSpecialty);
      setDoctorName("");
      setDay("");
      setSlot("");
    }
  }, [prefillSpecialty]);

  const specialty = SPECIALTIES.find((item) => item.id === specialtyId);
  const doctor = specialty?.doctors.find((item) => item.name === doctorName);
  const suggested = doctor && day
    ? suggestSlot(appointments, doctor, day)
    : null;

  function handleSpecialtyChange(value) {
    setSpecialtyId(value);
    setDoctorName("");
    setDay("");
    setSlot("");
    setError("");
  }

  function handleDoctorChange(value) {
    setDoctorName(value);
    setDay("");
    setSlot("");
    setError("");
  }

  function handleDayChange(value) {
    setDay(value);
    setSlot("");
    setError("");
  }

  function submit() {
    setError("");

    if (!patientName.trim() || !specialty || !doctor || !day || !slot) {
      setError("من فضلك أكمل جميع بيانات الحجز.");
      return;
    }

    if (!doctor.days.includes(day) || !doctor.slots.includes(slot)) {
      setError("الموعد المختار غير صحيح. اختار اليوم والموعد من القائمة.");
      return;
    }

    const bookedCount = countSlotAppointments(
      appointments,
      doctor.name,
      day,
      slot
    );

    if (bookedCount >= MAX_APPOINTMENTS_PER_SLOT) {
      setError("الموعد اكتمل. اختار موعدًا آخر.");
      setSlot("");
      return;
    }

    onBook({
      id: createAppointmentId(),
      patient: patientName.trim(),
      specialty: specialty.name,
      icon: specialty.icon,
      doctor: doctor.name,
      day,
      slot,
      createdAt: Date.now()
    });

    setPatientName("");
    setSlot("");
    setError("");
  }

  return (
    <section className="card">
      <h2>📅 حجز موعد</h2>

      <input
        value={patientName}
        onChange={(event) => setPatientName(event.target.value)}
        placeholder="اسم المريض"
        maxLength={100}
      />

      <select
        value={specialtyId}
        onChange={(event) => handleSpecialtyChange(event.target.value)}
      >
        <option value="">اختار التخصص</option>
        {SPECIALTIES.map((item) => (
          <option key={item.id} value={item.id}>
            {item.icon} {item.name}
          </option>
        ))}
      </select>

      {specialty && (
        <select
          value={doctorName}
          onChange={(event) => handleDoctorChange(event.target.value)}
        >
          <option value="">اختار الدكتور</option>
          {specialty.doctors.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>
      )}

      {doctor && (
        <select
          value={day}
          onChange={(event) => handleDayChange(event.target.value)}
        >
          <option value="">اختار اليوم</option>
          {DAYS.filter((item) => doctor.days.includes(item)).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      )}

      {doctor && day && (
        <div>
          <p className="muted">المواعيد المتاحة يوم {day}:</p>

          <div className="slots">
            {doctor.slots.map((time) => {
              const taken = countSlotAppointments(
                appointments,
                doctor.name,
                day,
                time
              );
              const isFull = taken >= MAX_APPOINTMENTS_PER_SLOT;
              const isSuggested = suggested?.slot === time;

              return (
                <button
                  key={time}
                  type="button"
                  disabled={isFull}
                  className={
                    "slot" +
                    (slot === time ? " chosen" : "") +
                    (isSuggested ? " suggested" : "")
                  }
                  onClick={() => {
                    setSlot(time);
                    setError("");
                  }}
                >
                  {time}
                  {isSuggested && <span className="tag">✨ الأقل زحمة</span>}
                  {isFull ? (
                    <span className="tag busy">مكتمل</span>
                  ) : taken > 0 ? (
                    <span className="tag busy">{taken} محجوز</span>
                  ) : null}
                </button>
              );
            })}
          </div>

          {suggested ? (
            <p className="hint">
              ✨ النظام رشّح {suggested.slot} لأنه الأقل حجزًا والمتاح حاليًا.
            </p>
          ) : (
            <p className="warn">لا توجد مواعيد متاحة لهذا الطبيب في هذا اليوم.</p>
          )}
        </div>
      )}

      {error && <p className="warn" role="alert">{error}</p>}

      <button
        className="primary"
        disabled={
          !patientName.trim() ||
          !specialty ||
          !doctor ||
          !day ||
          !slot
        }
        onClick={submit}
      >
        تأكيد الحجز
      </button>

      <p className="muted">
        الحد الأقصى للحجوزات في الموعد الواحد: {MAX_APPOINTMENTS_PER_SLOT}.
      </p>
    </section>
  );
}

function AppointmentsList({ appointments, onCancel }) {
  return (
    <section className="card">
      <h2>📋 الحجوزات ({appointments.length})</h2>

      {appointments.length === 0 && (
        <p className="muted">مفيش حجوزات لسه.</p>
      )}

      {appointments.map((appointment) => {
        const sameSlot = appointments
          .filter(
            (item) =>
              item.doctor === appointment.doctor &&
              item.day === appointment.day &&
              item.slot === appointment.slot
          )
          .sort((a, b) => a.createdAt - b.createdAt);

        const queue = sameSlot.findIndex(
          (item) => item.id === appointment.id
        ) + 1;

        return (
          <div key={appointment.id} className="appt">
            <span className="appt-icon">{appointment.icon}</span>

            <div className="appt-body">
              <strong>{appointment.patient}</strong> — {appointment.specialty} مع{" "}
              {appointment.doctor}

              <div className="muted">
                {appointment.day} الساعة {appointment.slot} · دورك رقم {queue}
                {" "}· وقت انتظار تقديري ~{(queue - 1) * 15} دقيقة
              </div>
            </div>

            <button
              className="danger"
              onClick={() => onCancel(appointment.id)}
            >
              إلغاء
            </button>
          </div>
        );
      })}
    </section>
  );
}

function StatsBoard({ appointments }) {
  const perDay = useMemo(
    () =>
      DAYS.map((day) => ({
        day,
        count: appointments.filter((item) => item.day === day).length
      })),
    [appointments]
  );

  const max = Math.max(1, ...perDay.map((item) => item.count));

  return (
    <section className="card">
      <h2>📊 زحمة الأسبوع</h2>

      <div className="chart">
        {perDay.map((item) => (
          <div key={item.day} className="bar-col">
            <span className="bar-num">{item.count}</span>
            <div
              className="bar"
              style={{ height: `${(item.count / max) * 100}%` }}
            />
            <span className="bar-label">{item.day}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

function App() {
  const [tab, setTab] = useState("triage");
  const [prefillSpecialty, setPrefillSpecialty] = useState("");
  const [appointments, setAppointments] = useState(loadAppointments);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(appointments));
    } catch (error) {
      console.error("Could not save appointments:", error);
    }
  }, [appointments]);

  function handlePickSpecialty(specialtyId) {
    setPrefillSpecialty(specialtyId);
    setTab("book");
  }

  function handleBook(appointment) {
    setAppointments((current) => [...current, appointment]);
    setTab("board");
  }

  function handleCancel(appointmentId) {
    setAppointments((current) =>
      current.filter((item) => item.id !== appointmentId)
    );
  }

  return (
    <div className="app">
      <header>
        <h1>🏥 عيادة شفاء الذكية</h1>
        <p className="muted">نظام حجز مواعيد ومساعد ترشيح التخصص</p>
      </header>

      <nav className="tabs">
        <button
          className={tab === "triage" ? "active" : ""}
          onClick={() => setTab("triage")}
        >
          🤖 المساعد الذكي
        </button>

        <button
          className={tab === "book" ? "active" : ""}
          onClick={() => setTab("book")}
        >
          📅 الحجز
        </button>

        <button
          className={tab === "board" ? "active" : ""}
          onClick={() => setTab("board")}
        >
          📊 اللوحة
        </button>
      </nav>

      {tab === "triage" && (
        <TriageAssistant onPick={handlePickSpecialty} />
      )}

      {tab === "book" && (
        <BookingForm
          prefillSpecialty={prefillSpecialty}
          appointments={appointments}
          onBook={handleBook}
        />
      )}

      {tab === "board" && (
        <div>
          <StatsBoard appointments={appointments} />
          <AppointmentsList
            appointments={appointments}
            onCancel={handleCancel}
          />
        </div>
      )}

      <footer className="muted">
        مشروع تجريبي — عيادة شفاء الذكية · مبني بـ React
      </footer>
    </div>
  );
}

export default App;

