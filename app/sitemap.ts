import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Solo la home: /wishlist è lo stesso form e le farebbe concorrenza su Google.
// "use cache" sennò new Date() rende la sitemap dinamica con i Cache Components.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
  ];
}
