/**
 * Old URLs still indexed by Google: the former blog (/blog, /eu/blog, /en/blog) and the
 * removed English version (/en). Single source for:
 *  - next.config.ts → 301 redirects (run before proxy.ts)
 *  - proxy.ts      → 410 Gone for whatever old URL has no 301 here
 *
 * Language rule: /blog/<slug> and /en/blog/<slug> go to the Spanish target,
 * /eu/blog/<slug> to the Basque one. Imported from next.config.ts, so relative
 * imports only (no "@/" alias).
 */

type Targets = { es: string; eu: string };

const AGENTES: Targets = { es: "/agentes-ia", eu: "/eu/ia-agenteak" };
const DIGITALIZACION: Targets = { es: "/digitalizacion-empresas", eu: "/eu/enpresen-digitalizazioa" };
const FORMACION: Targets = { es: "/formacion-ia-empresas", eu: "/eu/ia-prestakuntza-enpresak" };
const DISENO_WEB: Targets = { es: "/diseno-web", eu: "/eu/diseno-web" };

/** Old blog posts that moved somewhere: slug → destination per language. */
export const BLOG_POST_REDIRECTS: Record<string, Targets> = {
  "agentes-ia-empresas-casos": {
    es: "/actualidad/que-es-un-agente-de-ia-pyme",
    eu: "/eu/actualidad/que-es-un-agente-de-ia-pyme",
  },
  "automatizacion-de-procesos": AGENTES,
  "automatizacion-de-procesos-en-tu-empresa": AGENTES,
  "automatizacion-industrial-ia-2026": AGENTES,
  "emails-clientes-sin-contestar": AGENTES,
  "ia-en-inmobiliarias-sistema": AGENTES,
  "automatizar-bar-local": AGENTES,
  "ia-local-gpu-servidor-privacidad": AGENTES,
  "tpv-tickets-digitales-ventas": DIGITALIZACION,
  "tpv-web-whatsapp-sin-papel": DIGITALIZACION,
  "factura-electronica-obligatoria": DIGITALIZACION,
  "tips-usar-ia-empresas": FORMACION,
  "ia-rgpd-datos": FORMACION,
  "cuanto-cuesta-pagina-web-espana-2026": DISENO_WEB,
  "web-seo-local-roto": DISENO_WEB,
  "agencia-seo-gipuzkoa-elegir": DISENO_WEB,
};

/**
 * Removed posts with no equivalent. They get 410 like any other unknown old blog slug;
 * listed only so the decision is written down.
 */
export const GONE_BLOG_POSTS = [
  "como-conseguir-mas-clientes",
  "encontrar-retener-buenos-empleados",
  "cuando-rebranding-empresa",
  "como-priorizar-tareas-pyme",
  "depender-un-solo-cliente",
  "como-cobrar-a-tiempo-morosidad",
  "fidelizar-clientes-vender-mas",
  "branding-0-presupuesto-pymes",
  "psicologia-colores-branding",
  "ia-cafeteria-videovigilancia",
] as const;

type Redirect = { source: string; destination: string; statusCode: 301 };

function redirect(source: string, destination: string): Redirect {
  // statusCode 301 (not permanent: true, which is a 308) so search engines read it as a canonical move.
  return { source, destination, statusCode: 301 };
}

/** Every legacy 301, for next.config.ts `redirects()`. Exact paths only: no wildcards. */
export function legacyRedirects(): Redirect[] {
  const posts = Object.entries(BLOG_POST_REDIRECTS).flatMap(([slug, to]) => [
    redirect(`/blog/${slug}`, to.es),
    redirect(`/eu/blog/${slug}`, to.eu),
    redirect(`/en/blog/${slug}`, to.es),
  ]);

  return [
    redirect("/blog", "/actualidad"),
    redirect("/eu/blog", "/eu/actualidad"),
    redirect("/en/blog", "/actualidad"),
    ...posts,
    redirect("/en", "/"),
    redirect("/en/contacto", "/contacto"),
    redirect("/en/privacidad", "/privacidad"),
    redirect("/en/terminos", "/terminos"),
  ];
}

/**
 * True for an old URL with no 301 (those were already handled by next.config.ts):
 * any /blog/<slug>, /eu/blog/<slug>, /en/blog/<slug>, and anything else under /en/.
 */
export function isGoneLegacyPath(pathname: string): boolean {
  return /^\/(?:eu\/)?blog\/.+/.test(pathname) || /^\/en\/.+/.test(pathname);
}
