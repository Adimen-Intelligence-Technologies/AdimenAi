import {getRequestConfig} from 'next-intl/server';
import {routing, type AppLocale} from './i18n/routing';
import {getSiteMessages} from './lib/site-content';

export default getRequestConfig(async ({requestLocale}) => {
  let locale = await requestLocale;

  if (!locale || !routing.locales.includes(locale as AppLocale)) {
    locale = routing.defaultLocale;
  }

  return {
    locale,
    // messages/{locale}.json + texts edited via MCP (MongoDB) + `contact` namespace
    messages: await getSiteMessages(locale as AppLocale),
  };
});
