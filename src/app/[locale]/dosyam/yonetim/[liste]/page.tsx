// /dosyam/yonetim/:liste — yönetici listeleri (kazanımlar, notlar, onaylar, Büyüme Döngüm, erişimler, asistan, erişim kaydı).
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { dosyamApi } from "@/lib/dosyam/api";
import { getSection } from "@/lib/dosyam/sections";
import { adminOgrenciler, yoneticiOturumu } from "@/lib/dosyam/yonetim";
import { yoneticiMenusu } from "@/lib/dosyam/panel-data";
import { DURUM_ETIKET, PAKET_ETIKET, ROZET, erisim, haftaEtiketi, ogrenciDurumu, simdi, takilanMi } from "@/lib/dosyam/panel";
import PanelShell, { kart } from "@/components/dosyam/panel/PanelShell";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yönetici", robots: { index: false, follow: false } };

const LISTELER = {
  kazanimlar: { feed: "kazanim", baslik: "Haftalık kazanımlar", aciklama: "Öğrencilerin her hafta yazdığı kazanım ve dakika." },
  notlar: { feed: "notlar", baslik: "Mentor notlarım", aciklama: "Yalnız sen görürsün; öğrenci panelinde görünmez." },
  onaylar: { feed: "onaylar", baslik: "Bölüm onayları", aciklama: "Çalışma Dosyam'da son onaylanan bölümler." },
  buyume: { feed: "buyume", baslik: "Büyüme Döngüm", aciklama: "Haftalık sayılar: kaç ilgi geldi, kaç müşteri kazanıldı." },
  asistan: { feed: "asistan", baslik: "Asistan kullanımı", aciklama: "Gün gün öğrenci başına mesaj ve maliyet." },
  kayit: { feed: "kayit", baslik: "Erişim kaydı (KVKK)", aciklama: "Yönetici ekranındaki her görüntüleme ve not." },
  erisimler: { feed: null, baslik: "Erişimler ve süreler", aciklama: "Paket, başlangıç, program ve ölçüm penceresi bitişleri." },
} as const;
type Liste = keyof typeof LISTELER;

