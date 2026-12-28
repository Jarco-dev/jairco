export const DiscordDiTypes = {
  Client: Symbol.for("DiscordClient"),
  Command: Symbol.for("CommandHandler"),
  Component: Symbol.for("ComponentHandler"),
  ContextMenu: Symbol.for("ContextMenuHandler"),
  Event: Symbol.for("EventHandler"),
  Task: Symbol.for("TaskHandler"),
} as const;
