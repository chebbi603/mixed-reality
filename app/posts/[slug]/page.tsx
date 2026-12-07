import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPostBySlug, getPublishedPosts } from "@/lib/posts";
import { SiteShell } from "@/components/SiteShell";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPostBySlug((await params).slug);
  if (!post) return { title: "Not found | Mixed Reality" };
  return { title: `${post.title} | Mixed Reality`, description: post.summary };
}

export default async function PostPage({ params }: Props) {
  const post = getPostBySlug((await params).slug);
  if (!post || post.status !== "published") notFound();

  return (
    <SiteShell>
      <article className="container-x mx-auto w-full max-w-3xl pt-40">
        <header data-reveal className="flex flex-col gap-5 pb-12">
          <Link href="/" className="label link w-fit">
            ← Journal
          </Link>
          <span className="label">
            {post.week} · {post.date}
          </span>
          <h1 className="heading text-[clamp(2.25rem,4.5vw,3.75rem)]">{post.title}</h1>
          <p className="text-lg text-[var(--text-secondary)]">{post.summary}</p>
        </header>

        {post.sections?.map((sec) => (
          <section key={sec.heading} data-reveal className="flex flex-col gap-4 pb-12">
            <h2 className="heading text-2xl">{sec.heading}</h2>
            {sec.paragraphs.map((p, i) => (
              <p key={i} className="text-lg leading-relaxed text-[var(--text-secondary)]">
                {p}
              </p>
            ))}
          </section>
        ))}
      </article>
    </SiteShell>
  );
}
