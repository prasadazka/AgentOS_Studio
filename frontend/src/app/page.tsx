import type { Metadata, Viewport } from "next";
import Home from "@/components/site/Home";
import { geist, geistMono } from "@/components/site/fonts";

export const metadata: Metadata = {
  title: "Sydiqa: AI agents do the work. Your people sign off.",
  description:
    "Sydiqa runs record-heavy workflows with AI agents, and stops for a person's approval at the steps you choose.",
};

export const viewport: Viewport = {
  themeColor: "#F7F4E8",
  viewportFit: "cover",
};

export default function HomePage() {
  return (
    <div className={`${geist.variable} ${geistMono.variable}`}>
      <Home />
    </div>
  );
}
