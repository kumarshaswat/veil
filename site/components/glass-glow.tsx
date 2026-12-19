"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

// Recreates the Pryzm look the background was designed in, as four passes in one shader:
//   Gradient  radial, center (0.50, 0.45), warp 0.60, flow (animated, FLOW below), scale 1.30, detail 1, contrast 1.25
//   Glass     18 liquid-glass strips: Aceternity Liquid Glass's Snell's-law rim bend (scale 100,
//             bevel 40, tint 0.02) ported into the shader. As 18 SVG backdrop-filters it ran at
//             ~13-24 fps; here it's one GPU pass and works in every browser.
//   Dither    blue noise, 8 levels, RGB, then additive grain 0.10; applied after the glass, both modes
//   ?glass=shader  the previous sine-fluted glass (amount 0.55, shadows 0.30, highlights 0.12)
// Colours, lightest → darkest: #dabbe9 #5359bb #353974 #202129
const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_dpr;
uniform float u_time;
uniform float u_old; // 1 = previous sine-fluted glass, 0 = liquid strips

const vec2  CENTER = vec2(0.50, 0.45);
const float WARP = 0.60, SCALE = 1.30, CONTRAST = 1.25, FLOW = 0.45;
const float AMOUNT = 0.55, STRIPS = 18.0, SHADOWS = 0.30, HIGHLIGHTS = 0.12;
const float LEVELS = 8.0, GRAIN = 0.10;
const float BEVEL = 40.0, LENS = 100.0, GAIN = 1.35; // CSS px, CSS px, Aceternity's map gain

vec3 C0 = vec3(0.855, 0.733, 0.914); // #dabbe9
vec3 C1 = vec3(0.325, 0.349, 0.733); // #5359bb
vec3 C2 = vec3(0.208, 0.224, 0.455); // #353974
vec3 C3 = vec3(0.125, 0.129, 0.161); // #202129

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

vec3 ramp(float t) {
  if (t < 0.35) return mix(C0, C1, t / 0.35);
  if (t < 0.68) return mix(C1, C2, (t - 0.35) / 0.33);
  return mix(C2, C3, (t - 0.68) / 0.32);
}

vec3 gradient(vec2 uv) {
  float aspect = u_res.x / u_res.y;
  float tt = u_time * FLOW;
  vec2 p = uv * SCALE * 2.0;
  // The blob: warp noise scrolls in two directions so its outline morphs, and the centre drifts.
  vec2 w = vec2(noise(p + vec2(tt * 0.6, tt * 0.2)), noise(p + 7.3 - vec2(tt * 0.3, tt * 0.5))) - 0.5;
  vec2 q = uv + w * WARP * 0.75;
  vec2 c = CENTER + vec2(0.12 * sin(tt * 0.7), 0.08 * cos(tt * 0.5));
  vec2 d = (q - c) * vec2(aspect, 1.0);
  float t = clamp(length(d) / 0.78, 0.0, 1.0);
  t = clamp((t - 0.5) * CONTRAST + 0.5, 0.0, 1.0);
  return ramp(t);
}

// Aceternity's bendFromDepth: squircle dome slope -> refraction angle (n = 1.5). x: 0 rim, 1 flat.
float bendAt(float x) {
  float u = 1.0 - clamp(x, 0.0, 1.0);
  float den = pow(1.0 - pow(u, 4.0), 0.75);
  if (den < 1e-6) return 0.0;
  float ti = atan(min(u * u * u / den, 8.0));
  return sin(ti - asin(sin(ti) / 1.5));
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / u_res;
  uv.y = 1.0 - uv.y;
  float sw = u_res.x / STRIPS;
  float lx = mod(frag.x, sw);
  float s = lx / sw;
  vec3 col;

  if (u_old > 0.5) {
    // Fluted glass: each strip shows its own shifted, stretched slice of the gradient.
    float bend = sin((s - 0.5) * 3.14159);
    col = gradient(vec2(uv.x + bend * AMOUNT / STRIPS * 1.6, uv.y + bend * AMOUNT * 0.04));
    col *= 1.0 - SHADOWS * pow(s, 2.2);
    col += HIGHLIGHTS * (1.0 - smoothstep(0.0, 0.035, min(s, 1.0 - s) * 2.0));
  } else {
    // Liquid strips: within BEVEL of either side edge, light bends toward the strip's centre.
    float bevel = min(BEVEL * u_dpr, sw * 0.5);
    float depth = min(lx, sw - lx);
    float dir = lx < sw * 0.5 ? 1.0 : -1.0;
    float shift = LENS * 0.5 * clamp(bendAt(depth / bevel) * GAIN, -1.0, 1.0) * dir * u_dpr;
    col = gradient(vec2(uv.x + shift / u_res.x, uv.y));
    col = mix(col, vec3(1.0), 0.02);                                     // tint
    col = mix(col, vec3(1.0), 0.10 * clamp(1.0 - s / 0.06, 0.0, 1.0));   // left rim catch-light
    col = mix(col, vec3(0.0), 0.22 * clamp((s - 0.55) / 0.45, 0.0, 1.0)); // shade to the right
  }

  // Dither (interleaved-gradient noise, 8 levels per channel), then additive grain.
  // Last, in screen space, so the glass never bends the pattern.
  vec2 px = floor(frag / max(u_dpr, 1.0));
  float bn = fract(52.9829189 * fract(dot(px, vec2(0.06711056, 0.00583715))));
  col = floor(clamp(col, 0.0, 1.0) * (LEVELS - 1.0) + bn) / (LEVELS - 1.0);
  col += (hash(px * 1.37) - 0.5) * GRAIN;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;

const VERT = `attribute vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/** Animated shader background. Fills its positioned parent. ~30 fps, paused off-screen,
 *  in background tabs and under prefers-reduced-motion (one still frame). */
const noop = () => () => {};
// ?glass=shader shows the previous look, for side-by-side comparison.
const wantsOld = () => location.search.includes("glass=shader");

export function GlassGlow({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const old = useSyncExternalStore(noop, wantsOld, () => false);
  const oldRef = useRef(0);
  const redraw = useRef(() => {});

  useEffect(() => {
    const canvas = ref.current!;
    const gl = canvas.getContext("webgl", {
      antialias: false,
      premultipliedAlpha: false,
    });
    if (!gl) return; // CSS background on the canvas stays as the fallback

    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "u_res");
    const uDpr = gl.getUniformLocation(prog, "u_dpr");
    const uTime = gl.getUniformLocation(prog, "u_time");
    const uOld = gl.getUniformLocation(prog, "u_old");

    let t = 0,
      last = 0,
      raf = 0,
      onScreen = true;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const draw = () => {
      gl.uniform1f(uTime, t);
      gl.uniform1f(uOld, oldRef.current);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    redraw.current = draw;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      draw();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 33) return; // ~30 fps is plenty for a slow drift
      t += Math.min((now - last) / 1000, 0.1);
      last = now;
      draw();
    };
    const sync = () => {
      const run = onScreen && !document.hidden && !reduce.matches;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    });
    io.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", sync);
    sync();

    // No loseContext() here: React dev mounts twice and would get the dead context back.
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    oldRef.current = old ? 1 : 0;
    redraw.current();
  }, [old]);

  return (
    <>
      <canvas
        ref={ref}
        aria-hidden
        className={`absolute inset-0 size-full ${className}`}
        style={{
          background:
            "radial-gradient(60% 70% at 50% 45%, #5359bb, #353974 55%, #202129)",
        }}
      />
    </>
  );
}
