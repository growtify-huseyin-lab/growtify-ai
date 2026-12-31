import assert from "node:assert/strict";
import test from "node:test";
import { bedelRefs } from "../../src/lib/dosyam/g1-refs";
import { buildBaselineJson, parseBaseline } from "../../src/lib/g1/ghl-g1";
import { loadG1Config } from "../../src/lib/g1/config";
import { scoreG1 } from "../../src/lib/g1/scoring";
import { buildG1Synthesis } from "../../src/lib/g1/synthesis";
import type { G1Answers } from "../../src/lib/g1/types";

const KEYS = ["G1.bedel_saat", "G1.bedel_kacan_tl", "G1.bedel_bos_kapasite"];

function coz(ek: G1Answers) {
  const config = loadG1Config(undefined, "tr");
  const answers: G1Answers = { ...ek };
  for (const q of config.questions) if (q.type === "likert5") answers[q.id] = 3;
  const result = scoreG1(config, answers);
  const kayit = parseBaseline([{ id: "x", value: buildBaselineJson(result) }], "x");
  return { kayit, cost: buildG1Synthesis(config, result, answers, "").cost };
}

test("bedel rakamları sonuçla saklanır ve G6'ya ekrandakiyle aynı gelir", () => {
  const { kayit, cost } = coz({ n_hours_task: 10, n_missed: "1-5", n_income: "1000-3000", n_capacity: "4-10" });
  assert.deepEqual(kayit?.cost, { saat: 364, kacan: 36000, kapasite: 14000 });
  const refs = bedelRefs(kayit, KEYS);
  assert.match(refs[KEYS[0]], /364/);
  assert.match(refs[KEYS[1]], /36\.000 TL/);
  assert.match(refs[KEYS[2]], /14\.000 TL/);
  const ekran = cost!.lines.join(" ");
  for (const n of ["364", "36.000", "14.000"]) assert.ok(ekran.includes(n), n);
});

test("sıfır çıkan rakam gizlenir; hiçbiri yoksa söylenir", () => {
  const bir = bedelRefs(coz({ n_hours_task: 10, n_missed: "0", n_income: "7000+", n_capacity: "0" }).kayit, KEYS);
  assert.deepEqual(Object.keys(bir), [KEYS[0]]);
  const hic = bedelRefs(coz({}).kayit, KEYS);
  assert.match(Object.values(hic).join(), /rakam çıkmadı/);
});

test("eski sonuçta rakam yok → rapora yönlendirir, ölçüm bozulmaz", () => {
  const eski = parseBaseline([{ id: "x", value: JSON.stringify({ o: 2.5, a: "Deneyen", t: "2026-10-01T00:00:00Z", d: { d_data: 2 } }) }], "x");
  assert.equal(eski?.overall, 2.5);
  assert.equal(eski?.cost, undefined);
  const refs = bedelRefs(eski, KEYS);
  assert.equal(Object.keys(refs).length, 1);
  assert.match(Object.values(refs)[0], /Hareketsizliğin Bedeli/);
  assert.deepEqual(bedelRefs(eski, []), {});
});
