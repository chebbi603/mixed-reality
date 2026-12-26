"use client";

// First load: plain black until images and fonts are in, then a soft diagonal wipe onto the page.
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { WIPE, prefersReducedMotion } from "@/lib/motion";

export function Preloader({ onLoadComplete }: { onLoadComplete: () => void }) {
  const cover = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [done, setDone] = useState(false);

  // Eager images + fonts; open after 3s anyway on a slow network.
  useEffect(() => {
    const images = [...document.querySelectorAll<HTMLImageElement>('img:not([loading="lazy"])')];
    const settled = (img: HTMLImageElement) =>
      img.complete || new Promise((resolve) => ["load", "error"].forEach((e) => img.addEventListener(e, resolve, { once: true })));
    Promise.all([document.fonts.ready, ...images.map(settled)]).then(() => setLoaded(true));
    const cap = setTimeout(() => setLoaded(true), 3000);
    return () => clearTimeout(cap);
  }, []);

  useGSAP(
    () => {
      if (!loaded) return;
      onLoadComplete(); // the page intro plays as the wipe leaves
      gsap.fromTo(
        cover.current,
        { "--wipe": WIPE.covered },
        {
          "--wipe": WIPE.gone,
          duration: prefersReducedMotion() ? 0 : 1,
          ease: "move",
          onComplete: () => {
            setDone(true);
            ScrollTrigger.refresh(); // fonts/images are in now
          },
        },
      );
    },
    { dependencies: [loaded] },
  );

  return done ? null : <div ref={cover} className="preloader-container" aria-hidden="true" />;
}
