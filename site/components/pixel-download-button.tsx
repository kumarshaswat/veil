"use client";

import { motion, useReducedMotion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type KeyboardEvent, type MouseEvent } from "react";

type Platform = "mac" | "windows";
type Props = {
  platform: Platform;
  label?: string;
  href?: string;
  color?: string;
  glowRadius?: number;
  className?: string;
};

// No installers are published yet, so both go to the /download page.
// Swap href for the .dmg / .exe URLs (and add a `download` attribute) once they exist.
const DEFAULTS: Record<
  Platform,
  { label: string; href: string; color: string }
> = {
  mac: {
    label: "Download for macOS",
    href: "/download",
    color: "#5359bb",
  },
  windows: {
    label: "Windows",
    href: "/download",
    color: "#FFFFFF",
  },
};

const CELL = 3; // px square
const STEP = 4; // cell + 1px gap
const IDLE_RATE = 0.02; // twinkles per pixel per second at rest
const HOVER_RATE = 2.5; // extra twinkles/s right under the pointer, falling off to 0 at glowRadius
const RING_SPEED = 320; // ripple px/s
const RING_WIDTH = 16;
const RING_LIFE = 0.9; // s

const isLight = (hex: string) => {
  const n = parseInt(hex.replace("#", "").padEnd(6, "f").slice(0, 6), 16);
  return 0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255) > 186;
};

