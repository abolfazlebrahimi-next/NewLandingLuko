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

/* حرکت نرم تغییر دستی کارت (کلیک/درگ/نقطه/کلید): توییین با easeInOutCubic */
const easeInOutCubic = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/*
 * نگاشت پیشرفت خام (۰..۱) به پیشرفت نمایشی با مکث روی هر کارت:
 * در هر گام، حدود ۲۲٪ اول و آخرِ بازه کارت ثابت و خوانا می‌ماند و گذار فقط در میانه رخ می‌دهد.
 * اسکرول سریع دیگر از روی کارت‌ها رد نمی‌شود و جای هر کارت فهمیده می‌شود.
 */
function holdRemap(p) {
  const x = Math.min(1, Math.max(0, p)) * 2;
  const seg = Math.min(1, Math.floor(x));
  const f = x - seg;
  const t = Math.min(1, Math.max(0, (f - 0.22) / 0.56));
  const e = t * t * t * (t * (t * 6 - 15) + 10);
  return (seg + e) / 2;
}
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
  /* compact فقط از روی عرض کانتینر: ارتفاع لحظه‌ای مرورگر موبایل هنگام اسکرول عوض می‌شود و نباید سایز کارت‌ها را تغییر دهد */
  const compact = width < 400;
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
  /* هر سه کارت هم‌اندازه و هم‌ردیف‌اند؛ جلو چپ‌تر، پشت‌ها فقط به راست جابه‌جا */
  const DECK_KEYS = [
    [-1.5, 88, 0, 1],
    [-1, 88, 0, 1],
    [0, 0, 0, 1],
    [1, 46, 0, 1],
    [1.5, 88, 0, 1],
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
    ? -centerW / 2 - 34 + deckShift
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
  const width = (isStack || isCenter ? centerW : sideW) * (isStack ? deckScale : 1);
  const height = (isStack || isCenter ? centerH : sideH) * (isStack ? deckScale : 1);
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
  /* سیستم حرکت نرم: هدف اسکرول، مقدار نمایشی نرم‌شده و توییین تغییر دستی */
  const targetRef = useRef(0);
  const displayRef = useRef(0);
  const tweenRef = useRef(null);
  const rafRef = useRef(0);
  const lastTickRef = useRef(0);
  const inViewRef = useRef(false);
  const scheduleRef = useRef(null);
  const lastSizeRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const reduceMotionRef = useRef(reduceMotion);
  reduceMotionRef.current = reduceMotion;

  /* هندسه بر اساس عرض واقعی کانتینر؛ تغییر اندازه بدون انیمیشن اعمال می‌شود */
  useIsomorphicLayoutEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return undefined;

    const update = () => {
      const w = wrap.clientWidth;
      const h = window.innerHeight;
      const last = lastSizeRef.current;
      const orientationChanged = last ? (last.w > last.h) !== (w > h) : true;
      /* تغییر ارتفاع لحظه‌ای مرورگر موبایل (مخفی‌شدن نوار آدرس) نباید سنجه‌ها و سایز کارت‌ها را عوض کند */
      if (last && Math.abs(w - last.w) < 2 && !orientationChanged) return;
      lastSizeRef.current = { w, h };
      const next = measureCoverflow(w, h);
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

  /*
   * سیستم حرکت نرم اسکرول:
   * - هدف خام از موقعیت اسکرول می‌آید (targetRef)؛ مقدار نمایشی (displayRef) با لرپ نرم به سمتش حرکت می‌کند.
   * - خروجی نمایشی از holdRemap رد می‌شود تا روی هر کارت مکث خوانا باشد و اسکرول سریع از کارت‌ها رد نشود.
   * - تغییر دستی (کلیک/درگ/نقطه/کلید) یک توییین انیمیشن‌دار روی همین مقدار نمایشی است؛
   *   هم‌زمان اسکرول صفحه هم قدم‌به‌قدم به جای هدف می‌رسد تا بعد از توییین همان‌جا بماند.
   * - ورودی کاربر (ویل/لمس اسکرول) توییین را لغو و کنترل را به دست کاربر برمی‌گرداند.
   */
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const clamp01 = (v) => Math.min(1, Math.max(0, v));

    const scrollYForProgress = (progress) => {
      const rect = track.getBoundingClientRect();
      const runway = rect.height - window.innerHeight;
      if (runway <= 0) return null;
      return rect.top + window.scrollY + progress * runway;
    };

    const syncFromScroll = () => {
      const rect = track.getBoundingClientRect();
      const runway = rect.height - window.innerHeight;
      if (runway <= 0) return;
      const raw = clamp01(-rect.top / runway);
      if (tweenRef.current) {
        const tw = tweenRef.current;
        const k = Math.min(1, (performance.now() - tw.t0) / tw.dur);
        const expected = tw.from + (tw.to - tw.from) * easeInOutCubic(k);
        /* اسکرول واقعی از مسیر توییین منحرف شده = کاربر دخالت کرده؛ توییین لغو شود */
        if (Math.abs(raw - expected) > 0.03) tweenRef.current = null;
      }
      targetRef.current = raw;
    };

    function tick(now) {
      rafRef.current = 0;
      const dt = Math.min(50, Math.max(1, now - lastTickRef.current));
      lastTickRef.current = now;

      let target = targetRef.current;
      if (tweenRef.current) {
        const tw = tweenRef.current;
        const k = Math.min(1, (now - tw.t0) / tw.dur);
        target = tw.from + (tw.to - tw.from) * easeInOutCubic(k);
        const y = scrollYForProgress(target);
        if (y !== null && Math.abs(window.scrollY - y) > 1) {
          window.scrollTo({ top: y, behavior: "instant" });
        }
        if (k >= 1) {
          tweenRef.current = null;
          targetRef.current = tw.to;
          target = tw.to;
        }
      }

      const reduce = reduceMotionRef.current;
      const factor = metricsRef.current.mode === "stack" ? 0.16 : 0.22;
      const alpha = 1 - Math.pow(1 - factor, dt / 16.7);
      const previous = displayRef.current;
      const nextValue = reduce ? target : previous + (target - previous) * alpha;
      const settled = Math.abs(nextValue - previous) <= 0.0004 && !tweenRef.current;

      if (!settled) {
        displayRef.current = nextValue;
        const held = holdRemap(nextValue);
        setScrollProgress((current) => (Math.abs(current - held) > 0.0004 ? held : current));
        const nextIndex = Math.min(2, Math.max(0, Math.round(held * 2)));
        setActiveIndex((current) => (current === nextIndex ? current : nextIndex));
      }

      if (!settled || inViewRef.current) schedule();
    }

    const schedule = () => {
      if (!rafRef.current) rafRef.current = window.requestAnimationFrame(tick);
    };
    scheduleRef.current = schedule;

    const cancelTween = () => { tweenRef.current = null; };
    const onScrollOrResize = () => {
      syncFromScroll();
      schedule();
    };

    syncFromScroll();
    displayRef.current = targetRef.current;
    lastTickRef.current = performance.now();
    schedule();

    let observer;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          inViewRef.current = entries[0].isIntersecting;
          if (inViewRef.current) schedule();
        },
        { threshold: 0 }
      );
      observer.observe(track);
    } else {
      inViewRef.current = true;
    }

    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize);
    window.addEventListener("wheel", cancelTween, { passive: true });
    window.addEventListener("touchmove", cancelTween, { passive: true });
    return () => {
      if (observer) observer.disconnect();
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
      window.removeEventListener("wheel", cancelTween);
      window.removeEventListener("touchmove", cancelTween);
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      scheduleRef.current = null;
    };
  }, [trackRef]);

  /* رفتن انیمیشن‌دار به یک کارت: توییین نرم روی پیشرفت نمایشی (کلیک کارت کناری، نقطه‌ها، درگ و کلیدها) */
  const goTo = (index) => {
    const target = Math.min(Math.max(index, 0), EXPERT_CARDS.length - 1) / (EXPERT_CARDS.length - 1);
    const from = displayRef.current;
    if (reduceMotion || Math.abs(target - from) < 0.001) {
      tweenRef.current = null;
      targetRef.current = target;
      displayRef.current = target;
      setScrollProgress(holdRemap(target));
      setActiveIndex(Math.round(target * (EXPERT_CARDS.length - 1)));
      const track = trackRef.current;
      if (track) {
        const rect = track.getBoundingClientRect();
        const runway = rect.height - window.innerHeight;
        if (runway > 0) {
          window.scrollTo({ top: rect.top + window.scrollY + target * runway, behavior: "instant" });
        }
      }
      return;
    }
    const steps = Math.max(1, Math.abs(target - from) * (EXPERT_CARDS.length - 1));
    tweenRef.current = { from, to: target, t0: performance.now(), dur: 620 * steps };
    if (scheduleRef.current) scheduleRef.current();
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
          style={{ height: metrics.centerH, perspective: 1600 }}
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
