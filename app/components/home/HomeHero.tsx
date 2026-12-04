"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { MagicRingsHero } from "../ui/MagicRingsHero";

type Phrase = { before: string; word: string; after: string };

/** Tiempo que cada frase se queda en pantalla (incluye su entrada) */
const PHRASE_MS = 3700;

const split = (text: string) => text.split(" ").filter(Boolean);

function PhraseWords({ phrase, animated }: { phrase: Phrase; animated: boolean }) {
  const words = [
    ...split(phrase.before).map((w) => ({ w, accent: false })),
    { w: phrase.word, accent: true },
    ...split(phrase.after).map((w) => ({ w, accent: false })),
  ];

  return (
    <>
      {words.map(({ w, accent }, i) => {
        const className = `mr-[0.25em] inline-block last:mr-0 ${
          accent ? "text-brand-gradient" : ""
        }`;

        if (!animated) {
          return (
            <span key={`${w}-${i}`} className={className}>
              {w}
            </span>
          );
        }

        return (
          <motion.span
            key={`${w}-${i}`}
            className={className}
            initial={{ opacity: 0, y: "0.45em", filter: "blur(14px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 1, ease: [0.22, 1, 0.36, 1], delay: i * 0.12 } }}
            exit={{ opacity: 0, y: "-0.45em", filter: "blur(14px)", transition: { duration: 0.7, ease: [0.55, 0, 1, 0.45], delay: i * 0.06 } }}
          >
            {w}
          </motion.span>
        );
      })}
    </>
  );
}

export function HomeHero() {
  const tHome = useTranslations("home.hero");
  const phrases = tHome.raw("phrases") as Phrase[];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setActive((i) => (i + 1) % phrases.length), PHRASE_MS);
    return () => window.clearInterval(id);
  }, [phrases.length]);

  return (
    <section className="relative isolate flex h-svh min-h-[560px] w-full items-center justify-center overflow-hidden bg-[#05010a] text-white [font-family:var(--font-lato)]">
      <MagicRingsHero
        className="absolute! inset-0 -z-10"
        theme="dark"
        motion="breathe"
        color="#9333ea"
        colorTwo="#2e1065"
        ringCount={12}
        speed={0.25}
        lineThickness={3}
        glow={2.2}
        baseRadius={0.5}
        radiusStep={0.075}
        expansion={0.18}
        taper={1.1}
        rotation={35}
        spin={-0.45}
        tilt={0}
        dispersion={0}
        grain={0.25}
        opacity={0.9}
        hoverScale={1.12}
        hoverIntensity={1}
        parallax={0}
        mouseInfluence={0.15}
        followMouse
        clickBurst
        intro
      />

      {/* Viñeta para fundir los bordes con el negro */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,#05010a_100%)]"
      />

      {/* Fundido inferior hacia la siguiente sección */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-48 bg-linear-to-t from-[#05010a] via-[#05010a]/60 to-transparent"
      />

      <div className="mx-auto max-w-6xl px-4 text-center">
        <h1 className="text-4xl font-medium leading-tight tracking-tight text-white sm:text-5xl lg:text-6xl xl:text-7xl">
          {/* Frase completa para lectores de pantalla y buscadores */}
          <span className="sr-only">{tHome("full")}</span>

          <span aria-hidden className="block animate-hero-fade" style={{ animationDelay: "0.5s" }}>
            {/* Todas las frases en la misma celda (invisibles) fijan el alto: no hay saltos */}
            <span className="grid motion-reduce:hidden">
              {phrases.map((phrase) => (
                <span key={phrase.word} className="invisible col-start-1 row-start-1 text-balance">
                  <PhraseWords phrase={phrase} animated={false} />
                </span>
              ))}
              <span className="col-start-1 row-start-1 text-balance">
                <AnimatePresence mode="wait">
                  <span key={active} className="inline">
                    <PhraseWords phrase={phrases[active]} animated />
                  </span>
                </AnimatePresence>
              </span>
            </span>

            {/* Reducir movimiento: frase completa estática */}
            <span className="hidden text-balance motion-reduce:inline">{tHome("full")}</span>
          </span>
        </h1>

        <p
          className="mt-6 text-balance text-lg text-zinc-400 animate-hero-fade sm:text-xl"
          style={{ animationDelay: "0.7s" }}
        >
          {tHome("subtitle")}
        </p>
      </div>
    </section>
  );
}
