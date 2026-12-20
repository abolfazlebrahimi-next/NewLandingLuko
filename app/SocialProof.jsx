"use client";

import { useEffect, useRef, useState } from "react";
import { Sparkle } from "./icons.jsx";

const STAT_INDEX_LABELS = ["۰۱", "۰۲", "۰۳"];

const STATISTICS = [
  {
    id: "students",
    value: 1500,
    prefix: "+",
    englishLabel: "Students",
    persianLabel: "دانش‌آموز",
    character: "/characters/luko-learning-v2.png",
    theme: "lilac",
  },
  {
    id: "parents",
    value: 1000,
    prefix: "+",
    englishLabel: "Parents",
    persianLabel: "والد",
    character: "/characters/luko-health-v2.png",
    theme: "mint",
  },
  {
    id: "active-users",
    value: 1200,
    prefix: "",
    englishLabel: "Active Users",
    persianLabel: "کاربر فعال",
    character: "/characters/luko-club-v2.png",
    theme: "peach",
  },
];

const EXPERT_PLACEHOLDER_SLOTS = ["۰۱", "۰۲", "۰۳"];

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

function PersonPlaceholder({ size = 27 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 27c.9-5.2 4.8-8 10.5-8s9.6 2.8 10.5 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3.5 16a12.5 12.5 0 1 0 25 0 12.5 12.5 0 0 0-25 0Z" stroke="currentColor" strokeWidth="1.3" opacity=".36" />
    </svg>
  );
}

function StatCard({ stat, count, index }) {
  const formattedCount = new Intl.NumberFormat("en-US").format(count);
  const fullValue = `${stat.prefix}${new Intl.NumberFormat("en-US").format(stat.value)}`;

  return (
    <article
      className={`proof-stat-card proof-stat-card--${stat.theme}`}
      data-proof-reveal
      style={{ "--proof-delay": `${index * 110}ms` }}
    >
      <span className="proof-stat-orbit" aria-hidden="true" />
      <span className="proof-stat-sparkle" aria-hidden="true"><Sparkle size={17} /></span>
      <span className="proof-stat-index" aria-hidden="true">{STAT_INDEX_LABELS[index]}</span>
      <img className="proof-stat-character" src={stat.character} alt="" aria-hidden="true" draggable="false" loading="lazy" decoding="async" />
      <div className="proof-stat-copy">
        <span className="proof-stat-value" aria-hidden="true">
          {stat.prefix}{formattedCount}
        </span>
        <span className="proof-stat-persian-label">{stat.persianLabel}</span>
        <span className="proof-stat-english-label" aria-hidden="true">{stat.englishLabel}</span>
      </div>
      <span className="proof-sr-only">{fullValue} {stat.englishLabel}</span>
    </article>
  );
}

