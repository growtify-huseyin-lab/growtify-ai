// /dosyam/yonetim — yönetici ekranı: öğrencilerim (mentorluk bunun üzerinden ilerler, CEO 2026-12-05).
// Her görüntüleme Worker'da audit_log'a yazılır (KVKK). Mentor notu iç nottur, öğrenci görmez.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dosyamApi, type Kazanim } from "@/lib/dosyam/api";
import { getSection } from "@/lib/dosyam/sections";
import { g1Refs } from "@/lib/dosyam/g1-refs";
import { adminOgrenciler, ghlKisiLinki, yoneticiOturumu } from "@/lib/dosyam/yonetim";
import { yoneticiMenusu } from "@/lib/dosyam/panel-data";
import {
  DURUM_ETIKET,
  PAKET_ETIKET,
  gecenSure,
  haftaBasi,
  haftaEtiketi,
  ogrenciDurumu,
  paketSuresi,
  programGunu,
  ROZET,
  simdi,
  takilanMi,
} from "@/lib/dosyam/panel";
import PanelShell, { etiket, ikincilDugme, kart } from "@/components/dosyam/panel/PanelShell";
import MentorNotForm from "@/components/dosyam/panel/MentorNotForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yönetici · Öğrencilerim", robots: { index: false, follow: false } };


interface Detay {
  student: { id: string; ghl_contact_id: string; first_name: string | null; package: "free" | "temel" | "tam"; temel_baslangic: string; mode: string };
  sections: { section_id: string; status: string; approved_at: string | null }[];
  weeks: { week_start: string; data: Record<string, number> }[];
  kazanim: Kazanim[];
  notes: { id: string; body: string; created_at: string }[];
  usage: { day: string; messages: number; cost_micro: number }[];
}

const FILTRE: Record<string, string> = { takilan: "Takılanlar", temel: "Temel", tam: "Tam", free: "Ücretsiz" };

