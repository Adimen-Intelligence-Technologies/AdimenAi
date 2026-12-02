import { toLocaleAnchor, toLocalePath } from "@/lib/locale-path";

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
    {
      id: "aiAutomation",
      label: t("pillars.aiAutomation"),
      href: toLocaleAnchor(locale, "automatizacion"),
    },
    {
      id: "digitalization",
      label: t("pillars.digitalization"),
      href: toLocaleAnchor(locale, "digitalizacion"),
    },
    {
      id: "apps",
      label: t("pillars.apps"),
      href: toLocaleAnchor(locale, "apps"),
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
      href: toLocalePath(locale, "/proyectos"),
    });
  }

  return links;
}
