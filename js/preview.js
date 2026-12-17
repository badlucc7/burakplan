/* Belge önizlemesi (HTML). PDF ve Word aynı belge modelini kullanır. */
(function () {
  const TP = window.TP, esc = TP.esc;

  TP.previewHTML = () => {
    const m = TP.docModel(), money = TP.money;
    const logoSrc = TP.logoSrc(m.branch);
    const brand = logoSrc
      ? `<img class="d-logo" src="${esc(logoSrc)}" alt="${esc(m.clinic)}">`
      : `<div class="d-word"><b>${esc(m.clinic.replace(" Premium", ""))}</b>${m.branch === "premium" ? "<i>PREMIUM</i>" : ""}</div>`;
    const L = m.L, info = m.infoRows;
    const infoH = info.map((x, i) => `<div class="d-i ${i === 0 ? "wide" : ""}"><span>${x[0]}</span><b>${esc(x[1]) || '<u class="blank"></u>'}</b></div>`).join("");

    const chart = TP.chartSVG({ interactive: false, marks: TP.marksFor(), legend: true });
    const rows = m.rows.length ? m.rows.map((r) => `<tr><td class="ar">${esc(r.area)}</td><td>${esc(r.name)}</td><td class="c">${r.qty}</td><td class="r">${r.unit ? money(r.unit) : r.incl ? L.incl : L.free}</td><td class="r"><b>${r.total ? money(r.total) : r.incl ? L.incl : L.free}</b></td></tr>`).join("")
      : `<tr><td colspan="5" class="empty">${L.none}</td></tr>`;

    let tot = `<div class="d-tl"></div><div class="d-tr">`;
    if (m.discount > 0) {
      tot += `<div class="trow"><span>${L.subtotal}</span><b>${money(m.subtotal)}</b></div>`;
      tot += `<div class="trow g"><span>${esc(m.discountLabel)}${m.discountText ? " (" + esc(m.discountText) + ")" : ""}</span><b>-${money(m.discount)}</b></div>`;
    }
    tot += `<div class="trow big"><span>${L.grand}</span><b>${money(m.total)}</b></div></div>`;

    const notes = m.notes ? `<div class="d-sec"><h4>${L.notes}</h4><p>${esc(m.notes).replace(/\n/g, "<br>")}</p></div>` : "";
    const sign = `<div class="d-acc"><h4>${L.accept}</h4><p>${esc(m.declaration)}</p>
      <div class="sig"><div><u></u><span>${L.pname}</span></div><div><u></u><span>${L.sign}</span></div><div><u></u><span>${L.date}</span></div></div>
      <div class="sig"><div><u>${esc(m.dentist)}</u><span>${L.dentist}</span></div><div><u></u><span>${L.sign}</span></div><div><u></u><span>${L.stamp}</span></div></div></div>`;
    const foot = `<div class="d-foot"><div>${esc([m.contact.join("   |   "), m.address].filter(Boolean).join("   |   ")) || "&nbsp;"}</div><small>${esc(m.groupLine)}</small></div>`;

    return `<div class="d-head">${brand}<div class="d-ref"><span>${L.plan}</span><b>${esc(m.no)}</b><em>${esc(m.date)}</em></div></div>
    <div class="d-body">
      <h3 class="d-title">${L.title}</h3>
      <div class="d-info">${infoH}</div>
      <div class="d-chart">${chart}<small>${esc(L.fdi)}</small></div>
      <table class="d-tbl"><thead><tr><th>${L.area}</th><th>${L.treatment}</th><th class="c">${L.qty}</th><th class="r">${L.unit}</th><th class="r">${L.grand}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="d-tot">${tot}</div>
      ${notes}${sign}
    </div>${foot}`;
  };
})();
