// Facts below mirror the ScreenGuard engine (regex_detector.py, ner.py, classifier.py, README results).

export type Detector = { name: string; group: Group; example: string };
export type Group = "Secrets" | "Financial" | "Identity" | "Contact" | "Network";

export const groups: Group[] = ["Secrets", "Financial", "Identity", "Contact", "Network"];

export const detectors: Detector[] = [
  { name: "AWS access keys", group: "Secrets", example: "AKIA••••••••••••" },
  { name: "GitHub tokens", group: "Secrets", example: "ghp_••••••••" },
  { name: "Slack tokens", group: "Secrets", example: "xoxb-••••" },
  { name: "Stripe keys", group: "Secrets", example: "sk_live_••••" },
  { name: "Google API keys", group: "Secrets", example: "AIza••••" },
  { name: "OpenAI keys", group: "Secrets", example: "sk-proj-••••" },
  { name: "JWTs", group: "Secrets", example: "eyJhbGci••••" },
  { name: "Private keys", group: "Secrets", example: "-----BEGIN PRIVATE KEY-----" },
  { name: "Connection strings", group: "Secrets", example: "postgres://user:••••@" },
  { name: "KEY=value credentials", group: "Secrets", example: "DB_PASSWORD=••••" },
  { name: "Spoken passwords", group: "Secrets", example: "password is ••••" },
  { name: "Recovery phrases", group: "Secrets", example: "abandon ability ••••" },
  { name: "High-entropy tokens", group: "Secrets", example: "9fQ2x!Lr••••" },
  { name: "Credit cards (Luhn)", group: "Financial", example: "4242 •••• •••• 4242" },
  { name: "Card expiry & CVV", group: "Financial", example: "09/29 · •••" },
  { name: "PINs & access codes", group: "Financial", example: "PIN: ••••" },
  { name: "Bank & routing numbers", group: "Financial", example: "021000•••" },
  { name: "IBANs", group: "Financial", example: "DE89 3704 ••••" },
  { name: "Salary figures", group: "Financial", example: "$142,000 / yr" },
  { name: "Social Security numbers", group: "Identity", example: "•••-••-6789" },
  { name: "IDs & licenses", group: "Identity", example: "DL: D12••••" },
  { name: "Dates of birth", group: "Identity", example: "DOB 04/••/19••" },
  { name: "People's names", group: "Identity", example: "Maria G••••" },
  { name: "Organizations", group: "Identity", example: "Company: ••••" },
  { name: "Email addresses", group: "Contact", example: "a••••@example.com" },
  { name: "Phone numbers", group: "Contact", example: "+1 (555) •••-••••" },
  { name: "Street addresses", group: "Contact", example: "1•• Market St" },
  { name: "City + ZIP", group: "Contact", example: "Austin, TX 78•••" },
  { name: "Chat senders", group: "Contact", example: "Alex K. 10:42 AM" },
  { name: "IPv4 addresses", group: "Network", example: "10.0.•.•" },
  { name: "IPv6 addresses", group: "Network", example: "2001:db8::••" },
];

export const faqs = [
  {
    q: "Does Veil upload my screenshots anywhere?",
    a: "No. OCR, detection and redaction all run on your machine. The original screenshot is held only in memory and nothing is written to disk until you choose to save the redacted copy.",
  },
  {
    q: "How fast is it?",
    a: "Small captures are checked in about 0.2 seconds. A full Retina window takes 2–3 seconds, almost all of it OCR. A small toast shows progress so you're never guessing.",
  },
  {
    q: "Will it interrupt me on every screenshot?",
    a: "Only when it finds something. Clean screenshots get a quiet \"No sensitive information found\" toast that disappears on its own. The editor opens only when there's something to hide.",
  },
  {
    q: "Why is blackout the default instead of blur?",
    a: "Blurred and pixelated text can sometimes be reconstructed. Veil offers blur for low-stakes items, but every secret starts blacked out, and blur is clearly marked as not secure.",
  },
  {
    q: "Which platforms are supported?",
    a: "macOS and Windows today, living in the menu bar or system tray. Linux and a browser extension are on the roadmap.",
  },
  {
    q: "What if it misses something?",
    a: "Drag on empty space in the editor to add your own box. Pro adds custom rules so your team's internal formats are caught every time.",
  },
];

