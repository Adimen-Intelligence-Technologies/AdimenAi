import { ProjectPage } from "@/app/components/projects/ProjectPage";
import { getCurrentSlugFor, getProjectBySlug, getProjectImage } from "@/lib/projects";
import { toLocalePath } from "@/lib/locale-path";
import type { AppLocale } from "@/i18n/routing";
import type { Metadata } from "next";
import { buildMetadata } from "@/lib/seo";
import { notFound, permanentRedirect } from "next/navigation";

// Projects come from MongoDB and can change at any time (via MCP), so pages are
// rendered on request; the data itself is cached in lib/projects.ts.
type Props = {
  params: Promise<{
    locale: string;
    slug: string;
  }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = await getProjectBySlug(slug, locale as AppLocale);

  if (!project) {
    return buildMetadata({
      locale: locale as AppLocale,
      path: `/actualidad/${slug}`,
      title: "AdimenAI",
      description: "",
    });
  }

  return buildMetadata({
    locale: locale as AppLocale,
    path: `/actualidad/${slug}`,
    title: `${project.title} | AdimenAI`,
    description: project.metaDescription,
    ogImage: getProjectImage(project),
    type: "article",
    publishedTime: project.publishedAt || undefined,
  });
}

export default async function LocaleProjectPage({ params }: Props) {
  const { locale, slug } = await params;

  if (!(await getProjectBySlug(slug, locale as AppLocale))) {
    // The project was renamed: keep old links and rankings with a 301.
    const currentSlug = await getCurrentSlugFor(slug);
    if (currentSlug) permanentRedirect(toLocalePath(locale, `/actualidad/${currentSlug}`));
    notFound();
  }

  return <ProjectPage slug={slug} locale={locale as AppLocale} />;
}
