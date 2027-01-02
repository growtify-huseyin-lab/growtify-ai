/* Growtify.app CRM (GoHighLevel white-label) — Türkçe arayüz katmanı.
 *
 * GHL'in kendi vue-i18n kataloglarını anahtar bazında Türkçeleştirir: ana uygulama ("shell")
 * ve kendi kataloğu olan alt uygulamalar (sohbetler, takvim…) için public/crm/crm-tr.json'daki
 * Türkçe, o kataloğun İngilizcesinin üstüne yazılır (dil kodu değişmez → GHL mantığı aynı kalır).
 * GHL'de başka bir dil (es, de…) seçilmişse dokunulmaz.
 *
 * Kimde Türkçe (CEO kararları 2026-10-03):
 *   1) Kişinin kendi seçimi — üst çubuktaki TR/EN düğmesi (tarayıcıda hatırlanır; ?gai_lang=tr|en de olur)
 *   2) Seçim yoksa public/crm/crm-config.json: "english" listesindeki alt hesaplar İngilizce
 *      (Harrington Housing, Rentser), "turkish" listesindekiler Türkçe, diğerleri "default" ("tr").
 *   İngilizce açılan sayfada büyük Türkçe katalog hiç indirilmez.
 *
 * Yükleyici: GHL Ajans Ayarları → Company → White Label → Custom JS.
 * Farklı alan adında iframe içinde çalışan GHL uygulamalarına buradan ulaşılamaz. Bunlar (takvim ayarları,
 * İşletme Profili, E-posta Hizmetleri, otomasyon, e-postalar, sohbet sağlayıcıları, satış ortaklığı, Yapay
 * Zeka Stüdyosu, form ve sayfa oluşturucular) crm-config.json "frames" ile Growtify vekil adresinden
 * (workers/crm-frames) açılır; orada aynı yükleyici çerçeve modunda çalışır. Bir çerçevenin içinde açılan
 * GHL çerçeveleri (E-postalar içindeki e-posta oluşturucu) o çerçevenin kataloğundaki "nested" listesiyle
 * aynı yoldan açılır.
 */
