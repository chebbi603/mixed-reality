import { SiteShell } from "@/components/SiteShell";
import { HeroScene } from "@/components/HeroScene";
import { VrAvatarTracker } from "@/components/VrAvatarTracker";

export default function HomePage() {
  return (
    <SiteShell>
      <HeroScene />
      {/* One parent for hero + journal, so the portrait stays docked while the journal scrolls.
          z-10 keeps it above the fixed 3D layer. */}
      <div className="relative z-10 pt-[max(6.5rem,13svh)]">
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
          <div data-reveal className="flex flex-col gap-3 border-t border-[var(--border)] py-14">
            <p className="heading text-[clamp(2rem,4vw,3rem)]">
              Coming <em className="accent">soon</em>
            </p>
            <p className="text-[var(--text-muted)]">
              Lecture notes, lab prototypes and experiments from CSC_5IG01_TP will land here.
            </p>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
