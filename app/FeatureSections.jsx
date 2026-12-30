"use client";

import { useEffect, useRef } from "react";
import { ArrowUpRight } from "./icons.jsx";

/* ---------- آیکون‌های مینیمال مشکلات (Stroke، هم‌خانواده با هویت لوکو) ---------- */

function IconGlyph({ children }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const RepeatIcon = () => (
  <IconGlyph>
    <path d="m17 2 4 4-4 4" />
    <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v1a4 4 0 0 1-4 4H3" />
  </IconGlyph>
);

const BatteryLowIcon = () => (
  <IconGlyph>
    <rect x="2" y="7" width="16" height="10" rx="2.5" />
    <path d="M22 11v2" />
    <path d="M6 11v2" />
  </IconGlyph>
);

const ShapesIcon = () => (
  <IconGlyph>
    <path d="M8.3 3.4 15.2 15H1.8Z" />
    <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.6" />
    <circle cx="18" cy="6" r="3.1" />
  </IconGlyph>
);

const NetworkIcon = () => (
  <IconGlyph>
    <circle cx="5" cy="19" r="2.3" />
    <circle cx="19" cy="19" r="2.3" />
    <circle cx="12" cy="5" r="2.3" />
    <path d="m6.7 17.2 3.6-9.8M17.3 17.2l-3.6-9.8M7.3 19h9.4" />
  </IconGlyph>
);

const GamepadIcon = () => (
  <IconGlyph>
    <path d="M6 12h4" />
    <path d="M8 10v4" />
    <circle cx="15.5" cy="10.5" r="1" fill="currentColor" stroke="none" />
    <circle cx="18.2" cy="13.2" r="1" fill="currentColor" stroke="none" />
    <path d="M17.3 5.2H6.7a4.6 4.6 0 0 0-4.5 5.5l.9 4.4A3 3 0 0 0 6 17.5c.8 0 1.6-.3 2.2-.8L9.5 15h5l1.3 1.7c.6.5 1.4.8 2.2.8a3 3 0 0 0 2.9-2.4l.9-4.4a4.6 4.6 0 0 0-4.5-5.5Z" />
  </IconGlyph>
);

const SmartphoneIcon = () => (
  <IconGlyph>
    <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
    <path d="M11 18.5h2" />
  </IconGlyph>
);

const ChartDownIcon = () => (
  <IconGlyph>
    <path d="M3.5 3.5v14a2 2 0 0 0 2 2h15" />
    <path d="m7 12 3.5-4 3 3 4.5-5.5" />
    <path d="M18 5.5h-4.5M18 5.5v4.5" />
  </IconGlyph>
);

const FrownIcon = () => (
  <IconGlyph>
    <circle cx="12" cy="12" r="9" />
    <path d="M16 16.2c-.8-1.3-2.3-2.1-4-2.1s-3.2.8-4 2.1" />
    <circle cx="9" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
    <circle cx="15" cy="9.5" r="1.1" fill="currentColor" stroke="none" />
  </IconGlyph>
);

const EyeOffIcon = () => (
  <IconGlyph>
    <path d="M2.8 12C5.2 7.6 8.6 5.6 12 5.6s6.8 2 9.2 6.4c-2.4 4.4-5.8 6.4-9.2 6.4S5.2 16.4 2.8 12Z" />
    <circle cx="12" cy="12" r="3" />
    <path d="m4.5 4.5 15 15" />
  </IconGlyph>
);

const ScaleIcon = () => (
  <IconGlyph>
    <path d="M12 3v17" />
    <path d="M8 3h8" />
    <path d="M5 21h14" />
    <path d="M12 6.5 6 8.5m6-2 6 2" />
    <path d="M6 8.5 3.6 13.5a3.3 3.3 0 0 0 4.8 0L6 8.5Z" />
    <path d="m18 8.5-2.4 5a3.3 3.3 0 0 0 4.8 0L18 8.5Z" />
  </IconGlyph>
);

const AlertIcon = () => (
  <IconGlyph>
    <path d="M10.7 4.2a1.6 1.6 0 0 1 2.6 0l7 11.6a1.3 1.3 0 0 1-1.1 2H4.8a1.3 1.3 0 0 1-1.1-2Z" />
    <path d="M12 10v4" />
    <circle cx="12" cy="17.2" r="1" fill="currentColor" stroke="none" />
  </IconGlyph>
);

const HeartIcon = () => (
  <IconGlyph>
    <path d="M12 20.5S4 15.6 4 9.9A4.3 4.3 0 0 1 8.3 5.6c1.5 0 2.9.8 3.7 2 .8-1.2 2.2-2 3.7-2A4.3 4.3 0 0 1 20 9.9c0 5.7-8 10.6-8 10.6Z" />
  </IconGlyph>
);

const SproutIcon = () => (
  <IconGlyph>
    <path d="M12 21v-7.5" />
    <path d="M12 13.5C12 10 9.2 8 5 8c0 4 2.1 6.4 7 5.5Z" />
    <path d="M12 11c0-3.5 2.8-5.5 7-5.5 0 4-2.1 6.4-7 5.5Z" />
  </IconGlyph>
);

const UsersIcon = () => (
  <IconGlyph>
    <circle cx="9" cy="8" r="3.5" />
    <path d="M2.5 20c.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5" />
    <path d="M16 5.2a3.5 3.5 0 0 1 0 5.9M17.8 15.3c2 .6 3.4 2.1 3.9 4.7" />
  </IconGlyph>
);

const GaugeIcon = () => (
  <IconGlyph>
    <path d="M3.8 19a9 9 0 1 1 16.4 0" />
    <path d="m12 14.5 3.6-5" />
    <circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none" />
  </IconGlyph>
);

const ChartBarIcon = () => (
  <IconGlyph>
    <path d="M3.5 3.5v16a1 1 0 0 0 1 1h16" />
    <path d="M8 16.5v-5M12.5 16.5V7M17 16.5v-8" />
  </IconGlyph>
);

const WrenchIcon = () => (
  <IconGlyph>
    <path d="M14.7 6.3a4.9 4.9 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a4.9 4.9 0 0 0 6.4-6.4l-2.8 2.8-2.3-.6-.6-2.3Z" />
  </IconGlyph>
);

const UnlinkIcon = () => (
  <IconGlyph>
    <path d="m9.8 14.2 4.4-4.4" />
    <path d="M11.2 6.9 13.4 4.7a4 4 0 0 1 5.7 5.7l-2.2 2.2" />
    <path d="m12.8 17.1-2.2 2.2a4 4 0 0 1-5.7-5.7l2.2-2.2" />
    <path d="m4.5 4.5 15 15" />
  </IconGlyph>
);

const GemIcon = () => (
  <IconGlyph>
    <path d="M6.5 3.5h11L21 9 12 20.5 3 9Z" />
    <path d="M3 9h18" />
    <path d="m9.5 9 2.5 11.5L14.5 9" />
  </IconGlyph>
);

const CheckIcon = () => (
  <IconGlyph>
    <path d="m4.5 12.5 5 5 10-11" />
  </IconGlyph>
);

const PROBLEM_ICONS = {
  repeat: RepeatIcon,
  battery: BatteryLowIcon,
  shapes: ShapesIcon,
  network: NetworkIcon,
  gamepad: GamepadIcon,
  smartphone: SmartphoneIcon,
  chartDown: ChartDownIcon,
  frown: FrownIcon,
  eyeOff: EyeOffIcon,
  scale: ScaleIcon,
  alert: AlertIcon,
  heart: HeartIcon,
  sprout: SproutIcon,
  users: UsersIcon,
  gauge: GaugeIcon,
  chartBar: ChartBarIcon,
  wrench: WrenchIcon,
  unlink: UnlinkIcon,
  gem: GemIcon,
};

/* ---------- داده‌ی پنج سکشن: چالش‌های امروز ← راهکار لوکو ---------- */

const AUDIENCES = [
  {
    id: "features",
    number: "۰۱",
    audience: "لوکو برای دانش‌آموزان",
    headline: "یادگیری، این بار به سبک ماجراجویی!",
    problems: [
      { icon: "repeat", text: "درس‌های خسته‌کننده و تکراری" },
      { icon: "battery", text: "بی‌انگیزگی برای یادگیری" },
      { icon: "shapes", text: "سخت بودن مفاهیم درسی" },
      { icon: "gamepad", text: "جذاب‌تر بودن بازی نسبت به درس" },
    ],
    solution:
      "لوکو مفاهیم درسی را به بازی‌ها، چالش‌ها و ماجراجویی‌های تعاملی تبدیل می‌کند تا دانش‌آموزان با اشتیاق بیشتری یاد بگیرند، تجربه کنند و پیشرفت کنند.",
    benefits: ["یادگیری با بازی", "انگیزه و پاداش", "تجربه‌های تعاملی"],
    character: "/characters/feature-student.webp",
    characterMobile: "/characters/feature-student-lean.webp",
    characterAlt: "دانش‌آموز لوکو با کلاه زرد، کوله‌پشتی و کتاب در دست",
    theme: "mode-pink",
  },
  {
    id: "luko-health",
    number: "۰۲",
    audience: "لوکو برای والدین",
    headline: "با خیال راحت، رشد فرزندت رو دنبال کن.",
    problems: [
      { icon: "smartphone", text: "استفاده بی‌هدف کودک از گوشی" },
      { icon: "chartDown", text: "نگرانی درباره پیشرفت تحصیلی" },
      { icon: "frown", text: "بی‌علاقگی کودک به درس" },
      { icon: "eyeOff", text: "نداشتن دید کافی از روند یادگیری" },
    ],
    solution:
      "لوکو زمان بازی کودک را به فرصتی برای یادگیری تبدیل می‌کند و با نمایش فعالیت‌ها و روند پیشرفت، به والدین کمک می‌کند آگاهانه‌تر همراه فرزندشان باشند.",
    benefits: ["بازی هدفمند", "مشاهده پیشرفت", "همراهی با کودک"],
    character: "/characters/feature-parent.webp",
    characterMobile: "/characters/feature-parent-lean.webp",
    characterAlt: "والد لوکو در حال مشاهده گزارش پیشرفت فرزندش روی لپ‌تاپ",
    theme: "mode-teal",
  },
  {
    id: "luko-world",
    number: "۰۳",
    audience: "لوکو برای خانواده‌ها",
    headline: "کنار هم یاد بگیریم، کنار هم رشد کنیم.",
    problems: [
      { icon: "scale", text: "اختلاف بر سر بازی و درس" },
      { icon: "alert", text: "فشار و اجبار برای یادگیری" },
      { icon: "heart", text: "کمبود فعالیت‌های مشترک" },
      { icon: "sprout", text: "دشواری در ایجاد عادت‌های مثبت" },
    ],
    solution:
      "لوکو با مأموریت‌ها، هدف‌گذاری و سیستم پاداش، فرصتی برای همراهی خانواده در مسیر یادگیری کودک ایجاد می‌کند.",
    benefits: ["همراهی خانواده", "ایجاد عادت‌های مثبت", "انگیزه برای رشد"],
    character: "/characters/feature-family.webp",
    characterAlt: "خانواده لوکو در کنار هم؛ پدر و مادر در کنار فرزندشان",
    theme: "mode-lavender",
  },
  {
    id: "luko-garden",
    number: "۰۴",
    audience: "لوکو برای معلمان",
    headline: "آموزش، فراتر از تخته و کتاب.",
    problems: [
      { icon: "users", text: "مشارکت پایین دانش‌آموزان" },
      { icon: "network", text: "دشواری آموزش مفاهیم پیچیده" },
      { icon: "gauge", text: "تفاوت سرعت یادگیری دانش‌آموزان" },
      { icon: "repeat", text: "تکراری شدن روش‌های تدریس" },
    ],
    solution:
      "لوکو با بازی‌های آموزشی و تجربه‌های تعاملی، به معلمان کمک می‌کند مفاهیم درسی را جذاب‌تر ارائه دهند و فضای یادگیری پویاتری ایجاد کنند.",
    benefits: ["آموزش تعاملی", "مشارکت دانش‌آموزان", "مکمل تدریس"],
    character: "/characters/feature-teacher.webp",
    characterAlt: "معلم لوکو با پوشش رسمی و کتاب در دست، با لبخندی مهربان و گشاده‌رو",
    theme: "mode-green",
  },
  {
    id: "profile",
    number: "۰۵",
    audience: "لوکو برای مدیران مدارس",
    headline: "مدرسه امروز، آموزش فردا.",
    problems: [
      { icon: "chartBar", text: "دشواری بررسی عملکرد آموزشی" },
      { icon: "wrench", text: "کمبود ابزارهای نوین آموزشی" },
      { icon: "unlink", text: "ضعف ارتباط میان مدرسه و خانواده" },
      { icon: "gem", text: "دشواری ایجاد تمایز آموزشی" },
    ],
    solution:
      "لوکو بستری برای حرکت به سمت آموزش تعاملی و هوشمند فراهم می‌کند تا مدارس بتوانند تجربه آموزشی متفاوتی برای دانش‌آموزان ایجاد کنند.",
    benefits: ["آموزش نوین", "مدیریت آگاهانه", "تجربه آموزشی متفاوت"],
    character: "/characters/feature-manager.webp",
    characterAlt: "مدیر مدرسه لوکو با تبلت و پوشش نیمه‌رسمی",
    theme: "mode-orange",
  },
];


function AudienceSection({ audience, index }) {
  const nextAudience = AUDIENCES[index + 1];
  const isLast = !nextAudience;
  const ctaHref = isLast ? "#play-games" : `#${nextAudience.id}`;
  const ctaLabel = isLast ? "بازی‌های لوکو رو کشف کن" : "بخش بعدی";

  const cardRef = useRef(null);
  const cordRef = useRef(null);
  const canopyRef = useRef(null);
  const hang = useRef({
    theta: 0,
    omega: 0,
    stretch: 0,
    sVel: 0,
    mode: "idle",
    dragging: false,
    pid: null,
    sx: 0,
    sy: 0,
    moved: 0,
    baseLen: 0,
    armC: 420,
    lastMoveT: 0,
    lastT: 0,
    raf: 0,
    inView: false,
    idleT0: 0,
    thetaEntry: 0,
  });

  const hangIsDesktop = () => window.matchMedia("(min-width: 901px)").matches;
  const hangReduced = () =>
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const hangMeasure = () => {
    const card = cardRef.current;
    if (!card) return;
    const p = hang.current;
    const cx = card.offsetLeft + card.offsetWidth / 2;
    const top = card.offsetTop;
    p.baseLen = top;
    p.armC = top + card.offsetHeight / 2;
    card.style.transformOrigin = `50% ${-top}px`;
    const cord = cordRef.current;
    if (cord) {
      cord.style.left = `${cx}px`;
      cord.style.height = `${Math.max(0, Math.round(top + p.stretch))}px`;
    }
    const canopy = canopyRef.current;
    if (canopy) canopy.style.left = `${cx}px`;
  };

  const hangApply = () => {
    const p = hang.current;
    const card = cardRef.current;
    if (!card) return;
    card.style.transform = `rotate(${p.theta.toFixed(4)}rad) translateY(${p.stretch.toFixed(1)}px)`;
    const cord = cordRef.current;
    if (cord) {
      cord.style.transform = `rotate(${p.theta.toFixed(4)}rad)`;
      cord.style.height = `${Math.max(0, Math.round(p.baseLen + p.stretch))}px`;
    }
  };

  const hangClear = () => {
    const card = cardRef.current;
    if (card) {
      card.style.transform = "";
      card.style.transformOrigin = "";
    }
    const cord = cordRef.current;
    if (cord) {
      cord.style.transform = "";
      cord.style.height = "0px";
    }
  };

  const hangSway = (now) =>
    0.032 + 0.015 * Math.sin(now * 0.0009) + 0.004 * Math.sin(now * 0.0023 + 1.3);

  const hangLoop = (t) => {
    const p = hang.current;
    const rawDt = (t - (p.lastT || t)) / 1000;
    const dt = Math.min(0.032, Math.max(0.001, rawDt || 0.016));
    p.lastT = t;
    if (p.mode === "spring") {
      p.omega += (-26 * p.theta - 1.7 * p.omega) * dt;
      p.theta += p.omega * dt;
      p.sVel += (-95 * p.stretch - 8 * p.sVel) * dt;
      p.stretch += p.sVel * dt;
      if (
        Math.abs(p.theta) < 0.0012 &&
        Math.abs(p.omega) < 0.012 &&
        Math.abs(p.stretch) < 0.5 &&
        Math.abs(p.sVel) < 6
      ) {
        p.mode = "idle";
        p.idleT0 = t;
        p.thetaEntry = p.theta;
        p.stretch = 0;
        p.sVel = 0;
      }
    }
    if (p.mode === "idle") {
      const target = hangSway(t);
      const k = Math.min(1, Math.max(0, (t - p.idleT0) / 900));
      const ease = k * k * (3 - 2 * k);
      p.theta = p.thetaEntry + (target - p.thetaEntry) * ease;
      p.stretch *= 0.92;
    }
    hangApply();
    const keep =
      p.dragging ||
      p.mode === "spring" ||
      (p.mode === "idle" && p.inView && hangIsDesktop() && !hangReduced());
    if (!keep) {
      p.raf = 0;
      return;
    }
    p.raf = requestAnimationFrame(hangLoop);
  };

  const hangStartLoop = () => {
    const p = hang.current;
    if (p.raf) cancelAnimationFrame(p.raf);
    if (p.mode === "idle") {
      p.idleT0 = performance.now();
      p.thetaEntry = p.theta;
    }
    p.lastT = 0;
    p.raf = requestAnimationFrame(hangLoop);
  };

  const onCardDown = (e) => {
    if (!hangIsDesktop() || hangReduced()) return;
    if (e.target.closest("a, button")) return;
    const p = hang.current;
    if (p.dragging) return;
    hangMeasure();
    if (p.raf) {
      cancelAnimationFrame(p.raf);
      p.raf = 0;
    }
    p.dragging = true;
    p.mode = "drag";
    p.pid = e.pointerId;
    p.sx = e.clientX;
    p.sy = e.clientY;
    p.moved = 0;
    p.lastMoveT = performance.now();
    cardRef.current?.classList.add("hang-dragging");
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch (err) {}
    e.preventDefault();
  };

  const onCardMove = (e) => {
    const p = hang.current;
    if (!p.dragging || p.pid !== e.pointerId) return;
    const dx = e.clientX - p.sx;
    const dy = e.clientY - p.sy;
    p.moved = Math.max(p.moved, Math.hypot(dx, dy));
    const targetTheta = Math.max(
      -0.12,
      Math.min(0.32, dx / Math.max(220, p.armC)),
    );
    const targetStretch = Math.max(-15, Math.min(110, dy * 0.7));
    const now = performance.now();
    const dt = Math.max(1, now - p.lastMoveT) / 1000;
    const prevTheta = p.theta;
    p.theta += (targetTheta - p.theta) * 0.55;
    p.stretch += (targetStretch - p.stretch) * 0.5;
    p.omega = Math.max(-3.5, Math.min(3.5, (p.theta - prevTheta) / dt));
    p.lastMoveT = now;
    hangApply();
  };

  const onCardUp = (e) => {
    const p = hang.current;
    if (!p.dragging || p.pid !== e.pointerId) return;
    p.dragging = false;
    p.pid = null;
    p.mode = "spring";
    cardRef.current?.classList.remove("hang-dragging");
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch (err) {}
    if (p.moved < 5) p.omega += 0.5;
    hangStartLoop();
  };

  useEffect(() => {
    const p = hang.current;
    const card = cardRef.current;
    if (!card) return;
    hangMeasure();
    const section = card.closest(".feature-section");
    let io = null;
    if ("IntersectionObserver" in window && section) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            p.inView = entry.isIntersecting;
            if (entry.isIntersecting && hangIsDesktop() && !hangReduced()) {
              if (!p.dragging && p.mode !== "spring") {
                p.mode = "idle";
                p.idleT0 = performance.now();
                p.thetaEntry = p.theta;
              }
              hangStartLoop();
            } else if (!entry.isIntersecting && !p.dragging) {
              if (p.raf) {
                cancelAnimationFrame(p.raf);
                p.raf = 0;
              }
            }
          });
        },
        { threshold: 0.08, rootMargin: "-9% 0px -9% 0px" },
      );
      io.observe(section);
    }
    const onResize = () => {
      if (!hangIsDesktop()) {
        if (p.raf) {
          cancelAnimationFrame(p.raf);
          p.raf = 0;
        }
        p.dragging = false;
        p.mode = "idle";
        p.theta = 0;
        p.omega = 0;
        p.stretch = 0;
        p.sVel = 0;
        card.classList.remove("hang-dragging");
        hangClear();
      } else {
        hangMeasure();
        hangApply();
        if (p.inView && !hangReduced()) hangStartLoop();
      }
    };
    window.addEventListener("resize", onResize);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready
        .then(() => {
          if (hangIsDesktop()) {
            hangMeasure();
            hangApply();
          }
        })
        .catch(() => {});
    }
    return () => {
      window.removeEventListener("resize", onResize);
      if (io) io.disconnect();
      if (p.raf) cancelAnimationFrame(p.raf);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section
      className={`feature-section ${audience.theme}${index === 0 ? " mode-mirror-a" : index === 1 ? " mode-mirror-b" : ""}`}
      id={audience.id}
      aria-labelledby={`${audience.id}-title`}
    >
      <div className="feature-panel">
        <div className="mode-layout">
          <article
            className="mode-copy-card"
            dir="rtl"
            ref={cardRef}
            onPointerDown={onCardDown}
            onPointerMove={onCardMove}
            onPointerUp={onCardUp}
            onPointerCancel={onCardUp}
          >
            <div className="mode-title-block">
              <div className="mode-badge">
                <i aria-hidden="true" />
                <span>
                  {audience.number} — {audience.audience}
                </span>
              </div>
              <h2 className="mode-title" id={`${audience.id}-title`}>
                {audience.headline}
              </h2>
            </div>
            <div className="mode-solution-block">
            <p className="mode-description">{audience.solution}</p>
            <ul className="mode-benefits" aria-label="مزایای راهکار لوکو">
              {audience.benefits.map((benefit) => (
                <li key={benefit}>
                  <span className="benefit-check" aria-hidden="true">
                    <CheckIcon />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>
            <a
              className="mode-action"
              href={ctaHref}
              aria-label={isLast ? "بازی‌های لوکو رو کشف کن" : `بخش بعدی: ${nextAudience.audience}`}
            >
              <span>{ctaLabel}</span>
              <ArrowUpRight size={15} />
            </a>
            </div>
          </article>

          <figure className="mode-character-stage">
            <span className="character-glow" aria-hidden="true" />
            <span className="character-halo halo-one" aria-hidden="true" />
            <span className="character-halo halo-two" aria-hidden="true" />
            <img
              className="mode-character mode-character--desktop"
              src={audience.character}
              alt={audience.characterAlt}
              draggable="false"
              loading="lazy"
              decoding="async"
            />
            {audience.characterMobile && (
              <img
                className="mode-character mode-character--mobile"
                src={audience.characterMobile}
                alt={audience.characterAlt}
                draggable="false"
                loading="lazy"
                decoding="async"
              />
            )}
          </figure>

          <aside className="mode-side" aria-label={`${audience.audience}؛ چالش‌های امروز`}>
            <div className="mode-challenges-card">
              <h3 className="challenges-title">چالش‌های امروز</h3>
              <ul className="challenge-list">
                {audience.problems.map((problem) => {
                  const ProblemIcon = PROBLEM_ICONS[problem.icon];
                  return (
                    <li className="challenge-item" key={problem.text}>
                      <span className="challenge-icon" aria-hidden="true">
                        <ProblemIcon />
                      </span>
                      <span>{problem.text}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>

          <span className="hang-cord" aria-hidden="true" />
          <span className="hang-canopy" aria-hidden="true" />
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
      {AUDIENCES.map((audience, index) => (
        <AudienceSection key={audience.id} audience={audience} index={index} />
      ))}
    </div>
  );
}
