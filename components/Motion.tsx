"use client";

// Lenis smooth scroll + ScrollTrigger, wired like MAC_Portfolio's utils/scroll.js, plus its
// reveals (hooks/useScrollMotion.js) and the hero's scroll-out.
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { prefersReducedMotion } from "@/lib/motion";

// ready: false while the preloader covers the page, so reveals play as it leaves.
export function Motion({ ready }: { ready: boolean }) {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    // anchors: <a href="#id"> scrolls smoothly through Lenis
    const lenis = new Lenis({ anchors: { offset: -96 } }); // clear the docked portrait
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    // Lenis scrolls to the anchor but leaves the browser's own jump in place. Cancel it, and move focus as it would.
    const onAnchor = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href^="#"]');
      if (!a) return;
      e.preventDefault();
      document.getElementById(a.hash.slice(1))?.focus({ preventScroll: true });
    };
    document.addEventListener("click", onAnchor);
    return () => {
      document.removeEventListener("click", onAnchor);
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  // [data-reveal] starts hidden in CSS; rises out of a blur as it enters view.
  useEffect(() => {
    if (!ready || prefersReducedMotion()) return;
    const els = gsap.utils.toArray<HTMLElement>("[data-reveal]");
    const ctx = gsap.context(() => {
      gsap.set(els, { autoAlpha: 0, y: 40, filter: "blur(16px)" });
      // Home: the hero's type fades as the portrait docks
      if (document.querySelector(".hero"))
        gsap.to(".hero", {
          autoAlpha: 0,
          ease: "none",
          scrollTrigger: { trigger: ".hero", start: "top top", end: "60% top", scrub: true },
        });
    });
    const show = (targets: Element[]) =>
      ctx.add(() => {
        gsap.to(targets, { autoAlpha: 1, y: 0, filter: "blur(0px)", duration: 0.8, stagger: 0.12, ease: "enter", clearProps: "transform,filter" });
      });
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).map((e) => e.target);
        if (!seen.length) return;
        seen.forEach((el) => io.unobserve(el));
        show(seen);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    // The hero's type comes in at once: its facts sit too low on the screen for the observer's margin
    const inHero = (el: Element) => Boolean(el.closest(".hero"));
    show(els.filter(inHero));
    els.filter((el) => !inHero(el)).forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      ctx.revert();
    };
  }, [ready]);

  return null;
}
