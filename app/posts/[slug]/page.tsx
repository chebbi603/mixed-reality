import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft } from "@tabler/icons-react";
import { getPostBySlug, getPublishedPosts } from "@/lib/posts";
import { SiteShell } from "@/components/SiteShell";

export function generateStaticParams() {
  return getPublishedPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: "Entry Not Found | Mixed Reality" };
  return {
    title: `${post.title} | Mixed Reality`,
    description: post.summary,
  };
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post || post.status !== "published") {
    notFound();
  }

  return (
    <SiteShell>
      <article className="section pt-32 max-w-4xl">
        <Link
          href="/#journal"
          className="inline-flex items-center gap-2 label hover:text-[var(--text-primary)] transition-colors mb-10"
        >
          <IconArrowLeft size={15} stroke={1.6} />
          <span>Back to journal</span>
        </Link>

        <header className="flex flex-col gap-5 pb-10 border-b border-[var(--border)]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge">{post.week}</span>
            <span className="label">{post.category}</span>
            <span className="font-mono text-xs text-[var(--text-muted)]">
              {post.date} · {post.readTime}
            </span>
          </div>

          <h1 className="h1">{post.title}</h1>
          <p className="lead">{post.summary}</p>

          <div className="flex flex-wrap gap-2 pt-1">
            {post.tags.map((tag) => (
              <span key={tag} className="badge badge--muted">
                {tag}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-12 flex flex-col gap-12">
          {post.sections?.map((sec) => (
            <section key={sec.heading} className="flex flex-col gap-4">
              <h2 className="h2">{sec.heading}</h2>
              {sec.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="lead">
                  {paragraph}
                </p>
              ))}
            </section>
          ))}
        </div>

        <div className="mt-16 pt-8 border-t border-[var(--border-subtle)] flex items-center justify-between">
          <Link href="/" className="link-cta text-sm">
            ← Return to spatial avatar
          </Link>
          <a
            href="https://chebbimedayoub.com"
            target="_blank"
            rel="noopener noreferrer"
            className="label hover:text-[var(--text-primary)] transition-colors"
          >
            chebbimedayoub.com
          </a>
        </div>
      </article>
    </SiteShell>
  );
}
