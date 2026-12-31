"use client";

/*
 * «داستان شناور والدین و دانش‌آموزان» — تجربه‌ی سینمایی اسکرول‌محور
 * ==================================================================
 * ساختار:
 *   باند اسکرول ۳۰۰svh + صحنه‌ی چسبان ۱۰۰svh؛ یک پیشرفت اسکرول مشترک
 *   کنترل‌کننده‌ی همه‌چیز است (فریم کاراکتر، دنیای رنگی، کارت‌ها، عنوان‌ها).
 *
 * کاراکتر (Scroll Scrubbing واقعی با Canvas + rAF):
 *   ویدیوی ارسالی (کلید سبز) منبع انیمیشن است و به دو راه استفاده می‌شود:
 *     ۱) اگر پوشه‌ی public/character-frames موجود باشد (فریم‌های WebP شفافِ
 *        از پیش پردازش‌شده)، فریم‌ها از فایل‌ها بارگذاری می‌شوند.
 *     ۲) در غیر این صورت ویدیوی داخل پروژه (public/b_Create_a_premium_3D_.mp4)
 *        فریم‌به‌فریم خوانده می‌شود؛ پس‌زمینه‌ی سبز با کلید اختلافی
 *        (g - max(r,b)) + Despill حذف و فریم‌های شفاف در مرورگر ساخته می‌شوند.
 *   فریم متناظر با اسکرول روی Canvas رندر می‌شود:
 *     progress = clamp(scrollProgress, 0, 1)
 *     animationProgress = clamp((progress - 0.25) / 0.50, 0, 1)
 *     frameIndex ≈ animationProgress × (totalFrames - 1)
 *   اسکرول پایین → جلو، اسکرول بالا → عقب، توقف اسکرول → توقف انیمیشن؛
 *   فریمِ آماده‌نشده جای خود را به آخرین فریم معتبر می‌دهد و بین دو فریم متوالی
 *   ترکیب نرم انجام می‌شود تا پرش، چشمک یا تغییر اندازه دیده نشود.
 *
 * محیط فضایی (SpaceCanvas):
 *   سحابی‌های حجمی، سیاره‌های سه‌بعدی با نور و سایه و بافت و حلقه، مسیرهای مداری
 *   و هاله‌ی نور سینمایی — اسپرایت‌ها یک‌بار نقاشی و در هر tick فقط جابه‌جا و
 *   بین دو دنیا (کهربایی ↔ بنفش) رنگ و موقعیت می‌شوند.
 *
 * با prefers-reduced-motion حرکت‌های معلق خاموش و اسکراب مستقیم است؛ حلقه‌ها
 * خارج از دید متوقف‌اند و در موبایل ذرات و کارت‌ها کم‌تر می‌شوند.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "./ScrollTestimonials.module.css";

/* ---------- ثابت‌های منبع کاراکتر ---------- */

const VIDEO_SRC = "/b_Create_a_premium_3D_.mp4"; // همان ویدیوی ارسالی؛ داخل ریپو هم موجود است
const FRAME_BASE = "/character-frames";
const FRAME_COUNT = 72; // ۲۴fps منبع ÷ ۲ → ۱۲ فریم‌برثانیه از ۶ ثانیه حرکت مفید
const SAMPLE_FPS = 12;
const FRAME_W = 408;
const FRAME_H = 688;
const KEY_T_FULL = 30; // کلید اختلافی: زیر این مقدار کاملاً مات
const KEY_T_EMPTY = 72; // بالای این مقدار کاملاً شفاف

const frameSrc = (i) => `${FRAME_BASE}/frame-${String(i + 1).padStart(4, "0")}.webp`;

/* ---------- داده‌های نظرات (جای‌نگهدار؛ بدون نام، متن یا امتیاز ساختگی) ---------- */

