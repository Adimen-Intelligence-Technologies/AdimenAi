import {getLocale} from 'next-intl/server';
import type {AppLocale} from '@/i18n/routing';
import {HomeContent} from '@/app/components/home/HomeContent';

export default async function RootPage() {
  const locale = (await getLocale()) as AppLocale;
  return <HomeContent locale={locale} />;
}
