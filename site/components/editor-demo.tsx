"use client";

import { useState } from "react";

// Interactive version of the real editor: click a box to cycle visible → blur → blackout.
const modes = ["blackout", "visible", "blur"] as const;
type Mode = (typeof modes)[number];

const items = [
  { text: "jdoe@northwind.dev", label: "Email" },
  { text: "ghp_EXAMPLE7hQ2mNw", label: "GitHub token" },
  { text: "512-55-6789", label: "SSN" },
];

function Box({ text, label }: { text: string; label: string }) {
  const [mode, setMode] = useState<Mode>("blackout");
  const next = () => setMode(modes[(modes.indexOf(mode) + 1) % modes.length]);
  return (
    <button
      onClick={next}
      title={`${label}: ${mode}`}
      aria-label={`${label}, currently ${mode}. Click to change.`}
      className="relative rounded-[4px] px-1 outline-none ring-accent-bright focus-visible:ring-2"
    >
      <span className={mode === "blur" ? "blur-[5px]" : mode === "blackout" ? "invisible" : ""}>{text}</span>
      {mode === "blackout" && <span className="absolute inset-0 rounded-[4px] bg-black ring-1 ring-white/10" />}
      {mode === "visible" && <span className="absolute inset-0 rounded-[4px] ring-1 ring-accent-bright" />}
    </button>
  );
}

export function EditorDemo() {
  return (
    <div className="space-y-2 rounded-xl border border-white/10 bg-[#1b1c22] p-5 font-mono text-[13px] text-[#e4e2f3]">
      {items.map((it) => (
        <p key={it.label} className="flex items-center justify-between gap-3">
          <span className="text-white/40">{it.label.toLowerCase()}:</span>
          <Box {...it} />
        </p>
      ))}
      <p className="pt-2 font-sans text-[11px] text-white/40">↑ Click any box: blackout → visible → blur</p>
    </div>
  );
}
