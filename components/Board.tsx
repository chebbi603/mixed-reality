"use client";

// Miro-style flow boards, ported from MAC_Portfolio components/Board: sticky
// nodes and diamond decisions on a dotted canvas (SVG viewBox 400×260). A dot
// rides hidden route paths while the board is on screen; a Pause button stops
// it (WCAG 2.2.2), and with reduced motion the board is a still picture.
import { useRef, useState, type ReactNode } from "react";
import type { Icon } from "@tabler/icons-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";

gsap.registerPlugin(useGSAP, ScrollTrigger, MotionPathPlugin);

type XY = [number, number];
type NodeType = "note" | "process" | "decision" | "terminal" | "danger";

const DOT_SPEED = 190; // board units per second, so long and short edges feel the same

/* ---------- Pieces ---------- */

function Label({ icon: I, children }: { icon: Icon; children: ReactNode }) {
  return (
    <>
      <I x={-9} y={-21} size={18} stroke={1.75} />
      <text y="10" textAnchor="middle" className="board-text">
        {children}
      </text>
    </>
  );
}

// `id` names the node for the script (pop, shake)
export function Box({ id, x, y, type, icon, label, w = 84, h = 56, outline = false }: {
  id?: string;
  x: number;
  y: number;
  type: NodeType;
  icon: Icon;
  label: string;
  w?: number;
  h?: number;
  outline?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y})`} data-node={id}>
      <g className="board-move">
        <g className={`board-pop type-${type} ${outline ? "board-outline" : "board-filled"}`}>
          <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="2" />
          <Label icon={icon}>{label}</Label>
        </g>
      </g>
    </g>
  );
}

export function Diamond({ id, x, y, icon, label }: { id?: string; x: number; y: number; icon: Icon; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`} data-node={id}>
      <g className="board-move">
        <g className="board-pop type-decision board-filled">
          <polygon points="0,-44 44,0 0,44 -44,0" />
          <Label icon={icon}>{label}</Label>
        </g>
      </g>
    </g>
  );
}

// Connector through `points`, arrowhead at the last one. `branch` lights it from the script.
export function Line({ points, dashed = false, branch }: { points: XY[]; dashed?: boolean; branch?: string }) {
  const [x1, y1] = points[points.length - 2];
  const [x2, y2] = points[points.length - 1];
  const a = Math.atan2(y2 - y1, x2 - x1);
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const [bx, by] = [x2 - 8 * c, y2 - 8 * s];
  const head = [[x2, y2], [bx - 4.5 * s, by + 4.5 * c], [bx + 4.5 * s, by - 4.5 * c]];
  return (
    <g className={`board-line${dashed ? " board-line--dashed" : ""}`} data-branch={branch}>
      <polyline points={[...points.slice(0, -1), [bx, by]].join(" ")} />
      <polygon points={head.join(" ")} />
    </g>
  );
}

export function Note({ x, y, anchor = "middle", children }: { x: number; y: number; anchor?: "start" | "middle"; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="board-text board-text--note">
      {children}
    </text>
  );
}

/* ---------- Script ---------- */

export interface Flow {
  start: (x: number, y: number) => void;
  travel: (route: string, speed?: number) => void;
  pop: (node: string) => void;
  shake: (node: string) => void;
  light: (branch: string | null) => void;
  hold: (seconds: number) => void;
}

function flow(tl: gsap.core.Timeline, q: (s: string) => Element[]): Flow {
  const one = (s: string) => q(s)[0];
  return {
    start: (x, y) => void tl.set(".board-token", { x, y, opacity: 1 }),
    travel: (route, speed = 1) => {
      const path = one(`[data-route="${route}"]`) as SVGPathElement;
      tl.to(".board-token", { motionPath: { path }, duration: path.getTotalLength() / (DOT_SPEED * speed), ease: "sine.inOut" });
    },
    // Springy "landed" pop as a native animation: GSAP scaling an SVG <g> drifts it
    pop: (node) =>
      void tl.call(() =>
        one(`[data-node="${node}"] .board-pop`).animate(
          [{ transform: "scale(0.7)" }, { transform: "scale(1.08)", offset: 0.6 }, { transform: "scale(1)" }],
          { duration: 600, easing: "ease-out" },
        ),
      ),
    shake: (node) => void tl.to(one(`[data-node="${node}"] .board-move`), { x: "+=4", yoyo: true, repeat: 5, duration: 0.05 }),
    light: (branch) =>
      void tl.call(() => q("[data-branch]").forEach((el) => el.classList.toggle("is-on", (el as SVGElement).dataset.branch === branch))),
    hold: (seconds) => void tl.to({}, { duration: seconds }),
  };
}

/* ---------- Board ---------- */

export function Board({ tag, label, caption, routes, script, children }: {
  tag: string;
  label: string; // what the picture shows, for screen readers
  caption: ReactNode;
  routes: Record<string, string>;
  script: (f: Flow) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const tl = useRef<gsap.core.Timeline | null>(null);
  const onScreen = useRef(false);
  const [animated, setAnimated] = useState(false);
  const [paused, setPaused] = useState(false);
  const stopped = useRef(false); // the reader pressed Pause
  const sync = () => tl.current?.paused(stopped.current || !onScreen.current);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      tl.current = gsap.timeline({ paused: true, repeat: -1 });
      script(flow(tl.current, gsap.utils.selector(ref)));
      ScrollTrigger.create({
        trigger: ref.current,
        start: "top 90%",
        end: "bottom 10%",
        onToggle: (self) => {
          onScreen.current = self.isActive;
          sync();
        },
      });
      setAnimated(true);
    },
    { scope: ref },
  );

  const toggle = () => {
    stopped.current = !paused;
    setPaused(!paused);
    sync();
  };

  return (
    <figure className="board-figure">
      <div className="board-head">
        <span className="label">{tag}</span>
        {animated && (
          <button type="button" className="board-toggle" onClick={toggle} aria-label={`${paused ? "Play" : "Pause"} animation: ${tag}`}>
            {paused ? "Play" : "Pause"}
          </button>
        )}
      </div>
      <div ref={ref} className="board" role="img" aria-label={label}>
        <svg viewBox="0 0 400 260" aria-hidden="true">
          {Object.entries(routes).map(([n, d]) => (
            <path key={n} className="board-route" data-route={n} d={d} />
          ))}
          {/* Under the nodes: it shows on the connectors and never covers a label */}
          <circle className="board-token" r="6" />
          {children}
        </svg>
      </div>
      <figcaption className="board-caption">{caption}</figcaption>
    </figure>
  );
}
