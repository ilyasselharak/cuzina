import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CUZINA — L'électroménager autrement",
    short_name: "CUZINA",
    start_url: "/",
    display: "standalone",
    background_color: "#F5F1E8",
    theme_color: "#142D26",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
