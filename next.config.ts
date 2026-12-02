import type { NextConfig } from "next";

/** Extra hosts from env, e.g. ALLOWED_DEV_ORIGINS=abc.trycloudflare.com,my-tunnel.example.com */
const envOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((value) => value.trim())
  .filter(Boolean);

/**
 * Hosts used when opening the app from phone / port-forward / Tailscale.
 * allowedDevOrigins: hostname only (no scheme/port).
 * serverActions.allowedOrigins: host may include :port (IP patterns absorb :port in the last label).
 */
const remoteDevHosts = [
  "127.0.0.1",
  "192.168.*.*",
  "10.*.*.*",
  "172.*.*.*",
  "100.*.*.*", // Tailscale CGNAT
  "**.trycloudflare.com",
  "**.ngrok-free.app",
  "**.ngrok.io",
  "**.loca.lt",
  ...envOrigins,
];

const nextConfig: NextConfig = {
  allowedDevOrigins: remoteDevHosts,
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:3000",
        "127.0.0.1:3000",
        ...remoteDevHosts,
      ],
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  agentRules: false,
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
