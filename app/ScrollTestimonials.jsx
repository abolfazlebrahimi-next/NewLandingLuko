"use client";

/*
 * «داستان شناور والدین و دانش‌آموزان» — تجربه‌ی اسکرول‌محور سینمایی
 * ---------------------------------------------------------------
 * یک باند اسکرول بلند ۳۸۰svh با صحنه‌ی چسبان ۱۰۰svh. پیشرفت اسکرول، تک‌منبعِ صحنه است:
 *   ۰ تا ۲۵٪   → دنیای کهربایی «از نگاه والدین»؛ اولین فریم ویدیو و نظرات والدین.
 *   ۲۵ تا ۷۵٪ → انتقال سینمایی؛ فریم‌های واقعی ویدیو با اسکرول جلو/عقب می‌روند،
 *              دنیا از نارنجی به بنفش می‌گرید و نظرات دانش‌آموزان وارد مدار می‌شوند.
 *   ۷۵ تا ۱۰۰٪ → دنیای بنفش «از نگاه دانش‌آموزان»؛ آخرین حالت کاراکتر.
 *
 * کاراکتر از فایل MP4 ارسالی (public/b_Create_a_premium_3D_.mp4) استخراج شده است:
 * پرده‌ی سبز با Chroma Key + Despill حذف و هر ۱۴۴ فریم (۲۴fps × ۶s) به‌صورت
 * WebP شفاف در public/character-frames/frame-XXXX.webp ذخیره شده است
 * (اسکریپت بازتولید: scripts/process_character_video.py).
 * هیچ تصویر ثابت جایگزینی در کار نیست؛ فریم‌ها روی Canvas کشیده می‌شوند و
 * شماره‌ی فریم فقط از موقعیت اسکرول می‌آید (بدون Autoplay/Loop/GIF):
 *   animationProgress = clamp((progress - 0.25) / 0.50, 0, 1)
 *   frameIndex = round(animationProgress * (totalFrames - 1))
 * فریم‌های نزدیک به موقعیت جاری به‌صورت پنجره‌ای بارگذاری/حفظ و بقیه آزاد
 * می‌شوند؛ اگر فریم هدف هنوز آماده نباشد، آخرین فریم معتبر روی Canvas می‌ماند.
 * اسکرول بالا انیمیشن و همه‌ی تغییرات محیط را دقیقاً معکوس می‌کند.
 * با prefers-reduced-motion حرکت‌های معلق خاموش و فریم بدون لِرپ تنظیم می‌شود.
 */

import { useEffect, useMemo, useRef } from "react";
import styles from "./ScrollTestimonials.module.css";

/* ---------- داده‌های نظرات (همه جای‌نگهدار؛ بدون نام، متن یا امتیاز ساختگی) ---------- */

const PARENT_CARDS = [
  {
    id: "story-parent-1", number: "۰۱", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "16.5%", top: "19%", rot: -3, w: 252, dur: 7.5, dx: -10, dy: 14, rot2: 2,
  },
  {
    id: "story-parent-2", number: "۰۲", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "16.5%", top: "23%", rot: 2.6, w: 244, dur: 8.5, dx: 12, dy: 12, rot2: -2,
  },
  {
    id: "story-parent-3", number: "۰۳", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "20%", bottom: "14.5%", rot: 2.2, w: 236, dur: 7, dx: -12, dy: -12, rot2: 2.4,
  },
  {
    id: "story-parent-4", number: "۰۴", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "19%", bottom: "11%", rot: -2.4, w: 244, dur: 9, dx: 10, dy: -14, rot2: -1.8,
  },
  {
    id: "story-parent-5", number: "۰۵", name: "نام والد", deep: true,
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "5.5%", top: "9%", rot: 3.4, w: 192, dur: 10, dx: 8, dy: 10, rot2: -3,
  },
  {
    id: "story-parent-6", number: "۰۶", name: "نام والد", deep: true,
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "5%", bottom: "27%", rot: -4, w: 186, dur: 11, dx: -8, dy: -10, rot2: 3,
  },
];

