"use client";

// Port of MAC_Portfolio's ContactAudit dock: "Let's talk" splits into E-mail | Book a call,
// plus a Home button off the home page. No backdrop blur on this site: the dock is solid.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { SOCIALS } from "@/lib/socials";

gsap.registerPlugin(useGSAP);

// Tabler outline icons, inlined (four icons don't justify the package)
const ICONS = {
  mail: ["M3 7a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-10z", "M3 7l9 6l9 -6"],
  calendar: ["M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z", "M16 3v4", "M8 3v4", "M4 11h16"],
  home: ["M5 12l-2 0l9 -9l9 9l-2 0", "M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7", "M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"],
  x: ["M18 6l-12 12", "M6 6l12 12"],
};
function Icon({ name }: { name: keyof typeof ICONS }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

export function Dock() {
  const isHome = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement | null>(null);
  const wrapper = useRef<HTMLDivElement | null>(null);
  const options = useRef<HTMLDivElement | null>(null);
  const viaKeyboard = useRef(false);

  useGSAP(
    () => {
      const spring = { duration: 0.8, ease: "elastic.out(1, 0.75)" };
      if (open) {
        gsap.to(wrapper.current, { width: options.current!.offsetWidth, ...spring });
        gsap.to(".contact-audit-label", { autoAlpha: 0, duration: 0.15 });
        gsap.to(".contact-audit-options", {
          autoAlpha: 1,
          duration: 0.2,
          delay: 0.05,
          // keyboard: hand focus to the first option once it is visible
          onComplete: () => viaKeyboard.current && options.current?.querySelector<HTMLElement>("a")?.focus(),
        });
      } else {
        gsap.to(".contact-audit-options", { autoAlpha: 0, duration: 0.15 });
        gsap.to(wrapper.current, { width: 120, ...spring });
        gsap.to(".contact-audit-label", { autoAlpha: 1, duration: 0.3, delay: 0.1 });
      }
    },
    { scope: container, dependencies: [open] },
  );

  useEffect(() => {
    if (!open) return;
    const outside = (e: MouseEvent) => !container.current?.contains(e.target as Node) && setOpen(false);
    const escape = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const close = (e?: React.SyntheticEvent) => {
    e?.stopPropagation();
    viaKeyboard.current = false;
    setOpen(false);
  };

  return (
    <div className={`contact-audit-container ${isHome ? "" : "has-home-btn"}`} ref={container}>
      <div
        className={`contact-audit-wrapper ${open ? "is-open" : ""}`}
        ref={wrapper}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => close()}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && close()}
      >
        <button
          type="button"
          className="contact-audit-label"
          aria-expanded={open}
          onClick={(e) => {
            viaKeyboard.current = e.detail === 0; // Enter/Space, not a tap
            setOpen(true);
          }}
        >
          Let&apos;s talk
        </button>
        <div className="contact-audit-options" ref={options}>
          <a href={`mailto:${SOCIALS.email}`} className="btn contact-audit-option">
            <Icon name="mail" />
            <span>E-mail</span>
          </a>
          <a href={SOCIALS.calendly} target="_blank" rel="noopener noreferrer" className="btn contact-audit-option" onClick={() => close()}>
            <Icon name="calendar" />
            <span>Book a call</span>
          </a>
          <button type="button" className="btn btn--icon contact-audit-close" aria-label="Close contact options" onClick={close}>
            <Icon name="x" />
          </button>
        </div>
      </div>
      {!isHome && (
        <Link href="/#journal" className="btn btn--icon" aria-label="Back to the journal" transitionTypes={["nav-back"]}>
          <Icon name="home" />
        </Link>
      )}
    </div>
  );
}
