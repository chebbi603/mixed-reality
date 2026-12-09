"use client";

// Bottom-right dock (MAC_Portfolio's ContactAudit look, solid, no blur): Portfolio, plus Home off the home page.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SOCIALS } from "@/lib/socials";

// Tabler "home" outline, inlined
const HOME = ["M5 12l-2 0l9 -9l9 9l-2 0", "M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-7", "M9 21v-6a2 2 0 0 1 2 -2h2a2 2 0 0 1 2 2v6"];

export function Dock() {
  const isHome = usePathname() === "/";
  return (
    <nav className="dock" aria-label="Site">
      <a href={SOCIALS.portfolio} target="_blank" rel="noopener noreferrer" className="btn dock-btn">
        Portfolio
      </a>
      {!isHome && (
        <Link href="/#journal" className="btn btn--icon" aria-label="Back to the journal" transitionTypes={["nav-back"]}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {HOME.map((d) => (
              <path key={d} d={d} />
            ))}
          </svg>
        </Link>
      )}
    </nav>
  );
}
