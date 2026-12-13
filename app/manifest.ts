import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Five a Day",
    short_name: "Five a Day",
    description: "Drop in a few dollars a day and build a giving habit with charities graded from their public tax filings.",
    start_url: "/",
    display: "standalone",
    background_color: "#14432f",
    theme_color: "#14432f",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
