"use client";

import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";

export function DeleteDatasetButton({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      type="button"
      aria-label="Hapus dataset"
      onClick={async () => {
        if (!confirm("Hapus dataset ini dari katalog?")) return;
        const res = await fetch(`/api/repository/${id}`, { method: "DELETE" });
        if (res.ok) router.refresh();
        else alert("Gagal menghapus dataset.");
      }}
      className="text-slate-400 hover:text-red-600"
    >
      <Trash2 className="w-4 h-4" />
    </button>
  );
}
