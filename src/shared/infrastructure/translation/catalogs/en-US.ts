import type { TranslationCatalog } from "@/shared/application/interfaces/TranslationCatalog.ts";

export const enUS: TranslationCatalog = {
  shared: {
    errors: {
      title: {
        ValidationFailed: "Something about your input wasn't valid",
        NotFound: "I couldn't find what you were looking for",
        Unauthorized: "You don't have the permissions required to do this",
        Conflict: "That conflicts with something that already exists",
        Expired: "This has expired, please run the command again",
        InternalError: "Something went wrong, please try again",
      },
    },
    guildOnlyError: "This is unavailable outside of servers",
    featureDisabled: "This feature is disabled in this server",
    notYourPanel:
      "Only the person who opened this can use it, run the command yourself",
    back: "Back",
    cancel: "Cancel",
    selectView: "Select what to view…",
    selectUser: "View a user…",
    noLeaderboard: "Nobody is on this leaderboard yet",
    pageSelect: {
      title: "Go to page",
      page: "Page",
      description: "1 to {{max}}",
      invalid: "The page has to be a whole number from 1 to {{max}}",
    },
  },
  permissions: {
    Administrator: "Administrator",
    ManageGroups: "Manage groups",
    AddCringe: "Add cringe",
    ManageCringe: "Manage cringe",
    ConfigureCringe: "Configure cringe",
    ManageCounting: "Manage counting",
    ManageCountingBlacklist: "Manage counting blacklist",
    ConfigureCalendar: "Configure calendar",
    AddToCalendar: "Add to calendar",
    RemoveFromCalendar: "Remove from calendar",
    ViewCalendar: "View calendar",
    ManageWordSnake: "Manage word snake",
    ManageStickerFilter: "Manage sticker filter",
    BypassStickerFilter: "Bypass sticker filter",
    ViewBanCount: "View ban count",
    ManageWelcome: "Manage welcome",
    ManageReminders: "Manage reminders",
    ConfigureVoiceChannels: "Configure voice channels",
    ManageVoiceChannels: "Manage voice channels",
    BypassVoiceModeration: "Can't be kicked or banned from voice",
    ManageLanguage: "Manage language",
  },
  commandsConfig: {
    settings: {
      name: "settings",
      description: "Manage settings",
    },
    counting: {
      name: "counting",
      description: "Everything to do with counting",
    },
    wordSnake: {
      name: "word-snake",
      description: "Everything to do with word snake",
    },
    cringe: {
      name: "cringe",
      description: "Everything to do with cringe",
    },
    calendar: {
      name: "calendar",
      description: "Everything to do with the calendar",
    },
    voice: {
      name: "voice",
      description: "Everything to do with your own voice channel",
    },
  },
  commands: {
    ping: {
      builder: {
        name: "ping",
        description: "Check the bots response time",
        explain: {
          name: "explain",
          description: "Explain what the response times mean",
        },
      },
      result: {
        title: "Ping result",
        description: "💟 Heartbeat: {{heartbeat}}ms",
      },
      explanation: {
        title: "Ping explanation",
        description:
          "💟 Heartbeat: The delay between the bot and the discord api servers",
      },
    },
    about: {
      builder: {
        name: "about",
        description: "View this bots policies and support server link",
      },
      result: {
        title: "Jairco",
        description:
          "Jairco is a bot custom made for the Netherlands discord server\n\n**Information**\n* Developer: [Jarco-dev](https://github.com/jarco-dev)\n* Uptime: {{uptime}}",
        source: "Source code",
        support: "Support server",
        terms: "Terms of service",
        privacy: "Privacy policy",
      },
    },
    invite: {
      builder: {
        name: "invite",
        description: "Get a link to invite the bot",
      },
      result: {
        description: "Press the button below to invite the bot to a server",
        button: "Invite",
      },
    },
    banCount: {
      builder: {
        name: "ban-count",
        description: "Get the amount of bans in the server",
      },
      result: "This server has {{count}} active bans",
      missingPermission: 'I need the "Ban members" permission to count bans',
    },
    settingsGui: {
      builder: {
        name: "overview",
        description: "View and change the settings of every feature",
        feature: {
          name: "feature",
          description: "Open a specific feature",
        },
      },
    },
    countingOpen: {
      builder: {
        name: "stats",
        description: "View statistics and leaderboards",
      },
    },
    wordSnakeOpen: {
      builder: {
        name: "stats",
        description: "View statistics and leaderboards",
      },
    },
    cringeOpen: {
      builder: {
        name: "stats",
        description: "View statistics, leaderboards and users",
      },
    },
    cringeAdd: {
      builder: {
        name: "add",
        description: "Give someone cringe",
        user: {
          name: "user",
          description: "The user that was cringe",
        },
      },
    },
    calendarOpen: {
      builder: {
        name: "events",
        description: "View and manage planned events",
      },
    },
    voiceDashboard: {
      builder: {
        name: "dashboard",
        description: "Manage the voice channel you're in",
      },
    },
    voiceHelp: {
      builder: {
        name: "help",
        description: "Learn how voice channels work",
      },
    },
    voiceLogs: {
      builder: {
        name: "logs",
        description: "See the latest logs of the voice channel you're in",
      },
    },
    voiceRequest: {
      builder: {
        name: "request",
        description: "Ask to join a locked or full voice channel",
      },
    },
  },
  contextMenus: {
    addCringe: {
      name: "Add cringe",
    },
    kickVoice: {
      name: "Kick from voice",
    },
    banVoice: {
      name: "Ban from voice",
    },
  },
  messages: {
    settings: {
      status: "Status",
      enabled: "🟢 Enabled",
      disabled: "⚪ Disabled",
      setupRequired: "⚪ Disabled, finish the settings below to enable this",
      enable: "Enable",
      disable: "Disable",
      channel: "Channel",
      selectChannel: "Select a channel…",
      selectChannels: "Select channels…",
      missingChannelPermissions:
        "I'm missing permissions in {{channel}}: {{permissions}}",
    },
    settingsOverview: {
      title: "Settings overview",
      noChannel: "No channel",
      channels: "Channels: {{count}}",
      groups: "Groups: {{count}}",
      deletesOldEvents: "Deletes old events",
      keepsOldEvents: "Keeps old events",
    },
    languageSettings: {
      title: "Language",
      description:
        "The default language of the bot in this server. Replies to you are in your own Discord language, if I support it.",
    },
    stickerFilterSettings: {
      title: "Sticker filter",
      description: "Stickers are removed in the channels selected below",
    },
    countingSettings: {
      title: "Counting",
      description: "Count up together, one number at a time",
    },
    countingBlacklistSettings: {
      title: "Blacklist",
      description: "Users who can't take part in counting: {{count}}",
      view: "View an entry…",
      add: "Add user",
      remove: "Remove from blacklist",
      user: "User",
      reason: "Reason",
      noReason: "No reason given",
      entry:
        "**User:** {{user}}\n**Given by:** {{givenBy}}\n**When:** {{createdAt}}\n**Reason:** {{reason}}",
      isBot: "Bots can't be blacklisted",
      alreadyAdded: "{{user}} is already blacklisted",
    },
    wordSnakeSettings: {
      title: "Word snake",
      description: "Start a word with the last letter of the previous one",
    },
    cringeSettings: {
      title: "Cringe",
      description: "Keep track of cringe moments",
    },
    welcomeSettings: {
      title: "Welcome",
      description: "Greet new members, use {{user}} to mention them",
      message: "Message",
      noMessage: "Not set",
      edit: "Edit message",
      preview: "Preview",
    },
    calendarSettings: {
      title: "Calendar",
      description: "A shared calendar for the server",
      autoDelete: "Delete old events automatically",
    },
    remindersSettings: {
      title: "Reminders",
      description: "Post messages at fixed times",
      count: "Reminders: {{count}} / {{max}}",
      view: "View a reminder…",
      add: "Add reminder",
      edit: "Edit",
      delete: "Delete",
      entry:
        "**Channel:** {{channel}}\n**Role:** {{role}}\n**Schedule:** {{schedule}}\n**Next:** {{nextRun}}\n**Message:**\n{{message}}",
      noRole: "None",
      modal: {
        channel: "Channel",
        role: "Role to mention (optional)",
        message: "Message",
        schedule: "Schedule",
        cron: "Custom cron expression (optional)",
        cronDescription:
          "Replaces the schedule above, for example: 30 12 * * 1-5",
      },
      presets: {
        daily9: "Every day at 09:00",
        daily12: "Every day at 12:00",
        daily18: "Every day at 18:00",
        weekdays9: "Weekdays at 09:00",
        weekdays12: "Weekdays at 12:00",
        monday9: "Every Monday at 09:00",
        friday16: "Every Friday at 16:00",
        monthly9: "The first of the month at 09:00",
      },
      invalidSchedule:
        "Choose a schedule or enter a valid cron expression with 5 fields, such as `30 12 * * 1-5`. It can run at most once an hour, so the first field has to be a single number.",
      limitReached: "This server has reached the maximum of {{max}} reminders",
    },
    groupsSettings: {
      title: "Groups",
      description: "Give roles and users access to bot features",
      view: "Edit a group…",
      create: "Create group",
      check: "View the permissions of a user…",
      name: "Name",
      nameDescription: "3 to 20 letters, numbers, spaces or underscores",
      invalidName:
        "A group name needs 3 to 20 letters, numbers, spaces or underscores",
      nameTaken: "There already is a group with this name",
      limitReached: "This server has reached the maximum of {{max}} groups",
      tooPowerful:
        'You can only change groups with less access than you have yourself, so not your own highest group. Groups with "Manage groups" can only be changed by administrators.',
      tooMuchAccess:
        'Nothing was changed. You can only give permissions you have yourself, and only administrators can give "Manage groups".',
      adminOnly: "Only administrators can give {{permissions}}",
      adminOnlyOption: "Only administrators can give this",
      roles: "Roles",
      users: "Users",
      permissions: "Permissions",
      selectRoles: "Select roles…",
      selectUsers: "Select users…",
      selectPermissions: "Select permissions…",
      summary:
        "**Roles:** {{roles}}\n**Users:** {{users}}\n**Permissions:** {{permissions}}",
      delete: "Delete group",
      confirmDelete:
        "Are you sure? Its members lose the permissions this group gives them.",
      member:
        "**User:** {{user}}\n**Groups:** {{groups}}\n**Permissions:** {{permissions}}",
      none: "None",
    },
    counting: {
      title: "Counting",
      statistics: {
        title: "Statistics",
        description:
          "**Highscore:** {{highest}}\n**Correct:** {{correct}}\n**Incorrect:** {{incorrect}}\n**Users with a correct count:** {{usersCorrect}}\n**Users with an incorrect count:** {{usersIncorrect}}",
      },
      user: {
        title: "User statistics",
        description:
          "**User:** {{user}}\n**Highest number:** {{highest}}\n**Correct:** {{correct}}\n**Incorrect:** {{incorrect}}",
      },
      leaderboards: {
        correct: "Leaderboard: correct",
        incorrect: "Leaderboard: incorrect",
        highest: "Leaderboard: highest number",
        ratio: "Leaderboard: correct per mistake",
      },
      incorrect: {
        title: "Streak over at {{count}}",
        titleNoStreak: "Wrong number",
        description:
          "{{user}} said {{number}}, but the next number was {{expected}}.",
        hint: "Start again at 1 · Record: {{highest}}",
      },
      newHighest: {
        title: "New record: {{count}}",
        description:
          "{{user}} said {{number}}, but the next number was {{expected}}. The old record was {{highest}}.",
        hint: "Start again at 1",
      },
      deleted: {
        title: "Number deleted",
        description:
          "{{user}} deleted a validated number and is now blacklisted.\nThe current number is {{current}}, so the next one is **{{next}}**.",
      },
      edited: {
        title: "Number edited",
        description:
          "{{user}} edited a validated number and is now blacklisted.\nThe current number is {{current}}, so the next one is **{{next}}**.",
      },
      deletedReason: "Deleted a validated number",
      editedReason: "Edited a validated number",
    },
    wordSnake: {
      title: "Word snake",
      statistics: {
        title: "Statistics",
        description:
          "**Highscore:** {{highest}}\n**Correct:** {{correct}}\n**Incorrect:** {{incorrect}}\n**Users with a correct word:** {{usersCorrect}}\n**Users with an incorrect word:** {{usersIncorrect}}",
      },
      user: {
        title: "User statistics",
        description:
          "**User:** {{user}}\n**Correct:** {{correct}}\n**Incorrect:** {{incorrect}}",
      },
      leaderboards: {
        correct: "Leaderboard: correct",
        incorrect: "Leaderboard: incorrect",
        ratio: "Leaderboard: correct per mistake",
      },
      incorrect: {
        title: "Snake over, length: {{length}}",
        wrongLetter:
          "{{user}} said {{word}}, but the word had to start with **{{letter}}**.",
        invalidWord: "{{user}}'s word isn't in the dictionary.",
        hint: "Start again with any word · Record: {{highest}}",
      },
      newHighest: {
        title: "New record, length: {{length}}",
        wrongLetter:
          "{{user}} said {{word}}, but the word had to start with **{{letter}}**. The old record was {{highest}}.",
        invalidWord:
          "{{user}}'s word isn't in the dictionary. The old record was {{highest}}.",
        hint: "Start again with any word",
      },
      invalidFirst: {
        title: "Not a valid word",
        description: "Try again with another word.",
        hint: "During a streak this would have ended it",
      },
      duplicate: "That word has already been used, try another one",
      unavailable: "I can't check words right now, try again later",
      deleted: {
        title: "Word deleted",
        description:
          "{{user}} deleted a validated word.\nThe current word is **{{word}}**, so the next one starts with **{{letter}}**.",
      },
      edited: {
        title: "Word edited",
        description:
          "{{user}} edited a validated word.\nThe current word is **{{word}}**, so the next one starts with **{{letter}}**.",
      },
    },
    cringe: {
      title: "Cringe",
      statistics: {
        title: "Statistics",
        description:
          "**Cringe given:** {{total}}\n**With message:** {{withMessage}}\n**Without message:** {{withoutMessage}}\n**Users that gave cringe:** {{givers}}\n**Users that received cringe:** {{receivers}}",
      },
      leaderboards: {
        received: "Leaderboard: received",
        given: "Leaderboard: given",
      },
      periods: {
        month: "30 days",
        year: "12 months",
        allTime: "All time",
      },
      received: "{{user}} was cringe {{count}} time(s)",
      given: "{{user}} gave cringe {{count}} time(s)",
      showReceived: "Show received",
      showGiven: "Show given",
      line: "`#{{id}}` {{createdAt}} by {{givenBy}} to {{receivedBy}} {{message}}",
      view: "View a cringe…",
      entryTitle: "Cringe #{{id}}",
      entry:
        "**When:** {{createdAt}}\n**Given by:** {{givenBy}}\n**Received by:** {{receivedBy}}\n**Message:** {{message}}",
      noMessage: "No message",
      delete: "Delete",
      confirmDelete: "Are you sure you want to delete this one?",
      reset: "Reset",
      confirmResetReceived:
        "Are you sure? All {{count}} cringe(s) {{user}} received will be permanently deleted.",
      confirmResetGiven:
        "Are you sure? All {{count}} cringe(s) {{user}} gave will be permanently deleted.",
      goToMessage: "Go to message",
      added: "Cringe added to {{user}}, they now have {{count}} cringe(s)",
      tip: "Tip: save the message too. Right click it (or hold it on mobile), then go to Apps and Add cringe.",
      cantAddToSelf: "You can't add cringe to yourself",
      alreadyAdded: "Cringe has already been added for this message",
      cooldown: "You are on cooldown, you can give cringe again {{timeLeft}}",
    },
    calendar: {
      title: "Calendar",
      empty: "There are no planned events",
      event:
        "### {{date}}\n{{description}}\n**By:** {{organisers}}\n**End date:** {{endDate}}\n-# Event #{{id}}",
      add: "Add event",
      remove: "Remove an event…",
      showOld: "Show old events",
      hideOld: "Hide old events",
      modal: {
        date: "Date",
        description: "Description",
        organisers: "Organisers",
        endDate: "End date (optional)",
        endDateDescription:
          "Format: 21/02/2027. After this the event counts as old",
      },
      invalidEndDate: "Invalid end date, use a format like 21/02/2027",
    },
    voiceChannelsSettings: {
      title: "Voice channels",
      description:
        "Members get their own voice channel by joining the channel you choose below. New channels copy the permissions of the category.",
      selectTrigger: "Select the channel to join…",
      selectCategory: "Select the category for new channels…",
      personalChannel:
        "This is someone's own voice channel, select another one",
      locked: "Lock new channels",
      hidden: "Hide new channels",
      logPresence: "Log who joins and leaves",
      logActions: "Log changes and kicks",
      defaults:
        "**Name:** {{name}}\n**User limit:** {{limit}}\n**Everyone can claim after:** {{delay}} minute(s)",
      edit: "Edit defaults",
      modal: {
        name: "Name of new channels",
        nameDescription: "Use {{user}} for the name of the owner",
        limit: "User limit",
        limitDescription: "0 to {{max}}, 0 means unlimited",
        delay: "Minutes before everyone can claim",
        delayDescription:
          "0 to {{max}}, after the owner leaves. Channel admins can claim immediately",
      },
      invalid: "Fill in a name, and whole numbers within the limits",
    },
    voice: {
      logsUntil: "Logs until {{time}}, use the command again for newer ones",
      noLogs: "Nothing has been logged yet",
      unlimited: "Unlimited",
      locked: "🔒 Locked",
      unlocked: "🔓 Unlocked",
      hidden: "🙈 Hidden",
      visible: "👁️ Visible",
      limitValue: "👥 User limit: {{limit}}",
      limitHint: "People can still ask to join when it's full",
      lockedHint: "Others have to ask to join",
      unlockedHint: "Everyone who sees the channel can join",
      hiddenHint: "Only people you give access can find it",
      visibleHint: "Others can see the channel and who's in it",
      peopleValue: "🛡️ People",
      adminList: "Admins: {{users}}",
      whitelistList: "Whitelist: {{users}}",
      banList: "Banned: {{users}}",
      noPeople: "Choose admins, give people access, kick or ban",
      ownerValue: "👑 **Owner:** {{owner}}",
      ownerLeft:
        "The owner left. Channel admins can claim the channel now, everyone else in the call can from {{time}}, or when there's no admin in the call.",
      rename: "Rename",
      limit: "User limit",
      lock: "Lock",
      unlock: "Unlock",
      hide: "Hide",
      show: "Show",
      people: "People",
      transfer: "Transfer",
      claim: "Claim",
      name: "Name",
      limitDescription: "0 to {{max}}, 0 means unlimited",
      limitSaveHint: "The limit only changes when you save it",
      customLimit: "Custom…",
      saveLimit: "Save",
      limitSaved: "The user limit is now: {{limit}}",
      invalidLimit: "The user limit has to be a whole number from 0 to {{max}}",
      renameLimit:
        "Discord only allows {{max}} renames per 10 minutes, try again {{time}}",
      notInChannel: "You have to be in the voice channel to do this",
      syncFailed:
        "I couldn't change this in Discord, I might be missing permissions",
      createFailed:
        "I couldn't create your voice channel. Ask a server admin to check my permissions and the category",
      peopleTitle: "People",
      admins:
        "**Admins**\n-# Can do everything except choose admins and transfer the channel",
      whitelist:
        "**Whitelist**\n-# Can always join, also when the channel is locked or hidden",
      bans: "**Banned**\n-# Can't join, remove someone from the list to unban them",
      kick: "**Kick**\n-# Disconnects someone, they can join again if they have access",
      selectUsers: "Select users…",
      selectUser: "Select a user…",
      transferTitle: "Transfer the channel",
      transferDescription:
        "Choose someone in the call as the new owner. You become a normal user.",
      transferred: "{{user}} is now the owner",
      nobodyElse: "There's nobody else in the call",
      targetNotInCall: "{{user}} isn't in the call",
      isBot: "Bots can't be the owner",
      targetOwnsAnother: "{{user}} already owns another voice channel",
      ownsAnother: "You already own another voice channel",
      alreadyOwner: "You're already the owner of this channel",
      ownerPresent: "The owner is still in the call",
      claimTooEarly:
        "There's still a channel admin in the call, you can claim the channel {{time}}",
      isOwner: "The owner can't be added to a list",
      limitReached: "A list can have up to {{max}} users",
      cantModerate: "You can't kick or ban {{users}}",
      kicked: "{{user}} was kicked from the call",
      banned: "{{user}} was banned from this voice channel",
      adminGranted: "You're now an admin of {{channel}}",
      adminRevoked: "You're no longer an admin of {{channel}}",
      request: {
        deniedAndBanned:
          "Your request to join {{channel}} was denied, and you were banned from it",
        ban: "Ban",
        bannedBy: "{{actor}} banned {{user}} from this channel",
        title: "Request to join",
        description:
          "Choose a voice channel. If it's locked or full, your request is sent and you are moved when someone accepts it.",
        select: "Select a voice channel…",
        empty: "There are no voice channels you can request to join",
        notFound: "There's no voice channel here you can request to join",
        ownChannel:
          "This is your own channel. Join {{channel}} and I'll move you to it",
        inside: "You're already in this voice channel",
        canJoin: "You don't need to ask, you can join {{channel}}",
        banned: "You're banned from {{channel}}",
        alreadyRequested: "You already asked to join {{channel}} recently",
        sent: "Your request to join {{channel}} was sent",
        moved: "Your request was accepted, you were moved to {{channel}}",
        accepted:
          "Your request was accepted. Join any voice channel within {{minutes}} minutes and I'll move you to {{channel}}",
        denied: "Your request to join {{channel}} was denied",
        incoming: "🚪 {{user}} wants to join",
        accept: "Accept",
        deny: "Deny",
        acceptedBy: "{{actor}} let {{user}} in",
        deniedBy: "{{actor}} denied the request of {{user}}",
      },
    },
    voiceHelp: {
      title: "Voice channels",
      intro:
        "Join {{trigger}} to get your own channel. It's deleted when everyone has left.",
      noTrigger: "the join to create channel",
      request: {
        title: "🚪 Channel locked or full? Ask to join",
        body: [
          "1. Use {{requestCommand}} and choose the channel",
          "2. The owner, an admin or a voice manager in the call accepts or denies it",
          "3. Accepted? You're moved in. If you aren't in voice yet, join any voice channel within {{moveMinutes}} minutes",
          "-# Requests expire after {{requestMinutes}} minutes. Once accepted, you can rejoin while the channel is locked.",
        ].join("\n"),
      },
      manage: {
        title: "🎛️ Manage your channel",
        body: [
          "Use the buttons in its chat, or {{dashboardCommand}}",
          "-# Kick or ban faster: right click someone (hold on mobile) → Apps → {{kickMenu}} / {{banMenu}}",
        ].join("\n"),
      },
      owner: {
        title: "👑 Owner left? Claim the channel",
        body: "Press **{{claim}}** on the dashboard. Admins can right away, others after {{claimDelay}} min or when no admin is in the call",
      },
      logs: "{{logsCommand}} shows what happened in the channel you're in",
    },
    voiceLog: {
      joined: "➡️ {{user}} joined",
      left: "⬅️ {{user}} left",
      renamed: "✏️ {{actor}} renamed the channel to {{name}}",
      limited: "👥 {{actor}} set the user limit to {{limit}}",
      locked: "🔒 {{actor}} locked the channel",
      unlocked: "🔓 {{actor}} unlocked the channel",
      hidden: "🙈 {{actor}} hid the channel",
      shown: "👁️ {{actor}} made the channel visible",
      adminChanged: "🛡️ {{actor}} changed the admins: {{changes}}",
      whitelistedChanged: "📋 {{actor}} changed the whitelist: {{changes}}",
      bansChanged: "🔨 {{actor}} changed the bans: {{changes}}",
      kicked: "👢 {{actor}} kicked {{user}}",
      transferred: "👑 {{actor}} made {{user}} the owner",
      claimed: "👑 {{user}} claimed the channel",
    },
  },
};
