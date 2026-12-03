import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import { JsonLd } from "../seo/JsonLd";
import { HeroMarquee } from "../ui/HeroMarquee";
import { UseCasesSection } from "../ui/UseCasesSection";
import { CtaSection } from "../ui/CtaSection";
import { FaqSection } from "../ui/FaqSection";
import { ContactBlock } from "../ui/ContactBlock";
import { HomeHero } from "./HomeHero";
import { HomeServices } from "./HomeServices";
import { HomeProcess } from "./HomeProcess";
import { HomeSectors } from "./HomeSectors";
import { HomeProjects } from "./HomeProjects";

/**
 * Home de una sola página. Cada sección tiene un id al que apuntan el menú y
 * el footer: #servicios (#automatizacion, #digitalizacion, #apps),
 * #automatizaciones, #proceso, #sectores, #proyectos, #faq y #contacto.
 * Los proyectos van en su propia página (/actualidad).
 */
export async function HomeContent({ locale }: { locale: AppLocale }) {
  const tFaq = await getTranslations({ locale, namespace: "faqSection" });
  const faqItems = Array.from({ length: 6 }, (_, index) => ({
    question: tFaq(`items.${index}.question`),
    answer: tFaq(`items.${index}.answer`),
  }));
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return (
    <div className="flex flex-col">
      <JsonLd data={faqJsonLd} />
      <HomeHero />
      <HeroMarquee />
      <HomeServices />
      <UseCasesSection />
      <HomeProcess />
      <HomeSectors />
      <CtaSection />
      <FaqSection />
      {/* Se oculta sola mientras no haya proyectos publicados */}
      <HomeProjects locale={locale} />
      <ContactBlock />
    </div>
  );
}
