import type { MetadataRoute } from "next";
import { SITE_URL } from "./site";

// Tutto aperto, anche ai crawler delle IA. La pagina di disiscrizione ha già
// il suo noindex: se la bloccassi qui non verrebbe letto.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
