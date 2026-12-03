import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { CallToolResult } from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { SECTION_IDS, getSectionTexts, listSections, restoreTexts, updateTexts } from "@/lib/admin/texts";
import { getContactSettings, normalizePhone, updateContact } from "@/lib/admin/contact";
import {
  SLUG_REGEX,
  UserError,
  createProject,
  createUploadLink,
  deleteProject,
  getProjectAdmin,
  importImageFromUrl,
  listProjectsAdmin,
  projectTranslationPatchSchema,
  projectTranslationSchema,
  projectUrl,
  setPublished,
  updateProject,
} from "@/lib/admin/projects";

const INSTRUCTIONS = `Gestionas los contenidos de la web de AdimenAI (https://www.adimenai.com), una empresa de Gipuzkoa de automatización con IA, webs, TPV, apps y branding. Los cambios se publican solos en la web en unos segundos, sin desplegar.

IDIOMAS (obligatorio):
- La web está en castellano (es) y euskera (eu). TODO texto que guardes va siempre en los dos idiomas; las herramientas rechazan cambios en un solo idioma.
- El usuario te escribirá normalmente en castellano: redacta tú la versión en euskera (batua), natural y con el mismo tono, no una traducción literal.
- Castellano: tuteando ("te ayudamos", "tu empresa"), cercano y profesional, sin emojis ni exageraciones.

TEXTOS DE LA WEB:
- listar_secciones -> ver_textos(seccion) -> editar_textos. Usa siempre las claves exactas que devuelve ver_textos.
- Conserva las marcas: <hl>…</hl> resalta una palabra con degradado (debe envolver la palabra equivalente en euskera) y {phone} se sustituye por el teléfono. No inventes marcas nuevas.
- Mantén una longitud parecida a la del texto actual para no romper el diseño.
- Antes de guardar, enseña al usuario el texto nuevo en castellano y en euskera y pide confirmación.
- restaurar_textos vuelve a los textos originales de la web.

TELÉFONO Y EMAIL: ver_contacto / editar_contacto. Cambian en toda la web a la vez (cabecera, pie, botones de llamar, datos para Google). Confirma con el usuario antes de cambiarlos. Los mensajes del formulario de contacto siguen llegando al buzón de siempre.

PROYECTOS (sección Actualidad, página /actualidad, casos de éxito):
- Cada proyecto lleva, en los dos idiomas: título (máx. 70), entradilla (máx. 260), meta descripción para Google (50-160), cuerpo en Markdown, 1-6 etiquetas y texto alternativo de la imagen.
- Estructura recomendada del cuerpo: el cliente y su problema, qué hicimos, resultados (con cifras si las hay). Usa ## para subtítulos. No inventes datos, clientes ni cifras: pregunta al usuario lo que falte.
- SEO: el título y la meta descripción deben incluir de forma natural qué se hizo y para qué tipo de cliente o sector (p. ej. "TPV para un bar en Donostia"). La meta descripción es una frase completa que invite a leer, no una lista de palabras clave.
- El identificador (slug) es la URL: corto, en minúsculas, sin acentos, a partir del título en castellano. Si se cambia, la URL antigua redirige sola a la nueva.
- Se crean como BORRADOR. Enseña al usuario título, entradilla y cuerpo en castellano, y publica solo cuando lo confirme (publicar_proyecto).
- Antes de borrar un proyecto, confirma con el usuario: se borra también su imagen y no se puede deshacer. Para quitarlo de la web sin borrarlo, usa ocultar_proyecto.

IMÁGENES DE PROYECTOS:
- Si el usuario tiene la foto en su ordenador o te la ha pasado por el chat: usa generar_enlace_subida y dale el enlace para que la suba él (caduca en 1 hora). Tú no puedes subir archivos adjuntos.
- Si la imagen ya está publicada en internet (https): usa subir_imagen_desde_url.
- Formatos JPG, PNG, WebP o AVIF, máximo 10 MB, mejor horizontales (16:9 o 3:2). Recuerda que el texto alternativo (imageAlt) describa la foto.`;

function ok(data: unknown): CallToolResult {
  return { content: [{ type: "text", text: typeof data === "string" ? data : JSON.stringify(data, null, 2) }] };
}

function fail(message: string): CallToolResult {
  return { content: [{ type: "text", text: message }], isError: true };
}

/** Wraps a tool handler: user-facing errors are returned as tool errors, the rest logged. */
function safe<A>(handler: (args: A) => Promise<CallToolResult>) {
  return async (args: A): Promise<CallToolResult> => {
    try {
      return await handler(args);
    } catch (error) {
      if (error instanceof UserError) return fail(error.message);
      console.error("[mcp] Tool error:", error);
      return fail("Error interno al guardar. Inténtalo de nuevo en un momento; si sigue fallando, avisa al equipo técnico.");
    }
  };
}

