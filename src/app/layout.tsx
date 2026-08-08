import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Texting Now — A Text-Based MMORPG",
  description:
    "Texting Now: a deep browser MMORPG in text. Create a character, explore the Verge, fight wardens, enhance gear and refuse the succession.",
};

export const viewport: Viewport = {
  themeColor: "#06070c",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
