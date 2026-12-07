"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { SPRING } from "./Motion";

// Dot that follows the pointer and swells over links. Fine pointers only.
export function Cursor() {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.body.classList.add("has-custom-cursor");

    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: SPRING });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: SPRING });
    let overLink = false;

    const onMove = (e: PointerEvent) => {
      x(e.clientX);
      y(e.clientY);
      gsap.to(el, { autoAlpha: 1, duration: 0.2, overwrite: "auto" });
    };
    const onOver = (e: MouseEvent) => {
      const next = Boolean((e.target as Element).closest?.("a, button"));
      if (next === overLink) return;
      overLink = next;
      gsap.to(el, { scale: next ? 2.6 : 1, duration: 0.6, ease: SPRING });
    };
    const onLeave = () => gsap.to(el, { autoAlpha: 0, duration: 0.2 });

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseover", onOver);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return <div ref={ref} className="cursor" aria-hidden="true" />;
}
