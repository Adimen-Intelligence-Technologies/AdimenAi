import "server-only";
import { revalidateTag } from "next/cache";
import { getDb } from "@/lib/mongodb";
import {
  DEFAULT_MESSAGES,
  SITE_CONTENT_CACHE_TAG,
  SITE_TEXTS_COLLECTION,
  flattenMessages,
  type TextOverride,
} from "@/lib/site-content";

/**
 * Sections of the site whose texts can be edited through the MCP server.
 * Each one maps to message key prefixes in messages/{es,eu}.json.
 */
export const EDITABLE_SECTIONS = {
  portada: { name: "Portada (hero)", description: "Frases que rotan en la portada de la home y subtítulo.", prefixes: ["home.hero"] },
  confianza: { name: "Franja de confianza", description: "Texto sobre las empresas que confían en nosotros.", prefixes: ["home.trust"] },
  servicios: { name: "Qué hacemos (servicios)", description: "Los tres pilares de servicios de la home.", prefixes: ["home.services"] },
  automatizaciones: { name: "Qué puede automatizar tu empresa", description: "Casos de uso de automatización.", prefixes: ["useCasesSection"] },
  proceso: { name: "Cómo trabajamos", description: "Los pasos del proceso de trabajo.", prefixes: ["home.process"] },
  sectores: { name: "Sectores", description: "Sectores con los que trabajamos.", prefixes: ["home.sectors"] },
  llamada_a_la_accion: { name: "Llamada a la acción", description: "Bloque '¿Estás listo para dar el siguiente paso?'.", prefixes: ["ctaSection"] },
  proyectos: { name: "Proyectos (títulos de la sección y la página)", description: "Títulos y textos fijos de la sección de proyectos, no los proyectos en sí.", prefixes: ["home.projects", "projectsPage", "projectPage"] },
  preguntas_frecuentes: { name: "Preguntas frecuentes", description: "Preguntas y respuestas de la home (también salen en Google como FAQ).", prefixes: ["faqSection"] },
  contacto: { name: "Contacto (bloque y formulario)", description: "Bloque de contacto y textos del formulario. El teléfono y el email se cambian con editar_contacto.", prefixes: ["contactBlock", "contactForm"] },
  menu_y_pie: { name: "Menú y pie de página", description: "Etiquetas del menú y del footer.", prefixes: ["nav", "footerSection"] },
  seo: { name: "SEO (títulos y descripciones para Google)", description: "Título y meta descripción de la home, proyectos y formación en IA.", prefixes: ["seo.home", "seo.projects", "seo.formacion"] },
  formacion_inicio: { name: "Formación IA: cabecera, por qué ahora y herramientas", description: "Página /formacion-ia-empresas: titular, entradilla, bloque 'Por qué ahora' y tarjetas de herramientas.", prefixes: ["formacionPage.breadcrumb", "formacionPage.hero", "formacionPage.why", "formacionPage.tools"] },
  formacion_paquetes: { name: "Formación IA: paquetes", description: "Los 14 paquetes formativos en sus 4 bloques: nombre, horas, nivel, público, contenidos, taller y resultado.", prefixes: ["formacionPage.packages"] },
  formacion_packs_y_modalidades: { name: "Formación IA: packs, modalidades y FUNDAE", description: "Packs recomendados, modalidades y banner de bonificación FUNDAE.", prefixes: ["formacionPage.packs", "formacionPage.modes", "formacionPage.fundae"] },
  paginas_servicio: { name: "Páginas de servicio (agentes de IA, digitalización y apps)", description: "Textos de /agentes-ia, /digitalizacion-empresas y /apps-moviles: SEO, titular, bloques, preguntas frecuentes y llamada final. Hay que editar siempre en castellano y euskera.", prefixes: ["servicePages"] },
  formacion_metodo_y_faq: { name: "Formación IA: metodología, preguntas y llamada final", description: "Pasos de la metodología, preguntas frecuentes y bloque final del diagnóstico gratuito.", prefixes: ["formacionPage.method", "formacionPage.faq", "formacionPage.cta"] },
} as const;

export type SectionId = keyof typeof EDITABLE_SECTIONS;
export const SECTION_IDS = Object.keys(EDITABLE_SECTIONS) as [SectionId, ...SectionId[]];

const DEFAULTS = { es: flattenMessages(DEFAULT_MESSAGES.es), eu: flattenMessages(DEFAULT_MESSAGES.eu) };

