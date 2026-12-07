import Link from "next/link";
import { IconArrowUpRight } from "@tabler/icons-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-[var(--border)] mt-16">
      <div className="section pb-0">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12">
          <div className="flex flex-col gap-3 max-w-md">
            <span className="label">Virtual &amp; Mixed Reality Class Blog</span>
            <h2 className="h2">
              Interfaces you <em className="accent">step into.</em>
            </h2>
            <p className="text-small">
              Course notes, spatial UI studies, and VR prototypes documented in the open throughout
              the M1 Interaction, Graphics &amp; Design programme at IP Paris.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-12 sm:gap-16">
            <div className="flex flex-col gap-3">
              <span className="label">Index</span>
              <Link href="/#hero" className="text-sm text-[var(--text-primary)] hover:opacity-75">
                Spatial Avatar
              </Link>
              <Link href="/#journal" className="text-sm text-[var(--text-primary)] hover:opacity-75">
                Journal Entries
              </Link>
              <Link href="/#about" className="text-sm text-[var(--text-primary)] hover:opacity-75">
                Course Scope
              </Link>
            </div>

            <div className="flex flex-col gap-3">
              <span className="label">Elsewhere</span>
              <a
                href="https://chebbimedayoub.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[var(--text-primary)] hover:opacity-75"
              >
                Portfolio <IconArrowUpRight size={14} stroke={1.5} />
              </a>
              <a
                href="https://github.com/chebbi603/mixed-reality"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[var(--text-primary)] hover:opacity-75"
              >
                GitHub Repo <IconArrowUpRight size={14} stroke={1.5} />
              </a>
              <a
                href="https://www.linkedin.com/in/mohamed-ayoub-chebbi/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm text-[var(--text-primary)] hover:opacity-75"
              >
                LinkedIn <IconArrowUpRight size={14} stroke={1.5} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 text-xs text-[var(--text-faint)]">
          <span>© {new Date().getFullYear()} Mohamed Ayoub Chebbi · IP Paris</span>
          <span className="font-mono uppercase tracking-[0.12em]">
            Inspired by chebbimedayoub.com · Static Next.js + GitHub Pages
          </span>
        </div>

        <div className="footer-signature" aria-hidden="true">
          <div className="footer-signature-line">MIXED REALITY</div>
        </div>
      </div>
    </footer>
  );
}
