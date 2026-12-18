import type { Metadata } from "next";
import { assetUrl } from "@/lib/asset-path";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://shuban2007.github.io/"),
  applicationName: "shuban.githubpages",
  title: "shuban.githubpages // Shuban Shinde — Retro Arcade Workstation",
  description:
    "Interactive retro arcade Windows OS portfolio of Shuban Shinde — Creative Technologist, TCET AI & Data Science, VISTA 2026 Hackathon Winner. Explore live demos for RexMusic, Astra, ConCom, PhishGuard AI, ENV.MONITOR, and Data Peel.",
  openGraph: {
    title: "shuban.githubpages // Shuban Shinde — Retro Arcade Workstation",
    description:
      "Interactive retro arcade Windows OS portfolio (shuban.githubpages) by Shuban Shinde.",
    siteName: "shuban.githubpages",
    url: "https://shuban2007.github.io/",
    type: "website",
  },
  icons: {
    icon: [
      { url: assetUrl("/icon.png"), type: "image/png" },
      { url: assetUrl("/favicon.ico"), sizes: "any" },
    ],
    shortcut: assetUrl("/favicon.ico"),
    apple: assetUrl("/apple-icon.png"),
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-void text-putty-light antialiased">
        {children}
      </body>
    </html>
  );
}