function sectionOf(key: string): SectionId | null {
  for (const id of SECTION_IDS) {
    if (EDITABLE_SECTIONS[id].prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}.`))) return id;
  }
  return null;
}

function keysOfSection(section: SectionId): string[] {
  return Object.keys(DEFAULTS.es).filter((key) => sectionOf(key) === section);
}

/** `<hl>…</hl>` tags and `{phone}` placeholders a text must keep, sorted. */
function tokensOf(text: string): string[] {
  const tags = [...text.matchAll(/<\/?([a-zA-Z]+)>/g)].map((m) => m[0]);
  const placeholders = [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[0]);
  return [...tags, ...placeholders].sort();
}

async function loadOverrides(): Promise<Map<string, TextOverride>> {
  const db = await getDb();
  const docs = await db
    .collection<TextOverride>(SITE_TEXTS_COLLECTION)
    .find({}, { projection: { _id: 0, key: 1, es: 1, eu: 1 } })
    .toArray();
  return new Map(docs.map((doc) => [doc.key, doc]));
}

export function listSections() {
  return SECTION_IDS.map((id) => ({
    seccion: id,
    nombre: EDITABLE_SECTIONS[id].name,
    descripcion: EDITABLE_SECTIONS[id].description,
    textos: keysOfSection(id).length,
  }));
}

export async function getSectionTexts(section: SectionId) {
  const overrides = await loadOverrides();
  return keysOfSection(section).map((key) => {
    const override = overrides.get(key);
    return {
      clave: key,
      es: override?.es ?? DEFAULTS.es[key],
      eu: override?.eu ?? DEFAULTS.eu[key] ?? DEFAULTS.es[key],
      modificado: Boolean(override),
    };
  });
}

export interface TextChange {
  clave: string;
  es: string;
  eu: string;
}

/** Validates every change first; nothing is saved if any of them is wrong. */
export async function updateTexts(section: SectionId, changes: TextChange[]): Promise<string[]> {
  const errors: string[] = [];
  const seen = new Set<string>();

  for (const change of changes) {
    const { clave } = change;
    if (seen.has(clave)) errors.push(`"${clave}": aparece repetida.`);
    seen.add(clave);

    if (!(clave in DEFAULTS.es)) {
      errors.push(`"${clave}": no existe. Usa ver_textos para ver las claves de la sección.`);
      continue;
    }
    if (sectionOf(clave) !== section) {
      errors.push(`"${clave}": no pertenece a la sección "${section}".`);
      continue;
    }

    for (const lang of ["es", "eu"] as const) {
      const value = change[lang].trim();
      const reference = DEFAULTS[lang][clave] ?? DEFAULTS.es[clave];
      if (!value) {
        errors.push(`"${clave}" (${lang}): el texto está vacío; hay que darlo en castellano y en euskera.`);
        continue;
      }
      const maxLength = Math.max(200, reference.length * 3);
      if (value.length > maxLength) {
        errors.push(`"${clave}" (${lang}): demasiado largo (${value.length} caracteres, máximo ${maxLength}); resúmelo para que no rompa el diseño.`);
      }
      const expected = tokensOf(reference).join(" ");
      if (tokensOf(value).join(" ") !== expected) {
        errors.push(
          `"${clave}" (${lang}): debe conservar exactamente ${expected ? `estas marcas: ${expected}` : "cero marcas"} ` +
            "(<hl>…</hl> resalta palabras en el diseño; {phone} se sustituye por el teléfono).",
        );
      }
    }
  }
  if (errors.length > 0) return errors;

  const db = await getDb();
  const collection = db.collection<TextOverride & { updatedAt: Date }>(SITE_TEXTS_COLLECTION);
  for (const change of changes) {
    const es = change.es.trim();
    const eu = change.eu.trim();
    if (es === DEFAULTS.es[change.clave] && eu === (DEFAULTS.eu[change.clave] ?? DEFAULTS.es[change.clave])) {
      await collection.deleteOne({ key: change.clave }); // back to the default: no override needed
    } else {
      await collection.updateOne(
        { key: change.clave },
        { $set: { es, eu, updatedAt: new Date() } },
        { upsert: true },
      );
    }
  }
  revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
  return [];
}

/** Restores keys (or a whole section) to the texts in messages/{es,eu}.json. */
export async function restoreTexts(section: SectionId, keys?: string[]): Promise<number> {
  const sectionKeys = keysOfSection(section);
  const targets = keys && keys.length > 0 ? keys.filter((key) => sectionKeys.includes(key)) : sectionKeys;
  const db = await getDb();
  const result = await db.collection(SITE_TEXTS_COLLECTION).deleteMany({ key: { $in: targets } });
  revalidateTag(SITE_CONTENT_CACHE_TAG, { expire: 0 });
  return result.deletedCount;
}
