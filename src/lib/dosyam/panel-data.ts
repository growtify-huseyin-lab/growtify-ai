// Panel sayfaları için sunucu verisi + menü (aynı istekte tekrar çağrılar önbellekten).
import { cache } from "react";
import {
  AlertCircle,
  BookOpen,
  CalendarDays,
  CheckSquare,
  Clock,
  FileText,
  Gauge,
  Home,
  LayoutGrid,
  ListChecks,
  NotebookPen,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import type { NavSection } from "@/components/dosyam/panel/PanelShell";
import { dosyamApi, type DosyamStudent, type Kazanim, type Submission } from "./api";
import { hasAssistant } from "./prompts";
import { PANEL_ADI, PANEL_LINK, modulDurumlari, type ModulDurum } from "./panel";

export const mySections = cache(async (studentId: string): Promise<Submission[]> => {
  const r = await dosyamApi<{ sections: Submission[] }>("GET", "/v1/me/sections", { student: studentId });
  return r.body.sections ?? [];
});

export const myKazanim = cache(async (studentId: string): Promise<Kazanim[]> => {
  const r = await dosyamApi<{ kazanim: Kazanim[] }>("GET", "/v1/me/kazanim", { student: studentId });
  return r.body.kazanim ?? [];
});

export const isAdmin = cache(async (studentId: string): Promise<boolean> => {
  try {
    const r = await dosyamApi<{ admin: boolean }>("GET", "/v1/me/admin", { student: studentId });
    return r.body.admin === true;
  } catch {
    return false;
  }
});

// Üst çubuktaki asistan düğmesi: paketin asistanlı bölümlerinden onaylanmamış ilki (yoksa ilki).
export function asistanBolumu(student: DosyamStudent, subs: Submission[]): string | undefined {
  if (student.mode !== "aktif" || !process.env.DOSYAM_ANTHROPIC_API_KEY) return undefined;
  const sira = student.package === "free" ? ["FREE4B"] : ["R2", "R3"];
  const acik = sira.filter(hasAssistant);
  const onayli = new Set(subs.filter((s) => s.status === "onayli").map((s) => s.section_id));
  const id = acik.find((x) => !onayli.has(x)) ?? acik[0];
  return id ? `/dosyam/${id}` : undefined;
}

export function ogrenciMenusu(student: DosyamStudent, mods: ModulDurum[], admin: boolean): NavSection[] {
  const free = student.package === "free";
  const nav: NavSection[] = [
    {
      baslik: "Genel",
      items: [
        { key: "panel", label: PANEL_ADI, icon: Home, href: "/dosyam" },
        { key: "dersler", label: "Derslerim", icon: BookOpen, href: PANEL_LINK, external: true },
      ],
    },
    {
      baslik: "Çalışma Dosyam",
      items: mods.map((m) => ({
        key: `modul:${m.slug}`,
        label: m.modul,
        icon: FileText,
        href: `/dosyam/dosya/${m.slug}`,
        badge: `${m.onayli}/${m.toplam}`,
      })),
    },
    {
      baslik: "Takip",
      items: [
        { key: "kazanim", label: "Haftalık kazanımlarım", icon: Clock, href: "/dosyam/kazanimlar" },
        ...(free ? [] : [{ key: "buyume", label: "Büyüme sayılarım", icon: TrendingUp, href: "/dosyam/buyume-dongum" }]),
      ],
    },
    {
      baslik: "Yakında",
      items: [
        { key: "hedef", label: "Hedef hesaplayıcı", icon: Target },
        { key: "gorev", label: "Görev listem", icon: ListChecks },
        { key: "aylik", label: "Aylık kontrol", icon: CalendarDays },
        { key: "sablon", label: "Şablonlar", icon: LayoutGrid },
      ],
    },
  ];
  if (admin) nav.push({ baslik: "Yönetim", items: [{ key: "yonetim", label: "Yönetici ekranı", icon: Users, href: "/dosyam/yonetim" }] });
  return nav;
}

export function yoneticiMenusu(takilan?: number): NavSection[] {
  return [
    {
      baslik: "Mentorluk",
      items: [
        { key: "ogrenciler", label: "Öğrencilerim", icon: Users, href: "/dosyam/yonetim" },
        { key: "takilan", label: "Takılanlar", icon: AlertCircle, href: "/dosyam/yonetim?f=takilan", badge: takilan ? String(takilan) : undefined },
        { key: "notlar", label: "Mentor notlarım", icon: NotebookPen, href: "/dosyam/yonetim/notlar" },
      ],
    },
    {
      baslik: "Takip",
      items: [
        { key: "kazanimlar", label: "Haftalık kazanımlar", icon: Clock, href: "/dosyam/yonetim/kazanimlar" },
        { key: "buyume", label: "Büyüme Döngüm", icon: TrendingUp, href: "/dosyam/yonetim/buyume" },
        { key: "onaylar", label: "Bölüm onayları", icon: CheckSquare, href: "/dosyam/yonetim/onaylar" },
      ],
    },
    {
      baslik: "Program",
      items: [
        { key: "erisimler", label: "Erişimler ve süreler", icon: CalendarDays, href: "/dosyam/yonetim/erisimler" },
        { key: "asistan", label: "Asistan kullanımı", icon: Sparkles, href: "/dosyam/yonetim/asistan" },
      ],
    },
    { baslik: "Kayıt", items: [{ key: "kayit", label: "Erişim kaydı (KVKK)", icon: ShieldCheck, href: "/dosyam/yonetim/kayit" }] },
    {
      baslik: "Yakında",
      items: [
        { key: "aylik", label: "Aylık kontrol sonuçları", icon: Gauge },
        { key: "app", label: "growtify.app verisi", icon: LayoutGrid },
      ],
    },
    { items: [{ key: "geri", label: "Öğrenci paneline dön", icon: Home, href: "/dosyam" }] },
  ];
}

export async function ogrenciKabuk(student: DosyamStudent) {
  const [subs, admin] = await Promise.all([mySections(student.id), isAdmin(student.id)]);
  const mods = modulDurumlari(student.package, subs);
  return { subs, mods, admin, nav: ogrenciMenusu(student, mods, admin), asistanHref: asistanBolumu(student, subs) };
}
