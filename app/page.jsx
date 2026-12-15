import {
  Sparkle,
  Compass,
  Users,
  Calendar,
  Info,
  ArrowUpRight,
} from "./icons.jsx";

/*
 * Every character is a SEPARATE <img> element.
 * Responsive behaviour (the core requirement):
 *   - --cw (character width) shrinks with the viewport  -> characters get smaller
 *   - --ov (overlap) shrinks slower / grows at breakpoints -> characters
 *     increasingly slide BEHIND each other on small screens
 */
const CHARACTERS = [
  // order = left → right, mirroring the reference composition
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
    <main className="page">
      {/* ================= NAVBAR ================= */}
      <header className="nav">
        <a className="brand" href="#">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="#fff">
              <path d="M4 17.5c2.6-8.5 6.8-9.8 8-9.8-1 1.6-1.2 3.3-1.2 4.6 2.8-4.4 7.6-4.5 9.2-4.3-3.3 1-5 3-5.6 4.6-.9 2.4-3.4 4.9-10.4 4.9Z" />
            </svg>
          </span>
          Myna UI
        </a>

        <nav className="nav-links">
          <a href="#features"><Compass /> Features</a>
          <a href="#communities"><Users /> Communities</a>
          <a href="#events"><Calendar /> Events</a>
          <a href="#about"><Info /> About Us</a>
          <a href="#login" className="nav-login">Login</a>
        </nav>

        <a href="#join" className="btn btn-dark btn-sm">
          Join for Free <Sparkle />
        </a>
      </header>

      {/* ================= HERO ================= */}
      <section className="hero">
        <h1 className="hero-title">
          Find Your Tribe,{" "}
          <br />
          Build Your Network.
        </h1>
        <p className="hero-sub">
          Connect with like-minded students for fun,{" "}
          <br />
          friendships, and future opportunities.
        </p>
        <div className="hero-ctas">
          <a href="#join" className="btn btn-dark">
            Join for Free <Sparkle />
          </a>
          <a href="#communities" className="btn btn-light">
            <span className="btn-avatar" aria-hidden="true">
              <Users />
            </span>
            Explore Communities
            <ArrowUpRight />
          </a>
        </div>
      </section>

      {/* ================= CHARACTER CROWD ================= */}
      <div className="crowd" aria-label="A cheerful crowd of students">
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
    </main>
  );
}
