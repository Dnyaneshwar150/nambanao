import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  transpilePackages: ["@repo/shared", "@repo/env"],
  // Stop `next dev` from generating apps/web/AGENTS.md and CLAUDE.md; our guidance lives in .claude/CLAUDE.md.
  agentRules: false,
};

export default nextConfig;
