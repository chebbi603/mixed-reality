"use client";

import Link from "next/link";
import { withBasePath } from "@/lib/basePath";
import { ScrollProgress } from "./ScrollProgress";

export function Navbar() {
  return (
    <>
      <div className="navbar-radial" aria-hidden="true" />
      <header className="navbar-header">
        <Link href="/" className="header-brand group" aria-label="Mixed Reality Home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={withBasePath("/logo_small.svg")}
            alt="Mohamed Ayoub Chebbi"
            width={40}
            height={26}
            className="h-[26px] w-auto opacity-90 transition-opacity duration-200 group-hover:opacity-100"
          />
          <span className="header-wordmark hidden sm:inline-flex items-baseline gap-1.5">
            <span>
              <span className="wordmark-light">MEDAYOUB</span>
              <span className="wordmark-bold">CHEBBI.</span>
            </span>
            <span className="font-mono text-[11px] tracking-[0.14em] uppercase text-[var(--text-muted)]">
              / MR BLOG
            </span>
          </span>
        </Link>

        <div className="pointer-events-auto flex items-center gap-4">
          <nav className="hidden md:flex items-center gap-6 text-xs uppercase tracking-[0.12em] text-[var(--text-muted)]">
            <Link href="/#journal" className="transition-colors hover:text-[var(--text-primary)]">
              Journal
            </Link>
            <Link href="/#about" className="transition-colors hover:text-[var(--text-primary)]">
              Course
            </Link>
            <a
              href="https://chebbimedayoub.com"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-[var(--text-primary)]"
            >
              Portfolio
            </a>
          </nav>
          <ScrollProgress />
        </div>
      </header>
    </>
  );
}
