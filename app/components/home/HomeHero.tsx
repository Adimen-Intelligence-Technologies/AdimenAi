"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "../ui/Button";
import { Wrapper } from "../Wrapper";
import { HeroBackgroundImage } from "../ui/HeroBackgroundImage";
import { MagicRingsHero } from "../ui/MagicRingsHero";
import { toLocaleAnchor } from "@/lib/locale-path";

type Phrase = { before: string; word: string; after: string };

/** Tiempo que cada frase se queda en pantalla (incluye su entrada) */
const PHRASE_MS = 3400;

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
          accent ? "bg-gradient-to-r from-[#6C47FF] to-[#fc42ff] bg-clip-text pr-[0.04em] text-transparent" : ""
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
            initial={{ opacity: 0, y: "0.45em", filter: "blur(12px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: i * 0.1 } }}
            exit={{ opacity: 0, y: "-0.45em", filter: "blur(12px)", transition: { duration: 0.4, ease: [0.55, 0, 1, 0.45], delay: i * 0.05 } }}
          >
            {w}
          </motion.span>
        );
      })}
    </>
  );
}

export function HomeHero() {
  const t = useTranslations("hero");
  const tHome = useTranslations("home.hero");
  const locale = useLocale();
  const phrases = tHome.raw("phrases") as Phrase[];
  const [active, setActive] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setActive((i) => (i + 1) % phrases.length), PHRASE_MS);
    return () => window.clearInterval(id);
  }, [phrases.length]);

  return (
    <section className="relative border-b border-zinc-200">
      <Wrapper className="border-x-0">
        <div className="relative isolate flex min-h-[72svh] items-center justify-center overflow-hidden border-x border-zinc-200 px-4 py-20 sm:px-8 lg:min-h-[calc(100svh-5.5rem)]">
          <div className="absolute inset-0 -z-20">
            <HeroBackgroundImage />
          </div>

          <MagicRingsHero
            className="absolute! inset-0 -z-10"
            theme="light"
            motion="breathe"
            color="#6C47FF"
            colorTwo="#fc42ff"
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
            grain={0.1}
            opacity={0.85}
            hoverScale={1.12}
            hoverIntensity={1}
            parallax={0}
            mouseInfluence={0.15}
            followMouse
            clickBurst
            intro
          />

          {/* Velo claro en el centro para que el texto se lea sobre los anillos */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.7)_0%,rgba(255,255,255,0.35)_35%,transparent_65%)]"
          />

          <div className="relative z-10 flex max-w-5xl flex-col items-center gap-6 text-center">
            <h1 className="text-4xl font-bold leading-tight tracking-tight text-black sm:text-5xl lg:text-6xl xl:text-7xl">
              {/* Frase completa para lectores de pantalla y buscadores */}
              <span className="sr-only">{tHome("full")}</span>

              <span aria-hidden className="block animate-hero-fade" style={{ animationDelay: "0.2s" }}>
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
              className="max-w-2xl text-lg text-zinc-700 sm:text-xl animate-hero-fade"
              style={{ animationDelay: "0.45s" }}
            >
              {tHome("subtitle")}
            </p>

            <div
              className="mt-4 flex flex-col gap-4 sm:flex-row animate-hero-fade"
              style={{ animationDelay: "0.6s" }}
            >
              <Button href="tel:+34641195184" color="purple">
                {t("ctaPrimary")}
              </Button>
              <Button href={toLocaleAnchor(locale, "servicios")} color="white">
                {t("ctaSecondary")}
              </Button>
            </div>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
