import { Handshake, Layers, MapPin, Video, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight, highlightOnDark } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Item = { title: string; text: string };

const ICONS: LucideIcon[] = [MapPin, Video, Layers, Handshake];

/** Modalidades (4 tarjetas) y banner de bonificación FUNDAE */
export async function FormacionFormats() {
  const t = await getTranslations("formacionPage.modes");
  const tFundae = await getTranslations("formacionPage.fundae");
  const modes = t.raw("items") as Item[];

  return (
    <>
      <FormacionSection id="modalidades">
        <SectionIntro badge={t("badge")} title={t.rich("title", { hl: highlight })} />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
          {modes.map((mode, index) => {
            const Icon = ICONS[index];
            return (
              <article key={mode.title} className="flex h-full flex-col border border-white/20 bg-white/30 p-6" style={{ borderRadius: 4 }}>
                <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#6C47FF] text-white">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{mode.title}</h3>
                <p className="mt-3 text-base leading-snug text-black">{mode.text}</p>
              </article>
            );
          })}
        </div>
      </FormacionSection>

      <section aria-labelledby="fundae-titulo" className="border-b border-zinc-200 bg-[#1C1135] text-white">
        <div className="mx-auto max-w-300 px-4 py-12 sm:px-8 sm:py-14">
          <div className="grid items-center gap-6 lg:grid-cols-[1fr_1.2fr] lg:gap-14">
            <div>
              <p className="mb-3 inline-flex items-center gap-2 text-lg font-semibold">{tFundae("badge")}</p>
              <h2 id="fundae-titulo" className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl">
                {tFundae.rich("title", { hl: highlightOnDark })}
              </h2>
            </div>
            <p className="text-lg leading-snug text-white/80 sm:text-base">{tFundae("text")}</p>
          </div>
        </div>
      </section>
    </>
  );
}
