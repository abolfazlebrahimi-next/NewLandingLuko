"use client";

/*
 * «این بار خودت بازی کن!» — نمایشگاه تعاملی چهار بازی آموزشی داخل لندینگ.
 * دسکتاپ: دسته‌کارت بادبزنی که بازشدنش مستقیماً به اسکرول گره خورده است (بدون Sticky طولانی).
 * موبایل: کاروسل سه‌بعدی Swipe با Snap.
 * کلیک روی کارت (کل سطح کارت) با Shared Layout Transition کارت را به پنجره‌ی بازی (iframe)
 * تبدیل می‌کند؛ ابعاد پنجره برای هر بازی مستقل و تطبیقی است (عریض برای g1/g2 و عمودی برای g3/g4).
 * iframe فقط هنگام انتخاب بازی ساخته و هنگام بستن کاملاً Unmount می‌شود.
 * کارت‌های «به‌زودی» (comingSoon) بازی ندارند؛ برای فعال‌شدن فقط کافی است gameUrl (و در صورت نیاز
 * layoutMode و ابعاد ترجیحی) تعیین شود — بقیه‌ی چیدمان و رفتار خودکار سازگار می‌ماند.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import styles from "./PlaySection.module.css";

const GAMES = [
  {
    id: "g1",
    title: "آزمایشگاه شگفت‌انگیز",
    category: "علوم تجربی",
    description: "راز گیاهان، شمع‌ها و هوای نامرئی را در یک آزمایشگاه سه‌بعدی کشف کن!",
    fullDescription: "در سه مرحله آزمایش علمی، پیش‌بینی کن، آزمایش انجام بده و با نقش اکسیژن، دی‌اکسید کربن و فتوسنتز آشنا شو.",
    characterImage: "/characters/play-g1.webp",
    gradient: "linear-gradient(160deg, #24C6DC 0%, #168DBB 100%)",
    gameUrl: "/g1.html",
    preferredWidth: 1280,
    preferredHeight: 720,
    layoutMode: "wide",
  },
  {
    id: "g2",
    title: "سفر به مرکز زمین",
    category: "زمین‌شناسی و ماجراجویی",
    description: "سوار سفینه شو و به اعماق شگفت‌انگیز زمین سفر کن!",
    fullDescription: "از میان سنگ‌های فضایی عبور کن، ستاره جمع کن، پنج لایه زمین را کشف کن و به پرسش‌های علمی پاسخ بده.",
    characterImage: "/characters/play-g2.webp",
    gradient: "linear-gradient(160deg, #9874F5 0%, #6343C9 100%)",
    gameUrl: "/g2.html",
    preferredWidth: 1440,
    preferredHeight: 810,
    layoutMode: "wide",
  },
  {
    id: "g3",
    title: "آزمایشگاه اصطکاک",
    category: "فیزیک",
    description: "توپ را رها کن و کشف کن چرا روی بعضی سطح‌ها سریع‌تر حرکت می‌کند!",
    fullDescription: "حرکت توپ را روی سطح صاف و زبر مقایسه کن و با مفهوم اصطکاک و مقاومت در برابر حرکت آشنا شو.",
    characterImage: "/characters/play-g3.webp",
    gradient: "linear-gradient(160deg, #FFB65C 0%, #F17A30 100%)",
    gameUrl: "/g3.html",
    preferredWidth: 480,
    preferredHeight: 760,
    layoutMode: "portrait",
  },
  {
    id: "g4",
    title: "ماشین کاغذی",
    category: "فیزیک و مسابقه",
    description: "با ماشین‌ها مسابقه بده و قدرت نامرئی هوا را کشف کن!",
    fullDescription: "دو ماشین را با یکدیگر مقایسه کن، به یکی از آن‌ها کاغذ اضافه کن و تأثیر مقاومت هوا بر حرکت ماشین را یاد بگیر.",
    characterImage: "/characters/play-g4.webp",
    gradient: "linear-gradient(160deg, #8BD65B 0%, #45A94C 100%)",
    gameUrl: "/g4.html",
    preferredWidth: 480,
    preferredHeight: 800,
    layoutMode: "portrait",
  },
  {
    /* بازی هنوز تعریف نشده؛ بعد از افزودن فایل بازی در public، gameUrl را تعیین کنید */
    id: "g5",
    title: "سرزمین اژدها",
    category: "ماجراجویی و تخیل",
    description: "با اژدهای بازیگوش به دنیایی پر از کشف و هیجان سفر کن!",
    fullDescription: "با اژدهای بازیگوش به دنیایی پر از کشف و هیجان سفر کن!",
    characterImage: "/characters/play-g5.webp",
    gradient: "linear-gradient(160deg, #FF6FA5 0%, #E84393 100%)",
    gameUrl: null,
    comingSoon: true,
    preferredWidth: 1280,
    preferredHeight: 720,
    layoutMode: "wide",
  },
  {
    /* بازی هنوز تعریف نشده؛ بعد از افزودن فایل بازی در public، gameUrl را تعیین کنید */
    id: "g6",
    title: "کارگاه رنگ‌ها",
    category: "هنر و خلاقیت",
    description: "رنگ‌ها را قاطی کن، نقاشی بکش و اثر هنری خودت را بساز!",
    fullDescription: "رنگ‌ها را قاطی کن، نقاشی بکش و اثر هنری خودت را بساز!",
    characterImage: "/characters/play-g6.webp",
    gradient: "linear-gradient(160deg, #5BA8FF 0%, #2F6FDE 100%)",
    gameUrl: null,
    comingSoon: true,
    preferredWidth: 1280,
    preferredHeight: 720,
    layoutMode: "wide",
  },
];

