// /dosyam/buyume-dongum — haftalık sayılar (eski adı Saha Tablosu; CEO 2026-10-23).
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { dosyamApi } from "@/lib/dosyam/api";
import { getSection } from "@/lib/dosyam/sections";
import { currentStudent } from "@/lib/dosyam/session";
import BuyumeForm from "@/components/dosyam/BuyumeForm";
import { ogrenciKabuk } from "@/lib/dosyam/panel-data";
import { PAKET_ETIKET, PANEL_ADI } from "@/lib/dosyam/panel";
import PanelShell from "@/components/dosyam/panel/PanelShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Büyüme Döngüm", robots: { index: false, follow: false } };

export default async function BuyumePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== "tr") notFound();
  const student = await currentStudent();
  if (!student || student.package === "free") redirect("/dosyam");
  const section = getSection("BUYUME_DONGUM");
  if (!section) notFound();
  const kabuk = await ogrenciKabuk(student);
  const r = await dosyamApi<{ weeks: { week_start: string; data: Record<string, number>; note: string | null }[] }>("GET", "/v1/me/weeks", {
    student: student.id,
  });
  return (
    <PanelShell
      ad={student.first_name ?? PANEL_ADI}
      altBaslik={`Growtify AI · GROWT ${PAKET_ETIKET[student.package]}`}
      nav={kabuk.nav}
      active="buyume"
      asistanHref={kabuk.asistanHref}
    >
      <h1 className="mb-2 text-2xl font-semibold">Büyüme Döngüm</h1>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Her satır bir hafta. Rakamı bilmiyorsan tahmin yaz; önemli olan her hafta yazmak.</p>
      <BuyumeForm fields={section.alanlar} weeks={r.body.weeks ?? []} readOnly={student.mode !== "aktif" && student.mode !== "olcum"} />
    </PanelShell>
  );
}
