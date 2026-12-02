import {defineRouting} from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['es', 'eu'],
  defaultLocale: 'es',
  localePrefix: 'as-needed',
  localeDetection: false,
  // Slugs traducidos (SEO). La clave es la ruta interna (app/[locale]/…); el valor, la URL pública por idioma.
  // Las rutas que no aparecen aquí usan el mismo slug en los dos idiomas.
  pathnames: {
    '/formacion-ia-empresas': {
      es: '/formacion-ia-empresas',
      eu: '/ia-prestakuntza-enpresak',
    },
    '/agentes-ia': {
      es: '/agentes-ia',
      eu: '/ia-agenteak',
    },
    '/digitalizacion-empresas': {
      es: '/digitalizacion-empresas',
      eu: '/enpresen-digitalizazioa',
    },
    '/apps-moviles': {
      es: '/apps-moviles',
      eu: '/app-mugikorrak',
    },
  },
});

export type AppLocale = (typeof routing.locales)[number];