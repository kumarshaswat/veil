"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";

// ponytail: no backend. Opens a mailto; swap the action for Formspree/Resend/Loops when there's a real list.
export function Waitlist() {
  const [sent, setSent] = useState(false);
  return sent ? (
    <p className="inline-flex items-center gap-2 rounded-md border border-accent px-5 py-3 text-sm">
      <Check className="size-4 text-accent" /> You&apos;re on the list. We&apos;ll be in touch.
    </p>
  ) : (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const email = new FormData(e.currentTarget).get("email");
        window.location.href = `mailto:hello@veil.app?subject=Veil%20Pro%20waitlist&body=${encodeURIComponent(String(email))}`;
        setSent(true);
      }}
      className="flex w-full max-w-md gap-2 rounded-md border border-white/15 bg-black/60 p-1.5 backdrop-blur focus-within:border-[#5359bb]"
    >
      <label htmlFor="wl-email" className="sr-only">
        Work email
      </label>
      <input
        id="wl-email"
        name="email"
        type="email"
        required
        placeholder="you@company.com"
        className="min-w-0 flex-1 bg-transparent px-4 text-sm outline-none text-[#eceaf7] placeholder:text-white/40"
      />
      <button className="inline-flex h-10 items-center gap-1.5 rounded bg-[#f1f0f8] px-4 text-sm font-medium text-[#202129] transition hover:bg-white">
        Join waitlist <ArrowRight className="size-4" />
      </button>
    </form>
  );
}
