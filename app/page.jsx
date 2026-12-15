import {
  Sparkle,
  Users,
  ArrowUpRight,
  Check,
  Star,
} from "./icons.jsx";

/*
 * Every character is a SEPARATE <img> element.
 */
const CHARACTERS = [
  { src: "c1", alt: "Student with glasses pointing up", z: 38, dy: 0, s: 1.0, delay: 0 },
  { src: "c2", alt: "Student with orange cap pointing up", z: 42, dy: 8, s: 0.96, delay: 0.5 },
  { src: "c5", alt: "Student with ski goggles", z: 30, dy: 22, s: 0.9, delay: 1.1 },
  { src: "c3", alt: "Student cheering with raised fists", z: 45, dy: 12, s: 0.93, delay: 1.6 },
  { src: "c4", alt: "Student with pink glasses pointing up", z: 50, dy: 0, s: 1.06, delay: 2.1 },
  { src: "c6", alt: "Student in orange shirt pointing up", z: 45, dy: 10, s: 0.97, delay: 0.8 },
  { src: "c7", alt: "Student with curly hair pointing up", z: 41, dy: 0, s: 1.0, delay: 1.3 },
];

export default function Home() {
  return (
    <main className="page" dir="rtl">
      {/* ================= NAVBAR ================= */}
      <header className="nav">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true">
            <img src="/logo.webp" alt="لوگو لوکو" width="27" height="27" style={{ borderRadius: "8px", objectFit: "cover" }} />
          </span>
          لوکو
        </a>

        <nav className="nav-links">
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
        <h1 className="hero-title">
          هر بازی، یک تجربه‌ی تازه برای یادگیری
        </h1>
        <p className="hero-sub">
          لوکو یادگیری رو به تجربه‌ای تبدیل می‌کنه که کودک دوست داره ادامه‌اش بده؛ با بازی مفاهیم رو تمرین می‌کنه، مهارت‌هاش رو به کار می‌گیره و شما می‌تونید روند یادگیری و پیشرفتش رو دنبال کنید.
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
      </section>

      {/* ================= CHARACTER CROWD ================= */}
      <div className="crowd" aria-label="جمعی از کودکان شاد">
        {CHARACTERS.map((c) => (
          <div
            key={c.src}
            className="char"
            style={{
              zIndex: c.z,
              "--dy": `${c.dy}px`,
              "--s": c.s,
              "--d": `${c.delay}s`,
            }}
          >
            <img src={`/characters/${c.src}.png`} alt={c.alt} draggable="false" />
          </div>
        ))}
        <div className="crowd-fade" aria-hidden="true" />
      </div>

      {/* ================= TESTIMONIALS (توضیه بزرگان) ================= */}
      <section id="testimonials" className="section section-light">
        <div className="container">
          <h2 className="section-title">توضیه‌ی بزرگان</h2>
          <p className="section-sub">والدین و مربیانی که لوکو رو تجربه کرده‌اند</p>
          <div className="testimonials-grid">
            <article className="testimonial-card">
              <div className="testimonial-stars" aria-label="۵ ستاره">
                {[1,2,3,4,5].map(i => <Star key={i} />)}
              </div>
              <blockquote>
                «فرزندم هر روز با اشتیاق بازی‌های لوکو رو انجام می‌ده. حالا خودش مفاهیم رو به من توضیح می‌ده!»
              </blockquote>
              <footer className="testimonial-author">
                <strong>سارا حسینی</strong> — مادر یک کودک ۷ ساله
              </footer>
            </article>
            <article className="testimonial-card">
              <div className="testimonial-stars" aria-label="۵ ستاره">
                {[1,2,3,4,5].map(i => <Star key={i} />)}
              </div>
              <blockquote>
                «به‌عنوان معلم، لوکو رو بهترین ابزار برای تمرین مفاهیم درسی پیدا کردم. کودکان فعال‌تر و مشتاق‌تر شده‌اند.»
              </blockquote>
              <footer className="testimonial-author">
                <strong>محمد رضایی</strong> — معلم ابتدایی
              </footer>
            </article>
            <article className="testimonial-card">
              <div className="testimonial-stars" aria-label="۵ ستاره">
                {[1,2,3,4,5].map(i => <Star key={i} />)}
              </div>
              <blockquote>
                «روند پیشرفت فرزندم رو به‌طور دقیق می‌تونم دنبال کنم. این شفافیت برای من خیلی ارزشمنده.»
              </blockquote>
              <footer className="testimonial-author">
                <strong>الهام کاظمی</strong> — روانشناس کودک
              </footer>
            </article>
          </div>
        </div>
      </section>

      {/* ================= PRICING (قیمت‌گذاری) ================= */}
      <section id="pricing" className="section">
        <div className="container">
          <h2 className="section-title">قیمت‌گذاری</h2>
          <p className="section-sub">برنامه‌ی مناسب خودتان را انتخاب کنید</p>
          <div className="pricing-grid">
            <div className="pricing-card">
              <h3>رایگان</h3>
              <div className="pricing-price">۰ تومان <span>/ ماه</span></div>
              <ul>
                <li><Check /> دسترسی به بازی‌های پایه</li>
                <li><Check /> گزارش ساده‌ی پیشرفت</li>
                <li><Check /> یک کودک فعال</li>
              </ul>
              <a href="#join" className="btn btn-light">شروع رایگان</a>
            </div>
            <div className="pricing-card pricing-card-featured">
              <span className="pricing-badge">محبوب‌ترین</span>
              <h3>پرمیوم</h3>
              <div className="pricing-price">۷۹٬۰۰۰ تومان <span>/ ماه</span></div>
              <ul>
                <li><Check /> تمام بازی‌ها و مفاهیم</li>
                <li><Check /> گزارش کامل و دقیق</li>
                <li><Check /> تا ۳ کودک فعال</li>
                <li><Check /> پشتیبانی اولویت‌دار</li>
              </ul>
              <a href="#join" className="btn btn-dark">انتخاب پرمیوم</a>
            </div>
            <div className="pricing-card">
              <h3>خانوادگی</h3>
              <div className="pricing-price">۱۹۹٬۰۰۰ تومان <span>/ ماه</span></div>
              <ul>
                <li><Check /> نامحدود کودک</li>
                <li><Check /> تحلیل پیشرفته‌ی یادگیری</li>
                <li><Check /> مشاوره‌ی اختصاصی</li>
                <li><Check /> دسترسی زودهنگام به ویژگی‌های جدید</li>
              </ul>
              <a href="#join" className="btn btn-light">انتخاب خانوادگی</a>
            </div>
          </div>
        </div>
      </section>

      {/* ================= JOIN / ABOUT ================= */}
      <section id="join" className="section section-dark">
        <div className="container text-center">
          <h2 className="section-title light">به لوکو بپیوندید</h2>
          <p className="section-sub light">یادگیری فرزندتان را به تجربه‌ای دوست‌داشتنی تبدیل کنید</p>
          <a href="#" className="btn btn-light btn-lg">عضویت در لوکو <Sparkle /></a>
        </div>
      </section>
    </main>
  );
}
