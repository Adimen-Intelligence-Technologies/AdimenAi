import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Tool = { name: string; text: string };

/**
 * Anclas, logos y colores van en código, no en los textos editables: así cambiar un texto
 * desde el MCP no rompe los enlaces (#claude, #chatgpt…) que usarán las páginas por herramienta.
 * Sin `logo` se muestra la inicial en el mismo recuadro de color.
 */
const TOOLS: { id: string; color: string; logo?: string; wide?: boolean; dark?: boolean }[] = [
  { id: "claude", color: "#D97757", logo: "/ia-logos/claude.webp" },
  { id: "chatgpt", color: "#10A37F", logo: "/ia-logos/chatgpt.png" },
  { id: "gemini", color: "#8E75B2", logo: "/ia-logos/gemini.webp" },
  { id: "copilot", color: "#0078D4", logo: "/ia-logos/copilot.webp" },
  { id: "grok", color: "#6B7280", logo: "/ia-logos/grok.png", dark: true },
  { id: "n8n", color: "#FF6D5A", logo: "/ia-logos/n8n.webp" },
  { id: "supabase", color: "#3FCF8E", logo: "/ia-logos/supabase.webp" },
  { id: "lovable", color: "#FF4FA3", logo: "/ia-logos/lovable.png" },
];

export async function FormacionTools() {
  const t = await getTranslations("formacionPage.tools");
  const texts = t.raw("items") as Tool[];
  const tools = TOOLS.map((tool, index) => ({ ...tool, ...texts[index] }));

  return (
    <FormacionSection id="herramientas">
      <SectionIntro
        badge={t("badge")}
        title={t.rich("title", { hl: highlight })}
        description={t("description")}
      />

      <div className="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">
        {tools.map((tool) => (
          <article
            key={tool.id}
            id={tool.id}
            className="group flex h-full scroll-mt-24 flex-col border border-white/30 bg-white/50 p-6 shadow-lg shadow-black/5 backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-xl motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            style={{ borderRadius: 4 }}
          >
            <div
              className={`flex h-16 shrink-0 items-center justify-center transition-transform duration-300 group-hover:scale-105 motion-reduce:transform-none ${tool.wide ? "w-full px-5" : "w-16"}`}
              style={{ backgroundColor: tool.dark ? "#0F172A" : `${tool.color}2E`, borderRadius: 4 }}
            >
              {tool.logo ? (
                <Image
                  src={tool.logo}
                  alt=""
                  width={tool.wide ? 140 : 36}
                  height={tool.wide ? 24 : 36}
                  unoptimized
                  className={tool.wide ? "h-6 w-auto object-contain" : "h-9 w-9 object-contain"}
                />
              ) : (
                <span
                  className="text-2xl font-semibold leading-none"
                  style={{ color: tool.color }}
                  aria-hidden="true"
                >
                  {tool.name.charAt(0)}
                </span>
              )}
            </div>

            <h3 className="mt-6 text-2xl leading-tight font-semibold tracking-tight text-slate-950">{tool.name}</h3>
            <p className="mt-3 text-base leading-snug text-black">{tool.text}</p>
          </article>
        ))}
      </div>
    </FormacionSection>
  );
}
