import { Sparkle, Users, ArrowUpRight } from "./icons.jsx";
import FeatureSections from "./FeatureSections.jsx";
import SocialProof from "./SocialProof.jsx";
import PlaySection from "./PlaySection.jsx";

const HERO_CHARACTERS = [
  { src: "c7", alt: "هیولای سبز با موهای قرمز", z: 50, dy: 4, scale: 1 },
  { src: "c6", alt: "کاوشگر سبز با کلاه و جلیقه", z: 44, dy: 8, scale: 0.98 },
  { src: "c1", alt: "پسر با کلاه زرد و کوله‌پشتی", z: 40, dy: 6, scale: 0.99 },
  { src: "c4", alt: "دختر آبی با روپوش سفید", z: 60, dy: 0, scale: 1.06 },
  { src: "c2", alt: "مکانیک با عینک محافظ", z: 36, dy: 8, scale: 0.97 },
  { src: "c3", alt: "قهرمان لوکو با ژاکت سبز", z: 42, dy: 6, scale: 0.99 },
  { src: "c5", alt: "نقاش آبی با کلاه و قلم‌مو", z: 34, dy: 10, scale: 0.96 },
];

export default function Home() {
  return (
    <main className="page" dir="rtl">
      <section className="hero-screen" id="top">
        <header className="nav">
          <a className="brand" href="#top" aria-label="لوکو">
            <img className="brand-logo" src="/logo-mark.webp" alt="لوگو لوکو" width="156" height="81" />
            <span className="brand-name">لوکو</span>
          </a>

          <nav className="nav-links" aria-label="منوی اصلی">
            <a href="#features">لوکو</a>
            <a href="#luko-health">سلامت</a>
            <a href="#luko-world">کلاب</a>
            <a href="#luko-garden">باغچه</a>
            <a href="#profile">پروفایل</a>
          </nav>

          <a href="#features" className="btn btn-dark btn-sm">
            عضویت در لوکو <Sparkle />
          </a>
        </header>

        <section className="hero">
          <div className="hero-copy">
            <h1 className="hero-title">
              <span>هر بازی، یک تجربه‌ی</span>
              <span>تازه برای یادگیری</span>
            </h1>
            <p className="hero-sub">بازی کن، یاد بگیر، رشد کن؛ یادگیری با لوکو لذت‌بخش می‌شه.</p>
            <div className="hero-ctas">
              <a href="#features" className="btn btn-dark">
                عضویت در لوکو <Sparkle />
              </a>
              <a href="#luko-world" className="btn btn-light">
                <span className="btn-avatar" aria-hidden="true"><Users /></span>
                دنیای لوکو <ArrowUpRight />
              </a>
            </div>
          </div>

          <div className="crowd" aria-label="جمعی از شخصیت‌های شاد لوکو">
            {HERO_CHARACTERS.map((character) => (
              <div
                className="char"
                key={character.src}
                style={{
                  zIndex: character.z,
                  "--dy": `${character.dy}px`,
                  "--s": character.scale,
                }}
              >
                <img src={`/characters/${character.src}.png`} alt={character.alt} draggable="false" />
              </div>
            ))}
          </div>
        </section>
      </section>

      <SocialProof />
      <FeatureSections />
      <PlaySection />
    </main>
  );
}
