"use client";

import { Roboto } from "next/font/google";

import { type ErrorBoundaryProps, ErrorView } from "@/components/errors/ErrorView";
import { Logo } from "@/components/layout/Logo";

import "./globals.css";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--font-roboto", display: "swap" });

/** Errors in the root layout: replaces it, so it brings its own document, styles and font. */
export default function GlobalError(props: ErrorBoundaryProps) {
  return (
    <html lang="en" className={`${roboto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-ink-700">
        <title>Something went wrong – Tools Solutions</title>
        <header className="flex h-16 items-center border-b border-line bg-white px-4 shadow-rail">
          <Logo className="w-[110px]" />
        </header>
        <ErrorView {...props} />
      </body>
    </html>
  );
}
