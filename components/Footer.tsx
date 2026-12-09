"use client";

// Port of MAC_Portfolio's Contact footer: pitch + links, credits, then the giant name drifting on scroll.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { SOCIALS } from "@/lib/socials";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const COLUMNS = [
  {
    title: "Connect",
    links: [
      { label: "Email", href: `mailto:${SOCIALS.email}` },
      { label: "LinkedIn", href: SOCIALS.linkedin },
      { label: "Upwork", href: SOCIALS.upwork },
    ],
  },
  {
    title: "Portfolio",
    links: [
      { label: "Website", href: SOCIALS.portfolio },
      { label: "Dribbble", href: SOCIALS.dribbble },
      { label: "GitHub", href: SOCIALS.github },
    ],
  },
];

const LINES = [
  ["AYOUB", "CHEBBI", "MEDAYOUB"],
  ["CHEBBI", "MEDAYOUB", "CHEBBI"],
];

export function Footer() {
  const signature = useRef<HTMLDivElement | null>(null);

  useGSAP(
    () => {
      const scrub = { trigger: signature.current, start: "top 100%", end: "bottom 0%", scrub: true };
      gsap.fromTo(".contact-signature-line-1", { x: 100 }, { x: -100, scrollTrigger: scrub });
      gsap.fromTo(".contact-signature-line-2", { x: -100 }, { x: 100, scrollTrigger: scrub });
    },
    { scope: signature },
  );

  return (
    <footer className="contact">
      <div className="contact-content">
        <div className="contact-pitch">
          <h2 className="h1">
            Let&apos;s build something <em className="accent">intelligent</em>.
          </h2>
          <p className="text contact-tagline">Currently accepting new partners.</p>
        </div>

        <nav className="contact-links" aria-label="Contact and portfolio">
          {COLUMNS.map((col) => (
            <div key={col.title} className="contact-link-column">
              <p className="label">{col.title}</p>
              {col.links.map((l) => (
                <a
                  key={l.label}
                  className="contact-link"
                  href={l.href}
                  {...(l.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                >
                  {l.label}
                </a>
              ))}
            </div>
          ))}
        </nav>
      </div>

      <div className="contact-credits">
        <p className="text-small">Designed &amp; Developed with {"<3"} by Chebbi Mohamed Ayoub</p>
        <p className="text-small">Course journal for CSC_5IG01_TP, IP Paris.</p>
        <p className="text-small">Built with Next.js &amp; GSAP</p>
      </div>

      <div className="contact-signature" ref={signature} aria-hidden="true">
        {LINES.map((words, line) => (
          <div key={line} className={`contact-signature-line contact-signature-line-${line + 1}`}>
            {[...Array(5)].map((_, r) => (
              <span key={r} className="contact-signature-word">
                <span className="contact-signature-faded">{words[0]}</span>
                <span className="contact-signature-highlight">{words[1]}</span>
                <span className="contact-signature-faded">{words[2]}</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </footer>
  );
}
