"use client";

// Port of MAC_Portfolio's Preloader. Diagonal wipe in, title letters thicken left→right
// as assets load (the progress bar) while the frame draws itself, then a diagonal wipe out.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const WIPE = { from: "-20%", to: "120%" };
const WEIGHT_MIN = 200; // Clash Display variable range
const WEIGHT_MAX = 700;
const WAVE = 2; // letters a weight change spreads across
const SECONDS_PER_100 = 1; // pace of the wave across the whole title
const TITLE = "MEDAYOUBCHEBBI.";

export function Preloader({ onLoadComplete }: { onLoadComplete: () => void }) {
  const container = useRef<HTMLDivElement | null>(null);
  const frame = useRef<SVGRectElement | null>(null);
  const progress = useRef({ value: 0 });
  const [loadProgress, setLoadProgress] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [shown, setShown] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [done, setDone] = useState(false);

  // Count eager images + fonts; open after 3s anyway on a slow network.
  useEffect(() => {
    const images = document.querySelectorAll<HTMLImageElement>('img:not([loading="lazy"])');
    const total = images.length + 1;
    let count = 0;
    const tick = () => setLoadProgress((p) => Math.max(p, Math.round((++count / total) * 100)));
    images.forEach((img) => {
      if (img.complete) tick();
      else {
        img.addEventListener("load", tick);
        img.addEventListener("error", tick);
      }
    });
    document.fonts.ready.then(tick);
    const cap = setTimeout(() => setLoadProgress(100), 3000);
    return () => clearTimeout(cap);
  }, []);

  // IN: content revealed diagonally, then letters rise in one by one
  useGSAP(
    () => {
      gsap.set(".preloader-char", { fontWeight: WEIGHT_MIN });
      gsap
        .timeline({ onComplete: () => setIntroDone(true) })
        .fromTo(".preloader-content, .preloader-frame", { "--reveal": WIPE.from }, { "--reveal": WIPE.to, duration: 1.2, ease: "power2.inOut" })
        .call(() => setShown(true), undefined, "-=0.6")
        .fromTo(".preloader-char", { yPercent: 110 }, { yPercent: 0, duration: 0.6, stagger: 0.025, ease: "power3.out" }, "-=0.6")
        .fromTo(".preloader-desc", { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, "-=0.3");
    },
    { scope: container },
  );

  // Weight wave follows load progress
  useGSAP(
    () => {
      if (!shown) return;
      const chars = gsap.utils.toArray<HTMLElement>(".preloader-char");
      const n = chars.length;
      const target = loadProgress;
      const render = () => {
        if (frame.current) frame.current.style.strokeDashoffset = String(100 - progress.current.value);
        const front = (progress.current.value / 100) * (n + WAVE);
        chars.forEach((el, i) => {
          const t = gsap.utils.clamp(0, 1, (front - i) / WAVE);
          el.style.fontWeight = String(Math.round(WEIGHT_MIN + (WEIGHT_MAX - WEIGHT_MIN) * t));
          // ponytail: Math.random flicker per frame, swap for seeded noise if it reads too jittery
          el.style.opacity = String(t > 0 && t < 1 ? 0.55 + Math.random() * 0.45 : 1);
        });
      };
      gsap.to(progress.current, {
        value: target,
        duration: Math.max(0.3, ((target - progress.current.value) / 100) * SECONDS_PER_100),
        ease: "none",
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (target >= 100) setLoaded(true);
        },
      });
    },
    { scope: container, dependencies: [loadProgress, shown] },
  );

  // OUT: wiped away diagonally; the page intro starts as the wipe does.
  useGSAP(
    () => {
      if (!introDone || !loaded) return;
      gsap
        .timeline({
          delay: 0.3,
          onComplete: () => {
            setDone(true);
            ScrollTrigger.refresh(); // fonts/images are in now
          },
        })
        .add(() => onLoadComplete())
        .fromTo(container.current, { "--wipe": WIPE.from }, { "--wipe": WIPE.to, duration: 1.4, ease: "power2.inOut" });
    },
    { scope: container, dependencies: [introDone, loaded] },
  );

  if (done) return null;

  return (
    <div className="preloader-container" ref={container} aria-hidden="true">
      <svg className="preloader-frame" aria-hidden="true">
        <rect width="100%" height="100%" className="preloader-frame-track" />
        <rect ref={frame} width="100%" height="100%" pathLength="100" className="preloader-frame-bar" />
      </svg>
      <div className="preloader-content">
        <p className="preloader-title" aria-label={TITLE}>
          {[...TITLE].map((c, i) => (
            <span key={i} className="preloader-char" aria-hidden="true">
              {c}
            </span>
          ))}
        </p>
        <p className="preloader-desc preloader-role">
          Human-Computer Interaction for <em className="accent">Mixed Reality</em>
        </p>
        <p className="label preloader-desc">CSC_5IG01_TP · Course Journal</p>
      </div>
    </div>
  );
}
