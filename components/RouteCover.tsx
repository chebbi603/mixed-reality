"use client";

// Route change: a soft black wipe covers the page, the route changes behind it, and it wipes off again.
// Going back to the journal (the dock) returns to where you were in it.
// Lives in the root layout, so it survives the change.
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { BASE_PATH } from "@/lib/basePath";
import { WIPE, prefersReducedMotion } from "@/lib/motion";

export function RouteCover() {
  const cover = useRef<HTMLDivElement | null>(null);
  const leaving = useRef(false);
  const homeScroll = useRef(0); // where home was left
  const restore = useRef(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a");
      if (!a || a.target || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return; // external, or same page (#anchors)
      e.preventDefault();
      e.stopPropagation(); // keep <Link> from navigating straight away
      if (leaving.current) return;
      leaving.current = true;
      if (pathname === "/") homeScroll.current = window.scrollY;
      restore.current = url.hash === "#journal" && homeScroll.current > 0;
      const to = url.pathname.slice(BASE_PATH.length) + url.search + url.hash;
      gsap.fromTo(
        cover.current,
        { "--wipe": WIPE.gone, visibility: "visible" },
        {
          "--wipe": WIPE.covered,
          duration: prefersReducedMotion() ? 0 : 0.45,
          ease: "move",
          onComplete: () => router.push(to, { scroll: !restore.current }),
        },
      );
    };
    document.addEventListener("click", onClick, true); // capture: runs before <Link>'s handler
    return () => document.removeEventListener("click", onClick, true);
  }, [router, pathname]);

  // The new page is mounted: wipe the cover off it
  useEffect(() => {
    if (!leaving.current) return;
    leaving.current = false;
    if (restore.current) window.scrollTo(0, homeScroll.current);
    gsap.to(cover.current, {
      "--wipe": WIPE.gone,
      duration: prefersReducedMotion() ? 0 : 0.7,
      ease: "move",
      overwrite: true, // back button pressed while leaving
      onComplete: () => gsap.set(cover.current, { visibility: "hidden" }),
    });
  }, [pathname]);

  return <div ref={cover} className="route-cover" aria-hidden="true" />;
}
