"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { withBasePath } from "@/lib/basePath";
import { SPRING } from "./Motion";

gsap.registerPlugin(ScrollTrigger);

// 5×5 sprite sheet: columns = yaw (left→right), rows = pitch (up→down).
const GRID = 5;
const CELL = 448;
// Docked portrait: 64px circle, centred on the navbar row (logo + scroll ring sit at 24–56px).
const DOCK_SIZE = 64;
const DOCK_TOP = 8;

// Home: renders two siblings (sentinel + sticky wrapper): its parent must span the whole page
// for the docked portrait to stay pinned. docked (posts): just the 64px circle, fixed in the navbar row.
export function VrAvatarTracker({ docked = false }: { docked?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const sprite = new Image();
    sprite.src = withBasePath("/avatar-vr-sprite-5x5.webp");

    // Gaze (gx, gy) in [-1, 1] → nearest of the 25 poses. Always one real photo:
    // cross-fading poses that don't line up ghosts the face.
    const cellOf = (g: number) => Math.round(gsap.utils.clamp(0, GRID - 1, ((g + 1) / 2) * (GRID - 1)));

    // GSAP eases the gaze toward the pointer; the ticker redraws only when the pose changes.
    const gaze = { x: 0, y: 0 };
    const toX = gsap.quickTo(gaze, "x", { duration: 0.9, ease: SPRING });
    const toY = gsap.quickTo(gaze, "y", { duration: 0.9, ease: SPRING });
    let drawn = "";
    const tick = () => {
      const col = cellOf(gaze.x);
      const row = cellOf(gaze.y);
      if (!sprite.complete || `${col},${row}` === drawn) return;
      ctx.drawImage(sprite, col * CELL, row * CELL, CELL, CELL, 0, 0, CELL, CELL);
      drawn = `${col},${row}`;
    };
    gsap.ticker.add(tick);
    sprite.onload = () => setLoaded(true);

    const look = (px: number, py: number) => {
      const rect = canvas.getBoundingClientRect();
      const dx = (px - (rect.left + rect.width / 2)) / Math.max(260, innerWidth * 0.44);
      const dy = (py - (rect.top + rect.height * 0.45)) / Math.max(220, innerHeight * 0.44);
      // tanh keeps it continuous across the whole viewport and clamps to [-1, 1].
      toX(Math.tanh(dx * 1.15));
      toY(Math.tanh(dy * 1.15));
    };
    const onPointer = (e: PointerEvent) => look(e.clientX, e.clientY);
    const onTouch = (e: TouchEvent) => e.touches[0] && look(e.touches[0].clientX, e.touches[0].clientY);
    const onLeave = () => (toX(0), toY(0));

    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(gaze);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("touchmove", onTouch);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // iMessage-style dock: as the page scrolls, the portrait shrinks into a circle
  // and sticks at the top centre (the wrapper is position: sticky; GSAP scrubs the shrink).
  useEffect(() => {
    const frame = frameRef.current;
    const sentinel = sentinelRef.current; // marks the portrait's unstuck position
    if (docked || !frame || !sentinel) return;
    // Shrink starts when it sticks; its bottom edge then moves with the content
    // until it's DOCK_SIZE tall, so it never covers the text below.
    const stuckAt = () => sentinel.getBoundingClientRect().top + window.scrollY - DOCK_TOP;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        frame,
        { scale: 1, borderRadius: "1%", "--feather": "14%" },
        {
          scale: () => DOCK_SIZE / frame.offsetWidth,
          borderRadius: "50%",
          "--feather": "0%", // soft edges while big, crisp circle once docked
          ease: "none",
          scrollTrigger: {
            start: stuckAt,
            end: () => stuckAt() + frame.offsetHeight - DOCK_SIZE,
            scrub: 0.4,
            invalidateOnRefresh: true,
          },
        },
      );
    });
    return () => ctx.revert();
  }, [docked]);

  const portrait = (
          <div
            ref={frameRef}
            className={`avatar-frame relative aspect-square origin-top overflow-hidden bg-[#080808] ${
              docked ? "avatar-docked" : "w-[min(64vw,340px)]"
            }`}
          >
            {!loaded && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={withBasePath("/avatar-vr-center.webp")}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
            <canvas
              ref={canvasRef}
              width={CELL}
              height={CELL}
              role="img"
              aria-label="Mohamed Ayoub Chebbi in a VR headset, looking toward your cursor"
              className="block h-full w-full"
            />
          </div>
  );

  if (docked) {
    return (
      <div className="fixed left-1/2 z-[60] -translate-x-1/2" style={{ top: DOCK_TOP }}>
        {portrait}
      </div>
    );
  }

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />
      <div className="sticky z-[60] mx-auto w-fit" style={{ top: DOCK_TOP }}>
        <div data-reveal>{portrait}</div>
      </div>
    </>
  );
}
