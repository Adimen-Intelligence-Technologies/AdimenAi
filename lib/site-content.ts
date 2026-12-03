import "server-only";
import { unstable_cache } from "next/cache";
import { getDb, isMongoConfigured } from "@/lib/mongodb";
import { routing, type AppLocale } from "@/i18n/routing";
import esMessages from "@/messages/es.json";
import euMessages from "@/messages/eu.json";

/**
 * Editable site content stored in MongoDB (edited through the MCP server, app/api/mcp):
 *
 * - `site_texts`: one document per edited message key, always in both languages:
 *     { key: "home.hero.subtitle", es: "...", eu: "...", updatedAt }
 *   `messages/{es,eu}.json` stay as the defaults; a document overrides that key.
 * - `settings`: { _id: "contact", phone: "+34 641 195184", email: "info@adimenai.com", updatedAt }
 *
 * Everything is read in one cached query tagged SITE_CONTENT_CACHE_TAG; writers must
 * call revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 }).
 */

export const SITE_TEXTS_COLLECTION = "site_texts";
export const SETTINGS_COLLECTION = "settings";
export const SITE_CONTENT_CACHE_TAG = "site-content";
const REVALIDATE_SECONDS = 300;

export type Messages = typeof esMessages;
export const DEFAULT_MESSAGES: Record<AppLocale, Messages> = { es: esMessages, eu: euMessages as Messages };

export interface ContactSettings {
  /** As shown on the site, e.g. "+34 641 195184" */
  phone: string;
  email: string;
}

export const DEFAULT_CONTACT: ContactSettings = {
  phone: "+34 641 195184",
  email: "info@adimenai.com",
};

export interface TextOverride {
  key: string;
  es: string;
  eu: string;
}

interface SiteContent {
  /** updatedAt: ISO timestamp of the last MCP edit of that key (used for the sitemap's lastmod) */
  texts: (TextOverride & { updatedAt?: string })[];
  contact: ContactSettings;
}

const getCachedSiteContent = unstable_cache(
  async (): Promise<SiteContent> => {
    const db = await getDb();
    const [texts, contact] = await Promise.all([
      db
        .collection<TextOverride & { updatedAt?: Date }>(SITE_TEXTS_COLLECTION)
        .find({}, { projection: { _id: 0, key: 1, es: 1, eu: 1, updatedAt: 1 } })
        .toArray(),
      db
        .collection<{ _id: string } & Partial<ContactSettings>>(SETTINGS_COLLECTION)
        .findOne({ _id: "contact" }),
    ]);
    return {
      // Cached as JSON, so the date is turned into a string here.
      texts: texts.map(({ updatedAt, ...text }) => ({
        ...text,
        updatedAt: updatedAt instanceof Date ? updatedAt.toISOString() : undefined,
      })),
      contact: {
        phone: contact?.phone || DEFAULT_CONTACT.phone,
        email: contact?.email || DEFAULT_CONTACT.email,
      },
    };
  },
  ["site-content"],
  { tags: [SITE_CONTENT_CACHE_TAG], revalidate: REVALIDATE_SECONDS },
);

async function getSiteContent(): Promise<SiteContent> {
  if (!isMongoConfigured()) return { texts: [], contact: DEFAULT_CONTACT };
  try {
    return await getCachedSiteContent();
  } catch (error) {
    // Database down: the site keeps working with the default texts and contact.
    console.error("[site-content] Could not load site content from MongoDB:", error);
    return { texts: [], contact: DEFAULT_CONTACT };
  }
}

/**
 * Latest MCP edit (ISO timestamp) among the texts whose key is one of `prefixes`
 * or starts with `prefix.`; undefined if none of them was ever edited.
 */
export async function getTextsLastModified(prefixes: readonly string[]): Promise<string | undefined> {
  let latest: string | undefined;
  for (const { key, updatedAt } of (await getSiteContent()).texts) {
    if (!updatedAt) continue;
    if (!prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}.`))) continue;
    if (!latest || updatedAt > latest) latest = updatedAt;
  }
  return latest;
}

export async function getContactSettings(): Promise<ContactSettings> {
  return (await getSiteContent()).contact;
}

/** "+34 641 195184" -> "641 195184" (the short form used inside sentences). */
export function phoneWithoutPrefix(phone: string): string {
  return phone.replace(/^\+34\s*/, "");
}

/** "+34 641 195184" -> "+34641195184" (for tel: links and JSON-LD). */
export function phoneToE164(phone: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  return digits.startsWith("+") ? digits : `+34${digits}`;
}

/** Flattens messages into dot paths ("home.hero.phrases.0.word") -> string. */
export function flattenMessages(value: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (typeof value === "string") {
    out[prefix] = value;
  } else if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      flattenMessages(child, prefix ? `${prefix}.${key}` : key, out);
    }
  }
  return out;
}

function setExistingPath(target: unknown, path: string, value: string): void {
  const parts = path.split(".");
  let node = target as Record<string, unknown>;
  for (const part of parts.slice(0, -1)) {
    const next = node?.[part];
    if (!next || typeof next !== "object") return; // key no longer exists in the defaults
    node = next as Record<string, unknown>;
  }
  const last = parts[parts.length - 1];
  if (typeof node?.[last] === "string") node[last] = value;
}

/**
 * Messages for next-intl: defaults + overrides from MongoDB + a `contact`
 * namespace (phone/email) so client components can read them with useTranslations.
 */
export async function getSiteMessages(locale: AppLocale): Promise<Messages & { contact: Record<string, string> }> {
  const { texts, contact } = await getSiteContent();
  const messages = structuredClone(DEFAULT_MESSAGES[locale] ?? DEFAULT_MESSAGES[routing.defaultLocale]);
  for (const text of texts) {
    const value = text[locale];
    if (typeof value === "string" && value) setExistingPath(messages, text.key, value);
  }
  return {
    ...messages,
    contact: {
      phone: contact.phone,
      phoneShort: phoneWithoutPrefix(contact.phone),
      phoneHref: `tel:${phoneToE164(contact.phone)}`,
      email: contact.email,
    },
  };
}
