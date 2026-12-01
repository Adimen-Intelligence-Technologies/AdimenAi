"use client";

import Image from "next/image";
import Marquee from "react-fast-marquee";
import { useTranslations } from "next-intl";
import { Wrapper } from "../Wrapper";
import { Reveal } from "./Reveal";

const companyLogos = [
  "/empresas/logo-01.svg",
  "/empresas/logo-02.svg",
  "/empresas/logo-03.svg",
  "/empresas/logo-04.svg",
  "/empresas/logo-05.svg",
  "/empresas/logo-06.svg",
];

export function HeroMarquee() {
  const t = useTranslations("home");

  return (
    <section aria-label={t("trust")} className="border border-zinc-200 ">
      <Wrapper className="px-6">
        <Reveal>
        <p className="pt-8 text-center text-base font-semibold tracking-tight text-zinc-500">{t("trust")}</p>
        <Marquee gradient={false} speed={40} pauseOnHover className="flex items-center">
          {companyLogos.map((logo, index) => (
            <div
              key={index}
              className="mx-6 sm:mx-10 flex h-20 sm:h-24 min-w-[8rem] sm:min-w-[10rem] items-center justify-center opacity-80 transition duration-300 hover:opacity-100"
            >
              <Image
                src={logo}
                alt={`Logo empresa ${index + 1}`}
                width={140}
                height={70}
                className="max-h-12 sm:max-h-16 object-contain"
              />
            </div>
          ))}
        </Marquee>
        </Reveal>
      </Wrapper>
    </section>
  );
}
