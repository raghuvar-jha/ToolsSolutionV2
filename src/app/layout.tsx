import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import { site } from "@/lib/site";

import "./globals.css";

const roboto = Roboto({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-roboto",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: "Tools Solutions – Industrial Tools Online in India",
  description:
    "Buy industrial tools online from Tools Solutions, Noida: cutting & drilling, power tools, measuring instruments and more with GST invoices and pan-India delivery.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${roboto.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-white font-sans text-ink-700">
        {children}
      </body>
    </html>
  );
}

