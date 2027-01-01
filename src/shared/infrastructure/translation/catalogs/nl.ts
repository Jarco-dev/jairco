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
    pageSelect: {
      title: "Ga naar pagina",
      page: "Pagina",
      description: "1 tot en met {{max}}",
      invalid: "De pagina moet een heel getal van 1 tot en met {{max}} zijn",
    },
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
    ConfigureVoiceChannels: "Configureer spraakkanalen",
    ManageVoiceChannels: "Beheer spraakkanalen",
    BypassVoiceModeration: "Kan niet uit spraak gezet worden",
    ManageLanguage: "Beheer taal",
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
    voice: {
      name: "spraak",
      description: "Alles te maken met je eigen spraakkanaal",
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
    voiceDashboard: {
      builder: {
        name: "dashboard",
        description: "Beheer het spraakkanaal waar je in zit",
      },
    },
    voiceHelp: {
      builder: {
        name: "hulp",
        description: "Leer hoe spraakkanalen werken",
      },
    },
    voiceLogs: {
      builder: {
        name: "logboek",
        description:
          "Bekijk de laatste logs van het spraakkanaal waar je in zit",
      },
    },
    voiceRequest: {
      builder: {
        name: "verzoek",
        description: "Vraag om toegang tot een vergrendeld of vol spraakkanaal",
      },
    },
  },
  contextMenus: {
    addCringe: {
      name: "Cringe toevoegen",
    },
    kickVoice: {
      name: "Uit spraak zetten",
    },
    banVoice: {
      name: "Verbannen uit spraak",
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
    languageSettings: {
      title: "Taal",
      description:
        "De standaardtaal van de bot in deze server. Antwoorden aan jou zijn in je eigen Discord taal, als ik die ondersteun.",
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
    voiceChannelsSettings: {
      title: "Spraakkanalen",
      description:
        "Leden krijgen een eigen spraakkanaal door het kanaal te joinen dat je hieronder kiest. Nieuwe kanalen nemen de permissies van de categorie over.",
      selectTrigger: "Kies het kanaal om te joinen…",
      selectCategory: "Kies de categorie voor nieuwe kanalen…",
      personalChannel:
        "Dit is iemands eigen spraakkanaal, kies een ander kanaal",
      locked: "Nieuwe kanalen vergrendelen",
      hidden: "Nieuwe kanalen verbergen",
      logPresence: "Log wie er joint en weggaat",
      logActions: "Log wijzigingen en kicks",
      defaults:
        "**Naam:** {{name}}\n**Gebruikerslimiet:** {{limit}}\n**Iedereen kan overnemen na:** {{delay}} minuten",
      edit: "Standaardwaarden bewerken",
      modal: {
        name: "Naam van nieuwe kanalen",
        nameDescription: "Gebruik {{user}} voor de naam van de eigenaar",
        limit: "Gebruikerslimiet",
        limitDescription: "0 tot {{max}}, 0 betekent onbeperkt",
        delay: "Minuten totdat iedereen kan overnemen",
        delayDescription:
          "0 tot {{max}}, nadat de eigenaar weggaat. Kanaalbeheerders kunnen direct overnemen",
      },
      invalid: "Vul een naam in, en hele getallen binnen de limieten",
    },
    voice: {
      logsUntil:
        "Logs tot {{time}}, gebruik het commando opnieuw voor nieuwere",
      noLogs: "Er is nog niets gelogd",
      unlimited: "Onbeperkt",
      locked: "🔒 Vergrendeld",
      unlocked: "🔓 Ontgrendeld",
      hidden: "🙈 Verborgen",
      visible: "👁️ Zichtbaar",
      limitValue: "👥 Gebruikerslimiet: {{limit}}",
      limitHint: "Mensen kunnen nog toegang vragen als het vol is",
      lockedHint: "Anderen moeten toegang vragen",
      unlockedHint: "Iedereen die het kanaal ziet kan joinen",
      hiddenHint: "Alleen mensen die je toegang geeft kunnen het vinden",
      visibleHint: "Anderen zien het kanaal en wie erin zit",
      peopleValue: "🛡️ Mensen",
      adminList: "Beheerders: {{users}}",
      whitelistList: "Whitelist: {{users}}",
      banList: "Verbannen: {{users}}",
      noPeople: "Kies beheerders, geef mensen toegang, kick of verban",
      ownerValue: "👑 **Eigenaar:** {{owner}}",
      ownerLeft:
        "De eigenaar is weg. Kanaalbeheerders kunnen het kanaal nu overnemen, anderen in het gesprek kunnen dat vanaf {{time}}, of als er geen beheerder in het gesprek zit.",
      rename: "Hernoemen",
      limit: "Gebruikerslimiet",
      lock: "Vergrendelen",
      unlock: "Ontgrendelen",
      hide: "Verbergen",
      show: "Tonen",
      people: "Mensen",
      transfer: "Overdragen",
      claim: "Overnemen",
      name: "Naam",
      limitDescription: "0 tot {{max}}, 0 betekent onbeperkt",
      limitSaveHint: "De limiet verandert pas als je opslaat",
      customLimit: "Aangepast…",
      saveLimit: "Opslaan",
      limitSaved: "De gebruikerslimiet is nu: {{limit}}",
      invalidLimit:
        "De gebruikerslimiet moet een heel getal van 0 tot {{max}} zijn",
      renameLimit:
        "Discord staat maar {{max}} naamswijzigingen per 10 minuten toe, probeer het {{time}} opnieuw",
      notInChannel: "Je moet hiervoor in het spraakkanaal zitten",
      syncFailed:
        "Ik kon dit niet aanpassen in Discord, misschien mis ik permissies",
      createFailed:
        "Ik kon je spraakkanaal niet aanmaken. Vraag een serverbeheerder om mijn permissies en de categorie te controleren",
      peopleTitle: "Mensen",
      admins:
        "**Beheerders**\n-# Kunnen alles behalve beheerders kiezen en het kanaal overdragen",
      whitelist:
        "**Whitelist**\n-# Kunnen altijd joinen, ook als het kanaal vergrendeld of verborgen is",
      bans: "**Verbannen**\n-# Kunnen niet joinen, haal iemand uit de lijst om de ban op te heffen",
      kick: "**Kick**\n-# Verbreekt iemands verbinding, diegene kan terugkomen met toegang",
      selectUsers: "Kies gebruikers…",
      selectUser: "Kies een gebruiker…",
      transferTitle: "Kanaal overdragen",
      transferDescription:
        "Kies iemand in het gesprek als nieuwe eigenaar. Jij wordt een normale gebruiker.",
      transferred: "{{user}} is nu de eigenaar",
      nobodyElse: "Er zit niemand anders in het gesprek",
      targetNotInCall: "{{user}} zit niet in het gesprek",
      isBot: "Bots kunnen geen eigenaar zijn",
      targetOwnsAnother: "{{user}} heeft al een ander spraakkanaal",
      ownsAnother: "Je hebt al een ander spraakkanaal",
      alreadyOwner: "Je bent al de eigenaar van dit kanaal",
      ownerPresent: "De eigenaar zit nog in het gesprek",
      claimTooEarly:
        "Er zit nog een kanaalbeheerder in het gesprek, je kunt het kanaal {{time}} overnemen",
      isOwner: "De eigenaar kan niet aan een lijst worden toegevoegd",
      limitReached: "Een lijst kan maximaal {{max}} gebruikers bevatten",
      cantModerate: "Je kunt {{users}} niet kicken of verbannen",
      kicked: "{{user}} is uit het gesprek gezet",
      banned: "{{user}} is verbannen uit dit spraakkanaal",
      adminGranted: "Je bent nu beheerder van {{channel}}",
      adminRevoked: "Je bent geen beheerder meer van {{channel}}",
      request: {
        deniedAndBanned:
          "Je verzoek voor {{channel}} is afgewezen, en je bent eruit verbannen",
        ban: "Verbannen",
        bannedBy: "{{actor}} heeft {{user}} uit dit kanaal verbannen",
        title: "Vraag om toegang",
        description:
          "Kies een spraakkanaal. Is het vergrendeld of vol, dan wordt je verzoek verstuurd en word je verplaatst als iemand het accepteert.",
        select: "Kies een spraakkanaal…",
        empty: "Er zijn geen spraakkanalen waar je toegang tot kunt vragen",
        notFound:
          "Er is hier geen spraakkanaal waar je toegang tot kunt vragen",
        ownChannel:
          "Dit is je eigen kanaal. Join {{channel}} en ik verplaats je ernaartoe",
        inside: "Je zit al in dit spraakkanaal",
        canJoin: "Je hoeft het niet te vragen, je kunt {{channel}} joinen",
        banned: "Je bent verbannen uit {{channel}}",
        alreadyRequested:
          "Je hebt kort geleden al toegang gevraagd tot {{channel}}",
        sent: "Je verzoek voor {{channel}} is verstuurd",
        moved:
          "Je verzoek is geaccepteerd, je bent verplaatst naar {{channel}}",
        accepted:
          "Je verzoek is geaccepteerd. Join een willekeurig spraakkanaal binnen {{minutes}} minuten en ik verplaats je naar {{channel}}",
        denied: "Je verzoek voor {{channel}} is afgewezen",
        incoming: "🚪 {{user}} wil joinen",
        accept: "Accepteren",
        deny: "Afwijzen",
        acceptedBy: "{{actor}} heeft {{user}} binnengelaten",
        deniedBy: "{{actor}} heeft het verzoek van {{user}} afgewezen",
      },
    },
    voiceHelp: {
      title: "Spraakkanalen",
      intro:
        "Join {{trigger}} voor je eigen kanaal. Het wordt verwijderd als iedereen weg is.",
      noTrigger: "het kanaal om er een aan te maken",
      request: {
        title: "🚪 Kanaal vergrendeld of vol? Vraag toegang",
        body: [
          "1. Gebruik {{requestCommand}} en kies het kanaal",
          "2. De eigenaar, een beheerder of een spraakbeheerder in het gesprek accepteert het of wijst het af",
          "3. Geaccepteerd? Je wordt verplaatst. Zit je nog niet in spraak, join dan binnen {{moveMinutes}} minuten een willekeurig spraakkanaal",
          "-# Verzoeken verlopen na {{requestMinutes}} minuten. Eenmaal geaccepteerd kun je opnieuw joinen als het kanaal vergrendeld is.",
        ].join("\n"),
      },
      manage: {
        title: "🎛️ Beheer je kanaal",
        body: [
          "Gebruik de knoppen in de chat ervan, of {{dashboardCommand}}",
          "-# Sneller kicken of verbannen: rechtsklik op iemand (ingedrukt houden op mobiel) → Apps → {{kickMenu}} / {{banMenu}}",
        ].join("\n"),
      },
      owner: {
        title: "👑 Eigenaar weg? Neem het kanaal over",
        body: "Druk op **{{claim}}** op het dashboard. Beheerders kunnen dat meteen, anderen na {{claimDelay}} min of als er geen beheerder in het gesprek zit",
      },
      logs: "{{logsCommand}} toont wat er is gebeurd in het kanaal waar je in zit",
    },
    voiceLog: {
      joined: "➡️ {{user}} is gejoind",
      left: "⬅️ {{user}} is weggegaan",
      renamed: "✏️ {{actor}} heeft het kanaal hernoemd naar {{name}}",
      limited: "👥 {{actor}} heeft de gebruikerslimiet op {{limit}} gezet",
      locked: "🔒 {{actor}} heeft het kanaal vergrendeld",
      unlocked: "🔓 {{actor}} heeft het kanaal ontgrendeld",
      hidden: "🙈 {{actor}} heeft het kanaal verborgen",
      shown: "👁️ {{actor}} heeft het kanaal zichtbaar gemaakt",
      adminChanged: "🛡️ {{actor}} heeft de beheerders gewijzigd: {{changes}}",
      whitelistedChanged:
        "📋 {{actor}} heeft de whitelist gewijzigd: {{changes}}",
      bansChanged: "🔨 {{actor}} heeft de bans gewijzigd: {{changes}}",
      kicked: "👢 {{actor}} heeft {{user}} gekickt",
      transferred: "👑 {{actor}} heeft {{user}} eigenaar gemaakt",
      claimed: "👑 {{user}} heeft het kanaal overgenomen",
    },
  },
};
