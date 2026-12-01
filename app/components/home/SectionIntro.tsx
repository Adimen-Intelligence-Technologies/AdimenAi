"use client";

import type { ReactNode } from "react";
import { Sparkles } from "lucide-react";
import { useRevealOnce } from "./useRevealOnce";

interface SectionIntroProps {
  badge: string;
  title: ReactNode;
  description?: string;
  align?: "center" | "left";
}

/** Cabecera de sección con el estilo de la casa: badge + título + texto */
export function SectionIntro({ badge, title, description, align = "center" }: SectionIntroProps) {
  const { ref, fadeClass } = useRevealOnce();
  const centered = align === "center";

  return (
    <div ref={ref} className={centered ? "mx-auto max-w-3xl text-left sm:text-center" : "max-w-3xl"}>
      <div
        className={`mb-3 inline-flex items-center gap-2 text-lg font-semibold ${fadeClass}`}
        style={{ transitionDelay: "0.1s" }}
      >
        <Sparkles className="h-5 w-5 text-[#6C47FF]" />
        {badge}
      </div>
      <h2
        className={`text-3xl font-semibold leading-tight tracking-tight text-balance sm:text-4xl md:text-5xl ${fadeClass}`}
        style={{ transitionDelay: "0.2s" }}
      >
        {title}
      </h2>
      {description ? (
        <p
          className={`mt-4 text-lg leading-snug tracking-tight text-pretty text-zinc-800 ${centered ? "sm:mx-auto" : ""} max-w-2xl ${fadeClass}`}
          style={{ transitionDelay: "0.3s" }}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
