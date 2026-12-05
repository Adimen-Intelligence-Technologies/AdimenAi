import { Wrapper } from "../Wrapper";
import { ContactForm } from "./ContactForm";
import { Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { highlight } from "./highlight";
import { Reveal } from "./Reveal";
import type { ContactSubject } from "@/lib/contact-subjects";

interface ContactBlockProps {
  defaultSubject?: ContactSubject | "";
}

export function ContactBlock({ defaultSubject }: ContactBlockProps = {}) {
  const t = useTranslations("contactBlock");
  const tContact = useTranslations("contact");

  return (
    <section id="contacto">
      <Wrapper>
        <div
          className="bg-cover bg-center bg-no-repeat bg-white/80 px-4 py-12 sm:px-8 sm:py-16 lg:py-24"
          style={{ backgroundImage: "url('/background-05.jpg')" }}
        >
        <Reveal className="mx-auto max-w-3xl text-center">
          <div
            className={`mb-3 inline-flex items-center justify-center gap-2 text-lg font-semibold`}
            style={{ animationDelay: "0.1s" }}
          >
            <Sparkles className="h-5 w-5 text-[#6C47FF]" />
            {t("badge")}
          </div>
          <h2
            className={`text-3xl sm:text-4xl md:text-5xl font-semibold tracking-tight leading-tight text-balance`}
            style={{ animationDelay: "0.2s" }}
          >
            {t.rich("title", { hl: highlight })}
          </h2>
          <p
            className={`mx-auto mt-4 max-w-2xl text-lg leading-tight sm:text-base tracking-tight`}
            style={{ animationDelay: "0.3s" }}
          >
            {t("description")}
          </p>
        </Reveal>
        <Reveal delay={0.15} className="mt-12 flex flex-col gap-8 mx-auto max-w-4xl lg:flex-row">
          <div className="lg:flex-2">
            <ContactForm defaultSubject={defaultSubject} />
          </div>
          <div className="lg:flex-1 space-y-5">
            <div>
              <p className="text-zinc-700 text-sm tracking-tight mb-2">{t("emailLabel")}</p>
              <a href={`mailto:${tContact("email")}`} className="tracking-tight font-bold hover:text-[#6C47FF] transition-colors">{tContact("email")}</a>
            </div>

            <div>
              <p className="text-zinc-700 text-sm tracking-tight mb-2">{t("phoneLabel")}</p>
              <a href={tContact("phoneHref")} className="tracking-tight font-bold hover:text-[#6C47FF] transition-colors">{tContact("phone")}</a>
            </div>
          </div>
        </Reveal>
      </div>
    </Wrapper>
  </section>
  );
}
