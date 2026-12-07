import Link from "next/link";
import { BLOG_POSTS } from "@/lib/posts";
import { SiteShell } from "@/components/SiteShell";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";

export default function HomePage() {
  return (
    <SiteShell>
      <section className="container-x flex min-h-[100svh] flex-col items-center justify-center gap-10 pt-24 text-center">
        <div data-reveal>
          <VrAvatarTracker />
        </div>
        <div data-reveal className="flex flex-col items-center gap-3">
          <h1 className="heading text-[clamp(2.5rem,6vw,5rem)] uppercase">Mixed Reality</h1>
          <p className="text-[var(--text-muted)]">
            A course journal · M1 Interaction, Graphics &amp; Design, IP Paris
          </p>
        </div>
      </section>

      <section className="container-x mx-auto w-full max-w-4xl pt-24">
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
                  <Link href={`/posts/${post.slug}/`} className="row">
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
    </SiteShell>
  );
}
