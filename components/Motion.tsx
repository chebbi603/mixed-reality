"use client";

// Lenis smooth scroll + ScrollTrigger, wired like MAC_Portfolio's utils/scroll.js, plus GSAP reveals.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

// Feel knob for reveals: eased, with a slight overshoot.
export const SPRING = "back.out(1.4)";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// ready: false while the preloader covers the page, so reveals play as it leaves.
export function Motion({ ready }: { ready: boolean }) {
  useEffect(() => {
    if (reducedMotion()) return;
    // anchors: <a href="#id"> scrolls smoothly through Lenis
    const lenis = new Lenis({ anchors: { offset: -96 } }); // clear the docked portrait
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // [data-reveal] starts hidden in CSS; rises in with a stagger as it enters view.
  useEffect(() => {
    if (!ready || reducedMotion()) return;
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
    };
  }, [ready]);

  return null;
}
