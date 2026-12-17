/* PDF çıktısı (jsPDF, A4). Her zaman TEK sayfa: sığana kadar ölçeklenir. */
(function () {
  const TP = window.TP;
  const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const NOTE = "Tooth numbers follow the FDI two-digit system (patient's right side is on the left of the chart).";

  function build(k, m, logo, chart) {
    const { jsPDF } = window.jspdf, money = TP.money;
    const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
    doc.addFileToVFS("Carlito-Regular.ttf", window.TP_FONTS.regular); doc.addFont("Carlito-Regular.ttf", "Carlito", "normal");
    doc.addFileToVFS("Carlito-Bold.ttf", window.TP_FONTS.bold); doc.addFont("Carlito-Bold.ttf", "Carlito", "bold");
    const NAVY = hex("#10263A"), GOLD = hex("#B8873B"), GOLDD = hex("#8A5E1B"), INK = hex("#14212C"), MUTE = hex("#66727E"), LINE = hex("#E4DFD5");
    const PW = 210, ML = 16, CW = PW - ML * 2, right = PW - ML;
    const fk = 0.74 + 0.26 * k;
    const set = (c) => doc.setTextColor(c[0], c[1], c[2]);
    const font = (b, sz) => { doc.setFont("Carlito", b ? "bold" : "normal"); doc.setFontSize(sz * fk); };
    const line = (x1, y1, x2, y2, c, w) => { doc.setDrawColor(c[0], c[1], c[2]); doc.setLineWidth(w || 0.2); doc.line(x1, y1, x2, y2); };
    const txt = (t, x, y, o) => doc.text(Array.isArray(t) ? t : String(t), x, y, o);

    /* başlık bandı */
    const HB = 36 - 6 * (1 - k);
    doc.setFillColor(...NAVY); doc.rect(0, 0, PW, HB, "F");
    if (logo) { const q = Math.min(60 / logo.w, (HB - 14) / logo.h); doc.addImage(logo.dataUrl, "PNG", ML, HB / 2 - (logo.h * q) / 2, logo.w * q, logo.h * q, undefined, "FAST"); }
    else {
      doc.setFont("Carlito", "bold"); doc.setFontSize(22); set([255, 255, 255]); txt(m.clinic.replace(" Premium", ""), ML, HB / 2 + 1);
      if (m.branch === "premium") { doc.setFontSize(8); set(hex("#D9B26D")); doc.setCharSpace(1.6); txt("PREMIUM", ML, HB / 2 + 6.5); doc.setCharSpace(0); }
    }
    doc.setFont("Carlito", "bold"); doc.setFontSize(8); set(hex("#D9B26D")); doc.setCharSpace(1.4); txt("TREATMENT PLAN", right, HB / 2 - 4.5, { align: "right" }); doc.setCharSpace(0);
    doc.setFontSize(17); set([255, 255, 255]); txt(m.no, right, HB / 2 + 3.5, { align: "right" });
    doc.setFont("Carlito", "normal"); doc.setFontSize(9.5); set(hex("#A9BACB")); txt(m.date, right, HB / 2 + 9, { align: "right" });

    let y = HB + 9 * k + 2;
    font(true, 15); set(INK); txt("Treatment plan and patient acceptance", ML, y); y += 7 * k + 1;

    /* bilgi */
    const info = [["Patient", m.patient.name || ""], ["Date of birth", m.patient.dob ? TP.fmtDate(m.patient.dob) : ""], ["Passport / ID no.", m.patient.idno], ["Phone", m.patient.phone],
      ["Dentist", m.dentist], ["Coordinator", m.coordinator], ["Plan date", m.date]].filter((x, i) => i === 0 || x[1]);
    const colW = CW / 3;
    font(false, 7.5); set(MUTE); txt("PATIENT", ML, y); font(true, 13.5); set(INK); txt(info[0][1] || "", ML, y + 5.5);
    if (!info[0][1]) line(ML, y + 6, ML + 70, y + 6, hex("#9AA3AD"), 0.25);
    y += 11.5;
    const rest = info.slice(1), rh = 9.8;
    rest.forEach((it, i) => { const x = ML + (i % 3) * colW, yy = y + Math.floor(i / 3) * rh; font(false, 7.5); set(MUTE); txt(it[0].toUpperCase(), x, yy); font(true, 10.5); set(INK); txt(it[1], x, yy + 4.5, { maxWidth: colW - 3 }); });
    y += Math.ceil(rest.length / 3) * rh + 0.5;
    line(ML, y, right, y, LINE, 0.25); y += 3 * k + 1;

    /* şema */
    const cw = 128 * (0.55 + 0.45 * k), ch = (cw * chart.h) / chart.w;
    doc.addImage(chart.dataUrl, "PNG", (PW - cw) / 2, y, cw, ch, undefined, "FAST"); y += ch + 1;
    font(false, 7.5); set(hex("#8A95A0")); txt(NOTE, PW / 2, y + 2.5, { align: "center" }); y += 6 * k + 2;

    /* tablo */
    const cx = [ML, ML + 46, ML + 112, ML + 124, ML + 150];
    font(true, 8); set(GOLDD); doc.setCharSpace(0.4);
    txt("TOOTH / AREA", cx[0] + 1, y + 4); txt("TREATMENT", cx[1], y + 4); txt("QTY", cx[2] + 6, y + 4, { align: "center" });
    txt("UNIT PRICE", cx[3] + 24, y + 4, { align: "right" }); txt("TOTAL", right - 1, y + 4, { align: "right" }); doc.setCharSpace(0);
    line(ML, y + 6, right, y + 6, GOLD, 0.5); y += 6;
    if (!m.rows.length) { font(false, 10); set(MUTE); txt("No treatments added.", PW / 2, y + 8, { align: "center" }); y += 12; }
    const lh = 4.5 * k + 0.4, pad = 4.4 * k + 0.2, ty = 4.1 + 1.5 * k;
    m.rows.forEach((r) => {
      font(true, 10.5); const a = doc.splitTextToSize(r.area, 42);
      font(false, 10.5); const n = doc.splitTextToSize(r.name, 62);
      const h = Math.max(a.length, n.length) * lh + pad, by = y + (pad / 2) + lh * 0.75;
      doc.setFillColor(...hex(r.color)); doc.circle(cx[0] + 1, by - 1.2, 0.9, "F");
      font(true, 10.5); set(INK); txt(a, cx[0] + 4, by, {});
      font(false, 10.5); txt(n, cx[1], by);
      txt(r.qty, cx[2] + 6, by, { align: "center" });
      txt(r.unit ? money(r.unit) : r.incl ? "Included" : "Free", cx[3] + 24, by, { align: "right" });
      font(true, 10.5); txt(r.total ? money(r.total) : r.incl ? "Included" : "Free", right - 1, by, { align: "right" });
      y += h; line(ML, y, right, y, LINE, 0.2);
    });
    void ty;

    /* toplam */
    y += 4 * k + 1;
    const bx = PW - ML - 80;
    if (m.discount > 0) {
      font(false, 10.5); set(MUTE); txt("Subtotal", bx + 4, y + 3.5); txt(money(m.subtotal), right - 3, y + 3.5, { align: "right" });
      txt(m.discountLabel + (m.discountText ? " (" + m.discountText + ")" : ""), bx + 4, y + 8.8);
      font(true, 10.5); set(hex("#1F7A4D")); txt("-" + money(m.discount), right - 3, y + 8.8, { align: "right" }); y += 12;
    }
    doc.setFillColor(...hex("#F4EAD7")); doc.roundedRect(bx, y, 80, 12, 1.5, 1.5, "F");
    font(true, 11.5); set(INK); txt("Total", bx + 4, y + 7.8); font(true, 17); set(GOLDD); txt(money(m.total), right - 4, y + 8.3, { align: "right" }); y += 12 + 5 * k + 1;

    /* not */
    if (m.notes) {
      font(true, 8); set(MUTE); doc.setCharSpace(0.5); txt("NOTES", ML, y); doc.setCharSpace(0); y += 4;
      font(false, 10); set(INK);
      m.notes.split(/\n/).forEach((p) => doc.splitTextToSize(p, CW).forEach((l) => { txt(l, ML, y); y += 4.2 * fk; }));
      y += 3 * k;
    }

    /* onay kutusu */
    font(false, 9.5); const dl = doc.splitTextToSize(m.declaration, CW - 12);
    const sg = 15 * k + 7;
    const sy1 = y + 13.5 + dl.length * 4 * fk + sg, sy2 = sy1 + sg + 4, bh = sy2 + 9 - y;
    doc.setDrawColor(...hex("#C9D4DA")); doc.setLineWidth(0.3); doc.roundedRect(ML, y, CW, bh, 1.5, 1.5, "S");
    font(true, 11); set(INK); txt("Patient acceptance", ML + 6, y + 8);
    font(false, 9.5); set(MUTE); txt(dl, ML + 6, y + 13.5);
    const sig = (yy, a, b, c, nt) => {
      const w = [54, 62, 34]; let x = ML + 6;
      [a, b, c].forEach((lab, i) => {
        line(x, yy, x + w[i], yy, hex("#9FB0B9"), 0.3);
        if (i === 0 && nt) { font(false, 10.5); set(INK); txt(nt, x + 1, yy - 1.5); }
        font(false, 7.5); set(MUTE); txt(lab, x, yy + 3.5); x += w[i] + 7;
      });
    };
    sig(sy1, "Patient name", "Signature", "Date"); sig(sy2, "Dentist", "Signature", "Clinic stamp", m.dentist);
    const end = y + bh + 2;

    /* altbilgi */
    line(ML, 283, right, 283, LINE, 0.25);
    doc.setFont("Carlito", "normal"); doc.setFontSize(8.5); set(INK); txt([m.contact.join("   |   "), m.address].filter(Boolean).join("   |   "), ML, 287.5, { maxWidth: 150 });
    doc.setFontSize(7); set(hex("#8A95A0")); txt(m.groupLine, ML, 291.5, { maxWidth: CW });
    doc.setProperties({ title: `${m.clinic} Treatment Plan ${m.no}`, subject: m.patient.name || "", author: m.clinic });
    return { doc, end };
  }

  TP.buildPdf = async function () {
    const m = TP.docModel(), logo = await TP.logoData(m.branch), chart = await TP.chartPNG(3);
    let out;
    for (const k of [1, 0.92, 0.84, 0.76, 0.68, 0.6, 0.52, 0.44, 0.38]) { out = build(k, m, logo, chart); if (out.end <= 280) break; }
    return out.doc.output("blob");
  };
})();
