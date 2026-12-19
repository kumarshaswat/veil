import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Nav } from "@/components/nav";
import { Footer } from "@/components/footer";
import "./globals.css";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL("https://veil.app"),
  title: { default: "Veil: Screenshots that hide your secrets", template: "%s · Veil" },
  description:
    "Veil catches API keys, passwords, card numbers and personal data in your screenshots and blacks them out before you paste. 100% on-device.",
  openGraph: { type: "website", siteName: "Veil" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#202129" },
    { media: "(prefers-color-scheme: light)", color: "#ecebf5" },
  ],
};

// Runs before paint so there's no theme flash. Dark unless the user picked light.
const themeScript = `document.documentElement.classList.toggle("dark", localStorage.getItem("theme") !== "light")`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} dark antialiased`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded focus:bg-fg focus:px-3 focus:py-2 focus:text-bg">
          Skip to content
        </a>
        <Nav />
        {/* 65px = h-16 nav + its 1px border */}
        <main id="main" className="-mt-[65px] flex-1">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
