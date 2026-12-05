import type { MetadataRoute } from "next";
import { routing, type AppLocale } from "@/i18n/routing";
import { toLocalePath } from "@/lib/locale-path";
import { SITE_URL } from "@/lib/seo";
import { getAllProjects, type Project } from "@/lib/projects";
import { getTextsLastModified } from "@/lib/site-content";

// Rendered on request (data is cached in lib/projects.ts and lib/site-content.ts) so
// projects and texts edited through the MCP server show up without a new deploy.
export const dynamic = "force-dynamic";

/** Deploy date (next.config.ts `env`); lastmod of pages whose texts were never edited. */
const BUILD_TIME = process.env.BUILD_TIME || new Date().toISOString();

type StaticRoute = {
  path: string;
  /** Message key prefixes shown on the page: their last MCP edit is the page's lastmod. */
  texts: string[];
  /** The page lists news, so a new or edited news item also changes it. */
  showsProjects?: boolean;
};

// Every static, publicly indexable route under app/[locale]/.
const STATIC_ROUTES: StaticRoute[] = [
  {
    path: "/",
    texts: ["seo.home", "home", "hero", "servicesSection", "useCasesSection", "infoSection", "ctaSection", "faqSection", "contactBlock", "contactForm"],
    showsProjects: true,
  },
  { path: "/actualidad", texts: ["seo.projects", "projectsPage"], showsProjects: true },
  { path: "/contacto", texts: ["seo.contacto", "contactPage", "contactBlock", "contactForm"] },
  { path: "/diseno-web", texts: ["seo.webDesign", "webDesignPage"] },
  { path: "/formacion-ia-empresas", texts: ["seo.formacion", "formacionPage"] },
  { path: "/agentes-ia", texts: ["servicePages.agentes"] },
  { path: "/digitalizacion-empresas", texts: ["servicePages.digitalizacion"] },
  { path: "/apps-moviles", texts: ["servicePages.apps"] },
  { path: "/hosteleria", texts: ["seo.hosteleria", "hosteleriaPage"] },
  { path: "/privacidad", texts: ["seo.privacidad", "privacyPage"] },
  { path: "/terminos", texts: ["seo.terminos", "terminosPage"] },
];

/** Latest of several dates (ISO timestamps or YYYY-MM-DD), ignoring empty ones. */
function latest(...dates: (string | undefined)[]): string | undefined {
  let result: string | undefined;
  for (const date of dates) {
    if (date && (!result || Date.parse(date) > Date.parse(result))) result = date;
  }
  return result;
}

function projectLastModified(project: Project): string | undefined {
  return latest(project.updatedAt, project.publishedAt);
}

/** One <url> per language the page exists in, each listing the others as hreflang alternates. */
function entry(
  path: string,
  lastModified: string,
  locales: readonly AppLocale[] = routing.locales,
): MetadataRoute.Sitemap[number][] {
  const languages: Record<string, string> = {};
  for (const locale of locales) {
    languages[locale] = `${SITE_URL}${toLocalePath(locale, path)}`;
  }
  const defaultLocale = locales.includes(routing.defaultLocale) ? routing.defaultLocale : locales[0];
  languages["x-default"] = `${SITE_URL}${toLocalePath(defaultLocale, path)}`;

  return locales.map((locale) => ({
    url: `${SITE_URL}${toLocalePath(locale, path)}`,
    lastModified,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
    alternates: { languages },
  }));
}

/**
 * Published news with the languages each one is really written in. A news item with no
 * Basque translation is shown in Spanish at /eu/actualidad/<slug>, so that URL is left out:
 * it would be a duplicate of the Spanish page marked as Basque.
 */
async function getNewsWithLocales(): Promise<{ project: Project; locales: AppLocale[] }[]> {
  const perLocale = await Promise.all(routing.locales.map((locale) => getAllProjects(locale)));
  const bySlug = new Map<string, { project: Project; locales: AppLocale[] }>();

  routing.locales.forEach((locale, index) => {
    for (const project of perLocale[index]) {
      if (project.language !== locale) continue; // fallback to another language
      const item = bySlug.get(project.slug);
      if (item) item.locales.push(locale);
      else bySlug.set(project.slug, { project, locales: [locale] });
    }
  });

  return [...bySlug.values()];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const news = await getNewsWithLocales();
  const latestProject = latest(...news.map(({ project }) => projectLastModified(project)));

  const staticEntries = await Promise.all(
    STATIC_ROUTES.map(async (route) => {
      const textsEdited = await getTextsLastModified(route.texts);
      const lastModified = latest(textsEdited, route.showsProjects ? latestProject : undefined) ?? BUILD_TIME;
      return entry(route.path, lastModified);
    }),
  );

  return [
    ...staticEntries.flat(),
    ...news.flatMap(({ project, locales }) =>
      entry(`/actualidad/${project.slug}`, projectLastModified(project) ?? BUILD_TIME, locales),
    ),
  ];
}