/* هندسه‌ی بادبزن شش‌کارته (محاسبه‌شده با شبیه‌سازی رستری: عنوان/چیپ/دکمه هیچ‌وقت زیر همسایه نمی‌روند) */
const FAN_DESIGN_W = 1560; // عرض طراحی صحنه؛ کارت‌ها زیر این عرض با --fs مقیاس می‌شوند
const FAN_SPREAD = 240; // فاصله‌ی مراکز کارت‌های مجاور در مقیاس طراحی
const FAN_ROT_STEP = 5; // چرخش هر کارت نسبت به مرکز (مجموع ‎±12.5 درجه)
const FAN_DROP = 54; // افت کارت‌های کناری نسبت به میانی‌ها (قوس بادبزن)
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const lerp = (a, b, t) => a + (b - a) * t;
const smootherstep = (t) => {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
};

/* ---------- آیکن‌ها ---------- */

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M8 5.2v13.6c0 .9 1 1.5 1.8 1L20 13a1.15 1.15 0 0 0 0-2L9.8 4.2c-.8-.5-1.8.1-1.8 1Z" />
    </svg>
  );
}

function ClockGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 7.4V12l3.4 2" />
    </svg>
  );
}

function RestartGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M17.65 6.35A8 8 0 1 0 19.73 14h-2.08a6 6 0 1 1-1.41-6.24L13 11h7V4l-2.35 2.35Z" />
    </svg>
  );
}

function FullscreenGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 14H5v5h5v-2H7v-3Zm-2-4h2V7h3V5H5v5Zm12 7h-3v2h5v-5h-2v3ZM14 5v2h3v3h2V5h-5Z" />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12Z" />
    </svg>
  );
}

