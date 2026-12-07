const LINKS = [
  { label: "Portfolio", href: "https://chebbimedayoub.com" },
  { label: "GitHub", href: "https://github.com/chebbi603/mixed-reality" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mohamed-ayoub-chebbi/" },
];

export function Footer() {
  return (
    <footer className="container-x mt-32 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border)] py-8 text-sm text-[var(--text-muted)]">
      <span>© {new Date().getFullYear()} Mohamed Ayoub Chebbi</span>
      <nav className="flex gap-6">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link">
            {l.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
