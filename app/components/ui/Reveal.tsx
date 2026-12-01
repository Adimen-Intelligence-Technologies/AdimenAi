"use client";

import type { ReactNode } from "react";
import { useRevealOnce } from "../home/useRevealOnce";

interface RevealProps {
  children: ReactNode;
  /** Retraso en segundos (para escalonar elementos) */
  delay?: number;
  className?: string;
  /** Porción del elemento que debe verse para lanzar la entrada */
  threshold?: number;
}

/** Envuelve un bloque para que entre suavemente (aparece y sube) al hacer scroll. */
export function Reveal({ children, delay = 0, className = "", threshold = 0.15 }: RevealProps) {
  const { ref, fadeClass } = useRevealOnce<HTMLDivElement>(threshold);

  return (
    <div ref={ref} className={`${fadeClass} ${className}`.trim()} style={{ transitionDelay: `${delay}s` }}>
      {children}
    </div>
  );
}
