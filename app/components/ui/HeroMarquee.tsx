"use client";

import Image from "next/image";
import Marquee from "react-fast-marquee";
import { useTranslations } from "next-intl";
import { Wrapper } from "../Wrapper";
import { Reveal } from "./Reveal";

// Official brand marks (monochrome, from Simple Icons) of the tools we work with.
const tools = [
  { name: "OpenAI", logo: "/herramientas/openai.svg" },
  { name: "Google Workspace", logo: "/herramientas/google-workspace.svg" },
  { name: "WhatsApp Business", logo: "/herramientas/whatsapp.svg" },
  { name: "n8n", logo: "/herramientas/n8n.svg" },
];

export function HeroMarquee() {
  const t = useTranslations("home");

  return (
    <section aria-label={t("trust")} className="border border-zinc-200 ">
      <Wrapper className="px-6">
        <Reveal>
        <p className="pt-8 text-center text-base font-semibold tracking-tight text-zinc-500">{t("trust")}</p>
        <Marquee gradient={false} speed={40} pauseOnHover autoFill className="flex items-center">
          {tools.map((tool) => (
            <div
              key={tool.name}
              className="mx-6 sm:mx-10 flex h-20 sm:h-24 items-center justify-center gap-3 opacity-80 transition duration-300 hover:opacity-100"
            >
              <Image
                src={tool.logo}
                alt={t("toolLogoAlt", { name: tool.name })}
                width={40}
                height={40}
                className="h-8 w-8 sm:h-10 sm:w-10 object-contain"
              />
              {/* The name is already announced through the logo's alt text. */}
              <span aria-hidden="true" className="whitespace-nowrap text-xl sm:text-2xl font-semibold tracking-tight text-black">
                {tool.name}
              </span>
            </div>
          ))}
        </Marquee>
        </Reveal>
      </Wrapper>
    </section>
  );
}
