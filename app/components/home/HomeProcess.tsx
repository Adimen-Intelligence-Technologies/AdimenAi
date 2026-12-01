"use client";

import { useTranslations } from "next-intl";
import { Wrapper } from "../Wrapper";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "./SectionIntro";
import { revealClass, useRevealOnce } from "./useRevealOnce";

type Step = {
  title: string;
  description?: string;
  durations?: { label: string; value: string }[];
};

function StepCard({ step, index, weeks }: { step: Step; index: number; weeks: string }) {
  const { ref, isVisible } = useRevealOnce<HTMLLIElement>();

  return (
    <li
      ref={ref}
      className={`flex h-full flex-col border p-6 sm:p-7 ${revealClass(isVisible)}`}
      style={{
        borderColor: "rgba(255, 255, 255, 0.2)",
        backgroundColor: "rgba(255, 255, 255, 0.28)",
        borderRadius: 4,
        transitionDelay: `${index * 0.08}s`,
      }}
    >
      <span className="mb-10 flex h-12 w-12 items-center justify-center rounded-full bg-[#6C47FF] text-lg font-semibold text-white">
        {index + 1}
      </span>
      <h3 className="text-xl font-semibold leading-tight tracking-tight text-slate-950">{step.title}</h3>

      {step.description ? <p className="mt-2 text-base leading-snug text-black">{step.description}</p> : null}

      {step.durations ? (
        <ul className="mt-2 space-y-1">
          {step.durations.map((d) => (
            <li key={d.label} className="text-base leading-snug text-black">
              {d.label}:{" "}
              <span className="whitespace-nowrap font-semibold text-[#6C47FF]">
                {d.value} {weeks}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
    </li>
  );
}

export function HomeProcess() {
  const t = useTranslations("home.process");
  const steps = t.raw("steps") as Step[];

  return (
    <section id="proceso" className="border-b border-zinc-200">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
          <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

          <ol className="mt-12 grid gap-2 md:grid-cols-2 xl:grid-cols-4">
            {steps.map((step, index) => (
              <StepCard key={step.title} step={step} index={index} weeks={t("weeks")} />
            ))}
          </ol>
        </div>
      </Wrapper>
    </section>
  );
}
