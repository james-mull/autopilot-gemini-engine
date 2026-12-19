import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gemini Autopilot Money Engine — Outreach, Video Factory & SEO Publisher",
  description:
    "Unified 3-engine Gemini automation hub: Local B2B Outreach, Faceless Video + Affiliate Factory, and Programmatic SEO Auto-Publisher.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-zinc-950 text-zinc-100">
        {children}
      </body>
    </html>
  );
}
