"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "./icons.jsx";

const MODES = [
  {
    id: "features",
    number: "۰۱",
    name: "لوکو",
    category: "بازی‌های آموزشی",
    title: "یادگیری، این بار با بازی",
    quote: "لازم نیست فقط پای کتاب بشینی؛ بیا بازی کنیم.",
    description:
      "لوکو مفاهیم درسی مثل ریاضی، فارسی و علوم را در قالب بازی به کودک ارائه می‌کند تا یادگیری برایش تجربه‌ای فعال‌تر و جذاب‌تر باشد.",
    chips: ["بازی‌های آموزشی", "پنل والدین", "گزارش پیشرفت"],
    character: "/characters/luko-learning-v2.png",
    characterAlt: "کاوشگر کوچولوی لوکو با کتاب و کلاه زرد",
    characterName: "لوکو",
    stats: [
      { value: "۰۳", label: "حوزه‌ی درسی", note: "ریاضی · فارسی · علوم" },
      { value: "بازی", label: "مسیر یادگیری", note: "یادگیری با تجربه" },
    ],
    theme: "mode-pink",
  },
  {
    id: "luko-health",
    number: "۰۲",
    name: "لوکو سلامت",
    category: "آرامش و تندرستی",
    title: "ماجراجویی برای آرامش بیشتر",
    quote: "یه نفس عمیق بکش... من اینجام.",
    description:
      "لوکو سلامت فضایی برای تمرین‌های ساده‌ی آرام‌سازی و توجه به حال روزانه‌ی کودک است؛ جایی که کودک می‌تواند چند دقیقه مکث کند، نفس بکشد و حالش را ثبت کند.",
    chips: [],
    identityInSide: true,
    character: "/characters/luko-health-v2.png",
    characterAlt: "دوست مهربان لوکو با موهای آبی و فرفری و فرفره‌ی رنگی",
    characterName: "نیلا",
    stats: [
      { value: "چند دقیقه", label: "مکث و آرامش", note: "یک نفس عمیق" },
      { value: "هر روز", label: "ثبت حال", note: "به حال خودت گوش کن" },
    ],
    theme: "mode-teal",
  },
  {
    id: "luko-world",
    number: "۰۳",
    name: "لوکو کلاب",
    category: "مأموریت‌های روزانه",
    title: "هر روز، یه مأموریت تازه",
    quote: "آماده‌ای مأموریت امروزو شروع کنیم؟",
    description:
      "در لوکو کلاب، کودک با انجام مأموریت‌های مختلف بازی می‌کند، چیزهای تازه یاد می‌گیرد و با کامل کردن فعالیت‌ها امتیاز جمع می‌کند.",
    chips: ["ماموریت روزانه", "کوین لوکو", "انگیزه برای ادامه"],
    character: "/characters/luko-club-v2.png",
    characterAlt: "قهرمان لوکو کلاب با ژاکت سبز و جام ستاره‌ای",
    characterName: "قهرمان کلاب",
    stats: [
      { value: "هر روز", label: "یک مأموریت", note: "همیشه یه شروع تازه" },
      { value: "کوین", label: "جایزه‌ی تلاش", note: "برای ادامه دادن" },
    ],
    theme: "mode-lavender",
  },
  {
    id: "luko-garden",
    number: "۰۴",
    name: "لوکو باغچه",
    category: "کاشت و برداشت",
    title: "باغچه‌ای که با تلاش کودک رشد می‌کنه",
    quote: "هرچی بیشتر یاد بگیری، باغچه‌ت سبزتر می‌شه!",
    description:
      "هر بازی و مأموریت، کودک را یک قدم به ساختن باغچه‌اش نزدیک‌تر می‌کند. با شبنم‌هایی که به دست می‌آورد، می‌تواند دانه بکارد و باغچه‌اش را فصل به فصل رشد دهد.",
    chips: ["کاشت و برداشت", "شبنم", "فصل‌های سال"],
    character: "/characters/luko-garden-v2.png",
    characterAlt: "باغبان کوچولوی لوکو با گلدان جوانه و بیلچه",
    characterName: "باغبان لوکو",
    stats: [
      { value: "۴ فصل", label: "رشد باغچه", note: "از کاشت تا برداشت" },
      { value: "شبنم", label: "پاداش تلاش", note: "برای سبزتر شدن" },
    ],
    theme: "mode-green",
  },
  {
    id: "profile",
    number: "۰۵",
    name: "پروفایل و آمار",
    category: "مسیر رشد کودک",
    title: "پیشرفت رو ببین، قدم‌به‌قدم",
    quote: "بیا ببینیم تا اینجا چقدر جلو رفتی!",
    description:
      "در پروفایل لوکو، کودک می‌تواند فعالیت‌ها و پیشرفت خودش را ببیند و والدین هم به اطلاعات مربوط به روند بازی و یادگیری او دسترسی دارند.",
    chips: ["بازی و جایزه", "نمودار پیشرفت", "پروفایل شخصی"],
    character: "/characters/luko-profile-v2.png",
    characterAlt: "ماجراجوی پروفایل لوکو با تبلت و نشان‌های دستاورد",
    characterName: "راهنمای پیشرفت",
    stats: [
      { value: "قدم‌به‌قدم", label: "روند یادگیری", note: "همه‌ی پیشرفت‌ها" },
      { value: "والدین", label: "گزارش روشن", note: "همراه مسیر رشد" },
    ],
    theme: "mode-orange",
  },
];

