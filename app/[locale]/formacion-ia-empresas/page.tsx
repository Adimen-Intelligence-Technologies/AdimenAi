import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";
import { buildMetadata, buildBreadcrumbJsonLd, ORGANIZATION_ID, SITE_NAME, SITE_URL } from "@/lib/seo";
import { toLocalePath } from "@/lib/locale-path";
import { JsonLd } from "@/app/components/seo/JsonLd";
import { ContactBlock } from "@/app/components/ui/ContactBlock";
import { FormacionHero } from "@/app/components/formacion/FormacionHero";
import { FormacionWhy } from "@/app/components/formacion/FormacionWhy";
import { FormacionTools } from "@/app/components/formacion/FormacionTools";
import { FormacionPackages, type FormacionPackageGroup } from "@/app/components/formacion/FormacionPackages";
import { FormacionPacks } from "@/app/components/formacion/FormacionPacks";
import { FormacionFormats } from "@/app/components/formacion/FormacionFormats";
import { FormacionMethod } from "@/app/components/formacion/FormacionMethod";
import { FormacionFaq } from "@/app/components/formacion/FormacionFaq";
import { FormacionCta } from "@/app/components/formacion/FormacionCta";

const PATH = "/formacion-ia-empresas";

/** "8" -> "PT8H", "1,5" -> "PT1H30M". Hours are editable text, so anything else is left out. */
function hoursToIsoDuration(hours: string): string | undefined {
  const value = Number(hours.trim().replace(",", "."));
  if (!Number.isFinite(value) || value <= 0) return undefined;
  const whole = Math.floor(value);
  const minutes = Math.round((value - whole) * 60);
  return `PT${whole ? `${whole}H` : ""}${minutes ? `${minutes}M` : ""}`;
}

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "seo.formacion" });
  return buildMetadata({
    locale: locale as AppLocale,
    path: PATH,
    title: t("title"),
    description: t("description"),
  });
}

export default async function FormacionIaEmpresasPage({ params }: Props) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as AppLocale;
  const t = await getTranslations({ locale, namespace: "formacionPage" });
  const groups = t.raw("packages.groups") as FormacionPackageGroup[];
  const faqItems = t.raw("faq.items") as { question: string; answer: string }[];
  const pageUrl = `${SITE_URL}${toLocalePath(locale, PATH)}`;

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(locale, [
    { name: SITE_NAME, path: "/" },
    { name: t("breadcrumb"), path: PATH },
  ]);

  // Un Course por paquete. Sin precio: no hay tarifa publicada.
  const courses = groups.flatMap((group) => group.items);
  const courseJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    numberOfItems: courses.length,
    itemListElement: courses.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Course",
        name: item.name,
        description: item.audience,
        url: pageUrl,
        inLanguage: locale,
        educationalLevel: item.level,
        timeRequired: hoursToIsoDuration(item.hours),
        provider: { "@id": ORGANIZATION_ID },
      },
    })),
  };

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
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={courseJsonLd} />
      <JsonLd data={faqJsonLd} />

      <FormacionHero />
      <FormacionWhy />
      <FormacionTools />
      <FormacionPackages />
      <FormacionPacks />
      <FormacionFormats />
      <FormacionMethod />
      <FormacionFaq />
      <FormacionCta />
      <ContactBlock defaultSubject="training" />
    </div>
  );
}
