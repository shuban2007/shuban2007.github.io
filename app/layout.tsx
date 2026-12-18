import type { Metadata } from "next";
import { assetUrl } from "@/lib/asset-path";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://shuban2007.github.io/"),
  applicationName: "Shuban Shinde Portfolio",
  title: "Shuban Shinde — Interactive Portfolio",
  description:
    "Interactive retro workstation portfolio of Shuban Shinde — Creative Technologist, Full-Stack Builder, TCET AI & Data Science, and VISTA 2026 Hackathon Winner.",
  openGraph: {
    title: "Shuban Shinde — Interactive Portfolio",
    description:
      "Interactive retro desktop OS portfolio of Shuban Shinde showcasing live software demos, AI projects, and systems work.",
    siteName: "Shuban Shinde",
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
