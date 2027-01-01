import type { AppErrorCodes } from "@/shared/kernel/errors/AppError.ts";
import type { AppPermissionString } from "@/shared/kernel/values/AppPermissionBitField.ts";

export interface TranslationCatalog {
  shared: {
    errors: {
      title: Record<AppErrorCodes, string>;
    };
    guildOnlyError: string;
    featureDisabled: string;
    notYourPanel: string;
    back: string;
    cancel: string;
    selectView: string;
    selectUser: string;
    noLeaderboard: string;
    pageSelect: {
      title: string;
      page: string;
      description: string;
      invalid: string;
    };
  };
  permissions: Record<AppPermissionString, string>;
  commandsConfig: {
    settings: {
      name: string;
      description: string;
    };
    counting: {
      name: string;
      description: string;
    };
    wordSnake: {
      name: string;
      description: string;
    };
    cringe: {
      name: string;
      description: string;
    };
    calendar: {
      name: string;
      description: string;
    };
    voice: {
      name: string;
      description: string;
    };
  };
  commands: {
    ping: {
      builder: {
        name: string;
        description: string;
        explain: {
          name: string;
          description: string;
        };
      };
      result: {
        title: string;
        description: string;
      };
      explanation: {
        title: string;
        description: string;
      };
    };
    about: {
      builder: {
        name: string;
        description: string;
      };
      result: {
        title: string;
        description: string;
        source: string;
        support: string;
        terms: string;
        privacy: string;
      };
    };
    invite: {
      builder: {
        name: string;
        description: string;
      };
      result: {
        description: string;
        button: string;
      };
    };
    banCount: {
      builder: {
        name: string;
        description: string;
      };
      result: string;
      missingPermission: string;
    };
    settingsGui: {
      builder: {
        name: string;
        description: string;
        feature: {
          name: string;
          description: string;
        };
      };
    };
    countingOpen: {
      builder: {
        name: string;
        description: string;
      };
    };
    wordSnakeOpen: {
      builder: {
        name: string;
        description: string;
      };
    };
    cringeOpen: {
      builder: {
        name: string;
        description: string;
      };
    };
    cringeAdd: {
      builder: {
        name: string;
        description: string;
        user: {
          name: string;
          description: string;
        };
      };
    };
    calendarOpen: {
      builder: {
        name: string;
        description: string;
      };
    };
    voiceDashboard: {
      builder: {
        name: string;
        description: string;
      };
    };
    voiceHelp: {
      builder: {
        name: string;
        description: string;
      };
    };
    voiceLogs: {
      builder: {
        name: string;
        description: string;
      };
    };
    voiceRequest: {
      builder: {
        name: string;
        description: string;
      };
    };
  };
  contextMenus: {
    addCringe: {
      name: string;
    };
    kickVoice: {
      name: string;
    };
    banVoice: {
      name: string;
    };
  };
  messages: {
    settings: {
      status: string;
      enabled: string;
      disabled: string;
      setupRequired: string;
      enable: string;
      disable: string;
      channel: string;
      selectChannel: string;
      selectChannels: string;
      missingChannelPermissions: string;
    };
    settingsOverview: {
      title: string;
      noChannel: string;
      channels: string;
      groups: string;
      deletesOldEvents: string;
      keepsOldEvents: string;
    };
    languageSettings: {
      title: string;
      description: string;
    };
    stickerFilterSettings: {
      title: string;
      description: string;
    };
    countingSettings: {
      title: string;
      description: string;
    };
    countingBlacklistSettings: {
      title: string;
      description: string;
      view: string;
      add: string;
      remove: string;
      user: string;
      reason: string;
      noReason: string;
      entry: string;
      isBot: string;
      alreadyAdded: string;
    };
    wordSnakeSettings: {
      title: string;
      description: string;
    };
    cringeSettings: {
      title: string;
      description: string;
    };
    welcomeSettings: {
      title: string;
      description: string;
      message: string;
      noMessage: string;
      edit: string;
      preview: string;
    };
    calendarSettings: {
      title: string;
      description: string;
      autoDelete: string;
    };
    remindersSettings: {
      title: string;
      description: string;
      count: string;
      view: string;
      add: string;
      edit: string;
      delete: string;
      entry: string;
      noRole: string;
      modal: {
        channel: string;
        role: string;
        message: string;
        schedule: string;
        cron: string;
        cronDescription: string;
      };
      presets: {
        daily9: string;
        daily12: string;
        daily18: string;
        weekdays9: string;
        weekdays12: string;
        monday9: string;
        friday16: string;
        monthly9: string;
      };
      invalidSchedule: string;
      limitReached: string;
    };
    groupsSettings: {
      title: string;
      description: string;
      view: string;
      create: string;
      check: string;
      name: string;
      nameDescription: string;
      invalidName: string;
      nameTaken: string;
      limitReached: string;
      tooPowerful: string;
      tooMuchAccess: string;
      adminOnly: string;
      adminOnlyOption: string;
      roles: string;
      users: string;
      permissions: string;
      selectRoles: string;
      selectUsers: string;
      selectPermissions: string;
      summary: string;
      delete: string;
      confirmDelete: string;
      member: string;
      none: string;
    };
    counting: {
      title: string;
      statistics: {
        title: string;
        description: string;
      };
      user: {
        title: string;
        description: string;
      };
      leaderboards: {
        correct: string;
        incorrect: string;
        highest: string;
        ratio: string;
      };
      incorrect: {
        title: string;
        titleNoStreak: string;
        description: string;
        hint: string;
      };
      newHighest: {
        title: string;
        description: string;
        hint: string;
      };
      deleted: {
        title: string;
        description: string;
      };
      edited: {
        title: string;
        description: string;
      };
      deletedReason: string;
      editedReason: string;
    };
    wordSnake: {
      title: string;
      statistics: {
        title: string;
        description: string;
      };
      user: {
        title: string;
        description: string;
      };
      leaderboards: {
        correct: string;
        incorrect: string;
        ratio: string;
      };
      incorrect: {
        title: string;
        wrongLetter: string;
        invalidWord: string;
        hint: string;
      };
      newHighest: {
        title: string;
        wrongLetter: string;
        invalidWord: string;
        hint: string;
      };
      invalidFirst: {
        title: string;
        description: string;
        hint: string;
      };
      duplicate: string;
      unavailable: string;
      deleted: {
        title: string;
        description: string;
      };
      edited: {
        title: string;
        description: string;
      };
    };
    cringe: {
      title: string;
      statistics: {
        title: string;
        description: string;
      };
      leaderboards: {
        received: string;
        given: string;
      };
      periods: {
        month: string;
        year: string;
        allTime: string;
      };
      received: string;
      given: string;
      showReceived: string;
      showGiven: string;
      line: string;
      view: string;
      entryTitle: string;
      entry: string;
      noMessage: string;
      delete: string;
      confirmDelete: string;
      reset: string;
      confirmResetReceived: string;
      confirmResetGiven: string;
      goToMessage: string;
      added: string;
      tip: string;
      cantAddToSelf: string;
      alreadyAdded: string;
      cooldown: string;
    };
    calendar: {
      title: string;
      empty: string;
      event: string;
      add: string;
      remove: string;
      showOld: string;
      hideOld: string;
      modal: {
        date: string;
        description: string;
        organisers: string;
        endDate: string;
        endDateDescription: string;
      };
      invalidEndDate: string;
    };
    voiceChannelsSettings: {
      title: string;
      description: string;
      selectTrigger: string;
      selectCategory: string;
      personalChannel: string;
      locked: string;
      hidden: string;
      logPresence: string;
      logActions: string;
      defaults: string;
      edit: string;
      modal: {
        name: string;
        nameDescription: string;
        limit: string;
        limitDescription: string;
        delay: string;
        delayDescription: string;
      };
      invalid: string;
    };
    voice: {
      logsUntil: string;
      noLogs: string;
      unlimited: string;
      locked: string;
      unlocked: string;
      hidden: string;
      visible: string;
      limitValue: string;
      limitHint: string;
      lockedHint: string;
      unlockedHint: string;
      hiddenHint: string;
      visibleHint: string;
      peopleValue: string;
      adminList: string;
      whitelistList: string;
      banList: string;
      noPeople: string;
      ownerValue: string;
      ownerLeft: string;
      rename: string;
      limit: string;
      lock: string;
      unlock: string;
      hide: string;
      show: string;
      people: string;
      transfer: string;
      claim: string;
      name: string;
      limitDescription: string;
      invalidLimit: string;
      limitSaveHint: string;
      customLimit: string;
      saveLimit: string;
      limitSaved: string;
      renameLimit: string;
      notInChannel: string;
      syncFailed: string;
      createFailed: string;
      peopleTitle: string;
      admins: string;
      whitelist: string;
      bans: string;
      kick: string;
      selectUsers: string;
      selectUser: string;
      transferTitle: string;
      transferDescription: string;
      transferred: string;
      nobodyElse: string;
      targetNotInCall: string;
      isBot: string;
      targetOwnsAnother: string;
      ownsAnother: string;
      alreadyOwner: string;
      ownerPresent: string;
      claimTooEarly: string;
      isOwner: string;
      limitReached: string;
      cantModerate: string;
      kicked: string;
      banned: string;
      adminGranted: string;
      adminRevoked: string;
      request: {
        deniedAndBanned: string;
        ban: string;
        bannedBy: string;
        title: string;
        description: string;
        select: string;
        empty: string;
        notFound: string;
        ownChannel: string;
        inside: string;
        canJoin: string;
        banned: string;
        alreadyRequested: string;
        sent: string;
        moved: string;
        accepted: string;
        denied: string;
        incoming: string;
        accept: string;
        deny: string;
        acceptedBy: string;
        deniedBy: string;
      };
    };
    voiceHelp: {
      title: string;
      intro: string;
      noTrigger: string;
      request: { title: string; body: string };
      manage: { title: string; body: string };
      owner: { title: string; body: string };
      logs: string;
    };
    voiceLog: {
      joined: string;
      left: string;
      renamed: string;
      limited: string;
      locked: string;
      unlocked: string;
      hidden: string;
      shown: string;
      adminChanged: string;
      whitelistedChanged: string;
      bansChanged: string;
      kicked: string;
      transferred: string;
      claimed: string;
    };
  };
}
