"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkle } from "./icons.jsx";

const PARENT_PLACEHOLDERS = [
  { id: "parent-01", number: "۰۱", theme: "lilac" },
  { id: "parent-02", number: "۰۲", theme: "mint" },
  { id: "parent-03", number: "۰۳", theme: "peach" },
];

const STUDENT_PLACEHOLDERS = [
  { id: "student-01", number: "۰۱", theme: "lime", character: "/characters/luko-learning-v2.png" },
  { id: "student-02", number: "۰۲", theme: "sky", character: "/characters/luko-garden-v2.png" },
  { id: "student-03", number: "۰۳", theme: "lilac", character: "/characters/luko-profile-v2.png" },
];

/*
 * «صدای متخصصان آموزش» — با اسکرول، ردیف کارت‌ها می‌لغزد تا کارت سوم:
 * کارت اول → اسکرول → کارت دوم → اسکرول → کارت سوم (و بعد می‌ماند روی سومی).
 * هر کارت = کارت شیشه‌ای متن (چپ) + کارت مربع عکس (راست، نسبت ۱:۱)؛
 * کارت‌های کناری مثل کاروسل کمی از لبه‌های صفحه پیداهستند.
 */
const EXPERT_CARDS = [
  {
    id: "expert-01",
    tone: "violet",
    stat: "۱۵+",
    statLabel: "سال تجربه‌ی آموزش",
    quote: "«لوکو یادگیری را از یک تکلیف خشک به ماجراجویی‌ای تبدیل می‌کند که کودک خودش دنبالش می‌دود.»",
    name: "دکتر مریم احمدی",
    role: "متخصص تعلیم و تربیت",
    character: "/characters/luko-learning-v2.png",
  },
  {
    id: "expert-02",
    tone: "mint",
    stat: "۸۰۰+",
    statLabel: "دانش‌آموز در کلاس‌های من",
    quote: "«بازی‌های لوکو را بهترین تمرینِ درسی برای بچه‌ها پیدا کردم؛ حالا مشتاق‌تر از همیشه‌اند.»",
    name: "محمد رضایی",
    role: "معلم پایه‌ی ششم ابتدایی",
    character: "/characters/luko-club-v2.png",
  },
  {
    id: "expert-03",
    tone: "peach",
    stat: "۴۰+",
    statLabel: "مدرسه‌ی همکار با لوکو",
    quote: "«گزارش‌های لوکو کمک می‌کند پیشرفت هر کودک را دقیق و قدم‌به‌قدم دنبال کنم.»",
    name: "الهام کاظمی",
    role: "روانشناس کودک",
    character: "/characters/luko-health-v2.png",
  },
];

const EXPERT_STEP_LABELS = ["۰۱", "۰۲", "۰۳"];

function PersonPlaceholder({ size = 27 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 27c.9-5.2 4.8-8 10.5-8s9.6 2.8 10.5 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3.5 16a12.5 12.5 0 1 0 25 0 12.5 12.5 0 0 0-25 0Z" stroke="currentColor" strokeWidth="1.3" opacity=".36" />
    </svg>
  );
}

function ProofHeading({ eyebrow, title, description, light = false }) {
  return (
    <header className={`proof-heading${light ? " proof-heading--light" : ""}`}>
      <span className="proof-eyebrow"><i aria-hidden="true" />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </header>
  );
}

function ParentFeedbackCard({ item }) {
  return (
    <article className={`proof-testimonial-card proof-parent-card proof-tone-${item.theme}`}>
      <header className="proof-testimonial-head">
        <span className="proof-avatar-placeholder" aria-hidden="true"><PersonPlaceholder size={25} /></span>
        <span className="proof-testimonial-person">
          <b>نام والد</b>
          <small>جای‌نگهدار · در صورت رضایت</small>
        </span>
        <span className="proof-testimonial-index" aria-hidden="true">{item.number}</span>
      </header>
      <div className="proof-placeholder-quote">
        <span className="proof-quote-glyph" aria-hidden="true">“</span>
        <p>جای متن تجربه‌ی واقعی والد</p>
        <small>پس از دریافت بازخورد و اجازه‌ی انتشار</small>
      </div>
      <footer className="proof-testimonial-footer">
        <span>پایه‌ی تحصیلی کودک · در صورت ارائه</span>
        <span className="proof-pending"><i aria-hidden="true" />در انتظار نظر واقعی</span>
      </footer>
    </article>
  );
}