function ProofHeading({ eyebrow, title, description, light = false }) {
  return (
    <header className={`proof-heading${light ? " proof-heading--light" : ""}`} data-proof-reveal>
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
      data-proof-reveal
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
  const [counts, setCounts] = useState(() => STATISTICS.map(() => 0));

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const finalCounts = STATISTICS.map((stat) => stat.value);
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const revealTargets = Array.from(root.querySelectorAll("[data-proof-reveal]"));

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      setCounts(finalCounts);
      revealTargets.forEach((target) => target.classList.add("is-visible"));
      return undefined;
    }

    root.classList.add("is-motion-ready");
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    revealTargets.forEach((target) => revealObserver.observe(target));

    let animationFrame = 0;
    let hasCounted = false;
    const statBoard = root.querySelector(".proof-stat-grid");
    const countObserver = new IntersectionObserver(
      (entries) => {
        if (hasCounted || !entries.some((entry) => entry.isIntersecting)) return;
        hasCounted = true;
        const startTime = performance.now();
        const duration = 1450;

        const animate = (now) => {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - (1 - progress) ** 4;
          setCounts(finalCounts.map((value) => Math.round(value * eased)));
          if (progress < 1) animationFrame = window.requestAnimationFrame(animate);
        };

        animationFrame = window.requestAnimationFrame(animate);
        countObserver.disconnect();
      },
      { threshold: 0.28 },
    );
    if (statBoard) countObserver.observe(statBoard);

    return () => {
      revealObserver.disconnect();
      countObserver.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, []);

  return (
    <section className="social-proof" ref={rootRef} aria-label="جامعه و بازخوردهای لوکو">
      <div className="proof-shell">
        <section className="proof-statistics" aria-labelledby="proof-statistics-title">
          <div className="proof-stat-heading" data-proof-reveal>
            <div>
              <span className="proof-eyebrow"><i aria-hidden="true" />جامعه‌ی رو‌به‌رشد لوکو</span>
              <h2 id="proof-statistics-title">یادگیری، با همراهی یک جامعه‌ی بزرگ‌تر</h2>
              <p>آموزش بازی‌محور، با همراهی دانش‌آموزان و خانواده‌ها.</p>
            </div>
            <span className="proof-stat-heading-stamp" aria-hidden="true">
              <Sparkle size={17} />
              <span>یادگیری با هم</span>
            </span>
          </div>

          <div className="proof-stat-grid" aria-label="آمار جامعه‌ی لوکو">
            {STATISTICS.map((stat, index) => (
              <StatCard key={stat.id} stat={stat} count={counts[index]} index={index} />
            ))}
          </div>
        </section>

        <section className="proof-experts" aria-labelledby="proof-experts-title">
          <div className="proof-expert-backdrop" aria-hidden="true" />
          <div className="proof-expert-topline" data-proof-reveal>
            <ProofHeading
              light
              eyebrow="دیدگاه تخصصی، با منبع معتبر"
              title="صدای متخصصان آموزش"
              description="نام، تصویر و توصیه فقط پس از دریافت و تأیید رسمی منتشر می‌شود."
            />
            <span className="proof-expert-seal"><Sparkle size={15} />اطلاعات واقعی، پس از تأیید</span>
          </div>

          <article className="proof-expert-feature" data-proof-reveal>
            <div className="proof-expert-story">
              <span className="proof-expert-quote-mark" aria-hidden="true">“</span>
              <p className="proof-expert-placeholder">جایگاه متن توصیه‌ی تأییدشده‌ی متخصص</p>
              <span className="proof-expert-rule" aria-hidden="true" />
              <footer className="proof-expert-citation">
                <b>نام متخصص <span>(جای‌نگهدار)</span></b>
                <small>عنوان حرفه‌ای · سازمان (پس از تأیید)</small>
              </footer>
            </div>
            <figure className="proof-expert-portrait">
              <div className="proof-portrait-ring" aria-hidden="true" />
              <div className="proof-portrait-placeholder" role="img" aria-label="جایگاه تصویر واقعی متخصص">
                <PersonPlaceholder size={52} />
              </div>
              <figcaption>تصویر واقعی متخصص<br />پس از دریافت رضایت</figcaption>
            </figure>
          </article>
          <ul className="proof-expert-voices" aria-label="جایگاه‌های اطلاعات متخصصان" data-proof-reveal>
            {EXPERT_PLACEHOLDER_SLOTS.map((slot, index) => (
              <li
                className="proof-expert-voice"
                key={slot}
                data-proof-reveal
                style={{ "--proof-delay": `${index * 90}ms` }}
              >
                <span className="proof-expert-mini-portrait" role="img" aria-label={`جایگاه تصویر متخصص ${slot}`}>
                  <PersonPlaceholder size={22} />
                </span>
                <span className="proof-expert-voice-copy">
                  <b>نام متخصص <i>(جای‌نگهدار)</i></b>
                  <small>عنوان حرفه‌ای · سازمان</small>
                </span>
                <span className="proof-expert-voice-index" aria-hidden="true">{slot}</span>
              </li>
            ))}
          </ul>
          <p className="proof-expert-disclosure" data-proof-reveal>
            <Sparkle size={13} />این بخش تا آماده‌شدن محتوای معتبر، به‌صورت جای‌نگهدار نمایش داده می‌شود.
          </p>
        </section>

        <section className="proof-parents" aria-labelledby="proof-parents-title">
          <div className="proof-parents-heading" data-proof-reveal>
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
          <img
            className="proof-student-mascot"
            src="/characters/luko-club-v2.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            loading="lazy"
            decoding="async"
          />
          <div className="proof-students-heading" data-proof-reveal>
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
