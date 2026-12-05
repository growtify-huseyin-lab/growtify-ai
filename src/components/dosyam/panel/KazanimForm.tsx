"use client";
// "Bu hafta ne kazandım?" — haftada bir kayıt; aynı hafta yeniden kaydedilirse güncellenir.
import { useState } from "react";

export default function KazanimForm({
  hafta,
  etiket,
  ilk,
  kapali,
}: {
  hafta: string;
  etiket: string;
  ilk?: { metin: string; dakika: number };
  kapali?: string;
}) {
  const [metin, setMetin] = useState(ilk?.metin ?? "");
  const [dakika, setDakika] = useState(ilk ? String(ilk.dakika) : "");
  const [durum, setDurum] = useState<"" | "kaydediliyor" | "tamam" | string>("");

  if (kapali) return <p className="text-sm text-slate-500 dark:text-slate-400">{kapali}</p>;

  async function kaydet(e: React.FormEvent) {
    e.preventDefault();
    setDurum("kaydediliyor");
    const r = await fetch(`/api/dosyam/kazanim/${hafta}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ metin, dakika: Number(dakika || 0) }),
    }).catch(() => null);
    const b = r ? await r.json().catch(() => ({})) : {};
    setDurum(r?.ok ? "tamam" : (b.mesaj ?? "Kaydedilemedi. Tekrar dener misin?"));
  }

  const input =
    "w-full rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#5d47f0] focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
  return (
    <form onSubmit={kaydet} className="flex flex-col gap-2.5">
      <p className="text-[11px] text-slate-500">{etiket}</p>
      <label className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400">
        Kazanım
        <input
          className={input}
          value={metin}
          maxLength={300}
          required
          onChange={(e) => setMetin(e.target.value)}
          placeholder="Örn. teklif mesajını 10 dakikada yazdım"
        />
      </label>
      <label className="flex flex-col gap-1 text-xs text-slate-600 dark:text-slate-400">
        Kazandığım süre (dakika)
        <input
          className={`${input} w-28`}
          type="number"
          inputMode="numeric"
          min={0}
          max={10080}
          value={dakika}
          onChange={(e) => setDakika(e.target.value)}
          placeholder="0"
        />
      </label>
      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={durum === "kaydediliyor" || !metin.trim()}
          className="inline-flex h-9 items-center rounded-md bg-[#5d47f0] px-3.5 text-sm font-medium text-white hover:bg-[#4b37d8] disabled:opacity-50"
        >
          {ilk ? "Güncelle" : "Kaydet"}
        </button>
        {durum === "tamam" && <span className="text-xs text-emerald-600 dark:text-emerald-400">Kaydedildi</span>}
        {durum && durum !== "tamam" && durum !== "kaydediliyor" && <span className="text-xs text-red-600 dark:text-red-400">{durum}</span>}
      </div>
    </form>
  );
}