function StudentFeedbackCard({ item }) {
  return (
    <article className={`proof-testimonial-card proof-student-card proof-tone-${item.theme}`}>
      <div className="proof-student-card-top">
        <span className="proof-student-slot">جایگاه دانش‌آموز {item.number}</span>
        <img src={item.character} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" />
      </div>
      <div className="proof-student-speech">
        <span className="proof-quote-glyph" aria-hidden="true">“</span>
        <p>جای متن بازخورد کوتاه دانش‌آموز</p>
        <small>پس از دریافت اجازه‌ی انتشار</small>
      </div>
      <footer className="proof-student-footer">
        <span className="proof-student-person-icon" aria-hidden="true"><PersonPlaceholder size={20} /></span>
        <span>
          <b>نام دانش‌آموز</b>
          <small>اختیاری · پایه‌ی تحصیلی</small>
        </span>
      </footer>
    </article>
  );
}

function ProofMarquee({ items, type, label }) {
  const Card = type === "students" ? StudentFeedbackCard : ParentFeedbackCard;
  const groups = [false, true];

  return (
    <div
      className={`proof-marquee proof-marquee--${type}`}
      role="region"
      aria-roledescription="چرخانه‌ی بازخوردها"
      aria-label={label}
      tabIndex={0}
    >
      <div className="proof-marquee-track">
        {groups.map((isDuplicate) => (
          <ul
            className="proof-marquee-group"
            key={isDuplicate ? "duplicate" : "original"}
            aria-hidden={isDuplicate ? "true" : undefined}
          >
            {items.map((item, index) => (
              <li className="proof-marquee-item" key={`${isDuplicate ? "copy-" : ""}${item.id}`}>
                <Card item={item} index={index} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function SocialProof() {
  const rootRef = useRef(null);
  const expertTrackRef = useRef(null);
  const expertRowRef = useRef(null);
  const [expertStep, setExpertStep] = useState(0);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stages = Array.from(root.querySelectorAll(
      ".proof-experts, .proof-parents, .proof-students",
    ));

    let stageObserver;
    if (!prefersReducedMotion && "IntersectionObserver" in window) {
      root.classList.add("is-motion-ready");
      stageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const stage = entry.target;
            stage.classList.toggle("is-visible", entry.isIntersecting);
            stage.classList.toggle("is-before", !entry.isIntersecting && entry.boundingClientRect.top > 0);
            stage.classList.toggle("is-after", !entry.isIntersecting && entry.boundingClientRect.top <= 0);
          });
        },
        { threshold: 0.08, rootMargin: "-9% 0px -9% 0px" },
      );
      stages.forEach((stage) => stageObserver.observe(stage));
    }

    /* اسکرول در باند «متخصصان» → ردیف کارت‌ها پیوسته می‌لغزد تا کارت سوم؛ بعدش ثابت می‌ماند. */
    const track = expertTrackRef.current;
    let frame = 0;
    const syncExpertStep = () => {
      frame = 0;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const runway = rect.height - window.innerHeight;
      if (runway <= 0) return;
      const progress = Math.min(Math.max(-rect.top / runway, 0), 1);

      /* لغزش پیوسته‌ی ردیف: هر یک‌سوم اسکرول، جفت‌کارت بعدی به مرکز می‌آید و کارت‌های کناری لبه‌ها پیداهستند */
      const row = expertRowRef.current;
      if (row && row.children.length) {
        const gap = parseFloat(window.getComputedStyle(row).columnGap) || 0;
        const pairStep = (row.children[0].offsetWidth || 0) + gap;
        if (pairStep > 0) {
          row.style.transform = `translateX(${((1 - progress * 2) * pairStep).toFixed(1)}px)`;
        }
      }

      const activeIndex = Math.min(EXPERT_CARDS.length - 1, Math.floor(progress * EXPERT_CARDS.length));
      setExpertStep((current) => (current === activeIndex ? current : activeIndex));
    };
    const requestSync = () => {
      if (!frame) frame = window.requestAnimationFrame(syncExpertStep);
    };

    if (track) {
      syncExpertStep();
      window.addEventListener("scroll", requestSync, { passive: true });
      window.addEventListener("resize", requestSync);
    }

    return () => {
      if (stageObserver) stageObserver.disconnect();
      if (track) {
        window.removeEventListener("scroll", requestSync);
        window.removeEventListener("resize", requestSync);
      }
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className="social-proof" ref={rootRef} aria-label="جامعه و بازخوردهای لوکو">
      <div className="proof-shell">

        {/* ============ صدای متخصصان آموزش — کارت‌های تعویض‌شونده با اسکرول ============ */}
        <section className="proof-experts" aria-labelledby="proof-experts-title">
          <div className="proof-expert-backdrop" aria-hidden="true" />
          <div className="expert-track" ref={expertTrackRef}>
            <div className="expert-stage">
              <div className="proof-expert-topline">
                <ProofHeading
                  light
                  eyebrow="دیدگاه تخصصی، با منبع معتبر"
                  title="صدای متخصصان آموزش"
                  description="نام، تصویر و توصیه فقط پس از دریافت و تأیید رسمی منتشر می‌شود."
                />
              </div>

              <div className="expert-deck">
                <div className="expert-row" ref={expertRowRef}>
                  {EXPERT_CARDS.map((card, index) => (
                    <div
                      key={card.id}
                      className={[
                        "expert-pair",
                        `expert-tone-${card.tone}`,
                        index === expertStep ? "is-active" : "is-neighbor",
                      ].join(" ")}
                    >
                      {/* کارت شیشه‌ای متن — مثل پنل‌های گلاس سایت */}
                      <article className="expert-card-story" dir="rtl">
                        <span className="expert-card-badge" aria-hidden="true">
                          <i />{EXPERT_STEP_LABELS[index]}
                        </span>
                        <p className="expert-card-stat">
                          <b>{card.stat}</b>
                          <span>{card.statLabel}</span>
                        </p>
                        <div className="expert-card-quote">
                          <p>{card.quote}</p>
                          <footer>
                            <b>{card.name}</b>
                            <small>{card.role}</small>
                          </footer>
                        </div>
                      </article>

                      {/* کارت مربع عکس — کوچک‌تر از کارت متن */}
                      <figure className="expert-card-photo" aria-hidden="true">
                        <img src={card.character} alt="" draggable="false" loading="lazy" decoding="async" />
                        <span className="expert-card-logo">
                          <img src="/logo-mark.webp" alt="" width="18" height="18" loading="lazy" decoding="async" />
                          لوکو
                        </span>
                      </figure>
                    </div>
                  ))}
                </div>
              </div>

              <div className="expert-progress" aria-hidden="true">
                <i className={expertStep === 0 ? "is-on" : undefined} />
                <i className={expertStep === 1 ? "is-on" : undefined} />
                <i className={expertStep === 2 ? "is-on" : undefined} />
                <span className="expert-progress-count">{EXPERT_STEP_LABELS[expertStep]} / ۰۳</span>
              </div>
              <p className="proof-sr-only" aria-live="polite">
                کارت {EXPERT_STEP_LABELS[expertStep]} از ۰۳ — {EXPERT_CARDS[expertStep].name}
              </p>
            </div>
          </div>
        </section>

        <section className="proof-parents" aria-labelledby="proof-parents-title">
          <div className="proof-parents-heading">
            <ProofHeading
              eyebrow="تجربه‌ی خانواده‌ها"
              title="از نگاه والدین"
              description="بازخوردهای واقعی، پس از دریافت اجازه‌ی انتشار در اینجا قرار می‌گیرند."
            />
            <span className="proof-review-note"><i aria-hidden="true" />بدون نام یا امتیاز ساختگی</span>
          </div>
          <ProofMarquee
            items={PARENT_PLACEHOLDERS}
            type="parents"
            label="جایگاه‌های بازخورد والدین؛ حرکت با مکث هنگام تمرکز یا عبور نشانگر"
          />
        </section>

        <section className="proof-students" aria-labelledby="proof-students-title">
          <div className="proof-student-glow" aria-hidden="true" />
          <div className="proof-students-heading">
            <ProofHeading
              light
              eyebrow="صدای کوچک، اهمیت بزرگ"
              title="دانش‌آموزها هم لوکو را دوست دارند"
              description="جای هر نظر فقط با بازخورد واقعی و اجازه‌ی انتشار تکمیل می‌شود."
            />
            <span className="proof-student-note"><Sparkle size={15} />جایگاه بازخورد دانش‌آموز</span>
          </div>
          <ProofMarquee
            items={STUDENT_PLACEHOLDERS}
            type="students"
            label="جایگاه‌های بازخورد دانش‌آموزان؛ حرکت با مکث هنگام تمرکز یا عبور نشانگر"
          />
        </section>
      </div>
    </section>
  );
}
