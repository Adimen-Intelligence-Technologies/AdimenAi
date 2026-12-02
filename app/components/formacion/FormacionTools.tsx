import {
  Activity,
  Code2,
  Database,
  Monitor,
  MessageSquare,
  Search,
  Sparkles,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { highlight } from "../ui/highlight";
import { SectionIntro } from "../home/SectionIntro";
import { FormacionSection } from "./FormacionSection";

type Tool = { name: string; text: string };

/**
 * Anclas e iconos van en código, no en los textos editables: así cambiar un texto
 * desde el MCP no rompe los enlaces (#claude, #chatgpt…) que usarán las páginas por herramienta.
 */
const TOOLS: { id: string; icon: LucideIcon }[] = [
  { id: "claude", icon: Sparkles },
  { id: "chatgpt", icon: MessageSquare },
  { id: "gemini", icon: Search },
  { id: "copilot", icon: Monitor },
  { id: "grok", icon: Activity },
  { id: "n8n", icon: Workflow },
  { id: "supabase", icon: Database },
  { id: "lovable", icon: Code2 },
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
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <article
              key={tool.id}
              id={tool.id}
              className="scroll-mt-24 flex h-full flex-col border border-white/20 bg-white/30 p-6"
              style={{ borderRadius: 4 }}
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-full bg-[#6C47FF] text-white">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="text-2xl leading-tight font-semibold tracking-tight text-slate-950">{tool.name}</h3>
              <p className="mt-3 text-base leading-snug text-black">{tool.text}</p>
            </article>
          );
        })}
      </div>
    </FormacionSection>
  );
}
