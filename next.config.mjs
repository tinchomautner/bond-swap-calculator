/** @type {import('next').NextConfig} */
const repo = "bond-swap-calculator";
const isProd = process.env.NODE_ENV === "production";

const nextConfig = {
  output: "export",            // genera sitio estático en /out
  images: { unoptimized: true },
  basePath: isProd ? `/${repo}` : "",
  assetPrefix: isProd ? `/${repo}/` : "",
  trailingSlash: true
};

export default nextConfig;
