"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { detectors, groups, type Group } from "@/lib/data";

export function Detectors() {
  const [active, setActive] = useState<Group | "All">("All");
  const shown = active === "All" ? detectors : detectors.filter((d) => d.group === active);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Detector categories">
        {(["All", ...groups] as const).map((g) => (
          <button
            key={g}
            role="tab"
            aria-selected={active === g}
            onClick={() => setActive(g)}
            className={`rounded-md border px-4 py-1.5 text-sm transition ${
              active === g ? "border-accent bg-accent-bright text-accent-fg" : "border-line text-muted hover:text-fg"
            }`}
          >
            {g}
            <span className="ml-1.5 opacity-60">
              {g === "All" ? detectors.length : detectors.filter((d) => d.group === g).length}
            </span>
          </button>
        ))}
      </div>
      <motion.ul layout className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <AnimatePresence mode="popLayout">
          {shown.map((d) => (
            <motion.li
              layout
              key={d.name}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-card px-4 py-3"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium">{d.name}</p>
                <p className="truncate font-mono text-xs text-muted">{d.example}</p>
              </div>
              <span className="shrink-0 rounded-md border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">
                {d.group}
              </span>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
