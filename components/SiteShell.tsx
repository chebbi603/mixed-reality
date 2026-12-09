"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { BASE_PATH } from "@/lib/basePath";
import { Dock } from "./Dock";
import { Footer } from "./Footer";
import { IPadCursor } from "./IPadCursor";
import { Motion } from "./Motion";
import { Navbar } from "./Navbar";
import { Preloader } from "./Preloader";

gsap.registerPlugin(useGSAP);

// The preloader + wordmark intro play once per page load, not on in-app navigation.
let booted = false;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SiteShell({ children }: { children: React.ReactNode }) {
  const [first] = useState(() => !booted);
  const [ready, setReady] = useState(!first);
  const page = useRef<HTMLDivElement | null>(null);
  const router = useRouter();
  useEffect(() => {
    booted = true;
  }, []);

  // Route change, as in MAC_Portfolio's transitionTo: this page fades out, the route changes
  // underneath, the next page fades in. Navbar, avatar and dock stay put.
  useGSAP(() => {
    if (!first && !reducedMotion()) {
      gsap.fromTo(page.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6, ease: "power2.out" });
    }
  });

  useEffect(() => {
    let leaving = false;
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return; // external, or same page (#anchors)
      if (reducedMotion()) return; // let <Link> navigate as usual
      e.preventDefault();
      e.stopPropagation(); // keep <Link> from navigating straight away
      if (leaving) return;
      leaving = true;
      const to = url.pathname.slice(BASE_PATH.length) + url.search + url.hash;
      gsap.to(page.current, { autoAlpha: 0, duration: 0.3, ease: "power2.in", onComplete: () => router.push(to) });
    };
    document.addEventListener("click", onClick, true); // capture: runs before <Link>'s handler
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return (
    <div className="flex min-h-screen flex-col">
      {first && <Preloader onLoadComplete={() => setReady(true)} />}
      <Motion ready={ready} />
      <IPadCursor />
      <Navbar intro={first ? ready : undefined} />
      <div ref={page} className="flex flex-1 flex-col">
        <main className="flex flex-1 flex-col">{children}</main>
        <Footer />
      </div>
      <Dock />
    </div>
  );
}
