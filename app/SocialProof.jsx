"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import ScrollTestimonials from "./ScrollTestimonials";

/*
 * «صدای متخصصان آموزش» — کاروسل Coverflow با دقیقاً سه کارت مستقل:
 * کارت فعال در مرکز (کارت سفید یکپارچه‌ی تصویر + متن) و دو کارت غیرفعال در چپ و راست
 * که فقط تصویر دارند و کمی پشت کارت مرکزی‌اند.
 * حرکت مبتنی بر activeIndex است (نه اسکرول افقی): اسکرول صفحه در باند این بخش کارت را
 * عوض می‌کند (رو به پایین: کارت بعدی، رو به بالا: کارت قبلی)؛ کلیک روی کارت کناری، نشانگرها،
 * کشیدن لمسی و کلیدهای جهت هم همین activeIndex را عوض می‌کنند و هر کارت با انیمیشن فنری
 * به موقعیت Left / Center / Right می‌رود.
 * محتوای کارت‌ها فعلاً نمونه است و باید پس از تأیید رسمی با اطلاعات واقعی جایگزین شود.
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

/* ابعاد مرجع کاروسل در دسکتاپ (پیکسل) */
const COVERFLOW = {
  maxWidth: 1280,
  centerWidth: 740,
  centerHeight: 400,
  sideWidth: 200,
  sideHeight: 330,
  overlap: 48,
  inset: 8,
  tilt: 24,
  stackTilt: 34,
};

const SPRING = { type: "spring", stiffness: 230, damping: 28, mass: 0.9 };
const INSTANT = { duration: 0 };

/*
 * هندسه‌ی کاروسل بر اساس عرضِ در دسترس:
 * - عرض کافی: کارت مرکزی دوستونه (تصویر راست، متن چپ) و کارت‌های کناری با ۲۴px هم‌پوشانی
 * - باریک‌تر (تبلت عمودی و موبایل): تصویر بالا و متن پایین؛ از کارت‌های کناری فقط نوکشان پیداست
 */
function measureCoverflow(containerWidth, viewportHeight) {
  const { centerWidth, centerHeight, sideWidth, sideHeight, overlap, inset } = COVERFLOW;
  const width = Math.max(0, containerWidth);
  const inner = inset * 2;

  if (width >= 700) {
    const centerW = Math.round(Math.min(centerWidth, width - 2 * (sideWidth - overlap) - inner));
    const centerH = Math.round(Math.min(centerHeight, Math.max(320, viewportHeight * 0.44)));
    const sideH = Math.round((centerH * sideHeight) / centerHeight);
    /* ستون تصویر حدوداً نصف کارت، اما هرگز پهن‌تر از ارتفاعش (تا تصویر بریده نشود) */
    const imageW = Math.min((centerW - inner) / 2, centerH - inner);
    const textW = centerW - inner - imageW;
    return {
      mode: "row",
      overlap,
      centerW,
      centerH,
      sideW: sideWidth,
      sideH,
      centerImage: { w: imageW, h: centerH - inner },
      centerText: { w: textW, h: centerH - inner },
      sideImage: { w: sideWidth - inner, h: sideH - inner },
      sideText: { w: 0, h: sideH - inner },
      textInnerW: textW,
    };
  }

  const wide = width >= 520;
  const compact = viewportHeight < 720;
  /* موبایل: دسته‌کارت عمودی مثل نمونه — همه کارت‌ها هم‌اندازه، پشت‌ها پلکانی راست و پایین */
  const centerW = Math.round(Math.min(300, Math.max(220, width - 124)));
  const imageH = Math.round((centerW - inner) * (wide ? 0.62 : compact ? 0.55 : 0.66));
  const textH = wide ? 190 : compact ? 200 : 205;
  const centerH = inner + imageH + textH;
  return {
    mode: "stack",
    overlap: 0,
    centerW,
    centerH,
    sideW: centerW,
    sideH: centerH,
    centerImage: { w: centerW - inner, h: imageH },
    centerText: { w: centerW - inner, h: textH },
    sideImage: { w: centerW - inner, h: imageH },
    sideText: { w: 0, h: 0 },
    textInnerW: centerW - inner,
  };
}

function sameMetrics(a, b) {
  if (a === b) return true;
  if (!a || !b) return false;
  const keys = Object.keys(a);
  if (keys.length !== Object.keys(b).length) return false;
  return keys.every((key) => {
    const left = a[key];
    const right = b[key];
    if (left && typeof left === "object") return left.w === right.w && left.h === right.h;
    return left === right;
  });
}

