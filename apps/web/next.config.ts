import { existsSync } from "node:fs"
import path from "node:path"
import type { NextConfig } from "next"

// Secrets live in the repo-root .env.local (shared by every app and package).
// Next only reads apps/web/.env*, so load the root file here. Values already
// in the environment (Vercel, CI) win: loadEnvFile never overrides them.
// The config may be compiled to CommonJS or loaded as ESM, so neither
// __dirname nor import.meta is reliable: walk up from the working directory
// to the workspace root (the folder with pnpm-workspace.yaml) instead.
function findRootEnv(): string | undefined {
  let dir = process.cwd()
  for (;;) {
    if (existsSync(path.join(dir, "pnpm-workspace.yaml"))) {
      const file = path.join(dir, ".env.local")
      return existsSync(file) ? file : undefined
    }
    const parent = path.dirname(dir)
    if (parent === dir) return undefined
    dir = parent
  }
}

const rootEnv = findRootEnv()
if (rootEnv) {
  try {
    process.loadEnvFile(rootEnv)
  } catch (error) {
    console.warn(`Could not load ${rootEnv}:`, error)
  }
}

const nextConfig: NextConfig = {
  transpilePackages: ["@buzzlidesk/shared", "@buzzlidesk/db"],
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/login", destination: "/auth/sign-in", permanent: false },
      { source: "/signup", destination: "/auth/sign-up", permanent: false },
    ]
  },
}

export default nextConfig
