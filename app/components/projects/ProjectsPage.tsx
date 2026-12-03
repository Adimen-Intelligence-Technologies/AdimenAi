import { getAllProjects, getProjectImage } from '@/lib/projects';
import { Wrapper } from '../Wrapper';
import { ProjectCard } from '../ui/ProjectCard';
import { getTranslations } from 'next-intl/server';
import { toLocalePath } from '@/lib/locale-path';
import type { AppLocale } from '@/i18n/routing';

type Props = {
  locale: AppLocale;
};

export async function ProjectsPage({ locale }: Props) {
  const projects = await getAllProjects(locale);
  const basePath = toLocalePath(locale, '/actualidad');
  const t = await getTranslations({ locale, namespace: 'projectsPage' });

  return (
    <div className="bg-zinc-50 text-zinc-900">
      <Wrapper className="px-4 py-16 sm:px-6 lg:px-10">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-[#6C47FF]">{t('eyebrow')}</p>
          <h1 className="mt-4 text-3xl font-semibold sm:text-4xl md:text-5xl tracking-tight">{t('title')}</h1>
          <p className="mt-4 text-base text-zinc-600 sm:text-lg tracking-tight">{t('description')}</p>
        </div>

        {projects.length === 0 ? (
          <p className="mt-14 text-center text-base text-zinc-600">{t('empty')}</p>
        ) : (
          <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3 items-stretch">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.slug}
                index={index}
                title={project.title}
                excerpt={project.excerpt}
                tag={project.tags[0] ?? ''}
                imageSrc={getProjectImage(project)}
                imageAlt={project.imageAlt}
                href={`${basePath}/${project.slug}`}
              />
            ))}
          </div>
        )}
      </Wrapper>
    </div>
  );
}
