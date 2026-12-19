import type { Metadata } from "next";
import { Apple, Monitor, Terminal } from "lucide-react";
import { Button, Container, PageHero } from "@/components/ui";

export const metadata: Metadata = { title: "Download", description: "Get Veil for macOS and Windows. Free and open source, no account required." };

const RELEASES = "https://github.com/kumarshaswat/veil/releases/latest";

const platforms = [
  { icon: Apple, name: "macOS", req: "macOS 15 Sequoia or later · Apple silicon", file: ".dmg", shortcut: "⌘⌃⇧4 copies a screenshot" },
  { icon: Monitor, name: "Windows", req: "Windows 10 & 11 · x64", file: "-setup.exe", shortcut: "Win⇧S or Print Screen" },
];

const steps = [
  ["Install the OCR engine", "brew install tesseract", "Windows: the UB-Mannheim Tesseract installer. (The downloads above bundle it.)"],
  ["Get the code", "git clone https://github.com/kumarshaswat/veil.git", "Then cd veil/app, make a Python 3.12 venv and run pip install -r requirements.txt."],
  ["Add the language models", "python -m spacy download en_core_web_sm", "Run it again with en_core_web_md. Both run fully offline."],
  ["Start it", "python app.py", "The Veil icon appears in your menu bar or tray. On macOS, allow Input Monitoring when asked."],
  ["Take a screenshot", "⌘⇧4", "Clean? A toast says so. Sensitive? The editor opens with everything blacked out."],
];

export default function Download() {
  return (
    <>
      <PageHero title="Get Veil. It's free." sub="Free and open source. Download the app, or build it yourself from the code on GitHub." />
      <Container className="py-24">
        <div className="grid gap-4 md:grid-cols-2">
          {platforms.map((p) => (
            <div key={p.name} className="rounded-xl border border-line bg-card p-8">
              <p.icon className="size-7" />
              <h2 className="mt-6 text-2xl font-semibold">{p.name}</h2>
              <p className="mt-1 text-sm text-muted">{p.req}</p>
              <p className="mt-4 font-mono text-xs text-muted">Screenshot to clipboard: <span className="text-fg">{p.shortcut}</span></p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button href={RELEASES}>Download {p.file}</Button>
                <Button href="#source" variant="ghost">Run from source</Button>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 max-w-3xl text-sm text-muted">
          The builds aren&apos;t code-signed yet. The first time you open Veil on macOS, if it&apos;s blocked, go to
          System Settings → Privacy &amp; Security and click <span className="text-fg">Open Anyway</span>. On Windows, if
          SmartScreen appears, click <span className="text-fg">More info → Run anyway</span>.
        </p>

        <h2 id="source" className="mt-24 flex scroll-mt-24 items-center gap-3 text-3xl font-semibold tracking-tight">
          <Terminal className="size-6 text-accent" /> Run from source
        </h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-2">
          {steps.map(([t, cmd, note], i) => (
            <li key={t} className="rounded-xl border border-line bg-card p-6">
              <p className="font-mono text-xs text-accent">Step {i + 1}</p>
              <h3 className="mt-2 text-lg font-medium">{t}</h3>
              <pre className="mt-4 overflow-x-auto rounded-lg bg-black px-4 py-3 font-mono text-sm text-[#e4e2f3]"><code>{cmd}</code></pre>
              <p className="mt-3 text-sm text-muted">{note}</p>
            </li>
          ))}
        </ol>
      </Container>
    </>
  );
}
