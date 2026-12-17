/* Varsayılan fiyat listesi ve klinik bilgileri.
   NOT: Fiyatlar ÖRNEKTİR. Uygulamadaki Ayarlar > Fiyat listesi bölümünden değiştir.
   Bu dosyadaki fiyatları değiştirirsen PRICE_VERSION sayısını artır. */
window.TP_DATA = {
  PRICE_VERSION: 4,
  branches: {
    standard: { name: "Lara Smile", prefix: "LS" },
    premium: { name: "Lara Smile Premium", prefix: "LSP" }
  },
  logos: { standard: "", premium: window.TP_LOGO_PREMIUM || "assets/logo-premium.png" },
  tagline: "Dental Clinic, Antalya, Turkiye",
  groupLine: "Part of the Lara Smile group: Medworld, Cosmos Clinic, MTT Medical Tourism Turkey, Renua Clinic",
  cats: [
    { id: "package", label: "Packages", color: "#7A4FB0" },
    { id: "implant", label: "Implant", color: "#2B6CB0" },
    { id: "crown", label: "Crown / Veneer", color: "#B8873B" },
    { id: "resto", label: "Filling / Root canal", color: "#2F9E8F" },
    { id: "surgery", label: "Surgery", color: "#C65A4B" },
    { id: "general", label: "Jaw / General", color: "#6B7A8C" }
  ],
  /* scope: tooth = diş başına, arch = çene başına (üst/alt), gen = adet */
  items: [
    { id: "imp_str", cat: "implant", name: "Dental implant (Straumann)", scope: "tooth", price: 750, mark: "implant" },
    { id: "imp_nob", cat: "implant", name: "Dental implant (Nobel Biocare)", scope: "tooth", price: 700, mark: "implant" },
    { id: "imp_neo", cat: "implant", name: "Dental implant (Neodent)", scope: "tooth", price: 450, mark: "implant" },
    { id: "imp_mis", cat: "implant", name: "Dental implant (MIS)", scope: "tooth", price: 400, mark: "implant" },
    { id: "tibar", cat: "implant", name: "Titanium bar (per jaw)", scope: "arch", price: 0, mark: "none", incl: true },
    { id: "abut", cat: "implant", name: "Implant abutment", scope: "tooth", price: 80, mark: "dot" },
    { id: "imp_crn", cat: "implant", name: "Zirconia crown on implant", scope: "tooth", price: 250, mark: "crown" },

    { id: "zir", cat: "crown", name: "Zirconia crown", scope: "tooth", price: 180, mark: "crown" },
    { id: "emax", cat: "crown", name: "E.max crown", scope: "tooth", price: 220, mark: "crown" },
    { id: "pfm", cat: "crown", name: "Porcelain-fused-to-metal crown", scope: "tooth", price: 110, mark: "crown" },
    { id: "vnr", cat: "crown", name: "Porcelain veneer (E.max)", scope: "tooth", price: 250, mark: "crown" },
    { id: "bond", cat: "crown", name: "Composite bonding", scope: "tooth", price: 90, mark: "crown" },
    { id: "inlay", cat: "crown", name: "Ceramic inlay / onlay", scope: "tooth", price: 200, mark: "crown" },
    { id: "temp", cat: "crown", name: "Temporary crown", scope: "tooth", price: 30, mark: "dot" },

    { id: "fill", cat: "resto", name: "Composite filling", scope: "tooth", price: 60, mark: "dot" },
    { id: "rct", cat: "resto", name: "Root canal treatment", scope: "tooth", price: 120, mark: "dot" },
    { id: "rct2", cat: "resto", name: "Root canal re-treatment", scope: "tooth", price: 160, mark: "dot" },
    { id: "post", cat: "resto", name: "Post and core", scope: "tooth", price: 50, mark: "dot" },

    { id: "ext", cat: "surgery", name: "Tooth extraction", scope: "tooth", price: 40, mark: "extract" },
    { id: "exts", cat: "surgery", name: "Surgical extraction", scope: "tooth", price: 90, mark: "extract" },
    { id: "wis", cat: "surgery", name: "Wisdom tooth extraction", scope: "tooth", price: 120, mark: "extract" },
    { id: "bone", cat: "surgery", name: "Bone graft (per site)", scope: "gen", price: 200, mark: "dot" },
    { id: "sinus", cat: "surgery", name: "Sinus lift (per site)", scope: "gen", price: 350, mark: "dot" },

    { id: "ao4", cat: "package", name: "All-on-4 (per jaw)", scope: "pkg", price: 0, mark: "none", expand: { imp: [2, 4], crown: 6, bar: true } },
    { id: "ao6", cat: "package", name: "All-on-6 (per jaw)", scope: "pkg", price: 0, mark: "none", expand: { imp: [2, 4, 6], crown: 6, bar: true } },
    { id: "zfa", cat: "package", name: "Zirconia crowns, full arch (per jaw)", scope: "pkg", price: 0, mark: "none", expand: { crown: 7, crownId: "zir" } },
    { id: "hol", cat: "package", name: "Hollywood smile, 10 veneers (per jaw)", scope: "pkg", price: 0, mark: "none", expand: { crown: 5, crownId: "vnr" } },
    { id: "zsm", cat: "package", name: "Zirconia smile design, 10 crowns (per jaw)", scope: "pkg", price: 0, mark: "none", expand: { crown: 5, crownId: "zir" } },
    { id: "ng", cat: "general", name: "Night guard (per jaw)", scope: "arch", price: 100, mark: "none" },
    { id: "wht", cat: "general", name: "Teeth whitening (both jaws)", scope: "gen", price: 150, mark: "none" },
    { id: "scl", cat: "general", name: "Scaling and polishing", scope: "gen", price: 50, mark: "none" },
    { id: "ct", cat: "general", name: "3D CT scan", scope: "gen", price: 50, mark: "none" },
    { id: "xr", cat: "general", name: "Panoramic X-ray", scope: "gen", price: 0, mark: "none" }
  ],
  declaration: "I confirm that I have read and understood this treatment plan, including the treatments, tooth numbers and prices listed above. The treatments have been explained to me and my questions have been answered. I accept this plan and agree to proceed."
};
