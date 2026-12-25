import type { NextConfig } from "next";
import { VERSIE } from "./components/game/echt/versie";

const config: NextConfig = {
  images: {
    qualities: [75, 88],
    // De plaatjes van de kasten krijgen een nummer mee, zodat een nieuwe opname meteen te zien is. Tijdens het bouwen verandert dat nummer steeds.
    localPatterns: [{ pathname: "/spel/**", ...(process.env.NODE_ENV === "production" ? { search: `?v=${VERSIE}` } : {}) }, { pathname: "/**", search: "" }],
    remotePatterns: process.env.SUPABASE_URL
      ? [{ protocol: "https", hostname: new URL(process.env.SUPABASE_URL).hostname, pathname: "/storage/v1/object/public/fotos/**" }]
      : [],
  },
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  poweredByHeader: false,
  // Nederlands staat op /, Engels op /en. Vanbinnen heet Nederlands /nl.
  async rewrites() {
    return { beforeFiles: [], fallback: [], afterFiles: [
      { source: "/", destination: "/nl" },
      { source: "/:path((?!(?:en|nl|api|_next)(?:/|$)).*)", destination: "/nl/:path" },
    ] };
  },
  async redirects() {
    return [{ source: "/nl", destination: "/", permanent: false }, { source: "/nl/:path((?!.*opengraph-image).*)", destination: "/:path", permanent: false }];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default config;
