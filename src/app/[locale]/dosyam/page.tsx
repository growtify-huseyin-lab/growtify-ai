// /dosyam — kişisel panel (CEO 2026-12-05). Giriş yoksa giriş formu. Çalışma Dosyam panelde bir modül.
// Yalnız Türkçe, dizine eklenmez. Erişim kuralları (28 gün / ölçüm penceresi / Free 30 gün / Tam 112 gün) Worker'da.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dosyamApi } from "@/lib/dosyam/api";
import { refreshFree } from "@/lib/dosyam/login";
import { currentStudent } from "@/lib/dosyam/session";
import { myKazanim, ogrenciKabuk } from "@/lib/dosyam/panel-data";
import {
  PAKET_ETIKET,
  PANEL_ADI,
  PANEL_LINK,
  QUOTA,
  TAM_OFFER,
  dersKodu,
  erisim,
  haftaBasi,
  haftaEtiketi,
  paketSuresi,
  programGunu,
  siradakiAdim,
  simdi,
} from "@/lib/dosyam/panel";
import GirisForm from "@/components/dosyam/GirisForm";
import GirisKabuk from "@/components/dosyam/panel/GirisKabuk";
import PanelShell, { birincilDugme, etiket, ikincilDugme, kart } from "@/components/dosyam/panel/PanelShell";
import KazanimForm from "@/components/dosyam/panel/KazanimForm";
import BolumListesi from "@/components/dosyam/panel/BolumListesi";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: PANEL_ADI, robots: { index: false, follow: false } };

const tarih = (d: Date) => d.toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "Europe/Istanbul" });

function selam(nowMs: number): string {
  const saat = new Date(nowMs + 3 * 3600_000).getUTCHours();
  return saat < 11 ? "Günaydın" : saat < 18 ? "İyi günler" : "İyi akşamlar";
}

