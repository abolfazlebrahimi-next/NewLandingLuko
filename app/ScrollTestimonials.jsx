"use client";

/*
 * «داستان شناور والدین و دانش‌آموزان» — تجربه‌ی اسکرول‌محور سینمایی
 * ---------------------------------------------------------------
 * یک باند اسکرول (حدود ۳۰۰svh) با صحنه‌ی چسبان (۱۰۰svh). پیشرفت اسکرول، تک‌منبعِ
 * صحنه است و همه‌چیز را با هم جلو و عقب می‌برد:
 *   ۰ تا ۳۰٪  → دنیای کهربایی «از نگاه والدین»؛ کاراکتر به گوشی‌اش نگاه می‌کند و
 *              نظرات والدین در بی‌وزنی اطرافش شناورند.
 *   ۳۰ تا ۷۰٪ → انتقال سینمایی؛ کاراکتر سرش را بالا می‌آورد و لبخندش باز می‌شود
 *              (فریم‌های واقعی ویدیو) و دنیا از نارنجی به بنفش می‌گرید.
 *   ۷۰ تا ۱۰۰٪ → دنیای بنفش «از نگاه دانش‌آموزان»؛ کاراکتر در اوج شادی است و
 *              نظرات دانش‌آموزان شناور می‌شوند.
 * ویدیوی کاراکتر با کلید سبز به ۷۲ فریم WebP شفاف تبدیل شده و پیشرفت اسکرول
 * مستقیماً شماره‌ی فریم را تعیین می‌کند (بدون Autoplay و بدون Loop)؛ فریم‌ها با
 * Lerp نرم جابه‌جا می‌شوند و بین دو فریمِ متوالی ترکیب می‌شوند تا پرشی دیده نشود.
 * اسکرول مرورگر دست‌نخورده می‌ماند (بدون Scroll Hijacking) و با prefers-reduced-motion
 * حرکت‌های معلق خاموش و فریم‌ها بلافاصله تنظیم می‌شوند.
 * اگر پوشه‌ی public/character-frames در دسترس نباشد، تصویر ثابت کاراکتر
 * به‌عنوان جایگزین نمایش داده می‌شود.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./ScrollTestimonials.module.css";

/* ---------- داده‌های نظرات (همه جای‌نگهدار؛ بدون نام، متن یا امتیاز ساختگی) ---------- */

const PARENT_CARDS = [
  {
    id: "story-parent-1", number: "۰۱", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "2.5%", top: "10%", rot: -3, w: 252, dur: 7.5, dx: -10, dy: 14, rot2: 2,
  },
  {
    id: "story-parent-2", number: "۰۲", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "3%", top: "16%", rot: 2.6, w: 244, dur: 8.5, dx: 12, dy: 12, rot2: -2,
  },
  {
    id: "story-parent-3", number: "۰۳", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "1.8%", top: "48%", rot: 2.2, w: 232, dur: 7, dx: -12, dy: -12, rot2: 2.4,
  },
  {
    id: "story-parent-4", number: "۰۴", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "9%", bottom: "6%", rot: -2.4, w: 240, dur: 9, dx: 10, dy: -14, rot2: -1.8,
  },
  {
    id: "story-parent-5", number: "۰۵", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "5%", bottom: "8%", rot: 3.2, w: 248, dur: 8, dx: 14, dy: -10, rot2: 2,
  },
  {
    id: "story-parent-6", number: "۰۶", name: "نام والد", deep: true,
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "21%", top: "5%", rot: -5, w: 196, dur: 10, dx: 8, dy: 10, rot2: 3,
  },
];

