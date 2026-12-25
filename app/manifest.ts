import type { MetadataRoute } from "next";

/** Zo kun je de site op je beginscherm zetten. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Del Fuego Pinball", short_name: "Del Fuego", description: "Flippertoernooien in Weert", lang: "nl", start_url: "/", display: "standalone",
    background_color: "#070403", theme_color: "#070403",
    icons: [{ src: "/icon.png", sizes: "512x512", type: "image/png" }, { src: "/apple-icon.png", sizes: "180x180", type: "image/png", purpose: "any" }],
  };
}
