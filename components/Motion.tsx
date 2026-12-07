"use client";

// All motion on the site: Lenis smooth scroll (as on MAC_Portfolio) + GSAP reveals.
import { useEffect } from "react";
import gsap from "gsap";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

// Feel knob for everything that moves: eased, with a slight overshoot.
export const SPRING = "back.out(1.4)";

export function Motion() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis();
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // [data-reveal] starts hidden in CSS; rise in with a stagger as it enters view.
    const ctx = gsap.context(() => gsap.set("[data-reveal]", { y: 28, autoAlpha: 0 }));
    const io = new IntersectionObserver(
      (entries) => {
        const els = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        if (!els.length) return;
        els.forEach((el) => io.unobserve(el));
        ctx.add(() => {
          gsap.to(els, { y: 0, duration: 1, ease: SPRING, stagger: 0.08 });
          gsap.to(els, { autoAlpha: 1, duration: 0.6, ease: "power2.out", stagger: 0.08 });
        });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    document.querySelectorAll("[data-reveal]").forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return null;
}
