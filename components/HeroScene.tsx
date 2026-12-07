"use client";

// 3D layer behind the hero: VR controllers and holograms at different depths.
// The camera tracks page scroll 1:1 at the portrait's depth (z = 0) and eases toward
// the cursor, so nearer objects move faster than farther ones: real parallax.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { SPRING } from "./Motion";

const HOLO = 0x7dd3fc;
const BODY = 0x2a2a2e;
const CAM_Z = 10;
const FOV = 35;

// Where each object sits at scroll 0: sx/sy in [-1, 1] across the viewport, z = depth.
type Item = {
  obj: THREE.Object3D;
  sx: number;
  sy: number;
  z: number;
  rot: [number, number, number];
  spin: [number, number]; // idle radians/s around x, y
  follow: number; // how far it turns toward the cursor
  phase: number;
};

const holoLines = (opacity = 0.6) =>
  new THREE.LineBasicMaterial({
    color: HOLO,
    transparent: true,
    opacity,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

function controller(mirror: 1 | -1) {
  const g = new THREE.Group();
  const body = new THREE.MeshStandardMaterial({ color: BODY, roughness: 0.45, metalness: 0.3 });
  const glow = new THREE.MeshBasicMaterial({ color: HOLO });

  const face = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.14, 48), body);
  const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.95, 8, 24), body);
  grip.position.set(0, -0.62, -0.12);
  grip.rotation.x = -0.35;
  const trigger = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.26, 0.12), body);
  trigger.position.set(0, -0.2, 0.22);
  trigger.rotation.x = 0.4;

  // Tracking ring looping over the top, with a thin lit edge
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.065, 16, 72), body);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.012, 8, 96), glow);
  for (const r of [ring, edge]) {
    r.position.set(0, 0.22, 0.2);
    r.rotation.x = -0.9;
  }

  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), body);
  stick.position.set(-0.12 * mirror, 0.13, 0);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 24), body);
  cap.position.set(-0.12 * mirror, 0.2, 0);
  const buttons = [0.05, -0.12].map((zz, i) => {
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.04, 20), i ? glow : body);
    b.position.set(0.14 * mirror, 0.08, zz);
    return b;
  });

  g.add(face, grip, trigger, ring, edge, stick, cap, ...buttons);
  return g;
}

// Flat hologram card drawn on a 2D canvas, rendered additively.
function panel(w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = Math.round((512 * h) / w);
  const c = canvas.getContext("2d")!;
  c.strokeStyle = c.fillStyle = "#7dd3fc";
  c.font = "500 22px ui-monospace, Menlo, monospace";
  draw(c, canvas.width, canvas.height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
}

const uiCard = () =>
  panel(1.6, 1.05, (c, W, H) => {
    c.lineWidth = 3;
    c.beginPath();
    c.roundRect(4, 4, W - 8, H - 8, 18);
    c.stroke();
    c.save();
    c.clip(); // scanlines inside the card only
    c.globalAlpha = 0.07;
    for (let y = 0; y < H; y += 4) c.fillRect(0, y, W, 1);
    c.restore();
    c.fillText("SPATIAL UI · 01", 32, 52);
    c.globalAlpha = 0.5;
    [0.62, 0.4, 0.75, 0.3].forEach((len, i) => c.fillRect(32, 96 + i * 38, (W - 64) * len, 10));
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(W - 70, H - 64, 30, -Math.PI / 2, Math.PI);
    c.stroke();
  });

const gazeReticle = () =>
  panel(1.2, 1.2, (c, W) => {
    const m = W / 2;
    c.lineWidth = 2;
    for (const r of [60, 140, 220]) {
      c.globalAlpha = r === 140 ? 1 : 0.45;
      c.beginPath();
      c.arc(m, m, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.globalAlpha = 1;
    c.lineWidth = 6;
    c.beginPath();
    c.arc(m, m, 140, -Math.PI / 2, Math.PI * 0.9);
    c.stroke();
    c.fillRect(m - 240, m - 1, 480, 2);
    c.fillRect(m - 1, m - 240, 2, 480);
    c.fillText("GAZE 0.82", m + 70, m - 70);
  });

function orbit() {
  const g = new THREE.Group();
  [1.1, 0.8].forEach((r, i) => {
    const pts = Array.from({ length: 97 }, (_, k) => {
      const a = (k / 96) * Math.PI * 2;
      return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, 0);
    });
    const loop = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), holoLines(i ? 0.35 : 0.6));
    loop.rotation.x = i * 0.5;
    g.add(loop);
  });
  const node = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshBasicMaterial({ color: HOLO }));
  node.position.x = 1.1;
  g.add(node);
  return g;
}

const wire = (geo: THREE.BufferGeometry, opacity: number) => new THREE.LineSegments(new THREE.EdgesGeometry(geo), holoLines(opacity));

