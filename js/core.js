/* Çekirdek: durum, kayıt, hesaplama, belge modeli */
(function () {
  const TP = (window.TP = {});
  const D = window.TP_DATA;

  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  TP.store = store;
  TP.esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  TP.uid = () => Math.random().toString(36).slice(2, 9);
  TP.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* ---------- FDI ---------- */
  TP.UPPER = [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28];
  TP.LOWER = [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38];
  TP.ALL = TP.UPPER.concat(TP.LOWER);
  TP.ORDER = {}; TP.ALL.forEach((n, i) => (TP.ORDER[n] = i));
  TP.isTooth = (n) => n in TP.ORDER;
  TP.sortTeeth = (a) => a.slice().sort((x, y) => TP.ORDER[x] - TP.ORDER[y]);

  /* ---------- Ayarlar ---------- */
  const defSettings = () => ({
    currency: "GBP", validDays: 30, dentists: "", coordinator: "",
    phone: "", email: "", website: "", address: "",
    declaration: D.declaration, logos: { standard: "", premium: "" }
  });
  TP.settings = Object.assign(defSettings(), store.get("tp.settings", {}));
  TP.settings.logos = Object.assign({ standard: "", premium: "" }, TP.settings.logos || {});
  TP.saveSettings = () => store.set("tp.settings", TP.settings);

  /* ---------- Fiyat listesi ---------- */
  let pr = store.get("tp.prices", null);
  if (!pr || !Array.isArray(pr.items) || pr.v !== D.PRICE_VERSION) pr = { v: D.PRICE_VERSION, items: JSON.parse(JSON.stringify(D.items)) };
  TP.prices = pr;
  TP.savePrices = () => store.set("tp.prices", TP.prices);
  TP.cats = D.cats;
  TP.catOf = (id) => D.cats.find((c) => c.id === id) || D.cats[D.cats.length - 1];
  TP.item = (id) => TP.prices.items.find((i) => i.id === id);

  /* ---------- Plan durumu ---------- */
  const today = () => { const d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  TP.newNo = (branch) => {
    const t = today(); let s = store.get("tp.seq", { d: 0, n: 0 });
    if (s.d !== t) s = { d: t, n: 0 };
    s.n += 1; store.set("tp.seq", s);
    return `${D.branches[branch].prefix}-${String(t).slice(2)}-${String(s.n).padStart(2, "0")}`;
  };
  const blank = (branch) => ({
    v: 1, branch: branch || "premium", no: "", createdAt: Date.now(),
    patient: { name: "", dob: "", idno: "", phone: "" }, lang: "en", dentist: "", coordinator: TP.settings.coordinator || "",
    validDays: TP.settings.validDays || 30, notes: "", lines: [], selected: [],
    discount: { type: "percent", value: 0, label: "Discount" }
  });
  TP.newPlan = (keepBranch) => {
    const b = keepBranch || (TP.state && TP.state.branch) || "premium";
    TP.state = blank(b); TP.state.no = TP.newNo(b); TP.history = []; TP.persist(); return TP.state;
  };
  const loaded = store.get("tp.plan", null);
  TP.state = loaded && loaded.v === 1 ? Object.assign(blank(loaded.branch), loaded) : null;
  if (!TP.state) { TP.state = blank("premium"); TP.state.no = TP.newNo("premium"); }
  TP.state.selected = TP.state.selected || [];
  TP.history = [];
  TP.persist = () => store.set("tp.plan", TP.state);
  TP.persistSoon = TP.debounce(() => TP.persist(), 250);
  TP.snapshot = () => { TP.history.push(JSON.stringify(TP.state.lines)); if (TP.history.length > 30) TP.history.shift(); };
  TP.undo = () => { const h = TP.history.pop(); if (!h) return false; TP.state.lines = JSON.parse(h); TP.persist(); return true; };

  /* ---------- Para / tarih ---------- */
  const SYM = { GBP: "£", EUR: "€", USD: "$", TRY: "TRY " };
  TP.sym = () => SYM[TP.settings.currency] || "£";
  TP.money = (n) => {
    const v = Math.round((+n || 0) * 100) / 100, neg = v < 0, a = Math.abs(v);
    const s = a.toLocaleString("en-GB", { minimumFractionDigits: a % 1 ? 2 : 0, maximumFractionDigits: 2 });
    return (neg ? "-" : "") + TP.sym() + s;
  };
  TP.validUntil = () => { const d = new Date(TP.state.createdAt); d.setDate(d.getDate() + (+TP.state.validDays || 30)); return d; };

  /* ---------- Satır ekleme ---------- */
  const markOf = (it) => it.mark || "none";
  TP.addLines = (it, targets, noSnap) => {
    /* targets: tooth scope -> diş listesi; arch -> ["upper"|"lower"]; gen -> [null] */
    if (!noSnap) TP.snapshot();
    const cat = TP.catOf(it.cat);
    targets.forEach((t) => {
      TP.state.lines.push({
        id: TP.uid(), tid: it.id, name: it.name, cat: it.cat, color: cat.color, mark: markOf(it), incl: !!it.incl, scope: it.scope,
        tooth: it.scope === "tooth" ? t : null, arch: it.scope === "arch" ? t : null, qty: 1, price: +it.price || 0
      });
    });
    TP.persist();
  };

  /* paketi ayrı kalemlere aç: çene başına implant + kron + titanyum bar */
  TP.expandPackage = (pk, jaws, implantId) => {
    const e = pk.expand, teethFor = (jaw, positions) => (jaw === "upper" ? [1, 2] : [4, 3]).reduce((a, q) => a.concat(positions.map((p) => q * 10 + p)), []);
    const items = TP.prices.items, imp = e.imp && (items.find((i) => i.id === implantId) || items.find((i) => i.mark === "implant" && i.scope === "tooth"));
    const crn = e.crown && (items.find((i) => i.id === (e.crownId || "zir")) || { id: "zir", cat: "crown", name: "Zirconia crown", scope: "tooth", price: 0, mark: "crown" });
    const bar = e.bar && (items.find((i) => i.id === "tibar") || { id: "tibar", cat: "implant", name: "Titanium bar (per jaw)", scope: "arch", price: 0, mark: "none", incl: true });
    TP.snapshot();
    jaws.forEach((j) => {
      if (imp) TP.addLines(imp, TP.sortTeeth(teethFor(j, e.imp)), true);
      if (crn) TP.addLines(crn, TP.sortTeeth(teethFor(j, [1, 2, 3, 4, 5, 6, 7].filter((p) => p <= e.crown))), true);
      if (bar) TP.addLines(bar, [j], true);
    });
  };

  /* ---------- Hesap ---------- */
  const catIdx = (c) => Math.max(0, D.cats.findIndex((x) => x.id === c));
  TP.compute = () => {
    const S = TP.state, groups = new Map();
    S.lines.forEach((l) => {
      const key = l.tid + "|" + l.price + "|" + l.scope;
      if (!groups.has(key)) groups.set(key, { key, tid: l.tid, name: l.name, cat: l.cat, color: l.color, scope: l.scope, price: l.price, lines: [], teeth: [], arches: [], qty: 0 });
      const g = groups.get(key); g.lines.push(l);
      if (l.scope === "tooth") g.teeth.push(l.tooth);
      else if (l.scope === "arch") g.arches.push(l.arch);
      g.qty += l.qty || 1;
    });
    const list = [...groups.values()];
    const itemIdx = (g) => { const i = TP.prices.items.findIndex((x) => x.id === g.tid); return i < 0 ? 9999 : i; };
    list.sort((a, b) => catIdx(a.cat) - catIdx(b.cat) || itemIdx(a) - itemIdx(b) || a.price - b.price);
    list.forEach((g) => {
      g.teeth = TP.sortTeeth(g.teeth);
      g.total = Math.round(g.price * g.qty * 100) / 100;
      const ar = { upper: "Upper jaw", lower: "Lower jaw" };
      g.area = g.scope === "tooth" ? g.teeth.join(", ") : g.scope === "arch" ? [...new Set(g.arches)].map((a) => ar[a]).join(", ") : "General";
    });
    const subtotal = Math.round(list.reduce((s, g) => s + g.total, 0) * 100) / 100;
    const d = S.discount || { type: "percent", value: 0 };
    let discount = 0;
    if (+d.value > 0) discount = d.type === "percent" ? Math.round(subtotal * Math.min(100, +d.value)) / 100 : Math.min(subtotal, +d.value);
    discount = Math.round(discount * 100) / 100;
    const teeth = new Set(S.lines.filter((l) => l.scope === "tooth").map((l) => l.tooth));
    return {
      groups: list, subtotal, discount, total: Math.round((subtotal - discount) * 100) / 100,
      teethCount: teeth.size, count: S.lines.length,
      discountText: d.type === "percent" ? `${+d.value}%` : ""
    };
  };

  /* tahta üzerindeki işaretler: diş -> [{mark,color,cat}] */
  const VIZ = { ao4: { imp: [6, 4], crown: 7 }, ao6: { imp: [6, 4, 2], crown: 7 }, bridge: { crown: 7 }, ven10: { crown: 5 }, crn10: { crown: 5 } };
  TP.marksFor = () => {
    const m = {}, add = (n, o) => (m[n] = m[n] || []).push(o);
    TP.state.lines.forEach((l) => {
      if (l.scope === "tooth") add(l.tooth, { mark: l.mark, color: l.color, cat: l.cat });
      else if (l.scope === "arch" && VIZ[l.viz]) {
        const v = VIZ[l.viz], arr = l.arch === "upper" ? TP.UPPER : TP.LOWER;
        arr.forEach((n) => {
          const p = n % 10;
          if (v.crown && p <= v.crown) add(n, { mark: "crown", color: l.color, cat: l.cat });
          if (v.imp && v.imp.indexOf(p) >= 0) add(n, { mark: "implant", color: l.color, cat: l.cat });
        });
      }
    });
    return m;
  };

  /* ---------- Logo ---------- */
  TP.logoSrc = (branch) => TP.settings.logos[branch] || D.logos[branch] || "";
  const cache = {};
  TP.logoData = async (branch) => {
    const src = TP.logoSrc(branch); if (!src) return null;
    if (cache[src]) return cache[src];
    try {
      const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
      const c = document.createElement("canvas"); const k = Math.min(1, 900 / im.naturalWidth);
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      return (cache[src] = { dataUrl: c.toDataURL("image/png"), w: c.width, h: c.height });
    } catch (e) { return null; }
  };

  /* ---------- Belge modeli (önizleme, PDF ve Word aynı veriyi kullanır) ---------- */
  TP.docModel = () => {
    const S = TP.state, q = TP.compute(), st = TP.settings, br = D.branches[S.branch], L = TP.L();
    const d = S.discount || {}, lab = (d.label || "").trim();
    const area = (g) => g.scope === "tooth" ? g.teeth.join(", ") : g.scope === "arch" ? [...new Set(g.arches)].map((a) => (a === "upper" ? L.upper : L.lower)).join(", ") : L.general;
    const patient = S.patient;
    return {
      branch: S.branch, clinic: br.name, tagline: D.tagline, groupLine: L.group, no: S.no, L, lang: TP.lang(),
      date: TP.fmtDate(S.createdAt), valid: TP.fmtDate(TP.validUntil()),
      patient, dentist: S.dentist, coordinator: S.coordinator,
      infoRows: [[L.patient, patient.name || ""], [L.dob, patient.dob ? TP.fmtDate(patient.dob) : ""], [L.idno, patient.idno], [L.phone, patient.phone], [L.dentist, S.dentist], [L.coordinator, S.coordinator], [L.planDate, TP.fmtDate(S.createdAt)]].filter((x, i) => i === 0 || x[1]),
      rows: q.groups.map((g) => ({ incl: g.lines[0].incl, name: TP.tname(g.tid, g.name), area: area(g), qty: g.qty, unit: g.price, total: g.total, color: g.color, scope: g.scope })),
      teethCount: q.teethCount, subtotal: q.subtotal, discount: q.discount,
      discountLabel: !lab || lab === "Discount" ? L.discount : lab, discountText: q.discountText, total: q.total,
      notes: (S.notes || "").trim(), declaration: TP.decl(),
      contact: [st.phone, st.email, st.website].filter(Boolean), address: st.address || ""
    };
  };
  TP.filename = (ext) => {
    const n = (TP.state.patient.name || "patient").trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
    return `Treatment-Plan-${TP.state.no}-${n}.${ext}`;
  };
})();