export default async function DosyamPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale } = await params;
  if (locale !== "tr") notFound();
  const sp = await searchParams;
  // Yayın ortamında Worker bağlantısı tanımlı değilse (kurulum bitmeden) sayfa çökmesin.
  if (!process.env.DOSYAM_API_URL || !process.env.DOSYAM_HMAC_KEY) {
    return (
      <GirisKabuk>
        <div className="px-6">
          <h1 className="mb-3 text-2xl font-bold">Çalışma Dosyam</h1>
          <p className="text-slate-600 dark:text-slate-400">Çok yakında burada.</p>
        </div>
      </GirisKabuk>
    );
  }
  const oturum = await currentStudent();
  if (!oturum)
    return (
      <GirisKabuk>
        <GirisForm ipucu={sp.k} devam={sp.devam?.startsWith("/dosyam") ? sp.devam : undefined} />
      </GirisKabuk>
    );
  const student = await refreshFree(oturum);
  const now = simdi();
  const free = student.package === "free";

  const [{ subs, mods, nav, asistanHref }, kazanim, usage] = await Promise.all([
    ogrenciKabuk(student),
    myKazanim(student.id),
    dosyamApi<{ messages: number }>("GET", "/v1/me/usage", { student: student.id }).catch(() => null),
  ]);
  const toplam = mods.reduce((t, m) => t + m.toplam, 0);
  const onayli = mods.reduce((t, m) => t + m.onayli, 0);
  const sira = siradakiAdim(mods, subs);
  const gun = Math.min(programGunu(student, now), paketSuresi(student.package));
  const e = erisim(student, now);
  const hafta = haftaBasi(now);
  const buHafta = kazanim.find((k) => k.week_start === hafta);
  const yazilabilir = student.mode === "aktif" || student.mode === "olcum";
  const odakModul = mods.find((m) => m.modul === sira?.modul) ?? mods[0];
  const durumByIdx = new Map(subs.map((s) => [s.section_id, s.status]));
  const kalanMesaj = usage?.body.ok && asistanHref ? Math.max(0, QUOTA[student.package] - (usage.body.messages ?? 0)) : null;

  return (
    <PanelShell
      ad={student.first_name ?? PANEL_ADI}
      altBaslik={`Growtify AI · GROWT ${PAKET_ETIKET[student.package]}`}
      nav={nav}
      active="panel"
      asistanHref={asistanHref}
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-semibold text-[#5d47f0] dark:text-[#a99cff]">
              GROWT · {PAKET_ETIKET[student.package]}
            </p>
            <h1 className="text-2xl font-semibold">
              {selam(now)}
              {student.first_name ? ` ${student.first_name}` : ""}, bugün {gun}. gündesin.
            </h1>
            {sira && (
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                {sira.modul} üzerinde çalışıyorsun. Sıradaki tek adım aşağıda.
              </p>
            )}
          </div>
          <span className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
            <span className={`h-2 w-2 rounded-full ${yazilabilir ? "bg-emerald-500" : "bg-slate-400"}`} aria-hidden />
            {student.mode === "aktif" ? `Dosyan açık · ${e.kalanGun} gün kaldı` : student.mode === "olcum" ? "Ölçüm penceresi" : "Salt okunur"}
          </span>
        </div>

        {student.mode === "olcum" && e.olcumBiter && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            28 günlük program süren doldu. {tarih(e.olcumBiter)} tarihine kadar sonucu gördükten sonra doldurulan ölçüm alanlarını, Büyüme
            Döngüm&apos;ü ve haftalık kazanımını yazabilirsin; asistan kapalı. Tam pakete geçince her şey yeniden açılır.
          </p>
        )}
        {!yazilabilir && (
          <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
            Dosyan salt okunur: görüntüleyebilir ve kopyalayabilirsin.{" "}
            {student.package === "temel"
              ? "Tam pakete geçince yeniden yazabilirsin."
              : free
                ? "Ücretsiz dönemin (30 gün) doldu; GROWT programına katıldığında dosyan yeniden açılır, yazdıkların yerinde kalır."
                : ""}
          </p>
        )}

        <section className={`grid grid-cols-2 gap-3 [&>*:last-child:nth-child(odd)]:col-span-2 lg:[&>*:last-child:nth-child(odd)]:col-span-1 ${kalanMesaj === null ? "lg:grid-cols-3" : "lg:grid-cols-4"}`} aria-label="Özet">
          {[
            ["Gün", String(gun), `/ ${paketSuresi(student.package)}`],
            ["Onaylı bölüm", String(onayli), `/ ${toplam}`],
            ["Bu hafta kazanılan", String(buHafta?.dakika ?? 0), "dk"],
            ...(kalanMesaj !== null ? [["Asistan bugün", String(kalanMesaj), "mesaj kaldı"]] : []),
          ].map(([l, v, s]) => (
            <div key={l} className={`${kart} p-4`}>
              <p className={etiket}>{l}</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">
                {v} <span className="text-sm font-normal text-slate-500 dark:text-slate-400">{s}</span>
              </p>
            </div>
          ))}
        </section>

        <section className="grid gap-3 lg:grid-cols-3">
          <article className={`${kart} flex flex-col gap-3 p-5`}>
            <h2 className={etiket}>İlerleme</h2>
            {mods.map((m) => (
              <Link key={m.slug} href={`/dosyam/dosya/${m.slug}`} className="group flex items-center gap-3">
                <span className="w-28 truncate text-xs text-slate-600 group-hover:text-slate-900 dark:text-slate-300 dark:group-hover:text-white">
                  {m.modul}
                </span>
                <span className="h-1.5 flex-1 rounded-full bg-slate-200 dark:bg-slate-800">
                  <span className="block h-1.5 rounded-full bg-[#7c6cf6]" style={{ width: `${m.toplam ? (m.onayli / m.toplam) * 100 : 0}%` }} />
                </span>
                <span className="w-10 text-right text-xs tabular-nums text-slate-500 dark:text-slate-400">
                  {m.onayli}/{m.toplam}
                </span>
              </Link>
            ))}
          </article>

          <article className="flex flex-col gap-2.5 rounded-lg border border-[#7c6cf6]/40 bg-gradient-to-br from-[#5d47f0]/10 to-white p-5 dark:from-[#5d47f0]/25 dark:to-slate-900">
            <h2 className={`${etiket} text-[#4b37d8] dark:text-[#c9c0ff]`}>Sıradaki adım</h2>
            {sira ? (
              <>
                <p className="text-xs font-semibold text-[#5d47f0] dark:text-[#a99cff]">
                  {dersKodu(sira.section)} · {sira.modul}
                </p>
                <p className="text-xl font-semibold">{sira.section.baslik}</p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {sira.taslak ? "Taslağın kaydedildi; gözden geçirip onayla." : "Dersi izle, sonra bölümü doldur."}
                </p>
                <div className="mt-auto flex flex-wrap gap-2 pt-1">
                  <Link href={`/dosyam/${sira.section.anahtar}`} className={birincilDugme}>
                    Bölümü aç
                  </Link>
                  <a href={PANEL_LINK} target="_blank" rel="noopener" className={ikincilDugme}>
                    Dersi izle
                  </a>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">Bütün bölümlerin onaylı. Büyüme Döngüm&apos;ü her hafta yazmayı sürdür.</p>
            )}
          </article>

          <article className={`${kart} flex flex-col gap-2 p-5`}>
            <h2 className={etiket}>Bu hafta ne kazandım?</h2>
            <KazanimForm
              hafta={hafta}
              etiket={haftaEtiketi(hafta)}
              ilk={buHafta ? { metin: buHafta.metin, dakika: buHafta.dakika } : undefined}
              kapali={yazilabilir ? undefined : "Dosyan salt okunur; kazanım eklenemiyor."}
            />
          </article>
        </section>

        <section className="grid gap-3 lg:grid-cols-2">
          <article className={`${kart} flex flex-col gap-3 p-5`}>
            <h2 className={etiket}>Erişimim</h2>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Program biter</p>
                <p className="mt-1 text-sm font-semibold">{tarih(e.programBiter)}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Ölçüm penceresi</p>
                <p className="mt-1 text-sm font-semibold">{e.olcumBiter ? `${tarih(e.olcumBiter)}'e kadar` : "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Paket</p>
                <p className="mt-1 text-sm font-semibold">{PAKET_ETIKET[student.package]}</p>
              </div>
            </div>
            {student.package !== "tam" && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Tam Pakete geçersen dosyan 112. güne kadar açık kalır.{" "}
                <a href={TAM_OFFER} target="_blank" rel="noopener" className="font-medium text-[#5d47f0] dark:text-[#a99cff]">
                  Tam Paketi incele
                </a>
              </p>
            )}
          </article>
          <article className={`${kart} flex flex-col gap-3 p-5`}>
            <h2 className={etiket}>Son kazanımlarım</h2>
            {kazanim.length ? (
              <ul className="flex flex-col gap-2 text-sm">
                {kazanim.slice(0, 3).map((k) => (
                  <li key={k.week_start} className="flex justify-between gap-3">
                    <span className="text-slate-700 dark:text-slate-200">{k.metin}</span>
                    <span className="whitespace-nowrap text-slate-500 dark:text-slate-400">{k.dakika} dk</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400">Henüz kazanım yok. Bu haftanınkini yukarıya yaz.</p>
            )}
            <Link href="/dosyam/kazanimlar" className="text-sm font-medium text-[#5d47f0] dark:text-[#a99cff]">
              Tümünü gör
            </Link>
          </article>
        </section>

        {odakModul && (
          <section className={`${kart} p-5`} aria-label="Çalışma Dosyam">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-base font-semibold">Çalışma Dosyam · {odakModul.modul}</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">Yazdıkların burada kalır, program bitince de okunur.</span>
            </div>
            <BolumListesi bolumler={odakModul.sections} durum={durumByIdx} siradaki={sira?.section.anahtar} />
            <Link href={`/dosyam/dosya/${odakModul.slug}`} className="mt-3 inline-block text-sm font-medium text-[#5d47f0] dark:text-[#a99cff]">
              Modülün tamamı
            </Link>
          </section>
        )}
      </div>
    </PanelShell>
  );
}
