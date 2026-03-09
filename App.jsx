import { useState, useEffect, useCallback } from "react";
import { supabase } from "./supabase.js";

// ── Brand tokens ─────────────────────────────────────────────────────────────
const G = {
  green:    "#94D600",
  black:    "#000000",
  white:    "#FFFFFF",
  dawnGray: "#9EA1A2",
  duskGray: "#54565A",
  surface:  "#0d0d0d",
  card:     "#161616",
  border:   "#272727",
  borderLt: "#353535",
  inputBg:  "#0a0a0a",
};

// ── Program data ──────────────────────────────────────────────────────────────
// id must match the class_id values you insert into Supabase
const PROGRAMS = {
  kub: {
    icon: "⭐",
    label: "KUB · Ages 1.5–2.5",
    title: "KUB Program",
    sub: "Parent & Me soccer — introducing your toddler to movement, motor skills, balance and the joy of soccer!",
    eye: "Ages 1.5–2.5 · Foundation Level",
    classes: [
      { id: "kub:0", name: "KUB — Morning Session",   time: "Mon & Wed · 9:00 AM – 9:40 AM",  icon: "🌅", total: 10 },
      { id: "kub:1", name: "KUB — Afternoon Session", time: "Tue & Thu · 3:30 PM – 4:10 PM",  icon: "☀️", total: 10 },
      { id: "kub:2", name: "KUB — Weekend Session",   time: "Saturday · 10:00 AM – 10:40 AM", icon: "⭐", total: 10 },
    ],
  },
  littlechamps: {
    icon: "🏅",
    label: "Little Champs · Ages 2.5–3.5",
    title: "Little Champs Program",
    sub: "Parent & Me soccer — building coordination, confidence and teamwork through fun soccer play.",
    eye: "Ages 2.5–3.5 · Foundation Level",
    classes: [
      { id: "lc:0", name: "Little Champs — Morning",   time: "Mon & Wed · 10:00 AM – 10:45 AM", icon: "🌤️", total: 10 },
      { id: "lc:1", name: "Little Champs — Afternoon", time: "Tue & Thu · 4:00 PM – 4:45 PM",   icon: "🏅", total: 10 },
      { id: "lc:2", name: "Little Champs — Weekend",   time: "Saturday · 9:00 AM – 9:45 AM",    icon: "⭐", total: 10 },
    ],
  },
  dtsjr: {
    icon: "🌟",
    label: "Drills to Skills Jr · Ages 3.5–4.5",
    title: "Drills to Skills Jr Program",
    sub: "Independent soccer — dribbling, passing, and foundational skills in a fun, structured group setting.",
    eye: "Ages 3.5–4.5 · Fundamental Level",
    classes: [
      { id: "dts:0", name: "Drills to Skills Jr — Morning",   time: "Mon & Wed · 10:00 AM – 10:50 AM", icon: "⚽", total: 10 },
      { id: "dts:1", name: "Drills to Skills Jr — Afternoon", time: "Tue & Thu · 4:00 PM – 4:50 PM",   icon: "🌟", total: 10 },
      { id: "dts:2", name: "Drills to Skills Jr — Weekend",   time: "Saturday · 9:00 AM – 9:50 AM",    icon: "🏆", total: 10 },
    ],
  },
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function getMonths(dobStr) {
  const dob = new Date(dobStr), now = new Date();
  return (now.getFullYear() - dob.getFullYear()) * 12 + (now.getMonth() - dob.getMonth());
}
function getGroup(m) {
  if (m >= 18 && m < 30) return "kub";
  if (m >= 30 && m < 42) return "littlechamps";
  if (m >= 42 && m < 54) return "dtsjr";
  return null;
}
function spotsLabel(n) {
  if (n <= 0) return { text: "Full",       color: "#e74c3c", bg: "#1a0000" };
  if (n <= 3) return { text: `${n} left`,  color: "#f5a623", bg: "#2a1500" };
  return             { text: `${n} spots`, color: G.dawnGray, bg: "#1c1c1c" };
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  page:       { fontFamily: "'Nunito','Helvetica Neue',sans-serif", background: G.black, color: G.white, minHeight: "100vh" },
  nav:        { background: G.black, borderBottom: "1px solid #1c1c1c", padding: "0 28px", height: 68, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 },
  logoKids:   { color: G.white,  fontWeight: 900, fontSize: "1.45rem", letterSpacing: "0.05em" },
  logoUnited: { color: G.green,  fontWeight: 900, fontSize: "1.45rem", letterSpacing: "0.05em" },
  navTag:     { fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: G.duskGray, border: `1px solid ${G.borderLt}`, padding: "6px 16px", borderRadius: 40 },
  hero:       { background: G.black, borderBottom: `3px solid ${G.green}`, padding: "52px 24px 48px", textAlign: "center" },
  heroEye:    { fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.18em", textTransform: "uppercase", color: G.green, marginBottom: 14 },
  heroH1:     { fontWeight: 900, fontSize: "clamp(2rem,5vw,3rem)", color: G.white, lineHeight: 1.1, letterSpacing: "-0.01em" },
  heroSub:    { marginTop: 12, color: G.dawnGray, fontSize: "0.95rem", fontWeight: 400, maxWidth: 460, margin: "12px auto 0", lineHeight: 1.6 },
  pillars:    { display: "flex", justifyContent: "center", gap: 8, marginTop: 22, flexWrap: "wrap" },
  pillar:     { fontSize: "0.66rem", fontWeight: 800, letterSpacing: "0.12em", textTransform: "uppercase", color: G.black, background: G.green, padding: "5px 14px", borderRadius: 40 },
  stepBar:    { background: G.surface, borderBottom: `1px solid ${G.border}`, display: "flex", justifyContent: "center", alignItems: "center" },
  stepSep:    { width: 32, height: 1, background: G.border, flexShrink: 0 },
  main:       { maxWidth: 640, margin: "0 auto", padding: "36px 20px 80px" },
  secTitle:   { fontWeight: 900, fontSize: "1.5rem", color: G.white, marginBottom: 4, letterSpacing: "-0.01em" },
  secSub:     { color: G.dawnGray, fontSize: "0.88rem", marginBottom: 24, fontWeight: 400, lineHeight: 1.5 },
  card:       { background: G.card, border: `1px solid ${G.border}`, borderRadius: 20, padding: 28, marginBottom: 16 },
  eyebrow:    { fontSize: "0.68rem", fontWeight: 800, letterSpacing: "0.14em", textTransform: "uppercase", color: G.green, marginBottom: 20, display: "flex", alignItems: "center", gap: 10 },
  field:      { marginBottom: 18 },
  fieldLast:  { marginBottom: 0 },
  fieldLabel: { display: "block", fontSize: "0.7rem", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: G.dawnGray, marginBottom: 7 },
  input:      { width: "100%", padding: "13px 16px", background: G.inputBg, border: `1.5px solid ${G.borderLt}`, borderRadius: 8, fontFamily: "inherit", fontSize: "0.95rem", fontWeight: 600, color: G.white, outline: "none", WebkitAppearance: "none", colorScheme: "dark", boxSizing: "border-box" },
  inputErr:   { border: "1.5px solid #e74c3c" },
  inputFocus: { border: `1.5px solid ${G.green}` },
  fErr:       { color: "#e74c3c", fontSize: "0.72rem", marginTop: 5, fontWeight: 700 },
  row:        { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 },
  ageChip:    { display: "flex", alignItems: "center", gap: 14, background: "#080f00", border: `1.5px solid ${G.green}`, borderRadius: 14, padding: "14px 18px", marginTop: 18 },
  ageIcon:    { width: 42, height: 42, background: G.green, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.3rem", flexShrink: 0 },
  noClass:    { background: "#110900", border: "1.5px solid #4a2c00", borderRadius: 14, padding: "16px 18px", marginTop: 18 },
  classList:  { display: "flex", flexDirection: "column", gap: 10 },
  btnPrimary: { display: "block", width: "100%", padding: "15px 20px", fontFamily: "inherit", fontWeight: 800, fontSize: "0.88rem", letterSpacing: "0.08em", textTransform: "uppercase", border: "none", borderRadius: 8, cursor: "pointer", marginTop: 18, background: G.green, color: G.black, boxShadow: "0 4px 20px rgba(148,214,0,0.2)" },
  btnGhost:   { display: "block", width: "100%", padding: "13px 20px", fontFamily: "inherit", fontWeight: 800, fontSize: "0.8rem", letterSpacing: "0.08em", textTransform: "uppercase", border: `1.5px solid ${G.borderLt}`, borderRadius: 8, cursor: "pointer", marginTop: 10, background: "transparent", color: G.dawnGray },
  successWrap:{ textAlign: "center", padding: "12px 0" },
  successIcon:{ width: 80, height: 80, background: G.green, borderRadius: "50%", margin: "0 auto 22px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2rem", color: G.black, fontWeight: 900, boxShadow: "0 12px 40px rgba(148,214,0,0.38)" },
  summaryTable:{ background: G.card, border: `1px solid ${G.border}`, borderRadius: 14, overflow: "hidden", marginTop: 26, textAlign: "left" },
  sr:         { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 18px", borderBottom: `1px solid ${G.border}`, fontSize: "0.85rem" },
  srLast:     { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "13px 18px", fontSize: "0.85rem" },
  srK:        { color: G.dawnGray, fontSize: "0.68rem", textTransform: "uppercase", letterSpacing: "0.1em", fontWeight: 700 },
  srV:        { fontWeight: 800, color: G.white, fontSize: "0.85rem" },
  footer:     { background: G.surface, borderTop: `1px solid ${G.border}`, textAlign: "center", padding: 22, color: G.duskGray, fontSize: "0.7rem", fontWeight: 600, letterSpacing: "0.06em", textTransform: "uppercase" },
  loading:    { display: "flex", alignItems: "center", justifyContent: "center", minHeight: "60vh", color: G.dawnGray, fontSize: "0.9rem" },
  errBanner:  { background: "#1a0000", border: "1px solid #e74c3c", borderRadius: 8, padding: "12px 16px", marginBottom: 16, color: "#e74c3c", fontSize: "0.82rem", fontWeight: 700 },
};

// ── Sub-components ────────────────────────────────────────────────────────────
function StepBar({ step, visible }) {
  if (!visible) return null;
  const labels = ["Child's Age", "Pick a Class", "Sign Up"];
  return (
    <div style={s.stepBar}>
      {[1, 2, 3].map((n, i) => {
        const active = step === n, done = step > n;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center" }}>
            {i > 0 && <div style={s.stepSep} />}
            <div style={{
              display: "flex", alignItems: "center", gap: 9,
              padding: "16px 22px", fontSize: "0.7rem", fontWeight: 800,
              letterSpacing: "0.1em", textTransform: "uppercase", whiteSpace: "nowrap",
              color: active ? G.green : done ? G.dawnGray : G.duskGray,
              borderBottom: `3px solid ${active ? G.green : "transparent"}`,
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", flexShrink: 0,
                border: `2px solid ${active ? G.green : done ? G.borderLt : "currentColor"}`,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.68rem",
                background: active ? G.green : done ? G.borderLt : "transparent",
                color: active ? G.black : done ? G.dawnGray : "currentColor",
              }}>{n}</div>
              <span>{labels[i]}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ClassCard({ cls, available, selected, onSelect }) {
  const full = available <= 0;
  const sl = spotsLabel(available);
  return (
    <div onClick={() => !full && onSelect()} style={{
      background: selected ? "#080f00" : G.inputBg,
      border: `1.5px solid ${selected ? G.green : full ? G.border : G.borderLt}`,
      borderRadius: 14, padding: "15px 16px",
      cursor: full ? "not-allowed" : "pointer",
      display: "flex", alignItems: "center", gap: 13,
      opacity: full ? 0.45 : 1,
      transition: "border-color 0.2s, background 0.2s",
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: selected ? G.green : "#1c1c1c", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.15rem", flexShrink: 0 }}>
        {cls.icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 800, fontSize: "0.88rem", color: G.white }}>{cls.name}</div>
        <div style={{ color: G.dawnGray, fontSize: "0.76rem", marginTop: 2 }}>{cls.time}</div>
      </div>
      <div style={{ fontSize: "0.65rem", fontWeight: 800, letterSpacing: "0.07em", textTransform: "uppercase", padding: "4px 10px", borderRadius: 40, flexShrink: 0, background: selected && !full ? G.green : sl.bg, color: selected && !full ? G.black : sl.color }}>
        {sl.text}
      </div>
      <div style={{ width: 20, height: 20, borderRadius: "50%", border: `2px solid ${selected ? G.green : G.borderLt}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "0.6rem", fontWeight: 900, background: selected ? G.green : "transparent", color: selected ? G.black : "transparent" }}>✓</div>
    </div>
  );
}

function FormField({ label, id, type = "text", placeholder, value, onChange, error, last }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={last ? s.fieldLast : s.field}>
      <label style={s.fieldLabel} htmlFor={id}>{label}</label>
      <input id={id} type={type} placeholder={placeholder} value={value}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ ...s.input, ...(error ? s.inputErr : focused ? s.inputFocus : {}) }}
      />
      {error && <div style={s.fErr}>{error}</div>}
    </div>
  );
}

function Eyebrow({ children }) {
  return (
    <div style={s.eyebrow}>
      {children}
      <div style={{ flex: 1, height: 1, background: G.border }} />
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [step, setStep]           = useState(1);
  const [showSteps, setShowSteps] = useState(true);
  const [spots, setSpots]         = useState(null);   // null = loading
  const [loadError, setLoadError] = useState(false);

  // Step 1
  const [dob, setDob]         = useState("");
  const [dobError, setDobError] = useState("");
  const [group, setGroup]     = useState(null);

  // Step 2
  const [selectedClass, setSelectedClass] = useState(null);

  // Step 3
  const [form, setForm]     = useState({ pFirst:"", pLast:"", pEmail:"", pPhone:"", cFirst:"", cLast:"" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  // Step 4
  const [confirmation, setConfirmation] = useState(null);

  // ── Load spots from Supabase on mount ────────────────────────────────────────
  const loadSpots = useCallback(async () => {
    setLoadError(false);
    try {
      const { data, error } = await supabase
        .from("class_spots")
        .select("class_id, available_spots");

      if (error) throw error;

      // Build a lookup map: { "kub:0": 8, "kub:1": 10, ... }
      const map = {};
      data.forEach(row => { map[row.class_id] = row.available_spots; });

      // Fill in any class not yet in DB with its default total
      for (const p of Object.values(PROGRAMS)) {
        for (const cls of p.classes) {
          if (!(cls.id in map)) map[cls.id] = cls.total;
        }
      }
      setSpots(map);
    } catch (err) {
      console.error("Failed to load spots:", err);
      setLoadError(true);
    }
  }, []);

  useEffect(() => { loadSpots(); }, [loadSpots]);

  // ── Step 1 ────────────────────────────────────────────────────────────────
  function handleDob(val) {
    setDob(val); setDobError(""); setGroup(null);
    if (val) setGroup(getGroup(getMonths(val)));
  }

  function goToSchedule() {
    if (!group) { setDobError("Please enter a valid date of birth."); return; }
    setSelectedClass(null);
    setStep(2);
  }

  // ── Step 3: Submit ────────────────────────────────────────────────────────
  async function submitForm() {
    // Validate
    const newErrors = {};
    if (!form.pFirst.trim()) newErrors.pFirst = "Required";
    if (!form.pLast.trim())  newErrors.pLast  = "Required";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.pEmail)) newErrors.pEmail = "Please enter a valid email";
    if (!form.pPhone.trim()) newErrors.pPhone = "Required";
    if (!form.cFirst.trim()) newErrors.cFirst = "Required";
    if (!form.cLast.trim())  newErrors.cLast  = "Required";
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const prog = PROGRAMS[group];
    const cls  = prog.classes[selectedClass];

    setSubmitting(true);
    try {
      // 1. Decrement spots atomically via Supabase RPC (prevents double-booking)
      const { data, error } = await supabase.rpc("decrement_spot", {
        p_class_id: cls.id,
      });

      if (error) throw error;

      // RPC returns { success: bool, remaining: int }
      if (!data.success) {
        alert("Sorry — this session just filled up. Please go back and choose another.");
        setStep(2);
        return;
      }

      // 2. Save registration record
      await supabase.from("registrations").insert({
        class_id:     cls.id,
        class_name:   cls.name,
        program:      prog.label.split("·")[0].trim(),
        parent_first: form.pFirst,
        parent_last:  form.pLast,
        email:        form.pEmail,
        phone:        form.pPhone,
        child_first:  form.cFirst,
        child_last:   form.cLast,
      });

      // 3. Update local spots display
      setSpots(prev => ({ ...prev, [cls.id]: data.remaining }));

      setConfirmation({
        child:     `${form.cFirst} ${form.cLast}`,
        program:   prog.label.split("·")[0].trim(),
        className: cls.name,
        schedule:  cls.time,
        parent:    `${form.pFirst} ${form.pLast}`,
        email:     form.pEmail,
        phone:     form.pPhone,
        remaining: data.remaining,
        total:     cls.total,
      });
      setShowSteps(false);
      setStep(4);
    } catch (err) {
      console.error("Registration failed:", err);
      alert("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetForm() {
    setDob(""); setDobError(""); setGroup(null);
    setSelectedClass(null);
    setForm({ pFirst:"", pLast:"", pEmail:"", pPhone:"", cFirst:"", cLast:"" });
    setErrors({}); setConfirmation(null);
    setShowSteps(true); setStep(1);
    loadSpots(); // refresh spots in case others registered
  }

  const prog = group ? PROGRAMS[group] : null;

  // ── Loading / error states ────────────────────────────────────────────────
  if (spots === null) {
    return (
      <div style={s.page}>
        <nav style={s.nav}>
          <div><span style={s.logoKids}>KIDS</span><span style={s.logoUnited}>UNITED</span></div>
        </nav>
        <div style={s.loading}>
          {loadError
            ? "⚠️ Could not load class availability. Please refresh the page."
            : "Loading class availability…"}
        </div>
      </div>
    );
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div style={s.page}>

      {/* NAV */}
      <nav style={s.nav}>
        <div><span style={s.logoKids}>KIDS</span><span style={s.logoUnited}>UNITED</span></div>
        <div style={s.navTag}>Class Registration</div>
      </nav>

      {/* HERO */}
      <div style={s.hero}>
        <div style={s.heroEye}>Early Development Soccer Programs · Ages 1.5–4.5</div>
        <h1 style={s.heroH1}>Register for a <span style={{ color: G.green }}>Class</span></h1>
        <p style={s.heroSub}>Helping children develop healthy, active, and self-confident lives through soccer.</p>
        <div style={s.pillars}>
          {["Brain","Body","Life","Soccer"].map(p => <span key={p} style={s.pillar}>{p}</span>)}
        </div>
      </div>

      <StepBar step={step} visible={showSteps} />

      <div style={s.main}>

        {/* ── STEP 1: DOB ── */}
        {step === 1 && (
          <div>
            <div style={s.secTitle}>Child's <span style={{ color: G.green }}>Birthday</span></div>
            <div style={s.secSub}>We'll match your child to the right program for their age and stage of development.</div>
            <div style={s.card}>
              <Eyebrow>Step 1 of 3 — Date of Birth</Eyebrow>
              <div style={s.field}>
                <label style={s.fieldLabel} htmlFor="dob">Date of Birth</label>
                <input id="dob" type="date" value={dob}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={e => handleDob(e.target.value)}
                  style={{ ...s.input, ...(dobError ? s.inputErr : {}) }}
                />
                {dobError && <div style={s.fErr}>{dobError}</div>}
              </div>
              {group && prog && (
                <div style={s.ageChip}>
                  <div style={s.ageIcon}>{prog.icon}</div>
                  <div>
                    <div style={{ fontWeight: 900, fontSize: "0.9rem", color: G.white }}>{prog.label}</div>
                    <div style={{ fontSize: "0.78rem", color: G.dawnGray, marginTop: 2 }}>
                      {prog.classes.filter(c => (spots[c.id] ?? c.total) > 0).length} session(s) with availability · {prog.eye.split("·")[1].trim()}
                    </div>
                  </div>
                </div>
              )}
              {dob && !group && (
                <div style={s.noClass}>
                  <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "#e8a000" }}>No classes available for this age.</div>
                  <div style={{ fontSize: "0.8rem", color: G.duskGray, marginTop: 3 }}>
                    These programs serve children ages 1.5–4.5. Visit kidsunited.com to explore our full range!
                  </div>
                </div>
              )}
            </div>
            <button style={s.btnPrimary} onClick={goToSchedule}>See Available Classes →</button>
          </div>
        )}

        {/* ── STEP 2: CLASS SELECTION ── */}
        {step === 2 && prog && (
          <div>
            <div style={s.secTitle}><span style={{ color: G.green }}>{prog.title.split(" ")[0]}</span> {prog.title.split(" ").slice(1).join(" ")}</div>
            <div style={s.secSub}>{prog.sub}</div>
            <div style={s.card}>
              <Eyebrow>{prog.eye}</Eyebrow>
              <div style={s.classList}>
                {prog.classes.map((cls, i) => (
                  <ClassCard key={cls.id} cls={cls}
                    available={spots[cls.id] ?? cls.total}
                    selected={selectedClass === i}
                    onSelect={() => setSelectedClass(i)}
                  />
                ))}
              </div>
            </div>
            <button
              style={{ ...s.btnPrimary, opacity: selectedClass === null ? 0.35 : 1, cursor: selectedClass === null ? "not-allowed" : "pointer" }}
              onClick={() => selectedClass !== null && setStep(3)}
              disabled={selectedClass === null}
            >Continue →</button>
            <button style={s.btnGhost} onClick={() => setStep(1)}>← Change birth date</button>
          </div>
        )}

        {/* ── STEP 3: FORM ── */}
        {step === 3 && (
          <div>
            <div style={s.secTitle}>Your <span style={{ color: G.green }}>Details</span></div>
            <div style={s.secSub}>Almost done! We just need a few details to complete registration.</div>
            <div style={s.card}>
              <Eyebrow>Parent / Guardian</Eyebrow>
              <div style={s.row}>
                <FormField label="First Name" id="pFirst" placeholder="Jane"  value={form.pFirst} onChange={v => setForm(f=>({...f,pFirst:v}))} error={errors.pFirst} />
                <FormField label="Last Name"  id="pLast"  placeholder="Smith" value={form.pLast}  onChange={v => setForm(f=>({...f,pLast:v}))}  error={errors.pLast} />
              </div>
              <FormField label="Email Address" id="pEmail" type="email" placeholder="jane@example.com" value={form.pEmail} onChange={v => setForm(f=>({...f,pEmail:v}))} error={errors.pEmail} />
              <FormField label="Phone Number"  id="pPhone" type="tel"   placeholder="(555) 000-0000"   value={form.pPhone} onChange={v => setForm(f=>({...f,pPhone:v}))} error={errors.pPhone} last />
            </div>
            <div style={s.card}>
              <Eyebrow>Child's Info</Eyebrow>
              <div style={s.row}>
                <FormField label="Child's First Name" id="cFirst" placeholder="Alex"  value={form.cFirst} onChange={v => setForm(f=>({...f,cFirst:v}))} error={errors.cFirst} />
                <FormField label="Child's Last Name"  id="cLast"  placeholder="Smith" value={form.cLast}  onChange={v => setForm(f=>({...f,cLast:v}))}  error={errors.cLast} last />
              </div>
            </div>
            <button style={{ ...s.btnPrimary, opacity: submitting ? 0.6 : 1 }} onClick={submitForm} disabled={submitting}>
              {submitting ? "Registering…" : "Complete Registration ✓"}
            </button>
            <button style={s.btnGhost} onClick={() => setStep(2)}>← Change class selection</button>
          </div>
        )}

        {/* ── STEP 4: CONFIRMATION ── */}
        {step === 4 && confirmation && (
          <div style={s.successWrap}>
            <div style={s.successIcon}>✓</div>
            <h2 style={{ fontWeight: 900, fontSize: "2rem", color: G.white, marginBottom: 10 }}>
              Let's <span style={{ color: G.green }}>Goooooal!</span>
            </h2>
            <p style={{ color: G.dawnGray, fontSize: "0.92rem", maxWidth: 380, margin: "0 auto", lineHeight: 1.65 }}>
              You're all set! Check your email for class details, location info, and what to bring on your first day.
            </p>
            <div style={s.summaryTable}>
              {[
                ["Child",    confirmation.child],
                ["Program",  confirmation.program],
                ["Class",    confirmation.className],
                ["Schedule", confirmation.schedule],
                ["Parent",   confirmation.parent],
                ["Email",    confirmation.email],
                ["Phone",    confirmation.phone],
              ].map(([k, v], i, arr) => (
                <div key={k} style={i < arr.length - 1 ? s.sr : s.srLast}>
                  <span style={s.srK}>{k}</span>
                  <span style={s.srV}>{v}</span>
                </div>
              ))}
              <div style={s.sr}>
                <span style={s.srK}>Spots Remaining</span>
                <span style={{ ...s.srV, color: confirmation.remaining <= 3 ? "#f5a623" : G.green }}>
                  {confirmation.remaining} of {confirmation.total}
                </span>
              </div>
            </div>
            <button style={{ ...s.btnPrimary, maxWidth: 360, margin: "28px auto 0" }} onClick={resetForm}>
              Register Another Child
            </button>
          </div>
        )}

      </div>

      {/* FOOTER */}
      <div style={s.footer}>
        © 2026 <span style={{ color: G.green, fontWeight: 900 }}>KIDSUNITED</span>. All Rights Reserved.
        &nbsp;·&nbsp; Brain. Body. Life. Soccer.
      </div>

    </div>
  );
}
