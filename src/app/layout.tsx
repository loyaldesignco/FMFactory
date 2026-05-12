import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FMFactory — Design handoff portal",
  description: "Hand off product artwork to factories with mockups, specs, and pin maps.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