function dust(count: number) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = THREE.MathUtils.randFloatSpread(18);
    pos[i * 3 + 1] = THREE.MathUtils.randFloat(-9, 5);
    pos[i * 3 + 2] = THREE.MathUtils.randFloat(-10, 5);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xe0dee1, size: 0.03, transparent: true, opacity: 0.55, depthWrite: false }),
  );
}

export function HeroScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return; // no WebGL: the hero just has no 3D layer
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x000000, 9, 24); // far things fade into the page
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-4, 5, 6);
    const rim = new THREE.DirectionalLight(HOLO, 2.2);
    rim.position.set(5, 2, -4);
    scene.add(key, rim, dust(420));

    const items: Item[] = [
      { obj: controller(1), sx: 0.56, sy: 0.4, z: 2.5, rot: [0.5, -0.6, -0.35], spin: [0, 0], follow: 0.35, phase: 0 },
      { obj: controller(-1), sx: -0.6, sy: 0.12, z: 1, rot: [0.3, 0.7, 0.4], spin: [0, 0], follow: 0.35, phase: 2 },
      { obj: wire(new THREE.IcosahedronGeometry(0.9, 1), 0.5), sx: -0.42, sy: 0.8, z: -4, rot: [0, 0, 0], spin: [0.12, 0.2], follow: 0, phase: 1 },
      { obj: wire(new THREE.OctahedronGeometry(0.35), 0.7), sx: 0.62, sy: -0.92, z: 3.5, rot: [0, 0, 0], spin: [0.3, 0.4], follow: 0, phase: 4 },
      { obj: uiCard(), sx: 0.8, sy: -0.3, z: -1, rot: [0, -0.45, 0], spin: [0, 0], follow: 0.25, phase: 3 },
      { obj: gazeReticle(), sx: -0.82, sy: -0.42, z: -2.5, rot: [0, 0.5, 0], spin: [0, 0], follow: 0.25, phase: 5 },
      { obj: orbit(), sx: 0.42, sy: 0.85, z: -6, rot: [1.1, 0, 0], spin: [0, 0], follow: 0, phase: 0 },
    ];
    items.forEach((it) => {
      it.obj.rotation.set(...it.rot);
      scene.add(it.obj);
    });

    // Visible half-height (world units) at a given distance from the camera
    const halfH = (dist: number) => dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const fit = THREE.MathUtils.clamp(camera.aspect, 0.6, 1); // shrink on portrait screens
      items.forEach((it) => {
        const hh = halfH(CAM_Z - it.z);
        it.obj.userData.base = new THREE.Vector3(it.sx * hh * camera.aspect, it.sy * hh, it.z);
        it.obj.scale.setScalar(fit * 0.8);
      });
    };
    resize();

    // Cursor → eased, slightly springy camera drift
    const look = { x: 0, y: 0 };
    const toX = gsap.quickTo(look, "x", { duration: 1.4, ease: SPRING });
    const toY = gsap.quickTo(look, "y", { duration: 1.4, ease: SPRING });
    const onPointer = (e: PointerEvent) => {
      if (still) return;
      toX((e.clientX / window.innerWidth) * 2 - 1);
      toY((e.clientY / window.innerHeight) * 2 - 1);
    };

    const start = performance.now();
    const tick = () => {
      const vh = window.innerHeight;
      // Fade out as the journal comes up; stop rendering once gone
      const fade = 1 - THREE.MathUtils.clamp((window.scrollY - vh * 0.15) / (vh * 0.4), 0, 1);
      canvas.style.opacity = String(fade);
      if (fade === 0) return;

      const t = still ? 0 : (performance.now() - start) / 1000;
      // 1 px of scroll = 1 px of movement at z = 0, the portrait's depth
      const scrollY = -window.scrollY * ((2 * halfH(CAM_Z)) / vh);
      camera.position.set(look.x * 0.9, scrollY - look.y * 0.6, CAM_Z);
      camera.lookAt(0, scrollY, 0);

      items.forEach((it) => {
        const base = it.obj.userData.base as THREE.Vector3;
        it.obj.position.set(base.x, base.y + Math.sin(t * 0.8 + it.phase) * 0.1, base.z);
        it.obj.rotation.x = it.rot[0] + it.spin[0] * t + look.y * it.follow + Math.sin(t * 0.6 + it.phase) * 0.05;
        it.obj.rotation.y = it.rot[1] + it.spin[1] * t + look.x * it.follow;
      });
      renderer.render(scene, camera);
    };
    gsap.ticker.add(tick);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });

    return () => {
      gsap.ticker.remove(tick);
      gsap.killTweensOf(look);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.Line || o instanceof THREE.Points) {
          o.geometry.dispose();
          const m = o.material as THREE.Material & { map?: THREE.Texture };
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
    };
  }, []);

  // Wrapper takes the page reveal (Motion); the canvas owns its scroll fade.
  return (
    <div data-reveal className="pointer-events-none fixed inset-0 z-0" aria-hidden="true">
      <canvas ref={canvasRef} className="h-full w-full" />
    </div>
  );
}
