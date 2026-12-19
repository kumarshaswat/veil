"use client";

import { useAnimate, useReducedMotion } from "motion/react";
import { useEffect, type ReactNode } from "react";

const ease = [0.65, 0, 0.35, 1] as const;

// Redaction reveal, like the editor's blur → blackout: the words blur, a black bar sweeps
// over them, holds, then pulls away leaving them on a solid periwinkle block.
// Plays once on load.
export function RedactText({ children, delay = 0.5 }: { children: ReactNode; delay?: number }) {
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      animate(".rt-hl", { opacity: 1 }, { duration: 0 });
      return;
    }
    const now = { duration: 0 };
    // Plain awaited steps: a sequence array would blend the instant swaps into fades.
    (async () => {
      // Text renders already blurred (inline style below), so the bar is the first motion.
      await animate(".rt-bar", { scaleX: 1 }, { duration: 0.4, ease, delay });
      // Under the bar: the blur spills past the bar's edges (e.g. round the "y"), so unblurring
      // there would show. Instead blow the blur out until the spill dissolves to nothing, then
      // swap to sharp text while it's fully hidden under the bar.
      await Promise.all([
        animate(".rt-hl", { opacity: 1 }, now),
        animate(".rt-bar", { transformOrigin: "100% 50%" }, now),
        animate(".rt-txt", { filter: "blur(40px)", opacity: 0 }, { duration: 0.3, ease: "easeIn" }),
      ]);
      await animate(".rt-txt", { filter: "blur(0px)", opacity: 1 }, now);
      await animate(".rt-bar", { scaleX: 0 }, { duration: 0.45, ease, delay: 0.1 });
    })();
  }, [reduce, animate, delay]);

  return (
    <span ref={scope} className="relative -ml-[0.1em] inline-block whitespace-nowrap pl-[0.1em] pr-[0.16em]">
      <span aria-hidden className="rt-hl absolute inset-0 bg-[#5359bb]" style={{ opacity: 0 }} />
      <span className="rt-txt relative inline-block" style={reduce ? undefined : { filter: "blur(10px)", opacity: 0.85 }}>
        {children}
      </span>
      <span aria-hidden className="rt-bar absolute inset-0 bg-black" style={{ transform: "scaleX(0)", transformOrigin: "0% 50%" }} />
    </span>
  );
}
