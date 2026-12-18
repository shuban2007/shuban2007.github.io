import type { Metadata } from "next";
import CookieSubpageContent from "@/components/CookieSubpageContent";

export const metadata: Metadata = {
  title: "Cookie Policy — SHUBAN_OS | Shuban Shinde",
  description:
    "Cookie & Local Storage Policy for SHUBAN_OS: zero advertising or tracking cookies, transparent browser localStorage inspection and reset controls.",
};

export default function CookiePolicyPage() {
  return <CookieSubpageContent />;
}
