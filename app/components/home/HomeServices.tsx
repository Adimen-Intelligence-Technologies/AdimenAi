"use client";

import { ArrowRight, Bot, Check, Smartphone, Store, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { toLocalePath } from "@/lib/locale-path";
import { Wrapper } from "../Wrapper";
import { SectionIntro } from "./SectionIntro";
import { useRevealOnce } from "./useRevealOnce";

/** `link` (opcional) enlaza el bloque con su página propia, p. ej. Apps web → /diseno-web */
type Chapter = { title: string; description: string; items: string[]; link?: { href: string; label: string } };

/** Cada bloque tiene su ancla: el menú de la cabecera baja directamente a él */
const CHAPTERS: { id: string; icon: LucideIcon }[] = [
  { id: "automatizacion", icon: Bot },
  { id: "digitalizacion", icon: Store },
  { id: "apps", icon: Smartphone },
];

function ChapterCard({ id, icon: Icon, chapter, index }: { id: string; icon: LucideIcon; chapter: Chapter; index: number }) {
  const { ref, isVisible } = useRevealOnce<HTMLElement>();
  const locale = useLocale();

  return (
    <article
      ref={ref}
      id={id}
      aria-labelledby={`${id}-titulo`}
      className={`flex h-full scroll-mt-6 flex-col border p-6 sm:p-8 ${isVisible ? "animate-hero-fade" : "opacity-0"}`}
      style={{
        borderColor: "rgba(255, 255, 255, 0.2)",
        backgroundColor: "rgba(255, 255, 255, 0.28)",
        borderRadius: 4,
        animationDelay: isVisible ? `${index * 0.08}s` : undefined,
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
      {chapter.link && (
        <Link
          href={toLocalePath(locale, chapter.link.href)}
          className="group mt-6 inline-flex items-center gap-2 text-base font-semibold text-[#6C47FF] transition-colors duration-200 hover:text-[#1C1135]"
        >
          {chapter.link.label}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </article>
  );
}

export function HomeServices() {
  const t = useTranslations("home.services");
  const chapters = t.raw("chapters") as Chapter[];

  return (
    <section id="servicios" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t("title")} description={t("description")} />

          <div className="mt-12 grid gap-2 lg:grid-cols-3">
            {CHAPTERS.map((c, index) => (
              <ChapterCard key={c.id} id={c.id} icon={c.icon} chapter={chapters[index]} index={index} />
            ))}
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
