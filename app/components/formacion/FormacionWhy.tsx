import { Brain, Clock, Scale, ShieldCheck, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Item = { title: string; text: string };

const ICONS: LucideIcon[] = [Brain, Clock, ShieldCheck, Scale];

export async function FormacionWhy() {
  const t = await getTranslations("formacionPage.why");
  const items = t.raw("items") as Item[];

  return (
    <FormacionSection id="por-que-ahora">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {items.map((item, index) => {
          const Icon = ICONS[index];
          return (
            <article
              key={item.title}
              className="flex h-full flex-col border border-white/20 bg-white/30 p-6 sm:p-8"
              style={{ borderRadius: 4 }}
            >
              <div className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#6C47FF] text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{item.title}</h3>
              <p className="mt-3 text-base leading-snug text-black">{item.text}</p>
            </article>
          );
        })}
      </div>
    </FormacionSection>
  );
}
