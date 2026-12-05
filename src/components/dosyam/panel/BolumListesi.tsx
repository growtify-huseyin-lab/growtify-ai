// Bir modülün bölümleri: durum rozetiyle (Onaylı / Sırada / Taslak / Boş).
import Link from "next/link";

export default function BolumListesi({
  bolumler,
  durum,
  siradaki,
}: {
  bolumler: { anahtar: string; baslik: string; ders?: string | string[] }[];
  durum: Map<string, string>;
  siradaki?: string;
}) {
  return (
    <ul className="divide-y divide-slate-100 dark:divide-slate-800">
      {bolumler.map((s) => {
        const st = durum.get(s.anahtar);
        const etk = st === "onayli" ? "Onaylı" : s.anahtar === siradaki ? "Sırada" : st === "taslak" ? "Taslak" : "Boş";
        const renk =
          etk === "Onaylı"
            ? "text-emerald-600 dark:text-emerald-400"
            : etk === "Sırada"
              ? "text-[#5d47f0] dark:text-[#a99cff]"
              : etk === "Taslak"
                ? "text-amber-600 dark:text-amber-400"
                : "text-slate-400 dark:text-slate-500";
        return (
          <li key={s.anahtar}>
            <Link href={`/dosyam/${s.anahtar}`} className="flex items-center justify-between gap-3 rounded px-1 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/60">
              <span>
                <span className="mr-2 text-slate-400 dark:text-slate-500">{Array.isArray(s.ders) ? s.ders[0] : s.ders}</span>
                {s.baslik}
              </span>
              <span className={`shrink-0 text-xs font-semibold ${renk}`}>{etk}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
