"use client";

// Route change, as in MAC_Portfolio's TransitionContext: the page contracts into a frosted window,
// the route changes behind the glass, and it opens back out on the next page.
// Lives in the root layout, so it survives the change.
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { BASE_PATH } from "@/lib/basePath";
import { prefersReducedMotion } from "@/lib/motion";
import { windowOpen, windowPeek } from "@/lib/pageWindow";

export function RouteCover() {
  const cover = useRef<HTMLDivElement | null>(null);
  const leaving = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return; // external, or same page (#anchors)
      if (prefersReducedMotion()) return; // let <Link> navigate as usual
      e.preventDefault();
      e.stopPropagation(); // keep <Link> from navigating straight away
      if (leaving.current) return;
      leaving.current = true;
      const to = url.pathname.slice(BASE_PATH.length) + url.search + url.hash;
      gsap.fromTo(
        cover.current,
        { ...windowOpen(), visibility: "visible" },
        { ...windowPeek(), duration: 0.46, ease: "move", onComplete: () => router.push(to) },
      );
    };
    document.addEventListener("click", onClick, true); // capture: runs before <Link>'s handler
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // The new page is mounted: open the window onto it
  useEffect(() => {
    if (!leaving.current) return;
    leaving.current = false;
    gsap.to(cover.current, {
      ...windowOpen(),
      duration: 0.58,
      ease: "move",
      overwrite: true, // back button pressed while leaving
      onComplete: () => gsap.set(cover.current, { visibility: "hidden" }),
    });
  }, [pathname]);

  return (
    <div ref={cover} className="route-cover" aria-hidden="true">
      <div className="preloader-glass" />
      <div className="preloader-cover" />
    </div>
  );
}