const STUDENT_CARDS = [
  {
    id: "story-student-1", number: "۰۱", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-learning-v2.png",
    left: "2.2%", top: "10%", rot: 2.8, w: 246, dur: 7.2, dx: 12, dy: 14, rot2: -2,
  },
  {
    id: "story-student-2", number: "۰۲", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-garden-v2.png",
    right: "3%", top: "15%", rot: -3, w: 250, dur: 8.2, dx: -12, dy: 12, rot2: 2,
  },
  {
    id: "story-student-3", number: "۰۳", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-profile-v2.png",
    left: "1.8%", top: "47%", rot: -2.4, w: 234, dur: 7.6, dx: 12, dy: -12, rot2: 2.2,
  },
  {
    id: "story-student-4", number: "۰۴", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-club-v2.png",
    right: "5%", bottom: "7%", rot: 3, w: 246, dur: 8.8, dx: -14, dy: -10, rot2: -2,
  },
  {
    id: "story-student-5", number: "۰۵", name: "نام دانش‌آموز", deep: true,
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-health-v2.png",
    right: "22%", top: "5%", rot: 4.5, w: 198, dur: 10.5, dx: -8, dy: 12, rot2: -3,
  },
];

/* ---------- فریم‌های کاراکتر (خروجی ویدیو: کلید سبز + برش + WebP شفاف) ---------- */

const FRAME_COUNT = 72;
const FRAME_SRC = (i) => `/character-frames/story-${String(i + 1).padStart(2, "0")}.webp`;
const FALLBACK_CHARACTER = "/characters/luko-club-v2.png";

/* نقشه‌ی پیشرفت اسکرول → بازه‌ی فریم‌ها، بر اساس زمان‌بندی واقعی ویدیو:
   ۰ تا ۱.۱ ثانیه نگاه به گوشی · ۱.۱ تا ۳.۹ ثانیه بالا آمدن سر و لبخند · ۳.۹ تا ۶ ثانیه اوج شادی */
const FRAME_BANDS = [
  { at: 0, from: 0, to: 13 },
  { at: 0.3, from: 13, to: 47 },
  { at: 0.7, from: 47, to: FRAME_COUNT - 1 },
];

function frameAt(progress) {
  const last = FRAME_BANDS[FRAME_BANDS.length - 1];
  if (progress >= last.at) {
    return last.from + ((progress - last.at) / (1 - last.at)) * (last.to - last.from);
  }
  for (let i = FRAME_BANDS.length - 2; i >= 0; i--) {
    const band = FRAME_BANDS[i];
    if (progress >= band.at) {
      const t = (progress - band.at) / (FRAME_BANDS[i + 1].at - band.at);
      return band.from + t * (band.to - band.from);
    }
  }
  return 0;
}

function smoothstep(from, to, x) {
  const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
  return t * t * (3 - 2 * t);
}

/* وزن‌های صحنه در هر لحظه از پیشرفت اسکرول (SceneTransition) */
function sceneState(progress) {
  return {
    progress,
    world: smoothstep(0.3, 0.72, progress),      // نارنجی → بنفش
    headingWarm: 1 - smoothstep(0.24, 0.4, progress),
    headingCool: smoothstep(0.56, 0.74, progress),
    frame: frameAt(progress),
  };
}

/* ستاره‌ها با مولد شبه‌تصادفیِ دانه‌دار تا خروجی سرور و کلاینت یکسان بماند */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function starField(count, seed, color, maxRadius) {
  const random = mulberry32(seed);
  const dots = [];
  for (let i = 0; i < count; i++) {
    const size = 0.8 + random() * 1.6;
    dots.push(
      `radial-gradient(circle at ${(random() * 100).toFixed(2)}% ${(random() * 100).toFixed(2)}%, ` +
      `rgba(${color} / ${0.25 + random() * 0.6}) 0 ${size.toFixed(2)}px, transparent ${maxRadius}px)`,
    );
  }
  return dots.join(", ");
}

const WARM_STARS = starField(46, 1207, "255 238 214", 2.4);
const COOL_STARS = starField(54, 9021, "224 217 255", 2.6);

