import type { Metadata, Viewport } from "next";
import "./globals.css";
import { MatchProvider } from "@/components/MatchStore";
import Shell from "@/components/Shell";

export const metadata: Metadata = {
  title: "Elf Match — find your elf",
  description:
    "Elf Match: the North Pole's #1 dating app. Swipe, match, and maybe find someone to clean your room.",
  // Next serves app/manifest.ts here. Without this link the browser never
  // offers to install the app.
  manifest: "/manifest.webmanifest",
  applicationName: "Elf Match",
  icons: {
    icon: [
      { url: "/icons/icon.svg", type: "image/svg+xml" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  // iOS ignores the manifest's display mode. These are what make "Add to Home
  // Screen" open Elf Match full screen instead of in Safari.
  appleWebApp: {
    capable: true,
    title: "Elf Match",
    statusBarStyle: "black",
  },
  other: {
    // Next only emits the standardised `mobile-web-app-capable`. Safari still
    // reads the apple-prefixed name, and without it an older iPad opens the
    // home-screen icon in a Safari tab instead of its own window.
    "apple-mobile-web-app-capable": "yes",
  },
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
