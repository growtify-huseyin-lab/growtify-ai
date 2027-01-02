"use client";

import { useState } from "react";
import type { FieldDef } from "@/lib/dosyam/sections";
import AsistanPanel from "./AsistanPanel";

const PRIMARY = "#5d47f0";
type Val = unknown;
type Data = Record<string, Val>;

interface Props {
  id: string;
  fields: FieldDef[];
  refs: Record<string, string>; // referans alanları: "R2.kime_kime_degil" → değer
  initial: Data;
  version: number; // son sürüm (0 = hiç yok)
  status: "taslak" | "onayli" | null;
  approvedAt: string | null;
  readOnly: boolean;
  yalnizOlcum?: string;
  programBaslangic?: string; // tarih alanlarındaki "en geç N. gün" sınırı için
  tekParca?: string; // verilirse bölümün tamamı tek metin olarak kopyalanır (başlık) // ölçüm penceresi (Temel bitti): yalnız sonradan doldurulan alanlar açık; değer = son gün
  asistan?: boolean; // bu bölümde Growtify Asistanı var mı (ders yönergesi tanımlı)
  ust?: React.ReactNode; // sayfa başlığı (asistan açıkken formla birlikte sola kayar)
}

const input = "w-full rounded-xl border border-gray-300 px-3 py-2 text-base focus:border-[#5d47f0] focus:outline-none disabled:bg-gray-50";