function particleField(count, seed, colors) {
  const random = mulberry32(seed);
  const items = [];
  for (let i = 0; i < count; i++) {
    items.push({
      id: `pt-${seed}-${i}`,
      left: `${(3 + random() * 94).toFixed(1)}%`,
      top: `${(4 + random() * 88).toFixed(1)}%`,
      size: 3 + random() * 4.5,
      dur: 6 + random() * 6,
      delay: -(random() * 8).toFixed(2),
      dx: `${((random() - 0.5) * 44).toFixed(0)}px`,
      dy: `${(-(10 + random() * 26)).toFixed(0)}px`,
      color: colors[i % colors.length],
    });
  }
  return items;
}

const WARM_PARTICLES = particleField(20, 3311, ["#ffd9a1", "#ffb37a", "#fff3d6", "#ffc9b0"]);
const COOL_PARTICLES = particleField(18, 7742, ["#c9b0ff", "#8fb6ff", "#e6d6ff", "#a58cf5"]);

function PersonGlyph() {
  return (
    <svg width="15" height="15" viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="10" r="5.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M5.5 27c.9-5.2 4.8-8 10.5-8s9.6 2.8 10.5 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3.5 16a12.5 12.5 0 1 0 25 0 12.5 12.5 0 0 0-25 0Z" stroke="currentColor" strokeWidth="1.3" opacity=".36" />
    </svg>
  );
}

/* ---------- SpaceBackground: ستاره‌ها، سحابی‌ها، سیاره‌ها و مسیرهای مداری ---------- */

function Planet({ className, style }) {
  return <span className={`${styles.planet} ${className}`} style={style} aria-hidden="true" />;
}

function SpaceBackground() {
  return (
    <div className={styles.space} aria-hidden="true">
      <div className={`${styles.layer} ${styles.parallaxFar}`}>
        <div className={`${styles.nebula} ${styles.nebulaWarmA}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmB}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmC}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolA}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolB}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolC}`} />
      </div>
      <div className={`${styles.layer} ${styles.parallaxMid}`}>
        <span className={`${styles.starWorld} ${styles.warmOnly}`}>
          <span className={styles.stars} style={{ backgroundImage: WARM_STARS }} />
        </span>
        <span className={`${styles.starWorld} ${styles.coolOnly}`}>
          <span className={styles.stars} style={{ backgroundImage: COOL_STARS }} />
        </span>
      </div>
      <div className={`${styles.layer} ${styles.parallaxNear}`}>
        <div className={styles.orbits}>
          <span className={`${styles.orbit} ${styles.orbitA}`} />
          <span className={`${styles.orbit} ${styles.orbitB}`} />
        </div>
        <Planet className={`${styles.planetWarmA} ${styles.warmOnly}`} />
        <Planet className={`${styles.planetWarmB} ${styles.warmOnly}`} />
        <Planet className={`${styles.planetWarmC} ${styles.warmOnly}`} />
        <Planet className={`${styles.planetCoolA} ${styles.coolOnly}`} />
        <Planet className={`${styles.planetCoolB} ${styles.coolOnly}`} />
        <Planet className={`${styles.planetCoolC} ${styles.coolOnly}`} />
      </div>
    </div>
  );
}

/* ---------- SceneTransition: آسمان و هاله‌ی نور که بین دو دنیا میان‌پرده می‌شوند ---------- */

function SceneTransition() {
  return (
    <div className={styles.transition} aria-hidden="true">
      <div className={styles.skyWarm} />
      <div className={styles.skyCool} />
      <div className={`${styles.glow} ${styles.glowWarm}`} />
      <div className={`${styles.glow} ${styles.glowCool}`} />
    </div>
  );
}

/* ---------- SpaceParticles: ذرات معلق نورانی (نارنجی/کهربایی و بنفش/آبی) ---------- */

