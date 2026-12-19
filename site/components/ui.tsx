import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { GlassGlow } from "./glass-glow";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-lg font-medium tracking-tight ${className}`}
    >
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="7" className="fill-fg" />
        <rect
          x="6"
          y="9"
          width="20"
          height="3"
          rx="1"
          className="fill-bg"
          opacity=".45"
        />
        <rect x="6" y="14.5" width="20" height="5" rx="1" fill="#5359bb" />
        <rect
          x="6"
          y="22"
          width="12"
          height="3"
          rx="1"
          className="fill-bg"
          opacity=".45"
        />
      </svg>
      Veil
    </span>
  );
}

export function Container({ className = "", ...p }: ComponentProps<"div">) {
  return (
    <div
      className={`mx-auto w-full max-w-6xl px-5 sm:px-8 ${className}`}
      {...p}
    />
  );
}

export function SectionHeading({
  title,
  sub,
  center,
}: {
  title: ReactNode;
  sub?: ReactNode;
  center?: boolean;
}) {
  return (
    <div className={`max-w-2xl ${center ? "mx-auto text-center" : ""}`}>
      <h2 className="text-balance text-3xl tracking-[-0.03em] sm:text-5xl">
        {title}
      </h2>
      {sub && <p className="mt-5 text-pretty text-lg text-muted">{sub}</p>}
    </div>
  );
}

const btn = {
  primary:
    "bg-accent-bright text-accent-fg font-mono uppercase tracking-[0.12em] text-xs shadow-[inset_0_1px_0_rgb(255_255_255/0.35),inset_0_-2px_0_rgb(0_0_0/0.18),0_1px_2px_rgb(0_0_0/0.3)] hover:brightness-110 active:translate-y-px",
  ghost: "border border-line text-sm hover:bg-fg/5",
  light:
    "bg-[#f1f0f8] text-[#202129] text-sm shadow-[inset_0_1px_0_#fff,0_1px_2px_rgb(0_0_0/0.3)] hover:bg-white active:translate-y-px",
};

export function Button({
  href,
  variant = "primary",
  className = "",
  children,
  tabIndex,
}: {
  href: string;
  tabIndex?: number;
  variant?: keyof typeof btn;
  className?: string;
  children: ReactNode;
}) {
  const cls = `inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${btn[variant]} ${className}`;
  return href.startsWith("/") ? (
    <Link href={href} className={cls} tabIndex={tabIndex}>
      {children}
    </Link>
  ) : (
    <a href={href} className={cls} tabIndex={tabIndex}>
      {children}
    </a>
  );
}

/** A black redaction bar, the brand motif. */
export function Bar({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block h-[0.8em] translate-y-[0.08em] rounded-[3px] bg-redact ring-1 ring-fg/15 ${className}`}
    />
  );
}

/** Full-bleed fluted-glass glow (see glass-glow.tsx). Fills its positioned parent. */
export function Sky() {
  return (
    <>
      <GlassGlow className="-z-10" />
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-r from-[#202129]/70 via-[#202129]/10 to-transparent"
      />
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 -z-10 h-20 bg-gradient-to-b from-transparent to-bg"
      />
    </>
  );
}

export function PageHero({ title, sub }: { title: ReactNode; sub: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden text-[#f3f1fb]">
      <Sky />
      <Container className="relative py-28 sm:py-36">
        <h1 className="max-w-3xl text-balance text-5xl font-medium leading-[1.02] tracking-[-0.035em] sm:text-7xl">
          {title}
        </h1>
        <p className="mt-8 max-w-2xl text-pretty text-lg text-[#f3f1fb]/80">
          {sub}
        </p>
      </Container>
    </section>
  );
}
