import "server-only";
import { revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import {
  SETTINGS_COLLECTION,
  SITE_CONTENT_CACHE_TAG,
  getContactSettings,
  type ContactSettings,
} from "@/lib/site-content";

export { getContactSettings };

/** "641195184" / "+34641195184" / "+34 641 19 51 84" -> "+34 641 195184" */
export function normalizePhone(input: string): string | null {
  const digits = input.replace(/[^\d+]/g, "");
  const national = digits.replace(/^(\+34|0034)/, "");
  if (/^[6789]\d{8}$/.test(national)) return `+34 ${national.slice(0, 3)} ${national.slice(3)}`;
  // Foreign numbers: keep what was given, just tidied up.
  if (/^\+\d{8,15}$/.test(digits)) return input.trim().replace(/\s+/g, " ");
  return null;
}

export async function updateContact(changes: Partial<ContactSettings>): Promise<ContactSettings> {
  const current = await getContactSettings();
  const next: ContactSettings = { ...current, ...changes };
  const db = await getDb();
  await db
    .collection<{ _id: string } & ContactSettings & { updatedAt: Date }>(SETTINGS_COLLECTION)
    .updateOne({ _id: "contact" }, { $set: { ...next, updatedAt: new Date() } }, { upsert: true });
  revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
  return next;
}
