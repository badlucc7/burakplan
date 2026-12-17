/* Word çıktısı (.docx), düzenlenebilir. docx kütüphanesi. */
(function () {
  const TP = window.TP;
  const bytes = (u) => { const b = atob(u.split(",")[1]); const a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return a; };

  TP.buildDocx = async function () {
    const D = window.docx;
    const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, BorderStyle, ShadingType, ImageRun, Footer, Header, PageNumber, TabStopType, VerticalAlign, TableLayoutType, HeightRule } = D;
    const m = TP.docModel(), money = TP.money;
    const NAVY = "10263A", GOLD = "B8873B", GOLDD = "8A5E1B", TINT = "F4EAD7", INK = "14212C", MUTED = "66727E", LINE = "E4DFD5", FONT = "Calibri";
    const logo = await TP.logoData(m.branch);
    const chart = await TP.chartPNG(3);

    const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
    const noB = { top: NB, bottom: NB, left: NB, right: NB };
    const hair = (c = LINE, s = 4) => ({ style: BorderStyle.SINGLE, size: s, color: c });
    const R = (t, o = {}) => new TextRun({ text: String(t), font: FONT, size: Math.round((o.size || 10) * 2), bold: !!o.bold, color: o.color || INK, characterSpacing: o.sp, break: o.br });
    const P = (runs, o = {}) => new Paragraph({ children: [].concat(runs), alignment: o.align, spacing: { before: o.before || 0, after: o.after || 0 }, keepNext: o.keepNext, keepLines: o.keepLines });
    const cell = (kids, w, o = {}) => new TableCell({
      children: [].concat(kids), width: { size: w, type: WidthType.DXA }, verticalAlign: o.v || VerticalAlign.TOP, borders: o.borders || noB,
      shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
      margins: { top: o.mt == null ? 50 : o.mt, bottom: o.mb == null ? 50 : o.mb, left: o.ml == null ? 0 : o.ml, right: o.mr == null ? 0 : o.mr }, columnSpan: o.span
    });
    const table = (rows, w) => new Table({ rows, width: { size: w.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: w, layout: TableLayoutType.FIXED, borders: { ...noB, insideHorizontal: NB, insideVertical: NB } });
    const nrows = m.rows.length + (m.notes ? 1 : 0);
    const T = nrows <= 4 ? 0 : nrows <= 7 ? 1 : nrows <= 11 ? 2 : nrows <= 16 ? 3 : 4;
    const LH = [60, 52, 46, 40, 34][T], HP = [240, 190, 150, 120, 90][T], CWP = [440, 390, 340, 300, 260][T], RP = [90, 60, 40, 28, 18][T], FS = [10.5, 10, 9.5, 9, 8.5][T], IM = [70, 50, 36, 26, 20][T], SH = [600, 520, 440, 380, 340][T], G1 = [180, 120, 80, 50, 30][T];
    const CW = 9638;
    const gap = (n) => new Paragraph({ children: [], spacing: { before: n } });

    /* ---- başlık bandı ---- */
    let brand;
    if (logo) {
      const k = Math.min(210 / logo.w, LH / logo.h);
      brand = [new Paragraph({ children: [new ImageRun({ type: "png", data: bytes(logo.dataUrl), transformation: { width: Math.round(logo.w * k), height: Math.round(logo.h * k) }, altText: { name: m.clinic, description: m.clinic, title: m.clinic } })] })];
    } else {
      brand = [P(R(m.clinic.replace(" Premium", ""), { size: 22, bold: true, color: "FFFFFF" }))];
      if (m.branch === "premium") brand.push(P(R("PREMIUM", { size: 8, bold: true, color: "D9B26D", sp: 40 }), { before: 20 }));
    }
    const head = table([new TableRow({ children: [
      cell(brand, 5400, { fill: NAVY, v: VerticalAlign.CENTER, mt: HP, mb: HP, ml: 320 }),
      cell([
        P(R("TREATMENT PLAN", { size: 8, bold: true, color: "D9B26D", sp: 30 }), { align: AlignmentType.RIGHT }),
        P(R(m.no, { size: 16, bold: true, color: "FFFFFF" }), { align: AlignmentType.RIGHT, before: 30 }),
        P(R(m.date, { size: 9.5, color: "A9BACB" }), { align: AlignmentType.RIGHT, before: 20 })
      ], CW - 5400, { fill: NAVY, v: VerticalAlign.CENTER, mt: HP, mb: HP, mr: 320 })
    ] })], [5400, CW - 5400]);

    /* ---- bilgi ---- */
    const info = [["Patient", m.patient.name || ""], ["Date of birth", m.patient.dob ? TP.fmtDate(m.patient.dob) : ""], ["Passport / ID no.", m.patient.idno], ["Phone", m.patient.phone],
      ["Dentist", m.dentist], ["Coordinator", m.coordinator], ["Plan date", m.date]].filter((x, i) => i === 0 || x[1]);
    const rest = info.slice(1), iw = [3200, 3200, CW - 6400], irows = [];
    irows.push(new TableRow({ children: [cell([P(R("PATIENT", { size: 8, color: MUTED, sp: 20 })), P(R(info[0][1] || " ", { size: 14, bold: true }), { before: 20 })], CW, { span: 3, borders: { ...noB, bottom: hair(LINE, 4) }, mb: 100 })] }));
    for (let i = 0; i < rest.length; i += 3) {
      irows.push(new TableRow({ cantSplit: true, children: [0, 1, 2].map((j) => { const it = rest[i + j]; return cell(it ? [P(R(it[0].toUpperCase(), { size: 7.5, color: MUTED, sp: 20 })), P(R(it[1], { size: 10.5, bold: true }), { before: 10 })] : [], iw[j], { mt: IM, mb: 30 }); }) }));
    }
    const infoTable = new Table({ rows: irows, width: { size: CW, type: WidthType.DXA }, columnWidths: iw, layout: TableLayoutType.FIXED, borders: { ...noB, insideHorizontal: NB, insideVertical: NB } });

    /* ---- şema ---- */
    const cwpx = CWP, chpx = Math.round((cwpx * chart.h) / chart.w);
    const chartP = new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 20 }, children: [new ImageRun({ type: "png", data: bytes(chart.dataUrl), transformation: { width: cwpx, height: chpx }, altText: { name: "Dental chart", description: "Dental chart", title: "Dental chart" } })] });
    const fdi = P(R("Tooth numbers follow the FDI two-digit system (patient's right side is on the left of the chart).", { size: 7.5, color: "8A95A0" }), { align: AlignmentType.CENTER, after: 80 });

    /* ---- kalemler ---- */
    const CWS = [2300, 3600, 700, 1500, 1538];
    const th = (t, w, al) => cell(P(R(t, { size: 8, bold: true, color: GOLDD, sp: 20 }), { align: al }), w, { borders: { ...noB, bottom: hair(GOLD, 10) }, mt: 90, mb: 70, ml: al ? 0 : 60 });
    const rows = [new TableRow({ tableHeader: true, cantSplit: true, children: [th("TOOTH / AREA", CWS[0]), th("TREATMENT", CWS[1]), th("QTY", CWS[2], AlignmentType.CENTER), th("UNIT PRICE", CWS[3], AlignmentType.RIGHT), th("TOTAL", CWS[4], AlignmentType.RIGHT)] })];
    if (!m.rows.length) rows.push(new TableRow({ children: [cell(P(R("No treatments added.", { size: 10, color: MUTED }), { align: AlignmentType.CENTER }), CW, { span: 5, mt: 200, mb: 200 })] }));
    m.rows.forEach((r) => {
      const b = { ...noB, bottom: hair(LINE, 4) };
      rows.push(new TableRow({ cantSplit: true, children: [
        cell(P(R(r.area, { size: FS, bold: true })), CWS[0], { borders: b, mt: RP, mb: RP, ml: 60, mr: 100 }),
        cell(P(R(r.name, { size: FS })), CWS[1], { borders: b, mt: RP, mb: RP, mr: 100 }),
        cell(P(R(r.qty, { size: FS }), { align: AlignmentType.CENTER }), CWS[2], { borders: b, mt: RP, mb: RP }),
        cell(P(R(r.unit ? money(r.unit) : r.incl ? "Included" : "Free", { size: FS }), { align: AlignmentType.RIGHT }), CWS[3], { borders: b, mt: RP, mb: RP }),
        cell(P(R(r.total ? money(r.total) : r.incl ? "Included" : "Free", { size: FS, bold: true }), { align: AlignmentType.RIGHT }), CWS[4], { borders: b, mt: RP, mb: RP })
      ] }));
    });
    const items = table(rows, CWS);

    /* ---- toplam ---- */
    const SW = [4700, 2900, 2038], sr = [];
    const left = [];
    if (m.discount > 0) {
      sr.push(new TableRow({ children: [cell(left, SW[0]), cell(P(R("Subtotal", { size: 10.5, color: MUTED })), SW[1]), cell(P(R(money(m.subtotal), { size: 10.5, color: MUTED }), { align: AlignmentType.RIGHT }), SW[2])] }));
      sr.push(new TableRow({ children: [cell([], SW[0]), cell(P(R(m.discountLabel + (m.discountText ? " (" + m.discountText + ")" : ""), { size: 10.5, color: MUTED })), SW[1]), cell(P(R("-" + money(m.discount), { size: 10.5, bold: true, color: "1F7A4D" }), { align: AlignmentType.RIGHT }), SW[2])] }));
    }
    sr.push(new TableRow({ children: [cell(m.discount > 0 ? [] : left, SW[0], { mt: 100 }),
      cell(P(R("Total", { size: 11.5, bold: true })), SW[1], { fill: TINT, v: VerticalAlign.CENTER, mt: 100, mb: 100, ml: 160 }),
      cell(P(R(money(m.total), { size: 17, bold: true, color: GOLDD }), { align: AlignmentType.RIGHT }), SW[2], { fill: TINT, v: VerticalAlign.CENTER, mt: 70, mb: 70, mr: 160 })] }));
    const sums = table(sr, SW);

    /* ---- not / şartlar ---- */
    const blocks = [];
    if (m.notes) {
      blocks.push(P(R("NOTES", { size: 8, bold: true, color: MUTED, sp: 20 }), { before: 160, keepNext: true }));
      m.notes.split(/\n/).forEach((l) => blocks.push(P(R(l, { size: 10.5 }), { before: 30 })));
    }

    /* ---- onay ---- */
    const box = { top: hair("C9D4DA", 6), bottom: hair("C9D4DA", 6), left: hair("C9D4DA", 6), right: hair("C9D4DA", 6) };
    const sigLine = { ...noB, bottom: hair("9FB0B9", 6) };
    const sw = [3000, 250, 3500, 250, 2200];
    const lbl = (t) => P(R(t, { size: 7.5, color: MUTED }), { before: 40 });
    const sigRow = (a, b, c, dentist) => [
      new TableRow({ height: { value: SH, rule: HeightRule.EXACT }, cantSplit: true, children: [
        cell(dentist ? P(R(dentist, { size: 10.5 })) : [], sw[0], { borders: sigLine, v: VerticalAlign.BOTTOM }), cell([], sw[1]), cell([], sw[2], { borders: sigLine }), cell([], sw[3]), cell([], sw[4], { borders: sigLine })
      ] }),
      new TableRow({ cantSplit: true, children: [cell(lbl(a), sw[0]), cell([], sw[1]), cell(lbl(b), sw[2]), cell([], sw[3]), cell(lbl(c), sw[4])] })
    ];
    const sigT = table([...sigRow("Patient name", "Signature", "Date"), ...sigRow("Dentist", "Signature", "Clinic stamp", m.dentist)], sw);
    const accept = new Table({
      rows: [new TableRow({ cantSplit: true, children: [new TableCell({
        children: [P(R("Patient acceptance", { size: 11, bold: true }), { keepNext: true }), P(R(m.declaration, { size: 9.5, color: MUTED }), { before: 40, after: 60, keepNext: true }), sigT],
        width: { size: CW, type: WidthType.DXA }, borders: box, margins: { top: 140, bottom: 100, left: 260, right: 260 }
      })] })],
      width: { size: CW, type: WidthType.DXA }, columnWidths: [CW], layout: TableLayoutType.FIXED
    });

    /* ---- altbilgi ---- */
    const contact = [m.contact.join("   |   "), m.address].filter(Boolean).join("   |   ");
    const foot = new Footer({ children: [
      new Paragraph({ border: { top: hair(LINE, 6) }, spacing: { after: 20 }, tabStops: [{ type: TabStopType.RIGHT, position: CW }], children: [
        R(contact || " ", { size: 8.5 }), new TextRun({ text: "\t", font: FONT, size: 17 }),
        new TextRun({ text: "Page ", font: FONT, size: 17, color: MUTED }), new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 17, color: MUTED }),
        new TextRun({ text: " of ", font: FONT, size: 17, color: MUTED }), new TextRun({ children: [PageNumber.TOTAL_PAGES], font: FONT, size: 17, color: MUTED })
      ] }),
      P(R(m.groupLine, { size: 7, color: "8A95A0" }))
    ] });

    const doc = new Document({
      creator: m.clinic, title: `${m.clinic} Treatment Plan ${m.no}`, description: m.patient.name || "",
      styles: { default: { document: { run: { font: FONT, size: 21, color: INK } } } },
      sections: [{
        properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 600, bottom: 1200, left: 1134, right: 1134, footer: 400 } } },
        footers: { default: foot },
        children: [head, gap(G1), P(R("Treatment plan and patient acceptance", { size: 15, bold: true }), { after: 120 }), infoTable, chartP, fdi, items, gap(80), sums, ...blocks, gap(G1 + 60), accept]
      }]
    });
    return Packer.toBlob(doc);
  };
})();
