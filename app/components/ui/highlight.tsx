import type { CSSProperties, ReactNode } from "react";

/** Degradado de las cursivas de los titulares sobre fondo claro */
const headingGradient: CSSProperties = {
  fontFamily: "var(--font-playfair), Georgia, serif",
  fontStyle: "italic",
  fontWeight: 500,
  paddingRight: "0.08em",
  backgroundImage: "linear-gradient(90deg, #6D3BC9 0%, #D5C9E6 46.15%, #1F1845 77.41%)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  WebkitBoxDecorationBreak: "clone",
  boxDecorationBreak: "clone",
  color: "transparent",
  WebkitTextFillColor: "transparent",
};

/**
 * Resalta la parte del titular marcada con `<hl>…</hl>` en messages/*.json
 * (serif en cursiva + degradado).
 *
 * - `highlight`: titulares sobre fondo claro.
 * - `highlightOnDark`: titulares sobre fondo oscuro (mismo degradado que el hero).
 *
 * Uso: `t.rich("title", { hl: highlight })`
 */
export function highlight(chunks: ReactNode) {
  return <em style={headingGradient}>{chunks}</em>;
}

export function highlightOnDark(chunks: ReactNode) {
  return <em className="text-brand-gradient">{chunks}</em>;
}
