import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emits .next/standalone/server.js with only the files the server imports, so the image stays small.
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
