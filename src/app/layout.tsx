import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Cynbit Project Blueprint — Guided Project Scoping Prototype",
  description:
    "A working prototype that turns Cynbit's generic contact form into a guided scoping flow with an instant, costed project blueprint.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#0b1120] text-[#e8edf7]">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:bg-amber-400 focus:text-[#0b1120] focus:px-4 focus:py-2 focus:rounded-md font-medium"
        >
          Skip to content
        </a>
        <header className="border-b border-[#263355] bg-[#0d1526]">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="flex items-center gap-3" aria-label="Cynbit Blueprint home">
              <span aria-hidden="true" className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 font-mono text-sm font-bold text-[#0b1120]">
                {"</>"}
              </span>
              <span className="leading-tight">
                <span className="block font-semibold tracking-tight">Cynbit Blueprint</span>
                <span className="block text-xs text-[#94a3c0]">Project scoping prototype</span>
              </span>
            </Link>
            <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-4 text-sm">
              <Link href="/" className="hidden sm:inline text-[#c3cde2] hover:text-white">Overview</Link>
              <Link href="/admin" className="hidden sm:inline text-[#c3cde2] hover:text-white">Leads inbox</Link>
              <Link
                href="/blueprint"
                className="rounded-md bg-amber-400 px-4 py-2 font-semibold text-[#0b1120] hover:bg-amber-300"
              >
                Start your blueprint
              </Link>
            </nav>
          </div>
        </header>

        <main id="main" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-[#263355] bg-[#0d1526]">
          <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 text-sm text-[#94a3c0] space-y-2">
            <p>
              Independent working prototype built for the Cynbit Full Stack Developer Intern
              assessment by <span className="text-[#e8edf7] font-medium">Priyansh Arora</span>. Not an
              official Cynbit Technologies website — see the technical report in the GitHub repo.
            </p>
            <p>
              Current Cynbit site:{" "}
              <a className="underline hover:text-white" href="https://cynbit.in" target="_blank" rel="noreferrer">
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
