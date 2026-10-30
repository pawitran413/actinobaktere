import type { CSSProperties } from "react";
import { Character, type CharacterKind } from "./Characters";

/** [character, left %, top %, width px, rotation deg, animation delay s] */
type FloatingSpec = [CharacterKind, number, number, number, number, number];

const FLOATING: FloatingSpec[] = [
  ["mg", 80, 70, 64, 8, 0],
  ["sprout", 2, 18, 56, -8, -1],
  ["mush", 93, 34, 52, 10, -2],
  ["clover", 1, 48, 54, -10, -3],
  ["mb", 88, 60, 64, -6, -1.5],
  ["leaf", 4, 76, 48, 12, -4],
  ["choc", 92, 84, 50, -8, -2.5],
  ["sprout", 52, 70, 44, 6, -3.5],
  ["mush", 30, 62, 42, -12, -5],
  ["clover", 66, 66, 46, 8, -1],
];

/** Fixed background layer with floating characters. */
export function FloatingDeco() {
  return (
    <div className="deco" aria-hidden="true">
      {FLOATING.map(([kind, left, top, width, rot, delay], i) => (
        <div
          key={i}
          className="d"
          style={
            {
              left: `${left}%`,
              top: `${top}%`,
              width,
              "--r": `${rot}deg`,
              animationDelay: `${delay}s`,
              transform: `rotate(${rot}deg)`,
            } as CSSProperties
          }
        >
          <Character kind={kind} />
        </div>
      ))}
    </div>
  );
}

const ROW: CharacterKind[] = [
  "sprout",
  "mush",
  "mg",
  "clover",
  "choc",
  "leaf",
  "mb",
  "sprout",
  "mush",
];

/** Decorative row shown at the bottom of every page. */
export function DecoRow() {
  return (
    <div className="decorow" aria-hidden="true">
      {ROW.map((kind, i) => (
        <div key={i} className="d">
          <Character kind={kind} />
        </div>
      ))}
    </div>
  );
}

const HERO: CharacterKind[] = ["mush", "sprout", "clover", "leaf"];

/** Small characters shown at the right side of the dashboard hero. */
export function HeroDeco() {
  return (
    <div className="herodeco" aria-hidden="true">
      {HERO.map((kind) => (
        <div key={kind} className="d">
          <Character kind={kind} />
        </div>
      ))}
    </div>
  );
}
