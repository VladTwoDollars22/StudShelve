import type { MetadataRoute } from "next";

// Web app manifest (served at /manifest.webmanifest). Icons come from public/brand/png.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "StudShelve",
    short_name: "StudShelve",
    description: "Say what's due. See what's today.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    categories: ["education", "productivity"],
    icons: [
      { src: "/brand/png/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/png/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/png/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
