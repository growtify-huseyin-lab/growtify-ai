// PUT /api/dosyam/kazanim/:hafta {metin, dakika} — "Bu hafta ne kazandım?" (hafta = pazartesi, YYYY-MM-DD).
// Yazılabilir: aktif + Temel ölçüm penceresi + Free ilk 30 gün (kural Worker'da, CEO 2026-12-05).
import { dosyamApi } from "@/lib/dosyam/api";
import { currentStudent, sameOrigin } from "@/lib/dosyam/session";

export async function PUT(req: Request, { params }: { params: Promise<{ hafta: string }> }) {
  if (!sameOrigin(req)) return Response.json({ ok: false }, { status: 403 });
  const { hafta } = await params;
  const student = await currentStudent();
  if (!student) return Response.json({ ok: false }, { status: 401 });
  if (!/^\d{4}-\d{2}-\d{2}$/.test(hafta)) return Response.json({ ok: false, mesaj: "Geçersiz hafta." }, { status: 400 });
  const body = (await req.json().catch(() => ({}))) as { metin?: unknown; dakika?: unknown };
  const metin = typeof body.metin === "string" ? body.metin.trim().slice(0, 300) : "";
  const dakika = Math.round(Number(body.dakika ?? 0));
  if (!metin) return Response.json({ ok: false, mesaj: "Kazanımını bir cümleyle yaz." }, { status: 400 });
  if (!Number.isFinite(dakika) || dakika < 0 || dakika > 10080) return Response.json({ ok: false, mesaj: "Dakika 0 ile 10080 arasında olmalı." }, { status: 400 });
  const r = await dosyamApi("PUT", `/v1/me/kazanim/${hafta}`, { student: student.id, body: { metin, dakika } });
  if (!r.body.ok) {
    const mesaj = r.body.error === "salt_okunur" ? "Dosyan şu an salt okunur." : "Kaydedilemedi.";
    return Response.json({ ok: false, mesaj }, { status: r.status });
  }
  return Response.json({ ok: true });
}
