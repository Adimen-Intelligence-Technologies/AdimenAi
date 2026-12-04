import type { Metadata } from "next";
import { Lato, Inter, Playfair_Display } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getMessages } from "next-intl/server";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { ChromeLayout } from "./components/ChromeLayout";
import { JsonLd } from "./components/seo/JsonLd";
import { SITE_NAME, SITE_URL, DEFAULT_OG_IMAGE, ORGANIZATION_ID, WEBSITE_ID } from "@/lib/seo";
import { getContactSettings, phoneToE164 } from "@/lib/site-content";

const baseOrganizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfessionalService",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  legalName: "Adimen Intelligence Technologies S.L.",
  url: SITE_URL,
  logo: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
  image: `${SITE_URL}${DEFAULT_OG_IMAGE}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Eibar",
    addressRegion: "Gipuzkoa",
    postalCode: "20600",
    addressCountry: "ES",
  },
  areaServed: [
    { "@type": "AdministrativeArea", name: "País Vasco" },
    { "@type": "AdministrativeArea", name: "Gipuzkoa" },
    { "@type": "AdministrativeArea", name: "Bizkaia" },
    { "@type": "AdministrativeArea", name: "Álava" },
  ],
  knowsAbout: [
    "Agentes de IA",
    "Automatización de procesos",
    "Apps móviles",
    "Digitalización de empresas",
    "Formación en IA",
  ],
  sameAs: [
    "https://www.linkedin.com/company/adimen-intelligence-technologies-s-l",
    // Ficha de Google Business Profile (enlace corto, sin /review)
    "https://g.page/r/CdmA2CkH0zkjEBM",
    "https://herrikonekt.com",
  ],
};

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

const lato = Lato({
  variable: "--font-lato",
  subsets: ["latin", "latin-ext"],
  weight: ["300", "400", "700", "900"],
  style: ["normal", "italic"],
});

/** Serif en cursiva para las palabras destacadas con degradado (text-brand-gradient) */
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["italic"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: "Automatiza tu negocio con AdimenAI, la plataforma de inteligencia artificial que transforma tus datos en decisiones inteligentes. Optimiza procesos, mejora la eficiencia y toma decisiones informadas con nuestras soluciones de IA personalizadas.",
  openGraph: {
    siteName: SITE_NAME,
    images: [{ url: DEFAULT_OG_IMAGE }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const contact = await getContactSettings();
  const organizationJsonLd = {
    ...baseOrganizationJsonLd,
    email: contact.email,
    telephone: phoneToE164(contact.phone),
  };
  // Lets Google show "AdimenAI" as the site name in results.
  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    alternateName: ["Adimen AI", "Adimen Intelligence Technologies"],
    url: SITE_URL,
    inLanguage: locale,
    publisher: { "@id": ORGANIZATION_ID },
  };

  return (
    <html lang={locale} data-scroll-behavior="smooth" className={cn("h-full", "antialiased", lato.variable, playfair.variable, "font-sans", inter.variable)}>
      <body className="min-h-full flex min-h-screen flex-col bg-zinc-50 text-zinc-900 font-sans">
        <JsonLd data={organizationJsonLd} />
        <JsonLd data={websiteJsonLd} />
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ChromeLayout>{children}</ChromeLayout>
        </NextIntlClientProvider>
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <GoogleAnalytics gaId={process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID} />
        )}
      </body>
    </html>
  );
}
