"use client";

import { useReducedMotion } from "motion/react";
import { MorphingText } from "./magicui/morphing-text";
import { RedactText } from "./redact-text";

// Things Veil catches. "secrets." is the widest, so it sets the block's width; keep the rest no wider.
const WORDS = ["secrets.", "keys.", "emails.", "IPs.", "URLs.", "tokens."];

export function HeroMorph() {
  const reduce = useReducedMotion();
  return (
    // Bar waits for the hero flicker-in to settle.
    <RedactText delay={0.85}>
      your{" "}
      <span className="relative inline-block align-bottom">
        <span className="invisible whitespace-nowrap">{WORDS[0]}</span>
        <span className="sr-only">{WORDS[0]}</span>
        <MorphingText
          aria-hidden
          texts={WORDS}
          morphTime={1.1}
          holdTime={2.2}
          startDelay={3}
          paused={!!reduce}
          className="absolute inset-0 whitespace-nowrap"
        />
      </span>
    </RedactText>
  );
}
