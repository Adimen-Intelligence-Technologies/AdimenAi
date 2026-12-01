"use client";

import { upload } from "@vercel/blob/client";
import { useEffect, useState } from "react";

const MAX_BYTES = 10 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

type Status = { kind: "idle" | "uploading" | "done" } | { kind: "error"; message: string };

export function UploadImageForm({ token, slug }: { token: string; slug: string }) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // Free the previous preview's object URL when it changes or on unmount.
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  function choose(selected: File | undefined) {
    setStatus({ kind: "idle" });
    if (!selected) return;
    if (!TYPES.includes(selected.type)) {
      setFile(null);
      setStatus({ kind: "error", message: "Formato no admitido. Usa JPG, PNG, WebP o AVIF." });
      return;
    }
    if (selected.size > MAX_BYTES) {
      setFile(null);
      setStatus({ kind: "error", message: "La imagen pesa más de 10 MB." });
      return;
    }
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  }

  async function submit() {
    if (!file) return;
    setStatus({ kind: "uploading" });
    try {
      const extension = file.type.split("/")[1].replace("jpeg", "jpg");
      const blob = await upload(`proyectos/${slug}/portada.${extension}`, file, {
        access: "public",
        handleUploadUrl: `/api/upload-image/${token}`,
        contentType: file.type,
      });
      const res = await fetch(`/api/upload-image/${token}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: blob.url }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? "No se pudo guardar la imagen.");
      }
      setStatus({ kind: "done" });
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "No se pudo subir la imagen." });
    }
  }

  if (status.kind === "done") {
    return (
      <div className="mt-8 animate-hero-fade rounded-[20px] border border-[#6C47FF]/20 bg-[#6C47FF]/5 p-5">
        <p className="font-semibold text-zinc-950">Imagen subida.</p>
        <p className="mt-1 text-sm text-zinc-700">Ya está en el proyecto. Puedes cerrar esta página y volver a Claude.</p>
      </div>
    );
  }

  const uploading = status.kind === "uploading";

  return (
    <div className="mt-8">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-[20px] border-2 border-dashed border-zinc-300 bg-white/70 p-6 text-center transition-colors duration-200 hover:border-[#6C47FF]/60">
        {preview && file ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL preview
          <img src={preview} alt="" className="max-h-64 w-full rounded-[14px] object-cover" />
        ) : (
          <>
            <span className="font-semibold text-zinc-900">Elegir imagen</span>
            <span className="text-sm text-zinc-500">Desde tu ordenador o tu móvil</span>
          </>
        )}
        <input
          type="file"
          accept={TYPES.join(",")}
          className="sr-only"
          disabled={uploading}
          onChange={(event) => choose(event.target.files?.[0])}
        />
      </label>

      {file && <p className="mt-3 truncate text-sm text-zinc-600">{file.name}</p>}

      {status.kind === "error" && (
        <p role="alert" className="mt-3 text-sm font-semibold text-red-600">
          {status.message}
        </p>
      )}

      <button
        type="button"
        onClick={submit}
        disabled={!file || uploading}
        className="mt-6 w-full rounded-full bg-[#7252FF] px-6 py-3 text-base font-semibold text-white transition-[transform,opacity] duration-150 ease-out active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {uploading ? "Subiendo…" : "Subir imagen"}
      </button>
    </div>
  );
}
