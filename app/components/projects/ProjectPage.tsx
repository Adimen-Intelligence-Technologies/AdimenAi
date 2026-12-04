import { getProjectBySlug, getProjectImage, getRelatedProjects } from "@/lib/projects";
import { Wrapper } from "../Wrapper";
import { MarkdownBody } from "./MarkdownBody";
import { ProjectContactEmbed } from "./ProjectContactEmbed";
import { ProjectCard } from "../ui/ProjectCard";
import { JsonLd } from "../seo/JsonLd";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { toLocalePath } from "@/lib/locale-path";
import { DEFAULT_OG_IMAGE, ORGANIZATION_ID, SITE_URL, SITE_NAME } from "@/lib/seo";
import { skipImageOptimization } from "@/lib/utils";
import type { AppLocale } from "@/i18n/routing";

type Props = {
  slug: string;
  locale: AppLocale;
};

// Writers can place the form with `{{contacto}}` or `<!-- contacto -->` on its own line.
const CONTACT_MARKER = /^[ \t]*(?:\{\{\s*contact[oa]?\s*\}\}|<!--\s*contact[oa]?\s*-->)[ \t]*$/gim;

// The title is already rendered in the page header, so drop a leading `# Title`.
function stripLeadingTitle(content: string): string {
  return content.replace(/^\s*#\s+[^\n]*\n/, "");
}

// Splits the markdown where the contact form goes: at the marker if present,
// otherwise before the middle `##` section, otherwise at the end.
function splitForContact(content: string): [string, string] {
  const markerParts = content.split(CONTACT_MARKER);
  if (markerParts.length > 1) {
    return [markerParts[0], markerParts.slice(1).join("\n")];
  }

  const lines = content.split("\n");
  const headingLines: number[] = [];
  let inFence = false;
  lines.forEach((line, i) => {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    if (!inFence && /^##\s/.test(line)) headingLines.push(i);
  });

  if (headingLines.length < 2) {
    return [content, ""];
  }

  const splitAt = headingLines[Math.ceil(headingLines.length / 2)] ?? headingLines[headingLines.length - 1];
  return [lines.slice(0, splitAt).join("\n"), lines.slice(splitAt).join("\n")];
}

function dateLocale(locale: string): string {
  return locale === "eu" ? "eu-ES" : "es-ES";
}

export async function ProjectPage({ slug, locale }: Props) {
  const language = locale;
  const project = await getProjectBySlug(slug, language);

  if (!project) {
    notFound();
  }

  const t = await getTranslations({ locale: language, namespace: "projectPage" });
  const backToListHref = toLocalePath(language, "/actualidad");
  const projectUrl = `${SITE_URL}${toLocalePath(language, `/actualidad/${slug}`)}`;
  const coverImage = getProjectImage(project);
  const coverImageUrl = /^https?:\/\//.test(coverImage) ? coverImage : `${SITE_URL}${coverImage}`;
  const relatedProjects = await getRelatedProjects(project, language, 4);
  const [beforeContact, afterContact] = splitForContact(stripLeadingTitle(project.content));

  // Same @id as the company node in app/layout.tsx; name/url/logo repeated so the
  // article is valid on its own for tools that don't merge nodes by @id.
  const organization = {
    "@type": "Organization",
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: `${SITE_URL}${DEFAULT_OG_IMAGE}` },
  };

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: project.title,
    description: project.excerpt,
    image: [coverImageUrl],
    inLanguage: project.language,
    datePublished: project.publishedAt || undefined,
    dateModified: project.updatedAt || project.publishedAt || undefined,
    author: organization,
    publisher: organization,
    mainEntityOfPage: { "@type": "WebPage", "@id": projectUrl },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: t("breadcrumb"), item: `${SITE_URL}${backToListHref}` },
      { "@type": "ListItem", position: 2, name: project.title, item: projectUrl },
    ],
  };

  return (
    <div className="bg-zinc-50 text-zinc-900">
      <Wrapper className="px-4 pb-20 pt-10 sm:px-6 lg:px-10">
        <JsonLd data={articleJsonLd} />
        <JsonLd data={breadcrumbJsonLd} />

        <Link
          href={backToListHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-500 transition-colors hover:text-[#6C47FF]"
        >
          <span aria-hidden="true">←</span> {t("back")}
        </Link>

        <header className="mt-8">
          <div className="max-w-4xl">
            {project.tags.length > 0 && (
              <ul className="flex flex-wrap gap-2">
                {project.tags.slice(0, 3).map((tag) => (
                  <li
                    key={tag}
                    className="rounded-full border border-[#6C47FF]/20 bg-[#6C47FF]/5 px-3 py-1 text-xs font-semibold text-[#6C47FF]"
                  >
                    {tag}
                  </li>
                ))}
              </ul>
            )}
            <h1 className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-zinc-950 text-balance sm:text-5xl lg:text-6xl animate-hero-fade">
              {project.title}
            </h1>
            {project.excerpt && (
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-600 sm:text-2xl">
                {project.excerpt}
              </p>
            )}
            <p className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-500">
              <span className="font-semibold text-zinc-900">{SITE_NAME}</span>
              {project.publishedAt && (
                <>
                  <span aria-hidden="true">·</span>
                  <time dateTime={project.publishedAt}>
                    {new Date(project.publishedAt).toLocaleDateString(dateLocale(language), {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </time>
                </>
              )}
            </p>
          </div>

          <div className="relative mt-10 aspect-[16/10] overflow-hidden rounded-[28px] border border-white/20 shadow-2xl shadow-black/5 sm:aspect-[21/9]">
            <Image
              src={coverImage}
              alt={project.imageAlt}
              fill
              priority
              unoptimized={skipImageOptimization(coverImage)}
              sizes="(min-width: 1200px) 1120px, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1C1135]/30 to-transparent" />
          </div>
        </header>

        <div className="mt-14 grid gap-16 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-12 xl:gap-20">
          <article className="mx-auto w-full max-w-[680px] lg:mx-0 lg:justify-self-end">
            <MarkdownBody content={beforeContact} />
            <ProjectContactEmbed />
            {afterContact && <MarkdownBody content={afterContact} />}
          </article>

          {relatedProjects.length > 0 && (
            <aside aria-labelledby="related-projects-title" className="lg:sticky lg:top-8 lg:self-start">
              <h2
                id="related-projects-title"
                className="text-xs font-semibold uppercase tracking-[0.35em] text-[#6C47FF]"
              >
                {t("related")}
              </h2>
              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                {relatedProjects.map((related, index) => (
                  <ProjectCard
                    key={related.slug}
                    variant="compact"
                    index={index}
                    title={related.title}
                    excerpt={related.excerpt}
                    tag={related.tags[0] ?? ""}
                    imageSrc={getProjectImage(related)}
                    href={toLocalePath(language, `/actualidad/${related.slug}`)}
                  />
                ))}
              </div>
              <Link
                href={backToListHref}
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-zinc-900 transition-colors hover:text-[#6C47FF]"
              >
                {t("allProjects")} <span aria-hidden="true">→</span>
              </Link>
            </aside>
          )}
        </div>
      </Wrapper>
    </div>
  );
}