export type RoadmapItem = { title: string; body: string; status: "Shipped" | "In progress" | "Planned" | "Exploring" };

export const roadmap: RoadmapItem[] = [
  { title: "Menu bar & tray app", body: "Watches the screenshot shortcut and checks every capture automatically.", status: "Shipped" },
  { title: "Three-layer detection", body: "Regex, two-model NER consensus and an ML line classifier, merged into one result.", status: "Shipped" },
  { title: "Box editor", body: "Click to cycle visible → blur → blackout, drag to move, draw your own.", status: "Shipped" },
  { title: "One-click installers", body: "A .dmg for macOS and an installer for Windows, OCR bundled, no terminal needed.", status: "Shipped" },
  { title: "Code signing", body: "Notarized macOS builds and signed Windows installers, so there is no first-launch warning.", status: "Planned" },
  { title: "Custom rules", body: "Teach Veil your internal ID formats, project codenames and customer names.", status: "In progress" },
  { title: "Redaction history", body: "A local, encrypted timeline of what was hidden and when, with no image content kept.", status: "Planned" },
  { title: "Auto-redact mode", body: "Skip the editor for high-confidence secrets and copy a clean image straight to the clipboard.", status: "Planned" },
  { title: "Team policies", body: "Admins push detector sets and rules to every seat. Enforce blackout-only for secrets.", status: "Planned" },
  { title: "Browser extension", body: "Catch secrets in screenshots pasted into Slack, Linear, Jira and GitHub on the web.", status: "Planned" },
  { title: "Linux support", body: "Native tray app for GNOME and KDE on Wayland and X11.", status: "Planned" },
  { title: "Live screen-share shield", body: "Mask secrets in real time while you present on Zoom, Meet or Teams.", status: "Exploring" },
  { title: "MDM & SSO", body: "Deploy with Jamf or Intune. SAML SSO and SCIM for Teams.", status: "Exploring" },
  { title: "Audit log export", body: "Counts-only compliance reports (SOC 2, HIPAA, PCI) without any captured content.", status: "Exploring" },
];

export const changelog = [
  {
    version: "0.3",
    date: "Dec 1, 2026",
    title: "Setup guide & polish",
    items: ["Step-by-step install for macOS and Windows", "Clipboard checks from the tray menu", "Clearer onboarding for Input Monitoring permission"],
  },
  {
    version: "0.2",
    date: "Dec 1, 2026",
    title: "The desktop app",
    items: [
      "Menu bar and tray app that watches the screenshot shortcut",
      "Redaction editor: cycle visible / blur / blackout, drag, draw",
      "Boxes snap to measured word positions so no edge of a secret stays readable",
      "Whole-token redaction for partially matched emails, URLs and keys",
    ],
  },
  {
    version: "0.1",
    date: "Dec 1, 2026",
    title: "Detection engine",
    items: [
      "On-device OCR with dark-theme inversion and smart upscaling",
      "Regex detectors for 30+ secret and PII types, Luhn-checked cards",
      "Two-model NER consensus for names, orgs and places",
      "ML line classifier plus Shannon-entropy check for random tokens",
      "F1 1.00 on dev and held-out synthetic sets",
    ],
  },
];

export const plans = [
  {
    name: "Personal",
    monthly: 0,
    yearly: 0,
    blurb: "Everything you need to stop leaking secrets in screenshots.",
    cta: "Download free",
    href: "/download",
    features: ["Unlimited screenshots", "All 30+ built-in detectors", "Box editor with blackout", "100% on-device", "macOS & Windows"],
  },
  {
    name: "Pro",
    monthly: 8,
    yearly: 6,
    blurb: "For engineers and support staff who share screens all day.",
    cta: "Join the Pro waitlist",
    href: "/#waitlist",
    featured: true,
    features: ["Everything in Personal", "Custom rules & word lists", "Auto-redact mode", "Encrypted local history", "Priority detector updates"],
  },
  {
    name: "Teams",
    monthly: 14,
    yearly: 11,
    blurb: "Org-wide policies without ever seeing anyone's screen.",
    cta: "Talk to us",
    href: "mailto:hello@veil.app",
    features: ["Everything in Pro", "Central policy sync", "Admin console", "SSO / SAML & SCIM", "Counts-only audit export"],
  },
];
