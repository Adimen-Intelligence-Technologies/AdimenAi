"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import { Wrapper } from "../Wrapper";
import { toLocaleAnchor, toLocalePath } from "@/lib/locale-path";
import { buildNavLinks } from "@/lib/nav-links";

export function Footer() {
  const t = useTranslations("footerSection");
  const tNav = useTranslations("nav");
  const tContact = useTranslations("contact");
  const locale = useLocale();
  const pages = buildNavLinks(locale, tNav);

  // La web es de una sola página: "Explora" baja a cada sección de la home
  const exploreItems = [
    { label: t("explore.services"), href: toLocaleAnchor(locale, "servicios") },
    { label: t("explore.automations"), href: toLocaleAnchor(locale, "automatizaciones") },
    { label: t("explore.process"), href: toLocaleAnchor(locale, "proceso") },
    { label: t("explore.sectors"), href: toLocaleAnchor(locale, "sectores") },
    { label: t("explore.faq"), href: toLocaleAnchor(locale, "faq") },
    { label: t("explore.contact"), href: toLocaleAnchor(locale, "contacto") },
  ];

  const otherPages = [
    { label: tNav("projects"), href: toLocalePath(locale, "/actualidad") },
    // La página de cookies solo existe en castellano (app/seleccionar-cookies)
    { label: t("other.cookies"), href: "/seleccionar-cookies" },
    { label: t("other.privacy"), href: toLocalePath(locale, "/privacidad") },
    { label: t("other.terminos"), href: toLocalePath(locale, "/terminos") },
  ];

  const contactItems = [
    { label: tContact("email"), href: `mailto:${tContact("email")}` },
    { label: tContact("phone"), href: tContact("phoneHref") },
  ];

  return (
    <footer className="border-t border-zinc-200 bg-white text-zinc-700">
      <Wrapper className="px-4 py-15 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-xs">
            <Link href={toLocalePath(locale, "/")} aria-label="AdimenAI" className="inline-flex items-center">
              <Image
                src="/logo/adimenai-logo.png"
                alt="AdimenAI"
                width={280}
                height={32}
                className="object-contain h-8 sm:h-9 md:h-10"
              />
            </Link>
          </div>

          <div className="grid flex-1 grid-cols-1 gap-6 sm:grid-cols-2 lg:ml-16 lg:grid-cols-4">
            <div>
              <h3 className="text-xl font-semibold  text-zinc-900">{t("sections.explore")}</h3>
              <ul className="mt-2 text-base text-zinc-600">
                {exploreItems.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="transition-colors hover:text-black">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold  text-zinc-900">{t("sections.pages")}</h3>
              <ul className="mt-2 text-base text-zinc-600">
                {pages.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-black">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold  text-zinc-900">{t("sections.other")}</h3>
              <ul className="mt-2 text-base text-zinc-600">
                {otherPages.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-black">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xl font-semibold  text-zinc-900">{t("sections.contact")}</h3>
              <ul className="mt-2 text-base text-zinc-600">
                {contactItems.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="transition-colors hover:text-black break-all">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Wrapper>

      <div className="border-t border-zinc-200 bg-zinc-50">
        <Wrapper className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <div className="flex items-center gap-3 text-base text-black">
            
            <span>© 2026 <span className="font-bold">Adimen</span>AI</span>
          </div>

        </Wrapper>
      </div>
    </footer>
  );
}
