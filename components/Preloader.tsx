"use client";

// First load only. From MAC_Portfolio's Preloader: the name split left and right around a window onto
// the page. Loading opens the window and thickens the letters left to right, the changing ones
// flickering like projected film. Reduced motion: it stands finished, then goes at once.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { prefersReducedMotion } from "@/lib/motion";
import { WINDOW, windowOpen, windowShut } from "@/lib/pageWindow";

const WEIGHT_MIN = 200; // Clash Display variable range
const WEIGHT_MAX = 700;
const WAVE = 2; // letters a weight change spreads across
const TIMING = { intro: 0.34, stagger: 0.05, waveDelay: 0.06, wave: 0.58, waveMin: 0.26, hold: 0.14, open: 0.58, fadeOut: 0.26 };

const Letters = ({ text }: { text: string }) =>
  [...text].map((c, i) => (
    <span key={i} className="preloader-char">
      {c}
    </span>
  ));

export function Preloader({ onLoadComplete }: { onLoadComplete: () => void }) {
  const [still] = useState(prefersReducedMotion);
  const container = useRef<HTMLDivElement | null>(null);
  const progress = useRef({ value: 0 });
  const [loadProgress, setLoadProgress] = useState(0);
  const [introDone, setIntroDone] = useState(false);
  const [shown, setShown] = useState(false); // letters on screen, so the weight wave can be seen
  const [waved, setWaved] = useState(false);
  const [done, setDone] = useState(false);
  const loaded = still ? loadProgress >= 100 : waved; // reduced motion has no wave to wait for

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
    return () => {
      clearTimeout(cap);
      images.forEach((img) => {
        img.removeEventListener("load", tick);
        img.removeEventListener("error", tick);
      });
    };
  }, []);

  // IN: from a shut slit
  useGSAP(
    () => {
      gsap.set(container.current, windowShut());
      if (still) {
        gsap.set(container.current, { "--h": `${WINDOW.height}%`, "--blur": "0px", "--tint": 0 });
        gsap.set(".preloader-char", { fontWeight: WEIGHT_MAX });
        setIntroDone(true);
        return;
      }
      gsap.set(".preloader-char", { fontWeight: WEIGHT_MIN });
      gsap
        .timeline({ defaults: { ease: "enter", duration: TIMING.intro }, onComplete: () => setIntroDone(true) })
        .fromTo(".preloader-side", { y: 16, autoAlpha: 0, filter: "blur(6px)" }, { y: 0, autoAlpha: 1, filter: "blur(0px)", stagger: TIMING.stagger }, 0)
        .call(() => setShown(true), undefined, TIMING.waveDelay);
    },
    { scope: container },
  );

  // The window and the weight wave follow the load
  useGSAP(
    () => {
      if (!shown) return;
      const chars = gsap.utils.toArray<HTMLElement>(".preloader-char");
      const target = loadProgress;
      const render = () => {
        const p = progress.current.value / 100;
        const style = container.current?.style;
        style?.setProperty("--h", `${WINDOW.height * p}%`);
        style?.setProperty("--blur", `${gsap.utils.interpolate(WINDOW.blur, WINDOW.blurLoaded, p)}px`);
        const front = p * (chars.length + WAVE);
        chars.forEach((el, i) => {
          const t = gsap.utils.clamp(0, 1, (front - i) / WAVE);
          el.style.fontWeight = String(Math.round(WEIGHT_MIN + (WEIGHT_MAX - WEIGHT_MIN) * t));
          // ponytail: Math.random flicker per frame, swap for seeded noise if it reads too jittery
          el.style.opacity = String(t > 0 && t < 1 ? 0.55 + Math.random() * 0.45 : 1);
        });
      };
      gsap.to(progress.current, {
        value: target,
        duration: Math.max(TIMING.waveMin, ((target - progress.current.value) / 100) * TIMING.wave),
        ease: "enter",
        overwrite: true,
        onUpdate: render,
        onComplete: () => {
          if (target >= 100) setWaved(true);
        },
      });
    },
    { scope: container, dependencies: [loadProgress, shown] },
  );

  // OUT: the window opens to the whole screen while the type blurs away. The page intro starts with it.
  useGSAP(
    () => {
      if (!introDone || !loaded) return;
      const finish = () => {
        setDone(true);
        ScrollTrigger.refresh(); // fonts/images are in now
      };
      if (still) {
        onLoadComplete();
        finish();
        return;
      }
      const mobile = window.matchMedia("(max-width: 900px)").matches;
      const away = { autoAlpha: 0, filter: "blur(8px)", duration: TIMING.fadeOut, ease: "move" };
      gsap
        .timeline({ delay: TIMING.hold, onComplete: finish })
        .set(container.current, { pointerEvents: "none" }, 0)
        .add(() => onLoadComplete(), 0)
        .to(container.current, { ...windowOpen(), duration: TIMING.open, ease: "move" }, 0)
        .to(".preloader-side--left", { ...away, ...(mobile ? { y: -14 } : { x: -28 }) }, 0)
        .to(".preloader-side--right", { ...away, ...(mobile ? { y: -14 } : { x: 28 }) }, 0);
    },
    { scope: container, dependencies: [introDone, loaded] },
  );

  if (done) return null;

  return (
    <div className="preloader-container" ref={container} aria-hidden="true">
      <div className="preloader-glass" />
      <div className="preloader-cover" />
      <p className="preloader-title">
        <span className="preloader-side preloader-side--left">
          <Letters text="MEDAYOUB" />
        </span>
        <span className="preloader-side preloader-side--right">
          <Letters text="CHEBBI." />
        </span>
      </p>
    </div>
  );
}
