"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, Check, type LucideIcon } from "lucide-react";
import { revealClass } from "../home/useRevealOnce";

export interface UseCaseStep {
  label: string;
  icon: LucideIcon;
}

interface UseCaseCardProps {
  title: string;
  description: string;
  /** Exactly 3 steps: input → what we automate → result. */
  steps: [UseCaseStep, UseCaseStep, UseCaseStep];
  index: number;
  /** Optional internal link shown at the bottom of the card (already locale-aware). */
  link?: { href: string; label: string };
}

const STEP_CLASSES = ["automation-flow-step-0", "automation-flow-step-1", "automation-flow-step-2"];

/**
 * Tarjeta de "Automatizaciones": en lugar de un icono, un mini diagrama del proceso.
 * Un punto recorre los 3 pasos y cada uno se enciende al llegar (keyframes en globals.css).
 * La animación solo corre mientras la tarjeta está en pantalla.
 */
export function UseCaseCard({ title, description, steps, index, link }: UseCaseCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const element = cardRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPlaying(entry.isIntersecting);
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.2 }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      data-playing={isPlaying}
      className={`flex h-full flex-col border p-6 sm:p-7 ${revealClass(isVisible)}`}
      style={
        {
          borderColor: "rgba(255, 255, 255, 0.2)",
          backgroundColor: "rgba(255, 255, 255, 0.28)",
          borderRadius: 4,
          transitionDelay: `${index * 0.08}s`,
          "--flow-delay": `${(index % 4) * 0.45}s`,
        } as CSSProperties
      }
    >
      <div
        role="img"
        aria-label={steps.map((step) => step.label).join(" → ")}
        className="mb-8 rounded-[4px] border border-white/50 bg-white/45 px-2 pb-4 pt-5"
      >
        <div className="relative grid grid-cols-3">
          {/* Línea del proceso, de centro a centro del primer y último paso */}
          <div aria-hidden className="absolute left-[16.667%] right-[16.667%] top-5 h-px bg-[#6C47FF]/20">
            <div className="automation-flow-dot absolute inset-0">
              <span className="absolute -left-[3.5px] -top-[3px] h-[7px] w-[7px] rounded-full bg-[#6C47FF] shadow-[0_0_10px_2px_rgba(108,71,255,0.45)]" />
            </div>
          </div>

          {steps.map((step, stepIndex) => {
            const Icon = step.icon;
            const isLast = stepIndex === steps.length - 1;
            return (
              <div key={stepIndex} aria-hidden className="relative flex flex-col items-center gap-2 text-center">
                <div className="relative h-10 w-10">
                  <div className="absolute inset-0 flex items-center justify-center rounded-full border border-[#6C47FF]/20 bg-white text-[#6C47FF]/45">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div
                    className={`${STEP_CLASSES[stepIndex]} absolute inset-0 flex items-center justify-center rounded-full bg-[#6C47FF] text-white shadow-[0_6px_16px_-4px_rgba(108,71,255,0.6)]`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  {isLast && (
                    <span className="automation-flow-done absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#42FCFF] text-[#1C1135] ring-2 ring-white">
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                {/* Siempre 2 líneas de alto, para que los títulos queden alineados entre tarjetas */}
                <span className="min-h-[2.5em] max-w-[5.5rem] text-[11px] font-medium leading-tight text-zinc-700">
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <h3 className="text-lg font-semibold leading-tight tracking-tight text-slate-950">{title}</h3>
      <p className="mt-2 text-sm leading-snug text-black">{description}</p>
      {link && (
        <Link
          href={link.href}
          className="group mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#6C47FF] transition-colors duration-200 hover:text-[#1C1135]"
        >
          {link.label}
          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
