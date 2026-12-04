import { toLocalePath } from "@/lib/locale-path";

export interface NavLink {
  id: string;
  label: string;
  href: string;
}

/**
 * Lista única de secciones del sitio. La web es de una sola página: todos los
 * enlaces son anclas a secciones de la home. La usan el header y el footer para que
 * ambos menús se mantengan sincronizados.
 *
 * `includeProjects` añade la página de proyectos al final. El header lo incluye;
 * el footer la muestra en el bloque "Otras páginas".
 */
export function buildNavLinks(
  locale: string,
  t: (key: string) => string,
  includeProjects = false,
): NavLink[] {
  const links: NavLink[] = [
    // Páginas propias de servicio (SEO): antes eran anclas de la home
    {
      id: "aiAutomation",
      label: t("pillars.aiAutomation"),
      href: toLocalePath(locale, "/agentes-ia"),
    },
    {
      id: "digitalization",
      label: t("pillars.digitalization"),
      href: toLocalePath(locale, "/digitalizacion-empresas"),
    },
    {
      id: "apps",
      label: t("pillars.apps"),
      href: toLocalePath(locale, "/apps-moviles"),
    },
    // Página propia (no ancla): la formación en IA para empresas
    {
      id: "training",
      label: t("training"),
      href: toLocalePath(locale, "/formacion-ia-empresas"),
    },
  ];

  if (includeProjects) {
    links.push({
      id: "projects",
      label: t("projects"),
      href: toLocalePath(locale, "/actualidad"),
    });
  }

  return links;
}