const STUDENT_CARDS = [
  {
    id: "story-student-1", number: "۰۱", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-learning-v2.png",
    left: "17%", top: "20%", rot: 2.8, w: 248, dur: 7.2, dx: 12, dy: 14, rot2: -2,
  },
  {
    id: "story-student-2", number: "۰۲", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-garden-v2.png",
    right: "17%", top: "24%", rot: -3, w: 252, dur: 8.2, dx: -12, dy: 12, rot2: 2,
  },
  {
    id: "story-student-3", number: "۰۳", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-profile-v2.png",
    left: "20%", bottom: "14%", rot: -2.4, w: 238, dur: 7.6, dx: 12, dy: -12, rot2: 2.2,
  },
  {
    id: "story-student-4", number: "۰۴", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-club-v2.png",
    right: "19%", bottom: "10.5%", rot: 3, w: 248, dur: 8.8, dx: -14, dy: -10, rot2: -2,
  },
  {
    id: "story-student-5", number: "۰۵", name: "نام دانش‌آموز", deep: true,
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-health-v2.png",
    left: "5.5%", top: "8.5%", rot: 4.5, w: 194, dur: 10.5, dx: -8, dy: 12, rot2: -3,
  },
  {
    id: "story-student-6", number: "۰۶", name: "نام دانش‌آموز", deep: true,
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-learning-v2.png",
    right: "5%", bottom: "28%", rot: -3.6, w: 186, dur: 11.5, dx: 9, dy: -11, rot2: 2.6,
  },
];

/* ---------- فریم‌های کاراکتر: خروجی واقعی ویدیوی ارسالی ---------- */

const FRAME_COUNT = 144; // ۲۴ فریم‌برثانیه × ۶ ثانیه
const FRAME_W = 386;
const FRAME_H = 640;
const FRAME_SRC = (i) => `/character-frames/frame-${String(i + 1).padStart(4, "0")}.webp`;
/* پنجره‌ی فریم‌های نگه‌داشته‌شده دور موقعیت جاری (حافظه‌ی موبایل) */
const LIVE_WINDOW = 12;
const KEEP_WINDOW = 26;

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/* نگاشت رسمی اسکرول → فریم: ۰–۲۵٪ فریم اول، ۲۵–۷۵٪ حرکت کامل، ۷۵–۱۰۰٪ فریم آخر */
function frameAt(progress) {
  const t = clamp01((progress - 0.25) / 0.5);
  return t * (FRAME_COUNT - 1);
}

function smoothstep(from, to, x) {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/* وزن‌های صحنه در هر لحظه از پیشرفت اسکرول (یک منبع مشترک برای همه‌چیز) */
function sceneState(progress) {
  return {
    progress,
    world: smoothstep(0.28, 0.7, progress), // نارنجی → بنفش
    headingWarm: 1 - smoothstep(0.36, 0.56, progress),
    headingCool: smoothstep(0.4, 0.6, progress),
    planetWarm: 1 - smoothstep(0.32, 0.5, progress),
    planetCool: smoothstep(0.44, 0.62, progress),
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
    const size = 0.8 + random() * 1.7;
    dots.push(
      `radial-gradient(circle at ${(random() * 100).toFixed(2)}% ${(random() * 100).toFixed(2)}%, ` +
      `rgba(${color} / ${0.25 + random() * 0.65}) 0 ${size.toFixed(2)}px, transparent ${maxRadius}px)`,
    );
  }
  return dots.join(", ");
}

const WARM_STARS_FAR = starField(70, 5150, "255 238 214", 2.2);
const WARM_STARS_NEAR = starField(34, 1207, "255 246 224", 3);
const COOL_STARS_FAR = starField(72, 7711, "224 217 255", 2.2);
const COOL_STARS_NEAR = starField(36, 9021, "238 230 255", 3);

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
      <path d="M5.5 27c.9-5.2 4.8-8 10.5-8s9.6 2.8 10.5-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M3.5 16a12.5 12.5 0 1 0 25 0 12.5 12.5 0 0 0-25 0Z" stroke="currentColor" strokeWidth="1.3" opacity=".36" />
    </svg>
  );
}

