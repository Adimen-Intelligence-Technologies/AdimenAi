import "server-only";
import { unstable_cache } from "next/cache";
import { getDb, isMongoConfigured } from "@/lib/mongodb";
import { routing, type AppLocale } from "@/i18n/routing";

/**
 * Projects live in MongoDB, collection `projects`, one document per project:
 *
 * {
 *   slug: "tpv-bar-donostia",            // unique, URL segment (/actualidad/<slug>)
 *   previousSlugs: ["tpv-bar"],          // old URLs, 301-redirected to the current slug
 *   published: true,                     // drafts (false) are never shown
 *   publishedAt: ISODate("2026-11-20"),
 *   image: "https://….blob.vercel-storage.com/proyectos/…",  // optional: Vercel Blob URL or /public path
 *   translations: {
 *     es: { title, excerpt, metaDescription, content (Markdown), tags, imageAlt },
 *     eu: { ... }                        // the MCP always writes both languages
 *   },
 *   createdAt, updatedAt
 * }
 *
 * Reads are cached under the PROJECTS_CACHE_TAG tag. Whatever writes to the
 * collection (the future MCP server) must call `revalidateTag(PROJECTS_CACHE_TAG)`
 * so the site shows the change immediately; otherwise it shows up within
 * REVALIDATE_SECONDS.
 */

export const PROJECTS_COLLECTION = "projects";
export const PROJECTS_CACHE_TAG = "projects";
const REVALIDATE_SECONDS = 300;

interface ProjectTranslationDoc {
  title?: string;
  excerpt?: string;
  metaDescription?: string;
  content?: string;
  tags?: string[];
  imageAlt?: string;
}

interface ProjectDoc {
  slug: string;
  previousSlugs?: string[];
  published?: boolean;
  publishedAt?: Date | string;
  updatedAt?: Date | string;
  image?: string;
  translations?: Partial<Record<AppLocale, ProjectTranslationDoc>>;
}

export interface Project {
  slug: string;
  title: string;
  excerpt: string;
  metaDescription: string;
  content: string;
  tags: string[];
  /** ISO date (YYYY-MM-DD) or "" */
  publishedAt: string;
  /** Full ISO timestamp of the last edit (MCP), or "" */
  updatedAt: string;
  image?: string;
  imageAlt: string;
  language: AppLocale;
}

function toIsoDate(value: ProjectDoc["publishedAt"]): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString().slice(0, 10);
}

function toIsoDateTime(value: ProjectDoc["updatedAt"]): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? "" : date.toISOString();
}

function toProject(doc: ProjectDoc, locale: AppLocale): Project | null {
  const language = doc.translations?.[locale]?.title ? locale : routing.defaultLocale;
  const t = doc.translations?.[language];
  if (!t?.title) return null;

  return {
    slug: doc.slug,
    title: t.title,
    excerpt: t.excerpt ?? "",
    metaDescription: t.metaDescription || t.excerpt || "",
    content: t.content ?? "",
    tags: Array.isArray(t.tags) ? t.tags : [],
    publishedAt: toIsoDate(doc.publishedAt),
    updatedAt: toIsoDateTime(doc.updatedAt),
    image: typeof doc.image === "string" && doc.image ? doc.image : undefined,
    imageAlt: t.imageAlt || t.title,
    language,
  };
}

// Cached as plain JSON (unstable_cache serializes), so dates are converted inside.
const getPublishedDocs = unstable_cache(
  async (): Promise<ProjectDoc[]> => {
    const db = await getDb();
    const docs = await db
      .collection<ProjectDoc>(PROJECTS_COLLECTION)
      .find({ published: true }, { projection: { _id: 0 } })
      .sort({ publishedAt: -1 })
      .toArray();
    return docs.map((doc) => ({ ...doc, publishedAt: toIsoDate(doc.publishedAt), updatedAt: toIsoDateTime(doc.updatedAt) }));
  },
  ["projects:published"],
  { tags: [PROJECTS_CACHE_TAG], revalidate: REVALIDATE_SECONDS },
);

async function loadDocs(): Promise<ProjectDoc[]> {
  if (!isMongoConfigured()) return [];
  try {
    return await getPublishedDocs();
  } catch (error) {
    // A database outage must not take the whole site down: show no projects.
    // Errors are not cached, so the next request retries.
    console.error("[projects] Could not load projects from MongoDB:", error);
    return [];
  }
}

export async function getAllProjects(locale: AppLocale): Promise<Project[]> {
  const docs = await loadDocs();
  return docs
    .map((doc) => toProject(doc, locale))
    .filter((project): project is Project => project !== null);
}

export async function getProjectBySlug(slug: string, locale: AppLocale): Promise<Project | null> {
  const doc = (await loadDocs()).find((item) => item.slug === slug);
  return doc ? toProject(doc, locale) : null;
}

/** Current slug of a project that used to be published under `oldSlug`, if any. */
export async function getCurrentSlugFor(oldSlug: string): Promise<string | null> {
  const doc = (await loadDocs()).find((item) => item.previousSlugs?.includes(oldSlug));
  return doc?.slug ?? null;
}

// Projects sharing the most tags first, then most recent.
export async function getRelatedProjects(project: Project, locale: AppLocale, limit = 3): Promise<Project[]> {
  const currentTags = new Set(project.tags.map((tag) => tag.toLowerCase()));

  return (await getAllProjects(locale))
    .filter((item) => item.slug !== project.slug)
    .map((item) => ({
      item,
      score: item.tags.filter((tag) => currentTags.has(tag.toLowerCase())).length,
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ item }) => item);
}

const FALLBACK_IMAGES = ["/background-03.jpg", "/background-04.jpg", "/background-05.jpg", "/background-06.jpg"];

// Cover image of the project, otherwise a stable fallback derived from the slug.
export function getProjectImage(project: Pick<Project, "slug" | "image">): string {
  if (project.image) return project.image;
  const hash = [...project.slug].reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return FALLBACK_IMAGES[hash % FALLBACK_IMAGES.length];
}
