// /dosyam/:bolum — bir bölümün formu (taslak → onay).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { dosyamApi, type Submission } from "@/lib/dosyam/api";
import { editableFields, getSection, laterFields, loadSections, olcumBitis, renderSection, sectionAllowed, type Clean } from "@/lib/dosyam/sections";
import { refreshFree } from "@/lib/dosyam/login";
import { currentStudent } from "@/lib/dosyam/session";
import BolumForm from "@/components/dosyam/BolumForm";
import { hasAssistant } from "@/lib/dosyam/prompts";
import { g1Refs } from "@/lib/dosyam/g1-refs";
import { ogrenciKabuk } from "@/lib/dosyam/panel-data";
import { PAKET_ETIKET, PANEL_ADI, slugify } from "@/lib/dosyam/panel";
import PanelShell from "@/components/dosyam/panel/PanelShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Çalışma Dosyam", robots: { index: false, follow: false } };

export default async function BolumPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; bolum: string }>;
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { locale, bolum } = await params;
  const sp = await searchParams;
  if (locale !== "tr") notFound();
  const section = getSection(bolum);
  if (!section || bolum === "BUYUME_DONGUM") notFound();
  const oturum = await currentStudent();
  if (!oturum) redirect(`/dosyam?devam=/dosyam/${bolum}${sp.k ? `&k=${encodeURIComponent(sp.k)}` : ""}`);
  const student = await refreshFree(oturum);
  if (!sectionAllowed(student.package, bolum)) redirect("/dosyam");

  const [cur, kabuk] = await Promise.all([
    dosyamApi<{ latest: Submission | null; approved: Submission | null }>("GET", `/v1/me/sections/${bolum}`, { student: student.id }),
    ogrenciKabuk(student),
  ]);
  const all = { body: { sections: kabuk.subs } };
  const latest = cur.body.latest;

  // Referans alanları: başka bölümlerin son ONAYLI değerleri ("R2.kime_kime_degil").
  const refs: Record<string, string> = {};
  const wanted = new Set(section.alanlar.flatMap((f) => f.kaynak_alanlar ?? []));
  if (wanted.size) {
    const ids = new Set([...wanted].map((k) => k.split(".")[0]));
    for (const id of ids) {
      const def = loadSections().find((s) => s.anahtar === id);
      if (!def) continue;
      const r = await dosyamApi<{ approved: Submission | null }>("GET", `/v1/me/sections/${id}`, { student: student.id });
      const d = (r.body.approved?.data ?? {}) as Clean;
      for (const k of wanted) {
        const [sid, fk] = k.split(".");
        // "R2" = bölümün tamamı, "R2.neden" = tek alan.
        if (sid === id && Object.keys(d).length) refs[k] = fk ? renderSection(def, d, [fk]) : renderSection(def, d);
      }
    }
  }
  // G testi sonucu (profil, seviye, en zayıf halka, ilk/yeniden ölçüm) GHL kişisinden; Dosyam'ın kendi G1 bölümü yukarıda.
  const g1Keys = [...wanted].filter((k) => k.startsWith("G1.") && !refs[k]);
  if (g1Keys.length) Object.assign(refs, await g1Refs(student.ghl_contact_id, g1Keys));

  // Kaynağı başka bölümde olan yazılabilir metin alanları (ör. O2 "Ses" ← R2.ses) boşsa kaynakla başlar; öğrenci tamamlar.
  const initial = { ...((latest?.data ?? {}) as Record<string, unknown>) };
  for (const f of editableFields(section)) {
    if (f.tur !== "kisa_metin" && f.tur !== "uzun_metin") continue;
    const kaynak = (f.kaynak_alanlar ?? []).map((k) => refs[k]).filter(Boolean).join("\n\n");
    if (kaynak && (initial[f.anahtar] === undefined || initial[f.anahtar] === "")) initial[f.anahtar] = kaynak;
  }
  const eksikBagimli = (section.bagimli ?? []).filter(
    (b) => !(all.body.sections ?? []).some((s) => s.section_id === b && s.status === "onayli"),
  );

  return (
    <PanelShell
      ad={student.first_name ?? PANEL_ADI}
      altBaslik={`Growtify AI · GROWT ${PAKET_ETIKET[student.package]}`}
      nav={kabuk.nav}
      active={`modul:${slugify(section.modul)}`}
      asistanHref={kabuk.asistanHref}
    >
      <BolumForm
        ust={
          <div>
            <Link href={`/dosyam/dosya/${slugify(section.modul)}`} className="text-sm text-gray-500 dark:text-slate-400">
              ← {section.modul}
            </Link>
            <p className="mt-4 text-xs uppercase tracking-wide text-gray-400 dark:text-slate-500">
              {section.modul} · {Array.isArray(section.ders) ? section.ders.join(", ") : section.ders}
            </p>
            <h1 className="mb-2 text-2xl font-bold text-[#232323] dark:text-slate-100">{section.baslik}</h1>
            {eksikBagimli.length > 0 && (
              <p className="mb-6 rounded-xl bg-blue-50 dark:bg-blue-500/10 p-3 text-sm text-blue-800 dark:text-blue-300">
                Bu bölüm şunlara dayanıyor: {eksikBagimli.join(", ")}. Önce onları onaylarsan burası daha kolay olur.
              </p>
            )}
          </div>
        }
        id={section.anahtar}
        fields={[...section.alanlar.filter((f) => f.tur === "referans"), ...editableFields(section)]}
        refs={refs}
        initial={initial}
        programBaslangic={student.temel_baslangic}
        tekParca={/kopyala/i.test(section.ek_teslim ?? "") ? section.baslik : undefined}
        version={latest?.version ?? 0}
        status={latest?.status ?? null}
        approvedAt={cur.body.approved?.approved_at ?? null}
        readOnly={!!section.salt_okunur || !(student.mode === "aktif" || (student.mode === "olcum" && laterFields(section).length > 0))}
        yalnizOlcum={student.mode === "olcum" ? olcumBitis(student.temel_baslangic).toLocaleDateString("tr-TR") : undefined}
        asistan={student.mode === "aktif" && hasAssistant(section.anahtar) && Boolean(process.env.DOSYAM_ANTHROPIC_API_KEY)}
      />
    </PanelShell>
  );
}
