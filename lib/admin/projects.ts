import "server-only";
import { randomBytes } from "crypto";
import { revalidateTag } from "next/cache";
import { del, head, put } from "@vercel/blob";
import { z } from "zod";
import { getDb } from "@/lib/mongodb";
import { PROJECTS_CACHE_TAG, PROJECTS_COLLECTION } from "@/lib/projects";
import { toLocalePath } from "@/lib/locale-path";
import { SITE_URL } from "@/lib/seo";
import { routing, type AppLocale } from "@/i18n/routing";

// ---------------------------------------------------------------------------
// Schema (shared with the MCP tool definitions)
// ---------------------------------------------------------------------------

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const projectTranslationSchema = z.object({
  title: z.string().trim().min(5).max(70).describe("Título del proyecto (H1 y título en Google). 5-70 caracteres."),
  excerpt: z.string().trim().min(20).max(260).describe("Entradilla: resumen de 1-2 frases que sale en las tarjetas. 20-260 caracteres."),
  metaDescription: z.string().trim().min(50).max(160).describe("Meta descripción para Google. 50-160 caracteres, con la palabra clave principal."),
  content: z.string().trim().min(100).max(20000).describe("Cuerpo en Markdown: ## subtítulos, párrafos, listas. No repitas el título con #."),
  tags: z.array(z.string().trim().min(1).max(30)).min(1).max(6).describe("1-6 etiquetas (la primera sale en la tarjeta), p. ej. [\"IA\", \"Hostelería\"]."),
  imageAlt: z.string().trim().min(5).max(150).describe("Texto alternativo de la imagen principal: describe lo que se ve. 5-150 caracteres."),
});
export type ProjectTranslationInput = z.infer<typeof projectTranslationSchema>;
export const projectTranslationPatchSchema = projectTranslationSchema.partial();

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const UPLOAD_TOKENS_COLLECTION = "upload_tokens";
const UPLOAD_LINK_MINUTES = 60;

interface ProjectDocument {
  slug: string;
  previousSlugs: string[];
  published: boolean;
  publishedAt: Date;
  image?: string;
  translations: Record<AppLocale, ProjectTranslationInput>;
  createdAt: Date;
  updatedAt: Date;
}

async function collection() {
  return (await getDb()).collection<ProjectDocument>(PROJECTS_COLLECTION);
}

function refresh() {
  revalidateTag(PROJECTS_CACHE_TAG, { expire: 0 });
}

export function projectUrl(slug: string, locale: AppLocale = routing.defaultLocale): string {
  return `${SITE_URL}${toLocalePath(locale, `/actualidad/${slug}`)}`;
}

export function slugify(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

function parseDate(value?: string): Date {
  if (!value) return new Date();
  const date = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) throw new UserError(`Fecha no válida: "${value}". Usa AAAA-MM-DD.`);
  return date;
}

/** Errors meant to be shown to the user/Claude as-is. */
export class UserError extends Error {}

async function assertSlugFree(slug: string, exceptSlug?: string) {
  const projects = await collection();
  const clash = await projects.findOne({
    $or: [{ slug }, { previousSlugs: slug }],
    ...(exceptSlug ? { slug: { $ne: exceptSlug } } : {}),
  });
  if (clash && clash.slug !== exceptSlug) {
    throw new UserError(`Ya existe un proyecto con la URL "${slug}" (o la tuvo antes). Elige otro identificador.`);
  }
}

async function getDocument(slug: string): Promise<ProjectDocument> {
  const doc = await (await collection()).findOne({ slug }, { projection: { _id: 0 } });
  if (!doc) throw new UserError(`No existe ningún proyecto con el identificador "${slug}". Usa listar_proyectos.`);
  return doc;
}

// ---------------------------------------------------------------------------
// Read
// ---------------------------------------------------------------------------

export async function listProjectsAdmin() {
  const docs = await (await collection())
    .find({}, { projection: { _id: 0, slug: 1, published: 1, publishedAt: 1, image: 1, "translations.es.title": 1, "translations.eu.title": 1 } })
    .sort({ publishedAt: -1 })
    .toArray();
  return docs.map((doc) => ({
    slug: doc.slug,
    estado: doc.published ? "publicado" : "borrador",
    fecha: doc.publishedAt?.toISOString().slice(0, 10),
    titulo_es: doc.translations?.es?.title,
    titulo_eu: doc.translations?.eu?.title,
    tiene_imagen: Boolean(doc.image),
    url: projectUrl(doc.slug),
  }));
}