/* ---------- SpacePlanet: سیاره‌ی SVG با حجم، باند، دهانه، حلقه و سمت تاریک ---------- */

function SpacePlanet({ uid, c1, c2, c3, ring, band, crater, className, style }) {
  return (
    <span className={`${styles.planetWrap} ${className || ""}`} style={style} aria-hidden="true">
      <span className={styles.planetBob}>
        <svg viewBox="0 0 200 200" role="presentation">
          <defs>
            <radialGradient id={`pg-${uid}`} cx="34%" cy="28%" r="78%">
              <stop offset="0%" stopColor={c1} />
              <stop offset="52%" stopColor={c2} />
              <stop offset="100%" stopColor={c3} />
            </radialGradient>
            <linearGradient id={`pt-${uid}`} x1="0" y1="0" x2="1" y2="0.25">
              <stop offset="50%" stopColor="#120826" stopOpacity="0" />
              <stop offset="100%" stopColor="#120826" stopOpacity="0.52" />
            </linearGradient>
            <radialGradient id={`ph-${uid}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </radialGradient>
            <clipPath id={`pc-${uid}`}><circle cx="100" cy="100" r="82" /></clipPath>
          </defs>
          {ring ? (
            <g transform="rotate(-14 100 108)">
              <ellipse cx="100" cy="108" rx="94" ry="24" fill="none" stroke={ring} strokeWidth="11" opacity="0.55" />
              <ellipse cx="100" cy="108" rx="94" ry="24" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.35" />
            </g>
          ) : null}
          <circle cx="100" cy="100" r="82" fill={`url(#pg-${uid})`} />
          <g clipPath={`url(#pc-${uid})`}>
            {band ? (
              <>
                <path d="M14 74 Q100 56 186 74 L186 94 Q100 78 14 94 Z" fill="#ffffff" opacity="0.16" />
                <path d="M14 112 Q100 96 186 112 L186 130 Q100 116 14 130 Z" fill="#1b0f33" opacity="0.18" />
                <path d="M14 146 Q100 132 186 146 L186 160 Q100 148 14 160 Z" fill="#ffffff" opacity="0.12" />
              </>
            ) : null}
            {crater ? (
              <>
                <circle cx="70" cy="122" r="13" fill="#000000" opacity="0.16" />
                <circle cx="70" cy="122" r="13" fill="none" stroke="#ffffff" strokeOpacity="0.22" strokeWidth="2" />
                <circle cx="126" cy="88" r="8" fill="#000000" opacity="0.15" />
                <circle cx="112" cy="142" r="6" fill="#000000" opacity="0.14" />
              </>
            ) : null}
            <rect x="14" y="14" width="172" height="172" fill={`url(#pt-${uid})`} />
            <ellipse cx="66" cy="60" rx="42" ry="26" fill={`url(#ph-${uid})`} />
          </g>
          {ring ? (
            <g transform="rotate(-14 100 108)">
              <path d="M6 108 A94 24 0 0 0 194 108" fill="none" stroke={ring} strokeWidth="11" opacity="0.85" />
              <path d="M6 108 A94 24 0 0 0 194 108" fill="none" stroke="#ffffff" strokeWidth="3" opacity="0.45" />
            </g>
          ) : null}
        </svg>
      </span>
    </span>
  );
}

/* صخره‌ی شناور (سیارک) با گرادیان سنگی — مشترک هر دو دنیا */
function Asteroid({ className, style, tone }) {
  return (
    <span className={`${styles.asteroidWrap} ${className || ""}`} style={style} aria-hidden="true">
      <svg viewBox="0 0 120 90" role="presentation">
        <defs>
          <radialGradient id={`as-${tone}`} cx="35%" cy="28%" r="80%">
            <stop offset="0%" stopColor="#9a8bb8" />
            <stop offset="55%" stopColor="#5d4b80" />
            <stop offset="100%" stopColor="#281a42" />
          </radialGradient>
        </defs>
        <path
          d="M14 52 L30 20 L58 8 L92 16 L110 40 L104 70 L72 84 L34 78 Z"
          fill={`url(#as-${tone})`}
        />
        <circle cx="48" cy="38" r="8" fill="#000" opacity="0.18" />
        <circle cx="78" cy="58" r="6" fill="#000" opacity="0.16" />
        <circle cx="62" cy="66" r="4" fill="#fff" opacity="0.14" />
      </svg>
    </span>
  );
}

/* ---------- SpaceBackground: لایه‌های عمق فضایی ---------- */

function SpaceBackground() {
  return (
    <div className={styles.space} aria-hidden="true">
      {/* لایه‌ی دوردست: سحابی‌های حجمی + پرتوهای نور محیطی */}
      <div className={`${styles.layer} ${styles.parallaxFar}`}>
        <span className={`${styles.beam} ${styles.beamWarm}`} />
        <span className={`${styles.beam} ${styles.beamWarm2}`} />
        <span className={`${styles.beam} ${styles.beamCool}`} />
        <span className={`${styles.beam} ${styles.beamCool2}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmA}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmB}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmC}`} />
        <div className={`${styles.nebula} ${styles.nebulaWarmD}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolA}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolB}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolC}`} />
        <div className={`${styles.nebula} ${styles.nebulaCoolD}`} />
      </div>

      {/* ستاره‌های دور و نزدیک */}
      <div className={`${styles.layer} ${styles.parallaxMid}`}>
        <span className={`${styles.starWorld} ${styles.warmOnly}`}>
          <span className={styles.stars} style={{ backgroundImage: WARM_STARS_FAR }} />
        </span>
        <span className={`${styles.starWorld} ${styles.coolOnly}`}>
          <span className={styles.stars} style={{ backgroundImage: COOL_STARS_FAR }} />
        </span>
        <span className={`${styles.starWorld} ${styles.warmOnly}`}>
          <span className={`${styles.stars} ${styles.starsNear}`} style={{ backgroundImage: WARM_STARS_NEAR }} />
        </span>
        <span className={`${styles.starWorld} ${styles.coolOnly}`}>
          <span className={`${styles.stars} ${styles.starsNear}`} style={{ backgroundImage: COOL_STARS_NEAR }} />
        </span>
        <span className={`${styles.shootWrap} ${styles.warmOnly}`}><span className={styles.shootStar} /></span>
        <span className={`${styles.shootWrap} ${styles.coolOnly} ${styles.shootWrap2}`}><span className={`${styles.shootStar} ${styles.shootStar2}`} /></span>
      </div>

      {/* سیاره‌ها و سیارک‌ها: لایه‌ی نزدیک با پارالاکس بیشتر */}
      <div className={`${styles.layer} ${styles.parallaxNear}`}>
        <div className={styles.orbits}>
          <span className={`${styles.orbit} ${styles.orbitA}`} />
          <span className={`${styles.orbit} ${styles.orbitB}`} />
        </div>

        <SpacePlanet uid="warmFar" c1="#ffe7bd" c2="#f2a65e" c3="#b85c38" ring="#ffd9a8" band
          className={`${styles.planetWarmFar} ${styles.planetWarmFade}`} style={{ "--bd": "13s", "--bdel": "-4s" }} />
        <SpacePlanet uid="warmNear" c1="#ffdcc4" c2="#fb9273" c3="#c2534b" crater
          className={`${styles.planetWarmNear} ${styles.planetWarmFade}`} style={{ "--bd": "9s", "--bdel": "-1.5s" }} />
        <SpacePlanet uid="warmMoon" c1="#fff0d8" c2="#f7c489" c3="#c9834e"
          className={`${styles.planetWarmMoon} ${styles.planetWarmFade}`} style={{ "--bd": "10.5s", "--bdel": "-5s" }} />

        <SpacePlanet uid="coolFar" c1="#f0e6ff" c2="#a98cf2" c3="#5d3fae" ring="#cdb4ff" band
          className={`${styles.planetCoolFar} ${styles.planetCoolFade}`} style={{ "--bd": "14s", "--bdel": "-2s" }} />
        <SpacePlanet uid="coolNear" c1="#d9ecff" c2="#8fb0f2" c3="#4f68b8" crater
          className={`${styles.planetCoolNear} ${styles.planetCoolFade}`} style={{ "--bd": "9.5s", "--bdel": "-3.5s" }} />
        <SpacePlanet uid="coolMoon" c1="#ffe3f2" c2="#c9a0e8" c3="#7c4fb4" ring="#e3c8ff"
          className={`${styles.planetCoolMoon} ${styles.planetCoolFade}`} style={{ "--bd": "11s", "--bdel": "-6s" }} />

        <Asteroid tone="a1" className={styles.asteroidFar} />
        <Asteroid tone="a2" className={styles.asteroidNear} />
      </div>

      {/* غبار کیهانی پایین صحنه (بوکه‌ی لایه‌ی پیش‌زمینه) */}
      <div className={`${styles.layer} ${styles.parallaxFront}`}>
        <span className={`${styles.dustCloud} ${styles.dustWarm}`} />
        <span className={`${styles.dustCloud} ${styles.dustCool}`} />
        <span className={styles.bokeh} />
      </div>
    </div>
  );
}

/* ---------- SceneTransition: آسمان و هاله‌ی نور پشت کاراکتر ---------- */

function SceneTransition() {
  return (
    <div className={styles.transition} aria-hidden="true">
      <div className={styles.skyWarm} />
      <div className={styles.skyCool} />
      <div className={`${styles.glow} ${styles.glowWarm}`} />
      <div className={`${styles.glow} ${styles.glowCool}`} />
      <div className={`${styles.floorGlow} ${styles.warmOnly}`} />
      <div className={`${styles.floorGlow} ${styles.coolOnly}`} />
    </div>
  );
}

/* ---------- SpaceParticles: ذرات معلق نورانی ---------- */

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

/* ---------- CharacterScrollCanvas: اسکراب فریم‌های ویدیو روی Canvas ---------- */

function CharacterScrollCanvas({ canvasRef, posterRef }) {
  return (
    <div className={styles.character}>
      <div className={styles.charFloat}>
        <div className={styles.frames}>
          {/* فریم اول واقعی ویدیو زیر Canvas است تا قبل از آماده‌شدن فریم‌ها
              کاراکتر همیشه دیده شود؛ با اولین Draw روی Canvas پنهان می‌شود */}
          <img
            ref={posterRef}
            className={styles.framePoster}
            src={FRAME_SRC(0)}
            alt=""
            draggable={false}
            decoding="async"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
          <canvas ref={canvasRef} className={styles.canvas} width={FRAME_W} height={FRAME_H} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

/* ---------- FloatingTestimonials: نظرات شناور در مدار کاراکتر ---------- */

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
          registry.current.set(card.id, { el, kind, stag: card.stag ?? 0, last: -1 });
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
    return selected.map((card, i) => ({ ...card, stag: (i / Math.max(1, selected.length - 1)) * 0.1 }));
  }, [cards, layer]);
  if (layer === "deep" && items.length === 0) return null;

  return (
    <div className={layer === "deep" ? `${styles.cardLayer} ${styles.cardLayerDeep}` : styles.cardLayer}>
      {items.map((card) => <FloatingTestimonialCard key={card.id} card={card} kind={kind} registry={registry} />)}
    </div>
  );
}

/* ---------- صحنه‌ی اصلی: پیشرفت مشترک اسکرول + حلقه‌ی Canvas ---------- */

function ScrollTestimonialsScene() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const posterRef = useRef(null);
  const cardRegistry = useRef(new Map());

  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!track || !stage || !canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(FRAME_W * dpr);
    canvas.height = Math.round(FRAME_H * dpr);

    let raf = 0;
    const progress = { value: 0, started: false };
    const anim = { current: 0, started: false };
    /* پارالاکس موس: هدف و مقدار جاریِ نرم‌شده (۱- تا ۱+) */
    const mouseTarget = { x: 0, y: 0 };
    const mouseCurrent = { x: 0, y: 0 };
    let lastDrawn = -1;
    let lastDesired = -1;

    /* ----- مدیریت پنجره‌ای فریم‌ها: لود نزدیک‌ها، نگه‌داشتن لنگرها، آزادسازی دورها ----- */
    const images = new Array(FRAME_COUNT).fill(null);
    const requested = new Set();

    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };

    function loadFrame(i) {
      if (i < 0 || i >= FRAME_COUNT || images[i] || requested.has(i)) return;
      requested.add(i);
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        requested.delete(i);
        images[i] = img;
        schedule();
      };
      img.onerror = () => requested.delete(i);
      img.src = FRAME_SRC(i);
    }

    function ensureWindow(center) {
      loadFrame(center);
      for (let d = 1; d <= LIVE_WINDOW; d++) {
        loadFrame(center - d);
        loadFrame(center + d);
      }
      for (let i = 0; i < FRAME_COUNT; i++) {
        if (images[i] && Math.abs(i - center) > KEEP_WINDOW) {
          const old = images[i];
          images[i] = null;
          old.onload = null;
          old.onerror = null;
          old.src = "";
        }
      }
    }

    const isReady = (i) => {
      const img = i >= 0 && i < FRAME_COUNT ? images[i] : null;
      return !!(img && img.complete && img.naturalWidth > 0);
    };

    function drawFrame(i) {
      if (i === lastDrawn || !isReady(i)) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(images[i], 0, 0, canvas.width, canvas.height);
      lastDrawn = i;
      /* اولین فریم کشیده شد؛ Poster (همان فریم اول) دیگر لازم نیست */
      const poster = posterRef.current;
      if (poster && poster.style.opacity !== "0") poster.style.opacity = "0";
    }

    function drawNearest(center) {
      if (isReady(center)) {
        drawFrame(center);
        return;
      }
      for (let d = 1; d < FRAME_COUNT; d++) {
        if (isReady(center - d)) { drawFrame(center - d); return; }
        if (isReady(center + d)) { drawFrame(center + d); return; }
      }
      /* هیچ فریمی آماده نیست: آخرین فریم معتبر روی Canvas دست‌نخورده می‌ماند */
    }

    /* لنگرها هنگام اولین نزدیک‌شدن سکشن به دید لود می‌شوند تا پرش سریع
       به هر نقطه‌ای فریم نزدیک داشته باشد (بدون دانلود بی‌دلیل در بالای صفحه) */
    let anchorsLoaded = false;
    function loadAnchors() {
      if (anchorsLoaded) return;
      anchorsLoaded = true;
      for (let i = 0; i < FRAME_COUNT; i += 16) loadFrame(i);
      loadFrame(FRAME_COUNT - 1);
      loadFrame(0);
      loadFrame(1);
    }

    const applied = { p: "", w: "", h1: "", h2: "", pw: "", pc: "", mx: "", my: "" };
    const applyVar = (key, value) => {
      if (applied[key] !== value) {
        applied[key] = value;
        stage.style.setProperty(key === "p" ? "--p" : key === "w" ? "--w" : key === "h1" ? "--h1" : key === "h2" ? "--h2" : key === "pw" ? "--pw" : key === "pc" ? "--pc" : key === "mx" ? "--mx" : "--my", value);
      }
    };

    function tick() {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const near = rect.bottom > -window.innerHeight && rect.top < window.innerHeight * 2;
      if (!near) return; /* خارج از دید؛ حلقه تا اسکرول بعدی متوقف می‌ماند */
      const runway = rect.height - window.innerHeight;
      const target = runway > 0 ? clamp01(-rect.top / runway) : 0;
      if (!progress.started) {
        progress.value = target;
        progress.started = true;
      } else {
        /* تعقیب نرم ولی سریع: انیمیشن هرگز از اسکرول عقب نمی‌ماند */
        progress.value += (target - progress.value) * (reduced ? 1 : 0.32);
      }
      const settled = Math.abs(target - progress.value) < 0.0004;
      const scene = sceneState(progress.value);
      applyVar("p", scene.progress.toFixed(4));
      applyVar("w", scene.world.toFixed(4));
      applyVar("h1", scene.headingWarm.toFixed(3));
      applyVar("h2", scene.headingCool.toFixed(3));
      applyVar("pw", scene.planetWarm.toFixed(3));
      applyVar("pc", scene.planetCool.toFixed(3));
      /* موس نرم به سمت هدف حرکت می‌کند تا کاراکتر و صحنه «زنده» تعقیبش کنند */
      mouseCurrent.x += (mouseTarget.x - mouseCurrent.x) * (reduced ? 1 : 0.09);
      mouseCurrent.y += (mouseTarget.y - mouseCurrent.y) * (reduced ? 1 : 0.09);
      applyVar("mx", mouseCurrent.x.toFixed(3));
      applyVar("my", mouseCurrent.y.toFixed(3));

      for (const entry of cardRegistry.current.values()) {
        const opacity = entry.kind === "parents"
          ? 1 - smoothstep(0.3 + entry.stag, 0.5 + entry.stag, scene.progress)
          : smoothstep(0.42 + entry.stag, 0.62 + entry.stag, scene.progress);
        if (Math.abs(opacity - entry.last) > 0.003) {
          entry.el.style.setProperty("--o", opacity.toFixed(3));
          entry.last = opacity;
        }
      }

      if (!anim.started) {
        anim.current = scene.frame;
        anim.started = true;
      } else {
        anim.current += (scene.frame - anim.current) * (reduced ? 1 : 0.42);
      }
      const frameIdx = Math.round(Math.min(FRAME_COUNT - 1, Math.max(0, anim.current)));
      if (frameIdx !== lastDesired) {
        lastDesired = frameIdx;
        ensureWindow(frameIdx);
      }
      drawNearest(frameIdx);

      const frameSettled = Math.abs(scene.frame - anim.current) < 0.03;
      const mouseSettled =
        Math.abs(mouseTarget.x - mouseCurrent.x) < 0.002 &&
        Math.abs(mouseTarget.y - mouseCurrent.y) < 0.002;
      /* تا وقتی سکشن در دید است حلقه ادامه دارد تا هیچ رویداد اسکرولی از قلم نیفتد؛
         وقتی خارج از دید شد، IntersectionObserver آن را متوقف می‌کند */
      if (!settled || !frameSettled || !mouseSettled || inView) raf = requestAnimationFrame(tick);
    }

    const onResize = () => {
      const ndpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(FRAME_W * ndpr);
      const h = Math.round(FRAME_H * ndpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawn = -1;
      }
      schedule();
    };

    /* حرکت موس روی صحنه: کاراکتر به سمت اشاره‌گر خم می‌شود و لایه‌ها پارالاکس می‌گیرند */
    const onPointerMove = (e) => {
      if (reduced) return;
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return;
      mouseTarget.x = Math.min(1, Math.max(-1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      mouseTarget.y = Math.min(1, Math.max(-1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      schedule();
    };
    const onPointerLeave = () => {
      mouseTarget.x = 0;
      mouseTarget.y = 0;
      schedule();
    };
    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);

    /* حلقه فقط وقتی سکشن نزدیک دید است می‌چرخد؛ ورود دوباره آن را بیدار می‌کند */
    let inView = false;
    const io = "IntersectionObserver" in window
      ? new IntersectionObserver(
          (entries) => {
            inView = entries[0].isIntersecting;
            if (inView) schedule();
          },
          { threshold: 0 }
        )
      : null;
    if (io) io.observe(track);
    else inView = true;

    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      if (io) io.disconnect();
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      for (let i = 0; i < FRAME_COUNT; i++) {
        if (images[i]) {
          images[i].onload = null;
          images[i].onerror = null;
          images[i].src = "";
        }
      }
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

          <CharacterScrollCanvas canvasRef={canvasRef} posterRef={posterRef} />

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

          {/* راهنمای شروع اسکرول + نوار پیشرفت مینیمال سفر */}
          <div className={styles.scrollHint} aria-hidden="true">
            <span>برای سفر در فضا اسکرول کنید</span>
            <i />
          </div>
          <div className={styles.progressRail} aria-hidden="true">
            <span className={styles.progressFill} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function ScrollTestimonials() {
  return <ScrollTestimonialsScene />;
}
