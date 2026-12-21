"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./page.module.css";

const LAUNCH_STORAGE_KEY = "hgp_launch";
const LAUNCH_WINDOW_DAYS = 90;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type TimeLeft = {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
};

const ZERO: TimeLeft = { days: "00", hours: "00", minutes: "00", seconds: "00" };

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function getTimeLeft(target: number): TimeLeft {
  const diff = Math.max(0, target - Date.now());
  return {
    days: pad(Math.floor(diff / 86_400_000)),
    hours: pad(Math.floor(diff / 3_600_000) % 24),
    minutes: pad(Math.floor(diff / 60_000) % 60),
    seconds: pad(Math.floor(diff / 1_000) % 60),
  };
}

export default function ComingSoon() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(ZERO);
  const [email, setEmail] = useState("");
  const [feedback, setFeedback] = useState<{ type: "idle" | "ok" | "err"; message: string }>({
    type: "idle",
    message: "Be the first to step onto the golden planet.",
  });
  const particlesRef = useRef<HTMLDivElement>(null);

  // Countdown — a 90-day window, persisted so it keeps ticking across visits.
  useEffect(() => {
    const stored = Number(window.localStorage.getItem(LAUNCH_STORAGE_KEY));
    let target = Number.isFinite(stored) && stored > Date.now() ? stored : 0;

    if (!target) {
      target = Date.now() + LAUNCH_WINDOW_DAYS * 86_400_000;
      window.localStorage.setItem(LAUNCH_STORAGE_KEY, String(target));
    }

    setTimeLeft(getTimeLeft(target));
    const timer = window.setInterval(() => setTimeLeft(getTimeLeft(target)), 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Floating gold and emerald dust.
  useEffect(() => {
    const wrap = particlesRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const count = window.innerWidth < 640 ? 16 : 26;
    const nodes: HTMLSpanElement[] = [];

    for (let i = 0; i < count; i++) {
      const particle = document.createElement("span");
      particle.className = styles.particle;

      const size = Math.random() * 3 + 1.5;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}vw`;
      particle.style.animationDuration = `${Math.random() * 12 + 9}s`;
      particle.style.animationDelay = `${Math.random() * 12}s`;

      if (Math.random() > 0.6) {
        particle.style.background = "var(--emerald-glow)";
        particle.style.boxShadow = "0 0 8px 2px rgba(46, 230, 168, 0.6)";
      }

      wrap.appendChild(particle);
      nodes.push(particle);
    }

    return () => nodes.forEach((node) => node.remove());
  }, []);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!EMAIL_PATTERN.test(email.trim())) {
      setFeedback({ type: "err", message: "Please enter a valid email address." });
      return;
    }

    setFeedback({ type: "ok", message: "Welcome aboard — you’re on the golden list." });
    setEmail("");
  }

  const noteClass =
    feedback.type === "ok"
      ? `${styles.note} ${styles.noteOk}`
      : feedback.type === "err"
        ? `${styles.note} ${styles.noteErr}`
        : styles.note;

  return (
    <>
      <div className={styles.bg} />
      <div className={styles.grain} />
      <div className={`${styles.orb} ${styles.orbGold}`} />
      <div className={`${styles.orb} ${styles.orbEmerald}`} />
      <div ref={particlesRef} className={styles.particles} aria-hidden="true" />

      <main className={styles.stage}>
        <div className={`${styles.planetWrap} ${styles.reveal} ${styles.d1}`} aria-hidden="true">
          <div className={styles.ring} />
          <div className={`${styles.ring} ${styles.ringTwo}`} />
          <div className={styles.planet} />
        </div>

        <div className={`${styles.eyebrow} ${styles.reveal} ${styles.d2}`}>
          <span className={styles.dot} />
          A New Golden Era Is Rising
        </div>

        <h1 className={`${styles.title} ${styles.reveal} ${styles.d3}`}>
          Hoyin Gold Planet
          <span className={styles.accent}>Coming Soon</span>
        </h1>

        <p className={`${styles.lede} ${styles.reveal} ${styles.d4}`}>
          We are crafting a world where timeless gold meets the living brilliance of emerald — a
          destination for refined value, quiet luxury, and lasting fortune.
        </p>

        <div className={`${styles.divider} ${styles.reveal} ${styles.d4}`} aria-hidden="true">
          <span className={styles.line} />
          <span className={styles.gem}>&#9670;</span>
          <span className={styles.line} />
        </div>

        <div className={`${styles.countdown} ${styles.reveal} ${styles.d4}`} role="timer" aria-label="Launch countdown">
          <div className={styles.unit}>
            <div className={styles.num}>{timeLeft.days}</div>
            <div className={styles.lbl}>Days</div>
          </div>
          <div className={styles.unit}>
            <div className={styles.num}>{timeLeft.hours}</div>
            <div className={styles.lbl}>Hours</div>
          </div>
          <div className={styles.unit}>
            <div className={styles.num}>{timeLeft.minutes}</div>
            <div className={styles.lbl}>Minutes</div>
          </div>
          <div className={styles.unit}>
            <div className={styles.num}>{timeLeft.seconds}</div>
            <div className={styles.lbl}>Seconds</div>
          </div>
        </div>

        <form className={`${styles.subscribe} ${styles.reveal} ${styles.d5}`} onSubmit={handleSubmit} noValidate>
          <input
            type="email"
            className={styles.email}
            placeholder="Enter your email for early access"
            aria-label="Email address"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className={styles.btn}>
            Notify Me
          </button>
        </form>

        <p className={`${noteClass} ${styles.reveal} ${styles.d5}`} role="status" aria-live="polite">
          {feedback.message}
        </p>

        <footer className={`${styles.footer} ${styles.reveal} ${styles.d5}`}>&#9670; Est. MMXXVI &#9670;</footer>
      </main>
    </>
  );
}
