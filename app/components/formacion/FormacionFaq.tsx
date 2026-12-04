import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";
import { FaqAccordionItem } from "../ui/FaqAccordionItem";

type Faq = { question: string; answer: string };

/** Preguntas frecuentes: cada pregunta es un <h3> y las respuestas están en el HTML (FAQPage en la página) */
export async function FormacionFaq() {
  const t = await getTranslations("formacionPage.faq");
  const items = t.raw("items") as Faq[];

  return (
    <FormacionSection id="faq" background="/background-06.jpg">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

      <div className="mx-auto mt-12 max-w-3xl space-y-3">
        {items.map((item) => (
          <FaqAccordionItem key={item.question} question={item.question} answer={item.answer} />
        ))}
      </div>
    </FormacionSection>
  );
}
