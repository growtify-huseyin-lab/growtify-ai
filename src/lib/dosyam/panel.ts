// Kişisel panel (CEO 2026-12-05): ilerleme, sıradaki adım, haftalık kazanım, erişim kartı + yönetici durum hesapları.
// Saf fonksiyonlar (tests/dosyam/panel.test.ts). Süreler Worker ile aynı: Temel 28 + ölçüm 30, Tam 112, Free 30 gün.
import type { DosyamStudent, Submission } from "./api";
import { modules, sectionAllowed, type SectionDef } from "./sections";

export const DAY = 86_400_000;
export const PANEL_LINK = "https://panel.growtify.ai/";
export const TAM_OFFER = "https://panel.growtify.ai/courses/offers/ef19f8f5-489e-4c38-9cba-4c57550c7a67?coupon=GROWTDONUSUM";
export const QUOTA: Record<DosyamStudent["package"], number> = { free: 20, temel: 60, tam: 60 };

export function slugify(s: string): string {
  const map: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
  return s
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (c) => map[c] ?? c)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// Programın kaçıncı günü (1'den başlar) ve paket süresi.
export function programGunu(s: Pick<DosyamStudent, "temel_baslangic">, nowMs: number): number {
  return Math.max(1, Math.floor((nowMs - Date.parse(s.temel_baslangic)) / DAY) + 1);
}
export function paketSuresi(pkg: DosyamStudent["package"]): number {
  return pkg === "tam" ? 112 : pkg === "free" ? 30 : 28;
}

export interface Erisim {
  programBiter: Date;
  olcumBiter: Date | null; // yalnız Temel
  kalanGun: number; // yazma hakkının bitmesine
}
export function erisim(s: Pick<DosyamStudent, "package" | "temel_baslangic" | "tam_bitis">, nowMs: number): Erisim {
  const start = Date.parse(s.temel_baslangic);
  const programBiter = s.package === "tam" && s.tam_bitis ? new Date(s.tam_bitis) : new Date(start + paketSuresi(s.package) * DAY);
  const olcumBiter = s.package === "temel" ? new Date(start + 58 * DAY) : null;
  const son = (olcumBiter ?? programBiter).getTime();
  return { programBiter, olcumBiter, kalanGun: Math.max(0, Math.ceil((son - nowMs) / DAY)) };
}

// Haftanın pazartesi günü (İstanbul saatiyle), YYYY-MM-DD.
export function haftaBasi(nowMs: number): string {
  const tr = new Date(nowMs + 3 * 3600_000); // Türkiye UTC+3, yaz saati yok
  const dow = (tr.getUTCDay() + 6) % 7; // pazartesi = 0
  const d = new Date(Date.UTC(tr.getUTCFullYear(), tr.getUTCMonth(), tr.getUTCDate() - dow));
  return d.toISOString().slice(0, 10);
}

export function haftaEtiketi(weekStart: string): string {
  const a = new Date(`${weekStart}T00:00:00Z`);
  const b = new Date(a.getTime() + 6 * DAY);
  const f = (d: Date, ay: boolean) => d.toLocaleDateString("tr-TR", { day: "numeric", ...(ay ? { month: "long" } : {}), timeZone: "UTC" });
  return a.getUTCMonth() === b.getUTCMonth() ? `${f(a, false)}–${f(b, true)}` : `${f(a, true)} – ${f(b, true)}`;
}

export interface ModulDurum {
  modul: string;
  slug: string;
  sections: SectionDef[];
  onayli: number;
  toplam: number;
}

// Pakete açık modüller ve onaylı bölüm sayıları.
export function modulDurumlari(pkg: DosyamStudent["package"], subs: Submission[]): ModulDurum[] {
  const onayli = new Set(subs.filter((s) => s.status === "onayli").map((s) => s.section_id));
  return modules()
    .map((m) => ({ ...m, sections: m.sections.filter((x) => sectionAllowed(pkg, x.anahtar)) }))
    .filter((m) => m.sections.length)
    .map((m) => ({
      modul: m.modul,
      slug: slugify(m.modul),
      sections: m.sections,
      onayli: m.sections.filter((x) => onayli.has(x.anahtar)).length,
      toplam: m.sections.length,
    }));
}