export async function getProjectAdmin(slug: string) {
  const doc = await getDocument(slug);
  return {
    slug: doc.slug,
    estado: doc.published ? "publicado" : "borrador",
    fecha: doc.publishedAt?.toISOString().slice(0, 10),
    imagen: doc.image ?? null,
    urls_anteriores: doc.previousSlugs ?? [],
    url_es: projectUrl(doc.slug, "es"),
    url_eu: projectUrl(doc.slug, "eu"),
    es: doc.translations.es,
    eu: doc.translations.eu,
  };
}

// ---------------------------------------------------------------------------
// Write
// ---------------------------------------------------------------------------

export async function createProject(input: {
  slug?: string;
  fecha?: string;
  publicar?: boolean;
  es: ProjectTranslationInput;
  eu: ProjectTranslationInput;
}): Promise<string> {
  const slug = input.slug ?? slugify(input.es.title);
  if (!SLUG_REGEX.test(slug)) throw new UserError(`Identificador no válido: "${slug}". Solo minúsculas, números y guiones.`);
  await assertSlugFree(slug);

  const now = new Date();
  await (await collection()).insertOne({
    slug,
    previousSlugs: [],
    published: Boolean(input.publicar),
    publishedAt: parseDate(input.fecha),
    translations: { es: input.es, eu: input.eu },
    createdAt: now,
    updatedAt: now,
  });
  refresh();
  return slug;
}

export async function updateProject(input: {
  slug: string;
  nuevo_slug?: string;
  fecha?: string;
  es?: Partial<ProjectTranslationInput>;
  eu?: Partial<ProjectTranslationInput>;
}): Promise<string> {
  const doc = await getDocument(input.slug);
  const esFields = Object.keys(input.es ?? {}).sort().join(",");
  const euFields = Object.keys(input.eu ?? {}).sort().join(",");
  if (esFields !== euFields) {
    throw new UserError(
      `Los cambios de texto tienen que ir en los dos idiomas: en castellano cambias [${esFields || "nada"}] ` +
        `y en euskera [${euFields || "nada"}]. Manda los mismos campos en "es" y en "eu".`,
    );
  }

  const set: Record<string, unknown> = { updatedAt: new Date() };
  for (const lang of ["es", "eu"] as const) {
    for (const [field, value] of Object.entries(input[lang] ?? {})) {
      set[`translations.${lang}.${field}`] = value;
    }
  }
  if (input.fecha) set.publishedAt = parseDate(input.fecha);

  const update: Record<string, unknown> = { $set: set };
  let slug = doc.slug;
  if (input.nuevo_slug && input.nuevo_slug !== doc.slug) {
    if (!SLUG_REGEX.test(input.nuevo_slug)) throw new UserError(`Identificador no válido: "${input.nuevo_slug}".`);
    await assertSlugFree(input.nuevo_slug, doc.slug);
    slug = input.nuevo_slug;
    set.slug = slug;
    // The old URL keeps working with a redirect (app/[locale]/actualidad/[slug]/page.tsx).
    set.previousSlugs = [...new Set([...(doc.previousSlugs ?? []), doc.slug])].filter((s) => s !== slug);
  }

  await (await collection()).updateOne({ slug: doc.slug }, update);
  refresh();
  return slug;
}

export async function setPublished(slug: string, published: boolean): Promise<void> {
  const doc = await getDocument(slug);
  await (await collection()).updateOne({ slug: doc.slug }, { $set: { published, updatedAt: new Date() } });
  refresh();
}

export async function deleteProject(slug: string): Promise<void> {
  const doc = await getDocument(slug);
  await (await collection()).deleteOne({ slug: doc.slug });
  await deleteBlobIfOurs(doc.image);
  refresh();
}

// ---------------------------------------------------------------------------
// Images (Vercel Blob, public store)
// ---------------------------------------------------------------------------

/** Token of the Blob store. Accepts the default name or a store created with a custom prefix. */
export function blobToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_WEB_ADIMEN_READ_WRITE_TOKEN || undefined;
}

export function isBlobConfigured(): boolean {
  return Boolean(blobToken());
}

function isBlobUrl(url?: string): url is string {
  if (!url) return false;
  try {
    return new URL(url).hostname.endsWith(".public.blob.vercel-storage.com");
  } catch {
    return false;
  }
}

async function deleteBlobIfOurs(url?: string) {
  if (!isBlobUrl(url) || !isBlobConfigured()) return;
  try {
    await del(url, { token: blobToken() });
  } catch (error) {
    console.warn("[projects] Could not delete old image from Blob:", error);
  }
}

export function blobPathFor(slug: string, filename: string): string {
  const extension = filename.toLowerCase().match(/\.(jpe?g|png|webp|avif)$/)?.[0] ?? ".jpg";
  return `proyectos/${slug}/portada${extension}`;
}

