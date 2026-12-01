import {getTranslations} from 'next-intl/server';
import type {Metadata} from 'next';
import type {AppLocale} from '@/i18n/routing';
import {buildMetadata} from '@/lib/seo';
import {HomeContent} from '@/app/components/home/HomeContent';

type Props = {
  params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'seo.home'});
  return buildMetadata({
    locale: locale as AppLocale,
    path: '/',
    title: t('title'),
    description: t('description'),
  });
}

export default async function HomePage({params}: Props) {
  const {locale} = await params;
  return <HomeContent locale={locale as AppLocale} />;
}
