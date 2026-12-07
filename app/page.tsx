import Link from "next/link";
import { IconArrowUpRight, IconQuote } from "@tabler/icons-react";
import { BLOG_POSTS } from "@/lib/posts";
import { SiteShell } from "@/components/SiteShell";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";

export default function HomePage() {
  const published = BLOG_POSTS.filter((p) => p.status === "published");
  const upcoming = BLOG_POSTS.filter((p) => p.status === "upcoming");

  return (
    <SiteShell>
      {/* Editorial Full-Viewport Hero with Continuous Cursor-Tracking VR Avatar */}
      <section
        id="hero"
        className="relative flex min-h-[100svh] w-full flex-col justify-between px-[var(--gutter)] pt-24 pb-10 max-w-[var(--container-max-width)] mx-auto"
      >
        {/* Top spacer for fixed navbar balance */}
        <div className="flex items-center justify-center pt-1">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
            IP Paris · M1 Interaction, Graphics &amp; Design
          </span>
        </div>

        {/* Centerpiece: Split Editorial Headline + Cursor-Tracking VR Portrait */}
        <div className="my-auto py-8 grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] items-center gap-8 lg:gap-10">
          <div className="flex flex-col items-start gap-4 text-left order-2 lg:order-1">
            <span className="badge">VR &amp; Mixed Reality</span>
            <h1 className="font-heading text-[clamp(2.2rem,3.6vw,3.4rem)] tracking-[-0.01em] uppercase text-[var(--text-primary)]">
              Mixed Reality
              <br />
              <span className="text-[var(--text-muted)]">Course Journal</span>
            </h1>
            <p className="text-small max-w-[34ch]">
              Move your cursor anywhere on the screen — my spatial avatar continuously tracks your
              gaze across a 5×5 multi-angle sprite field.
            </p>
          </div>

          <div className="order-1 lg:order-2 flex justify-center">
            <VrAvatarTracker />
          </div>

          <div className="flex flex-col items-start lg:items-end gap-4 text-left lg:text-right order-3">
            <span className="label">Spatial Computing Log</span>
            <p className="font-heading text-[clamp(2.1rem,3.4vw,3.2rem)] leading-[1.05] text-[var(--text-primary)]">
              INTERFACES
              <br />
              YOU <em className="accent font-normal text-[1.12em]">Step Into</em>
            </p>
            <div className="flex items-center gap-5 pt-1">
              <Link href="/#journal" className="link-cta text-sm">
                Read the journal
              </Link>
              <a
                href="https://chebbimedayoub.com"
                target="_blank"
                rel="noopener noreferrer"
                className="link-cta text-sm text-[var(--text-secondary)]"
              >
                Main portfolio
              </a>
            </div>
          </div>
        </div>

        {/* Bottom 4-column editorial metadata bar (inspired by MAC_Portfolio Hero) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-6 border-t border-[var(--border-subtle)]">
          <div className="flex flex-col gap-1.5">
            <span className="label">Author</span>
            <p className="text-small text-[var(--text-primary)]">
              Mohamed Ayoub Chebbi —{" "}
              <a
                href="https://chebbimedayoub.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hero-cta"
              >
                Design Engineer
              </a>
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="label">Programme</span>
            <p className="text-small">
              M1 Interaction, Graphics &amp; Design · Institut Polytechnique de Paris
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="label">Focus</span>
            <p className="text-small">
              Spatial interaction, stereopsis, presence &amp;{" "}
              <em className="accent text-[var(--text-primary)]">Human-Centered</em> XR
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <span className="label">Status</span>
            <p className="text-small text-[var(--text-primary)]">
              {published.length} published · {upcoming.length} upcoming modules
            </p>
          </div>
        </div>
      </section>

      {/* Journal Section */}
      <section id="journal" className="section">
        <h2 className="section-title">
          Journal <em className="accent">Entries</em>
        </h2>

        {/* Published Entries */}
        <div className="group-head">
          <span className="label text-[var(--text-primary)]">Published</span>
          <span className="font-mono text-xs text-[var(--text-faint)]">
            {String(published.length).padStart(2, "0")}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-6 mb-16">
          {published.map((post) => (
            <Link
              key={post.slug}
              href={`/posts/${post.slug}/`}
              className="card card--interactive group w-full"
              data-cursor="custom"
              data-cursor-text="Read entry"
              data-cursor-icon="true"
            >
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="badge">{post.week}</span>
                  <span className="label">{post.category}</span>
                </div>
                <span className="font-mono text-xs text-[var(--text-muted)]">
                  {post.date} · {post.readTime}
                </span>
              </div>

              <div className="flex w-full flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="flex flex-col gap-3 max-w-3xl">
                  <h3 className="h2 transition-opacity group-hover:opacity-90">
                    {post.title}
                  </h3>
                  <p className="lead">{post.summary}</p>
                </div>

                <span className="inline-flex items-center gap-1.5 font-heading text-sm text-[var(--text-primary)] shrink-0">
                  Open entry
                  <IconArrowUpRight
                    size={18}
                    stroke={1.5}
                    className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {post.tags.map((tag) => (
                  <span key={tag} className="badge badge--muted">
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>

        {/* Upcoming Course Modules */}
        <div className="group-head">
          <span className="label text-[var(--text-primary)]">Upcoming Modules</span>
          <span className="font-mono text-xs text-[var(--text-faint)]">
            {String(upcoming.length).padStart(2, "0")}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {upcoming.map((post) => (
            <article key={post.slug} className="card opacity-85">
              <div className="flex w-full items-center justify-between gap-2">
                <span className="badge badge--muted">{post.week}</span>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--text-faint)]">
                  {post.category}
                </span>
              </div>

              <h3 className="h3">{post.title}</h3>
              <p className="text-small">{post.summary}</p>

              <div className="mt-auto flex flex-wrap gap-2 pt-3">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-mono text-[11px] text-[var(--text-faint)] uppercase tracking-[0.08em]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* About / Course Scope Section (inspired by MAC_Portfolio AboutMe) */}
      <section id="about" className="section border-t border-[var(--border-subtle)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start py-6">
          <div className="flex flex-col items-start gap-6">
            <IconQuote size={24} stroke={1.5} className="text-[var(--text-primary)]" />
            <p className="h1">
              Designing spatial interfaces that feel <em className="accent">natural</em> before they
              feel futuristic.
            </p>
          </div>

          <div className="flex flex-col items-start gap-6">
            <span className="label">About this blog</span>
            <div className="flex flex-col gap-4 lead">
              <p>
                I&apos;m Mohamed Ayoub Chebbi — a Design Engineer for human-centered AI products
                (ex Forward Deployed Engineer at BMW Group), currently in the M1 Interaction,
                Graphics &amp; Design programme at IP Paris.
              </p>
              <p>
                This blog is my living lab notebook for Virtual &amp; Mixed Reality: weekly
                critiques, spatial interaction prototypes, optics and latency experiments, and
                interactive demos built straight into the browser.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <a
                href="https://chebbimedayoub.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn"
              >
                Visit chebbimedayoub.com
                <IconArrowUpRight size={17} stroke={1.5} />
              </a>
              <a
                href="https://github.com/chebbi603/mixed-reality"
                target="_blank"
                rel="noopener noreferrer"
                className="link-cta text-sm"
              >
                Inspect repository
              </a>
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
