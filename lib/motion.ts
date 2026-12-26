// The site's motion rules, from MAC_Portfolio's utils/motion.js. Three curves, by what the movement is for:
//   "enter"  something appears or fades
//   "move"   something travels from A to B, or leaves
//   "touch"  something answers the pointer or lands: a small overshoot
// Use the names as GSAP eases, and --ease-enter in CSS. Scroll-scrubbed things stay linear ("none").
import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(CustomEase, ScrollTrigger, useGSAP);
CustomEase.create("enter", "0.165,0.84,0.44,1");
CustomEase.create("move", "0.65,0,0.35,1");
CustomEase.create("touch", "0.34,1.56,0.64,1");

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** --wipe on the black covers (Preloader, RouteCover): where the soft diagonal edge sits. */
export const WIPE = { covered: "-20%", gone: "120%" };
