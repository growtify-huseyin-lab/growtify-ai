// Yönetici ekranı yardımcıları. Yetki Worker'da (DOSYAM_ADMIN_CONTACTS); her okuma orada audit_log'a yazılır.
import { redirect } from "next/navigation";
import { dosyamApi, type AdminStudentRow, type DosyamStudent } from "./api";
import { currentStudent } from "./session";
import { isAdmin } from "./panel-data";

export async function yoneticiOturumu(devam: string): Promise<DosyamStudent> {
  const s = await currentStudent();
  if (!s) redirect(`/dosyam?devam=${encodeURIComponent(devam)}`);
  if (!(await isAdmin(s.id))) redirect("/dosyam");
  return s;
}

export async function adminOgrenciler(actor: string) {
  const r = await dosyamApi<{ students: AdminStudentRow[]; usage_today: { messages: number; cost_micro: number } }>("GET", "/v1/me/admin/students", {
    student: actor,
  });
  return { students: r.body.students ?? [], usageToday: r.body.usage_today ?? { messages: 0, cost_micro: 0 } };
}

export function ghlKisiLinki(contactId: string): string | null {
  const loc = process.env.GHL_LOCATION_ID;
  return loc ? `https://admin.growtify.app/v2/location/${loc}/contacts/detail/${encodeURIComponent(contactId)}` : null;
}
