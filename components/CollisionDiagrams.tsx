// Top-down storyboards for the "Shut out of the room" post (TP 01).
// Room = 320×240 units; the dashed blue rectangle is the guardian (play area).
// Angles in degrees: 0 = right, -90 = up (the direction the player faces).

import type { ReactNode } from "react";

type XY = { x: number; y: number };

const rad = (deg: number) => (deg * Math.PI) / 180;
const onCircle = (c: XY, r: number, deg: number) => ({ x: c.x + r * Math.cos(rad(deg)), y: c.y + r * Math.sin(rad(deg)) });

function arc(c: XY, r: number, from: number, to: number) {
  const a = onCircle(c, r, from);
  const b = onCircle(c, r, to);
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `M ${a.x} ${a.y} A ${r} ${r} 0 ${large} 1 ${b.x} ${b.y}`;
}

function Room({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 320 240" className="diagram" role="img" aria-label={label}>
      <rect x="8" y="8" width="304" height="224" className="dg-wall" />
      {children}
    </svg>
  );
}

const Guardian = ({ projected = false }: { projected?: boolean }) => (
  <rect x="60" y="40" width="200" height="160" rx="6" className={projected ? "dg-guardian dg-guardian--projected" : "dg-guardian"} />
);

// VR user seen from above: shoulders, head, headset visor at the front, two controllers.
function Player({ x, y, angle = -90, ghost = false }: XY & { angle?: number; ghost?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle + 90})`} className={ghost ? "dg-ghost" : undefined}>
      <ellipse rx="16" ry="9" className="dg-body" />
      <circle cy="-1" r="6.5" className="dg-body" />
      <rect x="-5.5" y="-11" width="11" height="3.5" rx="1.5" className="dg-visor" />
      <circle cx="-24" cy="-14" r="3" className="dg-hand" />
      <circle cx="24" cy="-14" r="3" className="dg-hand" />
    </g>
  );
}

function Person({ x, y, angle = -90, seen = false }: XY & { angle?: number; seen?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle + 90})`} className={seen ? "dg-person dg-person--seen" : "dg-person"}>
      <ellipse rx="14" ry="7" />
      <circle r="7" />
    </g>
  );
}

function Arrow({ from, to, dashed = false }: { from: XY; to: XY; dashed?: boolean }) {
  const a = Math.atan2(to.y - from.y, to.x - from.x);
  const head = [to, { x: to.x - 7 * Math.cos(a - 0.45), y: to.y - 7 * Math.sin(a - 0.45) }, { x: to.x - 7 * Math.cos(a + 0.45), y: to.y - 7 * Math.sin(a + 0.45) }];
  return (
    <g className="dg-arrow">
      <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} strokeDasharray={dashed ? "3 3" : undefined} />
      <polygon points={head.map((p) => `${p.x},${p.y}`).join(" ")} />
    </g>
  );
}

function Hit({ x, y }: XY) {
  return (
    <g className="dg-hit" transform={`translate(${x} ${y})`}>
      <circle r="7" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => {
        const a = onCircle({ x: 0, y: 0 }, 10, d);
        const b = onCircle({ x: 0, y: 0 }, 15, d);
        return <line key={d} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
      })}
    </g>
  );
}

function Label({ x, y, anchor = "middle", children }: XY & { anchor?: "start" | "middle" | "end"; children: ReactNode }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="dg-label">
      {children}
    </text>
  );
}

const TV = () => (
  <>
    <rect x="284" y="100" width="10" height="48" className="dg-object" />
    <Label x={289} y={92}>TV</Label>
  </>
);

const me = { x: 160, y: 125 };

/* ---------- Scenario 1: someone walks into the swing ---------- */

export const BystanderSetup = () => (
  <Room label="A player in the middle of the play area swings both sabers; a bystander stands outside the area.">
    <Guardian />
    <path d={arc(me, 40, -160, -105)} className="dg-swing" />
    <path d={arc(me, 40, -75, -20)} className="dg-swing" />
    <Player {...me} />
    <Person x={286} y={150} angle={170} />
    <Label x={160} y={28}>saber swings</Label>
  </Room>
);

export const BystanderRisk = () => (
  <Room label="The bystander walks into the play area behind the player and is hit by a backhand swing.">
    <Guardian />
    <path d={arc(me, 46, -165, 55)} className="dg-swing" />
    <Arrow from={{ x: 268, y: 208 }} to={{ x: 236, y: 178 }} dashed />
    <Player {...me} />
    <Person x={222} y={170} angle={-150} />
    <Hit x={190} y={160} />
    <Label x={160} y={28}>no warning</Label>
  </Room>
);

export const BystanderFix = () => (
  <Room label="With the fix: warning rings around the player and a lit floor boundary that the bystander can see.">
    <Guardian projected />
    <circle cx={160} cy={132} r="68" className="dg-zone" />
    <circle cx={160} cy={132} r="38" className="dg-zone dg-zone--stop" />
    <Player x={160} y={132} />
    <Person x={214} y={158} angle={-150} seen />
    <Label x={160} y={56}>passthrough</Label>
    <Label x={160} y={164}>pause</Label>
    <Label x={160} y={226}>floor ring</Label>
  </Room>
);

/* ---------- Scenario 2: the game pulls you through the boundary ---------- */

export const DodgeSetup = () => (
  <Room label="A virtual wall comes at the player, who has to dodge to the right; a TV stands just outside the play area.">
    <Guardian />
    <rect x="128" y="62" width="44" height="9" rx="1" className="dg-virtual" />
    <Arrow from={{ x: 150, y: 78 }} to={{ x: 150, y: 100 }} />
    <Arrow from={{ x: 184, y: 125 }} to={{ x: 222, y: 125 }} />
    <Player {...me} />
    <TV />
    <Label x={150} y={28}>virtual wall</Label>
    <Label x={204} y={145}>dodge</Label>
  </Room>
);

export const DodgeRisk = () => (
  <Room label="The player's dodge carries momentum past the boundary; the warning grid appears only at the edge and the player hits the TV.">
    <Guardian />
    <line x1="260" y1="72" x2="260" y2="178" className="dg-alert" />
    <Player x={172} y={125} ghost />
    <Player x={208} y={125} ghost />
    <Player x={246} y={125} />
    <Arrow from={{ x: 266, y: 125 }} to={{ x: 278, y: 125 }} />
    <Hit x={286} y={125} />
    <TV />
    <Label x={248} y={226}>too late</Label>
  </Room>
);

export const DodgeFix = () => (
  <Room label="With the fix: the warning fires early from predicted position, the controller buzzes, and the game keeps the action in the centre.">
    <Guardian />
    <rect x="92" y="78" width="108" height="96" rx="4" className="dg-zone dg-zone--fill" />
    <Player x={168} y={124} />
    <Arrow from={{ x: 188, y: 124 }} to={{ x: 214, y: 124 }} />
    <g transform="translate(232 124)" className="dg-ghost">
      <circle r="8" className="dg-body" />
    </g>
    <path d={arc({ x: 186, y: 108 }, 6, -80, 20)} className="dg-haptic" />
    <path d={arc({ x: 186, y: 108 }, 10, -80, 20)} className="dg-haptic" />
    <Arrow from={{ x: 168, y: 168 }} to={{ x: 118, y: 168 }} dashed />
    <TV />
    <Label x={248} y={98}>0.4 s</Label>
    <Label x={168} y={58}>warn now</Label>
    <Label x={146} y={214}>action zone</Label>
    <Label x={100} y={150} anchor="start">next wall</Label>
  </Room>
);