const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/* هوک عرض کانتینر (برای محاسبه‌ی فاصله‌ی بادبزن) */
function useMeasureWidth(ref) {
  const [width, setWidth] = useState(0);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    setWidth(el.clientWidth);
    if (!("ResizeObserver" in window)) return undefined;
    const ro = new ResizeObserver((entries) => setWidth(entries[0].contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return width;
}

/* هوک تشخیص موبایل (برای انتخاب چیدمان بادبزنی/کاروسل) */
function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return isMobile;
}

/* ---------- چهره‌ی کارت بازی (مشترک دسکتاپ و موبایل) ---------- */

function GameCardFace({ game, hidden, onOpen }) {
  const imgRef = useRef(null);
  const parRef = useRef({ x: 0, y: 0 });
  const scaleRef = useRef(1);
  const playable = Boolean(game.gameUrl) && !game.comingSoon;

  /* پارالاکس کاراکتر مستقیم روی DOM نوشته می‌شود (بدون re-render) */
  const applyPar = () => {
    const img = imgRef.current;
    if (!img) return;
    const { x, y } = parRef.current;
    img.style.transform = `translate3d(${x * 10}px, ${y * 7}px, 0) rotate(${x * 2.4}deg) scale(${scaleRef.current})`;
  };

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    parRef.current = {
      x: Math.min(1, Math.max(-1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)),
      y: Math.min(1, Math.max(-1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)),
    };
    applyPar();
  };

  return (
    <motion.article
      id={`play-card-${game.id}`}
      layoutId={playable ? `play-${game.id}` : undefined}
      className={`${styles.gameCard}${playable ? "" : ` ${styles.gameCardSoon}`}`}
      style={{ background: game.gradient, opacity: hidden ? 0 : 1 }}
      role={playable ? "button" : undefined}
      tabIndex={playable ? 0 : undefined}
      aria-label={playable ? `شروع بازی ${game.title}` : `به‌زودی: ${game.title}`}
      onClick={playable ? () => onOpen(game) : undefined}
      onKeyDown={
        playable
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onOpen(game);
              }
            }
          : undefined
      }
      onMouseMove={handleMove}
      onMouseEnter={() => {
        scaleRef.current = 1.045;
        applyPar();
      }}
      onMouseLeave={() => {
        scaleRef.current = 1;
        parRef.current = { x: 0, y: 0 };
        applyPar();
      }}
    >
      <h3 className={styles.cardTitle}>{game.title}</h3>
      <span className={styles.cardCat}>{game.category}</span>
      <p className={styles.cardDesc}>{game.description}</p>

      <div className={styles.charWrap} aria-hidden="true">
        <img
          ref={imgRef}
          className={styles.charImg}
          src={game.characterImage}
          alt=""
          draggable={false}
          loading="lazy"
          decoding="async"
        />
      </div>

      {playable ? (
        <span className={styles.startBtn}>
          <PlayGlyph />
          شروع بازی
        </span>
      ) : (
        <span className={`${styles.startBtn} ${styles.startBtnSoon}`}>
          <ClockGlyph />
          به‌زودی
        </span>
      )}
    </motion.article>
  );
}

/* ---------- دسکتاپ: دسته‌کارت بادبزنی وابسته به اسکرول ---------- */

