import type { ReactNode } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { AppLocale } from "@/i18n/routing";
import { buildBreadcrumbJsonLd, buildMetadata, SITE_NAME, SITE_URL } from "@/lib/seo";
import { toLocalePath } from "@/lib/locale-path";
import { JsonLd } from "../seo/JsonLd";
import { Wrapper } from "../Wrapper";
import { Button } from "../ui/Button";
import { ContactBlock } from "../ui/ContactBlock";
import { HeroBackgroundImage } from "../ui/HeroBackgroundImage";
import { highlight, highlightOnDark } from "../ui/highlight";

/**
 * Páginas de servicio (/agentes-ia, /digitalizacion-empresas, /apps-moviles).
 * Los textos viven en messages/{es,eu}.json bajo `servicePages.<servicio>` y son
 * editables desde el MCP (sección "paginas_servicio"). Cada bloque se pinta según su `type`.
 */

export type ServiceKey = "agentes" | "digitalizacion" | "apps";

const SERVICE_PATHS: Record<ServiceKey, string> = {
  agentes: "/agentes-ia",
  digitalizacion: "/digitalizacion-empresas",
  apps: "/apps-moviles",
};

/** Asunto preseleccionado en el formulario de la página (valores de ContactForm) */
const DEFAULT_SUBJECT: Record<ServiceKey, string> = {
  agentes: "",
  digitalizacion: "management-software",
  apps: "",
};

type LinkDef = { label: string; href: string };
type Item = { title?: string; text?: string; question?: string; answer?: string; link?: LinkDef };
type Block = {
  type: "text" | "cards" | "table" | "steps" | "list" | "faq" | "cta";
  title?: string;
  text?: string;
  button?: string;
  items?: Item[];
  link?: LinkDef;
};

export async function generateServiceMetadata(locale: AppLocale, service: ServiceKey): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: `servicePages.${service}.seo` });
  return buildMetadata({
    locale,
    path: SERVICE_PATHS[service],
    title: t("title"),
    description: t("description"),
  });
}