function SpaceParticles() {
  return (
    <div className={styles.particles} aria-hidden="true">
      {WARM_PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`${styles.particle} ${styles.warmOnly}`}
          style={{
            left: p.left, top: p.top, width: p.size, height: p.size,
            background: p.color,
            "--pdur": `${p.dur}s`, "--pdel": `${p.delay}s`, "--pdx": p.dx, "--pdy": p.dy,
          }}
        />
      ))}
      {COOL_PARTICLES.map((p) => (
        <span
          key={p.id}
          className={`${styles.particle} ${styles.coolOnly}`}
          style={{
            left: p.left, top: p.top, width: p.size, height: p.size,
            background: p.color,
            "--pdur": `${p.dur}s`, "--pdel": `${p.delay}s`, "--pdx": p.dx, "--pdy": p.dy,
          }}
        />
      ))}
    </div>
  );
}

/* ---------- CharacterScrollAnimation: اسکراب فریم‌های ویدیو با اسکرول ---------- */

function CharacterScrollAnimation({ framesRef, fallback, onFirstFrameError }) {
  const list = useMemo(
    () => Array.from({ length: FRAME_COUNT }, (_, i) => FRAME_SRC(i)),
    [],
  );
  return (
    <div className={styles.character} aria-hidden="true">
      <div className={styles.charFloat}>
        {fallback ? (
          <img className={styles.charFallback} src={FALLBACK_CHARACTER} alt="" draggable={false} decoding="async" />
        ) : (
          <div className={styles.frames} ref={framesRef}>
            {list.map((src, i) => (
              <img
                key={src}
                src={src}
                alt=""
                draggable={false}
                decoding="async"
                loading={i < 10 ? "eager" : "lazy"}
                onError={i === 0 ? onFirstFrameError : undefined}
                className={styles.frame}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- FloatingTestimonials: نظرات شناور در بی‌وزنی ---------- */

function FloatingTestimonialCard({ card, kind, registry }) {
  const positionStyle = {
    "--left": card.left,
    "--right": card.right,
    "--top": card.top,
    "--bottom": card.bottom,
    "--cw": `${card.w}px`,
    "--rot": `${card.rot}deg`,
    "--rot2": `${card.rot2}deg`,
    "--dur": `${card.dur}s`,
    "--dx": `${card.dx}px`,
    "--dy": `${card.dy}px`,
  };
  return (
    <article
      className={`${styles.card} ${card.deep ? styles.cardDeep : ""}`}
      data-kind={kind}
      style={positionStyle}
      ref={(el) => {
        if (el) {
          registry.current.set(card.id, {
            el,
            kind,
            stag: card.stag ?? 0,
            last: -1,
          });
        } else {
          registry.current.delete(card.id);
        }
      }}
    >
      <div className={styles.cardFloat}>
        <div className={styles.cardBody}>
          <header className={styles.cardHead}>
            {card.character ? (
              <img className={styles.cardAvatarImg} src={card.character} alt="" draggable={false} loading="lazy" decoding="async" />
            ) : (
              <span className={styles.cardAvatar}><PersonGlyph /></span>
            )}
            <span className={styles.cardWho}>
              <b className={styles.cardName}>{card.name}</b>
              <small className={styles.cardMeta}>{card.meta}</small>
            </span>
            <span className={styles.cardIndex} aria-hidden="true">{card.number}</span>
          </header>
          <p className={styles.cardText}>{card.text}</p>
        </div>
      </div>
    </article>
  );
}

function FloatingTestimonials({ cards, kind, registry, layer }) {
  const items = useMemo(() => {
    const selected = cards.filter((card) => (layer === "deep" ? card.deep : !card.deep));
    return selected.map((card, i) => ({ ...card, stag: (i / Math.max(1, selected.length - 1)) * 0.07 }));
  }, [cards, layer]);
  if (layer === "deep" && items.length === 0) return null;

  return (
    <div className={layer === "deep" ? `${styles.cardLayer} ${styles.cardLayerDeep}` : styles.cardLayer}>
      {items.map((card) => <FloatingTestimonialCard key={card.id} card={card} kind={kind} registry={registry} />)}
    </div>
  );
}

/* ---------- ScrollTestimonialsScene: پیشرفت اسکرول مشترک + حلقه‌ی رندر ---------- */

function ScrollTestimonialsScene() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const framesRef = useRef(null);
  const cardRegistry = useRef(new Map());
  const charState = useRef({ current: 0, a: -1, b: -1 });
  const fallbackRef = useRef(false);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const progress = { value: 0, started: false };
    const frame = { current: 0 };

    /* اگر فریم‌ها در دسترس نبودند (مثلاً پوشه‌ی character-frames خالی است)، تصویر ثابت کاراکتر نمایش داده می‌شود */
    const checkFallback = () => {
      if (fallbackRef.current) return;
      const frames = framesRef.current;
      const first = frames && frames.children[0];
      if (first && first.complete && first.naturalWidth === 0) {
        fallbackRef.current = true;
        setFallback(true);
        return;
      }
    };

    const renderCharacter = (value) => {
      const frames = framesRef.current;
      if (!frames || frames.children.length !== FRAME_COUNT) return;
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, value));
      const a = Math.min(FRAME_COUNT - 1, Math.floor(clamped));
      const b = Math.min(FRAME_COUNT - 1, a + 1);
      const frac = clamped - a;
      /* فقط فریم‌های بارگذاری‌شده استفاده می‌شوند؛ در غیر این صورت نزدیک‌ترین فریم آماده */
      const isReady = (index) => {
        const img = frames.children[index];
        return img && img.complete && img.naturalWidth > 0;
      };
      let ia = a;
      let ib = b;
      let fa = frac;
      if (!isReady(ia)) {
        let nearest = -1;
        for (let d = 1; d < FRAME_COUNT && nearest < 0; d++) {
          if (a - d >= 0 && isReady(a - d)) nearest = a - d;
          else if (b + d - 1 < FRAME_COUNT && isReady(b + d - 1)) nearest = b + d - 1;
        }
        if (nearest < 0) return;
        ia = nearest;
        ib = nearest;
        fa = 1;
      }
      if (ia === charState.current.a && ib === charState.current.b && Math.abs(fa - charState.current.fa) < 0.01) return;
      if (charState.current.a < 0) {
        /* اولین رندر: پیش‌فرض CSS (روشن‌بودن فریم اول) خاموش می‌شود تا در پرش مستقیم
           به میانه‌ی صحنه، شبحِ فریم اول پشت فریم جاری دیده نشود */
        frames.setAttribute("data-live", "1");
      }
      const setOpacity = (index, opacity) => {
        const img = frames.children[index];
        if (img) img.style.opacity = opacity === 1 ? "1" : opacity.toFixed(3);
      };
      if (charState.current.a >= 0 && charState.current.a !== ia && charState.current.a !== ib) setOpacity(charState.current.a, 0);
      if (charState.current.b >= 0 && charState.current.b !== ia && charState.current.b !== ib) setOpacity(charState.current.b, 0);
      setOpacity(ia, 1 - fa);
      setOpacity(ib, ib === ia ? 1 : fa);
      charState.current = { a: ia, b: ib, fa };
    };

    const tick = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const near = rect.bottom > -window.innerHeight && rect.top < window.innerHeight * 2;
      if (!near) return; /* خارج از دید؛ حلقه تا اسکرول بعدی متوقف می‌ماند */
      const runway = rect.height - window.innerHeight;
      const target = runway > 0 ? Math.min(Math.max(-rect.top / runway, 0), 1) : 0;
      if (!progress.started) {
        progress.value = target;
        progress.started = true;
      } else {
        progress.value += (target - progress.value) * (reduced ? 1 : 0.16);
      }
      const settled = Math.abs(target - progress.value) < 0.0004;
      const scene = sceneState(progress.value);
      stage.style.setProperty("--p", scene.progress.toFixed(4));
      stage.style.setProperty("--w", scene.world.toFixed(4));
      stage.style.setProperty("--h1", scene.headingWarm.toFixed(3));
      stage.style.setProperty("--h2", scene.headingCool.toFixed(3));
      for (const entry of cardRegistry.current.values()) {
        const opacity = entry.kind === "parents"
          ? 1 - smoothstep(0.22 + entry.stag, 0.4 + entry.stag, scene.progress)
          : smoothstep(0.46 + entry.stag, 0.62 + entry.stag, scene.progress);
        if (Math.abs(opacity - entry.last) > 0.003) {
          entry.el.style.setProperty("--o", opacity.toFixed(3));
          entry.last = opacity;
        }
      }
      frame.current += (scene.frame - frame.current) * (reduced ? 1 : 0.24);
      renderCharacter(frame.current);
      checkFallback();
      const frameSettled = Math.abs(scene.frame - frame.current) < 0.02;
      if (!settled || !frameSettled) raf = requestAnimationFrame(tick);
    };

    /* گرم‌کردن تدریجی فریم‌ها (decode) تا اسکراب بدون مکصدگی انجام شود */
    let prewarmTimer = 0;
    const prewarm = (index) => {
      const img = framesRef.current && framesRef.current.children[index];
      if (img && typeof img.decode === "function") img.decode().catch(() => {});
      if (index + 1 < FRAME_COUNT) prewarmTimer = window.setTimeout(() => prewarm(index + 1), 70);
    };
    prewarmTimer = window.setTimeout(() => prewarm(1), 900);

    /* مهلت ۴ ثانیه‌ای: اگر تا این موقع هیچ فریمی آماده نشده بود، به تصویر ثابت برگرد */
    const graceTimer = window.setTimeout(() => {
      const frames = framesRef.current;
      const anyReady = frames && Array.prototype.some.call(frames.children, (img) => img.complete && img.naturalWidth > 0);
      if (!anyReady) {
        fallbackRef.current = true;
        setFallback(true);
      }
    }, 4000);

    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.clearTimeout(prewarmTimer);
      window.clearTimeout(graceTimer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={styles.section} aria-label="نظرات والدین و دانش‌آموزان در سفر فضایی لوکو">
      <div className={styles.track} ref={trackRef}>
        <div className={styles.stage} ref={stageRef}>
          <SceneTransition />
          <SpaceBackground />

          {/* کارت‌های لایه‌ی دور (پشت کاراکتر) */}
          <FloatingTestimonials cards={PARENT_CARDS} kind="parents" registry={cardRegistry} layer="deep" />
          <FloatingTestimonials cards={STUDENT_CARDS} kind="students" registry={cardRegistry} layer="deep" />

          <CharacterScrollAnimation
            framesRef={framesRef}
            fallback={fallback}
            onFirstFrameError={() => setFallback(true)}
          />

          <FloatingTestimonials cards={PARENT_CARDS} kind="parents" registry={cardRegistry} layer="main" />
          <FloatingTestimonials cards={STUDENT_CARDS} kind="students" registry={cardRegistry} layer="main" />

          <SpaceParticles />

          {/* لایه‌ی تایپوگرافی: دو عنوان که در انتقال میان‌پرده جابه‌جا می‌شوند */}
          <div className={styles.headings}>
            <div className={`${styles.heading} ${styles.headingWarm}`}>
              <span className={styles.eyebrow}><i />تجربه‌ی خانواده‌ها</span>
              <h2>از نگاه والدین</h2>
              <p>تجربه‌ی خانواده‌ها از دنیای متفاوت یادگیری</p>
            </div>
            <div className={`${styles.heading} ${styles.headingCool}`}>
              <span className={styles.eyebrow}><i />صدای کوچک، اهمیت بزرگ</span>
              <h2>از نگاه دانش‌آموزان</h2>
              <p>وقتی یادگیری به یک ماجراجویی تبدیل می‌شود</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ScrollTestimonials() {
  return <ScrollTestimonialsScene />;
}
