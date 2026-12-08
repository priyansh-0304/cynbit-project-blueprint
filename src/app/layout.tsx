import type { Metadata } from "next";
import { Geist_Mono, Manrope, Plus_Jakarta_Sans } from "next/font/google";
import Link from "next/link";
import "./globals.css";

// Same typefaces cynbit.in uses (--font-headline / --font-body in their CSS).
const headline = Plus_Jakarta_Sans({ variable: "--font-headline", subsets: ["latin"] });
const body = Manrope({ variable: "--font-body", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cynbit Project Blueprint — Guided Project Scoping Prototype",
  description:
    "A working prototype that turns Cynbit's generic contact form into a guided scoping flow with an instant, costed project blueprint.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${headline.variable} ${body.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#f7fafa] text-[#181c1d]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-[#006067] focus:text-white focus:px-4 focus:py-2 focus:rounded-md font-medium"
        >
          Skip to content
        </a>
        <header className="border-b border-[#d3dede] bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-3" aria-label="Cynbit Blueprint home">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#006067] font-mono text-sm font-bold text-white">
                {"</>"}
              </span>
              <span className="leading-tight">
                <span className="block font-semibold tracking-tight">Cynbit Blueprint</span>
                <span className="block text-xs text-[#3e494a]">Project scoping prototype</span>
              </span>
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4 text-sm">
              <Link href="/" className="hidden sm:inline text-[#2f3a3b] hover:text-[#006067]">Overview</Link>
              <Link href="/admin" className="hidden sm:inline text-[#2f3a3b] hover:text-[#006067]">Leads inbox</Link>
              <Link
                href="/blueprint"
                className="rounded-md bg-[#006067] px-4 py-2 font-semibold text-white hover:bg-[#004d53]"
              >
                Start your blueprint
              </Link>
            </nav>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-[#d3dede] bg-white">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 text-sm text-[#3e494a] space-y-2">
            <p>
              Independent working prototype built for the Cynbit Full Stack Developer Intern
              assessment by <span className="text-[#181c1d] font-medium">Priyansh Arora</span>. Not an
              official Cynbit Technologies website — see the technical report in the GitHub repo.
            </p>
            <p>
              Current Cynbit site:{" "}
              <a className="underline hover:text-[#006067]" href="https://cynbit.in" target="_blank" rel="noreferrer">
                cynbit.in
              </a>{" "}
              · Jaipur, Rajasthan
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
