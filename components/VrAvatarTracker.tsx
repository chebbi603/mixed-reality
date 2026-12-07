"use client";

import { useEffect, useRef, useState } from "react";
import { IconFocus2, IconLock, IconLockOpen } from "@tabler/icons-react";
import { withBasePath } from "@/lib/basePath";

const GRID = 5;
const CELL_SIZE = 448;

function smoothCurve(t: number): number {
  // Subtle S-curve makes cell transitions continuous while preserving crispness near anchors
  return t * t * (3 - 2 * t);
}

export function VrAvatarTracker() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const glintRef = useRef<HTMLDivElement | null>(null);
  const yawTextRef = useRef<HTMLSpanElement | null>(null);
  const pitchTextRef = useRef<HTMLSpanElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);

  const [loaded, setLoaded] = useState(false);
  const [locked, setLocked] = useState(false);
  const [continuousBlend, setContinuousBlend] = useState(true);

  const lockedRef = useRef(locked);
  const blendRef = useRef(continuousBlend);

  useEffect(() => {
    lockedRef.current = locked;
  }, [locked]);

  useEffect(() => {
    blendRef.current = continuousBlend;
  }, [continuousBlend]);

  useEffect(() => {
    const sprite = new Image();
    sprite.decoding = "async";
    sprite.src = withBasePath("/avatar-vr-sprite-5x5.webp");

    // Offscreen row buffer for exact 4-corner bilinear interpolation on canvas
    const rowCanvas = document.createElement("canvas");
    rowCanvas.width = CELL_SIZE;
    rowCanvas.height = CELL_SIZE;
    const rowCtx = rowCanvas.getContext("2d");

    let isSpriteReady = false;
    let pointerActive = false;

    // Target and damped normalized gaze in [-1, 1] x [-1, 1]
    // x: -1 = far left, +1 = far right; y: -1 = far up, +1 = far down
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let lastDrawnX = 999;
    let lastDrawnY = 999;
    let lastBlendMode = blendRef.current;

    const drawCell = (
      ctx: CanvasRenderingContext2D,
      col: number,
      row: number,
      alpha: number,
    ) => {
      if (alpha <= 0.002) return;
      ctx.globalAlpha = alpha;
      ctx.drawImage(
        sprite,
        col * CELL_SIZE,
        row * CELL_SIZE,
        CELL_SIZE,
        CELL_SIZE,
        0,
        0,
        CELL_SIZE,
        CELL_SIZE,
      );
    };

    const renderFrame = (nx: number, ny: number) => {
      const canvas = canvasRef.current;
      if (!canvas || !isSpriteReady) return;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Map [-1, 1] -> [0, GRID - 1]
      const gx = ((nx + 1) * 0.5) * (GRID - 1);
      const gy = ((ny + 1) * 0.5) * (GRID - 1);

      ctx.globalCompositeOperation = "source-over";

      if (!blendRef.current || !rowCtx) {
        const col = Math.max(0, Math.min(GRID - 1, Math.round(gx)));
        const row = Math.max(0, Math.min(GRID - 1, Math.round(gy)));
        drawCell(ctx, col, row, 1);
        ctx.globalAlpha = 1;
        return;
      }

      const c0 = Math.max(0, Math.min(GRID - 1, Math.floor(gx)));
      const c1 = Math.min(GRID - 1, c0 + 1);
      const r0 = Math.max(0, Math.min(GRID - 1, Math.floor(gy)));
      const r1 = Math.min(GRID - 1, r0 + 1);

      const fx = smoothCurve(gx - c0);
      const fy = smoothCurve(gy - r0);

      // Top row horizontal blend directly onto main canvas
      drawCell(ctx, c0, r0, 1);
      if (c1 !== c0 && fx > 0.002) {
        drawCell(ctx, c1, r0, fx);
      }

      // Bottom row horizontal blend into rowCanvas, then vertical blend onto main canvas
      if (r1 !== r0 && fy > 0.002) {
        rowCtx.globalAlpha = 1;
        rowCtx.drawImage(
          sprite,
          c0 * CELL_SIZE,
          r1 * CELL_SIZE,
          CELL_SIZE,
          CELL_SIZE,
          0,
          0,
          CELL_SIZE,
          CELL_SIZE,
        );
        if (c1 !== c0 && fx > 0.002) {
          rowCtx.globalAlpha = fx;
          rowCtx.drawImage(
            sprite,
            c1 * CELL_SIZE,
            r1 * CELL_SIZE,
            CELL_SIZE,
            CELL_SIZE,
            0,
            0,
            CELL_SIZE,
            CELL_SIZE,
          );
        }
        ctx.globalAlpha = fy;
        ctx.drawImage(rowCanvas, 0, 0);
      }

      ctx.globalAlpha = 1;
    };

    const updateFromClientPoint = (clientX: number, clientY: number) => {
      if (lockedRef.current) return;
      const stage = stageRef.current;
      if (!stage) return;

      const rect = stage.getBoundingClientRect();
      const cx = rect.left + rect.width * 0.5;
      const cy = rect.top + rect.height * 0.45; // align roughly with headset visor height

      const radiusX = Math.max(260, window.innerWidth * 0.44);
      const radiusY = Math.max(220, window.innerHeight * 0.44);

      const rawX = (clientX - cx) / radiusX;
      const rawY = (clientY - cy) / radiusY;

      // Soft tanh saturation gives natural continuous follow across the whole viewport
      targetX = Math.tanh(rawX * 1.15);
      targetY = Math.tanh(rawY * 1.15);
      pointerActive = true;
    };

    const onPointerMove = (e: PointerEvent) => {
      updateFromClientPoint(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateFromClientPoint(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    const onMouseLeave = () => {
      if (!lockedRef.current) {
        targetX = 0;
        targetY = 0;
      }
    };

    sprite.onload = () => {
      isSpriteReady = true;
      setLoaded(true);
      renderFrame(currentX, currentY);
    };

    let rafId = 0;
    const startTime = performance.now();

    const animate = (now: number) => {
      if (!pointerActive && !lockedRef.current) {
        // Gentle idle head-scan before the user moves the cursor
        const t = (now - startTime) * 0.00055;
        targetX = Math.sin(t) * 0.34;
        targetY = Math.sin(t * 0.72 + 0.6) * 0.16;
      }

      if (lockedRef.current) {
        targetX = 0;
        targetY = 0;
      }

      // Smooth spring-like damping
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;

      const moved =
        Math.abs(currentX - lastDrawnX) > 0.0008 ||
        Math.abs(currentY - lastDrawnY) > 0.0008 ||
        lastBlendMode !== blendRef.current;

      if (moved && isSpriteReady) {
        renderFrame(currentX, currentY);
        lastDrawnX = currentX;
        lastDrawnY = currentY;
        lastBlendMode = blendRef.current;

        // Subtle 3D perspective follow
        if (tiltRef.current) {
          const rotY = currentX * 6.5;
          const rotX = -currentY * 5.0;
          tiltRef.current.style.transform = `perspective(1000px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg)`;
        }

        // Dynamic visor ambient specular glint
        if (glintRef.current) {
          const gxPct = 50 + currentX * 26;
          const gyPct = 42 + currentY * 22;
          glintRef.current.style.background = `radial-gradient(circle 160px at ${gxPct.toFixed(1)}% ${gyPct.toFixed(1)}%, rgba(224,222,225,0.12), transparent 72%)`;
        }

        // Live telemetry readout (direct DOM mutation, zero React re-renders)
        if (yawTextRef.current) {
          const yawDeg = currentX * 30;
          yawTextRef.current.textContent = `${yawDeg >= 0 ? "+" : ""}${yawDeg.toFixed(1)}°`;
        }
        if (pitchTextRef.current) {
          const pitchDeg = -currentY * 22;
          pitchTextRef.current.textContent = `${pitchDeg >= 0 ? "+" : ""}${pitchDeg.toFixed(1)}°`;
        }
        if (dotRef.current) {
          const dx = currentX * 10;
          const dy = currentY * 10;
          dotRef.current.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        }
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onMouseLeave);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.documentElement.removeEventListener("mouseleave", onMouseLeave);
    };
  }, []);

  return (
    <div ref={stageRef} className="relative flex flex-col items-center select-none">
      {/* Subtle ambient halo synced to time-of-day palette */}
      <div
        className="pointer-events-none absolute -inset-12 rounded-full blur-3xl opacity-75 transition-colors duration-700"
        style={{
          background: "radial-gradient(circle, var(--glow) 0%, transparent 68%)",
        }}
        aria-hidden="true"
      />

      {/* Interactive 3D tilted portrait stage */}
      <div
        ref={tiltRef}
        className="relative w-[min(78vw,390px)] sm:w-[410px] aspect-square will-change-transform"
        data-cursor="custom"
        data-cursor-text={locked ? "Unlock Gaze" : "Move cursor anywhere"}
        onClick={() => setLocked((prev) => !prev)}
      >
        {/* Spatial HUD corner brackets */}
        <span
          className="pointer-events-none absolute -top-2 -left-2 z-20 h-4 w-4 border-t border-l border-[var(--border)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -top-2 -right-2 z-20 h-4 w-4 border-t border-r border-[var(--border)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-2 -left-2 z-20 h-4 w-4 border-b border-l border-[var(--border)]"
          aria-hidden="true"
        />
        <span
          className="pointer-events-none absolute -bottom-2 -right-2 z-20 h-4 w-4 border-b border-r border-[var(--border)]"
          aria-hidden="true"
        />

        {/* Portrait frame */}
        <div className="relative h-full w-full overflow-hidden rounded-[var(--radius)] border border-[var(--border-subtle)] bg-[#080808]">
          {/* Instant poster fallback before sprite finishes decoding */}
          {!loaded && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={withBasePath("/avatar-vr-center.webp")}
              alt="Mohamed Ayoub Chebbi wearing a mixed reality VR headset"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}

          {/* Continuous 5x5 bilinear-blended canvas */}
          <canvas
            ref={canvasRef}
            width={CELL_SIZE}
            height={CELL_SIZE}
            aria-label="Interactive VR headset portrait that continuously follows your cursor"
            className={`block h-full w-full object-cover transition-opacity duration-300 ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Soft cursor-reactive specular sheen */}
          <div
            ref={glintRef}
            className="pointer-events-none absolute inset-0 z-10 mix-blend-screen"
            aria-hidden="true"
          />

          {/* Seamless studio edge vignette blending into obsidian page background */}
          <div
            className="vr-stage-vignette pointer-events-none absolute inset-0 z-10"
            aria-hidden="true"
          />

          {/* Subtle top-left live status badge */}
          <div className="pointer-events-none absolute top-3 left-3 z-20 flex items-center gap-2 rounded-[var(--radius)] border border-[var(--border-subtle)] bg-black/55 px-2.5 py-1 backdrop-blur-md">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                locked ? "bg-[var(--text-muted)]" : "bg-[var(--success)] hud-pulse"
              }`}
            />
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--text-secondary)]">
              {locked ? "Center Lock" : "Gaze Tracking"}
            </span>
          </div>

          {/* Mini 2D gaze vector reticle top-right */}
          <div
            className="pointer-events-none absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border)] bg-black/55 backdrop-blur-md"
            aria-hidden="true"
          >
            <div className="h-[1px] w-full bg-[var(--border-subtle)] absolute" />
            <div className="w-[1px] h-full bg-[var(--border-subtle)] absolute" />
            <div
              ref={dotRef}
              className="h-1.5 w-1.5 rounded-full bg-[var(--text-primary)] will-change-transform"
            />
          </div>
        </div>
      </div>

      {/* Minimalist Spatial Telemetry Strip */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 font-mono text-[11px] tracking-[0.1em] uppercase text-[var(--text-muted)]">
        <span>
          YAW <strong ref={yawTextRef} className="font-normal text-[var(--text-primary)]">+0.0°</strong>
        </span>
        <span className="text-[var(--text-faint)]">·</span>
        <span>
          PITCH <strong ref={pitchTextRef} className="font-normal text-[var(--text-primary)]">+0.0°</strong>
        </span>
        <span className="text-[var(--text-faint)]">·</span>
        <button
          type="button"
          onClick={() => setContinuousBlend((v) => !v)}
          className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title="Toggle continuous bilinear sprite blending vs 25 discrete angles"
        >
          <IconFocus2 size={13} stroke={1.5} />
          <span>{continuousBlend ? "Continuous" : "25-Step Grid"}</span>
        </button>
        <span className="text-[var(--text-faint)]">·</span>
        <button
          type="button"
          onClick={() => setLocked((v) => !v)}
          className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          title={locked ? "Resume cursor tracking" : "Lock avatar forward"}
        >
          {locked ? <IconLock size={13} stroke={1.5} /> : <IconLockOpen size={13} stroke={1.5} />}
          <span>{locked ? "Locked" : "Live"}</span>
        </button>
      </div>
    </div>
  );
}
