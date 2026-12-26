"use client";

// Port of MAC_Portfolio's iPadCursor: dot → snaps around links/buttons,
// I-beam over text, labelled pill over [data-cursor="custom"].
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import "@/lib/motion"; // the "enter" ease

type CursorType = "default" | "button" | "text" | "custom";

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
const tokenPx = (name: string) => parseFloat(token(name)) || 0;

export function IPadCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [state, setState] = useState<{ type: CursorType; text: string; icon: boolean }>({
    type: "default",
    text: "",
    icon: false,
  });

  useEffect(() => {
    const cursor = cursorRef.current;
    if (!cursor || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    document.body.classList.add("has-custom-cursor");

    const xSet = gsap.quickSetter(cursor, "x", "px");
    const ySet = gsap.quickSetter(cursor, "y", "px");
    const mouse = { x: 0, y: 0 };
    let current = { x: 0, y: 0 };
    let type: CursorType = "default";
    let snapped: Element | null = null;
    let tween: gsap.core.Tween | null = null;

    // Follow the pointer, or the centre of the snapped button
    const move = () => {
      let target = mouse;
      if (type === "button" && snapped) {
        const r = snapped.getBoundingClientRect();
        target = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
      }
      current = { x: current.x + (target.x - current.x) * 0.2, y: current.y + (target.y - current.y) * 0.2 };
      xSet(current.x);
      ySet(current.y);
    };
    gsap.ticker.add(move);

    const animate = (props: gsap.TweenVars) => {
      tween?.kill();
      tween = gsap.to(cursor, { ...props, duration: 0.35, ease: "enter" });
    };

    const onMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const onOver = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target : null;
      if (!el) return;

      const custom = el.closest("[data-cursor='custom']");
      if (custom) {
        if (type === "custom" && snapped === custom) return;
        type = "custom";
        snapped = custom;
        setState({
          type: "custom",
          text: custom.getAttribute("data-cursor-text") || "",
          icon: Boolean(custom.getAttribute("data-cursor-icon")),
        });
        // Wait for React to render the label, then measure it and grow to fit
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const content = cursor.querySelector<HTMLElement>(".ipad-cursor-content");
            const frame = 10; // 4px inset + 1px border per side (.custom-mode)
            animate({
              width: (content?.offsetWidth ?? 0) + frame,
              height: (content?.offsetHeight ?? 0) + frame,
              borderRadius: tokenPx("--radius"),
            });
          }),
        );
        return;
      }

      const clickable = el.closest("a, button");
      if (clickable) {
        if (type === "button" && snapped === clickable) return;
        type = "button";
        snapped = clickable;
        setState({ type: "button", text: "", icon: false });
        const r = clickable.getBoundingClientRect();
        animate({
          width: r.width + 12,
          height: r.height + 12,
          // Match the target's own shape (pill, circle or --radius)
          borderRadius: Math.min(
            parseFloat(getComputedStyle(clickable).borderRadius) || tokenPx("--radius"),
            (r.height + 12) / 2,
          ),
          backgroundColor: token("--border"),
        });
        return;
      }

      const next: CursorType = el.closest("p, span, h1, h2, h3, h4, h5, h6, li, input, textarea")
        ? "text"
        : "default";
      if (type === next) return;
      type = next;
      snapped = null;
      setState({ type: next, text: "", icon: false });
      animate(
        next === "text"
          ? { width: 4, height: 24, borderRadius: 2, backgroundColor: token("--text-primary") }
          : { width: 20, height: 20, borderRadius: 50, backgroundColor: token("--text-primary") },
      );
    };

    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseover", onOver);
    return () => {
      gsap.ticker.remove(move);
      tween?.kill();
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseover", onOver);
    };
  }, []);

  return (
    <div ref={cursorRef} className={`ipad-cursor ${state.type === "custom" ? "custom-mode" : ""}`} aria-hidden="true">
      <div className="ipad-cursor-content">
        <span className="ipad-cursor-text">{state.text}</span>
        {state.icon && (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <path d="M17 7 7 17M8 7h9v9" />
          </svg>
        )}
      </div>
    </div>
  );
}
