import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Step = { title: string; text: string };
type Receives = { title: string; items: string[] };

export async function FormacionMethod() {
  const t = await getTranslations("formacionPage.method");
  const steps = t.raw("steps") as Step[];
  const receives = t.raw("receives") as Receives;

  return (
    <FormacionSection id="metodologia" background="/background-06.jpg">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <ol className="space-y-4">
          {steps.map((step, index) => (
            <li key={step.title} className="flex gap-5 border border-white/20 bg-white/30 p-5 sm:p-6" style={{ borderRadius: 4 }}>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#6C47FF] text-base font-semibold text-white">
                {index + 1}
              </span>
              <div>
                <h3 className="text-xl leading-tight font-semibold text-slate-950">{step.title}</h3>
                <p className="mt-2 text-base leading-snug text-black">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <aside className="h-fit border border-white/20 bg-white/30 p-6 sm:p-8" style={{ borderRadius: 4 }}>
          <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{receives.title}</h3>
          <ul className="mt-6">
            {receives.items.map((item) => (
              <li key={item} className="border-t border-white/50 py-3 text-base leading-snug text-slate-900">
                {item}
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </FormacionSection>
  );
}
