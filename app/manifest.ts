import type { MetadataRoute } from "next";

// Lets phones "Add to Home Screen" with the PVS icon (first step towards an app later).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "PVS Silks",
    short_name: "PVS Silks",
    description: "Silk sarees woven to order in Panjakalipatti, Salem district.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF7EE",
    theme_color: "#7A1625",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
