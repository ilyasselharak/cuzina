"use client";

import { useMutation } from "convex/react";
import { Upload } from "lucide-react";
import { useRef, useState } from "react";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";
import { useToast } from "./ui";

/** Uploads to Convex storage, registers the file in the media library, returns its URL. */
export function useUpload() {
  const gen = useMutation(api.admin.media.generateUploadUrl);
  const save = useMutation(api.admin.media.save);
  return async (file: File) => {
    const url = await gen();
    const type = file.type || (/\.glb$/i.test(file.name) ? "model/gltf-binary" : "application/octet-stream");
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": type }, body: file });
    if (!res.ok) throw new Error("Échec du téléversement");
    const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
    const saved = await save({ storageId, name: file.name });
    return saved.url ?? "";
  };
}

export function UploadButton({ accept, onUploaded, label = "Téléverser", multiple }: { accept: string; onUploaded: (url: string, file: File) => void; label?: string; multiple?: boolean }) {
  const upload = useUpload();
  const toast = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input
        ref={input}
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={async (e) => {
          const files = [...(e.target.files ?? [])];
          setBusy(true);
          for (const f of files) {
            try {
              onUploaded(await upload(f), f);
            } catch (err) {
              toast(err instanceof Error ? err.message.split("\n")[0] : "Erreur", "error");
            }
          }
          setBusy(false);
          e.target.value = "";
        }}
      />
      <button type="button" onClick={() => input.current?.click()} disabled={busy} className="inline-flex h-10 items-center gap-2 border border-dashed border-forest/40 px-4 text-sm font-semibold text-forest hover:border-forest disabled:opacity-50">
        <Upload className="h-4 w-4" /> {busy ? "Envoi…" : label}
      </button>
    </>
  );
}
