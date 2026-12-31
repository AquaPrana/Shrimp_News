import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets teammates open the local dev server through a Cloudflare quick tunnel, VS Code port forwarding or the office LAN.
  allowedDevOrigins: ["*.trycloudflare.com", "**.devtunnels.ms", "192.168.88.6", "192.168.1.42"],
  images: {
    // Keep resized photos for a week; uploads get a new file name when they change.
    minimumCacheTTL: 604800,
    remotePatterns: [
      { protocol: "https", hostname: "shrimp.news" },
      { protocol: "https", hostname: "www.shrimp.news" },
      { protocol: "https", hostname: "**.hostinger.com" },
      { protocol: "https", hostname: "**.hostingersite.com" },
      { protocol: "https", hostname: "**.amazonaws.com" },
      { protocol: "https", hostname: "**.cloudfront.net" },
    ],
  },
};

export default nextConfig;
