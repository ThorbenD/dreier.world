/*
 * Shared sample content for all dreier.world design previews.
 * Structure: see ./README.md. Everything except the name "Thorben Dreier"
 * and the subject areas is invented sample content.
 */
window.SITE_CONTENT = {
  en: {
    sampleNotice: "Sample content: texts, projects and dates are invented for this design preview.",
    nav: {
      home: "Home",
      projects: "Projects",
      blog: "Writing",
      about: "About",
      contact: "Contact"
    },
    hero: {
      name: "Thorben Dreier",
      role: "Software engineer for Bitcoin, digital assets and AI in banking",
      intro: "I build software that lets banks work with new kinds of money and new kinds of tools without losing what makes them trustworthy. Here I write about the engineering, the regulation around it and the things I tinker with on weekends.",
      ctas: [
        { label: "See projects", href: "projects.html" },
        { label: "Read my CV", href: "#cv" },
        { label: "Get in touch", href: "#contact" }
      ]
    },
    projects: [
      {
        id: "custody-policy-engine",
        title: "Custody policy engine",
        summary: "A rules engine that decides who may move which digital assets, when, and with how many approvals. Policies are written as plain, reviewable files and tested like code.",
        tags: ["Bitcoin", "Digital Assets", "TypeScript"],
        status: "In production (sample)",
        links: [
          { label: "Case study", href: "#" },
          { label: "Source code", href: "#" }
        ]
      },
      {
        id: "review-assistant",
        title: "Document review assistant",
        summary: "An AI assistant that pre-reads long regulatory documents, marks the passages that matter for a team and always shows where each answer came from.",
        tags: ["AI", "LLM", "Python"],
        status: "Pilot (sample)",
        links: [
          { label: "Case study", href: "#" },
          { label: "Demo", href: "#" }
        ]
      },
      {
        id: "ledger-replay",
        title: "Ledger replay",
        summary: "A small open-source tool that replays a day of booking events against a test ledger, so changes to accounting logic can be checked before they ship.",
        tags: ["Software Engineering", "Testing", "Rust"],
        status: "Side project (sample)",
        links: [
          { label: "Source code", href: "#" }
        ]
      }
    ],
    posts: [
      {
        id: "keys-policies-patience",
        title: "Keys, policies and patience: notes on Bitcoin custody in a bank",
        date: "2026-11-18",
        readingMinutes: 5,
        tags: ["Bitcoin", "Banking"],
        excerpt: "Holding Bitcoin for clients is less about clever cryptography and more about boring, testable rules. What I wish I had known on day one."
      },
      {
        id: "ai-that-cites-its-sources",
        title: "AI that cites its sources",
        date: "2026-10-02",
        readingMinutes: 4,
        tags: ["AI", "Banking"],
        excerpt: "Why an assistant for compliance teams is only useful when every answer links back to the paragraph it came from."
      },
      {
        id: "from-tickets-to-architecture",
        title: "From tickets to architecture",
        date: "2026-08-21",
        readingMinutes: 6,
        tags: ["Career", "Software Engineering"],
        excerpt: "The year I stopped measuring my work in closed tickets and started measuring it in decisions other people could build on."
      },
      {
        id: "sourdough-and-debugging",
        title: "Sourdough and debugging",
        date: "2026-06-30",
        readingMinutes: 3,
        tags: ["Hobby"],
        excerpt: "A starter that refuses to rise teaches the same lesson as a flaky test: change one variable at a time and write everything down."
      },
      {
        id: "reading-a-whitepaper-slowly",
        title: "Reading a whitepaper slowly",
        date: "2026-05-12",
        readingMinutes: 7,
        tags: ["Bitcoin", "Learning"],
        excerpt: "I reread the Bitcoin whitepaper one section per evening and took notes as if I had to explain it to a risk committee."
      }
    ],
    article: {
      title: "Keys, policies and patience: notes on Bitcoin custody in a bank",
      date: "2026-11-18",
      readingMinutes: 5,
      tags: ["Bitcoin", "Banking"],
      blocks: [
        { type: "p", text: "When people hear that a bank wants to hold Bitcoin for its clients, they usually imagine a technical challenge: hardware security modules, multi-signature schemes, cold storage in a vault. Those things matter, but after working on this problem for a while, I think the hard part is somewhere else. The hard part is turning a vague sense of “we have to be careful” into rules that are precise enough to be tested, simple enough to be reviewed and strict enough to survive a bad day." },
        { type: "p", text: "This post collects a few notes from that work. None of it is secret, and most of it applies to any system that moves value." },
        { type: "h2", text: "Custody is a policy problem first" },
        { type: "p", text: "A private key is just a number. Whoever can use it can move the funds, and there is no helpdesk to call afterwards. So the real question is not where the key lives, but who is allowed to ask for a signature, under which conditions, and who has to agree. In a bank, those answers already exist in some form: in approval matrices, in four-eyes principles, in limits per desk and per client. They are just written for people, not for machines." },
        { type: "p", text: "Our first step was therefore unglamorous. We sat down with operations, risk and compliance and wrote every rule as a sentence that a computer could check. “Large transfers need two approvals” became a rule with an exact threshold, an exact list of roles and an exact definition of what counts as one transfer. That last part took the longest." },
        { type: "h2", text: "What a good rule looks like" },
        { type: "p", text: "Over time we noticed that the rules which caused the fewest arguments later had a few things in common:" },
        { type: "ul", items: [
          "They name a single decision, not a whole process.",
          "They use numbers and roles, never adjectives like “large” or “senior”.",
          "They say what happens when the rule cannot be evaluated, for example because a price feed is missing.",
          "They have an owner outside the engineering team who signs off on changes.",
          "They come with examples that pass and examples that fail."
        ] },
        { type: "p", text: "The last point turned out to be the most useful. Examples are where business people and engineers actually meet. Nobody wants to read a policy language, but everyone can look at a table of ten transfers and say which ones should go through." },
        { type: "quote", text: "If a rule cannot be explained with three examples, it is not ready to be automated." },
        { type: "h2", text: "Policies as code, reviewed like code" },
        { type: "p", text: "We ended up storing every policy as a small, plain file next to its examples. A change to a limit is a change to a file, which means it gets a review, a history and an automated test run, just like any other change. Here is a simplified version of what such a check can look like:" },
        { type: "code", lang: "typescript", code: "type Transfer = { amountBtc: number; approvals: string[] };\n\nconst LARGE_TRANSFER_BTC = 5;\n\nexport function needsSecondApproval(t: Transfer): boolean {\n  if (t.amountBtc < LARGE_TRANSFER_BTC) return false;\n  const distinct = new Set(t.approvals);\n  return distinct.size < 2;\n}" },
        { type: "p", text: "The code itself is trivial, and that is the point. The interesting work is in the definition of the threshold, in the rule that approvals must come from different people, and in the tests that prove both. When an auditor asks why a transfer was blocked, we can point to the file, the version and the example that covers the case." },
        { type: "image", alt: "Diagram placeholder: a transfer request passes a policy check, collects two approvals and only then reaches the signing service.", caption: "From request to signature: the policy check sits in front of the key, not behind it." },
        { type: "h2", text: "Patience is a feature" },
        { type: "p", text: "Bitcoin transactions are final. That makes speed less valuable than it looks. A short, deliberate waiting period before large withdrawals gives people time to notice a mistake or an attack, and it costs almost nothing in practice. We made delays part of the policy rather than an operational habit, so that they cannot be skipped quietly on a busy afternoon." },
        { type: "p", text: "The same patience applies to rolling out changes. New rules first run in a shadow mode, where they are evaluated and logged but do not block anything. Only when their decisions match what the team expected over a few weeks do they become active." },
        { type: "h2", text: "What I would do again" },
        { type: "p", text: "If I started again tomorrow, I would spend even more time on the examples and even less on the tooling. I would invite compliance colleagues to review pull requests from the first week. And I would write down, early and in plain language, what the system should do when it is unsure. In custody, the safe default is almost always to wait and ask a human, and saying that out loud makes every later decision easier." }
      ]
    },
    about: {
      title: "About me",
      text: "I am a software engineer working where banking meets Bitcoin, digital assets and AI. I like problems where correctness matters more than speed, and teams where engineers, risk and compliance sit at the same table. Outside work I bake bread, read old technical papers and take long walks without headphones."
    },
    now: {
      title: "What I am working on now",
      items: [
        "Writing test cases for approval rules together with an operations team",
        "Trying out how small language models handle long regulatory texts",
        "Rereading the Lightning Network paper, one section per evening",
        "Keeping a sourdough starter alive through the winter"
      ]
    },
    footer: {
      imprint: "Imprint",
      privacy: "Privacy",
      rss: "RSS feed",
      copyright: "© 2026 Thorben Dreier"
    }
  },

  de: {
    sampleNotice: "Beispielinhalt: Texte, Projekte und Daten sind für diese Design-Vorschau erfunden.",
    nav: {
      home: "Start",
      projects: "Projekte",
      blog: "Artikel",
      about: "Über mich",
      contact: "Kontakt"
    },
    hero: {
      name: "Thorben Dreier",
      role: "Softwareentwickler für Bitcoin, digitale Vermögenswerte und KI im Bankenumfeld",
      intro: "Ich baue Software, mit der Banken neue Formen von Geld und neue Werkzeuge nutzen können, ohne das zu verlieren, was sie vertrauenswürdig macht. Hier schreibe ich über die Technik, die Regulierung drumherum und das, woran ich am Wochenende bastle.",
      ctas: [
        { label: "Projekte ansehen", href: "projects.html" },
        { label: "Lebenslauf lesen", href: "#cv" },
        { label: "Kontakt aufnehmen", href: "#contact" }
      ]
    },
    projects: [
      {
        id: "custody-policy-engine",
        title: "Regelwerk für die Verwahrung",
        summary: "Eine Regel-Engine, die entscheidet, wer welche digitalen Vermögenswerte wann und mit wie vielen Freigaben bewegen darf. Die Regeln liegen als lesbare Dateien vor und werden getestet wie Code.",
        tags: ["Bitcoin", "Digital Assets", "TypeScript"],
        status: "Im Betrieb (Beispiel)",
        links: [
          { label: "Fallstudie", href: "#" },
          { label: "Quellcode", href: "#" }
        ]
      },
      {
        id: "review-assistant",
        title: "Assistent für Dokumentenprüfung",
        summary: "Ein KI-Assistent, der lange regulatorische Dokumente vorliest, die für ein Team relevanten Stellen markiert und bei jeder Antwort zeigt, woher sie stammt.",
        tags: ["KI", "LLM", "Python"],
        status: "Pilotphase (Beispiel)",
        links: [
          { label: "Fallstudie", href: "#" },
          { label: "Demo", href: "#" }
        ]
      },
      {
        id: "ledger-replay",
        title: "Ledger-Replay",
        summary: "Ein kleines Open-Source-Werkzeug, das einen Tag voller Buchungsereignisse gegen ein Testbuch abspielt, damit Änderungen an der Buchungslogik vor dem Release geprüft werden können.",
        tags: ["Software Engineering", "Testen", "Rust"],
        status: "Nebenprojekt (Beispiel)",
        links: [
          { label: "Quellcode", href: "#" }
        ]
      }
    ],
    posts: [
      {
        id: "keys-policies-patience",
        title: "Schlüssel, Regeln und Geduld: Notizen zur Bitcoin-Verwahrung in einer Bank",
        date: "2026-11-18",
        readingMinutes: 5,
        tags: ["Bitcoin", "Bankwesen"],
        excerpt: "Bitcoin für Kundinnen und Kunden zu verwahren hat weniger mit cleverer Kryptografie zu tun als mit langweiligen, testbaren Regeln. Was ich am ersten Tag gern gewusst hätte."
      },
      {
        id: "ai-that-cites-its-sources",
        title: "KI, die ihre Quellen nennt",
        date: "2026-10-02",
        readingMinutes: 4,
        tags: ["KI", "Bankwesen"],
        excerpt: "Warum ein Assistent für Compliance-Teams nur dann nützt, wenn jede Antwort auf den Absatz verweist, aus dem sie stammt."
      },
      {
        id: "from-tickets-to-architecture",
        title: "Von Tickets zur Architektur",
        date: "2026-08-21",
        readingMinutes: 6,
        tags: ["Werdegang", "Software Engineering"],
        excerpt: "Das Jahr, in dem ich aufgehört habe, meine Arbeit in geschlossenen Tickets zu messen, und angefangen habe, sie in Entscheidungen zu messen, auf denen andere aufbauen können."
      },
      {
        id: "sourdough-and-debugging",
        title: "Sauerteig und Fehlersuche",
        date: "2026-06-30",
        readingMinutes: 3,
        tags: ["Hobby"],
        excerpt: "Ein Sauerteig, der nicht aufgehen will, lehrt dasselbe wie ein unzuverlässiger Test: immer nur eine Variable ändern und alles aufschreiben."
      },
      {
        id: "reading-a-whitepaper-slowly",
        title: "Ein Whitepaper langsam lesen",
        date: "2026-05-12",
        readingMinutes: 7,
        tags: ["Bitcoin", "Lernen"],
        excerpt: "Ich habe das Bitcoin-Whitepaper noch einmal gelesen, einen Abschnitt pro Abend, und mir Notizen gemacht, als müsste ich es einem Risikokomitee erklären."
      }
    ],
    article: {
      title: "Schlüssel, Regeln und Geduld: Notizen zur Bitcoin-Verwahrung in einer Bank",
      date: "2026-11-18",
      readingMinutes: 5,
      tags: ["Bitcoin", "Bankwesen"],
      blocks: [
        { type: "p", text: "Wenn Menschen hören, dass eine Bank Bitcoin für ihre Kundschaft verwahren will, denken sie meist an eine technische Herausforderung: Hardware-Sicherheitsmodule, Multi-Signatur-Verfahren, Cold Storage im Tresor. Das alles ist wichtig, aber nach einiger Zeit an diesem Problem glaube ich, dass der schwierige Teil woanders liegt. Schwierig ist es, aus einem vagen „Wir müssen vorsichtig sein“ Regeln zu machen, die genau genug sind, um sie zu testen, einfach genug, um sie zu prüfen, und streng genug, um einen schlechten Tag zu überstehen." },
        { type: "p", text: "Dieser Beitrag sammelt ein paar Notizen aus dieser Arbeit. Nichts davon ist geheim, und das meiste gilt für jedes System, das Werte bewegt." },
        { type: "h2", text: "Verwahrung ist zuerst eine Regelfrage" },
        { type: "p", text: "Ein privater Schlüssel ist nur eine Zahl. Wer ihn benutzen kann, kann die Mittel bewegen, und hinterher gibt es keine Hotline, die man anrufen könnte. Die eigentliche Frage ist also nicht, wo der Schlüssel liegt, sondern wer eine Signatur anfordern darf, unter welchen Bedingungen und wer zustimmen muss. In einer Bank gibt es diese Antworten bereits in irgendeiner Form: in Freigabematrizen, im Vier-Augen-Prinzip, in Limits pro Handelstisch und pro Kunde. Sie sind nur für Menschen geschrieben, nicht für Maschinen." },
        { type: "p", text: "Unser erster Schritt war deshalb wenig glamourös. Wir haben uns mit Betrieb, Risikomanagement und Compliance zusammengesetzt und jede Regel als Satz formuliert, den ein Computer prüfen kann. Aus „Große Überweisungen brauchen zwei Freigaben“ wurde eine Regel mit einem genauen Schwellenwert, einer genauen Liste von Rollen und einer genauen Definition dessen, was als eine Überweisung zählt. Der letzte Teil hat am längsten gedauert." },
        { type: "h2", text: "Woran man eine gute Regel erkennt" },
        { type: "p", text: "Mit der Zeit haben wir gemerkt, dass die Regeln, über die später am wenigsten gestritten wurde, einiges gemeinsam hatten:" },
        { type: "ul", items: [
          "Sie beschreiben eine einzige Entscheidung, nicht einen ganzen Prozess.",
          "Sie arbeiten mit Zahlen und Rollen, nie mit Adjektiven wie „groß“ oder „erfahren“.",
          "Sie legen fest, was passiert, wenn die Regel nicht ausgewertet werden kann, etwa weil ein Kurs fehlt.",
          "Sie haben eine verantwortliche Person außerhalb des Entwicklungsteams, die Änderungen freigibt.",
          "Sie kommen mit Beispielen, die durchgehen, und Beispielen, die scheitern."
        ] },
        { type: "p", text: "Der letzte Punkt hat sich als der nützlichste erwiesen. In den Beispielen treffen sich Fachbereich und Entwicklung tatsächlich. Niemand will eine Regelsprache lesen, aber alle können sich eine Tabelle mit zehn Überweisungen ansehen und sagen, welche durchgehen sollen." },
        { type: "quote", text: "Wenn sich eine Regel nicht mit drei Beispielen erklären lässt, ist sie noch nicht reif für die Automatisierung." },
        { type: "h2", text: "Regeln als Code, geprüft wie Code" },
        { type: "p", text: "Am Ende haben wir jede Regel als kleine, schlichte Datei neben ihren Beispielen abgelegt. Eine Änderung an einem Limit ist eine Änderung an einer Datei. Sie bekommt also ein Review, eine Historie und einen automatischen Testlauf, wie jede andere Änderung auch. So kann eine vereinfachte Prüfung aussehen:" },
        { type: "code", lang: "typescript", code: "type Transfer = { amountBtc: number; approvals: string[] };\n\nconst LARGE_TRANSFER_BTC = 5;\n\nexport function needsSecondApproval(t: Transfer): boolean {\n  if (t.amountBtc < LARGE_TRANSFER_BTC) return false;\n  const distinct = new Set(t.approvals);\n  return distinct.size < 2;\n}" },
        { type: "p", text: "Der Code selbst ist trivial, und genau darum geht es. Die eigentliche Arbeit steckt in der Festlegung des Schwellenwerts, in der Regel, dass Freigaben von verschiedenen Personen kommen müssen, und in den Tests, die beides belegen. Wenn eine Prüferin fragt, warum eine Überweisung gestoppt wurde, können wir auf die Datei, die Version und das Beispiel zeigen, das den Fall abdeckt." },
        { type: "image", alt: "Platzhalter für ein Diagramm: Eine Überweisungsanfrage durchläuft eine Regelprüfung, sammelt zwei Freigaben und erreicht erst dann den Signaturdienst.", caption: "Von der Anfrage zur Signatur: Die Regelprüfung steht vor dem Schlüssel, nicht dahinter." },
        { type: "h2", text: "Geduld ist eine Funktion" },
        { type: "p", text: "Bitcoin-Transaktionen sind endgültig. Deshalb ist Geschwindigkeit weniger wert, als es scheint. Eine kurze, bewusste Wartezeit vor großen Auszahlungen gibt Menschen Zeit, einen Fehler oder einen Angriff zu bemerken, und kostet in der Praxis fast nichts. Wir haben solche Verzögerungen zum Teil der Regeln gemacht statt zu einer betrieblichen Gewohnheit, damit sie an einem hektischen Nachmittag nicht stillschweigend übersprungen werden können." },
        { type: "p", text: "Dieselbe Geduld gilt für die Einführung von Änderungen. Neue Regeln laufen zuerst in einem Schattenmodus, in dem sie ausgewertet und protokolliert werden, aber nichts blockieren. Erst wenn ihre Entscheidungen über einige Wochen hinweg dem entsprechen, was das Team erwartet hat, werden sie scharf geschaltet." },
        { type: "h2", text: "Was ich wieder so machen würde" },
        { type: "p", text: "Wenn ich morgen neu anfangen würde, würde ich noch mehr Zeit in die Beispiele stecken und noch weniger in die Werkzeuge. Ich würde Kolleginnen und Kollegen aus der Compliance schon in der ersten Woche einladen, Pull Requests zu prüfen. Und ich würde früh und in einfacher Sprache aufschreiben, was das System tun soll, wenn es unsicher ist. In der Verwahrung ist die sichere Voreinstellung fast immer, zu warten und einen Menschen zu fragen, und wer das laut ausspricht, macht jede spätere Entscheidung leichter." }
      ]
    },
    about: {
      title: "Über mich",
      text: "Ich bin Softwareentwickler an der Stelle, an der Bankwesen auf Bitcoin, digitale Vermögenswerte und KI trifft. Ich mag Probleme, bei denen Korrektheit wichtiger ist als Tempo, und Teams, in denen Entwicklung, Risikomanagement und Compliance am selben Tisch sitzen. Außerhalb der Arbeit backe ich Brot, lese alte technische Paper und gehe lange spazieren, ohne Kopfhörer."
    },
    now: {
      title: "Was mich gerade beschäftigt",
      items: [
        "Testfälle für Freigaberegeln gemeinsam mit einem Betriebsteam schreiben",
        "Ausprobieren, wie kleine Sprachmodelle mit langen regulatorischen Texten umgehen",
        "Das Lightning-Network-Paper noch einmal lesen, einen Abschnitt pro Abend",
        "Einen Sauerteig-Ansatz durch den Winter bringen"
      ]
    },
    footer: {
      imprint: "Impressum",
      privacy: "Datenschutz",
      rss: "RSS-Feed",
      copyright: "© 2026 Thorben Dreier"
    }
  }
};