function FanCards({ scrollYProgress, hiddenId, onOpen, reduceMotion }) {
  const stageRef = useRef(null);
  const stageW = useMeasureWidth(stageRef);
  const fs = stageW > 0 ? Math.min(1, stageW / FAN_DESIGN_W) : 1;
  const elRefs = useRef([]);
  const fanRef = useRef(reduceMotion ? 1 : 0);
  const hoverRef = useRef(null);
  const writeRef = useRef(null);

  /*
   * ترنسفورم کارت‌ها مستقیم روی DOM نوشته می‌شود (بدون re-render هنگام اسکرول).
   * حالت نهایی: فاصله‌ی مراکز FAN_SPREAD، قوس FAN_DROP و چرخش پلکانی —
   * با مقیاس --fs در عرض‌های کمتر از طرح، هندسه دقیقاً حفظ می‌شود و عنوان هیچ کارت زیر همسایه نمی‌رود.
   */
  const write = (fanVal) => {
    const fan = reduceMotion ? 1 : fanVal;
    const settled = reduceMotion || fan >= 0.99;
    const hoveredId = settled ? hoverRef.current : null;
    const hoverIdx = hoveredId ? GAMES.findIndex((g) => g.id === hoveredId) : -1;
    const mid = (GAMES.length - 1) / 2;

    GAMES.forEach((game, i) => {
      const el = elRefs.current[i];
      if (!el) return;
      const off = i - mid;
      const t = smootherstep((fan - (0.03 + i * 0.055)) / 0.5);
      let x = lerp(off * 12 * fs, off * FAN_SPREAD * fs, t);
      let y = lerp(-6 * Math.abs(off) * fs, FAN_DROP * (off / mid) ** 2 * fs, t);
      let rot = lerp(off * 1.8, off * FAN_ROT_STEP, t);
      let scale = lerp(0.94, 1, t);
      let opacity = 1;
      let zIndex = 10 + (GAMES.length - 1 - i);

      if (hoveredId) {
        if (hoveredId === game.id) {
          rot = off * FAN_ROT_STEP * 0.12;
          y -= 26 * fs;
          scale *= 1.05;
          zIndex = 200;
        } else {
          x += Math.sign(i - hoverIdx) * 16 * fs;
          scale *= 0.97;
          opacity = 0.94;
        }
      }

      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${rot}deg) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.zIndex = String(zIndex);
      el.style.transition = settled ? "transform .55s cubic-bezier(.22,1.15,.36,1), opacity .35s ease" : "none";
    });
  };
  useIsoLayoutEffect(() => {
    writeRef.current = write;
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    fanRef.current = v;
    if (!reduceMotion) writeRef.current?.(v);
  });

  /* رسم اولیه و پس از تغییر اندازه — قبل از Paint */
  useIsoLayoutEffect(() => {
    fanRef.current = scrollYProgress.get();
    writeRef.current?.(fanRef.current);
  }, [fs, reduceMotion, scrollYProgress]);

  return (
    <div className={styles.fanStage} ref={stageRef} style={{ "--fs": fs }}>
      {GAMES.map((game, i) => (
        <div
          key={game.id}
          ref={(el) => {
            elRefs.current[i] = el;
          }}
          className={styles.fanCard}
          onMouseEnter={() => {
            hoverRef.current = game.id;
            writeRef.current?.(fanRef.current);
          }}
          onMouseLeave={() => {
            hoverRef.current = null;
            writeRef.current?.(fanRef.current);
          }}
        >
          <GameCardFace game={game} hidden={hiddenId === game.id} onOpen={onOpen} />
        </div>
      ))}
    </div>
  );
}

/* ---------- موبایل: کاروسل سه‌بعدی قابل Swipe ---------- */

