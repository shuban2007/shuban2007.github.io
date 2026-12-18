import type { Metadata } from "next";
import AboutSubpageContent from "@/components/AboutSubpageContent";

export const metadata: Metadata = {
  title: "About — Shuban Shinde | SHUBAN_OS",
  description:
    "About Shuban Shinde — B.Tech AI & Data Science at TCET, VISTA 2026 Hackathon Winner, 7-phase engineering timeline, creative & technical stack, and 6 open-source repositories.",
};

export default function AboutPage() {
  return <AboutSubpageContent />;
}