const PARENT_CARDS = [
  {
    id: "story-parent-1", number: "۰۱", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "13%", top: "11%", w: 250, rot: 2.5, dur: 8.2, dx: 10, dy: 14, rot2: -1.8,
  },
  {
    id: "story-parent-2", number: "۰۲", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "13%", top: "8%", w: 260, rot: -2.8, dur: 7.4, dx: -12, dy: 12, rot2: 2,
  },
  {
    id: "story-parent-3", number: "۰۳", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "7%", top: "46%", w: 226, rot: 2, dur: 7.8, dx: -10, dy: -12, rot2: 2.4,
  },
  {
    id: "story-parent-4", number: "۰۴", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "9%", bottom: "7%", w: 238, rot: -2.4, dur: 8.8, dx: 12, dy: -10, rot2: -2,
  },
  {
    id: "story-parent-5", number: "۰۵", name: "نام والد",
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    right: "16%", bottom: "9%", w: 214, rot: 3, dur: 9.2, dx: -8, dy: -12, rot2: 2.2,
  },
  {
    id: "story-parent-6", number: "۰۶", name: "نام والد", deep: true,
    meta: "جای‌نگهدار · در صورت رضایت", text: "جای متن تجربه‌ی واقعی والد درباره‌ی لوکو",
    left: "27%", top: "3%", w: 184, rot: -5, dur: 10.5, dx: 8, dy: 10, rot2: 3,
  },
];

const STUDENT_CARDS = [
  {
    id: "story-student-1", number: "۰۱", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-learning-v2.png",
    right: "12%", top: "10%", w: 252, rot: -2.6, dur: 7.6, dx: -12, dy: 14, rot2: 2,
  },
  {
    id: "story-student-2", number: "۰۲", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-garden-v2.png",
    left: "13%", top: "8%", w: 258, rot: 2.8, dur: 8.4, dx: 12, dy: 12, rot2: -2,
  },
  {
    id: "story-student-3", number: "۰۳", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-profile-v2.png",
    left: "7%", top: "46%", w: 228, rot: -2.2, dur: 7.8, dx: 12, dy: -12, rot2: 2.2,
  },
  {
    id: "story-student-4", number: "۰۴", name: "نام دانش‌آموز",
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-club-v2.png",
    right: "9%", bottom: "7%", w: 240, rot: 2.6, dur: 8.6, dx: -12, dy: -10, rot2: -2,
  },
  {
    id: "story-student-5", number: "۰۵", name: "نام دانش‌آموز", deep: true,
    meta: "اختیاری · پایه‌ی تحصیلی", text: "جای متن بازخورد کوتاه دانش‌آموز",
    character: "/characters/luko-health-v2.png",
    left: "25%", top: "4%", w: 186, rot: 4.5, dur: 10.5, dx: -8, dy: 12, rot2: -3,
  },
];

/* ---------- زمان‌بندی صحنه بر اساس حرکت واقعی ویدیو ---------- */

const SCRUB_START = 0.25; // از ۲۵٪ پیشرفت سکشن، اسکراب فریم‌ها شروع می‌شود
const SCRUB_END = 0.75;   // تا ۷۵٪؛ قبل و بعد از آن فریم اول/آخر ثابت است

/* پرده‌های فریم درون پنجره‌ی اسکراب (بر پایه‌ی زمان واقعی ویدیو):
   ۰ تا ۱.۱ ثانیه نگاه به گوشی · ۱.۱ تا ۳.۹ ثانیه بالا آمدن سر و لبخند · ۳.۹ تا ۶ ثانیه اوج شادی */
const FRAME_BANDS = [
  { at: 0, from: 0, to: 13 },
  { at: 0.35, from: 13, to: 47 },
  { at: 0.75, from: 47, to: FRAME_COUNT - 1 },
];

function clamp01(x) {
  return Math.min(Math.max(x, 0), 1);
}

function frameAt(scrub) {
  const last = FRAME_BANDS[FRAME_BANDS.length - 1];
  if (scrub >= last.at) {
    return last.from + ((scrub - last.at) / (1 - last.at)) * (last.to - last.from);
  }
  for (let i = FRAME_BANDS.length - 2; i >= 0; i--) {
    const band = FRAME_BANDS[i];
    if (scrub >= band.at) {
      const t = (scrub - band.at) / (FRAME_BANDS[i + 1].at - band.at);
      return band.from + t * (band.to - band.from);
    }
  }
  return 0;
}

