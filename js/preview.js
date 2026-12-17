/* Belge önizlemesi (HTML). PDF ve Word aynı belge modelini kullanır. */
(function () {
  const TP = window.TP, esc = TP.esc;

  TP.previewHTML = () => {
    const m = TP.docModel(), money = TP.money;
    const logoSrc = TP.logoSrc(m.branch);
    const brand = logoSrc
      ? `<img class="d-logo" src="${esc(logoSrc)}" alt="${esc(m.clinic)}">`
      : `<div class="d-word"><b>${esc(m.clinic.replace(" Premium", ""))}</b>${m.branch === "premium" ? "<i>PREMIUM</i>" : ""}</div>`;
    const info = [["Patient", m.patient.name || ""], ["Date of birth", m.patient.dob ? TP.fmtDate(m.patient.dob) : ""], ["Passport / ID no.", m.patient.idno], ["Phone", m.patient.phone],
      ["Dentist", m.dentist], ["Coordinator", m.coordinator], ["Plan date", m.date]]
      .filter((x, i) => i === 0 || x[1]);
    const infoH = info.map((x) => `<div class="d-i ${x[0] === "Patient" ? "wide" : ""}"><span>${x[0]}</span><b>${esc(x[1]) || '<u class="blank"></u>'}</b></div>`).join("");

    const chart = TP.chartSVG({ interactive: false, marks: TP.marksFor(), legend: true });
    const rows = m.rows.length ? m.rows.map((r) => `<tr><td class="ar">${esc(r.area)}</td><td>${esc(r.name)}</td><td class="c">${r.qty}</td><td class="r">${r.unit ? money(r.unit) : r.incl ? "Included" : "Free"}</td><td class="r"><b>${r.total ? money(r.total) : r.incl ? "Included" : "Free"}</b></td></tr>`).join("")
      : `<tr><td colspan="5" class="empty">No treatments added yet.</td></tr>`;

    let tot = `<div class="d-tl"></div><div class="d-tr">`;
    if (m.discount > 0) {
      tot += `<div class="trow"><span>Subtotal</span><b>${money(m.subtotal)}</b></div>`;
      tot += `<div class="trow g"><span>${esc(m.discountLabel)}${m.discountText ? " (" + esc(m.discountText) + ")" : ""}</span><b>-${money(m.discount)}</b></div>`;
    }
    tot += `<div class="trow big"><span>Total</span><b>${money(m.total)}</b></div></div>`;

    const notes = m.notes ? `<div class="d-sec"><h4>Notes</h4><p>${esc(m.notes).replace(/\n/g, "<br>")}</p></div>` : "";
    const sign = `<div class="d-acc"><h4>Patient acceptance</h4><p>${esc(m.declaration)}</p>
      <div class="sig"><div><u></u><span>Patient name</span></div><div><u></u><span>Signature</span></div><div><u></u><span>Date</span></div></div>
      <div class="sig"><div><u>${esc(m.dentist)}</u><span>Dentist</span></div><div><u></u><span>Signature</span></div><div><u></u><span>Clinic stamp</span></div></div></div>`;
    const foot = `<div class="d-foot"><div>${esc([m.contact.join("   |   "), m.address].filter(Boolean).join("   |   ")) || "&nbsp;"}</div><small>${esc(m.groupLine)}</small></div>`;

    return `<div class="d-head">${brand}<div class="d-ref"><span>TREATMENT PLAN</span><b>${esc(m.no)}</b><em>${esc(m.date)}</em></div></div>
    <div class="d-body">
      <h3 class="d-title">Treatment plan and patient acceptance</h3>
      <div class="d-info">${infoH}</div>
      <div class="d-chart">${chart}<small>Tooth numbers follow the FDI two-digit system (patient's right side is on the left of the chart).</small></div>
      <table class="d-tbl"><thead><tr><th>Tooth / area</th><th>Treatment</th><th class="c">Qty</th><th class="r">Unit price</th><th class="r">Total</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="d-tot">${tot}</div>
      ${notes}${sign}
    </div>${foot}`;
  };
})();
