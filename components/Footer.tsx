const LINKS = [
  { label: "Portfolio", href: "https://chebbimedayoub.com" },
  { label: "GitHub", href: "https://github.com/chebbi603/mixed-reality" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/mohamed-ayoub-chebbi/" },
];

export function Footer() {
  return (
    <footer className="footer">
      <span className="label">© {new Date().getFullYear()} Mohamed Ayoub Chebbi</span>
      <nav className="footer-links">
        {LINKS.map((l) => (
          <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="link-cta">
            {l.label}
          </a>
        ))}
      </nav>
    </footer>
  );
}
