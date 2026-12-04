"use client";

import {
  CalendarCheck,
  CalendarClock,
  Car,
  ClipboardList,
  CreditCard,
  Factory,
  FileCheck,
  FileText,
  Globe,
  KeyRound,
  Landmark,
  Store,
  UserCheck,
  UserPlus,
  UtensilsCrossed,
  Boxes,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { toLocalePath } from "@/lib/locale-path";
import { Wrapper } from "../Wrapper";
import { UseCaseCard, type UseCaseStep } from "../ui/UseCaseCard";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "./SectionIntro";

/** `link` (opcional) enlaza el sector con su página propia, p. ej. Hostelería → /hosteleria */
type Sector = { name: string; description: string; steps: string[]; link?: { href: string; label: string } };

/** Iconos de los 3 pasos de cada sector; los textos van en home.sectors.items.N.steps */
const STEP_ICONS: [LucideIcon, LucideIcon, LucideIcon][] = [
  [Factory, Wrench, ClipboardList],
  [CalendarCheck, UtensilsCrossed, CreditCard],
  [Store, Boxes, Globe],
  [UserPlus, KeyRound, FileCheck],
  [CalendarClock, FileText, Car],
  [Landmark, FileCheck, UserCheck],
];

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
            {sectors.map((sector, index) => {
              const icons = STEP_ICONS[index % STEP_ICONS.length];
              const steps = icons.map((icon, stepIndex) => ({
                icon,
                label: sector.steps[stepIndex],
              })) as [UseCaseStep, UseCaseStep, UseCaseStep];
              return (
                <UseCaseCard
                  key={sector.name}
                  index={index}
                  title={sector.name}
                  description={sector.description}
                  steps={steps}
                  link={sector.link && { href: toLocalePath(locale, sector.link.href), label: sector.link.label }}
                />
              );
            })}
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