function MobileCarousel({ openId, hiddenId, onOpen, reduceMotion }) {
  const viewportRef = useRef(null);
  const tickingRef = useRef(false);
  const touchScrollRef = useRef(0);
  const [active, setActive] = useState(0);

  const handleScroll = () => {
    if (tickingRef.current) return;
    tickingRef.current = true;
    window.requestAnimationFrame(() => {
      tickingRef.current = false;
      const vp = viewportRef.current;
      if (!vp || !vp.firstElementChild) return;
      const cardW = vp.firstElementChild.getBoundingClientRect().width;
      const step = cardW + 18;
      const rtl = window.getComputedStyle(vp).direction === "rtl";
      const dist = rtl ? -vp.scrollLeft : vp.scrollLeft;
      const idx = Math.min(GAMES.length - 1, Math.max(0, Math.round(dist / step)));
      setActive((cur) => (cur === idx ? cur : idx));
    });
  };

  const scrollToCard = (index) => {
    const vp = viewportRef.current;
    const item = vp?.children[index];
    if (!vp || !item) return;
    const rtl = window.getComputedStyle(vp).direction === "rtl";
    let left;
    if (rtl) {
      const fromRight = vp.scrollWidth - (item.offsetLeft + item.clientWidth);
      left = -(fromRight - (vp.clientWidth - item.clientWidth) / 2);
    } else {
      left = item.offsetLeft - (vp.clientWidth - item.clientWidth) / 2;
    }
    vp.scrollTo({ left, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <>
      <div
        className={styles.mViewport}
        ref={viewportRef}
        onScroll={handleScroll}
        onTouchStart={() => {
          touchScrollRef.current = viewportRef.current?.scrollLeft || 0;
        }}
        onClickCapture={(e) => {
          /* جلوگیری از بازشدن بازی بلافاصله بعد از Swipe */
          const vp = viewportRef.current;
          if (vp && Math.abs(vp.scrollLeft - touchScrollRef.current) > 10) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {GAMES.map((game, i) => {
          const d = i - active;
          const ad = Math.abs(d);
          return (
            <motion.div
              key={game.id}
              className={styles.mItem}
              initial={reduceMotion ? false : { y: 44, opacity: 0 }}
              whileInView={{ y: 0, opacity: 1 }}
              viewport={{ once: true, margin: "-8% 0px" }}
              transition={{ delay: i * 0.08, type: "spring", stiffness: 160, damping: 22 }}
            >
              <div
                className={styles.mCard}
                style={{
                  transform: `rotateY(${d * -9}deg) scale(${Math.max(0.88, 1 - ad * 0.08)}) translateY(${ad * 14}px)`,
                  opacity: Math.max(0.55, 1 - ad * 0.22),
                }}
              >
                <GameCardFace game={game} hidden={hiddenId === game.id} onOpen={onOpen} />
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className={styles.mDots} aria-hidden="false">
        {GAMES.map((game, i) => (
          <button
            key={game.id}
            type="button"
            className={`${styles.mDot}${i === active ? ` ${styles.isOn}` : ""}`}
            aria-label={`نمایش بازی ${game.title}`}
            aria-current={i === active ? "true" : undefined}
            onClick={() => scrollToCard(i)}
          />
        ))}
      </div>
    </>
  );
}

/* ---------- پنجره‌ی بازی (مودال تطبیقی) ---------- */

function GameModal({ game, onClose, reduceMotion, onRegisterClose, onCloseBegin }) {
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const loadedRef = useRef(false);
  const errorTimerRef = useRef(0);
  const closeTimerRef = useRef(0);
  const [phase, setPhase] = useState("loading"); // loading | ready | error
  const [iframeKey, setIframeKey] = useState(0);
  const [confirm, setConfirm] = useState(null); // close | restart
  const [closing, setClosing] = useState(false);
  const closingRef = useRef(false);
  const playedRef = useRef(false);

  /* بارگذاری iframe: آماده‌شدن واقعی (load + مهلت کوتاه) و خطای دیرهنگام */
  useEffect(() => {
    loadedRef.current = false;
    setPhase("loading");
    window.clearTimeout(errorTimerRef.current);
    errorTimerRef.current = window.setTimeout(() => {
      if (!loadedRef.current) setPhase("error");
    }, 8000);
    return () => window.clearTimeout(errorTimerRef.current);
  }, [iframeKey]);

  /* تمرکز و Escape */
  useEffect(() => {
    closeBtnRef.current?.focus({ preventScroll: true });
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        requestClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, confirm]);

  const handleLoad = (e) => {
    try {
      const doc = e.currentTarget.contentDocument;
      if (doc && /404/.test(doc.title || "")) {
        window.clearTimeout(errorTimerRef.current);
        setPhase("error");
        return;
      }
    } catch {
      /* سند هم‌مبدأ در دسترس نیست؛ مسیر عادی ادامه می‌یابد */
    }
    loadedRef.current = true;
    window.clearTimeout(errorTimerRef.current);
    window.setTimeout(() => {
      setPhase((cur) => {
        if (cur === "loading") playedRef.current = true;
        return cur === "loading" ? "ready" : cur;
      });
    }, 450);
  };

  const restart = () => {
    setConfirm(null);
    playedRef.current = false;
    setIframeKey((k) => k + 1);
  };

  const requestClose = () => {
    if (closingRef.current) return;
    if (playedRef.current) {
      setConfirm("close");
      return;
    }
    doClose();
  };

  const doClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClosing(true);
    onCloseBegin?.(); // آزادسازی فوری اسکرول صفحه، هم‌زمان با شروع خروج
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(onClose, reduceMotion ? 30 : 130);
  };

  const handleRestart = () => {
    if (playedRef.current) {
      setConfirm("restart");
      return;
    }
    restart();
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
      return;
    }
    panelRef.current?.requestFullscreen?.().catch(() => {});
  };

  /* تابع درخواست بستن برای کلیک روی پس‌زمینه (با احترام به تأیید) */
  useEffect(() => {
    onRegisterClose?.(requestClose);
  });

  const wide = game.layoutMode === "wide";

  return (
    <motion.div
      ref={panelRef}
      layoutId={closing ? undefined : `play-${game.id}`}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.13, ease: [0.4, 0, 1, 1] } }}
      style={{ pointerEvents: closing ? "none" : "auto" }}
      className={`${styles.panel} ${wide ? styles.panelWide : styles.panelPortrait}`}
      role="dialog"
      aria-modal="true"
      aria-label={game.title}
      transition={{ duration: reduceMotion ? 0 : 0.55, ease: [0.32, 0.72, 0, 1] }}
    >
      <motion.div
        className={styles.panelInner}
        initial={{ opacity: 0 }}
        animate={{ opacity: closing ? 0 : confirm ? 0.3 : 1, scale: closing ? 0.985 : 1 }}
        transition={{ duration: closing ? 0.12 : reduceMotion ? 0 : 0.22, delay: closing || confirm ? 0 : 0.22 }}
      >
        <div className={styles.toolbar}>
          <span className={styles.toolIdentity}>
            <span className={styles.toolDot} style={{ background: game.gradient }} aria-hidden="true">
              <PlayGlyph />
            </span>
            <span className={styles.toolTitles}>
              <span className={styles.toolTitle}>{game.title}</span>
              <span className={styles.toolCat}>{game.category}</span>
            </span>
          </span>

          <button type="button" className={styles.toolBtn} onClick={handleRestart} title="شروع مجدد بازی" aria-label="شروع مجدد بازی">
            <RestartGlyph />
          </button>
          <button type="button" className={styles.toolBtn} onClick={toggleFullscreen} title="تمام‌صفحه" aria-label="تمام‌صفحه">
            <FullscreenGlyph />
          </button>
          <button
            ref={closeBtnRef}
            type="button"
            className={`${styles.toolBtn} ${styles.toolClose}`}
            onClick={requestClose}
            title="بستن بازی"
            aria-label="بستن بازی"
          >
            <CloseGlyph />
          </button>
        </div>

        <div className={styles.stage}>
          <iframe
            key={iframeKey}
            className={styles.gameFrame}
            src={game.gameUrl}
            title={game.title}
            allow="fullscreen; autoplay; gamepad"
            referrerPolicy="same-origin"
            sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
            onLoad={handleLoad}
            onError={() => setPhase("error")}
          />

          <AnimatePresence>
            {phase === "loading" && (
              <motion.div
                key="loading"
                className={styles.stageOverlay}
                style={{ background: game.gradient }}
                initial={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
              >
                <img className={styles.loadChar} src={game.characterImage} alt="" draggable={false} />
                <div className={styles.loadTitle}>{game.title}</div>
                <p className={styles.loadDesc}>{game.fullDescription}</p>
                <div className={styles.loadBar} aria-hidden="true"><i /></div>
                <div className={styles.loadHint}>در حال بارگذاری بازی…</div>
              </motion.div>
            )}

            {phase === "error" && (
              <motion.div
                key="error"
                className={styles.stageOverlay}
                style={{ background: "#12172a" }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <img className={styles.loadChar} src={game.characterImage} alt="" draggable={false} />
                <div className={styles.loadTitle}>بازی بارگذاری نشد</div>
                <p className={styles.loadDesc}>اتصال اینترنت را بررسی کن و دوباره تلاش کن؛ اگر باز هم نشد، چند لحظه دیگر برگرد.</p>
                <button type="button" className={styles.retryBtn} onClick={restart}>
                  تلاش مجدد
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {confirm && (
              <motion.div
                key="confirm"
                className={styles.confirmWrap}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
              >
                <motion.div
                  className={styles.confirmCard}
                  role="alertdialog"
                  aria-label={confirm === "close" ? "تأیید خروج از بازی" : "تأیید شروع مجدد بازی"}
                  initial={{ scale: 0.92, y: 12 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 320, damping: 26 }}
                >
                  <div className={styles.confirmTitle}>
                    {confirm === "close" ? "از بازی خارج شوی؟" : "بازی از ابتدا شروع شود؟"}
                  </div>
                  <p className={styles.confirmText}>پیشرفت فعلی این بازی از دست می‌رود.</p>
                  <div className={styles.confirmBtns}>
                    <button type="button" className={styles.confirmCancel} onClick={() => setConfirm(null)}>
                      {confirm === "close" ? "ماندن در بازی" : "انصراف"}
                    </button>
                    <button
                      type="button"
                      className={styles.confirmGo}
                      onClick={() => (confirm === "close" ? doClose() : restart())}
                    >
                      {confirm === "close" ? "خروج" : "شروع دوباره"}
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ---------- سکشن اصلی ---------- */

export default function PlaySection() {
  const sectionRef = useRef(null);
  const [openId, setOpenId] = useState(null);
  const [hiddenId, setHiddenId] = useState(null);
  const [locked, setLocked] = useState(false);
  const reduceMotion = useReducedMotion();
  const isMobile = useIsMobile();
  const modalCloseRef = useRef(null);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start end", "center center"] });
  /* هدر سکشن مستقیم از MotionValue تغذیه می‌شود (بدون re-render هنگام اسکرول) */
  const headOpacity = useTransform(scrollYProgress, [0, 0.45], [0.12, 1]);
  const headY = useTransform(scrollYProgress, [0, 0.45], [26, 0]);

  const openGame = GAMES.find((g) => g.id === openId) || null;

  /* قفل اسکرول صفحه هنگام اجرای بازی؛ هنگام بستن، در همان لحظه‌ی کلیک آزاد می‌شود */
  useEffect(() => {
    if (!locked) return undefined;
    const de = document.documentElement;
    const prev = de.style.overflow;
    de.style.overflow = "hidden";
    return () => {
      de.style.overflow = prev;
    };
  }, [locked]);

  const handleOpen = (game) => {
    setHiddenId(game.id);
    setOpenId(game.id);
    setLocked(true);
  };

  const handleClose = () => {
    const id = openId;
    setOpenId(null);
    /* کارت اصلی کمی بعد از پایان خروج سریع پاپ‌آپ برمی‌گردد تا هیچ پرش یا فلشی دیده نشود */
    window.setTimeout(() => {
      setHiddenId((cur) => (cur === id ? null : cur));
    }, reduceMotion ? 0 : 140);
    window.setTimeout(() => {
      if (id) {
        document.getElementById(`play-card-${id}`)?.focus({ preventScroll: true });
      }
    }, reduceMotion ? 0 : 300);
  };

  return (
    <section className={styles.playSection} ref={sectionRef} aria-label="بازی‌های آموزشی لوکو برای بازی مستقیم">
      <motion.div
        className={styles.playHead}
        style={{ opacity: reduceMotion ? 1 : headOpacity, y: reduceMotion ? 0 : headY }}
      >
        <h2 className={styles.playTitle}>این بار خودت بازی کن!</h2>
        <p className={styles.playSub}>چهار بازی، چهار دنیای متفاوت؛ آماده‌ای با بازی کردن چیزهای تازه‌ای کشف کنی؟</p>
      </motion.div>

      {isMobile ? (
        <MobileCarousel openId={openId} hiddenId={hiddenId} onOpen={handleOpen} reduceMotion={reduceMotion} />
      ) : (
        <FanCards scrollYProgress={scrollYProgress} hiddenId={hiddenId} onOpen={handleOpen} reduceMotion={reduceMotion} />
      )}

      <AnimatePresence>
        {openGame && (
          <>
            <motion.div
              key="backdrop"
              className={styles.backdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3 }}
              onClick={() => modalCloseRef.current?.()}
            />
            <div key="panelWrap" className={styles.panelWrap}>
              <GameModal
                game={openGame}
                onClose={handleClose}
                reduceMotion={reduceMotion}
                onRegisterClose={(fn) => {
                  modalCloseRef.current = fn;
                }}
                onCloseBegin={() => setLocked(false)}
              />
            </div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
