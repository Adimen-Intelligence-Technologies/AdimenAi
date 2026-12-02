import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { UPLOAD_LIMITS, blobToken, resolveUploadToken } from "@/lib/admin/projects";

// Issues the short-lived client token the browser needs to upload straight to
// Vercel Blob (bypasses the 4.5 MB function body limit). Only for valid upload links.
export async function POST(request: Request, ctx: RouteContext<"/api/upload-image/[token]">) {
  const { token } = await ctx.params;
  const body = (await request.json()) as HandleUploadBody;

  try {
    const result = await handleUpload({
      token: blobToken(),
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const upload = await resolveUploadToken(token);
        if (!upload) throw new Error("Este enlace ha caducado o ya se ha usado.");
        if (!pathname.startsWith(`proyectos/${upload.slug}/`)) throw new Error("Ruta de subida no válida.");
        return {
          allowedContentTypes: UPLOAD_LIMITS.types,
          maximumSizeInBytes: UPLOAD_LIMITS.maxBytes,
          addRandomSuffix: true,
          validUntil: Date.now() + 10 * 60_000,
        };
      },
      // The image is attached to the project by ./complete (works locally too,
      // where Vercel Blob can't call back), so nothing to do here.
      onUploadCompleted: async () => {},
    });
    return Response.json(result);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Error" }, { status: 400 });
  }
}