const DEFAULT_METRICS = measureCoverflow(COVERFLOW.maxWidth, 1000);
const useIsomorphicLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function ProofHeading({ eyebrow, title, description, light = false }) {
  return (
    <header className={`proof-heading${light ? " proof-heading--light" : ""}`}>
      <span className="proof-eyebrow"><i aria-hidden="true" />{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </header>
  );
}

/*
 * یک کارت کاروسل. جایگاه هر کارت از activeIndex محاسبه می‌شود (RTL):
 *   جایگاه  ۰ → Center · جایگاه ۱ → Left (کارت بعدی) · جایگاه ۱- → Right (کارت قبلی)
 * موقعیت (x, y)، ابعاد (width, height) و چرخش (rotateY) هر کارت با انیمیشن فنری تغییر می‌کند.
 */
function ExpertCoverCard({ card, index, activeIndex, crossingIndex, metrics, instant, reduceMotion, progress = 0, onSelect }) {
  const total = EXPERT_CARDS.length;
  const slot = ((index - activeIndex + 1 + total) % total) - 1;
  const isCenter = slot === 0;
  const isNext = slot === 1;
  const isCrossing = crossingIndex === index;

  const { centerW, centerH, sideW, sideH, overlap } = metrics;
  const isStack = metrics.mode === "stack";
  /* موبایل (دسته‌کارت): جایگاه از پیشرفت پیوسته‌ی اسکرول می‌آید تا کارت‌ها لایو با اسکرول سر بخورند.
     rel: فاصله از کارت فعال (۰=جلو، ±۱=پشت)؛ بین کلیدها خطی درون‌یابی می‌شود. */
  const totalCards = EXPERT_CARDS.length;
  let rel = (((index - progress * (totalCards - 1)) % totalCards) + totalCards) % totalCards;
  if (rel > totalCards / 2) rel -= totalCards;
  /* هر سه کارت هم‌اندازه‌اند؛ فقط پلکانی به راست و پایین جابه‌جا می‌شوند */
  const DECK_KEYS = [
    [-1.5, 82, 40, 1],
    [-1, 82, 40, 1],
    [0, 0, 0, 1],
    [1, 44, 20, 1],
    [1.5, 82, 40, 1],
  ];
  let deckShift = 0;
  let deckDrop = 0;
  let deckScale = 1;
  if (isStack) {
    for (let k = 0; k < DECK_KEYS.length - 1; k++) {
      const [r0, s0, d0, sc0] = DECK_KEYS[k];
      const [r1, s1, d1, sc1] = DECK_KEYS[k + 1];
      if (rel >= r0 && rel <= r1) {
        const t = r1 === r0 ? 0 : (rel - r0) / (r1 - r0);
        deckShift = s0 + (s1 - s0) * t;
        deckDrop = d0 + (d1 - d0) * t;
        deckScale = sc0 + (sc1 - sc0) * t;
        break;
      }
    }
  }
  const x = isStack
    ? -centerW / 2 - 10 + deckShift
    : isCenter
      ? -centerW / 2
      : isNext
        ? -(centerW / 2 - overlap) - sideW
        : centerW / 2 - overlap;
  const y = isStack
    ? -centerH / 2 + deckDrop
    : isCenter
      ? -centerH / 2
      : -sideH / 2;
  const width = (isCenter ? centerW : sideW) * (isStack ? deckScale : 1);
  const height = (isCenter ? centerH : sideH) * (isStack ? deckScale : 1);
  const tilt = isStack ? 0 : COVERFLOW.tilt;
  const rotateY = isCenter ? 0 : isNext ? -tilt : tilt;
  /* کارتی که از یک سمت به سمت دیگر رد می‌شود، از پشت کارت‌های دیگر می‌گذرد */
  const zIndex = isStack
    ? Math.round(30 - Math.abs(rel) * 10) + (rel > 0 ? 2 : 0)
    : isCenter
      ? 3
      : isCrossing
        ? 1
        : 2;

  const shape = instant || reduceMotion || isStack ? INSTANT : SPRING;
  const fade = instant || reduceMotion
    ? INSTANT
    : { opacity: { delay: isCenter ? 0.24 : 0, duration: 0.32, ease: "easeOut" } };
  const image = isStack
    ? { w: metrics.centerImage.w * deckScale, h: metrics.centerImage.h * deckScale }
    : isCenter
      ? metrics.centerImage
      : metrics.sideImage;
  const text = isCenter ? metrics.centerText : metrics.sideText;

  return (
    <motion.article
      className={[
        "expert-cover-card",
        `expert-tone-${card.tone}`,
        isCenter ? "is-active" : "is-side",
      ].join(" ")}
      data-mode={metrics.mode}
      dir="rtl"
      role={isCenter ? undefined : "button"}
      aria-label={isCenter ? undefined : `نمایش کارت ${EXPERT_STEP_LABELS[index]}: ${card.name}`}
      initial={false}
      animate={{ x, y, width, height, rotateY, zIndex }}
      transition={{ ...shape, zIndex: { duration: 0 } }}
      onClick={isCenter ? undefined : onSelect}
    >
      {/* ستون تصویر — در کارت مرکز سمت راست، در کارت‌های کناری تمام کارت */}
      <motion.div
        className="expert-cover-image"
        initial={false}
        animate={{ width: image.w, height: image.h }}
        transition={shape}
      >
        {/* کاراکتر همیشه به اندازه‌ی ارتفاعِ قاب رندر می‌شود: در قاب باریک کناری بزرگ و بریده، در قاب پهن مرکزی کامل */}
        <motion.img
          src={card.character}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
          style={{ x: "-50%" }}
          initial={false}
          animate={{ height: image.h }}
          transition={shape}
        />
        <span className="expert-card-logo" aria-hidden="true">
          <img src="/logo-mark.webp" alt="" width="18" height="18" loading="lazy" decoding="async" />
          لوکو
        </span>
      </motion.div>

      {/* ستون متن — فقط در کارت مرکز پیداست؛ در کارت‌های کناری کاملاً جمع می‌شود */}
      <motion.div
        className="expert-cover-text"
        initial={false}
        animate={{ width: text.w, height: text.h }}
        transition={shape}
        aria-hidden={!isCenter}
      >
        <motion.div
          className="expert-cover-text-inner"
          style={{ width: metrics.textInnerW }}
          initial={false}
          animate={{ opacity: isCenter ? 1 : 0 }}
          transition={fade}
        >
          <h3 className="expert-card-title">
            <b>{card.stat}</b>
            <span>{card.statLabel}</span>
          </h3>
          <p className="expert-card-quote">{card.quote}</p>
          <footer className="expert-card-person">
            <b>{card.name}</b>
            <span className="expert-card-sample">نمونه‌ی نمایشی</span>
            <small>{card.role}</small>
          </footer>
        </motion.div>
      </motion.div>
    </motion.article>
  );
}

function ExpertCoverflow({ trackRef }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [instant, setInstant] = useState(true);
  const [crossingIndex, setCrossingIndex] = useState(-1);
  const wrapRef = useRef(null);
  const metricsRef = useRef(DEFAULT_METRICS);
  const previousIndexRef = useRef(0);
  const ignoreTapRef = useRef(false);
  const reduceMotion = useReducedMotion();

  /* هندسه بر اساس عرض واقعی کانتینر؛ تغییر اندازه بدون انیمیشن اعمال می‌شود */
  useIsomorphicLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const update = () => {
      const next = measureCoverflow(wrap.clientWidth, window.innerHeight);
      /* فقط وقتی هندسه واقعاً عوض شده حالت «بدون انیمیشن» فعال می‌شود */
      if (sameMetrics(metricsRef.current, next)) return;
      metricsRef.current = next;
      setInstant(true);
      setMetrics(next);
    };
    update();

    let observer;
    if ("ResizeObserver" in window) {
      observer = new ResizeObserver(update);
      observer.observe(wrap);
    }
    window.addEventListener("resize", update);
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    if (!instant) return undefined;
    const frame = window.requestAnimationFrame(() => setInstant(false));
    return () => window.cancelAnimationFrame(frame);
  }, [instant]);

  /* کارتی که نه مرکز قبلی است نه مرکز جدید، از پشت رد می‌شود */
  useEffect(() => {
    const previous = previousIndexRef.current;
    previousIndexRef.current = activeIndex;
    if (previous === activeIndex) return undefined;
    setCrossingIndex(EXPERT_CARDS.length - previous - activeIndex);
    const timer = window.setTimeout(() => setCrossingIndex(-1), 800);
    return () => window.clearTimeout(timer);
  }, [activeIndex]);

  /* اسکرول صفحه در باندِ بخش، منبعِ حقیقتِ activeIndex است (رو به پایین: بعدی، رو به بالا: قبلی) */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;
    let frame = 0;
    const sync = () => {
      frame = 0;
      const rect = track.getBoundingClientRect();
      const runway = rect.height - window.innerHeight;
      if (runway <= 0) return;
      const progress = Math.min(Math.max(-rect.top / runway, 0), 1);
      const next = Math.min(EXPERT_CARDS.length - 1, Math.floor(progress * EXPERT_CARDS.length));
      setActiveIndex((current) => (current === next ? current : next));
      setScrollProgress((current) => (Math.abs(current - progress) > 0.001 ? progress : current));
    };
    const requestSync = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    sync();
    window.addEventListener("scroll", requestSync, { passive: true });
    window.addEventListener("resize", requestSync);
    return () => {
      window.removeEventListener("scroll", requestSync);
      window.removeEventListener("resize", requestSync);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [trackRef]);

  /* رفتن به یک کارت: صفحه به میانه‌ی باندِ همان کارت می‌رود تا اسکرول و activeIndex همیشه یکی باشند */
  const goTo = (index) => {
    const target = Math.min(Math.max(index, 0), EXPERT_CARDS.length - 1);
    const track = trackRef.current;
    if (!track) {
      setActiveIndex(target);
      return;
    }
    const rect = track.getBoundingClientRect();
    const runway = rect.height - window.innerHeight;
    const top = rect.top + window.scrollY + ((target + 0.5) / EXPERT_CARDS.length) * runway;
    const stuck = rect.top <= 0 && rect.bottom >= window.innerHeight;
    if (stuck) {
      /* بخش چسبان است و جابه‌جاییِ صفحه دیده نمی‌شود؛ کارت بلافاصله عوض می‌شود */
      window.scrollTo({ top, behavior: "instant" });
      setActiveIndex(target);
      return;
    }
    window.scrollTo({ top, behavior: reduceMotion ? "instant" : "smooth" });
  };

  const handleKeyDown = (event) => {
    /* RTL: کارت بعدی سمت چپ است */
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex + 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex - 1);
    }
  };

  const handleDragEnd = (event, info) => {
    const { offset, velocity } = info;
    if (Math.abs(offset.x) > 4) ignoreTapRef.current = true;
    /* کشیدن به راست → کارت بعدی (سمت چپ) وسط می‌آید؛ کشیدن به چپ → کارت قبلی */
    if (offset.x > 50 || velocity.x > 400) goTo(activeIndex + 1);
    else if (offset.x < -50 || velocity.x < -400) goTo(activeIndex - 1);
    window.setTimeout(() => { ignoreTapRef.current = false; }, 80);
  };

  const selectCard = (index) => {
    if (ignoreTapRef.current) return;
    goTo(index);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="expert-coverflow"
        role="region"
        aria-roledescription="کاروسل"
        aria-label="صدای متخصصان آموزش"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        ref={wrapRef}
      >
        <motion.div
          className="expert-deck"
          data-mode={metrics.mode}
          style={{ height: metrics.mode === "stack" ? metrics.centerH + 52 : metrics.centerH, perspective: 1600 }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.08}
          dragMomentum={false}
          onDragEnd={handleDragEnd}
        >
          {EXPERT_CARDS.map((card, index) => (
            <ExpertCoverCard
              key={card.id}
              card={card}
              index={index}
              activeIndex={activeIndex}
              crossingIndex={crossingIndex}
              metrics={metrics}
              progress={scrollProgress}
              instant={instant}
              reduceMotion={reduceMotion}
              onSelect={() => selectCard(index)}
            />
          ))}
        </motion.div>

        <div className="expert-progress">
          {EXPERT_CARDS.map((card, index) => (
            <button
              key={card.id}
              type="button"
              className={`expert-dot${index === activeIndex ? " is-on" : ""}`}
              aria-label={`نمایش کارت ${EXPERT_STEP_LABELS[index]}`}
              aria-current={index === activeIndex ? "true" : undefined}
              onClick={() => goTo(index)}
            >
              <i aria-hidden="true" />
            </button>
          ))}
        </div>

        <p className="proof-sr-only" aria-live="polite">
          کارت {EXPERT_STEP_LABELS[activeIndex]} از ۰۳ — {EXPERT_CARDS[activeIndex].name} (نمونه‌ی نمایشی)
        </p>
      </div>
    </MotionConfig>
  );
}

export default function SocialProof() {
  const rootRef = useRef(null);
  const expertTrackRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stages = Array.from(root.querySelectorAll(
      ".proof-experts",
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

    return () => {
      if (stageObserver) stageObserver.disconnect();
    };
  }, []);

  return (
    <section className="social-proof" ref={rootRef} aria-label="جامعه و بازخوردهای لوکو">
      <div className="proof-shell">

        {/* ============ صدای متخصصان آموزش — کاروسل Coverflow سه‌کارته ============ */}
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
              <ExpertCoverflow trackRef={expertTrackRef} />
            </div>
          </div>
        </section>

        {/* ============ داستان شناور: والدین و دانش‌آموزان (اسکرول‌محور) ============ */}
        <ScrollTestimonials />

      </div>
    </section>
  );
}
