"use client";

import { ArrowRight, Bot, Check, GraduationCap, Smartphone, Store, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Wrapper } from "../Wrapper";
import { highlight } from "../ui/highlight";
import { toLocalePath } from "@/lib/locale-path";
import { SectionIntro } from "./SectionIntro";
import { revealClass, useRevealOnce } from "./useRevealOnce";

type Chapter = { title: string; description: string; items: string[]; linkLabel?: string };

/**
 * Cada bloque tiene su ancla. Los tres de servicio y el de formación son páginas propias
 * (SEO): el bloque enlaza a ellas con "Ver más" y el ancla queda para la propia home.
 */
const CHAPTERS: { id: string; icon: LucideIcon; page?: string }[] = [
  { id: "automatizacion", icon: Bot, page: "/agentes-ia" },
  { id: "digitalizacion", icon: Store, page: "/digitalizacion-empresas" },
  { id: "apps", icon: Smartphone, page: "/apps-moviles" },
  { id: "formacion", icon: GraduationCap, page: "/formacion-ia-empresas" },
];

function ChapterCard({
  id,
  icon: Icon,
  chapter,
  index,
  href,
}: {
  id: string;
  icon: LucideIcon;
  chapter: Chapter;
  index: number;
  href?: string;
}) {
  const { ref, isVisible } = useRevealOnce<HTMLElement>();

  return (
    <article
      ref={ref}
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={`flex h-full scroll-mt-6 flex-col border p-6 sm:p-8 ${revealClass(isVisible)}`}
      style={{
        borderColor: "rgba(255, 255, 255, 0.2)",
        backgroundColor: "rgba(255, 255, 255, 0.28)",
        borderRadius: 4,
        transitionDelay: `${index * 0.08}s`,
      }}
    >
      <div className="mb-8 flex h-12 w-12 items-center justify-center rounded-full bg-[#6C47FF] text-white">
        <Icon className="h-5 w-5" />
      </div>
      <h3 id={`${id}-titulo`} className="text-2xl font-semibold leading-tight tracking-tight text-slate-950">
        {chapter.title}
      </h3>
      <p className="mt-3 text-base leading-snug text-black">{chapter.description}</p>
      <ul className="mt-8 flex-1">
        {chapter.items.map((item) => (
          <li key={item} className="flex items-center gap-3 border-t border-white/50 py-3 text-base text-slate-900">
            <Check className="h-4 w-4 shrink-0 text-[#6C47FF]" strokeWidth={2.5} />
            {item}
          </li>
        ))}
      </ul>
      {href && chapter.linkLabel ? (
        <Link
          href={href}
          className="mt-6 inline-flex items-center gap-2 font-semibold text-[#6C47FF] transition-colors hover:text-[#7252FF]"
        >
          {chapter.linkLabel}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </article>
  );
}

export function HomeServices() {
  const t = useTranslations("home.services");
  const locale = useLocale();
  const chapters = t.raw("chapters") as Chapter[];

  return (
    <section id="servicios" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

          <div className="mt-12 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {CHAPTERS.map((c, index) => (
              <ChapterCard
                key={c.id}
                id={c.id}
                icon={c.icon}
                chapter={chapters[index]}
                index={index}
                href={c.page ? toLocalePath(locale, c.page) : undefined}
              />
            ))}
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