const MOBILE_HIDDEN_CHIPS = new Set(["بازی‌های آموزشی", "پنل والدین", "گزارش پیشرفت"]);

function ModeSection({ mode, index }) {
  const nextMode = MODES[index + 1];
  const nextId = nextMode ? nextMode.id : "top";
  const actionLabel = nextMode ? "بخش بعدی" : "بازگشت به بالا";

  return (
    <section
      className={`feature-section ${mode.theme}`}
      id={mode.id}
      aria-labelledby={`${mode.id}-title`}
    >
      <div className="feature-panel">
        <div className="mode-layout">
          <article className="mode-copy-card" dir="rtl">
            <div className="mode-badge">
              <i aria-hidden="true" />
              <span>{mode.number} — {mode.name}</span>
            </div>
            <h2 className="mode-title" id={`${mode.id}-title`}>{mode.title}</h2>
            <div className="mode-identity">
              <b>{mode.characterName}</b>
              <span>{mode.category}</span>
            </div>
            <p className="mode-quote">{mode.quote}</p>
            <p className="mode-description">{mode.description}</p>
            {mode.chips.length > 0 && (
              <ul className="mode-chips" aria-label="ویژگی‌های این بخش">
                {mode.chips.map((chip) => (
                  <li
                    className={MOBILE_HIDDEN_CHIPS.has(chip) ? "mode-chip-mobile-hidden" : undefined}
                    key={chip}
                  >
                    {chip}
                  </li>
                ))}
              </ul>
            )}
          </article>

          <figure className="mode-character-stage">
            <span className="character-glow" aria-hidden="true" />
            <span className="character-halo halo-one" aria-hidden="true" />
            <span className="character-halo halo-two" aria-hidden="true" />
            <img
              className="mode-character"
              src={mode.character}
              alt={mode.characterAlt}
              draggable="false"
            />
          </figure>

          <aside className="mode-side" aria-label={`اطلاعات ${mode.name}`}>
            <div className="mode-stats-card">
              <div className="mode-stat">
                <b>{mode.stats[0].value}</b>
                <span>{mode.stats[0].label}</span>
                <small>{mode.stats[0].note}</small>
              </div>
              <div className="mode-stat">
                <b>{mode.stats[1].value}</b>
                <span>{mode.stats[1].label}</span>
                <small>{mode.stats[1].note}</small>
              </div>
            </div>
            {mode.identityInSide && (
              <div className="mode-health-identity" dir="rtl">
                <b>{mode.characterName}</b>
                <span>{mode.category}</span>
              </div>
            )}
            <a className="mode-action" href={`#${nextId}`} aria-label={`${actionLabel}: ${nextMode?.name || "ابتدای صفحه"}`}>
              <span>{actionLabel}</span>
              <ArrowUpRight size={15} />
            </a>
            <p className="side-note">
              {mode.category}
              <i aria-hidden="true">●</i>
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}

export default function FeatureSections() {
  const wrapperRef = useRef(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || !("IntersectionObserver" in window)) return;

    const sections = wrapper.querySelectorAll(".feature-section");
    wrapper.classList.add("motion-ready");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-visible", entry.isIntersecting);
          entry.target.classList.toggle("is-before", !entry.isIntersecting && entry.boundingClientRect.top > 0);
          entry.target.classList.toggle("is-after", !entry.isIntersecting && entry.boundingClientRect.top <= 0);
        });
      },
      { threshold: 0.08, rootMargin: "-9% 0px -9% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="feature-sections" ref={wrapperRef}>
      {MODES.map((mode, index) => <ModeSection key={mode.id} mode={mode} index={index} />)}
    </div>
  );
}
