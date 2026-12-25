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
  },
  contextMenus: {
    addCringe: {
      name: "Add cringe",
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
  },
};
