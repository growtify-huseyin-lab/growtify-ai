// /dosyam/kazanimlar — "Bu hafta ne kazandım?" geçmişi + bu haftanın formu.
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { refreshFree } from "@/lib/dosyam/login";
import { currentStudent } from "@/lib/dosyam/session";
import { myKazanim, ogrenciKabuk } from "@/lib/dosyam/panel-data";
import { PAKET_ETIKET, PANEL_ADI, haftaBasi, haftaEtiketi, simdi } from "@/lib/dosyam/panel";
import PanelShell, { etiket, kart } from "@/components/dosyam/panel/PanelShell";
import KazanimForm from "@/components/dosyam/panel/KazanimForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Haftalık kazanımlarım", robots: { index: false, follow: false } };

export default async function KazanimlarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "tr") notFound();
  const oturum = await currentStudent();
  if (!oturum) redirect("/dosyam?devam=/dosyam/kazanimlar");
  const student = await refreshFree(oturum);
  const [{ nav, asistanHref }, kazanim] = await Promise.all([ogrenciKabuk(student), myKazanim(student.id)]);
  const hafta = haftaBasi(simdi());
  const bu = kazanim.find((k) => k.week_start === hafta);
  const yazilabilir = student.mode === "aktif" || student.mode === "olcum";
  const toplam = kazanim.reduce((t, k) => t + k.dakika, 0);
  return (
    <PanelShell
      ad={student.first_name ?? PANEL_ADI}
      altBaslik={`Growtify AI · GROWT ${PAKET_ETIKET[student.package]}`}
      nav={nav}
      active="kazanim"
      asistanHref={asistanHref}
    >
      <h1 className="text-2xl font-semibold">Haftalık kazanımlarım</h1>
      <p className="mb-5 mt-1 text-sm text-slate-500 dark:text-slate-400">
        Her hafta bir cümle: yapay zekâyla bu hafta neyi daha hızlı ya da daha iyi yaptın, kaç dakika kazandın.
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        <section className={`${kart} p-5`}>
          <h2 className={`${etiket} mb-2`}>Bu hafta</h2>
          <KazanimForm
            hafta={hafta}
            etiket={haftaEtiketi(hafta)}
            ilk={bu ? { metin: bu.metin, dakika: bu.dakika } : undefined}
            kapali={yazilabilir ? undefined : "Dosyan salt okunur; kazanım eklenemiyor."}
          />
        </section>
        <section className={`${kart} p-5 lg:col-span-2`}>
          <div className="mb-2 flex items-baseline justify-between">
            <h2 className={etiket}>Geçmiş haftalar</h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">Toplam {toplam} dk</span>
          </div>
          {kazanim.length ? (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {kazanim.map((k) => (
                <li key={k.week_start} className="flex items-start justify-between gap-4 py-2.5 text-sm">
                  <span>
                    <span className="block text-xs text-slate-500 dark:text-slate-400">{haftaEtiketi(k.week_start)}</span>
                    {k.metin}
                  </span>
                  <span className="whitespace-nowrap tabular-nums text-slate-600 dark:text-slate-300">{k.dakika} dk</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">Henüz kayıt yok.</p>
          )}
        </section>
      </div>
    </PanelShell>
  );
}
