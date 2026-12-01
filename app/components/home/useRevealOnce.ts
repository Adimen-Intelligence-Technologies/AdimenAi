"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Patrón de entrada de la casa: marca el elemento como visible la primera vez
 * que entra en pantalla. Úsalo con `animate-hero-fade` / `opacity-0`.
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

  return { ref, isVisible, fadeClass: isVisible ? "animate-hero-fade" : "opacity-0" };
}
