import { getTranslations } from "next-intl/server";
import { getAllProjects, getProjectImage } from "@/lib/projects";
import { toLocalePath } from "@/lib/locale-path";
import type { AppLocale } from "@/i18n/routing";
import { Wrapper } from "../Wrapper";
import { ProjectCard } from "../ui/ProjectCard";
import { Button } from "../ui/Button";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "./SectionIntro";

/** Últimos proyectos dentro de la home (ancla #proyectos) */
export async function HomeProjects({ locale }: { locale: AppLocale }) {
  const t = await getTranslations({ locale, namespace: "home.projects" });
  const projects = (await getAllProjects(locale)).slice(0, 3);
  const basePath = toLocalePath(locale, "/actualidad");

  if (projects.length === 0) return null;

  return (
    <section id="proyectos" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

          <div className="mt-12 grid items-stretch gap-6 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.slug}
                index={index}
                title={project.title}
                excerpt={project.excerpt}
                tag={project.tags[0] ?? ""}
                imageSrc={getProjectImage(project)}
                imageAlt={project.imageAlt}
                href={`${basePath}/${project.slug}`}
              />
            ))}
          </div>

          <div className="mt-10 flex justify-center">
            <Button href={basePath} color="white">
              {t("button")}
            </Button>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
