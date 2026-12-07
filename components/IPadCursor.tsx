"use client";

import { useEffect, useRef, useState } from "react";
import { IconArrowUpRight } from "@tabler/icons-react";

type CursorMode = "default" | "button" | "text" | "custom";

export function IPadCursor() {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<CursorMode>("default");
  const [customText, setCustomText] = useState("");
  const [customIcon, setCustomIcon] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!media.matches) return;

    document.body.classList.add("has-custom-cursor");

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.22;
      currentY += (targetY - currentY) * 0.22;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    const onPointerMove = (e: PointerEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);
    };

    const onMouseLeave = () => setVisible(false);
    const onMouseEnter = () => setVisible(true);

    const onMouseOver = (e: MouseEvent) => {
      let el = e.target as HTMLElement | null;
      if (!el || el.nodeType !== 1) el = el?.parentElement ?? null;
      if (!el) return;

      const customEl = el.closest<HTMLElement>("[data-cursor='custom']");
      if (customEl) {
        setMode("custom");
        setCustomText(customEl.getAttribute("data-cursor-text") || "");
        setCustomIcon(Boolean(customEl.getAttribute("data-cursor-icon")));
        return;
      }

      const clickable = el.closest<HTMLElement>("a, button");
      if (clickable) {
        setMode("button");
        setCustomText("");
        setCustomIcon(false);
        return;
      }

      const textEl = el.closest<HTMLElement>("p, h1, h2, h3, h4, blockquote, li");
      if (textEl) {
        setMode("text");
        setCustomText("");
        setCustomIcon(false);
        return;
      }

      setMode("default");
      setCustomText("");
      setCustomIcon(false);
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver);
    document.documentElement.addEventListener("mouseleave", onMouseLeave);
    document.documentElement.addEventListener("mouseenter", onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove("has-custom-cursor");
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
      document.documentElement.removeEventListener("mouseenter", onMouseEnter);
    };
  }, []);

  const modeClass =
    mode === "custom"
      ? "is-custom"
      : mode === "button"
        ? "is-button"
        : mode === "text"
          ? "is-text"
          : "";

  return (
    <div
      ref={cursorRef}
      className={`ipad-cursor ${modeClass} ${visible ? "" : "is-hidden"}`}
      aria-hidden="true"
    >
      {mode === "custom" && (
        <div className="ipad-cursor-pill">
          <span>{customText}</span>
          {customIcon && <IconArrowUpRight size={16} stroke={1.6} />}
        </div>
      )}
    </div>
  );
}
