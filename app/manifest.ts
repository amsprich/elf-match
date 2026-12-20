import type { MetadataRoute } from "next";

/**
 * The install manifest. Next serves this at /manifest.webmanifest, which the
 * <link rel="manifest"> in the layout metadata points at.
 *
 * `display: "standalone"` is the part that matters: once Elf Match is on the
 * home screen it opens in its own window with no browser chrome, so on the
 * tablet it looks like an app rather than a tab someone left open.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Elf Match",
    short_name: "Elf Match",
    description:
      "The North Pole's #1 dating app. Swipe, match, and maybe find someone to clean your room.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0e0b10",
    theme_color: "#0e0b10",
    lang: "en",
    categories: ["entertainment", "lifestyle"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      // Android crops the icon to whatever shape the launcher uses. The
      // maskable pair keeps the hat and the bell inside the safe circle so
      // nothing important gets trimmed off.
      {
        src: "/icons/icon-192-maskable.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Swipe", short_name: "Swipe", url: "/swipe" },
      { name: "Matches", short_name: "Matches", url: "/matches" },
    ],
  };
}
