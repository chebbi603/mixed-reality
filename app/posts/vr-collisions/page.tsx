/* eslint-disable @next/next/no-img-element -- static export: there is no image optimizer to hand off to */
import type { Metadata } from "next";
import { ViewTransition } from "react";
import { SiteShell } from "@/components/SiteShell";
import { formatPostDate, getPost, OPEN_POST } from "@/lib/posts";
import { withBasePath } from "@/lib/basePath";

const post = getPost("vr-collisions");

export const metadata: Metadata = {
  title: `${post.title} | HCI for Mixed Reality`,
  description: post.summary,
};

type Box = { x: number; y: number; w: number; h: number };
interface Photo {
  id: string;
  src: string;
  width: number;
  height: number;
}

// The same photo twice: as it happens, then as the wearer would see it with my
// fix — the game everywhere (dimmed here), with the real hazard cut through.
// cover: this pair's first photo is the journal card's cover, so the card morphs into it
// (and the pair skips the scroll reveal, which would hide it from the morph).
function Pair({ photo, alt, fixAlt, caption, fixCaption, cut, tag, cover }: {
  photo: Photo;
  alt: string;
  fixAlt: string;
  caption: string;
  fixCaption: string;
  cut: Box;
  tag: string;
  cover?: boolean;
}) {
  const { id, src, width: W, height: H } = photo;
  return (
    <div data-reveal={cover ? undefined : true} className="post-pair">
      <figure className="post-figure">
        <ViewTransition name={cover ? `cover-${post.slug}` : undefined} share={OPEN_POST} default="none">
          <img src={withBasePath(src)} alt={alt} width={W} height={H} loading={cover ? "eager" : "lazy"} />
        </ViewTransition>
        <figcaption>
          <strong>Today.</strong> {caption}
        </figcaption>
      </figure>
      <figure className="post-figure">
        <div className="shot" role="img" aria-label={fixAlt}>
          <img src={withBasePath(src)} alt="" width={W} height={H} loading="lazy" />
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <mask id={`${id}-cut`}>
              <rect width={W} height={H} fill="white" />
              <rect {...{ x: cut.x, y: cut.y, width: cut.w, height: cut.h }} rx="16" fill="black" />
            </mask>
            <rect width={W} height={H} className="shot-dim" mask={`url(#${id}-cut)`} />
            <rect {...{ x: cut.x, y: cut.y, width: cut.w, height: cut.h }} rx="16" className="shot-window" />
          </svg>
          <span className="shot-tag" style={{ left: `${(cut.x / W) * 100}%`, top: `${(cut.y / H) * 100}%` }}>
            {tag}
          </span>
        </div>
        <figcaption>
          <strong>With my fix.</strong> {fixCaption}
        </figcaption>
      </figure>
    </div>
  );
}

