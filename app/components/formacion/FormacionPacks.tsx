import { Check } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Pack = { name: string; includes: string[]; audience: string };

export async function FormacionPacks() {
  const t = await getTranslations("formacionPage.packs");
  const tl = await getTranslations("formacionPage.packs.labels");
  const packs = t.raw("items") as Pack[];

  return (
    <FormacionSection id="packs" background="/background-06.jpg">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
        {packs.map((pack) => (
          <article key={pack.name} className="flex h-full flex-col border border-white/20 bg-white/30 p-6 sm:p-8" style={{ borderRadius: 4 }}>
            <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{pack.name}</h3>

            <p className="mt-4 text-base leading-snug text-black">
              <span className="font-semibold">{tl("forWhom")}:</span> {pack.audience}
            </p>

            <div className="mt-6 flex-1">
              <p className="font-semibold text-slate-950">{tl("includes")}</p>
              <ul className="mt-2">
                {pack.includes.map((item) => (
                  <li key={item} className="flex items-center gap-3 border-t border-white/50 py-3 text-base text-slate-900">
                    <Check className="h-4 w-4 shrink-0 text-[#6C47FF]" strokeWidth={2.5} aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </FormacionSection>
  );
}
