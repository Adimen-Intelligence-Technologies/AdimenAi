import type { Metadata } from "next";
import type { AppLocale } from "@/i18n/routing";
import { ServicePage, generateServiceMetadata } from "@/app/components/servicio/ServicePage";

type Props = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  return generateServiceMetadata(locale as AppLocale, "digitalizacion");
}

export default async function DigitalizacionEmpresasPage({ params }: Props) {
  const { locale } = await params;
  return <ServicePage locale={locale as AppLocale} service="digitalizacion" />;
}