function smoothstep(from, to, x) {
  const t = clamp01((x - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/* وزن‌های صحنه در هر لحظه از پیشرفت اسکرول (SceneTransition) */
function sceneState(progress) {
  const scrub = clamp01((progress - SCRUB_START) / (SCRUB_END - SCRUB_START));
  return {
    progress,
    world: smoothstep(0.3, 0.66, progress),            // نارنجی → بنفش
    headingWarm: 1 - smoothstep(0.18, 0.3, progress),
    headingCool: smoothstep(0.7, 0.82, progress),
    frame: frameAt(scrub),
  };
}

/* ستاره‌ها با مولد شبه‌تصادفی دانه‌دار تا خروجی سرور و کلاینت یکسان بماند */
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

function starPositions(count, seed) {
  const random = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < count; i++) {
    stars.push({
      x: random(),
      y: random(),
      r: 0.7 + random() * 1.5,
      a: 0.3 + random() * 0.6,
      tw: 0.6 + random() * 2.6,
      ph: random() * Math.PI * 2,
    });
  }
  return stars;
}

const WARM_STARS = starPositions(52, 1207);
const COOL_STARS = starPositions(60, 9021);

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

/* ================================================================
   SpaceCanvas — محیط فضایی حجمی روی Canvas
   اسپرایت‌های سحابی و سیاره یک‌بار نقاشی می‌شوند (نور جانبی، سایه‌ی
   terminator، نوارها، بافت، حلقه) و در هر tick فقط drawImage می‌شوند.
   ================================================================ */

/* کلید سبز + Despill در مرورگر: سبز خالص شفاف، لبه‌ها ramp نرم، بازتاب سبز مهار می‌شود */
function keyFramePixels(data) {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const k = g - Math.max(r, b);
    if (k >= KEY_T_EMPTY) {
      data[i + 3] = 0;
    } else if (k <= KEY_T_FULL) {
      if (g > Math.max(r, b)) data[i + 1] = Math.max(r, b);
    } else {
      const a = (KEY_T_EMPTY - k) / (KEY_T_EMPTY - KEY_T_FULL);
      data[i + 3] = Math.round(255 * a);
      if (g > Math.max(r, b)) {
        data[i + 1] = Math.max(r, b) + Math.round(((g - Math.max(r, b)) * a) / 2);
      }
    }
  }
}

function makeCanvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.max(2, Math.round(w));
  c.height = Math.max(2, Math.round(h));
  return c;
}

