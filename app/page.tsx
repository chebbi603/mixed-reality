import Link from "next/link";
import { HeroScene } from "@/components/HeroScene";
import { SiteShell } from "@/components/SiteShell";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";
import { postsByWeek } from "@/lib/posts";
import { SOCIALS } from "@/lib/socials";
import { withBasePath } from "@/lib/basePath";

export default function HomePage() {
  return (
    <SiteShell>
      <HeroScene />
      {/* One parent for hero + journal, so the portrait stays docked while the journal scrolls. */}
      <div className="home">
        {/* A full screen with small type around the portrait: the title's halves read as one line */}
        <header className="hero">
          <h1 data-reveal className="hero-title">
            <span>
              Human-Computer
              <br />
              Interaction
            </span>{" "}
            <span>
              for
              <br />
              <em className="accent">Mixed Reality</em>
            </span>
          </h1>
          <div data-reveal className="hero-about">
            <p className="label">Course journal</p>
            <p>
              CSC_5IG01_TP at IP Paris, by Mohamed Ayoub Chebbi. <a href="#journal">Read the journal</a> or{" "}
              <a href={SOCIALS.portfolio} target="_blank" rel="noopener noreferrer">
                check my portfolio
              </a>
            </p>
          </div>
        </header>
        <VrAvatarTracker />

        <section id="journal" className="journal" tabIndex={-1}>
          <h2 data-reveal className="journal-title">
            Journal
          </h2>
          {postsByWeek().map((post) => (
            <Link
              key={post.slug}
              href={`/posts/${post.slug}`}
              data-reveal
              className="journal-entry"
              data-cursor="custom"
              data-cursor-text="READ POST"
              data-cursor-icon="arrow-up-right"
            >
              <div className="journal-media">
                {/* eslint-disable-next-line @next/next/no-img-element -- static export, no image optimizer */}
                <img src={withBasePath(post.cover)} alt="" width={1600} height={900} loading="lazy" />
              </div>
              <div className="journal-text">
                <p className="label">Week {post.week}</p>
                <h3>{post.title}</h3>
                <p>{post.summary}</p>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </SiteShell>
  );
}
