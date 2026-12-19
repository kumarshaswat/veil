"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import { Button, Container, Logo } from "./ui";

const links = [
  { href: "/#features", label: "Features" },
  { href: "/security", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: "/roadmap", label: "Roadmap" },
  { href: "/changelog", label: "Changelog" },
];

export function ThemeToggle() {
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  };
  return (
    <button
      onClick={toggle}
      aria-label="Toggle color theme"
      className="grid size-9 place-items-center rounded-md border border-line text-muted transition hover:text-fg"
    >
      <Sun className="hidden size-4 dark:block" />
      <Moon className="size-4 dark:hidden" />
    </button>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const path = usePathname();

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const pill = scrolled && !open;
  // Scrolled (md+): logo and right-side actions slide away; the centre link pill stays and gains the CTA.
  const away = `transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${
    pill ? "md:pointer-events-none md:-translate-y-[150%] md:opacity-0" : ""
  }`;
  return (
    // Fixed 65px tall either way, so the page never jumps.
    <header
      className={`sticky top-0 z-50 h-[65px] ${scrolled || open ? "" : "dark"} ${open ? "bg-bg" : ""}`}
    >
      <Container className="relative flex h-16 items-center justify-between">
        <Link href="/" aria-label="Veil home" className={away}>
          <Logo />
        </Link>
        <nav
          className={`absolute left-1/2 top-3 hidden -translate-x-1/2 items-center overflow-hidden rounded-full border border-line p-[3px] backdrop-blur-[14px] backdrop-saturate-150 transition-[background-color,box-shadow] duration-300 md:flex ${
            pill ? "bg-bg/75 shadow-lg shadow-black/20" : "bg-bg/30"
          }`}
        >
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-full px-3.5 py-2 text-sm transition hover:bg-fg/10 hover:text-fg ${
                path === l.href ? "bg-fg/10 text-fg" : "text-muted"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <span
            aria-hidden={!pill}
            className={`grid transition-all duration-500 ease-[cubic-bezier(0.65,0,0.35,1)] ${
              pill
                ? "ml-1 grid-cols-[1fr] opacity-100"
                : "grid-cols-[0fr] opacity-0"
            }`}
          >
            {/* Clip box runs 40px past the button (pr/-mr cancel in layout) and fades out over
                that strip, so the reveal edge is soft; the pill's own overflow-hidden keeps the
                button inside the pill while it widens. */}
            <span className="-mr-10 overflow-hidden pr-10 [mask-image:linear-gradient(90deg,#000_calc(100%-40px),transparent)]">
              <Button
                href="/download"
                className={`h-9! rounded-full! whitespace-nowrap transition-[filter] duration-500 ${pill ? "blur-0" : "blur-sm"}`}
                tabIndex={pill ? 0 : -1}
              >
                Download
              </Button>
            </span>
          </span>
        </nav>
        <div className={`flex items-center gap-2 ${away}`}>
          <ThemeToggle />
          <Button href="/download" className="hidden h-9 sm:inline-flex">
            Download
          </Button>
          <button
            className="grid size-9 place-items-center rounded-md border border-line md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={open}
          >
            {open ? <X className="size-4" /> : <Menu className="size-4" />}
          </button>
        </div>
      </Container>
      {open && (
        <Container className="flex flex-col gap-1 border-b border-line bg-bg pb-6 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="rounded-lg px-2 py-3 text-lg"
            >
              {l.label}
            </Link>
          ))}
          <Button href="/download" className="mt-3">
            Download for free
          </Button>
        </Container>
      )}
    </header>
  );
}
