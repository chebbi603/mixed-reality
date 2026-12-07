import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { HeroScene } from "@/components/HeroScene";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";
import { formatPostDate, POSTS } from "@/lib/posts";

export default function HomePage() {
  return (
    <SiteShell>
      <HeroScene />
      {/* One parent for hero + journal, so the portrait stays docked while the journal scrolls.
          z-10 keeps it above the fixed 3D layer. */}
      <div className="relative z-10 pt-[var(--space-8)]">
        <VrAvatarTracker />

        <section className="hero">
          <div data-reveal className="hero-col">
            <span className="hero-label">CSC_5IG01_TP · IP Paris</span>
            <h1 className="hero-title">
              Human-Computer Interaction for <em className="accent">Mixed Reality</em>
            </h1>
            <p className="hero-value">A course journal by Mohamed Ayoub Chebbi</p>
          </div>
          <div data-reveal className="hero-actions">
            <a href="#journal" className="btn">
              Read the journal
            </a>
            <a href="https://chebbimedayoub.com" target="_blank" rel="noopener noreferrer" className="link-cta">
              Check my portfolio
            </a>
          </div>
        </section>

        <section id="journal" className="section">
          <h2 data-reveal className="section-title">
            Journal
          </h2>
          <div className="journal-body">
            {POSTS.length === 0 ? (
              <div data-reveal className="card">
                <p className="h3">
                  Coming <em className="accent">soon</em>
                </p>
                <p className="text">Lecture notes, lab prototypes and experiments from CSC_5IG01_TP will land here.</p>
              </div>
            ) : (
              POSTS.map((post) => (
                <Link key={post.slug} href={`/posts/${post.slug}`} data-reveal className="card journal-card">
                  <span className="label">
                    {post.label} · {formatPostDate(post.date)}
                  </span>
                  <p className="h3">{post.title}</p>
                  <p className="text">{post.summary}</p>
                  <span className="link-cta">Read</span>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
