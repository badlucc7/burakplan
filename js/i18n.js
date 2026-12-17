/* Belge dilleri: en, ru, de, fr, tr. Arayüz Türkçe kalır, sadece çıktı belgesi çevrilir. */
(function () {
  const TP = window.TP, D = window.TP_DATA;
  TP.langs = [["en", "EN"], ["ru", "RU"], ["de", "DE"], ["fr", "FR"], ["tr", "TR"]];
  const LOC = { en: "en-GB", ru: "ru-RU", de: "de-DE", fr: "fr-FR", tr: "tr-TR" };
  const GL = "Lara Smile: Medworld, Cosmos Clinic, MTT Medical Tourism Turkey, Renua Clinic";
  const L = {
    en: { plan: "TREATMENT PLAN", title: "Treatment plan and patient acceptance", patient: "Patient", dob: "Date of birth", idno: "Passport / ID no.", phone: "Phone", dentist: "Dentist", coordinator: "Coordinator", planDate: "Plan date",
      area: "TOOTH / AREA", treatment: "TREATMENT", qty: "QTY", unit: "UNIT PRICE", total: "TOTAL", subtotal: "Subtotal", discount: "Discount", grand: "Total", notes: "Notes", accept: "Patient acceptance", decl: D.declaration,
      pname: "Patient name", sign: "Signature", date: "Date", stamp: "Clinic stamp", free: "Free", incl: "Included", upper: "Upper jaw", lower: "Lower jaw", general: "General", none: "No treatments added.",
      fdi: "Tooth numbers follow the FDI two-digit system (patient's right side is on the left of the chart).", group: "Part of the " + GL, page: "Page", of: "of",
      cats: { implant: "Implant", crown: "Crown / Veneer", resto: "Filling / Root canal", surgery: "Surgery", general: "Jaw / General", package: "Packages" }, extraction: "Extraction", implantL: "Implant" },
    ru: { plan: "ПЛАН ЛЕЧЕНИЯ", title: "План лечения и согласие пациента", patient: "Пациент", dob: "Дата рождения", idno: "Паспорт / ID", phone: "Телефон", dentist: "Врач", coordinator: "Координатор", planDate: "Дата плана",
      area: "ЗУБ / ОБЛАСТЬ", treatment: "ЛЕЧЕНИЕ", qty: "КОЛ-ВО", unit: "ЦЕНА", total: "СУММА", subtotal: "Подытог", discount: "Скидка", grand: "Итого", notes: "Примечания", accept: "Согласие пациента",
      decl: "Я подтверждаю, что прочитал(а) и понял(а) данный план лечения, включая перечисленные процедуры, номера зубов и цены. Процедуры были мне объяснены, на мои вопросы получены ответы. Я принимаю этот план и согласен(на) начать лечение.",
      pname: "Имя пациента", sign: "Подпись", date: "Дата", stamp: "Печать клиники", free: "Бесплатно", incl: "Включено", upper: "Верхняя челюсть", lower: "Нижняя челюсть", general: "Общее", none: "Процедуры не добавлены.",
      fdi: "Номера зубов указаны по системе FDI (правая сторона пациента находится слева на схеме).", group: "Входит в группу " + GL, page: "Стр.", of: "из",
      cats: { implant: "Имплант", crown: "Коронка / Винир", resto: "Пломба / Каналы", surgery: "Хирургия", general: "Челюсть / Общее", package: "Пакеты" }, extraction: "Удаление", implantL: "Имплант" },
    de: { plan: "BEHANDLUNGSPLAN", title: "Behandlungsplan und Einverständnis des Patienten", patient: "Patient", dob: "Geburtsdatum", idno: "Reisepass / Ausweis-Nr.", phone: "Telefon", dentist: "Zahnarzt", coordinator: "Koordinator", planDate: "Plandatum",
      area: "ZAHN / BEREICH", treatment: "BEHANDLUNG", qty: "MENGE", unit: "EINZELPREIS", total: "GESAMT", subtotal: "Zwischensumme", discount: "Rabatt", grand: "Gesamtsumme", notes: "Anmerkungen", accept: "Einverständnis des Patienten",
      decl: "Hiermit bestätige ich, dass ich diesen Behandlungsplan, einschließlich der aufgeführten Behandlungen, Zahnnummern und Preise, gelesen und verstanden habe. Die Behandlungen wurden mir erklärt und meine Fragen wurden beantwortet. Ich akzeptiere diesen Plan und stimme der Durchführung zu.",
      pname: "Name des Patienten", sign: "Unterschrift", date: "Datum", stamp: "Praxisstempel", free: "Kostenlos", incl: "Inklusive", upper: "Oberkiefer", lower: "Unterkiefer", general: "Allgemein", none: "Keine Behandlungen hinzugefügt.",
      fdi: "Die Zahnnummern folgen dem FDI-System (die rechte Seite des Patienten befindet sich links im Schema).", group: "Teil der Gruppe " + GL, page: "Seite", of: "von",
      cats: { implant: "Implantat", crown: "Krone / Veneer", resto: "Füllung / Wurzelkanal", surgery: "Chirurgie", general: "Kiefer / Allgemein", package: "Pakete" }, extraction: "Extraktion", implantL: "Implantat" },
    fr: { plan: "PLAN DE TRAITEMENT", title: "Plan de traitement et accord du patient", patient: "Patient", dob: "Date de naissance", idno: "Passeport / N° d'identité", phone: "Téléphone", dentist: "Dentiste", coordinator: "Coordinateur", planDate: "Date du plan",
      area: "DENT / ZONE", treatment: "TRAITEMENT", qty: "QTÉ", unit: "PRIX UNIT.", total: "TOTAL", subtotal: "Sous-total", discount: "Remise", grand: "Total", notes: "Remarques", accept: "Accord du patient",
      decl: "Je confirme avoir lu et compris ce plan de traitement, y compris les traitements, les numéros de dents et les prix indiqués ci-dessus. Les traitements m'ont été expliqués et mes questions ont reçu une réponse. J'accepte ce plan et je consens à y procéder.",
      pname: "Nom du patient", sign: "Signature", date: "Date", stamp: "Cachet de la clinique", free: "Gratuit", incl: "Inclus", upper: "Mâchoire supérieure", lower: "Mâchoire inférieure", general: "Général", none: "Aucun traitement ajouté.",
      fdi: "Les numéros de dents suivent le système FDI (le côté droit du patient est à gauche du schéma).", group: "Fait partie du groupe " + GL, page: "Page", of: "sur",
      cats: { implant: "Implant", crown: "Couronne / Facette", resto: "Obturation / Canal", surgery: "Chirurgie", general: "Mâchoire / Général", package: "Forfaits" }, extraction: "Extraction", implantL: "Implant" },
    tr: { plan: "TEDAVİ PLANI", title: "Tedavi planı ve hasta onayı", patient: "Hasta", dob: "Doğum tarihi", idno: "Pasaport / Kimlik no", phone: "Telefon", dentist: "Diş hekimi", coordinator: "Koordinatör", planDate: "Plan tarihi",
      area: "DİŞ / BÖLGE", treatment: "TEDAVİ", qty: "ADET", unit: "BİRİM FİYAT", total: "TOPLAM", subtotal: "Ara toplam", discount: "İndirim", grand: "Genel toplam", notes: "Notlar", accept: "Hasta onayı",
      decl: "Bu tedavi planını, yukarıda yazılı tedavileri, diş numaralarını ve fiyatları okuduğumu ve anladığımı onaylarım. Tedaviler bana anlatıldı ve sorularım yanıtlandı. Bu planı kabul ediyor ve tedaviye başlanmasına onay veriyorum.",
      pname: "Hasta adı", sign: "İmza", date: "Tarih", stamp: "Klinik kaşesi", free: "Ücretsiz", incl: "Dahil", upper: "Üst çene", lower: "Alt çene", general: "Genel", none: "Tedavi eklenmedi.",
      fdi: "Diş numaraları FDI sistemine göredir (hastanın sağ tarafı şemada soldadır).", group: "Lara Smile grubunun bir parçasıdır: " + GL.replace("Lara Smile: ", ""), page: "Sayfa", of: "/",
      cats: { implant: "İmplant", crown: "Kron / Veneer", resto: "Dolgu / Kanal", surgery: "Cerrahi", general: "Çene / Genel", package: "Paketler" }, extraction: "Çekim", implantL: "İmplant" }
  };
  const IMP = { en: "Dental implant (%)", ru: "Зубной имплант (%)", de: "Zahnimplantat (%)", fr: "Implant dentaire (%)", tr: "Diş implantı (%)" };
  const N = { // ru, de, fr, tr
    abut: ["Абатмент импланта", "Implantat-Abutment", "Pilier implantaire", "İmplant abutment"],
    tibar: ["Титановая балка (на челюсть)", "Titanbalken (pro Kiefer)", "Barre en titane (par mâchoire)", "Titanyum bar (çene başına)"],
    imp_crn: ["Циркониевая коронка на имплант", "Zirkonkrone auf Implantat", "Couronne en zircone sur implant", "İmplant üzeri zirkonyum kron"],
    zir: ["Циркониевая коронка", "Zirkonkrone", "Couronne en zircone", "Zirkonyum kron"],
    emax: ["Коронка E.max", "E.max-Krone", "Couronne E.max", "E.max kron"],
    pfm: ["Металлокерамическая коронка", "Metallkeramikkrone", "Couronne céramo-métallique", "Metal destekli porselen kron"],
    vnr: ["Керамический винир (E.max)", "Keramikveneer (E.max)", "Facette en céramique (E.max)", "Porselen veneer (E.max)"],
    bond: ["Композитная реставрация (бондинг)", "Composite-Bonding", "Bonding composite", "Kompozit bonding"],
    inlay: ["Керамическая вкладка (inlay / onlay)", "Keramik-Inlay / Onlay", "Inlay / onlay en céramique", "Seramik inlay / onlay"],
    temp: ["Временная коронка", "Provisorische Krone", "Couronne provisoire", "Geçici kron"],
    fill: ["Композитная пломба", "Kompositfüllung", "Obturation composite", "Kompozit dolgu"],
    rct: ["Лечение корневых каналов", "Wurzelkanalbehandlung", "Traitement de canal", "Kanal tedavisi"],
    rct2: ["Повторное лечение корневых каналов", "Wurzelkanal-Revision", "Retraitement endodontique", "Kanal tedavisinin yenilenmesi"],
    post: ["Штифтовая культевая вкладка", "Stiftaufbau", "Reconstitution corono-radiculaire", "Post ve kor"],
    ext: ["Удаление зуба", "Zahnextraktion", "Extraction dentaire", "Diş çekimi"],
    exts: ["Хирургическое удаление зуба", "Chirurgische Zahnentfernung", "Extraction chirurgicale", "Cerrahi diş çekimi"],
    wis: ["Удаление зуба мудрости", "Weisheitszahnentfernung", "Extraction de dent de sagesse", "Yirmi yaş dişi çekimi"],
    bone: ["Костная пластика (на область)", "Knochenaufbau (pro Stelle)", "Greffe osseuse (par site)", "Kemik grefti (bölge başına)"],
    sinus: ["Синус-лифтинг (на область)", "Sinuslift (pro Stelle)", "Sinus lift (par site)", "Sinüs lifting (bölge başına)"],
    ng: ["Ночная капа (на челюсть)", "Aufbissschiene (pro Kiefer)", "Gouttière nocturne (par mâchoire)", "Gece plağı (çene başına)"],
    wht: ["Отбеливание зубов (обе челюсти)", "Zahnaufhellung (beide Kiefer)", "Blanchiment dentaire (deux mâchoires)", "Diş beyazlatma (iki çene)"],
    scl: ["Профессиональная чистка и полировка", "Zahnreinigung und Politur", "Détartrage et polissage", "Diş taşı temizliği ve polisaj"],
    ct: ["3D КТ-снимок", "3D-DVT-Aufnahme", "Scanner 3D (CBCT)", "3D bilgisayarlı tomografi"],
    xr: ["Панорамный рентген", "Panorama-Röntgenaufnahme", "Radiographie panoramique", "Panoramik röntgen"]
  };
  const IDX = { ru: 0, de: 1, fr: 2, tr: 3 };
  const DEF = {}; D.items.forEach((i) => (DEF[i.id] = i.name));

  TP.lang = () => (TP.state && L[TP.state.lang]) ? TP.state.lang : "en";
  TP.L = () => L[TP.lang()];
  TP.fmtDate = (d) => new Date(d).toLocaleDateString(LOC[TP.lang()], { day: "numeric", month: "short", year: "numeric" });
  /* ad çevirisi: sadece varsayılan adı değiştirilmemiş kalemler çevrilir */
  TP.tname = (tid, name) => {
    const lang = TP.lang(); if (lang === "en") return name;
    if (DEF[tid] !== name) return name;
    const m = name.match(/^Dental implant \((.+)\)$/);
    if (m) return IMP[lang].replace("%", m[1]);
    return N[tid] ? N[tid][IDX[lang]] : name;
  };
  TP.decl = () => { const st = TP.settings.declaration; return !st || st === D.declaration ? TP.L().decl : st; };
  TP.up = (s) => String(s).toLocaleUpperCase(LOC[TP.lang()]);
})();
