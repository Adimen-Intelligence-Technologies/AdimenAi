"use client";

import { useTranslations } from "next-intl";
import { useLocale } from "next-intl";
import { MagicRingsHero } from "./MagicRingsHero";
import { Button } from "./Button";
import { Wrapper } from "../Wrapper";
import { highlightOnDark } from "./highlight";
import { Reveal } from "./Reveal";

interface CtaSectionProps {
  namespace?: string;
  id?: string;
}

export function CtaSection({ namespace = "ctaSection", id = "comercios" }: CtaSectionProps = {}) {
  const t = useTranslations(namespace);
  const tContact = useTranslations("contact");
  const locale = useLocale();

  return (
    <section id={id} className="border-b border-zinc-200">
      <Wrapper>
        <div className="relative isolate overflow-hidden bg-[#05010a] px-4 py-12 sm:px-8 sm:py-16 lg:py-24">
          {/* Mismos anillos que el hero de la home */}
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

          <div className="relative z-10 mx-auto max-w-3xl text-center text-white">
            <Reveal>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-balance">
                {t.rich("title", { hl: highlightOnDark })}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-4 max-w-2xl text-lg leading-tight sm:text-base tracking-tight text-white/70">
                {t("description")}
              </p>
            </Reveal>
            <Reveal delay={0.2} className="mt-8 flex justify-center">
              <Button
                href={tContact("phoneHref")}
                color="purple"
              >
               {t("button", { phone: tContact("phoneShort") })}
              </Button>
            </Reveal>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
