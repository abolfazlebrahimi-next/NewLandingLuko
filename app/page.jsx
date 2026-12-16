import { Sparkle, Users, ArrowUpRight } from "./icons.jsx";

/*
 * Every character is a SEPARATE <img>, anchored to the bottom edge of the
 * viewport (their lower body is cropped by the page edge, like the reference
 * composition).  They are large and overlap each other so every face stays
 * clearly visible.
 *
 * Order in the array = left → right in the crowd.
 *   z  → stacking order (front / back of the group)
 *   dy → how far the character sinks below the bottom edge (px)
 *   s  → scale (bottom-anchored, so the bottom edge never lifts)
 */
const CHARACTERS = [
  { src: "c7", alt: "هیولای سبز با موهای قرمز", z: 50, dy: 6, s: 1.0 },
  { src: "c6", alt: "کاوشگر سبز با کلاه و جلیقه", z: 44, dy: 14, s: 0.97 },
  { src: "c1", alt: "پسر با کلاه زرد و کوله‌پشتی", z: 40, dy: 10, s: 0.99 },
  { src: "c4", alt: "دختر آبی با روپوش سفید", z: 60, dy: 0, s: 1.05 },
  { src: "c2", alt: "مکانیک با عینک محافظ", z: 36, dy: 16, s: 0.95 },
  { src: "c3", alt: "عروسک شاد با ژاکت سبز", z: 42, dy: 12, s: 0.98 },
  { src: "c5", alt: "نقاش آبی با کلاه و قلم‌مو", z: 34, dy: 20, s: 0.93 },
];

export default function Home() {
  return (
    <main className="page" dir="rtl">
      {/* ================= NAVBAR ================= */}
      <header className="nav">
        <a className="brand" href="#" aria-label="لوکو">
          <img
            className="brand-logo"
            src="/logo-mark.webp"
            alt="لوگو لوکو"
            width="156"
            height="81"
          />
          <span className="brand-name">لوکو</span>
        </a>

        <nav className="nav-links" aria-label="منوی اصلی">
          <a href="#features">ویژگی‌ها</a>
          <a href="#luko-world">دنیای لوکو</a>
          <a href="#faq">سوالات متداول</a>
          <a href="#about">درباره ما</a>
        </nav>

        <a href="#join" className="btn btn-dark btn-sm">
          عضویت در لوکو <Sparkle />
        </a>
      </header>

      {/* ================= HERO ================= */}
      <section className="hero">
        <div className="hero-copy">
          <h1 className="hero-title">
            <span>هر بازی، یک تجربه‌ی</span>
            <span>تازه برای یادگیری</span>
          </h1>

          <p className="hero-sub">
            بازی کن، یاد بگیر، رشد کن؛ یادگیری با لوکو لذت‌بخش می‌شه.
          </p>

          <div className="hero-ctas">
            <a href="#join" className="btn btn-dark">
              عضویت در لوکو <Sparkle />
            </a>
            <a href="#luko-world" className="btn btn-light">
              <span className="btn-avatar" aria-hidden="true">
                <Users />
              </span>
              دنیای لوکو
              <ArrowUpRight />
            </a>
          </div>
        </div>

        {/* ============ CHARACTER CROWD ============ */}
        <div className="crowd" aria-label="جمعی از شخصیت‌های شاد لوکو">
          {CHARACTERS.map((c) => (
            <div
              key={c.src}
              className="char"
              style={{
                zIndex: c.z,
                "--dy": `${c.dy}px`,
                "--s": c.s,
              }}
            >
              <img
                src={`/characters/${c.src}.png`}
                alt={c.alt}
                draggable="false"
              />
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
