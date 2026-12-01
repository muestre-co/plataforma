import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // ISR clásico: perfiles en HTML estático y 404 real para rutas que no existen.
  cacheComponents: false,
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
