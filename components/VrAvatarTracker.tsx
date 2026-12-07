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

const smooth = (t: number) => t * t * (3 - 2 * t);

// Renders two siblings (sentinel + sticky wrapper): its parent must span the whole page
// for the docked portrait to stay pinned.
export function VrAvatarTracker() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    const row = document.createElement("canvas");
    row.width = row.height = CELL;
    const rowCtx = row.getContext("2d");
    if (!canvas || !ctx || !rowCtx) return;

    const sprite = new Image();
    sprite.src = withBasePath("/avatar-vr-sprite-5x5.webp");

    const cell = (c: CanvasRenderingContext2D, col: number, r: number, alpha: number) => {
      c.globalAlpha = alpha;
      c.drawImage(sprite, col * CELL, r * CELL, CELL, CELL, 0, 0, CELL, CELL);
    };

    // Bilinear blend of the 4 cells around gaze (gx, gy) in [-1, 1].
    const draw = (gx: number, gy: number) => {
      // Clamp: the spring overshoot can push gaze slightly past ±1.
      const fx = gsap.utils.clamp(0, GRID - 1, ((gx + 1) / 2) * (GRID - 1));
      const fy = gsap.utils.clamp(0, GRID - 1, ((gy + 1) / 2) * (GRID - 1));
      const c0 = Math.min(GRID - 2, Math.floor(fx));
      const r0 = Math.min(GRID - 2, Math.floor(fy));
      const tx = smooth(fx - c0);
      const ty = smooth(fy - r0);

      cell(ctx, c0, r0, 1);
      cell(ctx, c0 + 1, r0, tx);
      cell(rowCtx, c0, r0 + 1, 1);
      cell(rowCtx, c0 + 1, r0 + 1, tx);
      ctx.globalAlpha = ty;
      ctx.drawImage(row, 0, 0);
      ctx.globalAlpha = 1;
    };

    // GSAP eases the gaze toward the pointer; the ticker redraws only while it moves.
    const gaze = { x: 0, y: 0 };
    const toX = gsap.quickTo(gaze, "x", { duration: 0.9, ease: SPRING });
    const toY = gsap.quickTo(gaze, "y", { duration: 0.9, ease: SPRING });
    let drawn = { x: NaN, y: NaN };
    const tick = () => {
      if (!sprite.complete || (gaze.x === drawn.x && gaze.y === drawn.y)) return;
      draw(gaze.x, gaze.y);
      drawn = { ...gaze };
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
    if (!frame || !sentinel) return;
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
  }, []);

  return (
    <>
      <div ref={sentinelRef} aria-hidden="true" />
      <div className="sticky z-[60] mx-auto w-fit" style={{ top: DOCK_TOP }}>
        <div data-reveal>
          <div
            ref={frameRef}
            className="portrait-frame relative aspect-square w-[min(64vw,340px)] origin-top overflow-hidden bg-[#080808]"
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
        </div>
      </div>
    </>
  );
}
