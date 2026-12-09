/* eslint-disable @next/next/no-img-element -- static export: there is no image optimizer to hand off to */
import type { Metadata } from "next";
import { PostDate } from "@/components/PostDate";
import { SiteShell } from "@/components/SiteShell";
import { formatPostDate, getPost } from "@/lib/posts";
import { withBasePath } from "@/lib/basePath";

const post = getPost("perceptual-vr");

export const metadata: Metadata = {
  title: `${post.title} | HCI for Mixed Reality`,
  description: post.summary,
};

const COPILOT = "https://doi.org/10.1109/VR59515.2025.00088";
const ADAPTICS = "https://doi.org/10.1145/3613904.3642090";

function Shot({ src, width, height, alt, kicker, caption }: {
  src: string;
  width: number;
  height: number;
  alt: string;
  kicker: string;
  caption: string;
}) {
  return (
    <figure className="post-figure">
      <img src={withBasePath(src)} alt={alt} width={width} height={height} />
      <figcaption>
        <strong>{kicker}</strong> {caption}
      </figcaption>
    </figure>
  );
}

export default function PerceptualVrPost() {
  return (
    <SiteShell>
      <article className="post">
        <header className="post-header">
          <h1 className="post-title">
            A cue that <em className="accent">follows</em>
          </h1>
          <p className="post-lead">
            A headset can speak the next step, and it can touch the air above your palm. Either cue goes stale if it was finished before the scene changed.
          </p>
          <PostDate week={post.week} date={post.date} label={formatPostDate(post.date)} />
        </header>

        <p>
          For this homework I read two papers that bring in a sense other than vision, then keep that sense moving.{" "}
          <a href={COPILOT} target="_blank" rel="noopener noreferrer">
            AdaptiveCoPilot
          </a>{" "}
          speaks a cockpit step when the pilot&apos;s workload rises.{" "}
          <a href={ADAPTICS} target="_blank" rel="noopener noreferrer">
            AdapTics
          </a>{" "}
          lets a designer draw a touch on the bare hand that follows a number in the scene. Here is one scenario from each, and the part I would keep.
        </p>

        <h2>1. The cockpit speaks when the eyes are full</h2>
        <div data-reveal className="post-pair post-stack">
          <Shot
            src="/posts/perceptual-vr/cockpit.jpg"
            width={1600}
            height={900}
            alt="A VR cockpit with a checklist on a floating panel, and callouts for visual, textual and audio guidance, fNIRS at the headset, and a language model choosing the modality."
            kicker="The cockpit."
            caption="The panel is already full. The next step can land as a picture, a line of text, or a spoken cue, chosen from the load at the forehead."
          />
          <Shot
            src="/posts/perceptual-vr/workload.jpg"
            width={1600}
            height={533}
            alt="Three bar charts of time spent in underload, optimal load and overload for memory, attention and perception, comparing baseline, adaptive and random guidance."
            kicker="The result."
            caption="On memory, adaptive is the condition that sits in optimal. Baseline and random sit in overload."
          />
        </div>
        <h3>What happens</h3>
        <p>
          A pilot in a VR cockpit works a preflight while other tasks arrive. The non-visual sense here is hearing. AdaptiveCoPilot reads cognitive load with fNIRS, a band under the headset that watches blood flow at the forehead, across working memory, perception and attention. It also reads what the pilot just did. Rules from a formative study with three expert pilots, plus that live state, go into Phi-3. The model picks the channel (a mark on the panel, a line of text, or a spoken step) and how much of the checklist to give.
        </p>
        <p>
          Wen, Middleton, Ping and their co-authors then ran it with eight licensed pilots, against a baseline and against feedback that switched at random (
          <a href={COPILOT} target="_blank" rel="noopener noreferrer">
            IEEE VR 2025
          </a>
          ).
        </p>
        <h3>Why a fixed cue misses it</h3>
        <p>
          A modern cockpit already fills the eyes. Paper checklists are still the usual guidance, and a voice that always reads the same steps spends the pilot&apos;s hearing whether or not working memory has room. The cue is tied to the procedure. The person can change and the cue will not.
        </p>
        <h3>What I would change</h3>
        <ul>
          <li>
            <strong>Move the step when the load leaves the band.</strong> Speak the next step when working memory or perception is no longer optimal, and put it back on the panel when the load falls. Shorten the checklist in the same moment.
          </li>
          <li>
            <strong>Drive it from the live state.</strong> The three experts set the rules. The model applies them to the fNIRS class and the action just taken. Random switching was the control, and the adaptive condition beat it.
          </li>
          <li>
            <strong>Keep the rule only with the same evidence.</strong> Those eight pilots spent more of the session in an optimal state for working memory and perception, and they finished the preflight in less time.
          </li>
        </ul>

        <h2>2. The touch grows with the scene</h2>
        <div data-reveal className="post-pair post-stack">
          <Shot
            src="/posts/perceptual-vr/heart.png"
            width={1584}
            height={496}
            alt="Three panels: a VR heart beside a heart-rate meter, the AdapTics designer mapping that meter through f of x, and a hand feeling the tacton grow through three levels."
            kicker="The scene."
            caption="The meter goes in. A formula sets the tacton. The palm feels the same heartbeat at three sizes."
          />
          <Shot
            src="/posts/perceptual-vr/designer.jpg"
            width={1200}
            height={675}
            alt="The AdapTics designer: a library of tactons, a canvas with a drawn path, a keyframe editor, a timeline, and a panel for external parameters."
            kicker="The tool."
            caption="The path on the canvas is the touch. The external parameter is what makes that path change while it plays."
          />
        </div>
        <h3>What happens</h3>
        <p>
          The non-visual sense here is contactless touch. An ultrasound board such as the Ultraleap STRATOS Explore focuses a point on the bare palm. Moved quickly, the point feels like a shape, a pulse or a path. Design tools for this hardware bake the pattern. Once it plays, it cannot change.
        </p>
        <p>
          AdapTics, by John, Li and Seifi (
          <a href={ADAPTICS} target="_blank" rel="noopener noreferrer">
            CHI 2024
          </a>
          ), splits the job in two. The Designer is a web tool where a property of the tacton (size, speed, intensity, or the next keyframe) is linked to an outside value with a formula, or the timeline jumps when a condition trips. Game audio already works this way, in FMOD and Wwise. The Engine, written in Rust, with a Unity package, evaluates that link on the hardware while the scene runs. Their picture is a virtual heart. The heart-rate meter sets how large, how strong and how fast the tacton is.
        </p>
        <h3>Why a fixed touch misses it</h3>
        <p>
          Vision never confirms the press of a virtual knob, or how close an obstacle is, for someone who cannot see it. A tacton drawn once is a recording of that confirmation. The knob feels the same at the start of the turn and at the stop. A proximity cue does not grow as the obstacle gets closer. The hand is in the scene. The sensation was finished in the tool.
        </p>
        <h3>What I would change</h3>
        <ul>
          <li>
            <strong>Bind the sensation to a live value.</strong> Size, position, rotation, intensity, modulation and playback speed can take a formula, or the timeline can jump when a threshold is crossed.
          </li>
          <li>
            <strong>Offer it as five choices.</strong> Their design space is how much of the tacton adapts, its timing, where it sits, how it feels, and whether the link is a formula or a condition.
          </li>
          <li>
            <strong>Start from the adaptive tool.</strong> Twelve XR and haptic designers scored it higher on exploration, expressiveness and the Creativity Support Index than the same tool with adaptation removed. The first hour is slower. The heartbeat in the scene is a value that moves, so the touch has to move with it.
          </li>
        </ul>

        <h2>What the two have in common</h2>
        <p>
          In both papers the headset can already play the cue. It plays a recording. AdaptiveCoPilot recomputes which sense carries the next instruction, from the pilot&apos;s workload: person in, channel out. AdapTics recomputes the touch itself, from a number in the scene: scene in, skin out. Hearing covers a cockpit the eyes cannot hold. Touch covers a contact the eyes cannot feel. I would build a second sense the same way. Pick the channel that still has room, bind it to the thing that is changing, and keep the rule only if the person is faster or more accurate with it on.
        </p>

        <footer className="post-sources">
          <h2>Sources</h2>
          <ul>
            <li>
              Wen, S., Middleton, M., Ping, S., Chawla, N. N., Wu, G., Feest, B. S., Nadri, C., Liu, Y., Kaber, D., Zahabi, M., McMahan, R. P., Castelo, S., McKendrick, R., Qian, J., and Silva, C. T. (2025). AdaptiveCoPilot: Design and Testing of a NeuroAdaptive LLM Cockpit Guidance System in both Novice and Expert Pilots. IEEE Conference on Virtual Reality and 3D User Interfaces.{" "}
              <a href={COPILOT} target="_blank" rel="noopener noreferrer">
                doi:10.1109/VR59515.2025.00088
              </a>
              {" · "}
              <a href="https://arxiv.org/abs/2501.04156" target="_blank" rel="noopener noreferrer">
                arXiv
              </a>
              {" · "}
              <a href="https://github.com/ShaoyueWen/AdaptiveCopilot" target="_blank" rel="noopener noreferrer">
                code
              </a>
            </li>
            <li>
              John, K., Li, Y., and Seifi, H. (2024). AdapTics: A Toolkit for Creative Design and Integration of Real-Time Adaptive Mid-Air Ultrasound Tactons. CHI 2024.{" "}
              <a href={ADAPTICS} target="_blank" rel="noopener noreferrer">
                doi:10.1145/3613904.3642090
              </a>
              {" · "}
              <a href="https://arxiv.org/abs/2404.19275" target="_blank" rel="noopener noreferrer">
                arXiv
              </a>
              {" · "}
              <a href="https://github.com/AdaptiveHaptics" target="_blank" rel="noopener noreferrer">
                code
              </a>
            </li>
            <li>The cockpit, the workload chart, the heart-rate figure and the designer screenshot are the figures from those two papers, the same pictures as on the slides.</li>
          </ul>
        </footer>
      </article>
    </SiteShell>
  );
}
