import { Check, ChevronDown } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

export type FormacionPackage = {
  name: string;
  /** Texto, no número: los textos del MCP solo pueden editar cadenas */
  hours: string;
  level: string;
  audience: string;
  contents: string[];
  workshop: string;
  result: string;
};

export type FormacionPackageGroup = {
  id: string;
  title: string;
  items: FormacionPackage[];
};

/**
 * Los 14 paquetes en 4 bloques. Cada desplegable es un <details> nativo: su contenido
 * va en el HTML desde el principio (Google lo lee) y funciona sin JavaScript.
 */
export async function FormacionPackages() {
  const t = await getTranslations("formacionPage.packages");
  const tl = await getTranslations("formacionPage.packages.labels");
  const groups = t.raw("groups") as FormacionPackageGroup[];

  return (
    <FormacionSection id="paquetes">
      <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} description={t("description")} />

      <div className="mt-12 space-y-14">
        {groups.map((group) => (
          <div key={group.id} id={`paquetes-${group.id}`} className="scroll-mt-24">
            <h3 className="mb-6 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{group.title}</h3>

            <div className="grid gap-4 lg:grid-cols-2">
              {group.items.map((item) => (
                <article key={item.name} className="flex flex-col border border-white/20 bg-white/30 p-6" style={{ borderRadius: 4 }}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h4 className="text-xl leading-tight font-semibold text-slate-950">{item.name}</h4>
                    <span className="shrink-0 rounded-full bg-[#6C47FF] px-3 py-1 text-sm font-semibold text-white">
                      {item.hours} {tl("hours")}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-slate-900">
                    <span className="font-semibold">{tl("level")}:</span> {item.level}
                  </p>
                  <p className="mt-2 text-base leading-snug text-black">
                    <span className="font-semibold">{tl("audience")}:</span> {item.audience}
                  </p>

                  <details className="group mt-5 border-t border-white/50 pt-4">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-semibold text-[#6C47FF] [&::-webkit-details-marker]:hidden">
                      {tl("toggle")}
                      <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </summary>

                    <div className="mt-4 space-y-4 text-base leading-snug text-black">
                      <div>
                        <p className="font-semibold text-slate-950">{tl("contents")}</p>
                        <ul className="mt-2 space-y-2">
                          {item.contents.map((content) => (
                            <li key={content} className="flex gap-2">
                              <Check className="mt-1 h-4 w-4 shrink-0 text-[#6C47FF]" strokeWidth={2.5} aria-hidden="true" />
                              <span>{content}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-950">{tl("workshop")}</p>
                        <p className="mt-1">{item.workshop}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-slate-950">{tl("result")}</p>
                        <p className="mt-1">{item.result}</p>
                      </div>
                    </div>
                  </details>
                </article>
              ))}
            </div>
          </div>
        ))}
      </div>
    </FormacionSection>
  );
}
