import createMiddleware from 'next-intl/middleware';
import {NextResponse, type NextRequest} from 'next/server';
import {routing} from './i18n/routing';
import {isGoneLegacyPath} from './lib/legacy-urls';

const intlProxy = createMiddleware(routing);

// Short page for people who land on a removed URL; the 410 status is what Google reads.
const GONE_HTML = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Esta página ya no existe | AdimenAI</title></head>
<body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1.5rem;color:#18181b">
<h1>Esta página ya no existe</h1>
<p>El contenido se ha retirado de forma permanente.</p>
<p><a href="/" style="color:#6C47FF">Ir a la página de inicio</a> · <a href="/actualidad" style="color:#6C47FF">Ver la actualidad</a></p>
</body></html>`;

export default function proxy(request: NextRequest) {
  // Old blog/English URLs with no 301 in next.config.ts (lib/legacy-urls.ts): 410 Gone, so
  // Google drops them from the index instead of retrying them as 404s.
  if (isGoneLegacyPath(request.nextUrl.pathname)) {
    return new NextResponse(GONE_HTML, {
      status: 410,
      headers: {'content-type': 'text/html; charset=utf-8', 'x-robots-tag': 'noindex'},
    });
  }

  return intlProxy(request);
}

export const config = {
  matcher: ['/((?!api|admin|seleccionar-cookies|subir-imagen|_next|_vercel|.*\\..*).*)'],
};
