import localFont from "next/font/local";

// Geist for all interface text, Geist Mono for labels, IDs, code and numbers.
export const geist = localFont({
  src: "../app/fonts/GeistVF.woff",
  weight: "100 900",
  variable: "--font-geist",
  display: "swap",
});

export const geistMono = localFont({
  src: "../app/fonts/GeistMonoVF.woff",
  weight: "100 900",
  variable: "--font-geist-mono",
  display: "swap",
});
