import { getTranslations } from "next-intl/server";
import { Wrapper } from "../Wrapper";
import { Button } from "../ui/Button";
import { HeroBackgroundImage } from "../ui/HeroBackgroundImage";
import { highlight } from "../ui/highlight";

/** Cabecera: H1, entradilla y CTA al formulario de la misma página (#contacto) */
export async function FormacionHero() {
  const t = await getTranslations("formacionPage.hero");

  return (
    <section className="relative flex items-center justify-center border-b border-zinc-200">
      <Wrapper className="border-x-0 border-zinc-200">
        <div className="relative overflow-hidden border-x border-zinc-200 px-4 py-20 sm:px-6 sm:py-28 md:px-8 md:py-36">
          <HeroBackgroundImage />
          <div className="relative z-10 flex flex-col items-center justify-center gap-6 px-2 text-center sm:px-6 lg:px-20 xl:px-30">
            <p
              className="animate-hero-fade text-base font-medium tracking-wide text-gray-600 sm:text-lg md:text-xl"
              style={{ animationDelay: "0.1s" }}
            >
              {t("eyebrow")}
            </p>
            <h1
              className="animate-hero-fade max-w-5xl text-5xl leading-none font-bold tracking-tighter text-black sm:text-6xl md:text-7xl"
              style={{ animationDelay: "0.2s" }}
            >
              {t.rich("title", { hl: highlight })}
            </h1>
            <p
              className="animate-hero-fade max-w-3xl text-base leading-relaxed text-black/80 sm:text-lg md:text-xl"
              style={{ animationDelay: "0.35s" }}
            >
              {t("subtitle")}
            </p>
            <div className="animate-hero-fade" style={{ animationDelay: "0.5s" }}>
              <Button href="#contacto" color="purple">
                {t("cta")}
              </Button>
            </div>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
