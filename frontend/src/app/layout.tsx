import type { Metadata } from "next";
import { Plus_Jakarta_Sans, MuseoModerno } from "next/font/google";
import "./globals.css";
import TopNav from "@/components/layout/TopNav";
import AuthGate from "@/components/layout/AuthGate";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

// Wordmark only — "Agent OS" in the brand lockup
const museo = MuseoModerno({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-museo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AgentOS Studio",
  description: "Build and manage AI agents with ease",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="stylesheet"
          href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"
        />
      </head>
      <body className={`${jakarta.variable} ${museo.variable} font-sans antialiased`}>
        <AuthGate>
          <div className="flex h-screen flex-col overflow-hidden">
            <TopNav />
            <main className="flex-1 overflow-auto">{children}</main>
          </div>
        </AuthGate>
      </body>
    </html>
  );
}