function Field({ f, value, onChange, disabled, max }: { f: FieldDef; value: Val; onChange: (v: Val) => void; disabled: boolean; max?: string }) {
  switch (f.tur) {
    case "uzun_metin":
      return <textarea rows={4} className={input} placeholder={f.ornek} disabled={disabled} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "sayi":
      return <input type="number" inputMode="decimal" className={input} disabled={disabled} value={(value as number | undefined) ?? ""} onChange={(e) => onChange(e.target.value === "" ? undefined : Number(e.target.value))} />;
    case "tarih":
      return <input type="date" className={input} disabled={disabled} max={max} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "secim": {
      const opts = f.secenekler ?? [];
      if (f.coklu) {
        const cur = Array.isArray(value) ? (value as string[]) : [];
        return (
          <div className="space-y-1">
            {opts.map((o) => (
              <label key={o} className="flex items-start gap-2 text-sm">
                <input type="checkbox" disabled={disabled} checked={cur.includes(o)} onChange={(e) => onChange(e.target.checked ? [...cur, o] : cur.filter((x) => x !== o))} />
                {f.secenek_adlari?.[o] ?? o}
              </label>
            ))}
          </div>
        );
      }
      return (
        <select className={input} disabled={disabled} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value || undefined)}>
          <option value="">Seç…</option>
          {opts.map((o) => (
            <option key={o} value={o}>
              {f.secenek_adlari?.[o] ?? o}
            </option>
          ))}
        </select>
      );
    }
    case "liste": {
      const n = Math.min(f.adet ?? f.adet_max ?? 5, 30);
      const cur = Array.isArray(value) ? (value as string[]) : [];
      return (
        <ol className="space-y-2">
          {Array.from({ length: n }, (_, i) => (
            <li key={i} className="flex items-center gap-2">
              <span className="w-6 text-right text-sm text-gray-400 dark:text-slate-500">{i + 1}.</span>
              <input
                className={input}
                disabled={disabled}
                value={cur[i] ?? ""}
                onChange={(e) => {
                  const next = [...cur];
                  next[i] = e.target.value;
                  onChange(next);
                }}
              />
            </li>
          ))}
        </ol>
      );
    }
    case "tablo": {
      const cols = f.sutunlar ?? [];
      const n = Math.min(f.satirlar?.length ?? f.adet ?? f.adet_max ?? 5, 60);
      const cur = Array.isArray(value) ? (value as Data[]) : [];
      // Sütun yardımı satırlarda tekrar etmesin diye tablonun üstünde bir kez gösterilir.
      const yardim = cols.filter((c) => c.aciklama);
      return (
        <div className="space-y-3">
          {yardim.length > 0 && (
            <dl className="mt-2 space-y-2 rounded-xl border border-gray-200 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-900">
              {yardim.map((c) => (
                <div key={c.anahtar}>
                  <dt className="font-medium text-[#232323] dark:text-slate-200">
                    {c.etiket}
                    {c.soru && c.soru.replace(/\?$/, "") !== c.etiket ? ` · ${c.soru}` : ""}
                  </dt>
                  <dd className="text-gray-600 dark:text-slate-400">{c.aciklama}</dd>
                </div>
              ))}
            </dl>
          )}
          {Array.from({ length: n }, (_, i) => (
            <div key={i} className="rounded-xl border border-gray-200 dark:border-slate-700 p-3">
              <p className="mb-2 text-xs font-semibold text-gray-500 dark:text-slate-400">{f.satirlar?.[i] ?? `${i + 1}. satır`}</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {cols.map((c) => (
                  <label key={c.anahtar} className="block text-xs text-gray-600 dark:text-slate-400">
                    {c.etiket}
                    <Field
                      f={c}
                      disabled={disabled}
                      value={cur[i]?.[c.anahtar]}
                      onChange={(v) => {
                        const next = [...cur];
                        next[i] = { ...(next[i] ?? {}), [c.anahtar]: v };
                        onChange(next);
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      );
    }
    default:
      return <input className={input} placeholder={f.ornek} disabled={disabled} value={(value as string) ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

// Tek parça kopya (O2 → öğrencinin kendi yapay zekâsı): her alan başlığıyla, kaynak alanlar kaynağın onaylı içeriğiyle.
function tekMetin(baslik: string, fields: FieldDef[], refs: Record<string, string>, data: Data): string {
  const deger = (f: FieldDef): string => {
    const v = data[f.anahtar];
    if (f.tur === "referans") return (f.kaynak_alanlar ?? []).map((k) => refs[k]).filter(Boolean).join("\n\n");
    if (Array.isArray(v)) {
      return v
        .map((x) => (x && typeof x === "object" ? Object.values(x as Data).filter((y) => y !== undefined && y !== "").join(" · ") : String(x ?? "")))
        .filter((x) => x.trim())
        .map((x) => `- ${x}`)
        .join("\n");
    }
    return v === undefined || v === null ? "" : (f.secenek_adlari?.[String(v)] ?? String(v));
  };
  const parcalar = fields.map((f) => [f.etiket, deger(f).trim()] as const).filter(([, v]) => v);
  return [`# ${baslik}`, ...parcalar.map(([e, v]) => `## ${e}\n${v}`)].join("\n\n");
}

function sonGun(baslangic: string | undefined, gun: number | undefined): string | undefined {
  if (!baslangic || !gun) return undefined;
  const t = Date.parse(baslangic);
  return Number.isNaN(t) ? undefined : new Date(t + (gun - 1) * 86_400_000).toISOString().slice(0, 10);
}

export default function BolumForm({ id, fields, refs, initial, version, status, approvedAt, readOnly, yalnizOlcum, programBaslangic, tekParca, asistan, ust }: Props) {
  const [kopyalandi, setKopyalandi] = useState(false);
  const [asistanAcik, setAsistanAcik] = useState(false);
  const asistanVar = Boolean(asistan && !readOnly);
  const [data, setData] = useState<Data>(initial);
  const [ver, setVer] = useState(version);
  const [durum, setDurum] = useState(status);
  const [onayTarihi, setOnayTarihi] = useState(approvedAt);
  const [degisti, setDegisti] = useState(false);
  const [mesaj, setMesaj] = useState("");
  const [eksik, setEksik] = useState<string[]>([]);
  const [bekle, setBekle] = useState(false);

  async function kaydet(): Promise<number | null> {
    const res = await fetch(`/api/dosyam/bolum/${id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ data, expected_version: ver }),
    });
    const j = (await res.json().catch(() => ({}))) as { ok?: boolean; mesaj?: string; submission?: { version: number; status: "taslak" } };
    if (!j.ok || !j.submission) {
      setMesaj(j.mesaj ?? "Kaydedilemedi.");
      return null;
    }
    setVer(j.submission.version);
    setDurum("taslak");
    setDegisti(false);
    return j.submission.version;
  }

  async function taslak() {
    setBekle(true);
    setMesaj("");
    if ((await kaydet()) !== null) setMesaj("Taslak kaydedildi.");
    setBekle(false);
  }

  async function onayla() {
    setBekle(true);
    setMesaj("");
    setEksik([]);
    const v = degisti || durum !== "taslak" ? await kaydet() : ver;
    if (v !== null) {
      const res = await fetch(`/api/dosyam/bolum/${id}/onay`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ version: v }),
      });
      const j = (await res.json().catch(() => ({}))) as { ok?: boolean; mesaj?: string; eksik?: string[]; submission?: { approved_at: string } };
      if (j.ok) {
        setDurum("onayli");
        setOnayTarihi(j.submission?.approved_at ?? new Date().toISOString());
        setMesaj("Onaylandı. Bu bölüm dosyana işlendi.");
      } else {
        setMesaj(j.mesaj ?? "Onaylanamadı.");
        setEksik(j.eksik ?? []);
      }
    }
    setBekle(false);
  }

  // Asistanın taslağı forma gelir ama kaydedilmez: öğrenci kontrol eder, kaydeder, onaylar.
  function taslakAl(veri: Record<string, unknown>, uyarilar: string[]) {
    setData((d) => ({ ...d, ...veri }));
    setDegisti(true);
    setEksik([]);
    setMesaj(
      `Asistanın taslağı forma aktarıldı. Kontrol et, gerekirse düzelt, sonra "Taslağı kaydet" ya da "Onayla".` +
        (uyarilar.length ? `\nDüzeltilmesi gerekenler:\n- ${uyarilar.join("\n- ")}` : ""),
    );
  }

  return (
    <div className={asistanVar && asistanAcik ? "lg:grid lg:grid-cols-[minmax(0,42rem)_420px] lg:justify-center lg:gap-8" : "mx-auto max-w-2xl"}>
    <div className="space-y-6">
      {ust}
      {asistanVar && !asistanAcik && (
        <button
          onClick={() => setAsistanAcik(true)}
          className="w-full rounded-2xl border border-[#5d47f0]/30 bg-[#5d47f0]/5 dark:bg-[#5d47f0]/15 p-4 text-left"
        >
          <p className="font-semibold text-[#5d47f0] dark:text-[#9886fe]">Asistanla çalış →</p>
          <p className="text-sm text-gray-600 dark:text-slate-400">Sana soru sorarak bu bölümü birlikte çıkaralım. Taslağı sen onaylarsın.</p>
        </button>
      )}
      {yalnizOlcum && !readOnly && (
        <p className="rounded-xl bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">
          Program süren doldu; bu bölümde yalnız sonucu gördükten sonra doldurulan alanları {yalnizOlcum} tarihine kadar yazabilirsin.
        </p>
      )}
      <p className="text-sm text-gray-500 dark:text-slate-400">
        {durum === "onayli" && !degisti
          ? `✓ Onaylı${onayTarihi ? ` · ${new Date(onayTarihi).toLocaleDateString("tr-TR")}` : ""}`
          : durum === "taslak" || degisti
            ? "Taslak — onaylayana kadar dosyana işlenmez."
            : "Boş"}
      </p>
      {fields.map((f) => (
        <div key={f.anahtar} className={eksik.includes(f.anahtar) ? "rounded-xl ring-2 ring-red-300 p-2 -m-2" : ""}>
          {f.soru && <p className="mb-0.5 text-xs font-medium uppercase tracking-wide text-[#5d47f0]/70">{f.etiket}</p>}
          <p className="font-semibold text-[#232323] dark:text-slate-100">
            {f.soru ?? f.etiket}
            {f.zorunlu && !f.sonradan_doldurulur ? <span className="text-red-500"> *</span> : null}
          </p>
          {f.aciklama && <p className="text-sm text-gray-600 dark:text-slate-400">{f.aciklama}</p>}
          {f.olcu && <p className="mb-2 text-xs text-gray-400 dark:text-slate-500">{f.olcu}</p>}
          {f.sonradan_doldurulur && <p className="mb-2 text-xs text-gray-400 dark:text-slate-500">Bunu sonra, sonucu gördüğünde doldurursun.</p>}
          {f.tur !== "referans" && f.referans && <KaynakKutusu f={f} refs={refs} />}
          {f.tur === "referans" ? (
            <KaynakKutusu f={f} refs={refs} />
          ) : (
            <Field
              f={f}
              disabled={readOnly || bekle || (Boolean(yalnizOlcum) && !f.sonradan_doldurulur)}
              max={sonGun(programBaslangic, f.en_gec_gun)}
              value={data[f.anahtar]}
              onChange={(v) => {
                setData((d) => ({ ...d, [f.anahtar]: v }));
                setDegisti(true);
              }}
            />
          )}
        </div>
      ))}
      {tekParca && (
        <div className="rounded-2xl border border-[#5d47f0]/30 bg-[#5d47f0]/5 dark:bg-[#5d47f0]/15 p-4">
          <p className="font-semibold text-[#232323] dark:text-slate-100">Kendi yapay zekâna taşı</p>
          <p className="mb-3 text-sm text-gray-600 dark:text-slate-400">
            Dosyanın tamamı tek metin olarak kopyalanır; kendi yapay zekânın proje ya da talimat alanına yapıştır.
          </p>
          <button
            type="button"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(tekMetin(tekParca, fields, refs, data));
                setKopyalandi(true);
                setTimeout(() => setKopyalandi(false), 2500);
              } catch {
                setMesaj("Kopyalanamadı; tarayıcın panoya erişime izin vermedi.");
              }
            }}
            className="rounded-xl px-4 py-2 font-semibold text-white"
            style={{ background: PRIMARY }}
          >
            {kopyalandi ? "Kopyalandı ✓" : "Tümünü kopyala"}
          </button>
        </div>
      )}
      {readOnly ? (
        <p className="rounded-xl bg-amber-50 dark:bg-amber-500/10 p-4 text-sm text-amber-800 dark:text-amber-300">Dosyan şu an salt okunur: görüntüleyebilir ve kopyalayabilirsin.</p>
      ) : (
        <div className="sticky bottom-0 -mx-4 flex gap-3 border-t border-gray-100 dark:border-slate-800 bg-white/95 dark:bg-slate-950/95 px-4 py-3 backdrop-blur">
          <button onClick={taslak} disabled={bekle} className="flex-1 rounded-xl border border-gray-300 dark:border-slate-700 py-3 font-semibold text-gray-700 dark:text-slate-300 disabled:opacity-60">
            Taslağı kaydet
          </button>
          <button
            onClick={onayla}
            disabled={bekle || (durum === "onayli" && !degisti)}
            className="flex-1 rounded-xl py-3 font-semibold text-white disabled:opacity-60"
            style={{ background: PRIMARY }}
          >
            {durum === "onayli" && !degisti ? "Onaylı ✓" : "Onayla"}
          </button>
        </div>
      )}
      {mesaj && <p className="whitespace-pre-line rounded-xl bg-gray-50 dark:bg-slate-800/60 p-4 text-sm text-gray-700 dark:text-slate-300">{mesaj}</p>}
    </div>
    {asistanVar && (
      <AsistanPanel
        bolum={id}
        acik={asistanAcik}
        onKapat={() => setAsistanAcik(false)}
        onTaslak={(veri, uyarilar) => {
          taslakAl(veri, uyarilar);
          // Telefonda panel formu örtüyor: taslak gelince kapanır ki öğrenci alanları görsün.
          if (typeof window !== "undefined" && window.innerWidth < 1024) setAsistanAcik(false);
        }}
      />
    )}
    {asistanVar && !asistanAcik && (
      <button
        onClick={() => setAsistanAcik(true)}
        className="fixed bottom-24 right-4 z-40 rounded-full px-5 py-3 font-semibold text-white shadow-lg"
        style={{ background: PRIMARY }}
      >
        Asistan
      </button>
    )}
    </div>
  );
}

// Başka bölümlerden gelen içerik (öğrenci burada yazmaz). G1.* = G testi sonucu (ayrı sistem).
function KaynakKutusu({ f, refs }: { f: FieldDef; refs: Record<string, string> }) {
  const kaynak = f.kaynak_alanlar ?? [];
  const metin = kaynak.map((k) => refs[k]).filter(Boolean).join("\n\n");
  const bos = kaynak.some((k) => k.startsWith("G1")) ? "G testini çözdüğünde buraya gelir." : "Kaynak bölüm onaylanınca buraya gelir.";
  return <p className="mb-2 whitespace-pre-line rounded-xl bg-gray-50 dark:bg-slate-800/60 p-3 text-sm text-gray-700 dark:text-slate-300">{metin || bos}</p>;
}
