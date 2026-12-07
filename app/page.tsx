export default function Home() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-6 py-24 font-sans">
      <p className="font-mono text-xs uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        VR Class Blog
      </p>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
        Mixed Reality
      </h1>
      <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
        Course journal, prototypes, and experiments for my Virtual &amp; Mixed
        Reality class.
      </p>
      <section className="mt-12 border-t border-zinc-200 pt-8 dark:border-zinc-800">
        <h2 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
          Posts
        </h2>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Nothing here yet — first entries coming soon.
        </p>
      </section>
    </main>
  );
}
