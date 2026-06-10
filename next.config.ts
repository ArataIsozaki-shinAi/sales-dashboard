import type { NextConfig } from "next";

// GitHub Pages では https://<user>.github.io/sales-dashboard/ 配下で配信されるため
// CI から GITHUB_PAGES=true を渡して basePath を切り替える
const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: "export",
  basePath: isGitHubPages ? "/sales-dashboard" : "",
  images: { unoptimized: true },
};

export default nextConfig;
