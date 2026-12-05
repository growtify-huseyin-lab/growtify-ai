// POST /api/dosyam/yonetim/not/:id {body} — mentor notu (iç not; öğrenci görmez, CEO 2026-12-05). Yetki Worker'da.
import { dosyamApi } from "@/lib/dosyam/api";
import { currentStudent, sameOrigin } from "@/lib/dosyam/session";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!sameOrigin(req)) return Response.json({ ok: false }, { status: 403 });
  const { id } = await params;
  const me = await currentStudent();
  if (!me) return Response.json({ ok: false }, { status: 401 });
  if (!/^[0-9a-f-]{36}$/.test(id)) return Response.json({ ok: false }, { status: 400 });
  const b = (await req.json().catch(() => ({}))) as { body?: unknown };
  const body = typeof b.body === "string" ? b.body.trim().slice(0, 4000) : "";
  if (!body) return Response.json({ ok: false, mesaj: "Not boş olamaz." }, { status: 400 });
  const r = await dosyamApi("POST", `/v1/me/admin/students/${id}/notes`, { student: me.id, body: { body } });
  return Response.json({ ok: r.body.ok === true, mesaj: r.body.ok ? undefined : "Kaydedilemedi." }, { status: r.body.ok ? 200 : r.status });
}