/** Sets the project's cover image and removes the previous one from Blob. */
export async function setProjectImage(slug: string, url: string): Promise<void> {
  const doc = await getDocument(slug);
  await (await collection()).updateOne({ slug: doc.slug }, { $set: { image: url, updatedAt: new Date() } });
  if (doc.image !== url) await deleteBlobIfOurs(doc.image);
  refresh();
}

/** Confirms that `url` is a blob in our store (and under the project's folder) before using it. */
export async function assertOwnBlob(url: string, slug: string): Promise<void> {
  if (!isBlobUrl(url) || !new URL(url).pathname.startsWith(`/actualidad/${slug}/`)) {
    throw new UserError("La imagen no viene del almacén de la web.");
  }
  await head(url, { token: blobToken() }); // throws if the blob isn't in the store this token belongs to
}

function isPrivateHost(hostname: string): boolean {
  return (
    hostname === "localhost" ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(hostname) ||
    hostname.startsWith("[")
  );
}

/** Downloads a public image and stores it in Blob as the project's cover. */
export async function importImageFromUrl(slug: string, sourceUrl: string): Promise<string> {
  if (!isBlobConfigured()) throw new UserError("El almacén de imágenes (Vercel Blob) no está configurado todavía.");
  await getDocument(slug);

  let url: URL;
  try {
    url = new URL(sourceUrl);
  } catch {
    throw new UserError("La URL de la imagen no es válida.");
  }
  if (url.protocol !== "https:" || isPrivateHost(url.hostname)) {
    throw new UserError("Solo se pueden importar imágenes públicas por https.");
  }

  const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20_000) });
  if (!response.ok) throw new UserError(`No se pudo descargar la imagen (HTTP ${response.status}).`);
  const contentType = (response.headers.get("content-type") ?? "").split(";")[0].trim();
  if (!ALLOWED_IMAGE_TYPES.includes(contentType)) {
    throw new UserError(`Ese enlace no es una imagen JPG, PNG, WebP o AVIF (es "${contentType || "desconocido"}").`);
  }
  const declared = Number(response.headers.get("content-length") ?? 0);
  if (declared > MAX_IMAGE_BYTES) throw new UserError("La imagen pesa más de 10 MB.");
  const buffer = Buffer.from(await response.arrayBuffer());
  if (buffer.byteLength > MAX_IMAGE_BYTES) throw new UserError("La imagen pesa más de 10 MB.");

  const extension = contentType.split("/")[1].replace("jpeg", "jpg");
  const blob = await put(blobPathFor(slug, `imagen.${extension}`), buffer, {
    access: "public",
    contentType,
    addRandomSuffix: true,
    token: blobToken(),
  });
  await setProjectImage(slug, blob.url);
  return blob.url;
}

// One-time upload links: Claude can't pass a file the user attached in the chat
// to a tool, so the user uploads it through a page on the site instead.

interface UploadToken {
  token: string;
  slug: string;
  expiresAt: Date;
  usedAt?: Date;
}

export async function createUploadLink(slug: string, origin: string): Promise<{ url: string; expiresAt: Date }> {
  if (!isBlobConfigured()) throw new UserError("El almacén de imágenes (Vercel Blob) no está configurado todavía.");
  await getDocument(slug);
  const db = await getDb();
  const tokens = db.collection<UploadToken>(UPLOAD_TOKENS_COLLECTION);
  await tokens.createIndex({ expiresAt: 1 }, { expireAfterSeconds: 24 * 3600 }); // cleanup a day after expiry
  await tokens.createIndex({ token: 1 }, { unique: true });

  const token = randomBytes(24).toString("base64url");
  const expiresAt = new Date(Date.now() + UPLOAD_LINK_MINUTES * 60_000);
  await tokens.insertOne({ token, slug, expiresAt });
  return { url: `${origin}/subir-imagen/${token}`, expiresAt };
}

/** Returns the project slug for a valid (unexpired, unused) upload token. */
export async function resolveUploadToken(token: string): Promise<{ slug: string; title: string } | null> {
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return null;
  const db = await getDb();
  const record = await db.collection<UploadToken>(UPLOAD_TOKENS_COLLECTION).findOne({ token });
  if (!record || record.usedAt || record.expiresAt < new Date()) return null;
  const doc = await (await collection()).findOne({ slug: record.slug }, { projection: { "translations.es.title": 1 } });
  if (!doc) return null;
  return { slug: record.slug, title: doc.translations.es.title };
}

export async function markUploadTokenUsed(token: string): Promise<void> {
  const db = await getDb();
  await db.collection<UploadToken>(UPLOAD_TOKENS_COLLECTION).updateOne({ token }, { $set: { usedAt: new Date() } });
}

export const UPLOAD_LIMITS = { maxBytes: MAX_IMAGE_BYTES, types: ALLOWED_IMAGE_TYPES };