export function PixelDownloadButton({
  platform,
  label,
  href,
  color,
  glowRadius = 72,
  className = "",
}: Props) {
  const d = DEFAULTS[platform];
  const text = label ?? d.label;
  const url = href ?? d.href;
  const accent = color ?? d.color;
  const light = isLight(accent);
  // On a white pill, white pixels vanish: lit pixels go dark slate instead.
  // On the solid accent pill, pixels are white tiles over the colour.
  // White pill twinkles in the macOS blue.
  const pixel = light ? DEFAULTS.mac.color : "#FFFFFF";
  const [base, gain] = light ? [0.05, 0.6] : [0.05, 0.38];

  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const ripples = useRef<{ x: number; y: number; t0: number }[]>([]);
  const router = useRouter();

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let w = 0,
      h = 0,
      cols = 0,
      rows = 0;
    // Per-pixel state lives in typed arrays, never React state.
    let bright = new Float32Array(0),
      target = new Float32Array(0),
      twinkle = new Float32Array(0);

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = pixel;
      for (let i = 0; i < bright.length; i++) {
        ctx.globalAlpha = base + bright[i] * gain;
        ctx.fillRect(
          (i % cols) * STEP,
          Math.floor(i / cols) * STEP,
          CELL,
          CELL,
        );
      }
      ctx.globalAlpha = 1;
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / STEP);
      rows = Math.ceil(h / STEP);
      bright = new Float32Array(cols * rows);
      target = new Float32Array(cols * rows);
      twinkle = new Float32Array(cols * rows);
      draw();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (reduce) return () => ro.disconnect();

    let raf = 0,
      last = performance.now(),
      visible = true,
      hover = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const p = pointer.current;
      // Hover eases in and out, so the twinkle speeds up and calms down smoothly.
      hover += ((p.inside ? 1 : 0) - hover) * 0.08;
      const live = ripples.current.filter(
        (r) => (now - r.t0) / 1000 < RING_LIFE,
      );
      ripples.current = live;

      for (let i = 0; i < bright.length; i++) {
        const x = (i % cols) * STEP + CELL / 2,
          y = Math.floor(i / cols) * STEP + CELL / 2;
        // Twinkle: random sparks that fade. Near the pointer they just fire more often.
        let rate = IDLE_RATE;
        if (hover > 0.01) {
          const k = 1 - Math.hypot(x - p.x, y - p.y) / glowRadius;
          if (k > 0) rate += HOVER_RATE * hover * k * k * (3 - 2 * k); // smoothstep falloff
        }
        twinkle[i] =
          Math.random() < rate * dt
            ? 0.4 + Math.random() * 0.6
            : twinkle[i] * 0.93;
        let t = twinkle[i] * 0.7;
        for (const r of live) {
          const age = (now - r.t0) / 1000;
          const ring =
            1 -
            Math.abs(Math.hypot(x - r.x, y - r.y) - age * RING_SPEED) /
              RING_WIDTH;
          if (ring > 0) t = Math.max(t, ring * (1 - age / RING_LIFE));
        }
        target[i] = t;
        // Fast attack, slow release.
        bright[i] += (t - bright[i]) * (t > bright[i] ? 0.35 : 0.08);
      }
      draw();
    };
    const run = () => {
      if (visible && !document.hidden && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if ((!visible || document.hidden) && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", run);
    run();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
    };
  }, [reduce, pixel, base, gain, glowRadius]);

  const local = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  // Ripple from the press point, then go to /download once it has had a moment to show.
  const go = (x: number, y: number) => {
    if (!reduce) ripples.current.push({ x, y, t0: performance.now() });
    setTimeout(() => router.push(url), reduce ? 0 : 250);
  };

  const onClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // new tab etc.: let the browser handle it
    e.preventDefault();
    const c = canvasRef.current!;
    // detail 0 = keyboard-activated click: ripple from the centre.
    const pt =
      e.detail === 0
        ? { x: c.clientWidth / 2, y: c.clientHeight / 2 }
        : local(e);
    go(pt.x, pt.y);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLAnchorElement>) => {
    if (e.key !== " ") return; // Enter already clicks a link
    e.preventDefault();
    const c = canvasRef.current!;
    go(c.clientWidth / 2, c.clientHeight / 2);
  };

  return (
    <motion.a
      href={url}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onPointerMove={(e) => (pointer.current = { ...local(e), inside: true })}
      onPointerLeave={() => (pointer.current.inside = false)}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 500, damping: 25 }}
      className={`relative inline-flex h-[52px] w-[240px] select-none items-center justify-between gap-3 overflow-hidden rounded-full px-6 text-[15px] font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#dabbe9] ${
        light
          ? "bg-white text-[#202129] shadow-[inset_0_1px_0_#fff,inset_0_-2px_0_rgb(15_23_42/0.08),0_10px_28px_-10px_rgb(255_255_255/0.45)]"
          : "text-white [text-shadow:0_1px_1px_rgb(0_0_0/0.25)]"
      } ${className}`}
      // Glossy solid pill: lighter top, inset rim highlight, coloured glow underneath.
      style={
        light
          ? undefined
          : {
              background: `linear-gradient(180deg, color-mix(in srgb, ${accent}, #fff 14%), ${accent})`,
              boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.35), inset 0 -2px 0 rgb(0 0 0 / 0.15), 0 10px 28px -8px ${accent}`,
            }
      }
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
      />
      <span className="relative">{text}</span>
      <span className="relative grid size-4 place-items-center">
        {platform === "mac" ? <AppleIcon /> : <WindowsIcon />}
      </span>
    </motion.a>
  );
}

function AppleIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className="block size-4"
      aria-hidden
    >
      <path d="M11.18 8.47c-.02-1.6 1.31-2.37 1.37-2.41-.75-1.09-1.91-1.24-2.32-1.26-.99-.1-1.93.58-2.43.58-.5 0-1.27-.57-2.09-.55-1.07.02-2.07.63-2.62 1.59-1.12 1.94-.29 4.81.8 6.38.53.77 1.17 1.63 2 1.6.8-.03 1.11-.52 2.08-.52.97 0 1.24.52 2.09.5.86-.01 1.41-.78 1.93-1.55.61-.89.86-1.75.88-1.8-.02-.01-1.68-.65-1.69-2.56ZM9.58 3.77c.44-.54.74-1.28.66-2.02-.64.03-1.41.43-1.87.96-.41.47-.77 1.23-.67 1.95.71.06 1.44-.36 1.88-.89Z" />
    </svg>
  );
}

function WindowsIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      className="block size-4"
      aria-hidden
    >
      <path d="M1 2.6 6.7 1.8v5.5H1V2.6Zm0 10.8 5.7.8V8.7H1v4.7Zm6.3.9L15 15.5V8.7H7.3v5.6Zm0-12.6v5.6H15V.5L7.3 1.7Z" />
    </svg>
  );
}
