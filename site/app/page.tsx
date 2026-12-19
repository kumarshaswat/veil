import {
  ArrowRight,
  Camera,
  Cpu,
  EyeOff,
  HardDriveDownload,
  Layers,
  Lock,
  MoonStar,
  ScanText,
  Share2,
  Sparkles,
  Wand2,
} from "lucide-react";
import { HeroDemo } from "@/components/hero-demo";
import { Detectors } from "@/components/detectors";
import { EditorDemo } from "@/components/editor-demo";
import { Waitlist } from "@/components/waitlist";
import { Reveal } from "@/components/reveal";
import { HeroMorph } from "@/components/hero-morph";
import { PixelDownloadButton } from "@/components/pixel-download-button";
import { Button, Container, SectionHeading, Sky } from "@/components/ui";
import { KineticText } from "@/components/magicui/kinetic-text";
import { GlyphMatrix } from "@/components/magicui/glyph-matrix";
import { faqs } from "@/lib/data";

const apps = [
  "Slack",
  "Discord",
  "Notion",
  "GitHub",
  "Jira",
  "Linear",
  "Teams",
  "Zendesk",
];

// Hero flicker-in stagger (see .flicker-in in globals.css).
const on = (s: number) => ({ animationDelay: `${s}s` });

export default function Home() {
  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden text-[#f3f1fb]">
        <Sky />
        <Container className="relative grid min-h-svh items-center gap-16 pb-20 pt-28 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <a
              href="/roadmap"
              style={on(0)}
              className="flicker-in inline-flex items-center gap-2 rounded-md border border-white/20 bg-black/25 py-1 pl-1 pr-3 text-xs text-[#f3f1fb]/80 backdrop-blur transition hover:text-[#f3f1fb]"
            >
              <span className="rounded bg-accent-bright px-2 py-0.5 font-medium text-accent-fg">
                New
              </span>
              Custom rules & auto-redact are coming to Pro{" "}
              <ArrowRight className="size-3" />
            </a>
            <h1 className="mt-6 text-5xl font-semibold leading-[1.02] tracking-[-0.035em] sm:text-7xl">
              <span className="flicker-in block" style={on(0.08)}>
                Screenshots
              </span>
              <span className="flicker-in block" style={on(0.16)}>
                that hide
              </span>
              <span className="flicker-in block" style={on(0.24)}>
                <HeroMorph />
              </span>
            </h1>
            <p
              style={on(0.32)}
              className="flicker-in mt-6 max-w-xl text-pretty text-lg text-[#f3f1fb]/85 sm:text-xl"
            >
              Veil reads every screenshot the moment you take it, finds API
              keys, passwords, card numbers and personal data, and blacks them
              out{" "}
              <em className="not-italic text-[#f3f1fb]">before you paste</em>.
              It runs entirely on your machine.
            </p>
            <div
              style={on(0.4)}
              className="flicker-in mt-9 flex flex-wrap items-center gap-3"
            >
              <PixelDownloadButton platform="mac" />
              <PixelDownloadButton platform="windows" className="w-auto!" />
            </div>
            <p
              style={on(0.48)}
              className="flicker-in mt-5 font-mono text-xs text-[#f3f1fb]/65"
            >
              Free · No account · 0 bytes uploaded
            </p>
          </div>
          <div className="flicker-in" style={on(0.3)}>
            <HeroDemo />
          </div>
        </Container>
      </section>

      {/* WORKS WITH */}
      <section className="border-y border-line py-10">
        <Container>
          <p className="text-center text-sm text-muted">
            Paste safely into every app your team lives in
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4 text-lg font-semibold tracking-tight text-muted/70">
            {apps.map((a) => (
              <span key={a}>{a}</span>
            ))}
          </div>
        </Container>
      </section>

      {/* HOW IT WORKS */}
      <section id="how" className="scroll-mt-20 py-28">
        <Container>
          <SectionHeading
            title="Zero new habits. Just take the screenshot."
            sub="Veil sits in your menu bar and watches for the screenshot shortcut. Clean captures pass straight through. Risky ones get stopped."
          />
          <div className="mt-16 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Camera,
                n: "01",
                t: "Capture",
                d: "Press ⌘⇧4 or Win⇧S as usual. Veil grabs the image from the clipboard, in memory only.",
              },
              {
                icon: ScanText,
                n: "02",
                t: "Detect",
                d: "On-device OCR, then three detectors (rules, language models, ML classifier) vote on every line.",
              },
              {
                icon: Share2,
                n: "03",
                t: "Share safely",
                d: "Review the blacked-out boxes, hit Enter, and a redacted PNG is on your clipboard ready to paste.",
              },
            ].map((s, i) => (
              <Reveal key={s.n} delay={i * 0.08}>
                <div className="h-full rounded-xl border border-line bg-card p-7">
                  <div className="flex items-center justify-between">
                    <s.icon className="size-5 text-accent" />
                    <span className="font-mono text-xs text-muted">{s.n}</span>
                  </div>
                  <h3 className="mt-10 text-xl font-medium">{s.t}</h3>
                  <p className="mt-2 text-muted">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* FEATURES BENTO */}
      <section
        id="features"
        className="scroll-mt-20 border-t border-line py-28"
      >
        <Container>
          <SectionHeading title="Built like a security tool. Feels like a native app." />
          <div className="mt-16 grid auto-rows-[minmax(220px,auto)] gap-4 md:grid-cols-6">
            <Reveal className="md:col-span-4">
              <div className="grid h-full gap-8 rounded-xl border border-line bg-card p-7 sm:grid-cols-2">
                <div>
                  <Wand2 className="size-5 text-accent" />
                  <h3 className="mt-6 text-xl font-medium">
                    An editor that opens only when it matters
                  </h3>
                  <p className="mt-2 text-muted">
                    Each finding is a box. Click to cycle visible, blur and
                    blackout. Drag to move it, or draw your own. Press Enter to
                    copy, Esc to keep the original.
                  </p>
                </div>
                <div className="self-center">
                  <EditorDemo />
                </div>
              </div>
            </Reveal>
            <Reveal className="md:col-span-2" delay={0.05}>
              <Feature
                icon={Cpu}
                title="100% on-device"
                body="OCR, NER and classification run locally. No cloud APIs, no telemetry on content, and it works offline."
              />
            </Reveal>
            <Reveal className="md:col-span-2">
              <Feature
                icon={Layers}
                title="Three detectors, one verdict"
                body="Regex for known formats, two-model NER consensus for names, and an ML classifier with entropy checks for everything else."
              />
            </Reveal>
            <Reveal className="md:col-span-2" delay={0.05}>
              <Feature
                icon={EyeOff}
                title="Pixel-snapped boxes"
                body="Boxes snap to measured word edges so proportional fonts never leave a sliver of a secret readable."
              />
            </Reveal>
            <Reveal className="md:col-span-2" delay={0.1}>
              <Feature
                icon={MoonStar}
                title="Dark mode aware"
                body="Dark themes are auto-inverted and tiny text is upscaled before OCR, so terminals and IDEs get the same accuracy."
              />
            </Reveal>
            <Reveal className="md:col-span-3">
              <Feature
                icon={Lock}
                title="Blackout by default"
                body="Blurred text can be reconstructed. Every secret starts fully blacked out, and blur is clearly marked as not secure."
              />
            </Reveal>
            <Reveal className="md:col-span-3" delay={0.05}>
              <Feature
                icon={Sparkles}
                title="Whole-token redaction"
                body="If part of an email, URL or key matches, Veil hides the whole token, not just the bit it recognized."
              />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* DETECTORS */}
      <section
        id="detectors"
        className="scroll-mt-20 border-t border-line py-28"
      >
        <Container>
          <SectionHeading
            title={<>30+ kinds of sensitive data, caught out of the box.</>}
            sub="From cloud provider keys to IBANs to the name in a chat header. Cards are Luhn-checked, and UUIDs and hashes are ignored, so you're not buried in false alarms."
          />
          <div className="mt-12">
            <Detectors />
          </div>
        </Container>
      </section>

      {/* PRIVACY ARCHITECTURE */}
      <section className="border-t border-line pt-28">
        <Container>
          <div className="text-[clamp(3rem,11vw,9.5rem)] leading-[0.9] tracking-[-0.04em]">
            <KineticText as="h2" text="Your pixels" />
            <KineticText as="p" text="never leave." className="text-accent" />
          </div>
        </Container>
      </section>
      <section className="pb-28 pt-16">
        <Container className="grid gap-16 lg:grid-cols-2 lg:items-center">
          <p className="max-w-lg text-pretty text-lg text-muted">
            Most redaction tools upload your image to find what to hide, which
            is the leak you were trying to prevent. Veil&apos;s whole pipeline
            runs in one local process, and the unredacted image never touches
            disk.
          </p>
          <Reveal>
            <ol className="relative space-y-3 font-mono text-sm">
              {[
                ["clipboard", "image held in memory"],
                ["ocr", "tesseract via stdin · no temp files"],
                ["detect", "regex ∥ ner ∥ classifier"],
                ["merge", "union spans · snap to pixels"],
                ["editor", "you review · blackout default"],
                ["clipboard", "redacted PNG out"],
              ].map(([k, v], i) => (
                <li
                  key={i}
                  className="flex items-center gap-4 rounded-xl border border-line bg-card px-4 py-3"
                >
                  <span className="grid size-6 place-items-center rounded-md bg-accent-bright/15 text-[11px] text-accent">
                    {i + 1}
                  </span>
                  <span className="w-20 text-fg">{k}</span>
                  <span className="text-muted">{v}</span>
                </li>
              ))}
              <li className="flex items-center justify-center gap-2 pt-2 text-xs text-muted">
                <Lock className="size-3.5 text-accent" /> network calls during
                analysis: <span className="text-accent">0</span>
              </li>
            </ol>
          </Reveal>
        </Container>
      </section>

      {/* METRICS */}
      <section className="border-t border-line">
        <Container className="grid divide-line py-20 sm:grid-cols-2 sm:divide-x lg:grid-cols-4">
          {[
            ["1.00", "F1 on held-out set"],
            ["0%", "false-positive rate on clean shots"],
            ["~0.2s", "to scan a typical capture"],
            ["0", "bytes sent to any server"],
          ].map(([n, l]) => (
            <div key={l} className="px-6 py-6 text-center">
              <p className="text-5xl font-semibold tracking-tight">{n}</p>
              <p className="mt-2 text-sm text-muted">{l}</p>
            </div>
          ))}
        </Container>
        <Container>
          <p className="pb-10 text-center text-xs text-muted">
            Measured on synthetic dev and held-out screenshot sets (macOS,
            Tesseract 5.5). Full-window Retina captures take 2–3 s.
          </p>
        </Container>
      </section>

      {/* USE CASES */}
      <section className="border-t border-line py-28">
        <Container>
          <SectionHeading title="Anyone who has ever pasted something they shouldn't have." />
          <div className="mt-16 grid gap-4 md:grid-cols-3">
            {[
              [
                "Engineers",
                "Share a stack trace without the .env behind it. Keys, tokens and connection strings are caught before they land in a public issue.",
              ],
              [
                "Support & success",
                "Send customers screenshots of their account without exposing another customer's email, phone or card.",
              ],
              [
                "Finance & HR",
                "Salaries, IBANs, SSNs and dates of birth stay out of Slack threads and slide decks.",
              ],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 0.08}>
                <div className="h-full rounded-xl border border-line bg-card p-7">
                  <h3 className="text-lg font-medium">{t}</h3>
                  <p className="mt-3 text-muted">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line py-28">
        <Container className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <SectionHeading title="Questions, answered." />
          <div className="divide-y divide-line border-y border-line">
            {faqs.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-lg font-medium [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="text-2xl font-light text-muted transition group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-3 text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section id="waitlist" className="scroll-mt-20 px-5 pb-28">
        <div className="relative isolate mx-auto max-w-6xl overflow-hidden rounded-xl bg-[#18191f] px-8 py-24 text-center text-[#eceaf7] ring-1 ring-line">
          <GlyphMatrix
            glyphs="█▓▒░■□▪01#*"
            cellSize={16}
            color="#5359bb"
            fadeBottom={0}
            className="absolute inset-0 -z-10"
          />
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_50%,#18191f_30%,transparent)]"
          />
          <h2 className="mx-auto max-w-3xl text-balance text-4xl font-medium tracking-[-0.035em] sm:text-6xl">
            Your next screenshot could leak a key.
          </h2>
          <div className="mt-12 flex flex-col items-center gap-6">
            <Button href="/download">
              <HardDriveDownload className="size-4" /> Download free
            </Button>
            <p className="text-sm text-[#eceaf7]/60">
              or get early access to Pro & Teams
            </p>
            <Waitlist />
          </div>
        </div>
      </section>
    </>
  );
}

function Feature({
  icon: Icon,
  title,
  body,
}: {
  icon: React.ElementType;
  title: string;
  body: string;
}) {
  return (
    <div className="h-full rounded-xl border border-line bg-card p-7 transition hover:border-accent/40">
      <Icon className="size-5 text-accent" />
      <h3 className="mt-6 text-xl font-medium">{title}</h3>
      <p className="mt-2 text-muted">{body}</p>
    </div>
  );
}
