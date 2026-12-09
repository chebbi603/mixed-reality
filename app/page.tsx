import Link from "next/link";
import { ViewTransition } from "react";
import { SiteShell } from "@/components/SiteShell";
import { HeroScene } from "@/components/HeroScene";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";
import { OPEN_POST, POSTS } from "@/lib/posts";
import { withBasePath } from "@/lib/basePath";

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
            <h1 className="hero-title">
              Human-Computer Interaction for <em className="accent">Mixed Reality</em>
            </h1>
            <p className="hero-value">A course journal for CSC_5IG01_TP at IP Paris, by Mohamed Ayoub Chebbi</p>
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
                <Link
                  key={post.slug}
                  href={`/posts/${post.slug}`}
                  transitionTypes={["nav-forward"]}
                  data-reveal
                  className="card journal-card"
                >
                  {/* Cover and title morph into the article (same names in the post page) */}
                  <ViewTransition name={`cover-${post.slug}`} share={OPEN_POST} default="none">
                    {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
                    <img src={withBasePath(post.cover)} alt="" className="journal-cover" loading="lazy" />
                  </ViewTransition>
                  <div className="journal-text">
                    <ViewTransition name={`title-${post.slug}`} share={OPEN_POST} default="none">
                      <p className="h3">{post.title}</p>
                    </ViewTransition>
                    <p className="text">{post.summary}</p>
                    <span className="link-cta">Read</span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
