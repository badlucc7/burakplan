/* Arayüz */
(function () {
  const TP = window.TP, D = window.TP_DATA, esc = TP.esc;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const S = () => TP.state;
  const ICON = {
    x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>'
  };
  let activeCat = "package";

  /* ---------- toast / dialog ---------- */
  let toastT;
  function toast(msg, o) {
    o = o || {}; const t = $("#toast");
    t.className = "toast" + (o.bad ? " bad" : "");
    t.innerHTML = `<span>${esc(msg)}</span>${o.action ? `<button type="button">${esc(o.action)}</button>` : ""}`;
    if (o.action) t.querySelector("button").onclick = () => { o.fn(); t.classList.remove("on"); };
    requestAnimationFrame(() => t.classList.add("on"));
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), o.action ? 5500 : 2600);
  }
  function dialog(html, wire) {
    const d = $("#dlg"); d.innerHTML = `<div class="dg">${html}</div>`;
    return new Promise((res) => {
      const done = (v) => { d.onclose = null; d.close(); res(v); };
      d.onclose = () => res(null);
      d.onclick = (e) => { if (e.target === d) done(null); };
      d.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => done(b.dataset.v)));
      if (wire) wire(d, done);
      d.showModal();
    });
  }

  /* ---------- üst bar ---------- */
  function renderBrand() {
    const b = S().branch, src = TP.logoSrc(b), nm = D.branches[b].name;
    $("#brand").innerHTML = src ? `<img src="${esc(src)}" alt="${esc(nm)}">` : `<span class="wm">${esc(nm.replace(" Premium", ""))}${b === "premium" ? "<i>PREMIUM</i>" : ""}</span>`;
    $("#planNo").textContent = S().no;
  }
  function setView(v) {
    document.body.dataset.view = v;
    $$(".view").forEach((s) => (s.hidden = s.id !== "v-" + v));
    $$("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.view === v));
    window.scrollTo(0, 0);
    if (v === "doc") renderDoc();
    if (v === "set") renderSettings();
  }

  /* ---------- şema ---------- */
  function renderChart() {
    $("#chart").innerHTML = TP.chartSVG({ interactive: true, selected: new Set(S().selected), marks: TP.marksFor() });
    renderSel();
  }
  function renderSel() {
    const s = TP.sortTeeth(S().selected), el = $("#selbar");
    el.innerHTML = s.length ? `<b class="ct">${s.length} diş seçili</b>` + s.map((n) => `<span class="chip">${n}</span>`).join("") : "Şemadan dişlere dokun (birden fazla seçebilirsin), sonra tedaviye dokun.";
    document.body.classList.toggle("has-sel", s.length > 0);
    $$(".it").forEach((b) => b.classList.toggle("dim", b.dataset.scope === "tooth" && !s.length));
  }
  function toggleTooth(n) {
    const a = S().selected, i = a.indexOf(n);
    if (i >= 0) a.splice(i, 1); else a.push(n);
    TP.persistSoon(); renderChart();
  }
  /* sürükleyerek seçim: başlangıç dişinden bitiş dişine dikdörtgen aralık */
  function bindDrag() {
    const ch = $("#chart"); let st = null;
    const col = (n) => { let i = TP.UPPER.indexOf(n); if (i >= 0) return [0, i]; return [1, TP.LOWER.indexOf(n)]; };
    const toothAt = (x, y) => { const el = document.elementFromPoint(x, y); const t = el && el.closest && el.closest(".tooth"); return t ? +t.dataset.n : null; };
    const apply = (cur) => {
      const [r1, c1] = col(st.n), [r2, c2] = col(cur), rs = new Set(st.base);
      const ra = Math.min(r1, r2), rb = Math.max(r1, r2), ca = Math.min(c1, c2), cb = Math.max(c1, c2);
      for (let r = ra; r <= rb; r++) for (let c = ca; c <= cb; c++) { const n = (r ? TP.LOWER : TP.UPPER)[c]; if (st.add) rs.add(n); else rs.delete(n); }
      const arr = TP.sortTeeth([...rs]);
      if (arr.join() !== S().selected.join()) { S().selected = arr; renderChart(); }
    };
    ch.addEventListener("pointerdown", (e) => {
      const t = e.target.closest(".tooth"); if (!t || (e.pointerType === "mouse" && e.button !== 0)) return;
      const n = +t.dataset.n, base = S().selected.slice();
      st = { n, base, add: base.indexOf(n) < 0, last: n, id: e.pointerId };
      try { ch.setPointerCapture(e.pointerId); } catch (er) {}
      apply(n); e.preventDefault();
    });
    ch.addEventListener("pointermove", (e) => {
      if (!st || e.pointerId !== st.id) return;
      const n = toothAt(e.clientX, e.clientY); if (n != null && n !== st.last) { st.last = n; apply(n); }
    });
    const end = (e) => { if (!st) return; st = null; TP.persistSoon(); };
    ch.addEventListener("pointerup", end); ch.addEventListener("pointercancel", end);
  }
  function quick(q) {
    const sel = S();
    if (q === "none") sel.selected = [];
    else sel.selected = (q === "upper" ? TP.UPPER : q === "lower" ? TP.LOWER : TP.ALL).slice();
    TP.persistSoon(); renderChart();
  }
  function parseTeeth(txt) {
    const out = new Set();
    (txt.match(/\d+\s*-\s*\d+|\d+/g) || []).forEach((tok) => {
      const m = tok.match(/^(\d+)\s*-\s*(\d+)$/);
      if (m) {
        let a = +m[1], b = +m[2]; if (Math.floor(a / 10) !== Math.floor(b / 10)) return;
        if (a > b) [a, b] = [b, a]; for (let n = a; n <= b; n++) if (TP.isTooth(n)) out.add(n);
      } else if (TP.isTooth(+tok)) out.add(+tok);
    });
    return [...out];
  }

  /* ---------- tedavi seçici ---------- */
  function renderCats() {
    $("#cats").innerHTML = TP.cats.map((c) => `<button type="button" data-c="${c.id}" class="${c.id === activeCat ? "on" : ""}"><i style="background:${c.color}"></i>${esc(c.label)}</button>`).join("");
  }
  const SCOPE = { tooth: "diş başı", arch: "çene başı", gen: "adet", pkg: "ayrı kalemlere ayrılır" };
  function renderItems() {
    const c = TP.catOf(activeCat), has = S().selected.length > 0;
    $("#items").innerHTML = TP.prices.items.filter((i) => i.cat === activeCat).map((i) =>
      `<button type="button" class="it ${i.scope === "tooth" && !has ? "dim" : ""}" data-id="${i.id}" data-scope="${i.scope}" style="--c:${c.color}"><b>${esc(i.name)}</b><span>${i.scope === "pkg" ? "Paket · " + SCOPE.pkg : (i.price ? TP.money(i.price) : i.incl ? "Dahil" : "Free") + " · " + SCOPE[i.scope]}</span></button>`).join("") || `<p class="hint">Bu grupta kalem yok. Ayarlar'dan ekleyebilirsin.</p>`;
  }
  async function pickItem(id) {
    const it = TP.item(id); if (!it) return;
    if (it.expand) {
      const brands = TP.prices.items.filter((i) => i.mark === "implant" && i.scope === "tooth"), e = it.expand;
      const last = TP.store.get("tp.brand", "");
      const sum = [e.imp ? `${e.imp.length * 2} implant (${e.imp.join(", ")} numaralı dişler)` : "", e.crown ? `${e.crown * 2} ${e.crownId === "vnr" ? "veneer" : "zirconia kron"}` : "", e.bar ? "titanyum bar" : ""].filter(Boolean).join(" + ");
      let pick = null;
      await dialog(`<h3>${esc(it.name)}</h3><p>Çene başına: ${esc(sum)}. Ayrı kalemler olarak eklenir.</p>
        ${e.imp ? `<label class="f" style="margin:0 0 14px"><span>Implant markası</span><select id="exB">${brands.map((b) => `<option value="${esc(b.id)}"${b.id === last ? " selected" : ""}>${esc(b.name)}, ${TP.money(b.price)}</option>`).join("")}</select></label>` : ""}
        <div class="big3"><button type="button" class="btn" data-j="upper">Üst</button><button type="button" class="btn" data-j="lower">Alt</button><button type="button" class="btn pri" data-j="both">İkisi</button></div><div class="acts"><button type="button" class="btn ghost" data-v="">Vazgeç</button></div>`, (d, done) => {
        d.querySelectorAll("[data-j]").forEach((b) => (b.onclick = () => { pick = { j: b.dataset.j, b: d.querySelector("#exB") ? d.querySelector("#exB").value : "" }; done("ok"); }));
      });
      if (!pick) return;
      if (pick.b) TP.store.set("tp.brand", pick.b);
      TP.expandPackage(it, pick.j === "both" ? ["upper", "lower"] : [pick.j], pick.b); S().selected = []; afterChange();
      toast(`${it.name} eklendi`, { action: "Geri al", fn: () => { TP.undo(); afterChange(); } });
      return;
    }
    if (it.scope === "tooth") {
      const t = TP.sortTeeth(S().selected);
      if (!t.length) { toast("Önce şemadan diş seç", { bad: true }); const c = $("#chart"); c.classList.remove("pulse"); void c.offsetWidth; c.classList.add("pulse"); $("#chart").scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      TP.addLines(it, t); S().selected = []; afterChange();
      toast(`${it.name}: ${t.join(", ")}`, { action: "Geri al", fn: () => { TP.undo(); afterChange(); } });
    } else if (it.scope === "arch") {
      const v = await dialog(`<h3>${esc(it.name)}</h3><p>Hangi çene için?</p><div class="big3"><button type="button" class="btn" data-v="upper">Üst</button><button type="button" class="btn" data-v="lower">Alt</button><button type="button" class="btn pri" data-v="both">İkisi</button></div><div class="acts"><button type="button" class="btn ghost" data-v="">Vazgeç</button></div>`);
      if (!v) return;
      TP.addLines(it, v === "both" ? ["upper", "lower"] : [v]); afterChange();
      toast(`${it.name} eklendi`, { action: "Geri al", fn: () => { TP.undo(); afterChange(); } });
    } else {
      TP.addLines(it, [null]); afterChange();
      toast(`${it.name} eklendi`, { action: "Geri al", fn: () => { TP.undo(); afterChange(); } });
    }
  }
  /* dialog kapanınca input'lar kalkar, bu yüzden değerleri kapanmadan okuyoruz */
  async function customItem() {
    const has = S().selected.length; let vals = null;
    await dialog(`<h3>Özel kalem</h3><p>${has ? `Seçili ${has} dişe eklenecek (diş başına fiyat).` : "Şemada diş seçili değil, genel kalem olarak eklenecek."}</p>
      <label class="f"><span>Tedavi adı (İngilizce)</span><input id="cuN" placeholder="e.g. Gum contouring" autocomplete="off"></label>
      <label class="f"><span>Fiyat</span><input id="cuP" type="number" inputmode="decimal" min="0" placeholder="0"></label>
      <div class="acts"><button type="button" class="btn ghost" data-v="">Vazgeç</button><button type="button" class="btn pri" id="cuOk">Ekle</button></div>`, (d, done) => {
      $("#cuOk", d).onclick = () => {
        const n = $("#cuN", d).value.trim(); if (!n) { $("#cuN", d).classList.add("err"); return; }
        vals = { n, p: Math.max(0, +$("#cuP", d).value || 0) }; done("ok");
      };
    });
    if (!vals) return;
    const it = { id: "custom_" + TP.uid(), cat: "general", name: vals.n, scope: has ? "tooth" : "gen", price: vals.p, mark: has ? "dot" : "none" };
    if (has) { const t = TP.sortTeeth(S().selected); TP.addLines(it, t); S().selected = []; } else TP.addLines(it, [null]);
    afterChange(); toast("Özel kalem eklendi");
  }

  /* ---------- plan listesi ---------- */
  function renderPlan() {
    const q = TP.compute(), el = $("#planList");
    $("#btnUndo").disabled = !TP.history.length;
    if (!q.groups.length) { el.innerHTML = `<div class="empty-plan">Henüz tedavi eklenmedi.<br>Şemadan diş seç, sonra bir tedaviye dokun.</div>`; $("#totals").innerHTML = ""; return; }
    el.innerHTML = q.groups.map((g) => {
      let chips = "";
      if (g.scope === "gen") chips = `<div class="stp" data-k="${esc(g.key)}"><button type="button" data-st="-">−</button><span>${g.qty}</span><button type="button" data-st="+">+</button></div>`;
      else chips = `<div class="g-chips">` + g.lines.slice().sort((a, b) => (TP.ORDER[a.tooth] ?? 0) - (TP.ORDER[b.tooth] ?? 0)).map((l) => `<button type="button" class="chip" data-rm="${l.id}" aria-label="Kaldır">${l.scope === "tooth" ? l.tooth : l.arch === "upper" ? "Üst çene" : "Alt çene"}${ICON.x}</button>`).join("") + `</div>`;
      return `<div class="grp" data-k="${esc(g.key)}"><div class="g-top"><i style="background:${g.color}"></i><b>${esc(g.name)}</b><button type="button" class="ico" data-del="${esc(g.key)}" aria-label="Sil">${ICON.trash}</button></div>
        ${g.scope === "gen" ? `<div class="g-bot" style="margin-top:6px">${chips}` : chips + `<div class="g-bot">`}
        <span>${g.qty} ×</span><label class="pi">${TP.sym().trim()}<input data-price="${esc(g.key)}" inputmode="decimal" value="${g.price}" aria-label="Birim fiyat"></label><span class="tt">${g.total ? TP.money(g.total) : g.lines[0].incl ? "Included" : "Free"}</span></div></div>`;
    }).join("");
    renderTotals(q);
  }
  function renderTotals(q) {
    const d = S().discount;
    $("#totals").innerHTML = `<div class="tot">
      <div class="trow"><span>${q.teethCount} diş · ${q.count} kalem</span><span></span></div>
      <div class="trow"><span>Ara toplam</span><b>${TP.money(q.subtotal)}</b></div>
      <div class="disc"><div class="seg" id="dType"><button type="button" data-t="percent" class="${d.type === "percent" ? "on" : ""}">%</button><button type="button" data-t="amount" class="${d.type === "amount" ? "on" : ""}">${esc(TP.sym().trim())}</button></div>
        <input class="dv" id="dVal" inputmode="decimal" placeholder="İndirim" value="${+d.value || ""}" aria-label="İndirim"><input class="dl" id="dLab" placeholder="Etiket (örn. Event discount)" value="${esc(d.label === "Discount" ? "" : d.label)}" aria-label="İndirim adı"></div>
      ${q.discount > 0 ? `<div class="trow g"><span>${esc((d.label || "Discount").trim() || "Discount")}${q.discountText ? " (" + q.discountText + ")" : ""}</span><b>-${TP.money(q.discount)}</b></div>` : ""}
      <div class="trow big"><span>Toplam</span><b>${TP.money(q.total)}</b></div></div>`;
  }
  /* toplam alanını input odağını bozmadan güncelle */
  function refreshTotalsOnly() {
    const q = TP.compute();
    $("#tabTotal").textContent = q.count ? TP.money(q.total) : "";
    const act = document.activeElement && document.activeElement.id;
    if (act === "dVal" || act === "dLab") {
      const rows = $("#totals .tot"); if (!rows) return;
      /* sadece indirim satırı ve toplamı yeniden yaz */
      let dr = $("#totals .trow.g"); const big = $("#totals .trow.big");
      const d = S().discount; const txt = `<span>${esc((d.label || "Discount").trim() || "Discount")}${q.discountText ? " (" + q.discountText + ")" : ""}</span><b>-${TP.money(q.discount)}</b>`;
      if (q.discount > 0) { if (!dr) { dr = document.createElement("div"); dr.className = "trow g"; big.before(dr); } dr.innerHTML = txt; } else if (dr) dr.remove();
      $("#totals .trow:nth-child(2) b").textContent = TP.money(q.subtotal);
      big.querySelector("b").textContent = TP.money(q.total);
    } else renderPlan();
  }
  function afterChange() { renderChart(); renderItems(); renderPlan(); $("#tabTotal").textContent = TP.compute().count ? TP.money(TP.compute().total) : ""; TP.persistSoon(); }

  /* ---------- belge sekmesi ---------- */
  function renderLang() {
    $$(".lang-seg").forEach((el) => (el.innerHTML = TP.langs.map(([k, l]) => `<button type="button" data-l="${k}" class="${TP.lang() === k ? "on" : ""}">${l}</button>`).join("")));
  }
  function fillPat() {
    renderLang();
    const s = S(); $("#qName").value = s.patient.name; $("#qId").value = s.patient.idno; $("#qDob").value = s.patient.dob; $("#qDent").value = s.dentist;
    $("#dentList").innerHTML = (TP.settings.dentists || "").split(/\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<option value="${esc(x)}">`).join("");
  }
  function renderDoc() {
    const s = S(), st = TP.settings;
    $("#pName").value = s.patient.name; $("#pDob").value = s.patient.dob; $("#pId").value = s.patient.idno; $("#pPhone").value = s.patient.phone;
    $("#dDentist").value = s.dentist; $("#dCoord").value = s.coordinator; $("#dNotes").value = s.notes;
    $$("#branchSeg button").forEach((b) => b.classList.toggle("on", b.dataset.b === s.branch));
    $("#dentList").innerHTML = (st.dentists || "").split(/\n/).map((x) => x.trim()).filter(Boolean).map((x) => `<option value="${esc(x)}">`).join("");
    renderPreview();
  }
  function renderPreview() {
    const q = TP.compute();
    $("#sheet").lang = TP.lang(); $("#sheet").innerHTML = TP.previewHTML();
    $("#expSum").innerHTML = q.count ? `<b>${q.teethCount} diş</b>, ${q.count} kalem · Toplam <b>${TP.money(q.total)}</b>` : "Plana henüz tedavi eklenmedi.";
    fitSheet();
  }
  function fitSheet() {
    const wrap = $("#sheetWrap"), sh = $("#sheet"); if (!wrap.offsetParent) return;
    const k = Math.min(1, wrap.clientWidth / 794);
    sh.style.transform = `scale(${k})`; wrap.style.height = sh.offsetHeight * k + "px";
  }
  const bindDoc = () => {
    const upd = TP.debounce(() => { TP.persist(); renderPreview(); }, 200);
    const map = [["#pName", (v) => (S().patient.name = v)], ["#pDob", (v) => (S().patient.dob = v)], ["#pId", (v) => (S().patient.idno = v)], ["#pPhone", (v) => (S().patient.phone = v)],
      ["#dDentist", (v) => (S().dentist = v)], ["#dCoord", (v) => (S().coordinator = v)], ["#dNotes", (v) => (S().notes = v)]];
    [["#qName", "#pName", (v) => (S().patient.name = v)], ["#qId", "#pId", (v) => (S().patient.idno = v)], ["#qDob", "#pDob", (v) => (S().patient.dob = v)], ["#qDent", "#dDentist", (v) => (S().dentist = v)]].forEach(([a, b, fn]) =>
      $(a).addEventListener("input", (e) => { fn(e.target.value); e.target.classList.remove("err"); $(b).value = e.target.value; TP.persistSoon(); }));
    map.forEach(([sel, fn]) => $(sel).addEventListener("input", (e) => { fn(e.target.value); e.target.classList.remove("err"); fillPat(); upd(); }));
    $("#branchSeg").addEventListener("click", (e) => {
      const b = e.target.closest("[data-b]"); if (!b) return;
      S().branch = b.dataset.b; S().no = S().no.replace(/^[A-Z]+/, D.branches[S().branch].prefix);
      TP.persist(); renderBrand(); renderDoc();
    });
  };

  /* ---------- dışa aktarma ---------- */
  function check() {
    if (!S().lines.length) { toast("Plana en az bir tedavi ekle", { bad: true }); return false; }
    if (!S().patient.name.trim()) { const i = $(document.body.dataset.view === "plan" ? "#qName" : "#pName"); i.classList.add("err"); i.focus(); toast("Hasta adını yaz", { bad: true }); return false; }
    return true;
  }
  async function runExport(btn, fn, ext) {
    if (!check()) return;
    const old = btn.innerHTML; btn.disabled = true; btn.textContent = "Hazırlanıyor...";
    try {
      const blob = await fn();
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = TP.filename(ext);
      document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toast("Dosya indirildi");
    } catch (e) { console.error(e); toast("Dosya oluşturulamadı: " + (e && e.message ? e.message : e), { bad: true }); }
    btn.disabled = false; btn.innerHTML = old;
  }

  /* ---------- ayarlar ---------- */
  function renderSettings() {
    const st = TP.settings;
    $("#sCur").value = st.currency; $("#sCoord").value = st.coordinator; $("#sDent").value = st.dentists;
    $("#sPhone").value = st.phone; $("#sEmail").value = st.email; $("#sWeb").value = st.website; $("#sAddr").value = st.address;
    $("#sDecl").value = st.declaration;
    renderLogos(); renderPriceEd();
  }
  function renderLogos() {
    const slot = (k, label) => { const src = TP.logoSrc(k); return `<div class="lg"><small>${label}</small><div class="pv">${src ? `<img src="${esc(src)}" alt="">` : "Yazı logosu"}</div><div class="row"><label>Yükle<input type="file" accept="image/*" data-logo="${k}"></label>${TP.settings.logos[k] ? `<button type="button" data-lrm="${k}">Kaldır</button>` : ""}</div></div>`; };
    $("#logos").innerHTML = slot("standard", "Lara Smile logosu") + slot("premium", "Premium logosu");
  }
  function fileToPng(file) {
    return new Promise((res, rej) => {
      const fr = new FileReader(); fr.onerror = rej;
      fr.onload = () => { const im = new Image(); im.onerror = rej; im.onload = () => { const k = Math.min(1, 900 / im.naturalWidth), c = document.createElement("canvas"); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL("image/png")); }; im.src = fr.result; };
      fr.readAsDataURL(file);
    });
  }
  function renderPriceEd() {
    $("#priceEd").innerHTML = TP.cats.map((c) => `<div class="pgrp"><h3><i style="background:${c.color}"></i>${esc(c.label)}</h3>` +
      TP.prices.items.map((it, idx) => it.cat !== c.id ? "" : `<div class="prow" data-i="${idx}"><input data-f="name" value="${esc(it.name)}" aria-label="Ad"><input data-f="price" inputmode="decimal" value="${it.expand ? "" : it.price}" ${it.expand ? 'disabled placeholder="paket"' : ""} aria-label="Fiyat"><select data-f="scope" aria-label="Birim"${it.expand ? " disabled" : ""}><option value="tooth"${it.scope === "tooth" ? " selected" : ""}>Diş başı</option><option value="arch"${it.scope === "arch" ? " selected" : ""}>Çene başı</option><option value="gen"${it.scope === "gen" ? " selected" : ""}>Adet</option>${it.expand ? '<option value="pkg" selected>Paket</option>' : ""}</select><button type="button" class="ico" data-pdel="${idx}" aria-label="Sil">${ICON.trash}</button></div>`).join("") +
      `<button type="button" class="padd" data-padd="${c.id}">+ ${esc(c.label)} kalemi ekle</button></div>`).join("");
  }
  function bindSettings() {
    const st = TP.settings, save = TP.debounce(() => { TP.saveSettings(); }, 250);
    const m = [["#sCur", "currency"], ["#sCoord", "coordinator"], ["#sDent", "dentists"], ["#sPhone", "phone"], ["#sEmail", "email"], ["#sWeb", "website"], ["#sAddr", "address"], ["#sDecl", "declaration"]];
    m.forEach(([sel, k]) => $(sel).addEventListener("input", (e) => { st[k] = k === "validDays" ? Math.max(1, Math.min(365, Math.floor(+e.target.value) || 30)) : e.target.value; save(); if (k === "currency") afterChange(); }));
    $("#logos").addEventListener("change", async (e) => {
      const k = e.target.dataset.logo; if (!k) return; const f = e.target.files[0]; if (!f) return;
      try { st.logos[k] = await fileToPng(f); if (!TP.saveSettings()) toast("Logo kaydedilemedi, daha küçük dosya dene", { bad: true }); renderLogos(); renderBrand(); toast("Logo güncellendi"); } catch (er) { toast("Logo okunamadı", { bad: true }); }
    });
    $("#logos").addEventListener("click", (e) => { const b = e.target.closest("[data-lrm]"); if (!b) return; st.logos[b.dataset.lrm] = ""; TP.saveSettings(); renderLogos(); renderBrand(); });
    const pe = $("#priceEd");
    pe.addEventListener("change", (e) => { if (e.target.dataset.f === "scope") { const row = e.target.closest(".prow"); TP.prices.items[+row.dataset.i].scope = e.target.value; TP.savePrices(); renderItems(); } });
    pe.addEventListener("input", (e) => {
      if (e.target.dataset.f === "scope") return;
      const row = e.target.closest(".prow"); if (!row) return; const it = TP.prices.items[+row.dataset.i];
      if (e.target.dataset.f === "name") it.name = e.target.value; else if (e.target.dataset.f === "scope") it.scope = e.target.value; else it.price = Math.max(0, +String(e.target.value).replace(",", ".") || 0);
      TP.savePrices(); renderItems();
    });
    pe.addEventListener("click", (e) => {
      const d = e.target.closest("[data-pdel]"), a = e.target.closest("[data-padd]");
      if (d) { TP.prices.items.splice(+d.dataset.pdel, 1); TP.savePrices(); renderPriceEd(); renderItems(); }
      if (a) { TP.prices.items.push({ id: "c_" + TP.uid(), cat: a.dataset.padd, name: "New treatment", scope: a.dataset.padd === "general" ? "gen" : "tooth", price: 0, mark: a.dataset.padd === "crown" ? "crown" : "dot" }); TP.savePrices(); renderPriceEd(); renderItems(); const rs = $$(".prow", pe); const last = rs.filter((r) => TP.prices.items[+r.dataset.i].cat === a.dataset.padd).pop(); if (last) { const i = last.querySelector("input"); i.focus(); i.select(); } }
    });
    $("#btnPriceReset").onclick = async () => { if (await dialog(`<h3>Fiyat listesi sıfırlansın mı?</h3><p>Yaptığın tüm fiyat değişiklikleri silinir. Mevcut plan etkilenmez.</p><div class="acts"><button type="button" class="btn ghost" data-v="">Vazgeç</button><button type="button" class="btn pri" data-v="ok">Sıfırla</button></div>`) === "ok") { TP.prices.items = JSON.parse(JSON.stringify(D.items)); TP.savePrices(); renderPriceEd(); renderItems(); } };
    $("#btnTextReset").onclick = () => { st.declaration = D.declaration; TP.saveSettings(); renderSettings(); toast("Metinler varsayılana döndü"); };
  }

  /* ---------- başlangıç ---------- */
  function init() {
    renderBrand(); fillPat(); renderCats(); renderItems(); renderChart(); renderPlan(); $("#tabTotal").textContent = TP.compute().count ? TP.money(TP.compute().total) : "";
    bindDoc(); bindSettings();
    $("#tabs").addEventListener("click", (e) => { const b = e.target.closest("[data-view]"); if (b) setView(b.dataset.view); });
    bindDrag();
    document.addEventListener("click", (e) => {
      const b = e.target.closest(".lang-seg [data-l]"); if (!b) return;
      S().lang = b.dataset.l; TP.persist(); renderLang(); renderChart(); if (document.body.dataset.view === "doc") renderPreview();
    });
    $(".qs").addEventListener("click", (e) => { const b = e.target.closest("[data-q]"); if (b) quick(b.dataset.q); });
    $("#typed").addEventListener("submit", (e) => {
      e.preventDefault(); const v = parseTeeth($("#typedIn").value);
      if (!v.length) { toast("Geçerli diş numarası bulunamadı", { bad: true }); return; }
      S().selected = [...new Set(S().selected.concat(v))]; $("#typedIn").value = ""; TP.persistSoon(); renderChart();
    });
    $("#cats").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (!b) return; activeCat = b.dataset.c; renderCats(); renderItems(); });
    $("#items").addEventListener("click", (e) => { const b = e.target.closest(".it"); if (b) pickItem(b.dataset.id); });
    $("#btnCustom").onclick = customItem;
    $("#btnUndo").onclick = () => { if (TP.undo()) afterChange(); };

    const pl = $("#planList");
    pl.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm]"), del = e.target.closest("[data-del]"), st = e.target.closest("[data-st]");
      if (rm) { TP.snapshot(); S().lines = S().lines.filter((l) => l.id !== rm.dataset.rm); afterChange(); }
      else if (del) { const g = TP.compute().groups.find((x) => x.key === del.dataset.del); if (g) { TP.snapshot(); const ids = new Set(g.lines.map((l) => l.id)); S().lines = S().lines.filter((l) => !ids.has(l.id)); afterChange(); toast("Kalem silindi", { action: "Geri al", fn: () => { TP.undo(); afterChange(); } }); } }
      else if (st) {
        const k = st.closest("[data-k]").dataset.k, g = TP.compute().groups.find((x) => x.key === k); if (!g) return;
        TP.snapshot();
        if (st.dataset.st === "+") { const l = g.lines[0]; S().lines.push(Object.assign({}, l, { id: TP.uid() })); }
        else if (g.lines.length > 1) { const id = g.lines[g.lines.length - 1].id; S().lines = S().lines.filter((l) => l.id !== id); }
        else { TP.history.pop(); return; }
        afterChange();
      }
    });
    pl.addEventListener("change", (e) => {
      const inp = e.target.closest("[data-price]"); if (!inp) return;
      const g = TP.compute().groups.find((x) => x.key === inp.dataset.price); if (!g) return;
      const v = Math.max(0, Math.round((+String(inp.value).replace(",", ".") || 0) * 100) / 100);
      TP.snapshot(); g.lines.forEach((l) => (l.price = v)); afterChange();
    });
    $("#totals").addEventListener("click", (e) => { const b = e.target.closest("[data-t]"); if (!b) return; S().discount.type = b.dataset.t; TP.persist(); renderPlan(); refreshTabs(); });
    $("#totals").addEventListener("input", (e) => {
      const d = S().discount;
      if (e.target.id === "dVal") d.value = Math.max(0, +String(e.target.value).replace(",", ".") || 0);
      else if (e.target.id === "dLab") d.label = e.target.value || "Discount";
      else return;
      TP.persistSoon(); refreshTotalsOnly();
    });
    function refreshTabs() { $("#tabTotal").textContent = TP.compute().count ? TP.money(TP.compute().total) : ""; }

    const exportFromPlan = (btn, fn, ext) => runExport(btn, fn, ext);
    $("#btnPdf2").onclick = (e) => exportFromPlan(e.currentTarget, TP.buildPdf, "pdf");
    $("#btnDocx2").onclick = (e) => exportFromPlan(e.currentTarget, TP.buildDocx, "docx");
    $("#btnPdf").onclick = (e) => runExport(e.currentTarget, TP.buildPdf, "pdf");
    $("#btnDocx").onclick = (e) => runExport(e.currentTarget, TP.buildDocx, "docx");
    $("#btnPrint").onclick = () => { if (check()) window.print(); };
    $("#btnNew").onclick = async () => {
      if (!S().lines.length && !S().patient.name) { TP.newPlan(); init2(); return; }
      if (await dialog(`<h3>Yeni plan başlatılsın mı?</h3><p>Mevcut plan silinir. Önce belgeyi indirdiğinden emin ol.</p><div class="acts"><button type="button" class="btn ghost" data-v="">Vazgeç</button><button type="button" class="btn pri" data-v="ok">Yeni plan</button></div>`) === "ok") { TP.newPlan(); init2(); toast("Yeni plan hazır"); }
    };
    function init2() { renderBrand(); fillPat(); renderChart(); renderItems(); renderPlan(); refreshTabs(); if (document.body.dataset.view === "doc") renderDoc(); }
    window.addEventListener("resize", TP.debounce(fitSheet, 100));
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
  }
  document.addEventListener("DOMContentLoaded", init);
})();
