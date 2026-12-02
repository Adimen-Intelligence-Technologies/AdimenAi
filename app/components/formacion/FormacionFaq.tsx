import { ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Faq = { question: string; answer: string };

/** Preguntas frecuentes con <details> nativo: las respuestas están en el HTML (FAQPage en la página) */
export async function FormacionFaq() {
  const t = await getTranslations("formacionPage.faq");
  const items = t.raw("items") as Faq[];

  return (
    <FormacionSection id="faq" background="/background-06.jpg">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

      <div className="mx-auto mt-12 max-w-3xl space-y-3">
        {items.map((item) => (
          <details key={item.question} className="group border border-white/20 bg-white/30 p-5 sm:p-6" style={{ borderRadius: 4 }}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-lg font-semibold text-slate-950 [&::-webkit-details-marker]:hidden">
              {item.question}
              <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="mt-4 text-base leading-snug text-black">{item.answer}</p>
          </details>
        ))}
      </div>
    </FormacionSection>
  );
}
