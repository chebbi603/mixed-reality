import Link from "next/link";
import { BLOG_POSTS } from "@/lib/posts";
import { SiteShell } from "@/components/SiteShell";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";

export default function HomePage() {
  return (
    <SiteShell>
      {/* One parent for hero + journal, so the portrait stays docked while the journal scrolls */}
      <div className="pt-[max(6.5rem,13svh)]">
        <VrAvatarTracker />

        <section className="container-x flex flex-col items-center gap-6 pt-10 pb-[22svh] text-center">
          <div data-reveal className="flex flex-col items-center gap-4">
            <span className="label">CSC_5IG01_TP · IP Paris</span>
            <h1 className="heading max-w-[20ch] text-[clamp(2.25rem,5vw,4.25rem)] uppercase">
              Human-Computer Interaction for <em className="accent normal-case">Mixed Reality</em>
            </h1>
          </div>
          <div data-reveal className="flex flex-wrap justify-center gap-3">
            <a href="#journal" className="btn">
              Read the journal
            </a>
            <a href="https://chebbimedayoub.com" target="_blank" rel="noopener noreferrer" className="btn btn--ghost">
              Check my portfolio ↗
            </a>
          </div>
        </section>

        <section id="journal" className="container-x mx-auto w-full max-w-4xl scroll-mt-24">
          <h2 data-reveal className="label mb-6">
            Journal
          </h2>
          <ul>
            {BLOG_POSTS.map((post) => {
              const row = (
                <>
                  <span className="label w-20 shrink-0">{post.week}</span>
                  <span className="heading row-title flex-1 text-xl">{post.title}</span>
                  <span className="text-sm text-[var(--text-muted)]">{post.date}</span>
                </>
              );
              return (
                <li key={post.slug} data-reveal className="border-t border-[var(--border)]">
                  {post.status === "published" ? (
                    <Link
                      href={`/posts/${post.slug}/`}
                      className="row"
                      data-cursor="custom"
                      data-cursor-text="Read"
                      data-cursor-icon="true"
                    >
                      {row}
                    </Link>
                  ) : (
                    <div className="row opacity-40">{row}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </SiteShell>
  );
}