(function () {
  if (window.__gaiCrmI18n) return;
  window.__gaiCrmI18n = true;

  var BASE = "https://growtify.ai/crm/";
  var CONFIG_URL = BASE + "crm-config.json";
  var CATALOG_URL = window.__gaiCrmCatalogUrl || BASE + "crm-tr.json";
  var LS_KEY = "gai_crm_lang";
  // Çerçeve modu: GHL'in ayrı sitesinde çalışan bir uygulama (ör. takvim ayarları) Growtify vekil adresinden
  // açıldığında yükleyici o sayfanın içinde de çalışır. Orada #app GHL kabuğu değildir; düğme ve avcı gösterilmez,
  // dil seçimini üst sayfa adresle (?gai_frame=) iletir.
  var FRAME = !!window.__gaiCrmFrame;

  // Çerçevede dil, vekilin adrese eklediği gai_frame ile gelir. Uygulama açılmadan adresten silinir (bazı GHL
  // uygulamaları kendi adresini CRM'in adres çubuğuna yansıtıyor; işaret orada görünmesin) ve yalnız bu sekmede
  // saklanır (çerçevenin localStorage'ı tüm sekmelerde ortak: TR ve EN hesap aynı anda açıkken birbirini değiştirmesin).
  var frameLang = null;
  if (FRAME) {
    try {
      // Vekil (workers/crm-frames) işareti sayfa başındaki küçük betikte okuyup adresten siler ve buraya bırakır.
      if (window.__gaiCrmFrameLang === "tr" || window.__gaiCrmFrameLang === "en") frameLang = window.__gaiCrmFrameLang;
      var fm = frameLang ? null : location.search.match(/[?&]gai_(?:frame|lang)=(tr|en)(?=&|$)/);
      if (fm) {
        frameLang = fm[1];
        try {
          sessionStorage.setItem("gai_crm_frame_lang", frameLang);
        } catch (e) {}
        var clean = location.search;
        var prev;
        do {
          prev = clean;
          clean = clean.replace(/([?&])gai_(?:(?:frame|lang)=(?:tr|en)|boot=1)(&|$)/, function (x, a, b) {
            return b ? a : "";
          });
        } while (clean !== prev);
        history.replaceState(history.state, "", location.pathname + (clean === "?" ? "" : clean) + location.hash);
      } else if (!frameLang) {
        try {
          frameLang = sessionStorage.getItem("gai_crm_frame_lang");
        } catch (e) {}
      }
    } catch (e) {}
  }

  function getChoice() {
    if (FRAME) return frameLang === "tr" || frameLang === "en" ? frameLang : null;
    // Bakım / hız ölçümü: yalnız bu sekmede dil (sessionStorage gai_crm_lang_tab; kişinin kayıtlı seçimini değiştirmez)
    try {
      var tl = sessionStorage.getItem("gai_crm_lang_tab");
      if (tl === "tr" || tl === "en") return tl;
    } catch (e) {}
    try {
      var m = location.search.match(/[?&]gai_lang=(tr|en)(?:&|$)/);
      if (m) localStorage.setItem(LS_KEY, m[1]);
      var v = localStorage.getItem(LS_KEY);
      return v === "tr" || v === "en" ? v : null;
    } catch (e) {
      return null;
    }
  }

  function setChoice(v) {
    try {
      localStorage.setItem(LS_KEY, v);
    } catch (e) {}
  }

  function locationId() {
    var m = location.pathname.match(/\/location\/([A-Za-z0-9]+)/);
    return m ? m[1] : null;
  }

  var config = { default: "en", english: [], turkish: [] };

  // Kişinin seçimi (TR/EN düğmesi, ?gai_lang) > alt hesap listeleri > varsayılan dil.
  function decide() {
    var c = getChoice();
    if (c) return c;
    var loc = locationId();
    var en = config.english || [];
    var tr = config.turkish || config.locations || []; // "locations" = eski adı (Türkçe liste)
    if (loc && en.indexOf(loc) !== -1) return "en";
    if (loc && tr.indexOf(loc) !== -1) return "tr";
    return config.default === "tr" ? "tr" : "en";
  }

  /* ---------- TR/EN düğmesi ---------- */
  function renderToggle(current) {
    if (FRAME) return;
    var el = document.getElementById("__gai_lang_toggle");
    if (!el) {
      if (!document.body) return;
      el = document.createElement("div");
      el.id = "__gai_lang_toggle";
      el.setAttribute("role", "group");
      el.setAttribute("aria-label", "Arayüz dili / Interface language");
      el.style.cssText =
        "z-index:2147483000;display:flex;gap:2px;padding:2px;flex:0 0 auto;" +
        "border:1px solid #d0d5dd;border-radius:999px;background:#fff;box-shadow:0 1px 2px rgba(16,24,40,.06);" +
        "font:600 11px/1 Inter,system-ui,sans-serif;";
      ["tr", "en"].forEach(function (lang) {
        var b = document.createElement("button");
        b.type = "button";
        b.textContent = lang.toUpperCase();
        b.setAttribute("data-lang", lang);
        b.title = lang === "tr" ? "Türkçe" : "English";
        b.style.cssText = "border:0;border-radius:999px;padding:5px 8px;cursor:pointer;";
        b.addEventListener("click", function () {
          if (decide() === lang) {
            // TR seçiliyken TR'ye basmak Türkçeyi yeniden yükler (sayfa yenilenir). Bir gömülü ekran güvenlik ağıyla GHL'in
            // İngilizce sürümüne döndüyse düğmede "TR ↻" görünür; ikinci deneme hızlıdır (dosyalar ilk denemede inmiş olur).
            if (lang === "tr") location.reload();
            return;
          }
          setChoice(lang);
          location.reload();
        });
        el.appendChild(b);
      });
    }
    placeToggle(el);
    var btns = el.querySelectorAll("button");
    for (var i = 0; i < btns.length; i++) {
      var bl = btns[i].getAttribute("data-lang");
      if (bl === "tr") {
        var retry = !!window.__gaiFrameFellBack && current === "tr";
        btns[i].textContent = retry ? "TR ↻" : "TR";
        btns[i].title = retry ? "Bu ekran İngilizce açıldı — Türkçe yeniden yükle" : current === "tr" ? "Türkçe — yeniden yüklemek için tıkla" : "Türkçe";
      }
      var on = bl === current;
      btns[i].style.background = on ? "#155eef" : "transparent";
      btns[i].style.color = on ? "#fff" : "#475467";
      btns[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }

  // Düğme üst çubuktaki simgelerin yanına (akışın içine) yerleşir. Üst çubuğu olmayan tam ekran sayfalarda
  // (iş akışı kurucusu gibi) gizlenir: sağ üstte sabit dururken kurucunun Kaydet düğmesinin üstüne biniyordu.
  function placeToggle(el) {
    var host = document.querySelector("header.hl_header .hl_header--controls");
    if (host) {
      if (el.parentNode !== host) host.insertBefore(el, host.firstChild);
      el.style.display = "flex";
      el.style.position = "static";
      el.style.margin = "0 10px 0 0";
      el.style.alignSelf = "center";
    } else {
      if (!el.parentNode && document.body) document.body.appendChild(el); // tekrar tekrar oluşturulmasın
      el.style.display = "none";
    }
  }

  /* ---------- Katalog katmanı ---------- */
  var catalog = null; // { instances: { id: { keys?: [...], messages: {...} } }, dom: {...} }
  var patched = typeof WeakSet === "function" ? new WeakSet() : null;

  function keySet(entry) {
    if (!entry.__keySet) {
      entry.__keySet = {};
      var ek = entry.keys || Object.keys(entry.messages || {});
      for (var i = 0; i < ek.length; i++) entry.__keySet[ek[i]] = true;
    }
    return entry.__keySet;
  }

  // Bir i18n örneğine ait Türkçe kataloğu bul: ana uygulama (#app) → "shell"; diğerleri → üst düzey
  // anahtarları en çok örtüşen alt uygulama kataloğu (en az %80). Hiçbiri tutmazsa ve anahtarların
  // neredeyse tamamı ana katalogda varsa (ana kataloğun kopyasını taşıyan alt uygulama), ana
  // kataloğun yalnız o bölümleri kullanılır.
  function pickCatalog(rootEl, messages) {
    var shell = catalog.instances.shell || null;
    if (rootEl.id === "app" && !FRAME) return shell;
    var keys = Object.keys(messages || {});
    if (!keys.length) return null;
    // Kök öğesi belli kataloglar (ör. kurs analizi, kurs ayarları) yalnız kendi bağlanma noktasına verilir.
    for (var rid in catalog.instances) {
      if (catalog.instances[rid].root && catalog.instances[rid].root === rootEl.id) return catalog.instances[rid];
    }
    var best = null;
    var bestScore = 0;
    for (var id in catalog.instances) {
      if (id === "shell") continue;
      var entry = catalog.instances[id];
      if (entry.root) continue;
      var set = keySet(entry);
      var size = (entry.keys || []).length || Object.keys(set).length;
      var hit = 0;
      for (var i = 0; i < keys.length; i++) if (set[keys[i]]) hit++;
      var score = hit / Math.max(size, keys.length);
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    }
    if (bestScore >= 0.8) return best;
    if (!shell) return null;
    var sset = keySet(shell);
    var shellHit = 0;
    for (var j = 0; j < keys.length; j++) if (sset[keys[j]]) shellHit++;
    if (shellHit / keys.length >= 0.9) {
      var subset = {};
      for (var k = 0; k < keys.length; k++) if (shell.messages[keys[k]] !== undefined) subset[keys[k]] = shell.messages[keys[k]];
      return { messages: subset };
    }
    return shellSubtree(keys);
  }

  // Bazı alt uygulamalar kendi i18n örneğini, ana katalogdaki bir bölümün (ör. shell.crmObjectsSettingsApp)
  // içeriğiyle kurar: üst anahtarları o bölümün alt anahtarlarıyla eşleşir → o bölümün Türkçesi kullanılır.
  var subtreeCache = {};
  function shellSubtree(keys) {
    var shell = catalog.instances.shell;
    if (!shell || keys.length < 2) return null;
    var sig = keys.slice().sort().join(",");
    if (Object.prototype.hasOwnProperty.call(subtreeCache, sig)) return subtreeCache[sig];
    var best = null;
    var bestScore = 0;
    for (var ns in shell.messages) {
      var node = shell.messages[ns];
      if (!node || typeof node !== "object") continue;
      var hit = 0;
      for (var i = 0; i < keys.length; i++) if (Object.prototype.hasOwnProperty.call(node, keys[i])) hit++;
      var score = hit / keys.length;
      if (score > bestScore) {
        bestScore = score;
        best = node;
      }
    }
    var res = bestScore >= 0.8 ? { messages: best } : null;
    subtreeCache[sig] = res;
    return res;
  }

  function firstLeaf(o, path) {
    for (var k in o) {
      if (!Object.prototype.hasOwnProperty.call(o, k)) continue;
      var p = path.concat(k);
      if (typeof o[k] === "string") return [p, o[k]];
      if (o[k] && typeof o[k] === "object") {
        var r = firstLeaf(o[k], p);
        if (r) return r;
      }
    }
    return null;
  }

  function at(o, path) {
    for (var i = 0; i < path.length; i++) {
      if (!o || typeof o !== "object") return undefined;
      o = o[path[i]];
    }
    return o;
  }

  function isEnglish(loc) {
    return !!loc && String(loc).toLowerCase().indexOf("en") === 0;
  }

  // Her üst düzey bölümden bir örnek metin (en çok 80): alt uygulamalar metinlerini bazen dil
  // sisteminin API'si dışından ekliyor; örneklerden biri İngilizceye dönmüşse Türkçe yeniden uygulanır.
  function makeProbes(messages) {
    var keys = Object.keys(messages);
    var step = Math.max(1, Math.ceil(keys.length / 80));
    var probes = [];
    for (var i = 0; i < keys.length; i += step) {
      var v = messages[keys[i]];
      if (typeof v === "string") probes.push([[keys[i]], v]);
      else if (v && typeof v === "object") {
        var leaf = firstLeaf(v, [keys[i]]);
        if (leaf) probes.push(leaf);
      }
    }
    return probes;
  }

  function probesDrifted(g, locale, probes) {
    var current = g.getLocaleMessage(locale);
    for (var i = 0; i < probes.length; i++) {
      var have = at(current, probes[i][0]);
      if (have !== undefined && have !== probes[i][1]) return true;
    }
    return false;
  }

  // Bazı GHL uygulamaları (ör. takvim uygulaması) yalnız önceden derlenmiş mesajları anlar: düz metin olarak
  // verilen Türkçede {ad} yer tutucuları ve "a | b" çoğulları doldurulmaz. Böyle bir örnekte yer tutuculu
  // metinler küçük mesaj fonksiyonlarına çevrilir (vue-i18n mesaj bağlamı: normalize/interpolate/named/plural).
  function compilesStrings(g, locale) {
    try {
      g.mergeLocaleMessage(locale, { __gai_probe__: "a{x}" });
      return g.t("__gai_probe__", { x: "1" }) === "a1";
    } catch (e) {
      return true;
    }
  }
  function toMessageFn(src) {
    var forms = src.indexOf("|") === -1 ? [src] : src.split(/\s*\|\s*/);
    var parsed = forms.map(function (f) {
      var parts = [];
      var re = /\{\s*('(?:[^'\\]|\\.)*'|[A-Za-z0-9_]+)\s*\}/g;
      var last = 0;
      var m;
      while ((m = re.exec(f))) {
        if (m.index > last) parts.push(f.slice(last, m.index));
        parts.push({ p: m[1] });
        last = re.lastIndex;
      }
      if (last < f.length) parts.push(f.slice(last));
      return parts;
    });
    var fn = function (ctx) {
      var build = function (parts) {
        return ctx.normalize(
          parts.map(function (x) {
            if (typeof x === "string") return x;
            if (x.p.charAt(0) === "'") return x.p.slice(1, -1);
            return ctx.interpolate(/^\d+$/.test(x.p) ? ctx.list(+x.p) : ctx.named(x.p));
          })
        );
      };
      return parsed.length > 1 ? ctx.plural(parsed.map(build)) : build(parsed[0]);
    };
    fn.source = src;
    return fn;
  }
  function toFnMessages(o) {
    var out = {};
    for (var k in o) {
      var v = o[k];
      if (typeof v === "string") out[k] = /[{|]/.test(v) ? toMessageFn(v) : v;
      else if (v && typeof v === "object") out[k] = toFnMessages(v);
      else out[k] = v;
    }
    return out;
  }

  // Bazı uygulamalarda (ör. otomasyon) CRM içinde dil "en_US" olur ama metinler yedek dil "en" altında durur;
  // geçerli dil boşsa eşleştirme yedek dildeki metinlerle yapılır (Türkçe yine geçerli dile yazılır, önce o okunur).
  function localeMessages(g, locale) {
    var msgs = g.getLocaleMessage(locale);
    if (msgs && Object.keys(msgs).length) return msgs;
    var fb = g.fallbackLocale && (g.fallbackLocale.value !== undefined ? g.fallbackLocale.value : g.fallbackLocale);
    var list = typeof fb === "string" ? [fb] : Array.isArray(fb) ? fb : [];
    list.push("en", "en-US", "en_US");
    for (var i = 0; i < list.length; i++) {
      if (list[i] === locale) continue;
      var m = g.getLocaleMessage(list[i]);
      if (m && Object.keys(m).length) return m;
    }
    return msgs || {};
  }

  // vue-i18n 9 (Vue 3) dili ref içinde tutar; vue-i18n 8 (Vue 2, ör. Üyelikler/kurs oluşturucu) düz metin.
  function localeOf(g) {
    var l = g.locale;
    return l && typeof l === "object" ? l.value : l;
  }

  function patchInstance(rootEl, g) {
    var locale = localeOf(g);
    if (!isEnglish(locale)) return; // kullanıcı GHL'de başka bir dil seçmiş
    var entry = g.__gaiTr || pickCatalog(rootEl, localeMessages(g, locale));
    if (!entry) return;
    if (!g.__gaiTr) {
      if (!compilesStrings(g, locale)) entry = { keys: entry.keys, messages: toFnMessages(entry.messages) };
      g.__gaiTr = entry;
      entry.probes = entry.probes || makeProbes(entry.messages);
      // GHL bu kataloğa sonradan İngilizce eklerse (alt uygulama yüklenince) Türkçeyi yeniden uygula.
      var origMerge = g.mergeLocaleMessage;
      var origSet = g.setLocaleMessage;
      var applying = false;
      g.__gaiReapply = function (loc, part) {
        if (applying || !isEnglish(loc)) return;
        applying = true;
        try {
          origMerge.call(g, loc, part || entry.messages);
        } finally {
          applying = false;
        }
      };
      g.mergeLocaleMessage = function (loc, msgs) {
        var r = origMerge.apply(g, arguments);
        // Yalnız GHL'in az önce eklediği bölümlerin Türkçesini yeniden yaz (tüm kataloğu değil — büyük katalogda hızlı kalır).
        if (!applying) {
          var part = null;
          if (msgs && typeof msgs === "object") {
            for (var k in msgs) {
              if (Object.prototype.hasOwnProperty.call(entry.messages, k)) (part = part || {})[k] = entry.messages[k];
            }
          }
          if (part) g.__gaiReapply(loc, part);
        }
        return r;
      };
      g.setLocaleMessage = function (loc) {
        var r = origSet.apply(g, arguments);
        if (!applying) g.__gaiReapply(loc);
        return r;
      };
    }
    if (!patched || !patched.has(g) || probesDrifted(g, locale, entry.probes)) {
      g.__gaiReapply(locale);
      if (patched) patched.add(g);
    }
  }

  // Kodda birleştirilen birkaç ifade (sayı + çoğul ad, "Ekle" + ad): yalnız bu öğelerde düzeltilir.
  var SINGULAR = { "fırsatlar": "fırsat", "kişiler": "kişi", "şirketler": "şirket" };
  var DOM_FIXES = [
    {
      sel: ".pipeline-ribbon .count",
      re: /^(\s*\d+\s+)(fırsatlar|kişiler|şirketler)(\s*)$/i,
      to: function (m, num, word, tail) {
        return num + (SINGULAR[word.toLowerCase()] || word) + tail;
      },
    },
    { sel: "#add-record-btn .hr-button__content", re: /^(\s*)Ekle\s+(\S.*?)(\s*)$/, to: "$1Yeni $2$3" },
  ];

  function fixTextIn(el, re, to) {
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var n;
    while ((n = w.nextNode())) {
      var t = n.textContent;
      if (re.test(t)) {
        var r = t.replace(re, to);
        if (r !== t) n.textContent = r;
      }
    }
  }

  // Sunucudan gelen sabit etiketler (ör. sol menüde ve üst menüde "Contacts"): yalnız menülerde,
  // tam eşleşme — müşteri verisine dokunmaz.
  /* ---------- Tarih seçici (HighRise UI): ay ve gün adları — yalnız .hr-date-panel içinde ---------- */
  var MONTHS_TR = { jan: "Ocak", feb: "Şubat", mar: "Mart", apr: "Nisan", may: "Mayıs", jun: "Haziran", jul: "Temmuz", aug: "Ağustos", sep: "Eylül", oct: "Ekim", nov: "Kasım", dec: "Aralık" };
  var MONTH_RE = /^(\s*)(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?(\s*)$/;
  var MONTH_YEAR_RE = /^(\s*)(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\.?[\s\u00a0]+(\d{4})(\s*)$/;
  // İngilizce "Sa" = Cumartesi, Türkçe "Sa" = Salı → çevrilen hücrenin özgün adı data-gai-en'de tutulur (çift çeviri olmaz).
  var DAYS_TR = { Su: "Pz", Mo: "Pt", Tu: "Sa", We: "Ça", Th: "Pe", Fr: "Cu", Sa: "Ct", Sun: "Paz", Mon: "Pzt", Tue: "Sal", Wed: "Çar", Thu: "Per", Fri: "Cum", Sat: "Cmt" };
  function fixDatePanels() {
    var panels = document.querySelectorAll(".hr-date-panel");
    for (var i = 0; i < panels.length; i++) {
      var days = panels[i].querySelectorAll(".hr-date-panel-weekdays__day");
      for (var d = 0; d < days.length; d++) {
        var el = days[d];
        var t = el.textContent.trim();
        var orig = el.getAttribute("data-gai-en");
        if (orig && DAYS_TR[orig] === t) continue; // zaten Türkçe
        if (Object.prototype.hasOwnProperty.call(DAYS_TR, t)) {
          el.setAttribute("data-gai-en", t);
          el.textContent = DAYS_TR[t];
        }
      }
      fixTextIn(panels[i], MONTH_YEAR_RE, function (m, a, mon, year, b) {
        return a + MONTHS_TR[mon.toLowerCase()] + " " + year + b;
      });
      fixTextIn(panels[i], MONTH_RE, function (m, a, mon, b) {
        return a + MONTHS_TR[mon.toLowerCase()] + b;
      });
    }
  }

  /* ---------- Tarih metinleri: "Sep 28 – Oct 4, 2026", "Oct 3, 2026", "19 Jun 2026, 12:05 AM" (metnin tamamı) ---------- */
  var MON_TR = { jan: "Oca", feb: "Şub", mar: "Mar", apr: "Nis", may: "May", jun: "Haz", jul: "Tem", aug: "Ağu", sep: "Eyl", oct: "Eki", nov: "Kas", dec: "Ara" };
  function ms(m) {
    var k = m.slice(0, 3).toLowerCase();
    return m.replace(".", "").length > 3 ? MONTHS_TR[k] : MON_TR[k]; // "September" → "Eylül", "Sep" → "Eyl"
  }
  // Yalnız gerçek ay adları (kısa/uzun) — "Marketing 2", "Decimal 3" gibi adlar tarih sanılmasın.
  var M = "(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?";
  var DATE_RULES = [
    [new RegExp("^" + M + " (\\d{1,2}) [–-] " + M + " (\\d{1,2}), (\\d{4})$"), function (x, m1, d1, m2, d2, y) {
      return d1 + " " + ms(m1) + " – " + d2 + " " + ms(m2) + " " + y;
    }],
    [new RegExp("^" + M + " (\\d{1,2}) [–-] (\\d{1,2}), (\\d{4})$"), function (x, m1, d1, d2, y) {
      return d1 + " – " + d2 + " " + ms(m1) + " " + y;
    }],
    [new RegExp("^" + M + " (\\d{1,2}), (\\d{4}) [–-] " + M + " (\\d{1,2}), (\\d{4})$"), function (x, m1, d1, y1, m2, d2, y2) {
      return d1 + " " + ms(m1) + " " + y1 + " – " + d2 + " " + ms(m2) + " " + y2;
    }],
    [new RegExp("^" + M + " (\\d{1,2}),? (\\d{4}),? (\\d{1,2}):(\\d{2}) ?(AM|PM|am|pm)$"), function (x, m1, d, y, h, mm, ap) {
      return d + " " + ms(m1) + " " + y + ", " + to24(h, mm, ap); // "Jun 02 2026, 2:50 PM" → "02 Haz 2026, 14:50"
    }],
    // Önünde Türkçe etiket, arkasında saat dilimi olabilir: "Oluşturulma tarihi: Oct 3, 2026 12:36 PM (GMT +03)"
    [new RegExp("^([^:]{1,40}: )?" + M + " (\\d{1,2}),? (\\d{4}),? (\\d{1,2}):(\\d{2}) ?(AM|PM|am|pm)( \\((?:GMT|UTC) ?[+-]?\\d{1,2}(?::?\\d{2})?\\))?$"), function (x, pre, m1, d, y, h, mm, ap, tz) {
      return (pre || "") + d + " " + ms(m1) + " " + y + " " + to24(h, mm, ap) + (tz || "");
    }],
    // "Oct 1 at 04:40 PM", "Oct 1, 2026 at 4:40 PM" (ürün/sipariş listeleri) → "1 Eki 16:40", "1 Eki 2026 16:40"
    [new RegExp("^" + M + " (\\d{1,2})(?:,? (\\d{4}))? at (\\d{1,2}):(\\d{2}) ?(AM|PM|am|pm)$"), function (x, m1, d, y, h, mm, ap) {
      return d + " " + ms(m1) + (y ? " " + y : "") + " " + to24(h, mm, ap);
    }],
    // "Today at 4:40 PM" / "Yesterday at 9:05 AM" / "Tomorrow at …"
    [/^(Today|Yesterday|Tomorrow) at (\d{1,2}):(\d{2}) ?(AM|PM|am|pm)$/, function (x, w, h, mm, ap) {
      return { Today: "Bugün", Yesterday: "Dün", Tomorrow: "Yarın" }[w] + " " + to24(h, mm, ap);
    }],
    [new RegExp("^" + M + " (\\d{1,2}) (\\d{4})$"), function (x, m1, d, y) {
      return d + " " + ms(m1) + " " + y;
    }],
    [new RegExp("^" + M + " (\\d{1,2}), (\\d{4}|20XX)$"), function (x, m1, d, y) {
      return d + " " + ms(m1) + " " + y;
    }],
    [new RegExp("^" + M + " (\\d{1,2})$"), function (x, m1, d) {
      return d + " " + ms(m1);
    }],
    [new RegExp("^(Created on: )?(\\d{1,2}) " + M + " (\\d{4})(,? .*)?$"), function (x, pre, d, m1, y, rest) {
      // "Created on: 24 Jun 2026, 9:32 PM (GMT +03)" → "Oluşturulma: 24 Haz 2026, 21:32 (GMT +03)"
      rest = (rest || "").replace(/(\d{1,2}):(\d{2}) ?(AM|PM|am|pm)\b/, function (z, h, mm, ap) {
        return to24(h, mm, ap);
      });
      return (pre ? "Oluşturulma: " : "") + d + " " + ms(m1) + " " + y + rest;
    }],
    [new RegExp("^" + M + " (\\d{4})$"), function (x, m1, y) {
      return MONTHS_TR[m1.slice(0, 3).toLowerCase()] + " " + y;
    }],
  ];
  // Tek başına duran saatler Türkiye'deki gibi 24 saat biçimine çevrilir: "03:12 PM" → "15:12",
  // "9:00 AM - 5:00 PM" → "09:00 - 17:00".
  var TIME_RE = /^(\d{1,2}):(\d{2}) ?(AM|PM|am|pm)$/;
  var TIME_RANGE_RE = /^(\d{1,2}):(\d{2}) ?(AM|PM|am|pm) ?[-–] ?(\d{1,2}):(\d{2}) ?(AM|PM|am|pm)$/;
  function to24(h, mm, ap) {
    var hh = parseInt(h, 10) % 12;
    if (/^p/i.test(ap)) hh += 12;
    return (hh < 10 ? "0" : "") + hh + ":" + mm;
  }
  function dateLookup(core) {
    for (var i = 0; i < DATE_RULES.length; i++) if (DATE_RULES[i][0].test(core)) return core.replace(DATE_RULES[i][0], DATE_RULES[i][1]);
    var m = core.match(TIME_RE);
    if (m) return to24(m[1], m[2], m[3]);
    m = core.match(TIME_RANGE_RE);
    if (m) return to24(m[1], m[2], m[3]) + " - " + to24(m[4], m[5], m[6]);
    return null;
  }

  /* ---------- Takvim görünümü (FullCalendar, .fc): gün başlıkları ve saat etiketleri ---------- */
  var DAY3_TR = { Mon: "Pzt", Tue: "Sal", Wed: "Çar", Thu: "Per", Fri: "Cum", Sat: "Cmt", Sun: "Paz" };
  var DAYFULL_TR = { Monday: "Pazartesi", Tuesday: "Salı", Wednesday: "Çarşamba", Thursday: "Perşembe", Friday: "Cuma", Saturday: "Cumartesi", Sunday: "Pazar" };
  var FC_DAYNUM_RE = /^(\s*)(\d{1,2}) (Mon|Tue|Wed|Thu|Fri|Sat|Sun)(\s*)$/;
  var FC_DAY_RE = /^(\s*)(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(?: (\d{1,2}\/\d{1,2}))?(\s*)$/;
  var FC_DAYFULL_RE = /^(\s*)(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)(\s*)$/;
  var FC_HOUR_RE = /^(\s*)(\d{1,2})(?::(\d{2}))? ?(AM|PM|am|pm|a|p)(\s*)$/;
  function fixCalendars() {
    var cals = document.querySelectorAll(".fc");
    for (var i = 0; i < cals.length; i++) {
      fixTextIn(cals[i], FC_DAYNUM_RE, function (x, a, d, day, b) {
        return a + d + " " + DAY3_TR[day] + b;
      });
      fixTextIn(cals[i], FC_DAY_RE, function (x, a, day, md, b) {
        return a + DAY3_TR[day] + (md ? " " + md : "") + b;
      });
      fixTextIn(cals[i], FC_DAYFULL_RE, function (x, a, day, b) {
        return a + DAYFULL_TR[day] + b;
      });
      fixTextIn(cals[i], FC_HOUR_RE, function (x, a, h, mm, ap, b) {
        var hh = parseInt(h, 10) % 12;
        if (/^p/i.test(ap)) hh += 12;
        return a + (hh < 10 ? "0" : "") + hh + ":" + (mm || "00") + b;
      });
      fixTextIn(cals[i], /^(\s*)all-day(\s*)$/, "$1tüm gün$2");
    }
  }

  function translateDom() {
    var dict = catalog.dom;
    var roots = document.querySelectorAll("#sidebar-v2, nav, [role=navigation], header.hl_header");
    for (var i = 0; dict && i < roots.length; i++) {
      var w = document.createTreeWalker(roots[i], NodeFilter.SHOW_TEXT);
      var n;
      while ((n = w.nextNode())) {
        var t = n.textContent;
        var core = t.trim();
        if (core && Object.prototype.hasOwnProperty.call(dict, core)) n.textContent = t.replace(core, dict[core]);
      }
    }
    for (var f = 0; f < DOM_FIXES.length; f++) {
      var els = document.querySelectorAll(DOM_FIXES[f].sel);
      for (var e = 0; e < els.length; e++) fixTextIn(els[e], DOM_FIXES[f].re, DOM_FIXES[f].to);
    }
    fixDatePanels();
    fixCalendars();
  }

  function scanCatalog() {
    if (!catalog) return;
    try {
      // Çerçevede gövdenin doğrudan çocukları da: Vue 2 kök bileşeni #app'i kendi öğesiyle değiştirir (id taşımayabilir).
      var els = document.querySelectorAll(FRAME ? "#app, [data-v-app], body > *" : "#app, [data-v-app]");
      for (var i = 0; i < els.length; i++) {
        // Vue 2 + vue-i18n 8: kök bileşenin $i18n'i (Üyelikler / kurs oluşturucu çerçevesi).
        var vm = !els[i].__vue_app__ && els[i].__vue__;
        var g2 = vm && vm.$root && vm.$root.$i18n;
        if (g2 && typeof g2.mergeLocaleMessage === "function" && typeof g2.getLocaleMessage === "function") {
          patchInstance(els[i], g2);
          continue;
        }
        var app = els[i].__vue_app__;
        if (!app || !app._context) continue;
        var prov = app._context.provides;
        var syms = Object.getOwnPropertySymbols(prov);
        for (var j = 0; j < syms.length; j++) {
          var v = prov[syms[j]];
          if (v && v.global && typeof v.global.mergeLocaleMessage === "function" && typeof v.global.getLocaleMessage === "function") {
            patchInstance(els[i], v.global);
            // Hız ölçümü: Türkçenin sayfaya ilk uygulandığı an (performance.getEntriesByName("gai-crm-tr")).
            if (!window.__gaiTrMarked) {
              window.__gaiTrMarked = true;
              try {
                performance.mark("gai-crm-tr");
              } catch (e) {}
            }
            if (huntActive && !v.global.__gaiTr) huntInstance(els[i], v.global);
            break;
          }
        }
      }
      // Oluşturucu çerçevelerinde (form/anket/test) sayfa sözlüğü kapalı (noDom): tuvaldeki önizleme kişinin kendi
      // içeriğidir; yalnız uygulamanın kendi metin kataloğu çevrilir (kaydedilen içerik önizlemeyle aynı kalsın).
      if (catalog.noDom) {
        // İzin verilen arayüz alanlarında (ör. öğe paleti: uygulama adları açılışta bir kez hesaplıyor) sözlük uygulanır.
        if (catalog.domOnly && catalog.text && !textPassDone) {
          textPassDone = true;
          trScoped(document.body, catalog.text);
        }
        return;
      }
      translateDom();
      if (!textPassDone && catalog.text) {
        textPassDone = true;
        trTree(document.body, catalog.text); // ilk tam geçiş; sonrası değişen düğümlerle (gözlemci)
      }
    } catch (e) {}
  }

  /* ---------- Çeviri avı (gizli bakım modu): ?gai_hunt=1 açar, ?gai_hunt=0 kapatır ----------
   * Türkçe açıkken ekranda İngilizce kalan arayüz metinlerini ve hiç eşleşmeyen i18n kataloglarını
   * yalnız bu tarayıcıda (localStorage) biriktirir; hiçbir yere gönderilmez. Sol alttaki rozetten kopyalanır.
   * Kişi/mesaj verisi toplamamak için yalnız arayüz öğelerine bakılır (düğme, sekme, başlık, etiket,
   * tablo başlığı, menü, yer tutucu…); tablo gövdesi, mesaj alanları ve yazı alanları hariç. */
  var HUNT_KEY = "gai_crm_hunt";
  var HUNT_LOG = "gai_crm_hunt_log";
  var huntActive = (function () {
    if (FRAME) return false;
    try {
      var m = location.search.match(/[?&]gai_hunt=(0|1)(?:&|$)/);
      if (m) localStorage.setItem(HUNT_KEY, m[1]);
      return localStorage.getItem(HUNT_KEY) === "1";
    } catch (e) {
      return false;
    }
  })();
  var hunt = null;
  var huntLast = 0;
  var HUNT_UI = "button,[role=button],[role=tab],[role=menuitem],[role=option],label,th,h1,h2,h3,h4,h5,legend,summary," +
    "[class*=title],[class*=header],[class*=label],[class*=empty],[class*=tab],[class*=menu],[class*=tooltip],[class*=badge],[class*=chip]";
  var HUNT_SKIP = "tbody,textarea,input,[contenteditable],[class*=message],[class*=Message],[class*=conversation-body],[class*=email-body],#__gai_lang_toggle,#__gai_hunt";
  var HUNT_EN = /\b(the|your|you|to|for|with|and|of|is|are|this|that|no|not|add|new|create|edit|delete|save|cancel|search|filter|sort|view|show|hide|select|all|none|more|settings|contacts?|opportunit\w*|pipelines?|calendars?|appointments?|conversations?|messages?|payments?|invoices?|products?|emails?|reports?|import|export|status|actions?|name|phone|date|time|today|week|month|total|open|won|lost|tags?|owner|assigned|due|tasks?|notes?|loading|learn|manage|connect|enable|disable|update|upload|download|next|back|close|done|apply|reset|clear|start|end|type|details?|overview|list|users?|team|price|amount|source|created|updated|last|first|group|duration|followers?|unassigned|groups?|blocked|slots?|buffer)\b/i;
  function huntData() {
    if (hunt) return hunt;
    try {
      hunt = JSON.parse(localStorage.getItem(HUNT_LOG) || "null");
    } catch (e) {}
    hunt = hunt && hunt.s ? hunt : { s: {}, i: {} };
    return hunt;
  }
  function huntSave() {
    try {
      localStorage.setItem(HUNT_LOG, JSON.stringify(hunt));
    } catch (e) {}
  }
  function huntAdd(t, kind) {
    t = (t || "").replace(/\s+/g, " ").trim();
    if (!t || t.length > 100 || /[çğıöşüÇĞİÖŞÜ]/.test(t) || !HUNT_EN.test(t) || /@|https?:/.test(t)) return false;
    var d = huntData();
    if (d.s[t]) return false;
    d.s[t] = { k: kind, p: location.pathname.replace(/\/location\/[A-Za-z0-9]+/, "/location/~").slice(0, 80) };
    return true;
  }
  function huntInstance(rootEl, g) {
    var loc = localeOf(g);
    if (!isEnglish(loc)) return;
    var msgs = localeMessages(g, loc);
    var keys = Object.keys(msgs);
    if (!keys.length) return;
    var sig = keys.slice(0, 6).join(",");
    var d = huntData();
    if (d.i[sig]) return;
    d.i[sig] = { n: keys.length, root: (rootEl.id || String(rootEl.className || "")).slice(0, 40), p: location.pathname.replace(/\/location\/[A-Za-z0-9]+/, "/location/~").slice(0, 80) };
    huntSave();
    huntBadge();
  }
  function huntScan() {
    var now = Date.now();
    if (now - huntLast < 1500) return;
    huntLast = now;
    if (!document.getElementById("__gai_hunt")) huntBadge();
    var added = false;
    var els = document.querySelectorAll(HUNT_UI);
    for (var i = 0; i < els.length && i < 4000; i++) {
      var el = els[i];
      if (el.closest(HUNT_SKIP)) continue;
      for (var c = el.firstChild; c; c = c.nextSibling) if (c.nodeType === 3 && huntAdd(c.nodeValue, "text")) added = true;
      if (el.children.length === 0 && huntAdd(el.textContent, "text")) added = true;
    }
    var attrs = document.querySelectorAll("[placeholder],[title],[aria-label]");
    for (var a = 0; a < attrs.length && a < 4000; a++) {
      if (attrs[a].closest(HUNT_SKIP.replace("textarea,input,", ""))) continue;
      for (var k = 0; k < ATTRS.length; k++) if (huntAdd(attrs[a].getAttribute(ATTRS[k]), ATTRS[k])) added = true;
    }
    if (added) {
      huntSave();
      huntBadge();
    }
  }
  function huntBadge() {
    if (!document.body) return;
    var d = huntData();
    var el = document.getElementById("__gai_hunt");
    if (!el) {
      el = document.createElement("div");
      el.id = "__gai_hunt";
      el.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:2147483000;background:#101828;color:#fff;border-radius:10px;" +
        "padding:6px 10px;font:600 11px/1.4 Inter,system-ui,sans-serif;display:flex;gap:8px;align-items:center;box-shadow:0 4px 12px rgba(0,0,0,.25)";
      el.innerHTML = '<span data-c></span><button data-a="copy" style="all:unset;cursor:pointer;color:#84caff">Kopyala</button>' +
        '<button data-a="clear" style="all:unset;cursor:pointer;color:#fda29b">Temizle</button>';
      el.addEventListener("click", function (e) {
        var a = e.target && e.target.getAttribute && e.target.getAttribute("data-a");
        if (a === "copy") {
          try {
            navigator.clipboard.writeText(JSON.stringify(huntData(), null, 1));
          } catch (x) {}
        } else if (a === "clear") {
          hunt = { s: {}, i: {} };
          huntSave();
          huntBadge();
        }
      });
      document.body.appendChild(el);
    }
    el.querySelector("[data-c]").textContent = "Çeviri avı: " + Object.keys(d.s).length + " metin · " + Object.keys(d.i).length + " katalog";
  }

  /* ---------- Sayfa sözlüğü: katalogda olmayan, GHL kodunda sabit yazılı metinler ---------- */
  // Yalnız metnin TAMAMI sözlükteki bir ifadeyle birebir aynıysa çevrilir → kişi/mesaj verisine dokunulmaz.
  var textPassDone = false;
  // Kişinin kendi verdiği adlar (web sitesi sayfası, satış hunisi adımı) sözlükte bir ifadeyle aynı olsa da çevrilmez
  // (ör. "Home" adlı sayfa "Ana sayfa" olmasın).
  var USER_NAMES = "#website-header h6,#step-container p,#funnel-step-details span.truncate";
  var SKIP_SEL = "script,style,textarea,code,pre,[contenteditable],[contenteditable] *," + USER_NAMES;
  var ATTRS = ["placeholder", "title", "aria-label"];
  // Sayı içeren kalıplar ("1 - 10 of 50", "Page 2 of 5"): katalogdaki [desen, karşılık] kuralları.
  var RULES = null;
  function rules() {
    if (RULES) return RULES;
    RULES = [];
    var src = (catalog && catalog.textRules) || [];
    for (var i = 0; i < src.length; i++) {
      try {
        RULES.push([new RegExp(src[i][0]), src[i][1]]);
      } catch (e) {}
    }
    return RULES;
  }
  // GHL'in "her kelimenin ilk harfini büyüt" işlevi Türkçe harfleri kelime sınırı sanıyor:
  // "kişiler" → "KişIler", "açıklama" → "AçıKlama". Küçük Türkçe harften hemen sonra gelen tek büyük
  // ASCII harfi geri küçültür (kısaltmalara dokunmaz: arkasından yine büyük harf geliyorsa atlar).
  // Büyük Türkçe harften sonra da olur: "Şirket" → "ŞIrket" — yalnız ardından küçük harf geliyorsa (ÜRÜN gibi tamamı
  // büyük kelimelere dokunulmaz).
  var CAPS_BUG = /([çğıöşü])([A-Z])(?![A-ZÇĞİÖŞÜ])|([ÇĞŞÖÜ])([A-Z])(?=[a-zçğıöşü])/g;
  function fixCaps(s) {
    return s.replace(CAPS_BUG, function (m, a, b, c, d) {
      return a ? a + b.toLowerCase() : c + d.toLowerCase();
    });
  }
  // Sonuç önbelleği: listelerde aynı metin (sütun adları, durumlar) tekrar tekrar çizilir; her metin sayfa başına bir kez
  // aranır. Sayfa (adres) değişince ya da 5.000 kaydı geçince boşaltılır (sayfa sözlüğü adrese bağlı).
  var LCACHE = typeof Map === "function" ? new Map() : null;
  var lcachePath = null;
  function lookup(core, dict, attr) {
    if (!LCACHE) return lookupUncached(core, dict, attr);
    var path = location.pathname;
    if (path !== lcachePath || LCACHE.size > 5000) {
      LCACHE.clear();
      lcachePath = path;
    }
    var ck = (attr ? "\u0001" : "") + core;
    var hit = LCACHE.get(ck);
    if (hit !== undefined) return hit;
    var res = lookupUncached(core, dict, attr);
    LCACHE.set(ck, res);
    return res;
  }
  function lookupUncached(core, dict, attr) {
    var fixed = fixCaps(core);
    if (fixed !== core) {
      var r = lookupExact(fixed, dict, attr);
      return r !== null ? r : fixed;
    }
    var r2 = lookupExact(core, dict, attr);
    // Satır sonu / çift boşluk içeren düğüm ("Completion Rate: 0%\n  1 Enrollment") tek boşlukla yeniden denenir.
    if (r2 === null && /\s\s|[\n\t\u00a0]/.test(core)) {
      var flat = core.replace(/\s+/g, " ");
      if (flat !== core) r2 = lookupExact(flat, dict, attr);
    }
    return r2;
  }
  // Yalnız belirli bir sayfada geçerli sözlük (catalog.textPages: { "/settings/labs": {...} }). Sunucudan gelen
  // uzun açıklamalar kalın yazı vb. ile parçalara bölünür; "From" gibi kısa parçalar başka ekranlarda farklı
  // anlama gelir, o yüzden genel sözlüğe değil sayfanın kendi sözlüğüne yazılır.
  var pageDictPath = null;
  var pageDictCache = null;
  function pageDict() {
    var pages = catalog && catalog.textPages;
    if (!pages) return null;
    var path = location.pathname;
    if (path === pageDictPath) return pageDictCache;
    pageDictPath = path;
    pageDictCache = null;
    for (var key in pages) {
      var i = path.indexOf(key);
      if (i >= 0 && (i + key.length === path.length || path.charAt(i + key.length) === "/")) {
        pageDictCache = pages[key];
        break;
      }
    }
    return pageDictCache;
  }
  /* Kalıplar: değişken içeren metinler ("{count} seçildi", "{objectLabel} Ayrıntıları"). Kataloğuna ulaşamadığımız GHL
   * modüllerinde (kişi sayfasının sağ paneli, contacts-highrise) ve Türkçe cümleye İngilizce nesne adı yerleşen yerlerde
   * ("İlişkili Company yok") metin ekrandaki hâliyle kalıba göre çevrilir. Her kalıp en ayırt edici kelimesiyle
   * dizinlenir; bir metin yalnız içindeki kelimelerin kalıplarıyla denenir. Nesne adı yerindeki değer (Contact, Company…)
   * Türkçeleşir. catalog.textTpl: [[desen, karşılık ($1…), dizin kelimesi, nesne adı grupları]] */
  var OBJ_TR = {
    Contact: "Kişi", Contacts: "Kişiler", Company: "Şirket", Companies: "Şirketler", Opportunity: "Fırsat", Opportunities: "Fırsatlar", Task: "Görev", Tasks: "Görevler",
    contact: "kişi", contacts: "kişiler", company: "şirket", companies: "şirketler", opportunity: "fırsat", opportunities: "fırsatlar", task: "görev", tasks: "görevler",
  };
  var OBJ_COUNT_RE = /^(Contacts?|Compan(?:y|ies)|Opportunit(?:y|ies)|Tasks?) \((\d+)\)$/;
  var TPL = null;
  function tplIndex() {
    if (TPL) return TPL;
    TPL = {};
    var src = (catalog && catalog.textTpl) || [];
    for (var i = 0; i < src.length; i++) {
      try {
        (TPL[src[i][2]] = TPL[src[i][2]] || []).push({ re: new RegExp(src[i][0]), to: src[i][1], obj: src[i][3] || [], attr: !!src[i][4] });
      } catch (e) {}
    }
    return TPL;
  }
  var WORD_RE = /[A-Za-zÇĞİÖŞÜçğıöşü]{3,}/g;
  // attr: yalnız ipucu/yer tutucu metinlerinde kullanılan kalıplar (5. alan) — "Call {name}" gibi kısa kalıplar ekrandaki
  // kişi verisine ("Call Completed" aşama adı) uymasın.
  function tplLookup(core, attr) {
    var oc = core.match(OBJ_COUNT_RE);
    if (oc) return OBJ_TR[oc[1]] + " (" + oc[2] + ")";
    if (!catalog || !catalog.textTpl || core.length > 220) return null;
    var idx = tplIndex();
    var words = core.match(WORD_RE);
    if (!words) return null;
    var seen = {};
    for (var w = 0; w < words.length; w++) {
      var k = words[w].toLowerCase();
      if (seen[k]) continue;
      seen[k] = 1;
      var list = idx[k];
      if (!list) continue;
      for (var j = 0; j < list.length; j++) {
        var t = list[j];
        if (t.attr && !attr) continue;
        var m = t.re.exec(core);
        if (!m) continue;
        return t.to.replace(/\$(\d+)/g, function (x, n) {
          var v = m[+n] || "";
          return t.obj.indexOf(+n) !== -1 && OBJ_TR[v] ? OBJ_TR[v] : v;
        });
      }
    }
    return null;
  }
  function lookupExact(core, dict, attr) {
    var pd = pageDict();
    if (pd && Object.prototype.hasOwnProperty.call(pd, core)) return pd[core];
    if (Object.prototype.hasOwnProperty.call(dict, core)) return dict[core];
    var dt = dateLookup(core);
    if (dt !== null) return dt;
    var rr = rules();
    for (var i = 0; i < rr.length; i++) {
      if (!rr[i][0].test(core)) continue;
      // Bir kez daha: iç içe kalıplar ("Last updated: 9 minutes ago" → "Son güncelleme: 9 dakika önce")
      var out = core.replace(rr[i][0], rr[i][1]);
      for (var k = 0; k < rr.length; k++) if (k !== i && rr[k][0].test(out)) return out.replace(rr[k][0], rr[k][1]);
      return out;
    }
    return tplLookup(core, attr);
  }
  /* Para biçimi: GHL tutarları İngilizce biçimde yazıyor ("TL2,546.00", grafik ekseninde "TL0.2") → Türkçe biçim
   * ("2.546,00 TL", "0,2 TL"). Yalnız "TL" ile hemen arkasından gelen sayı (GHL'in para biçimi); "TL9.999" gibi zaten
   * Türkçe binlik ayraçlı tutarın yalnız birimi sona alınır. */
  var MONEY_RE = /(^|[\s(])(-?)TL ?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)([KMB]?)(?=$|[\s),])/g;
  // Yeni hesaplarda GHL "₺" simgesi kullanıyor: simge başta kalır, yalnız ayraçlar değişir ("₺4,549.00" → "₺4.549,00").
  // Kısaltma da Türkçe: "₺3.93K" → "₺3,93 B" (bin), M → Mn, B → Mr.
  var LIRA_RE = /(^|[\s(])(-?)₺ ?(\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+(?:\.\d+)?)([KMB]?)(?=$|[\s),])/g;
  var SHORT_TR = { K: " B", M: " Mn", B: " Mr" };
  function trAmount(num, unit) {
    return unit ? num.replace(/,/g, "").replace(".", ",") + SHORT_TR[unit] : trNum(num);
  }
  function trNum(num) {
    var m = num.match(/^(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?$/);
    if (!m) return num;
    if (m[2] && m[2].length === 3 && m[1].indexOf(",") === -1 && m[1] !== "0") return num; // "9.999": binlik ayraç
    return m[1].replace(/,/g, ".") + (m[2] ? "," + m[2] : "");
  }
  // Yüzde de Türkçe biçimde: "33.33%" → "%33,33", "+38%" → "+%38".
  var PCT_RE = /(^|[\s(+-])(\d+(?:\.\d+)?)%(?=$|[\s),;:]|\.(?!\d))/g;
  function fixMoney(s) {
    if (s.indexOf("TL") !== -1)
      s = s.replace(MONEY_RE, function (x, pre, sign, num, unit) {
        return pre + sign + trAmount(num, unit) + " TL";
      });
    if (s.indexOf("₺") !== -1)
      s = s.replace(LIRA_RE, function (x, pre, sign, num, unit) {
        if (/^0,/.test(num)) return x; // "₺0,125": zaten Türkçe ondalık
        return pre + sign + "₺" + trAmount(num, unit);
      });
    if (s.indexOf("%") !== -1)
      s = s.replace(PCT_RE, function (x, pre, num) {
        return pre + "%" + num.replace(".", ",");
      });
    return s;
  }
  function trText(n, dict) {
    var t = n.nodeValue;
    if (!t) return;
    var core = t.trim();
    if (!core) return;
    if (core.length > 160) {
      // Uzun paragraflar yalnız birebir eşleşmeyle çevrilir: sayfanın kendi sözlüğü (ör. Laboratuvar açıklamaları) ya da
      // genel sözlük/yedek (ör. kişi silme uyarısı; uygulama dil nesnesine dışarıdan erişilemiyor).
      var pd = pageDict();
      if (!(pd && Object.prototype.hasOwnProperty.call(pd, core)) && !(core.length <= 600 && Object.prototype.hasOwnProperty.call(dict, core))) return;
    }
    var tr = lookup(core, dict);
    tr = fixMoney(tr === null ? core : tr);
    if (tr === core) return;
    var p = n.parentElement;
    if (!p || p.closest(SKIP_SEL)) return;
    n.nodeValue = t.replace(core, function () {
      return tr;
    });
  }
  function trAttrs(el, dict) {
    if (!el.getAttribute) return;
    for (var i = 0; i < ATTRS.length; i++) {
      var v = el.getAttribute(ATTRS[i]);
      var core = v && v.trim();
      if (!core || core.length > 160) continue;
      var tr = lookup(core, dict, true);
      tr = fixMoney(tr === null ? core : tr);
      if (tr !== core)
        el.setAttribute(
          ATTRS[i],
          v.replace(core, function () {
            return tr;
          })
        );
    }
  }
  // Yalnız catalog.domOnly seçicisine uyan alanların içinde çevir (oluşturucularda tuval kişinin içeriği).
  function trScoped(node, dict) {
    var sel = catalog && catalog.domOnly;
    var el = node && (node.nodeType === 1 ? node : node.parentElement);
    if (!sel || !el) return;
    try {
      if (el.closest && el.closest(sel)) return trTree(node, dict);
      if (el.querySelectorAll) {
        var rs = el.querySelectorAll(sel);
        for (var i = 0; i < rs.length; i++) trTree(rs[i], dict);
      }
    } catch (e) {}
  }
  function trTree(root, dict) {
    if (!root) return;
    if (root.nodeType === 3) return trText(root, dict);
    if (root.nodeType !== 1 || (root.closest && root.closest(SKIP_SEL))) return;
    trAttrs(root, dict);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    var n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) trText(n, dict);
      else trAttrs(n, dict);
    }
  }

  /* ---------- Çerçeve vekili: GHL'in ayrı sitedeki uygulamaları Türkçe katmanla açılır ----------
   * Örn. takvim ayarlarındaki liste ekranları calendar-app.leadconnectorhq.com'dan iframe ile gelir; oraya betik
   * yüklenemez. Vekil adres (Growtify) aynı uygulamayı yükleyiciyle birlikte sunar. Kullanıcı aynı ekranda kalır:
   * yalnız iframe kaynağı değişir; CRM ile uygulama arasındaki postmate el sıkışması için mesaj adresleri çevrilir.
   * Açma: crm-config.json `frames` (ör. {"https://calendar-app.leadconnectorhq.com": "https://..."}) ya da yalnız
   * bu sekme için sessionStorage `gai_frame_proxy` (deneme). */
  function frameProxyMap() {
    if (FRAME) return nestedProxyMap();
    try {
      var s = sessionStorage.getItem("gai_frame_proxy");
      if (s) return JSON.parse(s);
    } catch (e) {}
    return config.frames || null;
  }
  /* İç içe çerçeve: vekilden açılan bir uygulamanın kendi gömdüğü GHL uygulaması (ör. E-postalar içinde açılan e-posta
   * oluşturucu) aynı yoldan vekile çevrilir. Liste çerçevenin kataloğundan gelir (frames.json "<id>".nested). Bakım /
   * deneme: yalnız bu sekmede, üst pencereden {gaiNested: {...}} mesajıyla (sessionStorage gai_frame_nested; null
   * gönderilirse silinir). Yalnız GHL adresi → Growtify vekil adresi (crm-*.growtify.app) eşlemeleri kabul edilir. */
  var NESTED_FROM = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.(leadconnectorhq\.com|gohighlevel\.com|web\.app)$/;
  var NESTED_TO = /^https:\/\/crm-[a-z0-9-]+\.growtify\.app$/;
  function cleanNested(m) {
    if (!m || typeof m !== "object") return null;
    var out = null;
    for (var o in m) {
      if (NESTED_FROM.test(o) && typeof m[o] === "string" && NESTED_TO.test(m[o])) (out = out || {})[o] = m[o];
    }
    return out;
  }
  function nestedProxyMap() {
    try {
      var s = sessionStorage.getItem("gai_frame_nested");
      if (s) return cleanNested(JSON.parse(s));
    } catch (e) {}
    return cleanNested(catalog && catalog.nested);
  }
  function installFrameProxy(map) {
    if (!map || window.__gaiFrameProxy) return;
    window.__gaiFrameProxy = map;
    var rev = {};
    for (var o in map) rev[map[o]] = o;
    // Güvenlik ağı: vekil adres cevap vermezse ekran GHL'in kendi adresinden (İngilizce) açılır, hiç bozulmaz.
    // Bir kez cevapsız kalan vekil bu sekmede bir daha denenmez.
    var down = {};
    var lastMsg = {};
    for (var o2 in map) {
      (function (px) {
        try {
          fetch(px + "/__gai/health", { cache: "no-store", credentials: "omit" }).then(
            function (r) {
              if (!r.ok) down[px] = true;
            },
            function () {
              down[px] = true;
            }
          );
        } catch (e) {}
      })(map[o2]);
    }
    var sd = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "src");
    /* Önce hazırla: büyük uygulamalar (takvim, ayarlar, e-postalar, oluşturucular…) vekilden açılınca açılış dosyaları
     * GHL'inkinden ayrı iner (1–7 MB). Bu yüzden bir ekran ancak dosyaları bu tarayıcıda hazırsa vekilden (Türkçe) açılır;
     * hazır değilse GHL'in kendi sürümü anında açılır (hiçbir zaman GHL'den yavaş değil) ve dosyalar arka planda, görünmez
     * bir çerçevede (vekilin /__gai/warm sayfası) yalnız iyi bağlantıda, sırayla ve düşük öncelikle hazırlanır.
     * Liste: crm-config.json "warm" (vekil adresleri); iç içe çerçevede listedeki hepsi. Kayıt: localStorage gai_crm_warm. */
    var warmList = {};
    var wl = FRAME ? Object.keys(rev) : config.warm || [];
    for (var w0 = 0; w0 < wl.length; w0++) if (rev[wl[w0]]) warmList[wl[w0]] = true;
    var WARM_KEY = "gai_crm_warm";
    var readWarm = function () {
      try {
        return JSON.parse(localStorage.getItem(WARM_KEY) || "{}") || {};
      } catch (e) {
        return {};
      }
    };
    var warmAge = function (px) {
      var r = readWarm()[px];
      return r && r.t ? Date.now() - r.t : Infinity;
    };
    var isReady = function (px) {
      return !warmList[px] || warmAge(px) <= 30 * 864e5; // dosyalar tarayıcıda 1 yıl kalıyor
    };
    // Hazır değilse de (ilk açılış) kullanılabilir bağlantıda vekilden açılır: çerçevede Growtify yükleme ekranı döner,
    // dosyalar bir kez iner (CEO: ilk yüklemede beklemeye tolerans var, sonra yok). Veri tasarrufu / 2G: GHL sürümü.
    var useProxy = function (px) {
      return !down[px] && (isReady(px) || goodNet());
    };
    var goodNet = function () {
      var c = navigator.connection;
      return !(c && (c.saveData || /2g/.test(c.effectiveType || ""))); // veri tasarrufu ve 2G hariç (3G dahil)
    };
    /* Arka plan hazırlığı kişinin işini YAVAŞLATMAZ (CEO, gizli pencere testi 2026-10-04: yeni tarayıcıda sayfalar çok geç
     * açılıyordu). Yeni tarayıcıda GHL kendi dosyalarını da sıfırdan indiriyor; hazırlık (10 uygulama ≈ 29 MB) girişten 2,5 sn
     * sonra başlayınca bağlantıyı paylaşıyordu. Artık yalnız sayfa sakinken: girişten en az 30 sn sonra, son 8 sn'de sayfa
     * ağdan 20 KB'tan büyük bir şey indirmemişse, tarayıcı boştayken — ve HER uygulamadan önce yeniden. Dokunmatik cihazda ve
     * 4G'den yavaş bağlantıda hiç yapılmaz (o ekran ilk açıldığında yükleme ekranıyla bir kez iner). */
    var heavyAt = Date.now();
    try {
      new PerformanceObserver(function (l) {
        var es = l.getEntries();
        for (var i = 0; i < es.length; i++) if ((es[i].transferSize || 0) > 20000) heavyAt = Date.now();
      }).observe({ type: "resource" });
    } catch (e) {}
    var bootAt = Date.now();
    var warmNet = function () {
      if (!goodNet()) return false;
      var c = navigator.connection;
      if (c && c.effectiveType && c.effectiveType !== "4g") return false;
      try {
        if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) return false;
      } catch (e) {}
      return true;
    };
    var calmWait = false;
    var whenCalm = function (cb) {
      var check = function () {
        var now = Date.now();
        if (now - bootAt >= 30000 && now - heavyAt >= 8000 && document.readyState === "complete") {
          if (window.requestIdleCallback)
            window.requestIdleCallback(
              function () {
                cb();
              },
              { timeout: 4000 }
            );
          else cb();
        } else setTimeout(check, 2000);
      };
      check();
    };
    var warmQueue = [];
    var warming = null;
    var opening = {}; // ilk açılışı süren ekranlar: arka plan hazırlığı aynı dosyaları ayrıca indirmesin
    var warmFailed = {};
    var warmDone = {};
    var warmNext = function () {
      if (warming || calmWait || !warmQueue.length) return;
      calmWait = true;
      whenCalm(function () {
        calmWait = false;
        warmStart();
      });
    };
    var warmStart = function () {
      if (warming || !warmQueue.length) return;
      if (!warmNet()) {
        warmQueue.length = 0; // bu oturumda hazırlık yok
        return;
      }
      var px = warmQueue.shift();
      if (opening[px] || warmAge(px) < 36e5 || down[px] || Date.now() - (warmFailed[px] || 0) < 36e5) return warmStart();
      warming = px;
      var f = document.createElement("iframe");
      f.setAttribute("aria-hidden", "true");
      f.tabIndex = -1;
      f.style.cssText = "position:fixed;left:-10000px;top:0;width:1px;height:1px;border:0;opacity:0;pointer-events:none";
      var tmo;
      var fin = function (ok) {
        if (warming !== px) return;
        clearTimeout(tmo);
        warming = null;
        delete warmDone[px];
        if (!ok) warmFailed[px] = Date.now();
        try {
          f.parentNode && f.parentNode.removeChild(f);
        } catch (e) {}
        setTimeout(warmNext, 1500);
      };
      tmo = setTimeout(function () {
        fin(false);
      }, 180000);
      warmDone[px] = fin;
      sd.set.call(f, px + "/__gai/warm");
      (document.body || document.documentElement).appendChild(f);
    };
    var scheduleWarm = function (px, first) {
      if (warming === px || warmQueue.indexOf(px) !== -1) return;
      if (first) warmQueue.unshift(px);
      else warmQueue.push(px);
      setTimeout(warmNext, 0);
    };
    var warmAll = function () {
      for (var px in warmList) scheduleWarm(px, false);
    };
    setTimeout(warmAll, FRAME ? 2000 : 2500); // girişten hemen sonra (düşük öncelik: GHL'in kendi dosyalarını bekletmez); sıra crm-config "warm" sırası
    // Saatte bir: GHL bir uygulamayı güncellediyse yeni dosyalar kişi ekranı açmadan arka planda iner (sonraki süreçlerde
    // bekleme olmasın). Değişiklik yoksa dosyalar tarayıcı önbelleğinden gelir, ağ kullanılmaz.
    setInterval(warmAll, 36e5);
    var watch = function (frame, orig, px, cold) {
      var restore = function () {
        delete opening[px];
        if (!frame.isConnected) return; // kişi o ekrandan çıktı: vekil bozuk sayılmaz
        down[px] = true;
        sd.set.call(frame, orig);
        // TR düğmesi "yeniden dene" olur (iç içe çerçevede üst pencereye haber verilir).
        window.__gaiFrameFellBack = true;
        try {
          if (FRAME) window.parent.postMessage({ gaiFellBack: 1 }, "*");
          else renderToggle(mode);
        } catch (e) {}
      };
      // Yükleme 25 sn'de bitmezse GHL adresine dönülür. Ama çerçevedeki yükleyici "buradayım" dediyse vekil çalışıyor,
      // uygulama yalnız iniyor (büyük oluşturucular ilk açılışta 26 MB; GHL'in kendi sürümü tarayıcı önbelleğinden
      // geldiği için hızlı, vekildeki ilk kez iner) → yükleme bitene kadar beklenir: hazır ekranda en çok 45 sn, ilk
      // açılışta (çerçevede yükleme ekranı dönerken) en çok 90 sn.
      var t0 = Date.now();
      var loadTimer;
      var maxWait = cold ? 90000 : 45000;
      var check = function () {
        if (lastMsg[px] >= t0 && Date.now() - t0 < maxWait) loadTimer = setTimeout(check, 5000);
        else restore();
      };
      loadTimer = setTimeout(check, 25000);
      var onload = function () {
        frame.removeEventListener("load", onload);
        clearTimeout(loadTimer);
        // Sayfa yüklendikten sonra uygulama CRM'le konuşmalı (postmate). Bazı uygulamalar asıl kodunu yüklemeden SONRA
        // indiriyor (E-posta Hizmetleri): GHL yavaşken ilk mesaj 5 sn'yi geçebiliyor. Çerçevedeki yükleyici "buradayım"
        // dediyse vekil sağlam demektir → 20 sn (ilk açılışta 30 sn) beklenir; haber yoksa eskisi gibi 5 sn.
        var t1 = Date.now();
        var wait = lastMsg[px] >= t0 ? (cold ? 30000 : 20000) : 5000;
        var poll = function () {
          if (lastMsg[px] >= t1) {
            delete opening[px];
            // İlk açılış başarıyla bitti: dosyalar artık tarayıcıda → ekran bundan sonra hazır sayılır.
            if (warmList[px] && !isReady(px)) {
              var all = readWarm();
              all[px] = { s: "", t: Date.now() };
              try {
                localStorage.setItem(WARM_KEY, JSON.stringify(all));
              } catch (e) {}
            }
            return;
          }
          if (Date.now() - t1 >= wait) return restore();
          setTimeout(poll, 500);
        };
        setTimeout(poll, 500);
      };
      frame.addEventListener("load", onload);
    };
    // Adres çevirmede beklenmedik bir hata olursa GHL'in kendi adresi kullanılır: ekran hiçbir koşulda bozulmaz.
    var rewrite = function (u, frame) {
      try {
        return rewriteUrl(u, frame);
      } catch (e) {
        return u;
      }
    };
    var rewriteUrl = function (u, frame) {
      if (typeof u !== "string") return u;
      for (var o in map) {
        if (u.indexOf(o) === 0 && !down[map[o]]) {
          if (!useProxy(map[o])) {
            scheduleWarm(map[o], true); // bu sefer GHL'in kendi sürümü; Türkçesi bir sonraki açılışta hazır
            return u;
          }
          var nu = map[o] + u.slice(o.length);
          var cold = !isReady(map[o]); // ilk açılış: çerçevede yükleme ekranı (?gai_boot=1), aynı dosyalar arka planda ayrıca inmesin
          if (cold) {
            opening[map[o]] = Date.now();
            var qi = warmQueue.indexOf(map[o]);
            if (qi !== -1) warmQueue.splice(qi, 1);
          }
          if (frame) watch(frame, u, map[o], cold);
          // Bakım: sessionStorage gai_frame_lang=en → çerçeve İngilizce açılır (katalog toplamak için)
          var fl = null;
          try {
            fl = sessionStorage.getItem("gai_frame_lang");
          } catch (e) {}
          return nu + (nu.indexOf("?") === -1 ? "?" : "&") + "gai_frame=" + (fl === "en" || mode === "en" ? "en" : "tr") + (cold ? "&gai_boot=1" : "");
        }
      }
      return u;
    };
    Object.defineProperty(HTMLIFrameElement.prototype, "src", {
      configurable: true,
      get: function () {
        return sd.get.call(this);
      },
      set: function (v) {
        sd.set.call(this, rewrite(v, this));
      },
    });
    var sa = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (n, v) {
      if (this instanceof HTMLIFrameElement && String(n).toLowerCase() === "src") v = rewrite(v, this);
      return sa.call(this, n, v);
    };
    // Postmate (GHL'in CRM ↔ uygulama köprüsü) iframe'i adres vermeden önce ekler ve pencereyi o an saklar;
    // bu yüzden adresi henüz boş olan iframe'lerin penceresi de sarılır ve hedef adres mesaj anında çözülür.
    // Başka adrese giden iframe'lerin (ör. ödeme formu) penceresi sarılmaz. Boşken sarılan bir pencere için de
    // mesajların `source` alanı aynı sarmalı döndürür: `e.source === iframe.contentWindow` karşılaştırmaları bozulmaz.
    var cw = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
    var wrapped = typeof WeakMap === "function" ? new WeakMap() : null;
    var rawToWrapped = wrapped ? new WeakMap() : null;
    var srcDesc = Object.getOwnPropertyDescriptor(MessageEvent.prototype, "source");
    var rawSource = function (e) {
      return srcDesc && srcDesc.get ? srcDesc.get.call(e) : e.source;
    };
    if (srcDesc && srcDesc.get && rawToWrapped) {
      Object.defineProperty(MessageEvent.prototype, "source", {
        configurable: true,
        get: function () {
          var s = srcDesc.get.call(this);
          return (s && rawToWrapped.get(s)) || s;
        },
      });
    }
    Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
      configurable: true,
      get: function () {
        var w = cw.get.call(this);
        if (!w || !wrapped) return w;
        var src = sd.get.call(this) || "";
        var proxied = !src || src === "about:blank";
        for (var p in rev) if (src.indexOf(p) === 0) proxied = true;
        for (var p2 in map) if (src.indexOf(p2) === 0) proxied = true; // birazdan vekile çevrilecek (aşağıdaki gözlemci)
        if (!proxied) return w;
        if (wrapped.has(this)) return wrapped.get(this);
        var frame = this;
        var px = new Proxy(w, {
          get: function (t, k) {
            if (k === "postMessage") {
              return function (msg, origin, tr) {
                var cur = sd.get.call(frame) || "";
                for (var q in rev) if (cur.indexOf(q) === 0 && origin === rev[q]) origin = q;
                return t.postMessage(msg, origin, tr);
              };
            }
            var v = t[k];
            return typeof v === "function" ? v.bind(t) : v;
          },
        });
        wrapped.set(this, px);
        rawToWrapped.set(w, px);
        return px;
      },
    });
    // Bazı GHL ekranları iframe'i adresiyle birlikte, yukarıdaki kancaları atlayan bir yolla ekler (ör. otomasyon:
    // name="workflow-builder"). Sayfaya eklenen böyle bir iframe hemen vekil adrese çevrilir.
    var catchFrame = function (f) {
      var s = f.getAttribute("src") || "";
      for (var o in map) {
        if (s.indexOf(o) === 0 && useProxy(map[o])) {
          f.src = s; // yamalı ayarlayıcı: vekile çevirir + güvenlik ağını kurar
          return;
        }
      }
    };
    try {
      // Hem eklenme anı hem de sonradan verilen adres izlenir (GHL bazen iframe'i önce adressiz ekliyor). Güvenlik ağı
      // GHL adresine geri döndürdüğünde vekil "down" işaretli olduğundan tekrar yakalanmaz (döngü olmaz).
      new MutationObserver(function (recs) {
        for (var i = 0; i < recs.length; i++) {
          var r = recs[i];
          if (r.type === "attributes") {
            if (r.target.tagName === "IFRAME") catchFrame(r.target);
            continue;
          }
          var added = r.addedNodes;
          for (var j = 0; j < added.length; j++) {
            var n = added[j];
            if (n.nodeType !== 1) continue;
            if (n.tagName === "IFRAME") catchFrame(n);
            else if (n.getElementsByTagName) {
              var fs = n.getElementsByTagName("iframe");
              for (var k = 0; k < fs.length; k++) catchFrame(fs[k]);
            }
          }
        }
      }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src"] });
    } catch (e) {}
    // Uygulamadan gelen mesajlar vekil adresten gelir; CRM asıl adresi beklediği için kaynağı geri yazılır.
    window.addEventListener(
      "message",
      function (e) {
        if (e.__gai || !rev[e.origin]) return;
        lastMsg[e.origin] = Date.now();
        e.stopImmediatePropagation();
        if (e.data && typeof e.data === "object" && (e.data.gaiFrameAlive || e.data.gaiWarm || e.data.gaiFellBack)) {
          // yalnız bizim için: uygulamaya iletilmez
          if (e.data.gaiFellBack && !FRAME) {
            window.__gaiFrameFellBack = true;
            try {
              renderToggle(mode);
            } catch (x) {}
          }
          var wm = e.data.gaiWarm;
          if (wm) {
            var ok = !wm.bad; // hiç dosya yoksa (uygulama dosyalarını GHL'in dağıtım ağından alıyor) zaten hazır
            if (ok) {
              var all = readWarm();
              all[e.origin] = { s: String(wm.sig || ""), t: Date.now() };
              try {
                localStorage.setItem(WARM_KEY, JSON.stringify(all));
              } catch (x) {}
            }
            if (warmDone[e.origin]) warmDone[e.origin](ok);
          }
          return;
        }
        var ev = new MessageEvent("message", {
          data: e.data,
          origin: rev[e.origin],
          source: rawSource(e), // kurucu gerçek pencere ister; okunurken yine sarmal döner
          ports: Array.prototype.slice.call(e.ports || []),
          lastEventId: e.lastEventId,
        });
        ev.__gai = true;
        window.dispatchEvent(ev);
      },
      true
    );
  }

  /* ---------- Bakım: çerçevedeki uygulamanın kataloğu ----------
   * CRM (üst pencere) {gaiCollect: 1} gönderirse bu çerçevedeki uygulamanın o anki i18n mesajları düz anahtar
   * listesi olarak geri gönderilir. GHL'in bazı uygulamaları metinlerini yalnız CRM içinde açılınca yükler;
   * yeni/değişen metinleri bulmak için kullanılır. Yalnız arayüz metinleri gider, kişi verisi değil. İngilizcesi
   * için çerçeve İngilizce açılmalıdır (üst sekmede sessionStorage gai_frame_lang=en). */
  var COLLECT_CTX = {
    normalize: function (a) {
      return a.join("");
    },
    interpolate: function (v) {
      return v;
    },
    named: function (k) {
      return "{" + k + "}";
    },
    list: function (i) {
      return "{" + i + "}";
    },
    plural: function (a) {
      return a.join(" | ");
    },
    linked: function (k) {
      return "@:" + k;
    },
    type: "text",
    values: {},
  };
  function astText(n) {
    if (n == null) return "";
    if (typeof n === "string") return n;
    var t = n.type != null ? n.type : n.t;
    var items = n.items || (Array.isArray(n.i) ? n.i : null);
    var stat = n.static != null ? n.static : n.s;
    if (t === 0) return astText(n.body || n.b);
    if (t === 1) return (n.cases || n.c || []).map(astText).join(" | ");
    if (t === 2) return stat != null ? stat : (items || []).map(astText).join("");
    if (t === 3 || t === 7) return n.value != null ? n.value : n.v;
    if (t === 4) return "{" + (n.key != null ? n.key : n.k) + "}";
    if (t === 5) return "{" + (n.index != null ? n.index : n.k != null ? n.k : n.i) + "}";
    if (t === 9) return "{'" + (n.value != null ? n.value : n.v) + "'}";
    if (t === 6) return "@:" + astText(n.key || n.k);
    return "";
  }
  function msgText(v) {
    if (typeof v === "string") return v;
    if (typeof v === "function") {
      if (typeof v.source === "string") return v.source;
      try {
        var r = v(COLLECT_CTX);
        return typeof r === "string" ? r : null;
      } catch (e) {
        return null;
      }
    }
    if (v && typeof v === "object" && (v.type === 0 || v.t === 0 || v.body || v.b)) return astText(v);
    return null;
  }
  function flattenMsgs(o, p, out) {
    for (var k in o) {
      var v = o[k];
      var key = p ? p + "." + k : k;
      var s = msgText(v);
      if (s !== null) out[key] = s;
      else if (v && typeof v === "object" && !Array.isArray(v)) flattenMsgs(v, key, out);
    }
    return out;
  }
  // Bakım: çerçevede oluşan hatalar ve yüklenemeyen dosyalar (yalnız son 30, kısaltılmış) — vekilden geçen
  // uygulamada bir özellik bozulursa görebilmek için {gaiCollect: 1} cevabına eklenir.
  var frameErrors = [];
  function noteFrameError(t) {
    if (frameErrors.length >= 30) frameErrors.shift();
    frameErrors.push(String(t).slice(0, 160));
  }
  if (FRAME) {
    window.addEventListener("error", function (e) {
      var tg = e && e.target;
      if (tg && tg !== window && (tg.src || tg.href)) noteFrameError("load " + (tg.tagName || "") + " " + String(tg.src || tg.href).replace(/[?#].*$/, ""));
      else noteFrameError("error " + (e && e.message));
    }, true);
    window.addEventListener("unhandledrejection", function (e) {
      var r = e && e.reason;
      noteFrameError("rejection " + (r && (r.message || r.status || r)));
    });
  }
  if (FRAME) {
    // Üst pencereye "buradayım": vekil adres ve yükleyici çalışıyor, uygulama iniyor (güvenlik ağı beklesin; bkz. watch).
    try {
      window.parent.postMessage({ gaiFrameAlive: 1 }, "*");
    } catch (e) {}
    // Bakım: iç içe çerçeve vekilini yalnız bu sekmede dene / kapat (bkz. nestedProxyMap).
    window.addEventListener("message", function (e) {
      if (!e.data || typeof e.data !== "object" || !("gaiNested" in e.data) || e.source !== window.parent) return;
      try {
        if (e.data.gaiNested) sessionStorage.setItem("gai_frame_nested", JSON.stringify(cleanNested(e.data.gaiNested) || {}));
        else sessionStorage.removeItem("gai_frame_nested");
      } catch (x) {}
    });
    // Hız ölçümü (bakım): üst pencere {gaiTiming: 1} gönderirse çerçevenin açılış süreleri döner (ms, çerçevenin kendi
    // başlangıcına göre): DOM hazır, yükleme, Türkçenin ilk uygulandığı an, en büyük içeriğin çizildiği an (LCP).
    var frameLcp = null;
    try {
      new PerformanceObserver(function (l) {
        var es = l.getEntries();
        if (es.length) frameLcp = Math.round(es[es.length - 1].startTime);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    } catch (e) {}
    window.addEventListener("message", function (e) {
      if (!e.data || e.data.gaiTiming !== 1 || e.source !== window.parent) return;
      try {
        var nav = performance.getEntriesByType("navigation")[0] || {};
        var trm = performance.getEntriesByName("gai-crm-tr")[0];
        window.parent.postMessage({ gaiFrameTiming: { frame: window.__gaiCrmFrame, dcl: Math.round(nav.domContentLoadedEventEnd || 0), load: Math.round(nav.loadEventEnd || 0), tr: trm ? Math.round(trm.startTime) : null, lcp: frameLcp } }, "*");
      } catch (x) {}
    });
    window.addEventListener("message", function (e) {
      if (!e.data || e.data.gaiCollect !== 1 || e.source !== window.parent) return;
      var res = [];
      try {
        var els = document.querySelectorAll("#app, [data-v-app]");
        for (var i = 0; i < els.length; i++) {
          var app = els[i].__vue_app__;
          if (!app || !app._context) continue;
          var prov = app._context.provides;
          var syms = Object.getOwnPropertySymbols(prov);
          for (var j = 0; j < syms.length; j++) {
            var g = prov[syms[j]] && prov[syms[j]].global;
            if (!g || typeof g.getLocaleMessage !== "function") continue;
            var loc = localeOf(g);
            var msgs = localeMessages(g, loc);
            res.push({ root: (els[i].id || String(els[i].className || "")).slice(0, 40), locale: loc, top: Object.keys(msgs), flat: flattenMsgs(msgs, "", {}) });
            break;
          }
        }
      } catch (x) {}
      // Ekranda İngilizce kalan arayüz metinleri (çeviri avıyla aynı ölçüt: kişi verisi alanları hariç)
      var texts = {};
      var where = {}; // bakım: İngilizce kalan metnin kapsayıcıları (sınırlı sözlük seçicisini kanıtla seçmek için)
      var nWhere = 0;
      var trail = function (el) {
        var out = [];
        for (var a = el, d = 0; a && a.nodeType === 1 && d < 9; a = a.parentElement, d++) {
          var cls = typeof a.className === "string" ? a.className.trim().split(/\s+/).slice(0, 3).join(".") : "";
          out.push(a.tagName.toLowerCase() + (a.id ? "#" + a.id : "") + (cls ? "." + cls : ""));
        }
        return out.join(" < ").slice(0, 400);
      };
      try {
        var ui = document.querySelectorAll(HUNT_UI);
        for (var u = 0; u < ui.length && u < 6000; u++) {
          if (ui[u].closest(HUNT_SKIP)) continue;
          for (var c = ui[u].firstChild; c; c = c.nextSibling) {
            var tt = c.nodeType === 3 ? c.nodeValue.replace(/\s+/g, " ").trim() : "";
            if (tt && tt.length <= 100 && !/[çğıöşüÇĞİÖŞÜ]/.test(tt) && HUNT_EN.test(tt) && !/@|https?:/.test(tt)) {
              texts[tt] = 1;
              if (!where[tt] && nWhere < 25) {
                where[tt] = trail(ui[u]);
                nWhere++;
              }
            }
          }
        }
      } catch (x) {}
      try {
        var failed = [];
        try {
          var rs = performance.getEntriesByType("resource");
          for (var q = 0; q < rs.length; q++) if (rs[q].responseStatus >= 400) failed.push(rs[q].responseStatus + " " + rs[q].name.replace(/[?#].*$/, "").slice(0, 120));
        } catch (x) {}
        window.parent.postMessage({ gaiFrameCatalog: { frame: window.__gaiCrmFrame, path: location.pathname.replace(/location\/[A-Za-z0-9]+/, "location/~"), instances: res, texts: Object.keys(texts), where: where, errors: frameErrors.slice(), failed: failed.slice(0, 30) } }, "*");
      } catch (x) {}
    });
  }

  /* ---------- Tur bekçisi: tanıtım turları sayfayı kilitlemesin (CEO 2026-10-05) ---------- */
  // GHL'in Launchpad turu (driver.js) ana sayfada ve takvim, otomasyon, e-postalar, ayarlar, e-posta/sayfa oluşturucu
  // çerçevelerinde kapatılamaz kurulu: kapat düğmesi yok, ESC ve karartılmış alana tıklama kapalı, vurgulanan öğe
  // tıklanamaz; ilk girişte tanıtım videosu kapanınca kendiliğinden başlar. Bir adım sonraki öğeyi beklerken balon
  // gizlenir ama sayfa görünmeden kilitli kalır (GHL 20 sn bekler). Bekçi her turu kapatılabilir yapar: balonda
  // "Turu kapat" (×), ESC, karartılmış alana tıklama. Balon görünmezken kilit kalkar; 30 sn balonsuz kalan tur
  // temizlenir. Kapatma GHL'in kendi kullandığı driver.destroy() ile (temizlik ve kayıt GHL'in kendi kodunda).
  // HighLevel'in kendi rehberleri (Pendo; İngilizce, HighLevel içeriği) Türkçe sayfada gösterilmez — crm-config.json
  // "hlGuides": "show" ile açılır. GHL kodu Pendo'yu başka iş için kullanmıyor (yalnız olay kaydı ve bu rehberler).
  var tourWd = null;
  var tourLast = 0;
  function tourOn() {
    return (mode === "tr" || mode === "en") && !!(document.body && document.body.classList.contains("driver-active"));
  }
  function tourShown(el) {
    if (!el || !el.isConnected) return false;
    var cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  function tourClose() {
    // GHL tur örneğini window'a koyar: ana sayfa ve çoğu çerçeve "driver", takvim "driver_frame", e-postalar
    // "driver_email_home", e-posta oluşturucu "driver_email_builder" (ileride eklenecekler de "driver" ile başlar).
    var ks = [];
    try {
      ks = Object.keys(window).filter(function (k) {
        return k.indexOf("driver") === 0;
      });
    } catch (e) {}
    if (ks.indexOf("driver") === -1) ks.push("driver");
    ks.forEach(function (k) {
      try {
        var d = window[k];
        if (!d || typeof d.destroy !== "function") return;
        if (typeof d.isActive === "function" && !d.isActive()) return;
        d.destroy();
        // GHL sayfa değişiminde açık turu buradan okuyup çerçeveye taşır: kapanan tur orada dirilmesin.
        if (window[k] === d) window[k] = null;
      } catch (e) {}
    });
    setTimeout(function () {
      if (!document.body || !document.body.classList.contains("driver-active")) return;
      // Sürücü örneğine ulaşılamadıysa (window.driver'a bağlanmayan bir tur) izleri elle kaldır.
      var x = document.querySelectorAll(".driver-overlay,.driver-popover");
      for (var i = 0; i < x.length; i++) x[i].remove();
      document.body.classList.remove("driver-active", "driver-fade", "driver-simple");
      var y = document.querySelectorAll(".driver-active-element,.driver-no-interaction");
      for (var j = 0; j < y.length; j++) y[j].classList.remove("driver-active-element", "driver-no-interaction");
      document.documentElement.classList.remove("gai-tour-free");
    }, 300);
  }
  function tourButton(p) {
    if (!p || p.querySelector(".gai-tour-close")) return;
    var own = p.querySelector(".driver-popover-close-btn");
    if (own && tourShown(own)) return; // kapatılabilir turların kendi kapat düğmesi var
    var label = mode === "tr" ? "Turu kapat" : "Close tour";
    var b = document.createElement("button");
    b.type = "button";
    b.className = "gai-tour-close";
    b.setAttribute("aria-label", label);
    b.title = label;
    b.textContent = "×";
    b.addEventListener("click", function (e) {
      e.preventDefault();
      e.stopPropagation();
      tourClose();
    });
    p.appendChild(b);
    p.classList.add("gai-tour-x");
  }
  function tourCheck() {
    var h = document.documentElement;
    if (!tourOn()) {
      clearInterval(tourWd);
      tourWd = null;
      h.classList.remove("gai-tour-free");
      return;
    }
    var p = document.querySelector(".driver-popover");
    if (tourShown(p)) {
      tourLast = Date.now();
      h.classList.remove("gai-tour-free");
      tourButton(p);
      return;
    }
    var idle = Date.now() - tourLast;
    if (idle > 1200) h.classList.add("gai-tour-free"); // adım bekliyor: sayfa kullanılabilir
    if (idle > 30000) tourClose(); // takılı kalmış tur
  }
  function tourWatch() {
    if (tourWd) return;
    tourLast = Date.now();
    tourWd = setInterval(tourCheck, 300);
    tourCheck();
  }
  function guideTick() {
    if (tourOn()) tourWatch();
    var off = mode === "tr" && !(config && config.hlGuides === "show");
    var h = document.documentElement;
    if (off !== h.classList.contains("gai-hl-guides-off")) h.classList.toggle("gai-hl-guides-off", off);
    var pd = window.pendo;
    if (!off || !pd || typeof pd.stopGuides !== "function") return;
    try {
      // stopGuides yalnız bu sayfa için kapatır; GHL Pendo'yu yeniden başlatırsa (kimlik değişimi) tekrar kapatılır.
      if (typeof pd.areGuidesDisabled !== "function" || !pd.areGuidesDisabled()) pd.stopGuides();
    } catch (e) {}
  }
  function installTourGuard() {
    try {
      var st = document.createElement("style");
      st.id = "gai-tour-guard";
      st.textContent =
        // adım beklerken (balon gizli) GHL'in sayfa kilidi kalksın; karartma da (sürücü fare/boyut olayında yeniden
        // çizebiliyor, görünmez bir perde gibi tıklamayı yutuyordu)
        "html.gai-tour-free body.driver-active *{pointer-events:auto!important}" +
        "html.gai-tour-free body .driver-overlay{display:none!important}" +
        ".driver-popover .gai-tour-close{all:unset;position:absolute!important;top:8px!important;right:8px!important;z-index:3!important;" +
        "box-sizing:border-box!important;width:28px!important;height:28px!important;border-radius:6px!important;color:#667085!important;" +
        "font:400 20px/28px system-ui,-apple-system,'Segoe UI',sans-serif!important;text-align:center!important;cursor:pointer!important;" +
        "pointer-events:auto!important}" +
        ".driver-popover .gai-tour-close:hover,.driver-popover .gai-tour-close:focus-visible{background:#f2f4f7!important;color:#101828!important}" +
        ".driver-popover.gai-tour-x .driver-popover-title{padding-right:30px!important}" +
        // HighLevel'in İngilizce rehberleri (Pendo) Türkçe sayfada: yedek gizleme (asıl kapatma pendo.stopGuides)
        "html.gai-hl-guides-off [id^='pendo-base'],html.gai-hl-guides-off [id^='pendo-backdrop'],html.gai-hl-guides-off ._pendo-guide-backdrop_{display:none!important}";
      (document.head || document.documentElement).appendChild(st);
    } catch (e) {}
    window.addEventListener(
      "keydown",
      function (e) {
        if ((e.key === "Escape" || e.key === "Esc") && tourOn()) {
          e.preventDefault();
          e.stopPropagation();
          tourClose();
        }
      },
      true
    );
    window.addEventListener(
      "click",
      function (e) {
        if (!tourOn()) return;
        var p = document.querySelector(".driver-popover");
        if (!tourShown(p)) return; // adım bekliyor: sayfa zaten serbest
        var t = e.target;
        if (t && t.nodeType === 1 && p.contains(t)) return;
        var a = document.querySelector(".driver-active-element");
        if (a) {
          var r = a.getBoundingClientRect();
          if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return;
        }
        e.preventDefault();
        e.stopPropagation();
        tourClose(); // karartılmış alana tıklama turu kapatır
      },
      true
    );
  }

  /* ---------- Akış ---------- */
  var mode = null; // "tr" | "en"
  var loading = false;

  // Yayındaki katalog sürümü sayfada görünsün (destek/test: <html data-gai-crm-tr="1.0.0">).
  function markVersion() {
    if (catalog && catalog.version) document.documentElement.setAttribute("data-gai-crm-tr", String(catalog.version));
  }

  // Katalog alınamazsa (ağ hatası, henüz yayında olmayan çerçeve kataloğu) giderek seyrelen aralıklarla yeniden denenir.
  var loadFails = 0;
  var nextLoad = 0;
  function loadFailed() {
    loading = false;
    loadFails++;
    nextLoad = Date.now() + Math.min(300000, 2000 * Math.pow(2, loadFails));
  }
  // Hızlı başlangıç: Türkçe açılacağı belli olan sayfada katalog, ayar dosyası beklenmeden istenir (bir gidiş-dönüş
  // kazanılır). Belirti: çerçevenin dil işareti, kişinin dil seçimi ya da son ayar dosyasından kalan küçük özet.
  var prefetched = null;
  function fetchCatalog() {
    return fetch(CATALOG_URL).then(function (r) {
      return r.ok ? r.json() : null;
    });
  }
  function likelyTr() {
    if (FRAME) return frameLang === "tr";
    var c = getChoice();
    if (c) return c === "tr";
    try {
      var h = JSON.parse(localStorage.getItem("gai_crm_cfg_hint") || "null");
      var loc = locationId();
      return !!(h && h.d === "tr" && !(loc && (h.e || []).indexOf(loc) !== -1));
    } catch (e) {
      return false;
    }
  }
  /* Yedek sözlük (crm-yedek.json): GHL'in kabuğa kendi dil nesnesiyle yerleştirdiği uygulamalarda (E-posta pazarlama,
   * Ödemeler, Ajan Stüdyosu…) katalog örneğine ulaşılamıyor; metinlerin çoğu kataloğumuzda zaten var. Sayfa açıldıktan
   * sonra arka planda bir kez indirilir; sayfa sözlüğünde olmayan birebir eşleşmeler eklenir ve ekran yeniden taranır.
   * Sayfa sözlüğü önceliklidir (üzerine yazılmaz). */
  var yedekState = 0;
  function loadYedek() {
    if (FRAME || yedekState || !catalog || !catalog.text || catalog.noDom) return;
    yedekState = 1;
    var run = function () {
      fetch(BASE + "crm-yedek.json?v=" + encodeURIComponent(catalog.version || ""))
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (j) {
          if (!j || !j.text || mode !== "tr") return;
          var d = catalog.text;
          for (var k in j.text) if (!Object.prototype.hasOwnProperty.call(d, k)) d[k] = j.text[k];
          if (LCACHE) LCACHE.clear();
          trTree(document.body, d);
          yedekState = 2;
        })
        .catch(function () {
          yedekState = 0; // sonraki açılışta yeniden dener
        });
    };
    var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1); };
    setTimeout(function () {
      idle(run, { timeout: 4000 });
    }, 2500);
  }

  function loadCatalog() {
    if (catalog || loading || Date.now() < nextLoad) return;
    if (window.__gaiCrmCatalog) {
      catalog = window.__gaiCrmCatalog; // test için önceden verilmiş katalog
      markVersion();
      scanCatalog();
      return;
    }
    loading = true;
    var req = prefetched || fetchCatalog();
    prefetched = null;
    req
      .then(function (j) {
        if (!(j && j.instances)) return loadFailed();
        loading = false;
        catalog = j;
        markVersion();
        scanCatalog();
        loadYedek();
      })
      .catch(loadFailed);
  }

  function tick() {
    var want = decide();
    if (mode === "tr" && want === "en") {
      location.reload(); // Türkçeden İngilizceye temiz dönüş (ör. alt hesap değişti)
      return;
    }
    mode = want;
    renderToggle(mode);
    if (mode === "tr") installFrameProxy(frameProxyMap());
    if (mode === "tr") {
      document.documentElement.setAttribute("data-gai-lang", "tr");
      // Büyük harf dönüşümü (CSS text-transform) Türkçe kurallarla: "destekli" → "DESTEKLİ" (yoksa "DESTEKLI").
      // Oluşturucu çerçevelerinde değil: tuval kişinin içeriği, önizleme kaydedilenle aynı kalmalı.
      if (catalog && !catalog.noDom && document.documentElement.getAttribute("lang") !== "tr") document.documentElement.setAttribute("lang", "tr");
      loadCatalog();
      scanCatalog();
    }
    guideTick();
  }

  function start() {
    installTourGuard();
    tick();
    setInterval(tick, 700);
    try {
      var t = null;
      var trNode = function (n, d) {
        if (n.nodeType === 1 && !n.isConnected) return;
        if (catalog.noDom) trScoped(n, d);
        else trTree(n, d);
      };
      /* Değişen düğümler ekrana ÇİZİLMEDEN çevrilir: gözlemcinin geri çağrısı, sayfayı değiştiren işten hemen sonra ve
       * tarayıcı boyamadan önce çalışır. (Eskiden 150 ms sonra çevriliyordu; kendi kendine dönen içerikte — ör. Yapay
       * Zeka Ajanları tanıtım kartları — her turda İngilizce bir an görünüyordu.) Yeni bağlanan bir Vue uygulamasının
       * metin kataloğu da aynı anda Türkçeleşir. Ağır işler (menü sözlüğü, tarih panelleri) 150 ms'de bir toplu yapılır. */
      // Döngü sigortası: aynı görev içinde art arda 30'dan fazla geri çağrı (bizim yazdığımız metin yine değişiyorsa) →
      // o turun düğümleri eski yöntemle 150 ms sonra toplu çevrilir; sayfa hiçbir koşulda donmaz.
      var depth = 0;
      var depthTimer = false;
      var queue = [];
      new MutationObserver(function (recs) {
        // Tanıtım turu: yeni adımın balonuna kapat düğmesi beklemeden gelsin (bkz. Tur bekçisi).
        if (tourOn()) {
          if (!tourWd) tourWatch();
          for (var ti = 0; ti < recs.length; ti++) {
            if (recs[ti].target !== document.body) continue;
            for (var tj = 0; tj < recs[ti].addedNodes.length; tj++) {
              var tn = recs[ti].addedNodes[tj];
              if (tn.classList && tn.classList.contains("driver-popover")) tourButton(tn);
            }
          }
        }
        var d = mode === "tr" && catalog && catalog.text && (!catalog.noDom || catalog.domOnly) ? catalog.text : null;
        if (d) {
          if (!depthTimer) {
            depthTimer = true;
            setTimeout(function () {
              depth = 0;
              depthTimer = false;
            }, 0);
          }
          var sync = ++depth <= 30;
          var mounted = false;
          for (var i = 0; i < recs.length; i++) {
            var r = recs[i];
            if (r.type === "childList") {
              if (r.target.__vue_app__) mounted = true; // yeni bir Vue uygulaması bağlandı
              for (var j = 0; j < r.addedNodes.length; j++) {
                var v2 = r.addedNodes[j].__vue__;
                if (v2 && v2.$root === v2) mounted = true; // Vue 2 kök bileşeni bağlandı
                if (sync) trNode(r.addedNodes[j], d);
                else queue.push(r.addedNodes[j]);
              }
            } else if (sync) trNode(r.target, d);
            else queue.push(r.target);
          }
          if (mounted && sync) scanCatalog();
        }
        if (t) return;
        t = setTimeout(function () {
          t = null;
          var q = queue;
          queue = [];
          if (mode !== "tr") return;
          scanCatalog();
          var dd = catalog && catalog.text;
          if (dd) for (var k = 0; k < q.length; k++) trNode(q[k], dd);
          if (huntActive) setTimeout(huntScan, 1200); // çeviri ve Vue yeniden çizimi bittikten SONRA kalan İngilizceyi kaydet
        }, 150);
      }).observe(document.documentElement, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: ATTRS,
      });
    } catch (e) {}
  }

  try {
    if (!window.__gaiCrmCatalog && likelyTr()) {
      prefetched = fetchCatalog();
      prefetched.catch(function () {}); // kullanılmazsa sessiz; kullanılırsa hatayı loadCatalog ele alır
    }
  } catch (e) {}

  if (window.__gaiCrmConfig) {
    config = window.__gaiCrmConfig;
    start();
  } else if (FRAME && frameLang) {
    start(); // çerçevede dil vekilin işaretinden belli: ayar dosyası beklenmez
  } else {
    try {
      fetch(CONFIG_URL)
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (j) {
          if (j && typeof j === "object" && (j.default || j.english || j.turkish || j.locations)) {
            config = j;
            try {
              localStorage.setItem("gai_crm_cfg_hint", JSON.stringify({ d: j.default, e: j.english || [] }));
            } catch (e) {}
          }
        })
        .catch(function () {})
        .then(start);
    } catch (e) {
      start();
    }
  }
})();
