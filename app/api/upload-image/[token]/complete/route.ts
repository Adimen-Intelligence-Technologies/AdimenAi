import { UserError, assertOwnBlob, markUploadTokenUsed, resolveUploadToken, setProjectImage } from "@/lib/admin/projects";

// Called by the upload page once the file is in Vercel Blob: checks the blob
// really is ours and under the project's folder, then sets it as the cover.
export async function POST(request: Request, ctx: RouteContext<"/api/upload-image/[token]/complete">) {
  const { token } = await ctx.params;
  const upload = await resolveUploadToken(token);
  if (!upload) {
    return Response.json({ error: "Este enlace ha caducado o ya se ha usado." }, { status: 410 });
  }

  const { url } = (await request.json().catch(() => ({}))) as { url?: unknown };
  if (typeof url !== "string") {
    return Response.json({ error: "Falta la imagen." }, { status: 400 });
  }

  try {
    await assertOwnBlob(url, upload.slug);
    await setProjectImage(upload.slug, url);
    await markUploadTokenUsed(token);
    return Response.json({ ok: true });
  } catch (error) {
    if (!(error instanceof UserError)) console.error("[upload-image] Could not attach image:", error);
    return Response.json({ error: "No se pudo guardar la imagen. Inténtalo de nuevo." }, { status: 400 });
  }
}
