"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { Plus } from "lucide-react";
import { Wrapper } from "../Wrapper";
import { Button } from "./Button";
import { toLocaleAnchor } from "@/lib/locale-path";
import { highlight } from "./highlight";
import { Reveal } from "./Reveal";

interface FaqSectionProps {
  namespace?: string;
  count?: number;
}

export function FaqSection({ namespace = "faqSection", count = 6 }: FaqSectionProps = {}) {
  const t = useTranslations(namespace);
  const locale = useLocale();
  const faqs = Array.from({ length: count }, (_, index) => ({
    question: t(`items.${index}.question`),
    answer: t(`items.${index}.answer`),
  }));

  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const handleToggle = (index: number) => {
    setOpenIndex((prev) => (prev === index ? null : index));
  };

  return (
    <section id="faq" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="relative overflow-hidden border-x-0 border-zinc-200 bg-cover bg-center px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-06.jpg')" }}
        >
          <div className="pointer-events-none absolute inset-0 z-0 bg-white/10 backdrop-blur-sm" />
          <div className="pointer-events-none absolute -top-18 right-[15%] z-0 h-40 w-56 rounded-full bg-[#7a68ff]/25 blur-3xl" />
          <div className="pointer-events-none absolute top-[44%] right-[8%] z-0 h-28 w-44 rounded-full bg-white/60 blur-2xl" />

          <div className="relative z-10 grid gap-10 lg:grid-cols-[1fr_minmax(620px,1.35fr)] lg:gap-14">
            <Reveal className="max-w-md">
              <div className="mb-3 inline-flex items-center justify-start sm:justify-center gap-2 text-lg font-semibold text-zinc-900 tracking-tight">
                <span className="leading-none text-[#6C47FF]">+</span>
                {t("badge")}
              </div>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-balance text-black">
                {t.rich("title", { hl: highlight })}
              </h2>

              <p className="mt-4 max-w-sm text-lg leading-tight sm:text-base text-black tracking-tight">
                {t("description")}
              </p>

              <p className="mt-8 text-lg sm:text-base font-medium text-black tracking-tight">{t("needHelp")}</p>

              <Button href={toLocaleAnchor(locale, "contacto")} color="purple" className="mt-4 text-2xl">
                {t("button")}
              </Button>
            </Reveal>

            <div className="space-y-2 sm:space-y-3 tracking-tight">
              {faqs.map((item, index) => {
                const isOpen = openIndex === index;

                return (
                  <Reveal key={item.question} delay={index * 0.06}>
                  <article
                    className="overflow-hidden border p-3 tracking-tight"
                    style={{
                      borderWidth: 1,
                      borderStyle: "solid",
                      borderColor: "rgba(255, 255, 255, 0.2)",
                      backgroundColor: "rgba(255, 255, 255, 0.28)",
                      borderRadius: 4,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => handleToggle(index)}
                      className="flex w-full items-start justify-between gap-4 text-left sm:items-center"
                      aria-expanded={isOpen}
                    >
                      <span className="flex-1 text-base font-semibold text-slate-950 ">
                        {item.question}
                      </span>

                      <span
                        className={`inline-flex h-10 w-10 shrink-0 items-center justify-center transition-transform ${
                          isOpen ? "rotate-45" : "rotate-0"
                        }`}
                      >
                        <Plus className="h-5 w-5" strokeWidth={2.2} />
                      </span>
                    </button>

                    <div className={`overflow-hidden transition-all duration-300 ease-out ${isOpen ? "max-h-80 opacity-100 mt-5" : "max-h-0 opacity-0"}`}>
                      <p className="text-sm  text-black">{item.answer}</p>
                    </div>
                  </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
