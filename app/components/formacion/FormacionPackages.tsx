import Image from "next/image";
import { BookOpen, Bot, Briefcase, Check, ChevronDown, Users, Workflow, type LucideIcon } from "lucide-react";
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

/** Icono de cada bloque. Iconos y logos van en código: los textos editables no los tocan. */
const GROUP_ICONS: Record<string, LucideIcon> = {
  fundamentos: BookOpen,
  asistentes: Bot,
  agentes: Workflow,
  areas: Briefcase,
};

/**
 * Logo de los paquetes que llevan el nombre de una herramienta. Se busca por el nombre
 * del paquete, no por su posición: los textos se editan desde el MCP y pueden cambiar de orden.
 */
const PACKAGE_LOGOS: { match: string; src: string }[] = [
  { match: "chatgpt", src: "/ia-logos/chatgpt.png" },
  { match: "claude", src: "/ia-logos/claude.webp" },
  { match: "gemini", src: "/ia-logos/gemini.webp" },
  { match: "copilot", src: "/ia-logos/copilot.webp" },
  { match: "n8n", src: "/ia-logos/n8n.webp" },
  { match: "supabase", src: "/ia-logos/supabase.webp" },
  { match: "lovable", src: "/ia-logos/lovable.png" },
];

function logoFor(name: string): string | undefined {
  const lower = name.toLowerCase();
  return PACKAGE_LOGOS.find((logo) => lower.includes(logo.match))?.src;
}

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

      <div className="mt-12 space-y-16">
        {groups.map((group) => {
          const GroupIcon = GROUP_ICONS[group.id] ?? BookOpen;
          return (
            <div key={group.id} id={`paquetes-${group.id}`} className="scroll-mt-24">
              <div className="mb-6 flex items-center gap-4 border-b border-[#6C47FF]/20 pb-5">
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center bg-[#6C47FF] text-white"
                  style={{ borderRadius: 4 }}
                  aria-hidden="true"
                >
                  <GroupIcon className="h-6 w-6" strokeWidth={2} />
                </span>
                <h3 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{group.title}</h3>
              </div>

              <div className="grid gap-5 lg:grid-cols-2">
                {group.items.map((item) => {
                  const logo = logoFor(item.name);
                  return (
                    <article
                      key={item.name}
                      className="flex flex-col border border-white/40 bg-white/60 p-6 shadow-lg shadow-black/5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                      style={{ borderRadius: 4 }}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <span
                          className="flex h-14 w-14 shrink-0 items-center justify-center bg-[#DDECFF] text-[#6C47FF]"
                          style={{ borderRadius: 4 }}
                          aria-hidden="true"
                        >
                          {logo ? (
                            <Image src={logo} alt="" width={36} height={36} unoptimized className="h-9 w-9 object-contain" />
                          ) : (
                            <GroupIcon className="h-6 w-6" strokeWidth={2} />
                          )}
                        </span>
                        <span
                          className="shrink-0 bg-[#1C1135] px-3 py-1.5 text-sm font-semibold text-white"
                          style={{ borderRadius: 4 }}
                        >
                          {item.hours} {tl("hours")}
                        </span>
                      </div>

                      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[#6C47FF]">
                        {tl("level")}: {item.level}
                      </p>
                      <h4 className="mt-2 text-xl leading-tight font-semibold text-slate-950">{item.name}</h4>

                      <p className="mt-3 flex gap-2 text-base leading-snug text-black">
                        <Users className="mt-1 h-4 w-4 shrink-0 text-[#6C47FF]" aria-hidden="true" />
                        <span>
                          <span className="font-semibold text-slate-950">{tl("audience")}:</span> {item.audience}
                        </span>
                      </p>

                      <details className="group/details mt-5 border-t border-[#6C47FF]/15 pt-4">
                        <summary
                          className="flex cursor-pointer list-none items-center justify-between gap-3 bg-[#6C47FF] px-4 py-3 font-semibold text-white transition-colors duration-200 hover:bg-[#7252FF] [&::-webkit-details-marker]:hidden"
                          style={{ borderRadius: 4 }}
                        >
                          {tl("toggle")}
                          <ChevronDown className="h-4 w-4 shrink-0 transition-transform duration-200 group-open/details:rotate-180" aria-hidden="true" />
                        </summary>

                        <div className="mt-5 space-y-5 text-base leading-snug text-black">
                          <div>
                            <p className="font-semibold text-slate-950">{tl("contents")}</p>
                            <ul className="mt-3 space-y-2">
                              {item.contents.map((content) => (
                                <li key={content} className="flex items-start gap-3">
                                  <span
                                    className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center bg-[#6C47FF] text-white"
                                    style={{ borderRadius: 4 }}
                                  >
                                    <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                                  </span>
                                  <span>{content}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div className="bg-[#DDECFF]/60 p-4" style={{ borderRadius: 4 }}>
                            <p className="font-semibold text-slate-950">{tl("workshop")}</p>
                            <p className="mt-1">{item.workshop}</p>
                          </div>
                          <div className="border-l-4 border-[#42FCFF] pl-4">
                            <p className="font-semibold text-slate-950">{tl("result")}</p>
                            <p className="mt-1">{item.result}</p>
                          </div>
                        </div>
                      </details>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </FormacionSection>
  );
}
