/* Diş şeması (FDI). Etkileşimli SVG ve dışa aktarma için statik PNG */
(function () {
  const TP = window.TP;
  const W = { 1: 24, 2: 21, 3: 25, 4: 25, 5: 25, 6: 35, 7: 33, 8: 30 };
  const CH = { 1: 32, 2: 30, 3: 34, 4: 30, 5: 30, 6: 28, 7: 27, 8: 26 };
  const RH = { 1: 36, 2: 36, 3: 44, 4: 36, 5: 36, 6: 36, 7: 34, 8: 30 };
  const PAD = 12, MID = 12, YU = 100, YL = 118, HH = 218;
  const f = (n) => Math.round(n * 10) / 10;

  function crownPath(p, w, c) {
    if (p <= 2) return `M2,0H${w - 2}Q${w},0 ${w - 1},-6L${f(w - 3.5)},${-c + 3}Q${f(w / 2)},${-c - 1} 3.5,${-c + 3}L1,-6Q0,0 2,0Z`;
    if (p === 3) return `M2,0H${w - 2}Q${w},0 ${f(w - 0.5)},-8L${f(w / 2)},${-c - 2}L0.5,-8Q0,0 2,0Z`;
    if (p <= 5) return `M2,0H${w - 2}Q${w},0 ${w - 1},-5L${w - 2},${-c + 6}Q${f(w * 0.75)},${-c - 1} ${f(w / 2)},${-c + 4}Q${f(w * 0.25)},${-c - 1} 2,${-c + 6}L1,-5Q0,0 2,0Z`;
    return `M3,0H${w - 3}Q${w},0 ${w},-5V${-c + 6}Q${w},${-c} ${w - 4},${-c}H4Q0,${-c} 0,${-c + 6}V-5Q0,0 3,0Z`;
  }
  function rootPath(p, w, c, r) {
    const t = -c - r, b = -c + 2;
    if (p >= 6) {
      const l = `M3,${b}Q4,${f(t + r * 0.35)} ${f(w * 0.2)},${t}Q${f(w * 0.36)},${f(t + r * 0.45)} ${f(w * 0.45)},${b}Z`;
      const rr = `M${w - 3},${b}Q${w - 4},${f(t + r * 0.35)} ${f(w * 0.8)},${t}Q${f(w * 0.64)},${f(t + r * 0.45)} ${f(w * 0.55)},${b}Z`;
      return l + rr;
    }
    return `M3.5,${b}Q${f(w * 0.3)},${t} ${f(w / 2)},${t}Q${f(w * 0.7)},${t} ${f(w - 3.5)},${b}Z`;
  }
  function screw(w, c, r) {
    const a = f(w * 0.3), b = f(w * 0.7), top = c + r;
    let s = `<path d="M${a},${-c}H${b}V${-(top - 9)}L${f(w / 2)},${-top}L${a},${-(top - 9)}Z" fill="#C3CCD5" stroke="#566574" stroke-width="1"/>`;
    for (let y = c + 6; y < top - 8; y += 6) s += `<path d="M${a - 1.5},${-y}L${b + 1.5},${-(y + 2.5)}" stroke="#566574" stroke-width="1.1" stroke-linecap="round"/>`;
    return s;
  }
  function toothShape(n, marks, interactive) {
    const p = n % 10, w = W[p], c = CH[p], r = RH[p];
    const imp = marks.some((m) => m.mark === "implant"), ext = marks.some((m) => m.mark === "extract");
    const crn = marks.find((m) => m.mark === "crown");
    const dots = [], seen = {};
    marks.forEach((m) => { if (m.mark === "dot" && !seen[m.color]) { seen[m.color] = 1; dots.push(m.color); } });
    let s = "";
    if (imp) s += screw(w, c, r);
    else s += `<path d="${rootPath(p, w, c, r)}" fill="#EFE7D8" stroke="#B9AD96" stroke-width="1"/>`;
    s += `<path d="${crownPath(p, w, c)}" fill="${crn ? crn.color : "#fff"}" fill-opacity="${crn ? 0.3 : 1}" stroke="${crn ? crn.color : "#8B95A1"}" stroke-width="${crn ? 1.6 : 1.1}"/>`;
    if (p >= 6) s += `<path d="M${f(w / 2)},-5V${-c + 6}M6,${f(-c / 2)}Q${f(w / 2)},${f(-c / 2 - 3)} ${w - 6},${f(-c / 2)}" stroke="#D3D8DE" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    else if (p >= 4) s += `<path d="M${f(w / 2)},-4V${-c + 8}" stroke="#D5DAE0" stroke-width="1" fill="none"/>`;
    const step = 7.5, x0 = w / 2 - ((dots.length - 1) * step) / 2;
    dots.slice(0, 4).forEach((col, i) => { s += `<circle cx="${f(x0 + i * step)}" cy="${f(-c / 2)}" r="3.3" fill="${col}" stroke="#fff" stroke-width="1"/>`; });
    if (ext) {
      s = `<g opacity=".45">${s}</g>`;
      const top = c + r;
      s += `<path d="M2,2L${w - 2},${-top}M${w - 2},2L2,${-top}" stroke="#C0392B" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return s;
  }

  function layout() {
    const pos = {}; let x = PAD;
    TP.UPPER.forEach((n, i) => { if (i === 8) x += MID; pos[n] = x; x += W[n % 10]; });
    const width = x + PAD; x = PAD;
    TP.LOWER.forEach((n, i) => { if (i === 8) x += MID; pos[n] = x; x += W[n % 10]; });
    return { pos, width };
  }

  /* opts: {interactive, selected:Set, marks, legend} */
  TP.chartSVG = (opts) => {
    opts = opts || {};
    const { pos, width } = layout(), marks = opts.marks || {}, sel = opts.selected || new Set();
    const legend = opts.legend ? legendSVG(opts, width) : "";
    const H = HH + (legend ? 30 : 0);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" width="${width}" height="${H}" font-family="Inter, Arial, Helvetica, sans-serif" role="img" aria-label="Dental chart">`;
    s += `<path d="M${width / 2},20V198M${PAD},109H${width - PAD}" stroke="#E4DFD5" stroke-width="1" stroke-dasharray="3 4" fill="none"/>`;
    TP.ALL.forEach((n) => {
      const up = n < 30 && n > 10, p = n % 10, w = W[p], isSel = sel.has(n), m = marks[n] || [];
      const yo = up ? YU : YL, hh = CH[p] + RH[p];
      let g = `<g class="tooth${isSel ? " sel" : ""}" data-n="${n}" transform="translate(${pos[n]},${yo})">`;
      const ry = up ? -hh - 5 : -5;
      g += `<rect class="tbg" x="-2" y="${ry}" width="${w + 4}" height="${hh + 10}" rx="6" fill="${isSel ? "#B8873B" : "transparent"}" fill-opacity="${isSel ? 0.18 : 1}" ${isSel ? 'stroke="#B8873B" stroke-width="1.4"' : ""}/>`;
      g += `<g ${up ? "" : 'transform="scale(1,-1)"'}>${toothShape(n, m, opts.interactive)}</g>`;
      g += `<text x="${f(w / 2)}" y="${up ? -87 : 95}" font-size="11" font-weight="${isSel ? 700 : 600}" fill="${isSel ? "#8A5E1B" : "#52606D"}" text-anchor="middle">${n}</text>`;
      if (opts.interactive) g += `<rect class="hit" x="-2" y="${ry - 10}" width="${w + 4}" height="${hh + 30}" fill="transparent"/>`;
      s += g + "</g>";
    });
    return s + legend + "</svg>";
  };

  function legendSVG(opts, width) {
    const used = {}; let imp = false, ext = false; const mk = TP.marksFor();
    Object.keys(mk).forEach((n) => mk[n].forEach((l) => { if (l.mark === "implant") imp = true; else if (l.mark === "extract") ext = true; else if (l.mark !== "none") used[l.cat] = true; }));
    const items = [];
    if (imp) items.push({ t: TP.L().implantL, k: "imp" });
    TP.cats.forEach((c) => { if (used[c.id]) items.push({ t: TP.L().cats[c.id] || c.label, k: "dot", c: c.color }); });
    if (ext) items.push({ t: TP.L().extraction, k: "ext" });
    if (!items.length) return "";
    const wd = items.map((i) => i.t.length * 5.6 + 30), tot = wd.reduce((a, b) => a + b, 0);
    let x = (width - tot) / 2, y = HH + 14, s = "";
    items.forEach((it, i) => {
      if (it.k === "dot") s += `<circle cx="${f(x + 6)}" cy="${y - 3}" r="4.5" fill="${it.c}"/>`;
      else if (it.k === "imp") s += `<rect x="${f(x + 3)}" y="${y - 9}" width="6" height="12" rx="1.5" fill="#C3CCD5" stroke="#566574"/>`;
      else s += `<path d="M${f(x + 1)},${y - 8}l10,10M${f(x + 11)},${y - 8}l-10,10" stroke="#C0392B" stroke-width="2" stroke-linecap="round"/>`;
      s += `<text x="${f(x + 16)}" y="${y}" font-size="10.5" fill="#52606D">${TP.esc(it.t)}</text>`;
      x += wd[i];
    });
    return s;
  }

  TP.chartPNG = (scale) => new Promise((res, rej) => {
    scale = scale || 3;
    const svg = TP.chartSVG({ interactive: false, marks: TP.marksFor(), legend: true });
    const m = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/), w = +m[1], h = +m[2];
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
    const im = new Image();
    im.onload = () => {
      const c = document.createElement("canvas"); c.width = Math.round(w * scale); c.height = Math.round(h * scale);
      const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res({ dataUrl: c.toDataURL("image/png"), w, h });
    };
    im.onerror = rej; im.src = url;
  });
})();
