import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MatchProvider } from "@/components/MatchStore";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "Elf Match — find your elf",
  description:
    "Elf Match: the North Pole's #1 dating app. Swipe, match, and maybe find someone to clean your room.",
};

export const viewport: Viewport = {
  themeColor: "#0e0b10",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <MatchProvider>
          <Shell>{children}</Shell>
        </MatchProvider>
      </body>
    </html>
  );
}
