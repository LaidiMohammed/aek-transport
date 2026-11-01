import type { MetadataRoute } from "next";

export default function Manifest(): MetadataRoute.Manifest {
  return {
    name: "NexTrans — Transport & Logistics ERP",
    short_name: "NexTrans",
    description: "Gestion de transport, de flotte et de fret.",
    start_url: "/",
    display: "standalone",
    background_color: "#090c14",
    theme_color: "#2563eb",
    orientation: "portrait",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
