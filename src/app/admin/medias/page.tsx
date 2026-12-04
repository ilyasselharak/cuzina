"use client";

import { useMutation, useQuery } from "convex/react";
import { Copy, Trash2 } from "lucide-react";
import Image from "next/image";
import { api } from "../../../../convex/_generated/api";
import { UploadButton } from "@/components/admin/upload";
import { Btn, Empty, PageHeader, TableSkeleton, useSave, useToast } from "@/components/admin/ui";

export default function Media() {
  const list = useQuery(api.admin.media.list, {});
  const remove = useMutation(api.admin.media.remove);
  const { run } = useSave();
  const toast = useToast();
  return (
    <>
      <PageHeader title="Médias" subtitle="Images (WebP/AVIF/JPEG/PNG ≤ 8 Mo), vidéos (MP4/WebM ≤ 60 Mo), modèles 3D (GLB ≤ 40 Mo)." actions={<UploadButton accept="image/*,video/mp4,video/webm,.glb,.gltf" multiple onUploaded={() => toast("Fichier ajouté")} label="Téléverser" />} />
      {!list ? <TableSkeleton /> : list.length === 0 ? <Empty>La bibliothèque est vide. Les images du catalogue de démonstration sont servies depuis /public.</Empty> : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {list.map((m) => (
            <li key={m._id} className="border border-line bg-ivory">
              <div className="relative aspect-square bg-[#eee8dc]">
                {m.kind === "image" && m.url ? <Image src={m.url} alt={m.alt?.fr ?? ""} fill sizes="240px" className="object-cover" /> : <span className="absolute inset-0 grid place-items-center text-xs font-bold uppercase text-ink-500">{m.kind}</span>}
              </div>
              <div className="p-3 text-xs">
                <p className="truncate font-medium text-forest" title={m.name}>{m.name}</p>
                <p className="text-ink-500">{Math.round(m.size / 1024)} Ko</p>
                <div className="mt-2 flex gap-1">
                  <Btn tone="ghost" className="h-8 px-2" onClick={() => { navigator.clipboard.writeText(m.url ?? ""); toast("URL copiée"); }}><Copy className="h-3.5 w-3.5" /> URL</Btn>
                  <Btn tone="ghost" className="h-8 px-2" aria-label="Supprimer" onClick={() => confirm("Supprimer ce fichier ?") && run(() => remove({ id: m._id }), "Supprimé", { refresh: false })}><Trash2 className="h-3.5 w-3.5" /></Btn>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
