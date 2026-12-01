import type { Metadata, Viewport } from "next";
import Home from "@/components/site/Home";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: `${BRAND.name}: ${BRAND.tagline}`,
  description: BRAND.description,
};

export const viewport: Viewport = {
  themeColor: "#F7F4E8",
  viewportFit: "cover",
};

export default function HomePage() {
  return <Home />;
}