// Sıradaki adım (öğrenci kaldığı yerden devam eder, başa dönmez):
// 1) yarım kalmış (taslak) bölüm varsa en son dokunulanı; 2) yoksa onaylı son bölümden sonraki ilk açık bölüm;
// 3) o da yoksa sıradaki ilk açık bölüm. Salt okunur bölümler atlanır.
export function siradakiAdim(mods: ModulDurum[], subs: Submission[]): { section: SectionDef; modul: string; taslak: boolean } | null {
  const durum = new Map(subs.map((s) => [s.section_id, s]));
  const sira = mods.flatMap((m) => m.sections.filter((s) => !s.salt_okunur).map((section) => ({ section, modul: m.modul })));
  const taslaklar = sira
    .filter((x) => durum.get(x.section.anahtar)?.status === "taslak")
    .sort((a, b) => (durum.get(b.section.anahtar)!.updated_at ?? "").localeCompare(durum.get(a.section.anahtar)!.updated_at ?? ""));
  if (taslaklar.length) return { ...taslaklar[0], taslak: true };
  let son = -1;
  sira.forEach((x, i) => {
    if (durum.get(x.section.anahtar)?.status === "onayli") son = i;
  });
  const acik = (i: number) => durum.get(sira[i].section.anahtar)?.status !== "onayli";
  for (let i = son + 1; i < sira.length; i++) if (acik(i)) return { ...sira[i], taslak: false };
  for (let i = 0; i < sira.length; i++) if (acik(i)) return { ...sira[i], taslak: false };
  return null;
}

export function dersKodu(s: SectionDef): string {
  return Array.isArray(s.ders) ? s.ders[0] : (s.ders ?? "");
}

// --- yönetici: öğrenci durumu -------------------------------------------------------
export type Durum = "yolunda" | "dikkat" | "takildi" | "olcum" | "bitti";
export const DURUM_ETIKET: Record<Durum, string> = {
  yolunda: "Yolunda",
  dikkat: "Dikkat",
  takildi: "Takıldı",
  olcum: "Ölçüm penceresi",
  bitti: "Süresi bitti",
};

// Son hareketten bu yana: ≤3 gün yolunda, 4–7 dikkat, 7+ takıldı (yalnız aktif öğrencide).
export function ogrenciDurumu(mode: DosyamStudent["mode"], sonHareket: string | null, nowMs: number): Durum {
  if (mode === "olcum") return "olcum";
  if (mode !== "aktif") return "bitti";
  if (!sonHareket) return "takildi";
  const gun = (nowMs - Date.parse(sonHareket)) / DAY;
  return gun <= 3 ? "yolunda" : gun <= 7 ? "dikkat" : "takildi";
}

// Mentor dokunuşu gereken öğrenci: aktifken takılmış YA DA ölçüm penceresinde 7+ gündür hareketsiz (kazanım yazmıyor).
export function takilanMi(mode: DosyamStudent["mode"], sonHareket: string | null, nowMs: number): boolean {
  if (mode === "aktif") return ogrenciDurumu(mode, sonHareket, nowMs) === "takildi";
  if (mode !== "olcum") return false;
  return !sonHareket || (nowMs - Date.parse(sonHareket)) / DAY > 7;
}

export function gecenSure(iso: string | null, nowMs: number): string {
  if (!iso) return "—";
  const gun = Math.floor((nowMs - Date.parse(iso)) / DAY);
  return gun <= 0 ? "Bugün" : gun === 1 ? "Dün" : `${gun} gün önce`;
}

export const PAKET_ETIKET: Record<DosyamStudent["package"], string> = { free: "Ücretsiz", temel: "Temel", tam: "Tam" };

// Panelin üst adı CEO kararını bekliyor (2026-12-05): tek yerden değişir.
export const PANEL_ADI = "Panelim";

// Yönetici tablosundaki durum rozeti renkleri (açık / koyu tema).
export const ROZET: Record<Durum, string> = {
  yolunda: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
  dikkat: "bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300",
  takildi: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  olcum: "bg-violet-100 text-violet-700 dark:bg-[#7c6cf6]/20 dark:text-[#c9c0ff]",
  bitti: "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400",
};

// Sunucu bileşenleri istek başına bir kez "şimdi"yi buradan alır (render içinde doğrudan Date.now lint kuralına takılır;
// sayfalar force-dynamic olduğu için her istekte yeniden hesaplanır).
export function simdi(): number {
  return Date.now();
}