export default async function YonetimPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  if (locale !== "tr") notFound();
  const sp = await searchParams;
  const me = await yoneticiOturumu("/dosyam/yonetim");
  const now = simdi();
  const { students } = await adminOgrenciler(me.id);
  const rows = students.map((s) => ({ ...s, durum: ogrenciDurumu(s.mode, s.son_hareket, now) }));
  const hafta = haftaBasi(now);
  const aktif = rows.filter((r) => r.mode === "aktif" || r.mode === "olcum");
  const buHaftaYazan = aktif.filter((r) => r.son_kazanim_hafta === hafta);
  const ortDk = buHaftaYazan.length ? Math.round(buHaftaYazan.reduce((t, r) => t + (r.son_kazanim_dakika ?? 0), 0) / buHaftaYazan.length) : 0;
  const takilan = rows.filter((r) => takilanMi(r.mode, r.son_hareket, now)).length;

  const f = sp.f && FILTRE[sp.f] ? sp.f : "";
  const q = (sp.q ?? "").trim().toLocaleLowerCase("tr-TR");
  const liste = rows.filter(
    (r) =>
      (!f || (f === "takilan" ? takilanMi(r.mode, r.son_hareket, now) : r.package === f)) &&
      (!q || (r.first_name ?? "").toLocaleLowerCase("tr-TR").includes(q) || r.ghl_contact_id === sp.q),
  );
  const seciliId = sp.o && /^[0-9a-f-]{36}$/.test(sp.o) ? sp.o : undefined;
  let detay: Detay | null = null;
  let g1: Record<string, string> = {};
  if (seciliId) {
    const r = await dosyamApi<Detay>("GET", `/v1/me/admin/students/${seciliId}`, { student: me.id });
    if (r.body.ok) {
      detay = r.body;
      g1 = await g1Refs(detay.student.ghl_contact_id, ["G1.seviye", "G1.en_zayif_halka"]).catch(() => ({}));
    }
  }
  // Detay açıkken kazanım sütunları geniş ekrana kadar gizlenir (detay kartında zaten var).
  const gizle = "hidden 2xl:table-cell";
  const qs = (o: Record<string, string | undefined>) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries({ f, q: sp.q, ...o })) if (v) p.set(k, v);
    const s = p.toString();
    return `/dosyam/yonetim${s ? `?${s}` : ""}`;
  };

  return (
    <PanelShell ad="Yönetici" altBaslik="Growtify AI · Mentorluk" nav={yoneticiMenusu(takilan)} active={f === "takilan" ? "takilan" : "ogrenciler"}>
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold text-[#5d47f0] dark:text-[#a99cff]">Her görüntüleme kayda geçer (KVKK)</p>
            <h1 className="text-2xl font-semibold">{f === "takilan" ? "Takılanlar" : "Öğrencilerim"}</h1>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Ayrıntı ve mentor notu için öğrencinin adına tıkla.</p>
          </div>
          <form action="/dosyam/yonetim" className="flex items-end gap-2">
            {f && <input type="hidden" name="f" value={f} />}
            <label className="flex flex-col gap-1 text-xs text-slate-500 dark:text-slate-400">
              Öğrenci ara
              <input
                type="search"
                name="q"
                defaultValue={sp.q ?? ""}
                placeholder="Ad"
                className="w-56 rounded-md border border-slate-300 bg-white px-2.5 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </label>
          </form>
        </div>

        <section className="grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="Özet sayılar">
          <div className={`${kart} p-4`}>
            <p className={etiket}>Aktif öğrenci</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{aktif.length}</p>
            <p className="mt-1 text-xs text-slate-500">
              Temel {aktif.filter((r) => r.package === "temel").length} · Tam {aktif.filter((r) => r.package === "tam").length} · Ücretsiz{" "}
              {aktif.filter((r) => r.package === "free").length}
            </p>
          </div>
          <div className={`${kart} p-4`}>
            <p className={etiket}>Bu hafta kazanım yazan</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">{buHaftaYazan.length}</p>
            <p className="mt-1 text-xs text-slate-500">{aktif.length ? `aktiflerin %${Math.round((buHaftaYazan.length / aktif.length) * 100)}'i` : "—"}</p>
          </div>
          <div className={`${kart} p-4`}>
            <p className={etiket}>Haftalık kazanılan süre</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums">
              {ortDk} <span className="text-sm font-normal text-slate-500">dk</span>
            </p>
            <p className="mt-1 text-xs text-slate-500">yazan öğrenci başına ortalama</p>
          </div>
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-500/30 dark:bg-red-500/10">
            <p className="text-[11px] font-medium uppercase tracking-wide text-red-700 dark:text-red-300">Takılan (7+ gün hareketsiz)</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-red-700 dark:text-red-300">{takilan}</p>
            <p className="mt-1 text-xs text-red-700/80 dark:text-red-300/80">mentor dokunuşu gerekiyor</p>
          </div>
        </section>

        <div className={detay ? "grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]" : ""}>
          <section className={`${kart} min-w-0 p-3`} aria-label="Öğrenci listesi">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {[["", "Tümü"], ...Object.entries(FILTRE)].map(([k, l]) => (
                <Link
                  key={k}
                  href={qs({ f: k || undefined, o: undefined })}
                  className={`inline-flex h-8 items-center rounded-md px-3 text-xs ${
                    f === k
                      ? "bg-slate-900 text-white dark:bg-slate-700"
                      : "border border-slate-300 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800"
                  }`}
                >
                  {l}
                </Link>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className={`w-full border-collapse text-sm ${detay ? "min-w-[520px]" : "min-w-[720px]"}`}>
                <thead>
                  <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500">
                    {["Öğrenci", "Paket", "Gün", "Bölüm", "Son kazanım", "Dk", "Son hareket", "Durum"].map((h) => (
                      <th key={h} className={`px-2.5 py-2 font-medium ${h === "Dk" ? "text-right" : ""} ${detay && (h === "Son kazanım" || h === "Dk") ? gizle : ""}`}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {liste.map((r) => (
                    <tr key={r.id} className={`border-t border-slate-100 dark:border-slate-800 ${r.id === seciliId ? "bg-[#5d47f0]/5 dark:bg-[#5d47f0]/10" : ""}`}>
                      <td className="px-2.5 py-2.5 font-medium">
                        <Link href={qs({ o: r.id })} className="hover:text-[#5d47f0] dark:hover:text-[#a99cff]">
                          {r.first_name ?? "(adsız)"}
                        </Link>
                      </td>
                      <td className="px-2.5 py-2.5 text-slate-600 dark:text-slate-300">{PAKET_ETIKET[r.package]}</td>
                      <td className="px-2.5 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                        {Math.min(programGunu(r, now), paketSuresi(r.package))}/{paketSuresi(r.package)}
                      </td>
                      <td className="px-2.5 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">{r.onayli}</td>
                      <td className={`max-w-[16rem] truncate px-2.5 py-2.5 text-slate-500 dark:text-slate-400 ${detay ? gizle : ""}`}>
                        {r.son_kazanim_hafta === hafta ? r.son_kazanim : r.son_kazanim ? `(${haftaEtiketi(r.son_kazanim_hafta!)}) ${r.son_kazanim}` : "—"}
                      </td>
                      <td className={`px-2.5 py-2.5 text-right tabular-nums text-slate-600 dark:text-slate-300 ${detay ? gizle : ""}`}>{r.son_kazanim_dakika ?? "—"}</td>
                      <td className="px-2.5 py-2.5 text-slate-500 dark:text-slate-400">{gecenSure(r.son_hareket, now)}</td>
                      <td className="px-2.5 py-2.5">
                        <span className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${ROZET[r.durum]}`}>{DURUM_ETIKET[r.durum]}</span>
                      </td>
                    </tr>
                  ))}
                  {!liste.length && (
                    <tr>
                      <td colSpan={8} className="px-2.5 py-6 text-center text-sm text-slate-500">
                        Bu görünümde öğrenci yok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {detay && (
          <aside className={`${kart} flex flex-col gap-4 p-5`} aria-label="Öğrenci detayı">
            {(
              <>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {PAKET_ETIKET[detay.student.package]} · {programGunu(detay.student, now)}. gün
                  </p>
                  <h2 className="mt-1 text-xl font-semibold">{detay.student.first_name ?? "(adsız)"}</h2>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    ["G1 seviyesi", g1["G1.seviye"]],
                    ["En zayıf halka", g1["G1.en_zayif_halka"]],
                  ].map(([l, v]) => (
                    <div key={l} className="rounded-md border border-slate-200 p-2.5 dark:border-slate-800">
                      <p className="text-[11px] text-slate-500">{l}</p>
                      <p className="mt-1 line-clamp-3 text-sm font-medium">{v || "—"}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <h3 className={`${etiket} mb-2`}>Haftalık kazanımlar</h3>
                  {detay.kazanim.length ? (
                    <ul className="flex flex-col gap-1.5 text-sm">
                      {detay.kazanim.slice(0, 6).map((k) => (
                        <li key={k.week_start} className="flex justify-between gap-3">
                          <span>{k.metin}</span>
                          <span className="whitespace-nowrap text-xs text-slate-500">
                            {k.dakika} dk · {haftaEtiketi(k.week_start)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-slate-500">Henüz yok.</p>
                  )}
                </div>
                <div>
                  <h3 className={`${etiket} mb-2`}>Son onaylanan bölümler</h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    {detay.sections
                      .filter((s) => s.status === "onayli")
                      .sort((a, b) => (b.approved_at ?? "").localeCompare(a.approved_at ?? ""))
                      .slice(0, 5)
                      .map((s) => getSection(s.section_id)?.baslik ?? s.section_id)
                      .join(" · ") || "Henüz yok."}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <p className="text-[11px] text-slate-500">Büyüme Döngüm</p>
                    <p className="font-medium">{detay.weeks.length} hafta</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-slate-500">Asistan (14 gün)</p>
                    <p className="font-medium">{detay.usage.reduce((t, u) => t + u.messages, 0)} mesaj</p>
                  </div>
                </div>
                <div>
                  <h3 className={`${etiket} mb-2`}>Mentor notları</h3>
                  {detay.notes.length > 0 && (
                    <ul className="mb-3 flex flex-col gap-2">
                      {detay.notes.map((n) => (
                        <li key={n.id} className="rounded-md bg-slate-50 p-2.5 text-sm dark:bg-slate-800/60">
                          <p className="whitespace-pre-line">{n.body}</p>
                          <p className="mt-1 text-[11px] text-slate-500">{new Date(n.created_at).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Istanbul" })}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <MentorNotForm ogrenciId={detay.student.id} />
                </div>
                {ghlKisiLinki(detay.student.ghl_contact_id) && (
                  <a href={ghlKisiLinki(detay.student.ghl_contact_id)!} target="_blank" rel="noopener" className={`${ikincilDugme} self-start`}>
                    GHL kişi kartı
                  </a>
                )}
              </>
            )}
          </aside>
          )}
        </div>
      </div>
    </PanelShell>
  );
}
