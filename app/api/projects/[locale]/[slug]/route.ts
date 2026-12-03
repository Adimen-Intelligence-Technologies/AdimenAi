import { getProjectBySlug } from "@/lib/projects";
import { toLocalePath } from "@/lib/locale-path";
import { routing, type AppLocale } from "@/i18n/routing";

// Full project content used by the WebMCP tools (app/components/WebMcpTools.tsx).
export async function GET(_request: Request, ctx: RouteContext<"/api/projects/[locale]/[slug]">) {
  const { locale, slug } = await ctx.params;
  const project = routing.locales.includes(locale as AppLocale)
    ? await getProjectBySlug(slug, locale as AppLocale)
    : null;

  if (!project) {
    return Response.json({ error: "not_found" }, { status: 404 });
  }

  const language = locale as AppLocale;
  return Response.json({
    slug: project.slug,
    title: project.title,
    excerpt: project.excerpt,
    tags: project.tags,
    publishedAt: project.publishedAt,
    url: toLocalePath(language, `/actualidad/${project.slug}`),
    content: project.content,
  });
}
