"use client";

import { useEffect, useRef, useState } from "react";

/** Entrada suave: aparece y sube 16px. Respeta "reducir movimiento". */
const REVEAL_BASE =
  "transition-[opacity,translate] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";
const REVEAL_HIDDEN = "opacity-0 translate-y-4 motion-reduce:opacity-100 motion-reduce:translate-y-0";
const REVEAL_SHOWN = "opacity-100 translate-y-0";

/** Clases de entrada según si el elemento ya se ha visto. Retrasa con `style={{ transitionDelay }}`. */
export function revealClass(isVisible: boolean) {
  return `${REVEAL_BASE} ${isVisible ? REVEAL_SHOWN : REVEAL_HIDDEN}`;
}

/**
 * Patrón de entrada de la casa: marca el elemento como visible la primera vez
 * que entra en pantalla. Úsalo con `fadeClass` (o `revealClass(isVisible)`)
 * y escalona con `style={{ transitionDelay: "0.1s" }}`.
 */
export function useRevealOnce<T extends HTMLElement = HTMLDivElement>(threshold = 0.2) {
  const ref = useRef<T | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold }
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold]);

  return { ref, isVisible, fadeClass: revealClass(isVisible) };
}
