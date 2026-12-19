"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { plans } from "@/lib/data";
import { Button } from "./ui";

export function PricingTable() {
  const [yearly, setYearly] = useState(true);
  return (
    <div>
      <div className="mx-auto flex w-fit items-center gap-1 rounded-md border border-line p-1 text-sm">
        {[false, true].map((y) => (
          <button
            key={String(y)}
            onClick={() => setYearly(y)}
            aria-pressed={yearly === y}
            className={`rounded-md px-4 py-1.5 transition ${yearly === y ? "bg-accent-bright font-medium text-accent-fg" : "text-muted"}`}
          >
            {y ? (
              <>
                Yearly <span className="opacity-60">−25%</span>
              </>
            ) : (
              "Monthly"
            )}
          </button>
        ))}
      </div>

      <div className="mt-12 grid gap-4 lg:grid-cols-3">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`relative flex flex-col rounded-xl border p-7 ${
              p.featured ? "border-accent bg-card shadow-[0_0_60px_-20px_var(--accent-bright)]" : "border-line bg-card"
            }`}
          >
            {p.featured && (
              <span className="absolute -top-3 left-7 rounded-md bg-accent-bright px-3 py-0.5 text-xs font-medium text-accent-fg">
                Most popular
              </span>
            )}
            <h3 className="text-lg font-medium">{p.name}</h3>
            <p className="mt-2 min-h-12 text-sm text-muted">{p.blurb}</p>
            <p className="mt-6 flex items-baseline gap-1">
              <span className="text-5xl font-semibold tracking-tight">${yearly ? p.yearly : p.monthly}</span>
              <span className="text-sm text-muted">{p.monthly ? "/ seat / mo" : "forever"}</span>
            </p>
            <Button href={p.href} variant={p.featured ? "primary" : "ghost"} className="mt-6 w-full">
              {p.cta}
            </Button>
            <ul className="mt-8 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex gap-3">
                  <Check className="mt-0.5 size-4 shrink-0 text-accent" />
                  {f}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-muted">Pro and Teams are in early access. Prices are indicative and may change before launch.</p>
    </div>
  );
}
