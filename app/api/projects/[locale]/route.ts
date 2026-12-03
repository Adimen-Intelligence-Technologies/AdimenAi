import { getAllProjects } from "@/lib/projects";
import { toLocalePath } from "@/lib/locale-path";
import { routing, type AppLocale } from "@/i18n/routing";

// Project index used by the WebMCP tools (app/components/WebMcpTools.tsx).
export async function GET(_request: Request, ctx: RouteContext<"/api/projects/[locale]">) {
  const { locale } = await ctx.params;
  if (!routing.locales.includes(locale as AppLocale)) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }
  const language = locale as AppLocale;

  const projects = (await getAllProjects(language)).map((project) => ({
    slug: project.slug,
    title: project.title,
    excerpt: project.excerpt,
    tags: project.tags,
    publishedAt: project.publishedAt,
    url: toLocalePath(language, `/actualidad/${project.slug}`),
  }));

  return Response.json({ projects });
}
