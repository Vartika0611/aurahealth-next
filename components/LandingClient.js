"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Header from "@/components/Header";
import AuthModal from "@/components/AuthModal";

/* ─── Scroll-reveal hook ─────────────────────────────────────────────────── */
function useScrollReveal() {
  useEffect(() => {
    const observe = () => {
      const els = document.querySelectorAll(".reveal, .reveal-stagger");
      if (!els.length) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1 }
      );
      els.forEach((el) => observer.observe(el));
      return () => observer.disconnect();
    };
    const cleanup = observe();
    return cleanup;
  }, []);
}

/* ─── Animated counter ───────────────────────────────────────────────────── */
function AnimatedCounter({ target, suffix = "", duration = 1800 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const start = performance.now();
          const step = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * target));
            if (progress < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [target, duration]);

  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>;
}

/* ─── Data ───────────────────────────────────────────────────────────────── */
const DOCTORS = [
  { name: "Dr. Maya Patel",  specialty: "Internal Medicine", img: "/images/doctor_maya.png",   bio: "15+ years guiding patients through complex diagnoses with compassion and precision.",                    tag: "bg-blue-50 text-blue-700" },
  { name: "Dr. Samuel Lee",  specialty: "Cardiology",        img: "/images/doctor_samuel.png", bio: "Board-certified cardiologist specialising in preventive care and cardiac rehabilitation.",              tag: "bg-red-50 text-red-700" },
  { name: "Dr. Anika Shah",  specialty: "Nutrition",         img: "/images/doctor_anika.png",  bio: "Holistic nutrition expert helping patients achieve sustainable lifestyle transformations.",              tag: "bg-green-50 text-green-700" },
  { name: "Dr. Jordan Kim",  specialty: "Mental Health",     img: "/images/doctor_jordan.png", bio: "Licensed therapist focused on anxiety, burnout, and evidence-based cognitive therapy.",                tag: "bg-purple-50 text-purple-700" },
  { name: "Dr. Priya Rao",   specialty: "Endocrinology",     img: "/images/doctor_priya.png",  bio: "Endocrinology specialist with deep expertise in diabetes management and hormonal health.",             tag: "bg-amber-50 text-amber-700" },
  { name: "Dr. Elias Gomez", specialty: "Pulmonology",       img: "/images/doctor_elias.png",  bio: "Respiratory medicine expert helping patients breathe better and live with more vitality.",             tag: "bg-teal-50 text-teal-700" },
];

const FEATURES = [
  { icon: "🩺", title: "Expert Specialists",  desc: "Board-certified doctors across 20+ specialties, vetted for excellence." },
  { icon: "⚡", title: "Instant Booking",     desc: "Confirm your consultation slot in under 2 minutes, no paperwork." },
  { icon: "🔒", title: "Secure & Private",    desc: "Your health data is encrypted and never shared without consent." },
  { icon: "📱", title: "On Any Device",       desc: "Access your records, bookings, and results from phone, tablet, or desktop." },
];

const TESTIMONIALS = [
  { quote: "I booked a consultation in under 3 minutes. Dr. Patel was thorough, caring, and answered every question I had.", author: "Rohan M.",  role: "Patient, Mumbai",    avatar: "RM", color: "bg-blue-100 text-blue-700" },
  { quote: "AuraHealth is the most seamless medical booking experience I've ever had. Highly recommend Dr. Lee!",            author: "Priya S.",  role: "Patient, Bengaluru", avatar: "PS", color: "bg-teal-100 text-teal-700" },
  { quote: "The nutrition plan from Dr. Shah completely changed my relationship with food. Life-changing!",                   author: "James K.",  role: "Patient, New Delhi", avatar: "JK", color: "bg-green-100 text-green-700" },
];

