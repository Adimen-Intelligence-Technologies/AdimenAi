import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { toLocalePath } from "@/lib/locale-path";
import { SITE_URL } from "@/lib/seo";
import { getAllProjects } from "@/lib/projects";

// Rendered on request (data is cached in lib/projects.ts) so projects published
// through the MCP server show up without a new deploy.
export const dynamic = "force-dynamic";

// Every static, publicly indexable route under app/[locale]/.
const STATIC_ROUTES = [
  "/",
  "/proyectos",
  "/contacto",
  "/diseno-web",
  "/formacion-ia-empresas",
  "/agentes-ia",
  "/digitalizacion-empresas",
  "/apps-moviles",
  "/hosteleria",
  "/privacidad",
  "/terminos",
];

function entry(path: string, lastModified?: string): MetadataRoute.Sitemap[number][] {
  const languages: Record<string, string> = {};
  for (const locale of routing.locales) {
    languages[locale] = `${SITE_URL}${toLocalePath(locale, path)}`;
  }
  languages["x-default"] = `${SITE_URL}${toLocalePath(routing.defaultLocale, path)}`;

  return routing.locales.map((locale) => ({
    url: `${SITE_URL}${toLocalePath(locale, path)}`,
    lastModified: lastModified || undefined,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getAllProjects(routing.defaultLocale);
  return [
    ...STATIC_ROUTES.flatMap((path) => entry(path)),
    ...projects.flatMap((project) => entry(`/proyectos/${project.slug}`, project.publishedAt)),
  ];
}
