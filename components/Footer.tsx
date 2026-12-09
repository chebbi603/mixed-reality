"use client";

// The CHEBBI / MEDAYOUB signature from MAC_Portfolio's Contact footer, on its own.
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LINES = [
  ["AYOUB", "CHEBBI", "MEDAYOUB"], // CHEBBI highlighted
  ["CHEBBI", "MEDAYOUB", "CHEBBI"], // MEDAYOUB highlighted
];

export function Footer() {
  const signatureRef = useRef<HTMLElement | null>(null);

  useGSAP(
    () => {
      // Lines drift apart as you scroll. end "max": the footer is the last thing on the page,
      // so the portfolio's "bottom 0%" would never be reached and most of the drift would be lost.
      const scrollTrigger = () => ({ trigger: signatureRef.current, start: "top 100%", end: "max", scrub: true });
      gsap.fromTo(".contact-signature-line-1", { x: 100 }, { x: -100, ease: "none", scrollTrigger: scrollTrigger() });
      gsap.fromTo(".contact-signature-line-2", { x: -100 }, { x: 100, ease: "none", scrollTrigger: scrollTrigger() });
    },
    { scope: signatureRef },
  );

  return (
    <footer className="contact-signature" ref={signatureRef}>
      <span className="sr-only">© Mohamed Ayoub Chebbi</span>
      {LINES.map(([a, b, c], line) => (
        <div key={line} className={`contact-signature-line contact-signature-line-${line + 1}`} aria-hidden="true">
          {[...Array(5)].map((_, r) => (
            <span key={r} className="contact-signature-word">
              <span className="contact-signature-faded">{a}</span>
              <span className="contact-signature-highlight">{b}</span>
              <span className="contact-signature-faded">{c}</span>
            </span>
          ))}
        </div>
      ))}
    </footer>
  );
}
