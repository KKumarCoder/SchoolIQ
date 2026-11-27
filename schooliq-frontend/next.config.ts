import type { NextConfig } from "next";
import fs from "fs";
import path from "path";

const monorepoRoot = path.resolve(__dirname, "..");
const hasWorkspaceRootNodeModules = fs.existsSync(path.join(monorepoRoot, "node_modules"));
const tracingRoot = hasWorkspaceRootNodeModules ? monorepoRoot : path.resolve(__dirname);

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingRoot: tracingRoot,
  serverExternalPackages: ["@aws-sdk/client-s3"],
  productionBrowserSourceMaps: false,
  enablePrerenderSourceMaps: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "framer-motion"],
    webpackMemoryOptimizations: true,
    serverSourceMaps: false,
  },
  turbopack: {
    root: tracingRoot,
  },
};

export default nextConfig;
