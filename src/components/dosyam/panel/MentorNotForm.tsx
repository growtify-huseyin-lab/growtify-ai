"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function MentorNotForm({ ogrenciId }: { ogrenciId: string }) {
  const router = useRouter();
  const [metin, setMetin] = useState("");
  const [durum, setDurum] = useState("");
  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    setDurum("kaydediliyor");
    const r = await fetch(`/api/dosyam/yonetim/not/${ogrenciId}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: metin }),
    }).catch(() => null);
    if (r?.ok) {
      setMetin("");
      setDurum("");
      router.refresh();
    } else setDurum("Kaydedilemedi.");
  }
  return (
    <form onSubmit={kaydet} className="flex flex-col gap-2">
      <label className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400">
        Mentor notu (yalnız sen görürsün)
        <textarea
          rows={4}
          value={metin}
          maxLength={4000}
          onChange={(e) => setMetin(e.target.value)}
          placeholder="Bu öğrenci için not"
          className="resize-y rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 focus:border-[#5d47f0] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </label>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={!metin.trim() || durum === "kaydediliyor"}
          className="inline-flex h-9 items-center rounded-md bg-[#5d47f0] px-3.5 text-sm font-medium text-white hover:bg-[#4b37d8] disabled:opacity-50"
        >
          Notu kaydet
        </button>
        {durum && durum !== "kaydediliyor" && <span className="text-xs text-red-600 dark:text-red-400">{durum}</span>}
      </div>
    </form>
  );
}