/* ─── Component ──────────────────────────────────────────────────────────── */
export default function LandingClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [modalOpen,   setModalOpen]   = useState(false);
  const [initialTab,  setInitialTab]  = useState("signup");
  const [pendingNext, setPendingNext] = useState(null); // where to go after auth
  const [user,        setUser]        = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useScrollReveal();

  /* Fetch session on mount */
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoadingUser(false));
  }, []);

  /* Pre-open modal when redirected back from a protected route */
  useEffect(() => {
    const authParam = searchParams.get("auth");
    if (authParam === "login" || authParam === "signup") {
      setInitialTab(authParam);
      setPendingNext(searchParams.get("next") || "/booking");
      setModalOpen(true);
    }
  }, [searchParams]);

  /**
   * Open the auth modal.
   * @param {string} next - route to push after successful auth (defaults to null = stay)
   * @param {'signup'|'login'} tab
   */
  function requireAuth(next = "/booking", tab = "signup") {
    if (user) {
      // Already logged in — go straight there
      router.push(next);
      return;
    }
    setPendingNext(next);
    setInitialTab(tab);
    setModalOpen(true);
  }

  function handleAuthSuccess(authUser) {
    setUser(authUser);
    setTimeout(() => {
      setModalOpen(false);
      if (pendingNext) {
        router.push(pendingNext);
        setPendingNext(null);
      }
    }, 400);
  }

  /* ── Full page (visible to ALL visitors) ─────────────────────────────── */
  return (
    <main className="min-h-screen bg-aura-bg overflow-x-hidden">
      {/* Header — shows Login btn when logged out, Dashboard+Book when logged in */}
      <Header
        user={user}
        loadingUser={loadingUser}
        onBookClick={() => requireAuth("/booking", user ? "login" : "signup")}
      />

      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section
        id="home"
        className="relative overflow-hidden bg-gradient-to-br from-[#0f172a] via-[#1e3a8a] to-[#0f766e] text-white"
      >
        <div className="absolute inset-0">
          <Image src="/images/hero_bg.png" alt="" fill className="object-cover opacity-15" priority />
        </div>
        <div className="absolute top-16 right-8 h-72 w-72 rounded-full bg-teal-400/10 blur-3xl animate-float-slow pointer-events-none" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-blue-600/10 blur-3xl animate-float pointer-events-none" />

        <div className="relative mx-auto flex max-w-6xl flex-col items-center px-6 py-24 text-center sm:py-36">
          <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-sm font-semibold text-white/90 backdrop-blur-sm reveal">
            <span className="h-2 w-2 rounded-full bg-teal-400 animate-pulse" />
            Global Healthcare Standards · 6 Specialties
          </span>

          <h1 className="reveal max-w-4xl text-4xl font-extrabold leading-tight sm:text-6xl lg:text-7xl">
            Compassionate Care.{" "}
            <span className="gradient-text">Advanced Medicine.</span>
          </h1>

          <p className="reveal mt-6 max-w-xl text-lg leading-8 text-white/70 sm:text-xl">
            AuraHealth Alliance pairs board-certified specialists with modern
            diagnostics. Book a one-on-one consultation with the next available
            doctor in minutes.
          </p>

          <div className="reveal mt-10 flex flex-col items-center gap-3 sm:flex-row">
            {user ? (
              <>
                <p className="text-sm text-white/60">
                  Signed in as <span className="font-semibold text-teal-300">{user.email}</span>
                </p>
              </>
            ) : null}
          </div>

          <div className="reveal mt-4 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              id="hero-book-btn"
              onClick={() => requireAuth("/booking")}
              className="btn-pulse aura-focus rounded-2xl bg-white px-8 py-4 text-base font-bold text-aura-primary shadow-2xl transition hover:bg-aura-primaryLight hover:-translate-y-1"
            >
              Book Appointment →
            </button>
            <a
              href="#specialists"
              className="aura-focus rounded-2xl border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white backdrop-blur-sm transition hover:bg-white/20 hover:-translate-y-1"
            >
              Meet Our Doctors
            </a>
          </div>
        </div>

        <div className="relative h-16 sm:h-24">
          <svg viewBox="0 0 1440 96" className="absolute bottom-0 w-full" preserveAspectRatio="none">
            <path d="M0,64 C360,96 1080,32 1440,64 L1440,96 L0,96 Z" fill="#f8fafc" />
          </svg>
        </div>
      </section>

      {/* ══ STATS ════════════════════════════════════════════════════════════ */}
      <section className="bg-aura-bg py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="reveal-stagger grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "Happy Patients", target: 12000, suffix: "+", icon: "😊", color: "text-aura-primary" },
              { label: "Expert Doctors",  target: 6,     suffix: "",  icon: "🩺", color: "text-aura-secondary" },
              { label: "Specialties",     target: 6,     suffix: "",  icon: "🏥", color: "text-blue-600" },
              { label: "Years of Care",   target: 8,     suffix: "+", icon: "⭐", color: "text-amber-500" },
            ].map(({ label, target, suffix, icon, color }) => (
              <div key={label} className="stat-card rounded-2xl border border-aura-border bg-white p-6 text-center shadow-sm">
                <div className="text-3xl mb-2">{icon}</div>
                <div className={`text-4xl font-extrabold ${color}`}>
                  <AnimatedCounter target={target} suffix={suffix} />
                </div>
                <div className="mt-1 text-sm font-medium text-aura-muted">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ═════════════════════════════════════════════════════════ */}
      <section className="border-t border-aura-border bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="reveal text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-aura-primary">Why AuraHealth</p>
            <h2 className="mt-3 text-3xl font-extrabold text-aura-ink sm:text-4xl">
              Built around <span className="gradient-text">your wellbeing</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-aura-muted">
              Everything you need for a seamless, safe, and supportive healthcare experience — in one place.
            </p>
          </div>
          <div className="reveal-stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className="feature-card rounded-2xl border border-aura-border bg-aura-bg p-7 text-center">
                <div className="feature-icon mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-aura-primaryLight text-3xl shadow-sm">{icon}</div>
                <h3 className="text-lg font-bold text-aura-ink">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-aura-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ ABOUT ════════════════════════════════════════════════════════════ */}
      <section id="about" className="bg-aura-bg py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="reveal reveal-left relative">
              <div className="overflow-hidden rounded-3xl shadow-2xl">
                <Image
                  src="/images/team_photo.png"
                  alt="AuraHealth care team"
                  width={640}
                  height={480}
                  className="h-72 w-full object-cover sm:h-96 doctor-img"
                />
              </div>
              <div className="absolute -bottom-5 -right-4 glass-card rounded-2xl px-5 py-3 shadow-lg animate-float">
                <p className="text-sm font-bold text-aura-ink">⭐ 4.9 / 5 rating</p>
                <p className="text-xs text-aura-muted">from 3,200+ reviews</p>
              </div>
            </div>

            <div className="reveal reveal-right">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-aura-primary mb-3">About Us</p>
              <h2 className="text-3xl font-extrabold text-aura-ink sm:text-4xl">
                Expert care, <span className="gradient-text">personalized for you</span>
              </h2>
              <p className="mt-5 text-lg leading-8 text-aura-muted">
                AuraHealth brings together experienced specialists, modern diagnostics,
                and a seamless patient experience. Whether you need a consultation,
                follow-up care, or a specialist referral, our team guides you every step.
              </p>
              <div className="mt-8 grid grid-cols-2 gap-4">
                {[
                  ["Trusted clinicians", "Board-certified specialists."],
                  ["Fast access",        "Confirmations in minutes."],
                  ["Secure care",        "Data secured by modern standards."],
                  ["Personal guidance",  "Support for every appointment."],
                ].map(([t, d]) => (
                  <div key={t} className="flex items-start gap-2">
                    <span className="mt-0.5 text-aura-secondary text-lg">✓</span>
                    <div>
                      <p className="text-sm font-semibold text-aura-ink">{t}</p>
                      <p className="mt-0.5 text-xs text-aura-muted">{d}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ SPECIALISTS ══════════════════════════════════════════════════════ */}
      <section id="specialists" className="border-t border-aura-border bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="reveal text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-aura-primary">Our Team</p>
            <h2 className="mt-3 text-3xl font-extrabold text-aura-ink sm:text-4xl">
              Meet your <span className="gradient-text">care team</span>
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-aura-muted">
              Select from a network of top specialists — each board-certified, deeply experienced,
              and committed to your outcomes.
            </p>
          </div>

          <div className="reveal-stagger grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {DOCTORS.map(({ name, specialty, img, bio, tag }) => (
              <div key={name} className="doctor-card group overflow-hidden rounded-3xl border border-aura-border bg-white shadow-sm">
                {/* Photo */}
                <div className="relative overflow-hidden h-56 bg-aura-bg">
                  <Image
                    src={img}
                    alt={name}
                    fill
                    className="doctor-img object-cover object-top"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                  {/* Hover overlay — triggers auth if needed */}
                  <div className="absolute inset-0 bg-gradient-to-t from-aura-primary/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400 flex items-end p-5">
                    <button
                      type="button"
                      onClick={() => requireAuth("/booking")}
                      className="w-full rounded-xl bg-white py-2.5 text-sm font-bold text-aura-primary hover:bg-aura-primaryLight transition"
                    >
                      Book with {name.split(" ")[1]} →
                    </button>
                  </div>
                </div>

                <div className="p-6">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${tag}`}>
                    {specialty}
                  </span>
                  <h3 className="mt-2 text-lg font-bold text-aura-ink">{name}</h3>
                  <p className="mt-2 text-sm leading-6 text-aura-muted">{bio}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-1 text-amber-400 text-sm">
                      {"★★★★★"}
                      <span className="ml-1 text-aura-muted text-xs">(4.9)</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => requireAuth("/booking")}
                      className="aura-focus text-xs font-semibold text-aura-primary hover:underline"
                    >
                      Schedule →
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="reveal mt-12 text-center">
            <button
              type="button"
              id="specialists-book-btn"
              onClick={() => requireAuth("/booking")}
              className="aura-focus inline-flex items-center gap-2 rounded-2xl bg-aura-primary px-8 py-4 text-base font-bold text-white shadow-aura transition hover:bg-aura-primaryHover hover:-translate-y-1"
            >
              Book a Consultation <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ══ TESTIMONIALS ═════════════════════════════════════════════════════ */}
      <section className="bg-gradient-to-br from-[#0f172a] to-[#1e3a8a] py-20">
        <div className="mx-auto max-w-6xl px-6">
          <div className="reveal text-center mb-14">
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-teal-400">Patient Stories</p>
            <h2 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">What our patients say</h2>
          </div>
          <div className="reveal-stagger grid gap-6 sm:grid-cols-3">
            {TESTIMONIALS.map(({ quote, author, role, avatar, color }) => (
              <div key={author} className="testimonial-card rounded-3xl border border-white/10 bg-white/5 p-7 backdrop-blur-sm">
                <div className="mb-4 text-teal-400 text-2xl">&quot;</div>
                <p className="text-white/80 text-sm leading-7 italic">{quote}</p>
                <div className="mt-6 flex items-center gap-3">
                  <span className={`inline-flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold ${color}`}>{avatar}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{author}</p>
                    <p className="text-xs text-white/50">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ CONTACT ══════════════════════════════════════════════════════════ */}
      <section id="contact" className="border-t border-aura-border bg-white py-20">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
            <div className="reveal reveal-left">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-aura-primary mb-3">Get In Touch</p>
              <h2 className="text-3xl font-extrabold text-aura-ink sm:text-4xl">
                Contact <span className="gradient-text">AuraHealth</span>
              </h2>
              <p className="mt-5 text-lg leading-8 text-aura-muted">
                Have questions or need support? Our care team is standing by to help with appointments,
                billing, and clinical inquiries.
              </p>
              <div className="mt-8 space-y-4">
                {[
                  { icon: "✉️", label: "Email", value: "hello@aurahealthalliance.org", href: "mailto:hello@aurahealthalliance.org" },
                  { icon: "📞", label: "Phone", value: "+1 (800) 123-4567",            href: "tel:+18001234567" },
                  { icon: "🕐", label: "Hours", value: "Mon–Fri, 8am–6pm ET",          href: null },
                ].map(({ icon, label, value, href }) => (
                  <div key={label} className="flex items-center gap-4">
                    <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-aura-primaryLight text-xl">{icon}</span>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-aura-muted">{label}</p>
                      {href
                        ? <a href={href} className="text-sm font-semibold text-aura-ink hover:text-aura-primary transition">{value}</a>
                        : <p className="text-sm font-semibold text-aura-ink">{value}</p>
                      }
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="reveal reveal-right">
              <div className="rounded-3xl bg-gradient-to-br from-aura-primary to-aura-secondary p-[2px] shadow-2xl">
                <div className="rounded-3xl bg-white p-8">
                  <h3 className="text-xl font-bold text-aura-ink">Ready to get started?</h3>
                  <p className="mt-2 text-sm text-aura-muted">
                    Join thousands of patients who&apos;ve taken control of their health with AuraHealth.
                  </p>
                  <div className="mt-6 space-y-3">
                    <button
                      type="button"
                      id="contact-book-btn"
                      onClick={() => requireAuth("/booking")}
                      className="aura-focus w-full rounded-xl bg-aura-primary py-3.5 text-sm font-bold text-white transition hover:bg-aura-primaryHover"
                    >
                      {user ? "Book Appointment" : "Sign Up & Book"}
                    </button>
                    {user && (
                      <button
                        type="button"
                        id="contact-dashboard-btn"
                        onClick={() => router.push(user.role === "admin" ? "/admin" : "/dashboard")}
                        className="aura-focus w-full rounded-xl border border-aura-border py-3.5 text-sm font-bold text-aura-ink transition hover:bg-aura-bg"
                      >
                        Go to Dashboard
                      </button>
                    )}
                  </div>
                  <div className="mt-6 flex items-center justify-center gap-6 text-xs text-aura-muted">
                    <span>🔒 HIPAA Compliant</span>
                    <span>✓ SSL Secured</span>
                    <span>🩺 24/7 Support</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══ FOOTER ═══════════════════════════════════════════════════════════ */}
      <footer className="border-t border-aura-border bg-aura-bg py-8">
        <div className="mx-auto max-w-6xl px-6 flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
          <div className="flex items-center gap-2 font-extrabold text-aura-ink">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-aura-primary text-white text-sm">+</span>
            Aura<span className="text-aura-secondary">Health</span>
          </div>
          <p className="text-xs text-aura-muted">© 2026 AuraHealth Alliance. All rights reserved.</p>
          <div className="flex gap-4 text-xs text-aura-muted">
            <a href="#" className="hover:text-aura-primary transition">Privacy</a>
            <a href="#" className="hover:text-aura-primary transition">Terms</a>
            <a href="#contact" className="hover:text-aura-primary transition">Contact</a>
          </div>
        </div>
      </footer>

      {/* Auth modal — appears over the landing page, never navigates away */}
      <AuthModal
        open={modalOpen}
        initialTab={initialTab}
        onClose={() => { setModalOpen(false); setPendingNext(null); }}
        onAuthSuccess={handleAuthSuccess}
      />
    </main>
  );
}
