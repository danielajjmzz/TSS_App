const SEED_DATA = {
  cities: {
    italy: {
      countryBanner: "WELCOME TO ITALY!",
      name: "Rome, Italy",
      coords: [41.9028, 12.4964],
      emergencyNumbers: { general: "112", police: "113", medical: "118" },
      lastUpdated: "2026-11-28",
      scams: [
        {
          title: "The Bracelet/Rose Scam",
          source: "Official",
          updated: "2026-11-25",
          details: "A vendor will approach you on the street and tie a bracelet around your wrist or hand you a rose. They will then aggressively ask you to pay them for the gift."
        },
        {
          title: "Pickpocket Group Scam",
          source: "Verified",
          updated: "2026-11-27",
          details: "A group of people, usually women and children, will set up fake petitions or intentionally bump into you to cause a distraction and provide an opportunity to rummage through your bags or steal your wallet."
        },
        {
          title: "Unofficial Tour Guide",
          source: "Official",
          updated: "2026-11-25",
          details: "Some people will make themselves an unofficial tour guide to skip the lines and wait for a real one. On their “tour” they will often provide false information and charge higher rates."
        }
      ],
      safeHavens: [
        { name: "Polizia di Stato - Termini", type: "Police", dist: "0.2 km", updated: "2026-11-20" },
        { name: "U.S. Embassy Rome", type: "Embassy", dist: "0.8 km", updated: "2026-11-20" },
        { name: "Policlinico Umberto I", type: "Hospital", dist: "1.1 km", updated: "2026-11-20" }
      ],
      phrases: [
        { en: "I need a doctor", local: "Ho bisogno di un medico", phonetic: "Oh bee-ZOH-nyoh dee oon MEH-dee-koh" },
        { en: "Call the police", local: "Chiami la polizia", phonetic: "KYAH-mee lah poh-lee-TSEE-ah" }
      ]
    },
    spain: {
      countryBanner: "WELCOME TO SPAIN!",
      name: "Barcelona, Spain",
      coords: [41.3874, 2.1686],
      emergencyNumbers: { general: "112", police: "091", medical: "061" },
      lastUpdated: "2026-11-27",
      scams: [
        {
          title: "Distraction Pickpocketing",
          source: "Verified",
          updated: "2026-11-27",
          details: "Crowded areas along La Rambla and Plaça de Catalunya attract coordinated groups using spills or maps to distract tourists."
        },
        {
          title: "Unlicensed Airport Taxis",
          source: "Official",
          updated: "2026-11-24",
          details: "Always use official black-and-yellow taxis from designated terminal ranks with visible tariff displays."
        }
      ],
      safeHavens: [
        { name: "Mossos d'Esquadra Ciutat Vella", type: "Police", dist: "0.9 km", updated: "2026-11-18" },
        { name: "Hospital Clínic de Barcelona", type: "Hospital", dist: "1.6 km", updated: "2026-11-18" },
        { name: "U.S. Consulate General", type: "Embassy", dist: "4.2 km", updated: "2026-11-18" }
      ],
      phrases: [
        { en: "I lost my passport", local: "He perdido mi pasaporte", phonetic: "Eh pehr-DEE-doh mee pah-sah-POR-teh" },
        { en: "Please help me", local: "Por favor ayúdeme", phonetic: "Por fah-VOR ah-YOO-deh-meh" }
      ]
    },
    switzerland: {
      countryBanner: "WELCOME TO SWITZERLAND!",
      name: "Geneva, Switzerland",
      coords: [46.2044, 6.1432],
      emergencyNumbers: { general: "112", police: "117", medical: "144" },
      lastUpdated: "2026-11-26",
      scams: [
        {
          title: "Fake Charity Collectors",
          source: "Official",
          updated: "2026-11-26",
          details: "Individuals near Gare Cornavin requesting cash donations for unverified organizations."
        }
      ],
      safeHavens: [
        { name: "Hôpitaux Universitaires (HUG)", type: "Hospital", dist: "1.4 km", updated: "2026-11-15" },
        { name: "U.S. Mission Geneva", type: "Embassy", dist: "2.1 km", updated: "2026-11-15" }
      ],
      phrases: [
        { en: "I need an ambulance", local: "J'ai besoin d'une ambulance", phonetic: "Zhay buh-ZWAHN doon ahm-boo-LAHNS" }
      ]
    }
  },
  scenarios: [
    {
      keywords: ["passport", "lost", "stolen"],
      title: "Lost or Stolen Passport Guide",
      steps: [
        "Move to a safe, well-lit public place such as a hotel lobby.",
        "File a police report at the nearest local police station (see Location > Safe Havens).",
        "Contact your home Embassy or Consulate for an emergency replacement document.",
        "Open Profile Settings > Document Vault to access your encrypted passport copy."
      ]
    },
    {
      keywords: ["taxi", "cab", "legit", "ride"],
      title: "Verifying Licensed Taxis",
      steps: [
        "Check for an official municipal roof sign, license badge, and active meter.",
        "Confirm approximate fare before entering or board at an official taxi rank.",
        "Start temporary location sharing in Safety Tools before departing."
      ]
    }
  ],
  initialReports: [
    {
      id: "R-101",
      city: "italy",
      title: "Fake Ticket Assistants?",
      description: "I just got to the train station and was buying my ticket. There was a guy in what looked like an official vest and was helping a couple out. Suddenly he took the cash they were about to use and ran away. Has anyone else experienced this?",
      anonymous: true,
      status: "Approved",
      timestamp: "2026-12-01 10:15 UTC"
    },
    {
      id: "R-102",
      city: "italy",
      title: "Taxi Overcharge",
      description: "I had to get a taxi to eat at a popular restaurant across the city, the fare was listed at a certain price but after the ride the total was a lot more than I thought it would be. I paid it of course but after calculating, it was way over. Just letting people know about this in case they have the same experience.",
      anonymous: true,
      status: "Approved",
      timestamp: "2026-12-02 18:40 UTC"
    },
    {
      id: "R-103",
      city: "italy",
      title: "Sidewalk Paintings",
      description: "There were some chalk paintings laid out directly across a narrow walkway near the piazza. If you accidentally step near them, vendors demand a steep fee for 'damaging' their art.",
      anonymous: true,
      status: "Approved",
      timestamp: "2026-12-03 09:10 UTC"
    },
    {
      id: "R-104",
      city: "italy",
      title: "Unverified ATM Skimmer",
      description: "Loose card reader slot spotted at an unbranded ATM near Termini.",
      anonymous: true,
      status: "Pending",
      timestamp: "2026-12-04 12:05 UTC"
    }
  ]
};