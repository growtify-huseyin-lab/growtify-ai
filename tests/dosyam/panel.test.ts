import { test } from "node:test";
import assert from "node:assert/strict";
import { erisim, haftaBasi, haftaEtiketi, modulDurumlari, ogrenciDurumu, programGunu, siradakiAdim, slugify } from "../../src/lib/dosyam/panel";

const D = 86_400_000;

test("hafta başı İstanbul saatiyle pazartesi", () => {
  assert.equal(haftaBasi(Date.parse("2026-12-05T10:00:00Z")), "2026-11-30"); // cumartesi
  assert.equal(haftaBasi(Date.parse("2026-11-30T21:30:00Z")), "2026-11-30"); // salı 00:30 TR → aynı hafta
  assert.equal(haftaBasi(Date.parse("2026-11-29T21:30:00Z")), "2026-11-30"); // pazar 21:30 UTC = pazartesi 00:30 TR
  assert.equal(haftaEtiketi("2026-11-30"), "30 Kasım – 6 Aralık");
});

test("program günü ve erişim tarihleri", () => {
  const s = { package: "temel" as const, temel_baslangic: "2026-11-24T00:00:00Z", tam_bitis: null };
  const now = Date.parse("2026-12-05T10:00:00Z");
  assert.equal(programGunu(s, now), 12);
  const e = erisim(s, now);
  assert.equal(e.programBiter.toISOString().slice(0, 10), "2026-12-22");
  assert.equal(e.olcumBiter?.toISOString().slice(0, 10), "2027-01-21");
  assert.equal(erisim({ ...s, package: "free" }, now).olcumBiter, null);
});

test("modül durumları ve sıradaki adım", () => {
  const free = modulDurumlari("free", []);
  assert.equal(free.length, 1);
  assert.equal(free[0].slug, "baslangic");
  const subs = free[0].sections.slice(0, 2).map((s, i) => ({ section_id: s.anahtar, version: 1, status: "onayli" as const, data: {}, updated_at: "", approved_at: String(i) }));
  const m = modulDurumlari("free", subs);
  assert.equal(m[0].onayli, 2);
  const next = siradakiAdim(m, subs);
  assert.ok(next && !subs.some((s) => s.section_id === next.section.anahtar));
  // Temel: Rota'da ilerleyen öğrenci Başlangıç'a geri gönderilmez; yarım bölüm önce gelir.
  const temel = modulDurumlari("temel", []);
  const rota = temel.find((x) => x.modul === "Rota Dosyası")!.sections;
  const onay = (id: string) => ({ section_id: id, version: 1, status: "onayli" as const, data: {}, updated_at: "2026-12-01", approved_at: "x" });
  const ileri = [onay(rota[0].anahtar), onay(rota[1].anahtar)];
  assert.equal(siradakiAdim(modulDurumlari("temel", ileri), ileri)?.section.anahtar, rota[2].anahtar);
  const yarim = [...ileri, { section_id: rota[4].anahtar, version: 1, status: "taslak" as const, data: {}, updated_at: "2026-12-04", approved_at: null }];
  const sY = siradakiAdim(modulDurumlari("temel", yarim), yarim);
  assert.equal(sY?.section.anahtar, rota[4].anahtar);
  assert.equal(sY?.taslak, true);
  assert.equal(slugify("Kurulum Haritam"), "kurulum-haritam");
  assert.equal(slugify("Büyüme Döngüm"), "buyume-dongum");
  assert.ok(modulDurumlari("temel", []).length >= 7);
});

test("öğrenci durumu: son harekete göre", () => {
  const now = Date.parse("2026-12-05T10:00:00Z");
  const iso = (g: number) => new Date(now - g * D).toISOString();
  assert.equal(ogrenciDurumu("aktif", iso(1), now), "yolunda");
  assert.equal(ogrenciDurumu("aktif", iso(5), now), "dikkat");
  assert.equal(ogrenciDurumu("aktif", iso(9), now), "takildi");
  assert.equal(ogrenciDurumu("aktif", null, now), "takildi");
  assert.equal(ogrenciDurumu("olcum", iso(20), now), "olcum");
  assert.equal(ogrenciDurumu("salt_okunur", iso(1), now), "bitti");
});