const slugParam = z.string().regex(SLUG_REGEX).describe("Identificador del proyecto (lo devuelve listar_proyectos).");
const sectionParam = z.enum(SECTION_IDS).describe("Sección (lo devuelve listar_secciones).");
const dateParam = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).describe("Fecha del proyecto, AAAA-MM-DD.");

export function createMcpServer({ origin }: { origin: string }): McpServer {
  const server = new McpServer(
    { name: "adimenai-web", version: "1.0.0" },
    { instructions: INSTRUCTIONS },
  );

  // ----- Textos ------------------------------------------------------------

  server.registerTool(
    "listar_secciones",
    {
      title: "Listar secciones con textos editables",
      description: "Lista las secciones de la web cuyos textos se pueden editar.",
      annotations: { readOnlyHint: true },
    },
    safe(async () => ok(listSections())),
  );

  server.registerTool(
    "ver_textos",
    {
      title: "Ver textos de una sección",
      description: "Devuelve los textos actuales de una sección en castellano y euskera, con su clave.",
      inputSchema: { seccion: sectionParam },
      annotations: { readOnlyHint: true },
    },
    safe(async ({ seccion }) => ok(await getSectionTexts(seccion))),
  );

  server.registerTool(
    "editar_textos",
    {
      title: "Editar textos de una sección",
      description:
        "Cambia uno o varios textos de una sección. Cada cambio lleva la clave y el texto en castellano y en euskera. " +
        "Si algún cambio no es válido no se guarda ninguno y se explica por qué.",
      inputSchema: {
        seccion: sectionParam,
        cambios: z
          .array(
            z.object({
              clave: z.string().describe("Clave exacta devuelta por ver_textos."),
              es: z.string().describe("Texto en castellano."),
              eu: z.string().describe("Texto en euskera."),
            }),
          )
          .min(1)
          .max(50),
      },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    safe(async ({ seccion, cambios }) => {
      const errors = await updateTexts(seccion, cambios);
      if (errors.length > 0) return fail(`No se ha guardado nada:\n- ${errors.join("\n- ")}`);
      return ok(`Guardado: ${cambios.length} texto(s) de "${seccion}". Ya se ve en la web.`);
    }),
  );

  server.registerTool(
    "restaurar_textos",
    {
      title: "Restaurar textos originales",
      description: "Vuelve a los textos originales de la web en una sección (o solo en las claves indicadas).",
      inputSchema: {
        seccion: sectionParam,
        claves: z.array(z.string()).optional().describe("Claves a restaurar. Si se omite, se restaura toda la sección."),
      },
      annotations: { destructiveHint: true, idempotentHint: true },
    },
    safe(async ({ seccion, claves }) => {
      const restored = await restoreTexts(seccion, claves);
      return ok(`Restaurados ${restored} texto(s) de "${seccion}" a su versión original.`);
    }),
  );

  // ----- Contacto ----------------------------------------------------------

  server.registerTool(
    "ver_contacto",
    {
      title: "Ver teléfono y email",
      description: "Devuelve el teléfono y el email de contacto que muestra la web.",
      annotations: { readOnlyHint: true },
    },
    safe(async () => ok(await getContactSettings())),
  );

  server.registerTool(
    "editar_contacto",
    {
      title: "Cambiar teléfono o email",
      description: "Cambia el teléfono y/o el email de contacto en toda la web.",
      inputSchema: {
        telefono: z.string().optional().describe("Teléfono, p. ej. \"641 195 184\" o \"+34 641 195184\"."),
        email: z.email().optional().describe("Email de contacto."),
      },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    safe(async ({ telefono, email }) => {
      if (!telefono && !email) return fail("Indica el teléfono, el email o ambos.");
      const phone = telefono ? normalizePhone(telefono) : undefined;
      if (telefono && !phone) return fail(`"${telefono}" no parece un teléfono válido.`);
      const saved = await updateContact({ ...(phone ? { phone } : {}), ...(email ? { email: email.trim().toLowerCase() } : {}) });
      return ok({ mensaje: "Guardado. Ya se ve en toda la web.", ...saved });
    }),
  );

  // ----- Proyectos ---------------------------------------------------------

  server.registerTool(
    "listar_proyectos",
    {
      title: "Listar proyectos",
      description: "Lista todos los proyectos, publicados y borradores, del más reciente al más antiguo.",
      annotations: { readOnlyHint: true },
    },
    safe(async () => ok(await listProjectsAdmin())),
  );

  server.registerTool(
    "ver_proyecto",
    {
      title: "Ver proyecto",
      description: "Devuelve un proyecto completo en castellano y euskera.",
      inputSchema: { slug: slugParam },
      annotations: { readOnlyHint: true },
    },
    safe(async ({ slug }) => ok(await getProjectAdmin(slug))),
  );

  server.registerTool(
    "crear_proyecto",
    {
      title: "Crear proyecto",
      description:
        "Crea un proyecto nuevo con todos sus textos en castellano (es) y euskera (eu). Se crea como borrador salvo que publicar sea true. " +
        "Después puedes añadirle la imagen con generar_enlace_subida o subir_imagen_desde_url.",
      inputSchema: {
        slug: z.string().regex(SLUG_REGEX).optional().describe("URL del proyecto. Si se omite, se genera a partir del título en castellano."),
        fecha: dateParam.optional(),
        publicar: z.boolean().optional().describe("true solo si el usuario ya ha confirmado que se publique."),
        es: projectTranslationSchema,
        eu: projectTranslationSchema,
      },
      annotations: { destructiveHint: false },
    },
    safe(async (input) => {
      const slug = await createProject(input);
      return ok({
        mensaje: input.publicar ? "Proyecto creado y publicado." : "Proyecto creado como borrador (no se ve en la web).",
        slug,
        url: projectUrl(slug),
      });
    }),
  );

  server.registerTool(
    "editar_proyecto",
    {
      title: "Editar proyecto",
      description:
        "Cambia campos de un proyecto. Los campos de texto se mandan en es y eu a la vez (los mismos campos en los dos). " +
        "nuevo_slug cambia la URL; la antigua redirige sola.",
      inputSchema: {
        slug: slugParam,
        nuevo_slug: z.string().regex(SLUG_REGEX).optional(),
        fecha: dateParam.optional(),
        es: projectTranslationPatchSchema.optional(),
        eu: projectTranslationPatchSchema.optional(),
      },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    safe(async (input) => {
      const slug = await updateProject(input);
      return ok({ mensaje: "Proyecto actualizado.", slug, url: projectUrl(slug) });
    }),
  );

  server.registerTool(
    "publicar_proyecto",
    {
      title: "Publicar proyecto",
      description: "Hace visible un proyecto en la web (y en el sitemap para Google).",
      inputSchema: { slug: slugParam },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    safe(async ({ slug }) => {
      await setPublished(slug, true);
      return ok({ mensaje: "Publicado.", url: projectUrl(slug) });
    }),
  );

  server.registerTool(
    "ocultar_proyecto",
    {
      title: "Ocultar proyecto",
      description: "Quita un proyecto de la web sin borrarlo (vuelve a borrador).",
      inputSchema: { slug: slugParam },
      annotations: { destructiveHint: false, idempotentHint: true },
    },
    safe(async ({ slug }) => {
      await setPublished(slug, false);
      return ok("Proyecto oculto: ya no se ve en la web. Se puede volver a publicar con publicar_proyecto.");
    }),
  );

  server.registerTool(
    "borrar_proyecto",
    {
      title: "Borrar proyecto",
      description: "Borra un proyecto y su imagen para siempre. Confirma antes con el usuario.",
      inputSchema: {
        slug: slugParam,
        confirmar: z.literal(true).describe("true: el usuario ha confirmado que quiere borrarlo."),
      },
      annotations: { destructiveHint: true },
    },
    safe(async ({ slug }) => {
      await deleteProject(slug);
      return ok(`Proyecto "${slug}" borrado.`);
    }),
  );

  // ----- Imágenes ----------------------------------------------------------

  server.registerTool(
    "generar_enlace_subida",
    {
      title: "Enlace para subir la imagen",
      description:
        "Genera un enlace de un solo uso (caduca en 1 hora) para que el usuario suba desde su ordenador o móvil la imagen principal de un proyecto. " +
        "Al subirla sustituye a la anterior.",
      inputSchema: { slug: slugParam },
      annotations: { destructiveHint: false },
    },
    safe(async ({ slug }) => {
      const link = await createUploadLink(slug, origin);
      return ok({
        mensaje: "Pásale este enlace al usuario para que suba la foto. Cuando la suba, aparecerá sola en el proyecto.",
        enlace: link.url,
        caduca: link.expiresAt.toISOString(),
      });
    }),
  );

  server.registerTool(
    "subir_imagen_desde_url",
    {
      title: "Usar una imagen de internet",
      description: "Descarga una imagen pública (https) y la guarda como imagen principal del proyecto.",
      inputSchema: {
        slug: slugParam,
        url: z.url().describe("Enlace directo a la imagen (JPG, PNG, WebP o AVIF)."),
      },
      annotations: { destructiveHint: false, openWorldHint: true },
    },
    safe(async ({ slug, url }) => {
      const imageUrl = await importImageFromUrl(slug, url);
      return ok({ mensaje: "Imagen guardada en el proyecto.", imagen: imageUrl });
    }),
  );

  return server;
}