type Row = Record<string, unknown> & { student_id?: string; first_name?: string | null };
const tarih = (s: unknown) => (s ? new Date(String(s)).toLocaleDateString("tr-TR", { day: "numeric", month: "short", year: "numeric", timeZone: "Europe/Istanbul" }) : "—");
const saat = (s: unknown) => (s ? new Date(String(s)).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Istanbul" }) : "—");
const EYLEM: Record<string, string> = {
  liste: "Öğrenci listesini açtı",
  ogrenci_goruntule: "Öğrenci ayrıntısını açtı",
  not_ekle: "Mentor notu ekledi",
  liste_kazanim: "Kazanımlar listesini açtı",
  liste_notlar: "Notlar listesini açtı",
  liste_onaylar: "Onaylar listesini açtı",
  liste_buyume: "Büyüme Döngüm listesini açtı",
  liste_asistan: "Asistan kullanımını açtı",
  liste_kayit: "Erişim kaydını açtı",
};

export default async function YonetimListe({ params }: { params: Promise<{ locale: string; liste: string }> }) {
  const { locale, liste } = await params;
  if (locale !== "tr" || !(liste in LISTELER)) notFound();
  const tanim = LISTELER[liste as Liste];
  const me = await yoneticiOturumu(`/dosyam/yonetim/${liste}`);
  const now = simdi();
  const { students } = await adminOgrenciler(me.id);
  const takilan = students.filter((s) => takilanMi(s.mode, s.son_hareket, now)).length;

  let rows: Row[] = [];
  let usageToday: { messages: number; cost_micro: number } | undefined;
  if (tanim.feed) {
    const r = await dosyamApi<{ rows: Row[]; usage_today?: { messages: number; cost_micro: number } }>("GET", `/v1/me/admin/feed/${tanim.feed}`, {
      student: me.id,
    });
    rows = r.body.rows ?? [];
    usageToday = r.body.usage_today;
  }
  const ad = (r: Row) =>
    r.student_id ? (
      <Link href={`/dosyam/yonetim?o=${r.student_id}`} className="font-medium hover:text-[#5d47f0] dark:hover:text-[#a99cff]">
        {r.first_name ?? "(adsız)"}
      </Link>
    ) : (
      "—"
    );

  let head: string[] = [];
  let body: React.ReactNode[][] = [];
  if (liste === "kazanimlar") {
    head = ["Öğrenci", "Hafta", "Kazanım", "Dk"];
    body = rows.map((r) => [ad(r), haftaEtiketi(String(r.week_start)), String(r.metin), String(r.dakika)]);
  } else if (liste === "notlar") {
    head = ["Öğrenci", "Not", "Tarih"];
    body = rows.map((r) => [ad(r), <span key="n" className="whitespace-pre-line">{String(r.body)}</span>, saat(r.created_at)]);
  } else if (liste === "onaylar") {
    head = ["Öğrenci", "Bölüm", "Sürüm", "Onay"];
    body = rows.map((r) => [ad(r), getSection(String(r.section_id))?.baslik ?? String(r.section_id), `v${r.version}`, saat(r.approved_at)]);
  } else if (liste === "buyume") {
    head = ["Öğrenci", "Hafta", "Gelen ilgi", "Kazanılan müşteri", "Not"];
    body = rows.map((r) => {
      const d = (r.data ?? {}) as Record<string, number>;
      return [ad(r), haftaEtiketi(String(r.week_start)), String(d.gelen_ilgi ?? "—"), String(d.yeni_musteri ?? "—"), String(r.note ?? "")];
    });
  } else if (liste === "asistan") {
    head = ["Öğrenci", "Gün", "Mesaj", "Maliyet"];
    body = rows.map((r) => [ad(r), tarih(r.day), String(r.messages), `$${(Number(r.cost_micro) / 1e6).toFixed(2)}`]);
  } else if (liste === "kayit") {
    head = ["Zaman", "Eylem", "Öğrenci"];
    body = rows.map((r) => [saat(r.created_at), EYLEM[String(r.action)] ?? String(r.action), r.student_id ? ad(r) : "—"]);
  } else {
    head = ["Öğrenci", "Paket", "Başlangıç", "Program biter", "Ölçüm penceresi", "Durum"];
    body = students.map((s) => {
      const e = erisim(s, now);
      const d = ogrenciDurumu(s.mode, s.son_hareket, now);
      return [
        ad({ student_id: s.id, first_name: s.first_name }),
        PAKET_ETIKET[s.package],
        tarih(s.temel_baslangic),
        tarih(e.programBiter.toISOString()),
        e.olcumBiter ? tarih(e.olcumBiter.toISOString()) : "—",
        <span key="d" className={`inline-block rounded-full px-2 py-0.5 text-[11px] font-semibold ${ROZET[d]}`}>
          {DURUM_ETIKET[d]}
        </span>,
      ];
    });
  }

  return (
    <PanelShell ad="Yönetici" altBaslik="Growtify AI · Mentorluk" nav={yoneticiMenusu(takilan)} active={liste}>
      <h1 className="text-2xl font-semibold">{tanim.baslik}</h1>
      <p className="mb-5 mt-1 text-sm text-slate-500 dark:text-slate-400">{tanim.aciklama}</p>
      {usageToday && (
        <p className="mb-3 text-sm text-slate-600 dark:text-slate-300">
          Bugün toplam: {usageToday.messages} mesaj · ${(usageToday.cost_micro / 1e6).toFixed(2)}
        </p>
      )}
      <section className={`${kart} overflow-x-auto p-3`}>
        <table className="w-full min-w-[640px] border-collapse text-sm">
          <thead>
            <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500">
              {head.map((h) => (
                <th key={h} className="px-2.5 py-2 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map((cells, i) => (
              <tr key={i} className="border-t border-slate-100 align-top dark:border-slate-800">
                {cells.map((c, j) => (
                  <td key={j} className="px-2.5 py-2.5 text-slate-700 dark:text-slate-300">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
            {!body.length && (
              <tr>
                <td colSpan={head.length} className="px-2.5 py-6 text-center text-slate-500">
                  Henüz kayıt yok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </PanelShell>
  );
}