function InternalLink({ link, locale, className }: { link: LinkDef; locale: AppLocale; className: string }) {
  return (
    <Link href={toLocalePath(locale, link.href)} className={className}>
      {link.label}
      <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

function Section({ children, background = "/background-05.jpg" }: { children: ReactNode; background?: string }) {
  return (
    <section className="scroll-mt-6 border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: `url('${background}')` }}
        >
          {children}
        </div>
      </Wrapper>
    </section>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h2 className="text-balance text-3xl leading-tight font-semibold tracking-tight text-slate-950 sm:text-4xl md:text-5xl">
      {children}
    </h2>
  );
}

const CARD_CLASS = "flex h-full flex-col border border-white/20 bg-white/30 p-6 sm:p-8";

export async function ServicePage({ locale, service }: { locale: AppLocale; service: ServiceKey }) {
  const t = await getTranslations({ locale, namespace: `servicePages.${service}` });
  const blocks = t.raw("blocks") as Block[];
  const path = SERVICE_PATHS[service];
  const pageUrl = `${SITE_URL}${toLocalePath(locale, path)}`;

  const faqItems = blocks.filter((b) => b.type === "faq").flatMap((b) => b.items ?? []);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("hero.eyebrow"),
    description: t("seo.description"),
    url: pageUrl,
    inLanguage: locale,
    areaServed: "País Vasco",
    provider: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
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

  const breadcrumbJsonLd = buildBreadcrumbJsonLd(locale, [
    { name: SITE_NAME, path: "/" },
    { name: t("breadcrumb"), path },
  ]);

  return (
    <div className="flex flex-col">
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={serviceJsonLd} />
      {faqItems.length > 0 ? <JsonLd data={faqJsonLd} /> : null}

      <section className="relative flex items-center justify-center border-b border-zinc-200">
        <Wrapper className="border-x-0 border-zinc-200">
          <div className="relative overflow-hidden border-x border-zinc-200 px-4 py-20 sm:px-6 sm:py-28 md:px-8 md:py-36">
            <HeroBackgroundImage />
            <div className="relative z-10 flex flex-col items-center justify-center gap-6 px-2 text-center sm:px-6 lg:px-20 xl:px-30">
              <p className="text-base font-medium tracking-wide text-gray-600 sm:text-lg md:text-xl">{t("hero.eyebrow")}</p>
              <h1 className="max-w-5xl text-5xl leading-none font-bold tracking-tighter text-black sm:text-6xl md:text-7xl">
                {t.rich("hero.title", { hl: highlight })}
              </h1>
              <p className="max-w-3xl text-base leading-relaxed text-black/80 sm:text-lg md:text-xl">{t("hero.subtitle")}</p>
              <div>
                <Button href="#contacto" color="purple">
                  {t("hero.cta")}
                </Button>
              </div>
            </div>
          </div>
        </Wrapper>
      </section>

      {blocks.map((block, index) => {
        const hasTitle = Boolean(block.title);

        if (block.type === "cta") {
          return (
            <section
              key={index}
              aria-labelledby={`${service}-cta-${index}`}
              className="border-b border-zinc-200 bg-[#1C1135] text-white"
            >
              <Wrapper className="border-x-0">
                <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-8 sm:py-20 lg:py-24">
                  <h2
                    id={`${service}-cta-${index}`}
                    className="text-balance text-3xl leading-tight font-semibold tracking-tight sm:text-4xl md:text-5xl"
                  >
                    {t.rich(`blocks.${index}.title`, { hl: highlightOnDark })}
                  </h2>
                  {block.text ? (
                    <p className="mx-auto mt-4 max-w-2xl text-lg leading-snug tracking-tight text-white/80 sm:text-base">
                      {block.text}
                    </p>
                  ) : null}
                  <div className="mt-8 flex justify-center">
                    <Button href="#contacto" color="purple">
                      {block.button}
                    </Button>
                  </div>
                  {block.link ? (
                    <InternalLink
                      link={block.link}
                      locale={locale}
                      className="mt-6 inline-flex items-center gap-2 text-white underline underline-offset-4 hover:text-white/80"
                    />
                  ) : null}
                </div>
              </Wrapper>
            </section>
          );
        }

        const background = index % 2 === 0 ? "/background-05.jpg" : "/background-06.jpg";

        return (
          <Section key={index} background={background}>
            {hasTitle ? <SectionTitle>{t.rich(`blocks.${index}.title`, { hl: highlight })}</SectionTitle> : null}

            {block.type === "text" ? (
              <>
                {block.text ? <p className="mt-6 max-w-3xl text-lg leading-snug text-black">{block.text}</p> : null}
              </>
            ) : null}

            {block.type === "cards" ? (
              <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                {(block.items ?? []).map((item) => (
                  <article key={item.title} className={CARD_CLASS} style={{ borderRadius: 4 }}>
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{item.title}</h3>
                    <p className="mt-3 text-base leading-snug text-black">{item.text}</p>
                  </article>
                ))}
              </div>
            ) : null}

            {block.type === "table" ? (
              <ul className="mt-12 divide-y divide-white/50 border border-white/20 bg-white/30" style={{ borderRadius: 4 }}>
                {(block.items ?? []).map((item) => (
                  <li key={item.title} className="grid gap-2 p-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] sm:gap-6 sm:p-6">
                    <span className="text-lg font-semibold text-slate-950">{item.title}</span>
                    <span className="text-base leading-snug text-black">{item.text}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {block.type === "steps" ? (
              <ol className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
                {(block.items ?? []).map((item, stepIndex) => (
                  <li key={item.title} className={CARD_CLASS} style={{ borderRadius: 4 }}>
                    <span className="mb-6 flex h-12 w-12 items-center justify-center rounded-full bg-[#6C47FF] text-lg font-semibold text-white">
                      {stepIndex + 1}
                    </span>
                    <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{item.title}</h3>
                    <p className="mt-3 text-base leading-snug text-black">{item.text}</p>
                  </li>
                ))}
              </ol>
            ) : null}

            {block.type === "list" ? (
              <ul className="mt-12 grid gap-4 sm:grid-cols-2">
                {(block.items ?? []).map((item) => (
                  <li key={item.title} className="flex gap-4 border border-white/20 bg-white/30 p-6" style={{ borderRadius: 4 }}>
                    <Check className="mt-1 h-5 w-5 shrink-0 text-[#6C47FF]" strokeWidth={2.5} aria-hidden="true" />
                    <p className="text-base leading-snug text-black">
                      <strong className="font-semibold text-slate-950">{item.title}</strong> {item.text}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}

            {block.type === "faq" ? (
              <div className="mx-auto mt-12 max-w-3xl space-y-3">
                {(block.items ?? []).map((item) => (
                  <details
                    key={item.question}
                    className="group border border-white/20 bg-white/30 p-5 sm:p-6"
                    style={{ borderRadius: 4 }}
                  >
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-lg font-semibold text-slate-950 [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <ChevronDown className="h-5 w-5 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <p className="mt-4 text-base leading-snug text-black">{item.answer}</p>
                    {item.link ? (
                      <InternalLink
                        link={item.link}
                        locale={locale}
                        className="mt-4 inline-flex items-center gap-2 font-semibold text-[#6C47FF] transition-colors hover:text-[#7252FF]"
                      />
                    ) : null}
                  </details>
                ))}
              </div>
            ) : null}

            {block.link && block.type !== "faq" ? (
              <InternalLink
                link={block.link}
                locale={locale}
                className="mt-8 inline-flex items-center gap-2 font-semibold text-[#6C47FF] transition-colors hover:text-[#7252FF]"
              />
            ) : null}
          </Section>
        );
      })}

      <ContactBlock defaultSubject={DEFAULT_SUBJECT[service]} />
    </div>
  );
}
