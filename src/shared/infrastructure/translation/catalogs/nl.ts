import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";

export const nl: TranslationCatalog = {
  shared: {
    errors: {
      title: {
        ValidationFailed: "Er klopt iets niet aan je invoer",
        NotFound: "Ik kon niet vinden wat je zocht",
        Unauthorized:
          "Je hebt niet de rechten die nodig zijn om dit te kunnen doen",
        Conflict: "Dat conflicteert met iets dat al bestaat",
        Expired: "Dit is verlopen, voer het commando opnieuw uit",
        InternalError: "Er ging iets mis, probeer het alstublieft nog een keer",
      },
    },
    guildOnlyError: "Dit is niet beschikbaar buiten servers",
    featureDisabled: "Deze functie is uitgeschakeld in deze server",
    notYourPanel:
      "Alleen degene die dit heeft geopend kan het gebruiken, voer zelf het commando uit",
    back: "Terug",
    cancel: "Annuleren",
    selectView: "Kies wat je wilt bekijken…",
    selectUser: "Bekijk een gebruiker…",
    noLeaderboard: "Er staat nog niemand op dit scorebord",
  },
  permissions: {
    Administrator: "Beheerder",
    ManageGroups: "Beheer groepen",
    AddCringe: "Cringe toevoegen",
    ManageCringe: "Beheer cringe",
    ConfigureCringe: "Configureer cringe",
    ManageCounting: "Beheer tellen",
    ManageCountingBlacklist: "Beheer tellen blokkades",
    ConfigureCalendar: "Configureer kalender",
    AddToCalendar: "Toevoegen aan kalender",
    RemoveFromCalendar: "Verwijderen van kalender",
    ViewCalendar: "Bekijk kalender",
    ManageWordSnake: "Beheer woordslang",
    ManageStickerFilter: "Beheer sticker filter",
    BypassStickerFilter: "Omzeil sticker filter",
    ViewBanCount: "Bekijk ban aantal",
    ManageWelcome: "Beheer welkom",
    ManageReminders: "Beheer herinneringen",
  },
  commandsConfig: {
    settings: {
      name: "instellingen",
      description: "Beheer instellingen",
    },
    counting: {
      name: "tellen",
      description: "Alles te maken met tellen",
    },
    wordSnake: {
      name: "woordslang",
      description: "Alles te maken met woordslang",
    },
    cringe: {
      name: "cringe",
      description: "Alles te maken met cringe",
    },
    calendar: {
      name: "kalender",
      description: "Alles te maken met de kalender",
    },
  },
  commands: {
    ping: {
      builder: {
        name: "ping",
        description: "Bekijk de bots reactie tijd",
        explain: {
          name: "uitleg",
          description: "Leg uit wat de reactie tijden betekenen",
        },
      },
      result: {
        title: "Ping resultaat",
        description: "💟 Hartslag: {{heartbeat}}ms",
      },
      explanation: {
        title: "Ping uitleg",
        description:
          "💟 Hartslag: De vertraging tussen de bot en de discord api servers",
      },
    },
    about: {
      builder: {
        name: "over",
        description: "Bekijk het beleid en de support server van de bot",
      },
      result: {
        title: "Jairco",
        description:
          "Jairco is een bot speciaal gemaakt voor de Nederlandse discord server\n\n**Informatie**\n* Ontwikkelaar: [Jarco-dev](https://github.com/jarco-dev)\n* Online sinds: {{uptime}}",
        source: "Broncode",
        support: "Support server",
        terms: "Voorwaarden",
        privacy: "Privacybeleid",
      },
    },
    invite: {
      builder: {
        name: "uitnodiging",
        description: "Krijg een link om de bot uit te nodigen",
      },
      result: {
        description:
          "Druk op de knop hieronder om de bot uit te nodigen voor een server",
        button: "Uitnodigen",
      },
    },
    banCount: {
      builder: {
        name: "ban-aantal",
        description: "Zie het totaal aantal bans in de server",
      },
      result: "Deze server heeft {{count}} actieve bans",
      missingPermission:
        'Ik heb de "Leden verbannen" permissie nodig om bans te tellen',
    },
    settingsGui: {
      builder: {
        name: "overzicht",
        description: "Bekijk en wijzig de instellingen van elke functie",
        feature: {
          name: "functie",
          description: "Open een specifieke functie",
        },
      },
    },
    countingOpen: {
      builder: {
        name: "statistieken",
        description: "Bekijk statistieken en scoreborden",
      },
    },
    wordSnakeOpen: {
      builder: {
        name: "statistieken",
        description: "Bekijk statistieken en scoreborden",
      },
    },
    cringeOpen: {
      builder: {
        name: "statistieken",
        description: "Bekijk statistieken, scoreborden en gebruikers",
      },
    },
    cringeAdd: {
      builder: {
        name: "toevoegen",
        description: "Geef iemand cringe",
        user: {
          name: "gebruiker",
          description: "De gebruiker die cringe was",
        },
      },
    },
    calendarOpen: {
      builder: {
        name: "evenementen",
        description: "Bekijk en beheer geplande evenementen",
      },
    },
  },
  contextMenus: {
    addCringe: {
      name: "Cringe toevoegen",
    },
  },
  messages: {
    settings: {
      status: "Status",
      enabled: "🟢 Ingeschakeld",
      disabled: "⚪ Uitgeschakeld",
      setupRequired:
        "⚪ Uitgeschakeld, vul de instellingen hieronder in om dit in te schakelen",
      enable: "Inschakelen",
      disable: "Uitschakelen",
      channel: "Kanaal",
      selectChannel: "Kies een kanaal…",
      selectChannels: "Kies kanalen…",
      missingChannelPermissions:
        "Ik mis permissies in {{channel}}: {{permissions}}",
    },
    settingsOverview: {
      title: "Instellingen overzicht",
      noChannel: "Geen kanaal",
      channels: "Kanalen: {{count}}",
      groups: "Groepen: {{count}}",
      deletesOldEvents: "Verwijdert oude evenementen",
      keepsOldEvents: "Bewaart oude evenementen",
    },
    stickerFilterSettings: {
      title: "Sticker filter",
      description:
        "Stickers worden verwijderd in de kanalen die hieronder zijn gekozen",
    },
    countingSettings: {
      title: "Tellen",
      description: "Tel samen omhoog, één getal per keer",
    },
    countingBlacklistSettings: {
      title: "Blokkades",
      description: "Gebruikers die niet mee mogen tellen: {{count}}",
      view: "Bekijk een blokkade…",
      add: "Gebruiker toevoegen",
      remove: "Blokkade verwijderen",
      user: "Gebruiker",
      reason: "Reden",
      noReason: "Geen reden opgegeven",
      entry:
        "**Gebruiker:** {{user}}\n**Gegeven door:** {{givenBy}}\n**Wanneer:** {{createdAt}}\n**Reden:** {{reason}}",
      isBot: "Bots kunnen niet worden geblokkeerd",
      alreadyAdded: "{{user}} is al geblokkeerd",
    },
    wordSnakeSettings: {
      title: "Woordslang",
      description: "Begin een woord met de laatste letter van het vorige",
    },
    cringeSettings: {
      title: "Cringe",
      description: "Houd cringe momenten bij",
    },
    welcomeSettings: {
      title: "Welkom",
      description: "Begroet nieuwe leden, gebruik {{user}} om ze te noemen",
      message: "Bericht",
      noMessage: "Niet ingesteld",
      edit: "Bericht bewerken",
      preview: "Voorbeeld",
    },
    calendarSettings: {
      title: "Kalender",
      description: "Een gedeelde kalender voor de server",
      autoDelete: "Oude evenementen automatisch verwijderen",
    },
    remindersSettings: {
      title: "Herinneringen",
      description: "Plaats berichten op vaste tijden",
      count: "Herinneringen: {{count}} / {{max}}",
      view: "Bekijk een herinnering…",
      add: "Herinnering toevoegen",
      edit: "Bewerken",
      delete: "Verwijderen",
      entry:
        "**Kanaal:** {{channel}}\n**Rol:** {{role}}\n**Schema:** {{schedule}}\n**Volgende:** {{nextRun}}\n**Bericht:**\n{{message}}",
      noRole: "Geen",
      modal: {
        channel: "Kanaal",
        role: "Rol om te noemen (optioneel)",
        message: "Bericht",
        schedule: "Schema",
        cron: "Eigen cron expressie (optioneel)",
        cronDescription:
          "Vervangt het schema hierboven, bijvoorbeeld: 30 12 * * 1-5",
      },
      presets: {
        daily9: "Elke dag om 09:00",
        daily12: "Elke dag om 12:00",
        daily18: "Elke dag om 18:00",
        weekdays9: "Doordeweeks om 09:00",
        weekdays12: "Doordeweeks om 12:00",
        monday9: "Elke maandag om 09:00",
        friday16: "Elke vrijdag om 16:00",
        monthly9: "De eerste van de maand om 09:00",
      },
      invalidSchedule:
        "Kies een schema of vul een geldige cron expressie met 5 velden in, zoals `30 12 * * 1-5`. Deze mag hoogstens één keer per uur draaien, dus het eerste veld moet één getal zijn.",
      limitReached:
        "Deze server heeft het maximum van {{max}} herinneringen bereikt",
    },
    groupsSettings: {
      title: "Groepen",
      description: "Geef rollen en gebruikers toegang tot functies van de bot",
      view: "Bewerk een groep…",
      create: "Groep aanmaken",
      check: "Bekijk de rechten van een gebruiker…",
      name: "Naam",
      nameDescription: "3 tot 20 letters, cijfers, spaties of underscores",
      invalidName:
        "Een groepsnaam heeft 3 tot 20 letters, cijfers, spaties of underscores nodig",
      nameTaken: "Er is al een groep met deze naam",
      limitReached: "Deze server heeft het maximum van {{max}} groepen bereikt",
      tooPowerful:
        'Je kunt alleen groepen wijzigen met minder rechten dan jij zelf hebt, dus niet je eigen hoogste groep. Groepen met "Beheer groepen" kunnen alleen door administrators worden gewijzigd.',
      tooMuchAccess:
        'Er is niets gewijzigd. Je kunt alleen permissies geven die je zelf hebt, en alleen administrators kunnen "Beheer groepen" geven.',
      adminOnly: "Alleen administrators kunnen {{permissions}} geven",
      adminOnlyOption: "Alleen administrators kunnen dit geven",
      roles: "Rollen",
      users: "Gebruikers",
      permissions: "Rechten",
      selectRoles: "Kies rollen…",
      selectUsers: "Kies gebruikers…",
      selectPermissions: "Kies rechten…",
      summary:
        "**Rollen:** {{roles}}\n**Gebruikers:** {{users}}\n**Rechten:** {{permissions}}",
      delete: "Groep verwijderen",
      confirmDelete:
        "Weet je het zeker? De leden verliezen de rechten die deze groep geeft.",
      member:
        "**Gebruiker:** {{user}}\n**Groepen:** {{groups}}\n**Rechten:** {{permissions}}",
      none: "Geen",
    },
    counting: {
      title: "Tellen",
      statistics: {
        title: "Statistieken",
        description:
          "**Record:** {{highest}}\n**Goed:** {{correct}}\n**Fout:** {{incorrect}}\n**Gebruikers met een goed getal:** {{usersCorrect}}\n**Gebruikers met een fout getal:** {{usersIncorrect}}",
      },
      user: {
        title: "Gebruiker statistieken",
        description:
          "**Gebruiker:** {{user}}\n**Hoogste getal:** {{highest}}\n**Goed:** {{correct}}\n**Fout:** {{incorrect}}",
      },
      leaderboards: {
        correct: "Scorebord: goed",
        incorrect: "Scorebord: fout",
        highest: "Scorebord: hoogste getal",
        ratio: "Scorebord: goed per fout",
      },
      incorrect: {
        title: "Reeks voorbij bij {{count}}",
        titleNoStreak: "Verkeerd getal",
        description:
          "{{user}} zei {{number}}, maar het volgende getal was {{expected}}.",
        hint: "Begin opnieuw bij 1 · Record: {{highest}}",
      },
      newHighest: {
        title: "Nieuw record: {{count}}",
        description:
          "{{user}} zei {{number}}, maar het volgende getal was {{expected}}. Het oude record was {{highest}}.",
        hint: "Begin opnieuw bij 1",
      },
      deleted: {
        title: "Getal verwijderd",
        description:
          "{{user}} verwijderde een goedgekeurd getal en is nu geblokkeerd.\nHet huidige getal is {{current}}, dus het volgende is **{{next}}**.",
      },
      edited: {
        title: "Getal bewerkt",
        description:
          "{{user}} bewerkte een goedgekeurd getal en is nu geblokkeerd.\nHet huidige getal is {{current}}, dus het volgende is **{{next}}**.",
      },
      deletedReason: "Verwijderde een goedgekeurd getal",
      editedReason: "Bewerkte een goedgekeurd getal",
    },
    wordSnake: {
      title: "Woordslang",
      statistics: {
        title: "Statistieken",
        description:
          "**Record:** {{highest}}\n**Goed:** {{correct}}\n**Fout:** {{incorrect}}\n**Gebruikers met een goed woord:** {{usersCorrect}}\n**Gebruikers met een fout woord:** {{usersIncorrect}}",
      },
      user: {
        title: "Gebruiker statistieken",
        description:
          "**Gebruiker:** {{user}}\n**Goed:** {{correct}}\n**Fout:** {{incorrect}}",
      },
      leaderboards: {
        correct: "Scorebord: goed",
        incorrect: "Scorebord: fout",
        ratio: "Scorebord: goed per fout",
      },
      incorrect: {
        title: "Slang voorbij, lengte: {{length}}",
        wrongLetter:
          "{{user}} zei {{word}}, maar het woord moest beginnen met **{{letter}}**.",
        invalidWord: "Het woord van {{user}} staat niet in het woordenboek.",
        hint: "Begin opnieuw met een willekeurig woord · Record: {{highest}}",
      },
      newHighest: {
        title: "Nieuw record, lengte: {{length}}",
        wrongLetter:
          "{{user}} zei {{word}}, maar het woord moest beginnen met **{{letter}}**. Het oude record was {{highest}}.",
        invalidWord:
          "Het woord van {{user}} staat niet in het woordenboek. Het oude record was {{highest}}.",
        hint: "Begin opnieuw met een willekeurig woord",
      },
      invalidFirst: {
        title: "Geen geldig woord",
        description: "Probeer het opnieuw met een ander woord.",
        hint: "Tijdens een reeks was het nu voorbij geweest",
      },
      duplicate: "Dat woord is al gebruikt, probeer een ander",
      unavailable:
        "Ik kan nu geen woorden controleren, probeer het later opnieuw",
      deleted: {
        title: "Woord verwijderd",
        description:
          "{{user}} verwijderde een goedgekeurd woord.\nHet huidige woord is **{{word}}**, dus het volgende begint met **{{letter}}**.",
      },
      edited: {
        title: "Woord bewerkt",
        description:
          "{{user}} bewerkte een goedgekeurd woord.\nHet huidige woord is **{{word}}**, dus het volgende begint met **{{letter}}**.",
      },
    },
    cringe: {
      title: "Cringe",
      statistics: {
        title: "Statistieken",
        description:
          "**Cringe gegeven:** {{total}}\n**Met bericht:** {{withMessage}}\n**Zonder bericht:** {{withoutMessage}}\n**Gebruikers die cringe gaven:** {{givers}}\n**Gebruikers die cringe kregen:** {{receivers}}",
      },
      leaderboards: {
        received: "Scorebord: gekregen",
        given: "Scorebord: gegeven",
      },
      periods: {
        month: "30 dagen",
        year: "12 maanden",
        allTime: "Altijd",
      },
      received: "{{user}} was {{count}} keer cringe",
      given: "{{user}} gaf {{count}} keer cringe",
      showReceived: "Toon gekregen",
      showGiven: "Toon gegeven",
      line: "`#{{id}}` {{createdAt}} door {{givenBy}} aan {{receivedBy}} {{message}}",
      view: "Bekijk een cringe…",
      entryTitle: "Cringe #{{id}}",
      entry:
        "**Wanneer:** {{createdAt}}\n**Gegeven door:** {{givenBy}}\n**Gekregen door:** {{receivedBy}}\n**Bericht:** {{message}}",
      noMessage: "Geen bericht",
      delete: "Verwijderen",
      confirmDelete: "Weet je zeker dat je deze wilt verwijderen?",
      reset: "Resetten",
      confirmResetReceived:
        "Weet je het zeker? Alle {{count}} cringe(s) die {{user}} kreeg worden permanent verwijderd.",
      confirmResetGiven:
        "Weet je het zeker? Alle {{count}} cringe(s) die {{user}} gaf worden permanent verwijderd.",
      goToMessage: "Ga naar bericht",
      added: "Cringe toegevoegd aan {{user}}, die nu {{count}} cringe(s) heeft",
      tip: "Tip: sla ook het bericht op. Klik er rechts op (of houd het ingedrukt op mobiel), ga naar Apps en dan Cringe toevoegen.",
      cantAddToSelf: "Je kunt geen cringe aan jezelf geven",
      alreadyAdded: "Er is al cringe toegevoegd voor dit bericht",
      cooldown:
        "Je moet nog even wachten, je kunt {{timeLeft}} weer cringe geven",
    },
    calendar: {
      title: "Kalender",
      empty: "Er zijn geen geplande evenementen",
      event:
        "### {{date}}\n{{description}}\n**Door:** {{organisers}}\n**Einddatum:** {{endDate}}\n-# Evenement #{{id}}",
      add: "Evenement toevoegen",
      remove: "Verwijder een evenement…",
      showOld: "Toon oude evenementen",
      hideOld: "Verberg oude evenementen",
      modal: {
        date: "Datum",
        description: "Beschrijving",
        organisers: "Organisatoren",
        endDate: "Einddatum (optioneel)",
        endDateDescription:
          "Formaat: 21/02/2027. Hierna geldt het evenement als oud",
      },
      invalidEndDate: "Ongeldige einddatum, gebruik een formaat als 21/02/2027",
    },
  },
};
