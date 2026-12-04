import type { NextConfig } from "next";
import path from "path";
import createNextIntlPlugin from 'next-intl/plugin';
import { legacyRedirects } from './lib/legacy-urls';

const withNextIntl = createNextIntlPlugin('./i18n.ts');

const nextConfig: NextConfig = {
  // Inlined at build time: the deploy date, used as the sitemap's lastmod for pages
  // whose texts were never edited through the MCP server (app/sitemap.ts).
  env: {
    BUILD_TIME: new Date().toISOString(),
  },
  images: {
    // Project images uploaded through the MCP server (Vercel Blob, public store).
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
  },
  turbopack: {
    root: path.resolve(__dirname),
  },
  // The English version (ADAIDEV-175) and the old blog were removed but are still indexed:
  // the pages with an equivalent get a 301, the rest a 410 Gone (proxy.ts).
  async redirects() {
    return [
      // statusCode 301 (not permanent: true, which is a 308) so the redirect is
      // read as a canonical move by search engines.
      // Old blog and English URLs: exact map in lib/legacy-urls.ts. Whatever old URL
      // isn't listed there gets 410 Gone from proxy.ts (which runs after these).
      ...legacyRedirects(),
      // The projects section moved from /proyectos to /actualidad (same slugs).
      { source: '/proyectos', destination: '/actualidad', statusCode: 301 },
      { source: '/proyectos/:slug', destination: '/actualidad/:slug', statusCode: 301 },
      { source: '/eu/proyectos', destination: '/eu/actualidad', statusCode: 301 },
      { source: '/eu/proyectos/:slug', destination: '/eu/actualidad/:slug', statusCode: 301 },
      // Spanish has no prefix (localePrefix 'as-needed'): the next-intl proxy sends /es/* to /*
      // with a temporary 307, which would chain 307 → 301. These run before the proxy, so the
      // old /es/ URLs go straight to their final address with a single 301.
      { source: '/es/proyectos', destination: '/actualidad', statusCode: 301 },
      { source: '/es/proyectos/:slug', destination: '/actualidad/:slug', statusCode: 301 },
      { source: '/es/blog/:path*', destination: '/actualidad', statusCode: 301 },
    ];
  },
  // WebMCP origin trial token (https://developer.chrome.com/origintrials), see app/components/WebMcpTools.tsx.
  async headers() {
    const token = process.env.WEBMCP_ORIGIN_TRIAL_TOKEN;
    if (!token) return [];
    return [{ source: "/:path*", headers: [{ key: "Origin-Trial", value: token }] }];
  },
};

export default withNextIntl(nextConfig);
