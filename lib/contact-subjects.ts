import { routing } from "@/i18n/routing";
import { toLocalePath } from "@/lib/locale-path";

/**
 * "Asunto" options of the contact form, one per service the site offers.
 * Labels: contactForm.subjects.<id> in messages/{es,eu}.json.
 * Used by ContactForm, /api/contact (whitelist + email label) and WebMcpTools.
 */
export const CONTACT_SUBJECTS = ["ai-agents", "digitalization", "apps", "web-design", "training", "other"] as const;

export type ContactSubject = (typeof CONTACT_SUBJECTS)[number];

export function isContactSubject(value: unknown): value is ContactSubject {
  return typeof value === "string" && (CONTACT_SUBJECTS as readonly string[]).includes(value);
}

/** Internal path of the page for each service (for links); "other" has none. */
export const CONTACT_SUBJECT_PATHS: Record<Exclude<ContactSubject, "other">, string> = {
  "ai-agents": "/agentes-ia",
  digitalization: "/digitalizacion-empresas",
  apps: "/apps-moviles",
  "web-design": "/diseno-web",
  training: "/formacion-ia-empresas",
};

/** Public URL path of a service page in a language (e.g. /eu/ia-agenteak). */
export function contactSubjectPath(subject: Exclude<ContactSubject, "other">, locale: string = routing.defaultLocale) {
  return toLocalePath(locale, CONTACT_SUBJECT_PATHS[subject]);
}
