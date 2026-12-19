"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { Check, Loader2, ShieldAlert } from "lucide-react";

// 0 raw → 1 scanning → 2 flagged → 3 redacted
type Phase = 0 | 1 | 2 | 3;
const DURATIONS: Record<Phase, number> = { 0: 1600, 1: 1500, 2: 1800, 3: 3200 };

function S({
  children,
  label,
  phase,
  i,
}: {
  children: string;
  label: string;
  phase: Phase;
  i: number;
}) {
  return (
    <span className="relative inline-block">
      <span className={phase === 3 ? "invisible" : ""}>{children}</span>
      <AnimatePresence>
        {phase >= 2 && (
          <motion.span
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              delay: phase === 2 ? i * 0.08 : i * 0.05,
              duration: 0.3,
            }}
            className={`absolute -inset-x-1 -inset-y-0.5 rounded-[4px] ${
              phase === 3
                ? "bg-black ring-1 ring-white/10"
                : "bg-[#5359bb]/15 ring-1 ring-[#5359bb]"
            }`}
          >
            {phase === 2 && (
              <span className="absolute -top-5 left-0 whitespace-nowrap rounded bg-[#5359bb] px-1.5 py-px font-sans text-[10px] font-medium text-white">
                {label}
              </span>
            )}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

const status: Record<Phase, { icon: React.ReactNode; text: string }> = {
  0: {
    icon: <span className="size-2 rounded-full bg-white/40" />,
    text: "Screenshot copied ⌘⇧4",
  },
  1: {
    icon: <Loader2 className="size-3.5 animate-spin" />,
    text: "Processing…",
  },
  2: {
    icon: <ShieldAlert className="size-3.5 text-[#5359bb]" />,
    text: "6 sensitive items found",
  },
  3: {
    icon: <Check className="size-3.5 text-[#5359bb]" />,
    text: "Redacted copy on clipboard",
  },
};

export function HeroDemo() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState<Phase>(0);
  const phase: Phase = reduce ? 3 : step;

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(
      () => setStep(((step + 1) % 4) as Phase),
      DURATIONS[step],
    );
    return () => clearTimeout(t);
  }, [step, reduce]);

  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl border border-white/10 bg-[#202129]/70 text-left text-[#e4e2f3] shadow-2xl shadow-black/50 backdrop-blur-xl">
        <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
          <span className="ml-3 font-mono text-xs text-white/40">
            # deploy-help
          </span>
        </div>

        <div className="relative space-y-4 p-5 font-mono text-[12.5px] leading-relaxed sm:p-7 sm:text-sm">
          {phase === 1 && (
            <motion.div
              initial={{ top: 0 }}
              animate={{ top: "100%" }}
              transition={{ duration: 1.4, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-x-0 h-16 -translate-y-full bg-gradient-to-b from-transparent to-[#5359bb]/25"
            >
              <div className="absolute inset-x-0 bottom-0 h-px bg-[#5359bb] shadow-[0_0_12px_#5359bb]" />
            </motion.div>
          )}

          <div className="flex gap-3">
            <div className="size-8 shrink-0 rounded-md bg-gradient-to-br from-[#dabbe9] to-[#5359bb]" />
            <div className="min-w-0">
              <p className="font-sans text-[13px]">
                <S label="Person" phase={phase} i={0}>
                  Maria Gonzalez
                </S>{" "}
                <span className="text-white/40">10:42 AM</span>
              </p>
              <p className="text-white/70">
                prod is failing again 😩 here&apos;s my .env:
              </p>
            </div>
          </div>

          <div className="space-y-1 rounded-lg border border-white/10 bg-black/40 p-4">
            <p className="truncate">
              <span className="text-[#dabbe9]">STRIPE_SECRET</span>=
              <S label="Stripe key" phase={phase} i={1}>
                sk_live_EXAMPLE9f2Kq7Zt
              </S>
            </p>
            <p className="truncate">
              <span className="text-[#dabbe9]">DATABASE_URL</span>
              =postgres://admin:
              <S label="Password" phase={phase} i={2}>
                hunter2!
              </S>
              @
              <S label="IPv4" phase={phase} i={3}>
                10.0.3.17
              </S>
            </p>
            <p className="truncate">
              <span className="text-[#dabbe9]">NODE_ENV</span>=production
            </p>
          </div>

          <p className="text-white/70">
            card on file:{" "}
            <S label="Credit card" phase={phase} i={4}>
              4242 4242 4242 4242
            </S>
            <br />
            ping me:{" "}
            <S label="Email" phase={phase} i={5}>
              maria.g@acme.io
            </S>
          </p>
        </div>
      </div>

      <div className="absolute -bottom-5 left-1/2 -translate-x-1/2">
        <AnimatePresence mode="wait">
          <motion.div
            key={phase}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="flex items-center gap-2 whitespace-nowrap rounded-md border border-white/10 bg-[#2b2c36] px-4 py-2 text-xs text-white shadow-xl"
            aria-live="polite"
          >
            {status[phase].icon}
            {status[phase].text}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
