import { routing, type AppLocale } from '@/i18n/routing';

type PathnameEntry = string | Partial<Record<AppLocale, string>>;
const PATHNAMES = routing.pathnames as Record<string, PathnameEntry>;

function normalizePath(path: string): string {
  if (!path) {
    return '/';
  }

  return path.startsWith('/') ? path : `/${path}`;
}

/** URL pública (sin prefijo de idioma) de una ruta interna en un idioma concreto */
function publicPathOf(internalPath: string, locale: string): string {
  const entry = PATHNAMES[internalPath];
  if (!entry) return internalPath;
  if (typeof entry === 'string') return entry;
  return entry[locale as AppLocale] ?? internalPath;
}

/** Ruta interna de una URL pública, sea cual sea el idioma (`/ia-prestakuntza-enpresak` → `/formacion-ia-empresas`) */
function internalPathOf(publicPath: string): string {
  for (const [internalPath, entry] of Object.entries(PATHNAMES)) {
    if (typeof entry === 'string') {
      if (entry === publicPath) return internalPath;
    } else if (Object.values(entry).includes(publicPath)) {
      return internalPath;
    }
  }
  return publicPath;
}

export function toLocalePath(locale: string, path: string): string {
  const normalizedPath = publicPathOf(normalizePath(path), locale);
  const localePrefix = locale === routing.defaultLocale ? '' : `/${locale as AppLocale}`;

  if (normalizedPath === '/') {
    return localePrefix || '/';
  }

  return `${localePrefix}${normalizedPath}`;
}

/**
 * Enlace a una sección de la home (`/#id`, `/eu#id`). La web es de una sola
 * página: el menú baja a cada sección en vez de llevar a otras páginas.
 */
export function toLocaleAnchor(locale: string, id: string): string {
  return `${toLocalePath(locale, '/')}#${id}`;
}

/** Quita el prefijo de idioma y devuelve la ruta interna (sirve para cambiar de idioma en la cabecera) */
export function stripLocaleFromPath(pathname: string): string {
  const normalizedPath = normalizePath(pathname);
  const parts = normalizedPath.split('/').filter(Boolean);

  if (parts.length > 0 && routing.locales.includes(parts[0] as AppLocale)) {
    const rest = parts.slice(1).join('/');
    return internalPathOf(rest ? `/${rest}` : '/');
  }

  return internalPathOf(normalizedPath);
}