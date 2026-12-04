import type { Metadata } from "next";
import { routing, type AppLocale } from "@/i18n/routing";
import { toLocalePath } from "@/lib/locale-path";

export const SITE_URL = "https://www.adimenai.com";
export const SITE_NAME = "AdimenAI";
export const DEFAULT_OG_IMAGE = "/logo/adimenai-logo.png";
/** @id of the company node (ProfessionalService in app/layout.tsx); reference it as provider/publisher. */
export const ORGANIZATION_ID = `${SITE_URL}/#empresa`;
/** @id of the WebSite node (app/layout.tsx). */
export const WEBSITE_ID = `${SITE_URL}/#web`;

/**
 * Compact company node for provider/author/publisher. Same @id as the full node in
 * app/layout.tsx, with name/url/logo repeated because Google's validators check each
 * block on its own and require `name` (Course.provider, Article.publisher…).
 */
export const ORGANIZATION_REF = {
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: { "@type": "ImageObject", url: `${SITE_URL}${DEFAULT_OG_IMAGE}` },
} as const;

const OG_LOCALE_MAP: Record<AppLocale, string> = {
  es: "es_ES",
  eu: "eu_ES",
};

function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

type BuildMetadataOptions = {
  locale: AppLocale;
  path: string;
  title: string;
  description: string;
  ogImage?: string;
  type?: "website" | "article";
  publishedTime?: string;
};

export function buildMetadata({
  locale,
  path,
  title,
  description,
  ogImage,
  type = "website",
  publishedTime,
}: BuildMetadataOptions): Metadata {
  const canonical = absoluteUrl(toLocalePath(locale, path));
  const image = absoluteUrl(ogImage ?? DEFAULT_OG_IMAGE);

  const languages: Record<string, string> = {};
  for (const loc of routing.locales) {
    languages[loc] = absoluteUrl(toLocalePath(loc, path));
  }
  languages["x-default"] = absoluteUrl(toLocalePath(routing.defaultLocale, path));

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical,
      languages,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: OG_LOCALE_MAP[locale],
      type,
      images: [{ url: image }],
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function buildBreadcrumbJsonLd(locale: AppLocale, items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(toLocalePath(locale, item.path)),
    })),
  };
}
