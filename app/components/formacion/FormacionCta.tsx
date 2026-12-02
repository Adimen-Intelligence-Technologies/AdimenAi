import { getTranslations } from "next-intl/server";
import { Button } from "../ui/Button";
import { highlightOnDark } from "../ui/highlight";
import { Wrapper } from "../Wrapper";

/** Llamada final: diagnóstico gratuito de 45 minutos. Fondo oscuro para que el texto y el degradado se lean bien */
export async function FormacionCta() {
  const t = await getTranslations("formacionPage.cta");

  return (
    <section aria-labelledby="cta-titulo" className="border-b border-zinc-200 bg-[#1C1135] text-white">
      <Wrapper className="border-x-0">
        <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-8 sm:py-20 lg:py-24">
          <h2 id="cta-titulo" className="text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-4xl md:text-5xl">
            {t.rich("title", { hl: highlightOnDark })}
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg leading-snug tracking-tight text-white/80 sm:text-base">{t("text")}</p>
          <div className="mt-8 flex justify-center">
            <Button href="#contacto" color="purple">
              {t("button")}
            </Button>
          </div>
        </div>
      </Wrapper>
    </section>
  );
}
