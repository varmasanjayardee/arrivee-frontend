import type { NextConfig } from "next";

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      // Django URLs need their trailing slash, so this rule must come first.
      { source: "/backend/:path*/", destination: `${apiUrl}/:path*/` },
      { source: "/backend/:path*", destination: `${apiUrl}/:path*` },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