/* سحابی حجمی: لایه‌های لکه‌ی نرم + هسته‌های روشن + غبار تیره */
function paintNebula(size, { core, halo, dust, seed }) {
  const c = makeCanvas(size, size);
  const ctx = c.getContext("2d");
  const random = mulberry32(seed);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 46; i++) {
    const ang = random() * Math.PI * 2;
    const dist = random() * random() * size * 0.34;
    const x = size / 2 + Math.cos(ang) * dist * 1.25;
    const y = size / 2 + Math.sin(ang) * dist * 0.8;
    const r = size * (0.1 + random() * 0.2);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${halo}, ${(0.05 + random() * 0.12).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${halo}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = size * (0.24 + random() * 0.52);
    const y = size * (0.3 + random() * 0.4);
    const r = size * (0.07 + random() * 0.12);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${core}, ${(0.16 + random() * 0.14).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${core}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalCompositeOperation = "source-over";
  for (let i = 0; i < 9; i++) {
    const x = size * (0.2 + random() * 0.6);
    const y = size * (0.24 + random() * 0.52);
    const r = size * (0.08 + random() * 0.14);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, `rgba(${dust}, ${(0.05 + random() * 0.08).toFixed(3)})`);
    grad.addColorStop(1, `rgba(${dust}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  return c;
}

/* سیاره‌ی حجمی: نور جانبی، نوارهای جوّی، بافت، سایه‌ی terminator، لبه‌ی روشن، حلقه */
function paintPlanet(size, { light, mid, dark, ring, ringColor, seed, dust }) {
  const pad = ring ? size * 0.62 : size * 0.18;
  const c = makeCanvas(size + pad * 2, size + pad * 2);
  const ctx = c.getContext("2d");
  const cx = c.width / 2;
  const cy = c.height / 2;
  const r = size / 2;
  const random = mulberry32(seed);

  const drawRing = (front) => {
    if (!ring) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.3);
    for (const [rx, alpha, width] of [
      [1.42, 0.5, size * 0.045],
      [1.62, 0.32, size * 0.05],
      [1.82, 0.18, size * 0.035],
    ]) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * rx, r * rx * 0.24, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2);
      ctx.strokeStyle = `rgba(${ringColor}, ${alpha})`;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.restore();
  };

  drawRing(false);

  /* هاله‌ی جو */
  const hexA = (hex, alpha) => hex + Math.round(clamp01(alpha) * 255).toString(16).padStart(2, "0");
  const halo = ctx.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.35);
  halo.addColorStop(0, hexA(`#${light}`, 0.22));
  halo.addColorStop(1, hexA(`#${light}`, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.35, 0, Math.PI * 2);
  ctx.fill();

  /* بدنه با نور جانبی */
  const lx = cx - r * 0.42;
  const ly = cy - r * 0.46;
  const body = ctx.createRadialGradient(lx, ly, r * 0.12, cx, cy, r * 1.05);
  body.addColorStop(0, `#${light}`);
  body.addColorStop(0.45, `#${mid}`);
  body.addColorStop(1, `#${dark}`);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  /* نوارها و بافت (داخل دایره) */
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.translate(cx, cy);
  ctx.rotate(-0.16);
  for (let i = -2; i <= 2; i++) {
    const y = i * r * 0.3 + (random() - 0.5) * r * 0.1;
    ctx.fillStyle = `rgba(${ringColor}, ${(0.1 + random() * 0.1).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(0, y, r * 1.1, r * (0.1 + random() * 0.08), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 26; i++) {
    const x = (random() - 0.5) * 2 * r;
    const y = (random() - 0.5) * 2 * r;
    const rr = r * (0.05 + random() * 0.12);
    const grad = ctx.createRadialGradient(x, y, 0, x, y, rr);
    grad.addColorStop(0, `rgba(255, 255, 255, ${(0.04 + random() * 0.07).toFixed(3)})`);
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  /* سایه‌ی terminator */
  const shade = ctx.createRadialGradient(cx + r * 0.75, cy + r * 0.6, r * 0.1, cx, cy, r * 1.02);
  shade.addColorStop(0, `rgba(${dust}, 0.55)`);
  shade.addColorStop(0.6, `rgba(${dust}, 0.18)`);
  shade.addColorStop(1, `rgba(${dust}, 0)`);
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = shade;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  /* لبه‌ی روشن سمت نور */
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  const rim = ctx.createRadialGradient(lx, ly, r * 0.72, lx, ly, r * 1.02);
  rim.addColorStop(0, "rgba(255, 255, 255, 0)");
  rim.addColorStop(1, "rgba(255, 246, 224, 0.4)");
  ctx.fillStyle = rim;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.restore();

  drawRing(true);
  return c;
}

/* سیاره‌ها: هر عنصر موقعیت و ظاهر هر دو دنیا را دارد و با world میان‌پرده می‌شود */
const SPACE_PLANETS = [
  {
    warmPos: { x: 0.09, y: 0.2, size: 0.13 }, coolPos: { x: 0.13, y: 0.14, size: 0.15 }, depth: 0.9,
    warmPaint: { light: "ffe3b3", mid: "f7b25f", dark: "b46f36", ring: true, ringColor: "255, 224, 180", seed: 101, dust: "92, 44, 60" },
    coolPaint: { light: "e7dcff", mid: "a98cf2", dark: "5a3fa8", ring: true, ringColor: "216, 198, 255", seed: 102, dust: "26, 14, 62" },
  },
  {
    warmPos: { x: 0.88, y: 0.16, size: 0.085 }, coolPos: { x: 0.84, y: 0.1, size: 0.1 }, depth: 0.7,
    warmPaint: { light: "ffd7c2", mid: "ff9d7e", dark: "a34f3e", seed: 211, dust: "96, 40, 60" },
    coolPaint: { light: "d6c6ff", mid: "9a78ec", dark: "4f3490", seed: 212, dust: "24, 14, 56" },
  },
  {
    warmPos: { x: 0.79, y: 0.68, size: 0.06 }, coolPos: { x: 0.73, y: 0.76, size: 0.07 }, depth: 0.5,
    warmPaint: { light: "ffc4c4", mid: "ef8a8a", dark: "93414f", seed: 307, dust: "80, 30, 50" },
    coolPaint: { light: "cfeaff", mid: "8db6f5", dark: "3f5fa0", seed: 308, dust: "18, 12, 48" },
  },
  {
    warmPos: { x: 0.86, y: 0.72, size: 0.075 }, coolPos: { x: 0.86, y: 0.7, size: 0.085 }, depth: 0.85,
    warmPaint: { light: "ffdca8", mid: "eda36a", dark: "8a5230", ring: true, ringColor: "255, 214, 170", seed: 409, dust: "70, 34, 52" },
    coolPaint: { light: "d2e6ff", mid: "93aef0", dark: "3c5292", ring: true, ringColor: "206, 220, 255", seed: 410, dust: "20, 14, 54" },
  },
  {
    warmPos: { x: 0.12, y: 0.62, size: 0.055 }, coolPos: { x: 0.1, y: 0.56, size: 0.06 }, depth: 0.45,
    warmPaint: { light: "ffe9d0", mid: "f2b583", dark: "8f5a38", seed: 503, dust: "88, 40, 56" },
    coolPaint: { light: "e2d1ff", mid: "b18cf0", dark: "523a96", seed: 504, dust: "26, 16, 60" },
  },
];

const SPACE_NEBULAE = [
  {
    warmPaint: { core: "255, 176, 110", halo: "255, 140, 100", dust: "60, 22, 46", seed: 61 },
    coolPaint: { core: "168, 128, 250", halo: "104, 132, 255", dust: "24, 14, 60", seed: 61 },
    pos: { x: 0.16, y: 0.2 }, size: 0.72, depth: 0.35, baseAlpha: 0.9, dur: 19, phase: 0,
  },
  {
    warmPaint: { core: "255, 150, 130", halo: "255, 108, 108", dust: "56, 20, 44", seed: 97 },
    coolPaint: { core: "140, 110, 255", halo: "84, 110, 255", dust: "22, 12, 56", seed: 97 },
    pos: { x: 0.85, y: 0.3 }, size: 0.8, depth: 0.25, baseAlpha: 0.75, dur: 23, phase: 2.2,
  },
  {
    warmPaint: { core: "255, 210, 150", halo: "255, 182, 120", dust: "64, 26, 50", seed: 149 },
    coolPaint: { core: "196, 152, 255", halo: "130, 100, 250", dust: "26, 16, 62", seed: 149 },
    pos: { x: 0.5, y: 0.82 }, size: 0.9, depth: 0.2, baseAlpha: 0.8, dur: 27, phase: 4.1,
  },
];

/* ---------- SceneTransition: میان‌پرده‌ی دو آسمان ---------- */

function SceneTransition() {
  return (
    <div className={styles.transition} aria-hidden="true">
      <div className={styles.skyWarm} />
      <div className={styles.skyCool} />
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

function SpaceCanvas({ drawRef }) {
  const canvasRef = useRef(null);
  const sizeRef = useRef({ w: 0, h: 0, dpr: 1 });
  const spritesRef = useRef(null);

  /* ساخت اسپرایت‌ها بعد از مونت و تنظیم ابعاد با DPR محدود */
  useEffect(() => {
    const vmin = 900;
    spritesRef.current = {
      nebulae: SPACE_NEBULAE.map((cfg) => ({
        cfg,
        warm: paintNebula(vmin * cfg.size, cfg.warmPaint),
        cool: paintNebula(vmin * cfg.size, cfg.coolPaint),
      })),
      planets: SPACE_PLANETS.map((cfg) => ({
        cfg,
        warm: paintPlanet(vmin * cfg.warmPos.size, cfg.warmPaint),
        cool: paintPlanet(vmin * cfg.coolPos.size, cfg.coolPaint),
      })),
    };
    const resize = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const parent = canvas.parentElement;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      sizeRef.current = { w: parent.clientWidth, h: parent.clientHeight, dpr };
      canvas.width = Math.round(parent.clientWidth * dpr);
      canvas.height = Math.round(parent.clientHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  /* تابع رسم که حلقه‌ی صحنه در هر tick صدا می‌زند */
  useEffect(() => {
    drawRef.current = (progress, world, time) => {
      const canvas = canvasRef.current;
      const sprites = spritesRef.current;
      if (!canvas || !sprites) return;
      const ctx = canvas.getContext("2d");
      const { w, h, dpr } = sizeRef.current;
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const vmin = Math.min(w, h) / 100;
      const unit = Math.min(w * 1.35, h); // مقیاس مشترک اسپرایت‌ها برای موبایل و دسکتاپ

      /* هاله‌ی نور سینمایی پشت کاراکتر (میان‌پرده‌ی کهربایی ↔ بنفش) */
      const gx = w / 2;
      const gy = h * 0.54;
      const gr = unit * 0.46;
      const glowWarm = ctx.createRadialGradient(gx, gy, gr * 0.08, gx, gy, gr);
      glowWarm.addColorStop(0, `rgba(255, 190, 122, ${(0.44 * (1 - world)).toFixed(3)})`);
      glowWarm.addColorStop(0.5, `rgba(255, 178, 110, ${(0.15 * (1 - world)).toFixed(3)})`);
      glowWarm.addColorStop(1, "rgba(255, 178, 110, 0)");
      ctx.fillStyle = glowWarm;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();
      const glowCool = ctx.createRadialGradient(gx, gy, gr * 0.08, gx, gy, gr);
      glowCool.addColorStop(0, `rgba(163, 128, 255, ${(0.42 * world).toFixed(3)})`);
      glowCool.addColorStop(0.5, `rgba(140, 110, 250, ${(0.15 * world).toFixed(3)})`);
      glowCool.addColorStop(1, "rgba(140, 110, 250, 0)");
      ctx.fillStyle = glowCool;
      ctx.beginPath();
      ctx.arc(gx, gy, gr, 0, Math.PI * 2);
      ctx.fill();

      /* ستاره‌ها: دو لایه با شدت متفاوت و چشمک آهسته */
      for (const [set, fade, tint] of [
        [WARM_STARS, 1 - world, "255, 238, 214"],
        [COOL_STARS, world, "224, 217, 255"],
      ]) {
        for (const st of set) {
          const tw = 0.55 + 0.45 * Math.sin(time * 0.001 * st.tw + st.ph);
          const x = st.x * w;
          const y = st.y * h - progress * 24;
          ctx.globalAlpha = st.a * fade * tw;
          ctx.fillStyle = `rgb(${tint})`;
          ctx.beginPath();
          ctx.arc(x, ((y % h) + h) % h, st.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;

      /* سحابی‌ها: رانش آهسته + پارالاکس + میان‌پرده‌ی رنگ */
      for (const { cfg, warm, cool } of sprites.nebulae) {
        const drift = Math.sin(time * 0.00018 * (19 / cfg.dur) + cfg.phase) * unit * 0.022;
        const s = cfg.size * unit;
        const x = cfg.pos.x * w - s / 2 - progress * unit * cfg.depth * 0.04 + drift;
        const y = cfg.pos.y * h - s / 2 + drift * 0.6;
        ctx.globalAlpha = cfg.baseAlpha * (1 - world);
        ctx.drawImage(warm, x, y, s, s);
        ctx.globalAlpha = cfg.baseAlpha * world;
        ctx.drawImage(cool, x, y, s, s);
        ctx.globalAlpha = 1;
      }

      /* مسیرهای مداری: بیضی‌های نقطه‌چین که با پیشرفت اسکرول می‌چرخند */
      ctx.save();
      ctx.translate(w / 2, h * 0.55);
      ctx.rotate(progress * 0.12 - 0.03);
      for (const [rx, alpha] of [[unit * 0.3, 0.2], [unit * 0.44, 0.1]]) {
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * 0.34, 0, 0, Math.PI * 2);
        ctx.setLineDash([3, 7]);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.restore();

      /* سیاره‌ها: جابه‌جایی بین دو موقعیت + شناوری + پارالاکس */
      for (const { cfg, warm, cool } of sprites.planets) {
        const px = cfg.warmPos.x + (cfg.coolPos.x - cfg.warmPos.x) * world;
        const py = cfg.warmPos.y + (cfg.coolPos.y - cfg.warmPos.y) * world;
        const size = (cfg.warmPos.size + (cfg.coolPos.size - cfg.warmPos.size) * world) * unit;
        const bob = Math.sin(time * 0.0006 + cfg.depth * 9) * unit * 0.012;
        const x = px * w - progress * unit * cfg.depth * 0.03 - size / 2;
        const y = py * h + bob - size / 2;
        ctx.globalAlpha = cfg.depth > 0.6 ? 0.96 : 0.88;
        ctx.drawImage(world < 0.5 ? warm : cool, x, y, size, size);
        ctx.globalAlpha = 1;
      }
    };
  }, [drawRef]);

  return <canvas ref={canvasRef} className={styles.spaceCanvas} aria-hidden="true" />;
}

/* ================================================================
   CharacterScrollAnimation — اسکراب فریم‌ها روی Canvas
   ================================================================ */

function CharacterScrollAnimation({ charCanvasRef, status }) {
  return (
    <div className={styles.character} aria-hidden="true">
      <div className={styles.charFloat}>
        {status === "ready" && (
          <canvas ref={charCanvasRef} className={styles.charCanvas} width={FRAME_W} height={FRAME_H} />
        )}
      </div>
    </div>
  );
}

/* ================================================================
   کارت‌های شناور
   ================================================================ */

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
    return selected.map((card, i) => ({ ...card, stag: (i / Math.max(1, selected.length - 1)) * 0.08 }));
  }, [cards, layer]);
  if (layer === "deep" && items.length === 0) return null;

  return (
    <div className={layer === "deep" ? `${styles.cardLayer} ${styles.cardLayerDeep}` : styles.cardLayer}>
      {items.map((card) => <FloatingTestimonialCard key={card.id} card={card} kind={kind} registry={registry} />)}
    </div>
  );
}

/* ================================================================
   ScrollTestimonialsScene — پیشرفت اسکرول مشترک + حلقه‌ی رندر
   ================================================================ */

function ScrollTestimonialsScene() {
  const trackRef = useRef(null);
  const stageRef = useRef(null);
  const charCanvasRef = useRef(null);
  const spaceDrawRef = useRef(null);
  const framesRef = useRef(null);
  const charState = useRef({ lastReady: -1 });
  const cardRegistry = useRef(new Map());
  const charStatusRef = useRef("loading");
  const [charStatus, setCharStatus] = useState("loading");

  /* ---------- بارگذاری فریم‌ها: فایل‌های WebP و در نبودشان استخراج از ویدیو ---------- */
  useEffect(() => {
    let cancelled = false;
    const imgs = Array.from({ length: FRAME_COUNT }, () => ({ img: null, ready: false }));
    framesRef.current = { imgs, count: FRAME_COUNT, mode: "pending" };

    const markReady = (i, img) => {
      if (cancelled) return;
      imgs[i] = { img, ready: true };
      if (charStatusRef.current !== "ready") {
        charStatusRef.current = "ready";
        setCharStatus("ready");
      }
    };

    /* مسیر ۱: فریم‌های از پیش پردازش‌شده */
    const tryFiles = () => new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve(probe);
      probe.onerror = () => resolve(null);
      probe.src = frameSrc(0);
    });

    /* مسیر ۲: استخراج زنده از ویدیو (کلید سبز + Despill) با کف حافظه‌ی کم */
    const extractFromVideo = async () => {
      const video = document.createElement("video");
      video.src = VIDEO_SRC;
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      const loaded = await new Promise((resolve) => {
        const timer = window.setTimeout(() => resolve(false), 8000);
        video.addEventListener("loadeddata", () => { window.clearTimeout(timer); resolve(true); }, { once: true });
        video.addEventListener("error", () => { window.clearTimeout(timer); resolve(false); }, { once: true });
      });
      if (cancelled || !loaded || !video.videoWidth) return false;

      const work = makeCanvas(video.videoWidth, video.videoHeight);
      const wctx = work.getContext("2d", { willReadFrequently: true });
      const seekTo = (t) => new Promise((resolve) => {
        const timer = window.setTimeout(resolve, 1500);
        video.addEventListener("seeked", () => { window.clearTimeout(timer); resolve(); }, { once: true });
        video.currentTime = t;
      });

      for (let i = 0; i < FRAME_COUNT; i++) {
        if (cancelled) return false;
        await seekTo(Math.min(i / SAMPLE_FPS, (video.duration || 6) - 0.01));
        wctx.drawImage(video, 0, 0);
        const frame = wctx.getImageData(0, 0, work.width, work.height);
        keyFramePixels(frame.data);
        wctx.putImageData(frame, 0, 0);
        const out = makeCanvas(FRAME_W, FRAME_H);
        out.getContext("2d").drawImage(work, 0, 0, FRAME_W, FRAME_H);
        const blob = await new Promise((resolve) => out.toBlob(resolve, "image/webp", 0.85));
        if (cancelled) return false;
        const img = new Image();
        img.src = URL.createObjectURL(blob);
        await img.decode().catch(() => {});
        markReady(i, img);
        if (i % 2 === 1) await new Promise((r) => window.setTimeout(r, 0));
      }
      video.src = "";
      return true;
    };

    (async () => {
      const probe = await tryFiles();
      if (cancelled) return;
      if (probe) {
        framesRef.current.mode = "files";
        markReady(0, probe);
        for (let i = 1; i < FRAME_COUNT; i++) {
          if (cancelled) return;
          const img = new Image();
          img.onload = () => markReady(i, img);
          img.onerror = () => {};
          img.src = frameSrc(i);
          if (i === 12) await new Promise((r) => window.setTimeout(r, 0));
        }
      } else {
        framesRef.current.mode = "video";
        const ok = await extractFromVideo();
        if (!cancelled && !ok) {
          charStatusRef.current = "none";
          setCharStatus("none");
        }
      }
    })();

    return () => { cancelled = true; };
  }, []);

  /* ---------- حلقه‌ی رندر مشترک ---------- */
  useEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return undefined;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    const progress = { value: 0, started: false };
    const frame = { current: 0 };

    const drawCharacter = (value) => {
      const canvas = charCanvasRef.current;
      const source = framesRef.current;
      if (!canvas || !source) return;
      const ctx = canvas.getContext("2d");
      const exact = clamp01(value) * (FRAME_COUNT - 1);
      const a = Math.min(FRAME_COUNT - 1, Math.floor(exact));
      const isReady = (i) => source.imgs[i] && source.imgs[i].ready;
      /* فریم آماده‌نشده → آخرین فریم معتبر می‌ماند */
      if (!isReady(a)) {
        if (charState.current.lastReady >= 0) {
          const img = source.imgs[charState.current.lastReady].img;
          if (img) {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          }
        }
        return;
      }
      charState.current.lastReady = a;
      const b = Math.min(FRAME_COUNT - 1, a + 1);
      const frac = exact - a;
      const imgA = source.imgs[a].img;
      const imgB = source.imgs[b].img;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (frac > 0.02 && b !== a && imgB && source.imgs[b].ready) {
        ctx.globalAlpha = 1 - frac;
        ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = frac;
        ctx.drawImage(imgB, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      } else {
        ctx.drawImage(imgA, 0, 0, canvas.width, canvas.height);
      }
    };

    const tick = () => {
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
        progress.value += (target - progress.value) * (reduced ? 1 : 0.18);
      }
      const settled = Math.abs(target - progress.value) < 0.0004;
      const scene = sceneState(progress.value);
      stage.style.setProperty("--p", scene.progress.toFixed(4));
      stage.style.setProperty("--w", scene.world.toFixed(4));
      stage.style.setProperty("--h1", scene.headingWarm.toFixed(3));
      stage.style.setProperty("--h2", scene.headingCool.toFixed(3));
      for (const entry of cardRegistry.current.values()) {
        const opacity = entry.kind === "parents"
          ? 1 - smoothstep(0.26 + entry.stag, 0.4 + entry.stag, scene.progress)
          : smoothstep(0.58 + entry.stag, 0.72 + entry.stag, scene.progress);
        if (Math.abs(opacity - entry.last) > 0.003) {
          entry.el.style.setProperty("--o", opacity.toFixed(3));
          entry.last = opacity;
        }
      }
      if (spaceDrawRef.current) spaceDrawRef.current(scene.progress, scene.world, performance.now());
      frame.current += (scene.frame - frame.current) * (reduced ? 1 : 0.3);
      drawCharacter(frame.current);
      const frameSettled = Math.abs(scene.frame - frame.current) < 0.02;
      if (!settled || !frameSettled) raf = requestAnimationFrame(tick);
    };

    const schedule = () => { if (!raf) raf = requestAnimationFrame(tick); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className={styles.section} aria-label="نظرات والدین و دانش‌آموزان در سفر فضایی لوکو">
      <div className={styles.track} ref={trackRef}>
        <div className={styles.stage} ref={stageRef}>
          <SceneTransition />
          <SpaceCanvas drawRef={spaceDrawRef} />

          {/* کارت‌های لایه‌ی دور (پشت کاراکتر) */}
          <FloatingTestimonials cards={PARENT_CARDS} kind="parents" registry={cardRegistry} layer="deep" />
          <FloatingTestimonials cards={STUDENT_CARDS} kind="students" registry={cardRegistry} layer="deep" />

          <CharacterScrollAnimation charCanvasRef={charCanvasRef} status={charStatus} />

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
