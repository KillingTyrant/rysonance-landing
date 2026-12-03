import type { NextConfig } from "next";

// Header di sicurezza.
// frame-ancestors / X-Frame-Options: niente sito dentro iframe altrui (clickjacking
// sul form). È l'unica regola della CSP per ora: farla completa vuol dire
// elencare tutti i domini di iubenda.
// Referrer-Policy: fuori mandiamo solo il dominio, non la query con l'email.
const SECURITY_HEADERS = [
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
];

const nextConfig: NextConfig = {
  // Pagine statiche, i form arrivano in streaming (vedi live-wishlist-form)
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // AVIF dove si può (più leggero), sennò WebP
  images: { formats: ["image/avif", "image/webp"] },
  headers() {
    return [{ source: "/:path*", headers: SECURITY_HEADERS }];
  },
  redirects() {
    return [
      {
        // vecchi link a /privacy: la policy ora è su iubenda.
        // Stesso URL di PRIVACY_POLICY_URL (components/layout/iubenda.ts),
        // che qui non si può importare.
        source: "/privacy",
        destination: "https://www.iubenda.com/privacy-policy/23677761",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
