/*
 * Extra sample data for the phase-1 look concepts: CV, journey, contact and
 * interface strings. Everything here is invented placeholder content. No
 * employer names, no real CV data.
 */
window.SITE_EXTRA = {
  en: {
    shortBio: "I build software that lets banks work with Bitcoin, digital assets and AI without losing what makes them trustworthy.",
    contact: [
      { label: "Email (sample)", href: "#contact", key: "mail" },
      { label: "LinkedIn (sample)", href: "#contact", key: "linkedin" },
      { label: "GitHub (sample)", href: "#contact", key: "github" }
    ],
    cv: [
      { title: "Experience", items: [
        { title: "Lead software engineer, digital assets", org: "A European bank (sample)", period: "2024 – today", text: "Custody platform, approval policies, signing service integration." },
        { title: "Software engineer, payments", org: "A European bank (sample)", period: "2020 – 2024", text: "Booking engine, ledger tests, event-driven integration." },
        { title: "Developer", org: "A software consultancy (sample)", period: "2017 – 2020", text: "Web and backend projects for financial clients." }
      ] },
      { title: "Education", items: [
        { title: "M.Sc. Computer Science", org: "A university (sample)", period: "2015 – 2017" },
        { title: "B.Sc. Computer Science (sample)", org: "A university (sample)", period: "2012 – 2015" }
      ] },
      { title: "Skills", items: [
        { title: "Bitcoin and digital assets", text: "Custody, multi-signature, key ceremonies, regulation (MiCA)" },
        { title: "AI", text: "LLM applications with sources, evaluation, small local models" },
        { title: "Engineering", text: "TypeScript, Rust, Python, event-driven systems, testing" }
      ] },
      { title: "Languages", items: [
        { title: "German", text: "native" },
        { title: "English", text: "fluent" }
      ] }
    ],
    journey: [
      { date: "2012", kind: "education", title: "First line of code that ran in production", text: "A booking script for a sports club. It still runs." },
      { date: "2015", kind: "milestone", title: "Read the Bitcoin whitepaper", text: "Did not understand half of it. Kept reading." },
      { date: "2017", kind: "work", title: "First job in financial software", text: "Learned that the hard part is never the code." },
      { date: "2020", kind: "work", title: "Joined a bank", text: "Payments, ledgers and a lot of reconciliation." },
      { date: "2024", kind: "project", title: "Started the custody policy engine", text: "Rules as code, reviewed by compliance." },
      { date: "2026", kind: "milestone", title: "Launched dreier.world", text: "This site. Type help to look around." }
    ],
    ui: {
      readingMode: "Reading mode",
      terminal: "Terminal",
      language: "Deutsch",
      langShort: "DE",
      theme: "Theme",
      toTerminal: "Back to the terminal",
      cvTitle: "Curriculum vitae",
      journeyTitle: "Journey",
      postsTitle: "Writing",
      projectsTitle: "Projects",
      contactTitle: "Contact",
      nowTitle: "Now",
      readMore: "Read in reading mode",
      minutes: "min read",
      skip: "press any key to skip",
      tryThese: "try one of these, or type help",
      chainTitle: "your session, block by block",
      intents: [
        { label: "I'm hiring: show me the CV", cmd: "cv" },
        { label: "What have you built?", cmd: "projects" },
        { label: "Latest writing", cmd: "blog" },
        { label: "How do I reach you?", cmd: "contact" }
      ]
    }
  },
  de: {
    shortBio: "Ich baue Software, mit der Banken Bitcoin, digitale Vermögenswerte und KI nutzen können, ohne das zu verlieren, was sie vertrauenswürdig macht.",
    contact: [
      { label: "E-Mail (Beispiel)", href: "#contact", key: "mail" },
      { label: "LinkedIn (Beispiel)", href: "#contact", key: "linkedin" },
      { label: "GitHub (Beispiel)", href: "#contact", key: "github" }
    ],
    cv: [
      { title: "Berufserfahrung", items: [
        { title: "Lead Software Engineer, digitale Vermögenswerte", org: "Eine europäische Bank (Beispiel)", period: "2024 – heute", text: "Verwahrplattform, Freigaberegeln, Anbindung des Signaturdienstes." },
        { title: "Software Engineer, Zahlungsverkehr", org: "Eine europäische Bank (Beispiel)", period: "2020 – 2024", text: "Buchungs-Engine, Ledger-Tests, ereignisgesteuerte Integration." },
        { title: "Entwickler", org: "Ein Software-Beratungshaus (Beispiel)", period: "2017 – 2020", text: "Web- und Backend-Projekte für Kunden aus der Finanzbranche." }
      ] },
      { title: "Ausbildung", items: [
        { title: "M.Sc. Informatik", org: "Eine Universität (Beispiel)", period: "2015 – 2017" },
        { title: "B.Sc. Informatik (Beispiel)", org: "Eine Universität (Beispiel)", period: "2012 – 2015" }
      ] },
      { title: "Kenntnisse", items: [
        { title: "Bitcoin und digitale Vermögenswerte", text: "Verwahrung, Multi-Signatur, Schlüsselzeremonien, Regulierung (MiCA)" },
        { title: "KI", text: "LLM-Anwendungen mit Quellenangaben, Evaluierung, kleine lokale Modelle" },
        { title: "Engineering", text: "TypeScript, Rust, Python, ereignisgesteuerte Systeme, Tests" }
      ] },
      { title: "Sprachen", items: [
        { title: "Deutsch", text: "Muttersprache" },
        { title: "Englisch", text: "verhandlungssicher" }
      ] }
    ],
    journey: [
      { date: "2012", kind: "education", title: "Erste Zeile Code im echten Einsatz", text: "Ein Buchungsskript für einen Sportverein. Es läuft immer noch." },
      { date: "2015", kind: "milestone", title: "Das Bitcoin-Whitepaper gelesen", text: "Die Hälfte nicht verstanden. Weitergelesen." },
      { date: "2017", kind: "work", title: "Erster Job in Finanzsoftware", text: "Gelernt, dass der schwierige Teil nie der Code ist." },
      { date: "2020", kind: "work", title: "Wechsel zu einer Bank", text: "Zahlungsverkehr, Ledger und viel Abstimmung." },
      { date: "2024", kind: "project", title: "Start des Regelwerks für die Verwahrung", text: "Regeln als Code, geprüft von Compliance." },
      { date: "2026", kind: "milestone", title: "dreier.world geht online", text: "Diese Seite. Tippe help, um dich umzusehen." }
    ],
    ui: {
      readingMode: "Lesemodus",
      terminal: "Terminal",
      language: "English",
      langShort: "EN",
      theme: "Farbschema",
      toTerminal: "Zurück zum Terminal",
      cvTitle: "Lebenslauf",
      journeyTitle: "Chronik",
      postsTitle: "Artikel",
      projectsTitle: "Projekte",
      contactTitle: "Kontakt",
      nowTitle: "Gerade",
      readMore: "Im Lesemodus lesen",
      minutes: "Min. Lesezeit",
      skip: "beliebige Taste zum Überspringen",
      tryThese: "probier einen Vorschlag oder tippe help",
      chainTitle: "deine Sitzung, Block für Block",
      intents: [
        { label: "Ich stelle ein: zeig mir den Lebenslauf", cmd: "cv" },
        { label: "Was hast du gebaut?", cmd: "projects" },
        { label: "Neueste Artikel", cmd: "blog" },
        { label: "Wie erreiche ich dich?", cmd: "contact" }
      ]
    }
  }
};
