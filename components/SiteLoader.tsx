"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Full-screen loader: a small code-drawn car driving along a road
 * (wheels spinning, markings streaming past, looped in pure CSS so it
 * animates from the first painted frame, before hydration).
 *
 * It stays until the page is actually ready, so on a slow connection
 * it simply drives longer, then the whole site is revealed in one go:
 *   parsed -> fonts -> window load -> hero 3D first frame (home only)
 * A safety cap reveals the site even if a chunk stalls, and
 * prefers-reduced-motion stops the driving animation (globals.css).
 */
export default function SiteLoader() {
  const [progress, setProgress] = useState(8);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const done = useRef(false);

  useEffect(() => {
    const started = performance.now();
    const isHome = window.location.pathname === "/";
    let milestones = { parsed: false, fonts: false, loaded: false, hero: !isHome };
    let shown = 8;

    document.body.style.overflow = "hidden";

    const target = () =>
      8 +
      (milestones.parsed ? 27 : 0) +
      (milestones.fonts ? 20 : 0) +
      (milestones.loaded ? 25 : 0) +
      (milestones.hero ? 20 : 0);

    const finish = () => {
      if (done.current) return;
      done.current = true;
      setProgress(100);
      const wait = Math.max(0, 650 - (performance.now() - started));
      window.setTimeout(() => {
        setLeaving(true);
        document.body.style.overflow = "";
        window.setTimeout(() => setGone(true), 500);
      }, wait + 220);
    };

    // Interval (not rAF) so progress/finish can't be starved by the
    // hero's WebGL render loop on weaker devices.
    const tick = window.setInterval(() => {
      const t = target();
      shown += (t - shown) * 0.18;
      if (Math.abs(t - shown) < 0.6) shown = t;
      setProgress(Math.round(shown));
    }, 120);

    const mark = (key: keyof typeof milestones) => () => {
      milestones = { ...milestones, [key]: true };
      if (milestones.parsed && milestones.fonts && milestones.loaded && milestones.hero) finish();
    };
    if (document.readyState !== "loading") mark("parsed")();
    else document.addEventListener("DOMContentLoaded", mark("parsed"), { once: true });
    if (document.fonts?.ready) document.fonts.ready.then(mark("fonts"));
    else mark("fonts")();
    if (document.readyState === "complete") mark("loaded")();
    else window.addEventListener("load", mark("loaded"), { once: true });
    window.addEventListener("rana:hero-ready", mark("hero"), { once: true });

    // Never trap the visitor behind a stalled chunk.
    const cap = window.setTimeout(finish, isHome ? 9000 : 6000);

    return () => {
      window.clearInterval(tick);
      window.clearTimeout(cap);
      document.body.style.overflow = "";
    };
  }, []);

  if (gone) return null;

  return (
    <div
      className={`site-loader fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#0a0a0c] px-6 text-white transition-opacity duration-500 ${leaving ? "pointer-events-none opacity-0" : "opacity-100"}`}
      role="status"
      aria-label={`Loading Rana Japan International, ${progress} percent`}
    >
      <p className="text-[11px] font-black uppercase tracking-[0.34em] text-zinc-400">
        Rana Japan <span className="text-brand">International</span>
      </p>

      {/* road scene */}
      <div className="relative mt-10 w-full max-w-md" aria-hidden="true">
        <svg viewBox="0 0 420 150" className="w-full" role="presentation">
          {/* streetlights */}
          {[40, 150, 260, 370].map((x) => (
            <g key={x} className="loader-light">
              <line x1={x} y1="96" x2={x} y2="34" stroke="#2c2e33" strokeWidth="3" />
              <circle cx={x} cy="30" r="5" fill="#ffd9a0" />
            </g>
          ))}
          {/* car */}
          <g className="loader-car">
            <path
              d="M118 96 L128 74 Q132 66 148 63 L186 58 Q204 40 232 38 L268 38 Q292 40 306 57 L330 63 Q344 67 346 78 L347 96 Q347 102 340 102 L322 102 A24 24 0 0 0 274 102 L196 102 A24 24 0 0 0 148 102 L125 102 Q118 102 118 96 Z"
              fill="#c20400"
            />
            <path d="M196 58 Q210 44 232 43 L246 43 L246 58 Z" fill="#1a2833" />
            <path d="M254 43 L266 43 Q286 45 298 58 L254 58 Z" fill="#1a2833" />
            <rect x="118" y="84" width="229" height="4" fill="#7a0000" opacity="0.7" />
            <circle cx="338" cy="78" r="5" fill="#ffe9b8" />
            <rect x="119" y="76" width="7" height="6" rx="2" fill="#ff2a2a" />
            {/* wheels */}
            {[
              { cx: 172, cy: 102 },
              { cx: 298, cy: 102 },
            ].map((w) => (
              <g key={w.cx}>
                <circle cx={w.cx} cy={w.cy} r="21" fill="#101013" stroke="#2c2e33" strokeWidth="3" />
                <g className="loader-wheel" style={{ transformOrigin: `${w.cx}px ${w.cy}px` }}>
                  {[0, 60, 120].map((a) => (
                    <line
                      key={a}
                      x1={w.cx - 15}
                      y1={w.cy}
                      x2={w.cx + 15}
                      y2={w.cy}
                      stroke="#b9bec6"
                      strokeWidth="4"
                      strokeLinecap="round"
                      transform={`rotate(${a} ${w.cx} ${w.cy})`}
                    />
                  ))}
                  <circle cx={w.cx} cy={w.cy} r="5" fill="#565b62" />
                </g>
              </g>
            ))}
          </g>
          {/* road */}
          <rect x="0" y="123" width="420" height="5" fill="#1d1e20" />
          <line x1="0" y1="136" x2="420" y2="136" stroke="#f5f5f0" strokeWidth="5" strokeDasharray="42 34" className="loader-dashes" />
          <rect x="0" y="145" width="420" height="3" fill="#e10600" opacity="0.55" />
        </svg>
      </div>

      <div className="mt-8 w-full max-w-md" aria-hidden="true">
        <div className="h-1 w-full bg-white/15">
          <div className="h-full bg-brand transition-[width] duration-200 ease-out" style={{ width: `${progress}%` }} />
        </div>
        <div className="mt-3 flex items-baseline justify-between text-xs font-bold uppercase tracking-[0.22em] text-zinc-400">
          <span>Driving your car home…</span>
          <span className="text-white">{progress}%</span>
        </div>
        <p className="mt-2 text-[11px] text-zinc-500">Sample preview — inventory and details to confirm.</p>
      </div>
    </div>
  );
}
