import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import {
  BystanderFix,
  BystanderRisk,
  BystanderSetup,
  DodgeFix,
  DodgeRisk,
  DodgeSetup,
} from "@/components/CollisionDiagrams";
import { formatPostDate, getPost } from "@/lib/posts";

const post = getPost("vr-collisions");

export const metadata: Metadata = {
  title: `${post.title} | HCI for Mixed Reality`,
  description: post.summary,
};

function Frame({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <figure className="story-frame">
      {children}
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

export default function VrCollisionsPost() {
  return (
    <SiteShell>
      <article className="post">
        <header data-reveal className="post-header">
          <Link href="/#journal" className="label post-back">
            ← Journal
          </Link>
          <span className="label">
            {post.label} · {formatPostDate(post.date)}
          </span>
          <h1 className="post-title">
            Shut out of the <em className="accent">room</em>
          </h1>
          <p className="post-lead">
            A headset covers your eyes and your ears. Beat Saber then asks for a full arm swing and a step to the side. The room stays where it was.
          </p>
        </header>

        <section data-reveal className="post-block">
          <p>
            I play it. Wide swings, walls that force a dodge, a play area smaller than the song. I have had a close call mid-song, and I will write that session in once I have the moment straight. For this note I watched{" "}
            <a href="https://www.youtube.com/watch?v=YrGYgWdDTIU" target="_blank" rel="noopener noreferrer">
              Spotlight TV&apos;s VR Fails
            </a>{" "}
            and took two collisions that Beat Saber sets up on its own. One is another person walking into the swing. The other is me stepping into the furniture.
          </p>
          <p>
            Before a song, the headset asks you to draw a boundary on the floor. That boundary is the guardian. It misses these two in different ways. Each storyboard below is the same room from above: the setup, the hit, then that moment with the change I would make. Dashed blue is the guardian. Red is the impact.
          </p>
        </section>

        <section data-reveal className="post-block">
          <h2>A person walks into the swing</h2>
          <p>
            A saber swing crosses the space at your side and behind your shoulder. Someone else in the room can walk into that arc: a friend, a kid, anyone who does not know the song is still going. You are watching blocks. They are watching a person in a headset. The swing is already on its way.
          </p>
          <p>
            The guardian stores one rectangle from setup. A body that steps inside it never crosses a line, so nothing fires. Quest Space Sense and Vision Pro&apos;s breakthrough already draw an outline when a person gets close. The outline names them and stops there. It never says how soon the saber arrives, and the person outside still has no signal.
          </p>
          <div className="storyboard">
            <Frame caption="Mid-song, swings wide, bystander outside">
              <BystanderSetup />
            </Frame>
            <Frame caption="They step into the backhand">
              <BystanderRisk />
            </Frame>
            <Frame caption="Outline, passthrough, pause, and a ring they can see">
              <BystanderFix />
            </Frame>
          </div>
          <p>
            I would grade what I see by time to contact, and give the other person something they can read without a headset.
          </p>
          <p>
            While they are still a step away, the game draws a faint outline where they stand. Once they enter the swing radius, a passthrough patch opens on that spot and the real room shows through the blocks. If the saber is about to meet them, the song pauses and both controllers buzz.
          </p>
          <p>
            On their side, a ring of light sits on the floor along the play-area edge, bright enough to mean stay out. In a bright room a small lamp on the headset carries the same message. They can still choose to step back. A warning only I can see never gives them that choice.
          </p>
        </section>

        <section data-reveal className="post-block">
          <h2>A wall sends me into the TV</h2>
          <p>
            Walls in Beat Saber come straight at you, and you sidestep. In a small play area that step aims at a television, a shelf, or the real wall. The wall in the game is something you have to avoid. The thing you hit is the object the game never drew.
          </p>
          <p>
            The guardian grid fades in by distance to the line. Speed is ignored. A fast dodge covers the last half-metre before the grid is any use, and the grid is only a picture. It is also easy to turn off. With it off, a fast song has no warning at all.
          </p>
          <div className="storyboard">
            <Frame caption="A wall forces a dodge toward the TV">
              <DodgeSetup />
            </Frame>
            <Frame caption="Momentum crosses the line before the grid appears">
              <DodgeRisk />
            </Frame>
            <Frame caption="Warn from where you will be, and send the next wall back">
              <DodgeFix />
            </Frame>
          </div>
          <p>
            I would trigger the warning on time. If my speed puts a hand or my head on the TV in under half a second, the controller buzzes now, with a short tone, while I can still plant a foot. The picture marks where I am about to be.
          </p>
          <p>
            I would also change what the song asks for. Hard patterns stay in the middle of the play area. If I am already near the right edge, the next wall sends me back toward the middle. A surface I am invited to lean on appears only where a real object already is. Simeone, Velloso and Gellersen call that substitutional reality: each physical thing around you is paired with a virtual one, so the world you see keeps the shape of the room you can actually touch (
            <a href="https://doi.org/10.1145/2702123.2702389" target="_blank" rel="noopener noreferrer">
              CHI 2015
            </a>
            ).
          </p>
        </section>

        <section data-reveal className="post-block">
          <h2>Sources</h2>
          <ul className="post-sources">
            <li>
              Spotlight TV.{" "}
              <a href="https://www.youtube.com/watch?v=YrGYgWdDTIU" target="_blank" rel="noopener noreferrer">
                VR Fails
              </a>
              . YouTube.
            </li>
            <li>
              Simeone, A. L., Velloso, E., and Gellersen, H. (2015). Substitutional Reality: Using the Physical Environment to Design Virtual Reality Experiences. CHI 2015.{" "}
              <a href="https://doi.org/10.1145/2702123.2702389" target="_blank" rel="noopener noreferrer">
                doi:10.1145/2702123.2702389
              </a>
            </li>
          </ul>
        </section>
      </article>
    </SiteShell>
  );
}
