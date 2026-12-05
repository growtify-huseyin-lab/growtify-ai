// /dosyam/dosya/:modul — Çalışma Dosyam'ın bir modülü (bölüm listesi). Panel menüsünde her modül ayrı satır.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { refreshFree } from "@/lib/dosyam/login";
import { currentStudent } from "@/lib/dosyam/session";
import { ogrenciKabuk } from "@/lib/dosyam/panel-data";
import { PAKET_ETIKET, PANEL_ADI, siradakiAdim } from "@/lib/dosyam/panel";
import PanelShell, { kart } from "@/components/dosyam/panel/PanelShell";
import BolumListesi from "@/components/dosyam/panel/BolumListesi";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Çalışma Dosyam", robots: { index: false, follow: false } };

export default async function ModulPage({ params }: { params: Promise<{ locale: string; modul: string }> }) {
  const { locale, modul } = await params;
  if (locale !== "tr") notFound();
  const oturum = await currentStudent();
  if (!oturum) redirect(`/dosyam?devam=/dosyam/dosya/${encodeURIComponent(modul)}`);
  const student = await refreshFree(oturum);
  const { subs, mods, nav, asistanHref } = await ogrenciKabuk(student);
  const m = mods.find((x) => x.slug === modul);
  if (!m) redirect("/dosyam");
  const sira = siradakiAdim([m], subs);
  return (
    <PanelShell
      ad={student.first_name ?? PANEL_ADI}
      altBaslik={`Growtify AI · GROWT ${PAKET_ETIKET[student.package]}`}
      nav={nav}
      active={`modul:${m.slug}`}
      asistanHref={asistanHref}
    >
      <p className="mb-1 text-xs font-semibold text-[#5d47f0] dark:text-[#a99cff]">Çalışma Dosyam</p>
      <h1 className="text-2xl font-semibold">{m.modul}</h1>
      <p className="mb-5 mt-1 text-sm text-slate-500 dark:text-slate-400">
        {m.onayli}/{m.toplam} bölüm onaylı. Yazdıkların burada kalır, program bitince de okunur.
      </p>
      <section className={`${kart} p-5`}>
        <BolumListesi bolumler={m.sections} durum={new Map(subs.map((s) => [s.section_id, s.status]))} siradaki={sira?.section.anahtar} />
      </section>
    </PanelShell>
  );
}