export default function VrCollisionsPost() {
  return (
    <SiteShell>
      <article className="post">
        <header className="post-header">
          <ViewTransition name={`title-${post.slug}`} share={OPEN_POST} default="none">
            <h1 className="post-title">
              Shut out of the <em className="accent">room</em>
            </h1>
          </ViewTransition>
          <p className="post-lead">
            A headset covers your eyes and your ears. The game asks for full arm swings and quick side steps. The room stays exactly where it was.
          </p>
          <time className="post-date" dateTime={post.date}>
            {formatPostDate(post.date)}
          </time>
        </header>

        <p>
          I play Beat Saber, and that is where I feel this most. For this TP I watched{" "}
          <a href="https://www.youtube.com/watch?v=YrGYgWdDTIU" target="_blank" rel="noopener noreferrer">
            Spotlight TV&apos;s VR Fails
          </a>
          . Almost every clip is one of two accidents: the player hits a person, or the player hits the room. Here is one scenario of each, and how I would design it out.
        </p>

        <h2>1. Someone walks into the swing</h2>
        <Pair
          photo={{ id: "reach", src: "/posts/vr-collisions/reach.jpg", width: 1600, height: 900 }}
          alt="Two young women sit on a bed. The one wearing a VR headset reaches out, her hand a few centimetres from her friend's face."
          caption="Her hand is already where her friend's face is. Nothing in the headset says so."
          fixAlt="The same photo as the wearer would see it with my fix: the game everywhere, except a window onto the real room around the friend, labelled Passthrough, within reach."
          fixCaption="The friend is within arm's reach, so a passthrough window opens on her."
          cut={{ x: 180, y: 200, w: 590, h: 690 }}
          tag="Passthrough · within reach"
          cover
        />
        <h3>What happens</h3>
        <p>
          A friend, a sibling or a kid comes over to see what you are doing. They stop within arm&apos;s reach, because from the outside a person in a headset looks still. Then the song asks for a wide swing.
        </p>
        <h3>Why the headset misses it</h3>
        <p>
          The guardian watches me against a boundary I drew before playing. Someone stepping into my space crosses nothing, so nothing fires. Newer headsets can outline people who come close, but that outline is for me only and says nothing about how close the swing is. The person in the room gets no signal at all.
        </p>
        <h3>What I would change</h3>
        <ul>
          <li>
            <strong>Warn by time to contact.</strong> Far away, a faint outline. Within arm&apos;s reach, a passthrough window opens on them. A swing about to land pauses the song.
          </li>
          <li>
            <strong>Warn the other person too.</strong> A ring of light on the floor around the play area, or a light on the headset, says someone is playing and to stay out.
          </li>
        </ul>

        <h2>2. A dodge sends me into the TV</h2>
        <Pair
          photo={{ id: "tv", src: "/posts/vr-collisions/tv.jpg", width: 1600, height: 1065 }}
          alt="A boy in a VR headset stands in a living room, a TV on a cabinet an arm's length away from him."
          caption="The TV is one side step away, and the game has no idea it exists."
          fixAlt="The same photo as the wearer would see it with my fix: the game everywhere, except the TV cut through it, labelled TV, 0.4 seconds, buzz."
          fixCaption="At this speed he reaches the TV in 0.4 s, so it shows through the game and the controller buzzes."
          cut={{ x: 140, y: 250, w: 680, h: 470 }}
          tag="TV · 0.4 s · buzz"
        />
        <h3>What happens</h3>
        <p>
          Beat Saber sends walls at you and you step sideways to dodge them. In a living room, that step heads for the TV, a shelf or a real wall. The game drew the wall I had to avoid. It never drew the TV.
        </p>
        <h3>Why the headset misses it</h3>
        <p>
          The boundary grid fades in by distance to the line, not by speed. A fast dodge covers the last half-metre before the grid is visible, and a picture is a slow warning in the middle of a song.
        </p>
        <h3>What I would change</h3>
        <ul>
          <li>
            <strong>Warn on time, not distance.</strong> If my speed puts my hand or head on the TV in under half a second, the controller buzzes now, while I can still plant my foot.
          </li>
          <li>
            <strong>Show the real object.</strong> The TV appears through the game exactly where it stands, instead of a grid.
          </li>
          <li>
            <strong>Keep big moves in the middle.</strong> If I am already near an edge, the next wall sends me back toward the centre. Simeone, Velloso and Gellersen push this further with substitutional reality: virtual objects placed where real ones already are, so the game keeps the shape of the room (
            <a href="https://doi.org/10.1145/2702123.2702389" target="_blank" rel="noopener noreferrer">
              CHI 2015
            </a>
            ).
          </li>
        </ul>

        <h2>What the two have in common</h2>
        <p>
          In both cases the headset knows where I am, but tells me too late, and tells only me. The fixes are one idea applied twice: warn by time to contact instead of distance, show the real thing instead of a grid, and give the people outside the headset a signal of their own.
        </p>

        <footer className="post-sources">
          <h2>Sources</h2>
          <ul>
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
            <li>
              Photos on Unsplash by{" "}
              <a href="https://unsplash.com/photos/3G0fj1q1umI" target="_blank" rel="noopener noreferrer">
                Vitaly Gariev
              </a>{" "}
              and{" "}
              <a href="https://unsplash.com/photos/OO4WjcjR9_g" target="_blank" rel="noopener noreferrer">
                Jessica Lewis
              </a>
              .
            </li>
          </ul>
        </footer>
      </article>
    </SiteShell>
  );
}
