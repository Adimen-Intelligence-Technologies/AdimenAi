"use client";

import { Building2, Factory, Landmark, Store, UtensilsCrossed, Wrench } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toLocalePath } from "@/lib/locale-path";
import { Wrapper } from "../Wrapper";
import { Card } from "../ui/Card";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "./SectionIntro";

/** `link` (opcional) enlaza el sector con su página propia, p. ej. Hostelería → /hosteleria */
type Sector = { name: string; description: string; link?: { href: string; label: string } };

const ICONS = [Factory, UtensilsCrossed, Store, Building2, Wrench, Landmark];

export function HomeSectors() {
  const t = useTranslations("home.sectors");
  const locale = useLocale();
  const sectors = t.raw("items") as Sector[];

  return (
    <section id="sectores" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-06.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

          <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {sectors.map((sector, index) => (
              <Card
                key={sector.name}
                index={index}
                title={sector.name}
                description={sector.description}
                icon={ICONS[index % ICONS.length]}
                variant="icon"
                link={sector.link && { href: toLocalePath(locale, sector.link.href), label: sector.link.label }}
              />
            ))}
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
