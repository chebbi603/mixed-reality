"use client";

// 3D layer behind the hero: two VR controllers aiming laser rays at the cursor,
// over a guardian-style floor grid. The camera tracks page scroll 1:1 at the
// portrait's depth (z = 0) and eases toward the cursor, so nearer things move
// faster than farther ones: real parallax.
import { useEffect, useRef } from "react";
import * as THREE from "three";
import gsap from "gsap";
import { SPRING } from "./Motion";

const HOLO = 0x7dd3fc;
const BODY = 0x2a2a2e;
const CAM_Z = 10;
const FOV = 35;
const FLOOR_Y = -4;

const additive = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false } as const;

// Controller in its own space: +z is where it points, the grip runs back toward the holder.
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

  // Laser ray: unit length along +z from the front of the ring; scaled to the target each frame.
  const rayGeo = new THREE.CylinderGeometry(0.007, 0.007, 1, 8);
  rayGeo.rotateX(Math.PI / 2);
  rayGeo.translate(0, 0, 0.5);
  const ray = new THREE.Mesh(rayGeo, new THREE.MeshBasicMaterial({ color: HOLO, opacity: 0.75, ...additive }));
  ray.position.set(0, 0.05, 0.4);

  g.add(face, grip, trigger, ring, edge, stick, cap, ray, ...buttons);
  return { group: g, ray };
}

// Quest-style boundary floor: a grid receding to the horizon, fading with fog.
function floor() {
  const grid = new THREE.GridHelper(80, 80, HOLO, HOLO);
  Object.assign(grid.material, { opacity: 0.22, ...additive });
  grid.position.set(0, FLOOR_Y, -20);
  return grid;
}

function dust(count: number) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = THREE.MathUtils.randFloatSpread(18);
    pos[i * 3 + 1] = THREE.MathUtils.randFloat(FLOOR_Y, 5);
    pos[i * 3 + 2] = THREE.MathUtils.randFloat(-10, 5);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0xe0dee1, size: 0.03, transparent: true, opacity: 0.45, depthWrite: false }),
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
    scene.fog = new THREE.Fog(0x000000, 12, 36); // far things fade into the page
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 80);
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const key = new THREE.DirectionalLight(0xffffff, 1.6);
    key.position.set(-4, 5, 6);
    const rim = new THREE.DirectionalLight(HOLO, 2.2);
    rim.position.set(5, 2, -4);
    scene.add(key, rim, floor(), dust(360));

    // Hit marker where both rays land
    const hit = new THREE.Mesh(
      new THREE.RingGeometry(0.07, 0.1, 40),
      new THREE.MeshBasicMaterial({ color: HOLO, opacity: 0.9, side: THREE.DoubleSide, ...additive }),
    );
    scene.add(hit);

    // Held low on each side, like your own hands in a headset. sx/sy: screen position at scroll 0.
    const hands = [
      { ...controller(1), sx: 0.52, sy: -0.15, z: 3.2, phase: 0 },
      { ...controller(-1), sx: -0.52, sy: -0.2, z: 2.6, phase: 2 },
    ];
    hands.forEach((h) => scene.add(h.group));

    const halfH = (dist: number) => dist * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      const fit = THREE.MathUtils.clamp(camera.aspect, 0.6, 1); // smaller on portrait screens
      hands.forEach((hand) => {
        const hh = halfH(CAM_Z - hand.z);
        hand.group.userData.base = new THREE.Vector3(hand.sx * hh * camera.aspect, hand.sy * hh, hand.z);
        hand.group.scale.setScalar(fit * 0.7);
      });
    };
    resize();

    // Cursor → eased, slightly springy aim (NDC, y down)
    const look = { x: 0, y: 0 };
    const toX = gsap.quickTo(look, "x", { duration: 1.2, ease: SPRING });
    const toY = gsap.quickTo(look, "y", { duration: 1.2, ease: SPRING });
    const onPointer = (e: PointerEvent) => {
      if (still) return;
      toX((e.clientX / window.innerWidth) * 2 - 1);
      toY((e.clientY / window.innerHeight) * 2 - 1);
    };

    const raycaster = new THREE.Raycaster();
    const aimPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); // z = 0, the portrait's depth
    const ndc = new THREE.Vector2();
    const target = new THREE.Vector3();
    const tip = new THREE.Vector3();
    const start = performance.now();

    const tick = () => {
      const vh = window.innerHeight;
      // Fade out as the journal comes up; stop rendering once gone
      const fade = 1 - THREE.MathUtils.clamp((window.scrollY - vh * 0.15) / (vh * 0.4), 0, 1);
      canvas.style.opacity = String(fade);
      if (fade === 0) return;

      const t = still ? 0 : (performance.now() - start) / 1000;
      // 1 px of scroll = 1 px of movement at z = 0
      const scrollY = -window.scrollY * ((2 * halfH(CAM_Z)) / vh);
      camera.position.set(look.x * 0.9, scrollY - look.y * 0.6, CAM_Z);
      camera.lookAt(0, scrollY, 0);
      camera.updateMatrixWorld();

      // Where the cursor points on the z = 0 plane
      raycaster.setFromCamera(ndc.set(look.x, -look.y), camera);
      if (!raycaster.ray.intersectPlane(aimPlane, target)) target.set(0, scrollY, 0);
      hit.position.copy(target);
      hit.lookAt(camera.position);

      hands.forEach((h) => {
        const base = h.group.userData.base as THREE.Vector3;
        h.group.position.set(base.x, base.y + Math.sin(t * 0.8 + h.phase) * 0.06, base.z);
        h.group.lookAt(target);
        h.group.rotateZ(Math.sin(t * 0.6 + h.phase) * 0.06); // a hand is never perfectly still
        h.group.updateMatrixWorld();
        h.ray.getWorldPosition(tip);
        h.ray.scale.z = tip.distanceTo(target) / h.group.scale.x;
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
          (o.material as THREE.Material).dispose();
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
