"use client";

// Flow boards for the "Shut out of the room" post (TP 01): each scenario as it
// works today, then with the change I would make.
import {
  IconArrowBackUp,
  IconBell,
  IconCircleDashed,
  IconClock,
  IconDeviceTv,
  IconEye,
  IconGridDots,
  IconPlayerPause,
  IconRun,
  IconShieldQuestion,
  IconSwords,
  IconUserExclamation,
  IconWalk,
  IconWall,
  IconWindow,
} from "@tabler/icons-react";
import { Board, Box, Diamond, Line, Note } from "./Board";

/* ---------- Scenario 1: someone walks into the swing ---------- */

export const BystanderToday = () => (
  <Board
    tag="Today"
    label="Mid-song, a friend walks in. The guardian checks whether the player crossed its line. They did not, so no warning fires and the swing hits the friend."
    caption="The guardian only asks whether I crossed its line. Someone walking in crosses nothing, so the swing lands without a warning."
    routes={{ a: "M60 130 H170", b: "M170 130 H285", c: "M285 130 V210 H355" }}
    script={(f) => {
      f.light(null);
      f.start(60, 130);
      f.travel("a");
      f.travel("b");
      f.shake("check");
      f.light("no");
      f.travel("c");
      f.pop("hit");
      f.hold(1.6);
    }}
  >
    <Line points={[[102, 130], [128, 130]]} />
    <Line points={[[212, 130], [241, 130]]} />
    <Line points={[[285, 86], [285, 50], [315, 50]]} dashed />
    <Line points={[[285, 174], [285, 210], [315, 210]]} branch="no" />
    <Note x={297} y={68} anchor="start">yes</Note>
    <Note x={297} y={192} anchor="start">no</Note>
    <Box x={60} y={130} type="note" icon={IconSwords} label="Mid-song" />
    <Box x={170} y={130} type="process" icon={IconWalk} label="Walks in" />
    <Diamond id="check" x={285} y={130} icon={IconShieldQuestion} label="Crossed?" />
    <Box x={355} y={50} w={80} type="note" icon={IconBell} label="Warning" outline />
    <Box id="hit" x={355} y={210} w={80} type="danger" icon={IconUserExclamation} label="Hit" />
  </Board>
);

export const BystanderFix = () => (
  <Board
    tag="With my fix"
    label="A friend walks in. The headset asks how soon the saber reaches them. Far away: an outline. Near: a passthrough window. Now: the song pauses. A ring on the floor warns the friend too."
    caption="The headset grades by how soon the saber reaches them: far draws an outline, near opens passthrough, now pauses the song. A floor ring tells them to stay out."
    routes={{ in: "M60 130 H175", far: "M175 130 V50 H330", near: "M175 130 H330", now: "M175 130 V210 H330" }}
    script={(f) => {
      for (const [branch, node] of [["far", "outline"], ["near", "window"], ["now", "pause"]]) {
        f.light(null);
        f.start(60, 130);
        f.travel("in");
        f.light(branch);
        f.travel(branch);
        f.pop(node);
        f.hold(1);
      }
    }}
  >
    <Line points={[[102, 130], [131, 130]]} />
    <Line points={[[175, 86], [175, 50], [282, 50]]} branch="far" />
    <Line points={[[219, 130], [282, 130]]} branch="near" />
    <Line points={[[175, 174], [175, 210], [282, 210]]} branch="now" />
    <Line points={[[60, 158], [60, 182]]} dashed />
    <Note x={228} y={40}>far</Note>
    <Note x={250} y={120}>near</Note>
    <Note x={228} y={200}>now</Note>
    <Note x={72} y={174} anchor="start">they see</Note>
    <Box x={60} y={130} type="process" icon={IconWalk} label="Walks in" />
    <Box x={60} y={210} type="note" icon={IconCircleDashed} label="Floor ring" w={88} />
    <Diamond x={175} y={130} icon={IconClock} label="How soon?" />
    <Box id="outline" x={330} y={50} w={96} type="process" icon={IconEye} label="Outline" />
    <Box id="window" x={330} y={130} w={96} type="process" icon={IconWindow} label="Passthrough" />
    <Box id="pause" x={330} y={210} w={96} type="terminal" icon={IconPlayerPause} label="Pause" />
  </Board>
);

/* ---------- Scenario 2: a wall sends me into the TV ---------- */

const SNAKE = { a: "M60 70 H200", b: "M200 70 H340", c: "M340 70 V190", d: "M340 190 H200" };

export const DodgeToday = () => (
  <Board
    tag="Today"
    label="A wall comes, the player dodges fast toward the edge. The guardian checks whether they are at the line. Only then does the grid appear, too late, and they hit the TV."
    caption="The grid fades in by distance to the line, not by speed. A fast dodge reaches the TV before the grid is any use."
    routes={SNAKE}
    script={(f) => {
      f.start(60, 70);
      f.travel("a");
      f.travel("b", 1.8);
      f.travel("c", 1.8);
      f.pop("grid");
      f.travel("d", 1.8);
      f.shake("tv");
      f.pop("tv");
      f.hold(1.6);
    }}
  >
    <Line points={[[102, 70], [158, 70]]} />
    <Line points={[[242, 70], [296, 70]]} />
    <Line points={[[340, 114], [340, 162]]} />
    <Line points={[[298, 190], [242, 190]]} />
    <Note x={352} y={138} anchor="start">yes</Note>
    <Note x={270} y={178}>too late</Note>
    <Box x={60} y={70} type="note" icon={IconWall} label="Wall" />
    <Box x={200} y={70} type="process" icon={IconRun} label="Dodge" />
    <Diamond x={340} y={70} icon={IconShieldQuestion} label="At line?" />
    <Box id="grid" x={340} y={190} type="process" icon={IconGridDots} label="Grid" />
    <Box id="tv" x={200} y={190} type="danger" icon={IconDeviceTv} label="Hit TV" />
  </Board>
);

export const DodgeFix = () => (
  <Board
    tag="With my fix"
    label="A wall comes and the player dodges. The headset asks whether, at this speed, they reach the TV in under half a second. If so, the controller buzzes now, and the next wall sends them back to the centre."
    caption="The warning fires on time, not distance: if I reach the TV in under half a second, the controller buzzes now. The next wall sends me back to the centre."
    routes={{ ...SNAKE, e: "M200 190 H60 V70" }}
    script={(f) => {
      f.start(60, 70);
      f.travel("a");
      f.travel("b", 1.8);
      f.travel("c");
      f.pop("buzz");
      f.travel("d");
      f.pop("centre");
      f.travel("e");
      f.pop("wall");
      f.hold(0.8);
    }}
  >
    <Line points={[[102, 70], [158, 70]]} />
    <Line points={[[242, 70], [296, 70]]} />
    <Line points={[[340, 114], [340, 162]]} />
    <Line points={[[298, 190], [242, 190]]} />
    <Line points={[[158, 190], [60, 190], [60, 98]]} dashed />
    <Note x={352} y={138} anchor="start">yes</Note>
    <Note x={109} y={178}>next wall</Note>
    <Box id="wall" x={60} y={70} type="note" icon={IconWall} label="Wall" />
    <Box x={200} y={70} type="process" icon={IconRun} label="Dodge" />
    <Diamond x={340} y={70} icon={IconClock} label="< 0.5 s?" />
    <Box id="buzz" x={340} y={190} type="terminal" icon={IconBell} label="Buzz now" />
    <Box id="centre" x={200} y={190} type="process" icon={IconArrowBackUp} label="To centre" />
  </Board>
);
