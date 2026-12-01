import type { Metadata } from "next";
import DesignSystem from "./DesignSystem";

export const metadata: Metadata = {
  title: "Design system · Sydiqa",
  robots: { index: false, follow: false },
};

export default function DesignSystemPage() {
  return <DesignSystem />;
}
