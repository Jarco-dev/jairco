# jairco

The jairco discord bot.

Active branch: `v2-refactor` — full overhaul: new modular architecture. PR base: `master`.

## Tech stack

- Node `^22.18.0 || ^24.11.0 || >=26.0.0` (the `engines` field, required by Prisma 8), TypeScript `^7.0.2` (strict by default — see note below)
- Backend: Inversify 8 (DI), Prisma 8 + Postgres (`@prisma/orm-postgres`), Redis (`ioredis`, short-lived state), Zod 4; `reflect-metadata` + `dotenv` at the entrypoint
- Discord: discord.js ^14
- Metrics: `prom-client`, served by the bot's own HTTP server
- Tooling: Biome 2.5 (lint + format), CUID2 for IDs

## Commands

| Command | What |
| --- | --- |
| `npm run dev` | Dev server — `tsx watch src/shared/presenter/discord/index.ts` |
| `npm run build` | `tsc` then `tsc-alias` (rewrites `@/` imports to relative paths in `dist/`) |
| `npm run start` | Run the built `dist/index.js` |
| `npm run type-check` | `tsc --noEmit` |
| `npm run format` | `biome format` (read-only) |
| `npm run lint` | `biome check` — lint + format + import organization (read-only) |
| `npm run prisma:emit` | Emits the contract (`contract.json` + `contract.d.ts`) into `prisma/generated/`. Run after every `*.prisma` change |
| `npm run prisma:update` | Pushes the schema to the database without migration files (replaces Prisma 7's `db push`). Asks before losing data; `--- --dry-run` previews |
| `npm run prisma:plan` | Plans a migration (`--- --name <name>`) |
| `npm run prisma:migrate` | Applies the planned migrations |

Prisma 8 only accepts `--config` after the command, so there's one script per command. For any other command, add `--config ./src/shared/infrastructure/persistence/prisma/prismaConfig.ts` yourself.

**Passing flags through:** on this npm (11.x), a single `--` before a flag-like arg (e.g. `npm run lint -- --write`) prints an "Unknown cli config" warning and silently doesn't forward it — use `---` (triple dash) instead: `npm run lint --- --write` actually applies Biome's fixes, `npm run format --- --write` writes formatting. There is no `check` or `check:fix` script — use `format`/`lint` directly.

## Architecture

Clean-architecture / DDD-lite. Three layers per feature.

```
src/
├── di/
│   ├── container.ts        # builds the Inversify Container + container.load(...) of every module
│   └── DiTypes.ts          # thin aggregator: re-exports each module's *DiTypes token object
├── modules/<feature>/      # feature modules (see "Modules")
│   ├── <Feature>DiTypes.ts # this module's DI tokens (`as const` of Symbol.for(...))
│   ├── <Feature>Module.ts  # this module's Inversify ContainerModule (bindings)
│   ├── domain/             # entities, value objects, rules (no repository interfaces)
│   ├── application/
│   │   ├── interfaces/     # repository + service INTERFACES (e.g. GroupRepository)
│   │   ├── usecases/       # use cases
│   │   ├── metrics/        # metric definitions and gauges (see "Metrics")
│   │   └── dtos/           # DTOs
│   ├── infrastructure/
│   │   ├── repositories/   # Prisma repos implementing application interfaces (Prisma<X>Repository)
│   │   ├── mappers/        # domain <-> persistence mappers
│   │   ├── services/       # other implementations of application interfaces (e.g. WoordenlijstWordChecker)
│   │   └── schemas/        # this module's *.prisma model files (split schema)
│   ├── presenter/http/     # endpoints/, only if the feature has any (see "HTTP endpoints")
│   └── presenter/discord/  # see "Presenter conventions"
│       ├── commands/       # slash command definitions + handlers
│       ├── events/         # feature's own event classes, physically local
│       ├── components/     # feature-specific interaction handlers
│       ├── states/         # defineState definitions, one per flow
│       ├── services/       # panel services and other presenter-only services
│       ├── tasks/          # scheduled tasks, extending TaskHandler
│       └── messages/       # feature reply builders
└── shared/                 # cross-cutting building blocks
    ├── SharedDiTypes.ts    # shared tokens (Logger, DateProvider, IdGenerator, CronSchedule, DatabaseTransactionManager, HttpEndpoint, Metrics, …)
    ├── SharedModule.ts     # binds shared services (ConsoleLogger, NodeDateProvider, Cuid2IdGenerator, Prisma…)
    ├── application/        # interfaces: Logger, DateProvider, IdGenerator, DatabaseTransactionManager, …; metrics/: shared definitions
    ├── infrastructure/     # persistence/ (Prisma service, transaction manager), logging/, date/, ids/, cron/, http/, metrics/
    ├── kernel/             # types/ (ResultType, MaybePromise, UseCase), lib/ (okRes/errRes, paginate, KeyedQueue), errors/, values/
    ├── presenter/http/     # endpoints/ (MetricsEndpoint)
    └── presenter/discord/
        ├── DiscordDiTypes.ts   # Client, Command, Component, ContextMenu, Event, Task tokens
        ├── DiscordModule.ts    # binds the client, registries, events, commands
        ├── bootstrap/          # composition root
        │   ├── createDiscordClient.ts  # builds the client
        │   ├── CommandRegistry.ts       # collects all commands, registers w/ Discord API
        │   ├── EventDispatcher.ts        # single per-event listener, fans out to module event classes
        │   ├── RestMetrics.ts            # counts requests to the Discord API
        │   ├── TaskScheduler.ts          # runs all scheduled tasks (node-cron, Europe/Amsterdam)
        │   └── commandsConfig.ts         # command registration config
        ├── interfaces/         # handlers/ (CommandHandler, EventHandler, …), messages/ (BaseMessage, ReplyResponse, …), Panel, CommandsConfig
        ├── services/           # generic presenter services (PermissionChecker, BasePanel)
        ├── lib/                # plain helpers without DI (getBuilderTranslator, resolveLocale, CustomId)
        ├── commands/           # no-domain-logic commands (about, ban-count, invite, ping)
        ├── events/             # framework-level events (ClientReadyEvent, InteractionRouterEvent)
        ├── components/         # generic reusable interaction handlers
        ├── states/             # defineState definitions that belong to no feature
        ├── metrics/            # definitions and gauges about Discord and its handlers
        ├── tasks/              # scheduled tasks that belong to no feature (UpdateStatusTask)
        └── messages/           # generic reply builders (SuccessMessage, ErrorMessage, AppErrorMessage)
```

### Modules

| Module | Contains |
| --- | --- |
| `guilds`, `users`, `groups` | Stored servers (including their default language) and users, permission groups |
| `channels` | Sticker filter: on/off per server, and per channel |
| `counting`, `wordSnake`, `cringe`, `welcome`, `calendar`, `reminders` | One feature each, including its own settings data and use cases |
| `voiceChannels` | Personal voice channels: join to create, dashboard, moderation and join requests |
| `settings` | Only the Discord UI of `/settings overview`, for every feature (one page per feature) |

Direction: `domain` knows nothing of `application` or `infrastructure`; `application` depends on `domain` and owns the repository/service interfaces; `infrastructure` implements those interfaces. Never import infrastructure from domain.

## DI conventions

- Tokens are **split per module**: each module owns a `<Feature>DiTypes.ts` (`Symbol.for(...)` values in an `as const` object) at its root. `src/di/DiTypes.ts` is just a thin aggregator that re-exports them (`{ shared, users, guild, groups, discord }`) — it defines no tokens and holds no bindings.
- **Shared** services are bound in `src/shared/SharedModule.ts` (a `ContainerModule`), against `SharedDiTypes` tokens.
- **Feature** services are bound in `src/modules/<feature>/<Feature>Module.ts` (a `ContainerModule`, at the module root — not in `infrastructure/`). Each module is loaded in `src/di/container.ts` via `container.load(SharedModule, UserModule, GuildModule, GroupModule, DiscordModule)`. The container is `new Container({ defaultScope: "Singleton" })`.
- Bind pattern: a service **fronted by an interface** gets a token in `<Feature>DiTypes.ts` / `SharedDiTypes.ts` and is bound via `.to()` (`bind<GroupRepository>(GroupDiTypes.GroupRepository).to(PrismaGroupRepository)`, `bind<Logger>(SharedDiTypes.Logger).to(ConsoleLogger)`). A concrete service with **no matching interface** needs no token — bind it to itself with `.toSelf()` and inject the class directly (e.g. `PrismaService`, `PrismaTransactionContext`, `PermissionChecker`, `CommandRegistry`, use cases).
- Constructor injection with decorators. `experimentalDecorators` + `emitDecoratorMetadata` are on; Biome's `unsafeParameterDecoratorsEnabled` is on.

When adding a feature:
1. Create `src/modules/<feature>/{domain,application,infrastructure}/`.
2. Create `src/modules/<feature>/<Feature>DiTypes.ts` (an `as const` of `Symbol.for(...)` tokens).
3. Create `src/modules/<feature>/<Feature>Module.ts` as a `new ContainerModule(({ bind }) => { … })`.
4. Load it in `container.load(...)` in `src/di/container.ts`, and add its tokens to the aggregator in `src/di/DiTypes.ts`.
5. If persisted: add model `*.prisma` files under `src/modules/<feature>/infrastructure/schemas/` (first line `// use prisma-8`) and run `npm run prisma:emit`. Many-to-many needs an explicit join model, like `GroupRole`.
6. Add metrics for what matters about the feature (see "Metrics").
7. Add bot presenter: create `src/modules/<feature>/presenter/discord/{commands,events,components,states,messages,services,tasks}/` (only the ones it needs). Bind commands/events/components to the shared multi-inject tokens (see below) — `CommandRegistry` / `EventDispatcher` in `src/shared/presenter/discord/bootstrap/` pick them up automatically via DI.

## Presenter conventions

- Per-module presenter code lives at `src/modules/<feature>/presenter/discord/`:
  - `commands/` — slash command definitions + handlers, implementing `CommandHandler`
  - `events/` — event handler classes scoped to this feature (physically local to the module; dispatch is centralized, see below)
  - `components/` — feature-specific interaction handlers. Split a folder that gets too big into subfolders by what the components belong to (`settings` has one per settings page plus `overview/`, `cringe` has `period/` and `delete/`)
  - `states/` — state definitions shared by the feature's handlers (see "State between handlers")
  - `messages/` — feature reply builders (there are **no** embeds — use `messages/`)
  - `services/` — optional, only if the feature needs its own presenter-layer service, such as a panel
  - `tasks/` — scheduled tasks extending `TaskHandler`, bound to `DiscordDiTypes.Task`
- Shared, reusable bot infra lives in `src/shared/presenter/discord/`:
  - `bootstrap/` — the composition root. `createDiscordClient.ts` builds the client; `CommandRegistry.ts` / `EventDispatcher.ts` wire up commands and events across all modules; `commandsConfig.ts` holds the registration config. This is the only place allowed to know the full picture (all registries, the client, login sequencing).
  - `interfaces/` — `handlers/` (`Handler`, `CommandHandler`, `ComponentHandler`, `ContextMenuHandler`, `EventHandler`, `TaskHandler`), `messages/` (`BaseMessage`, `MessageResponse`, `ReplyResponse`, …), and `Panel` and `CommandsConfig`. Modules implement these; interfaces don't know about bootstrap.
  - `services/` — generic presenter services (`PermissionChecker`).
  - `lib/` — plain helpers without DI (`getBuilderTranslator`, `resolveLocale`, `CustomId`).
  - `commands/`, `events/`, `components/`, `states/`, `messages/` — generic, no-domain-logic equivalents (ping/pong/fetch-user commands, ClientReady/InteractionRouter events, generic components, states that belong to no feature, SuccessMessage/ErrorMessage/AppErrorMessage).
- **Events**: there's exactly one real `client.on(...)` per Discord event name, driven by `EventDispatcher.ts`. Every feature's event class is bound to the shared `DiscordDiTypes.Event` multi-inject token; the dispatcher loops over the injected instances, filters by the event name each class declares, and calls `.execute()` on the matches. Event code stays physically owned by its module even though dispatch is centralized.
- **Components / interactions**: routed through the `InteractionRouterEvent`, which branches by interaction type (command/context-menu/button/select-menu/modal/autocomplete) and dispatches to the matching handler by `customId`. Handlers are bound to shared multi-inject tokens.
- **Autocomplete** is tightly coupled to its command, so it's an optional `autocomplete()` hook on the command class (or a sibling file next to it) — not its own component category.
- **Messages** (`SuccessMessage`, `ErrorMessage`, `AppErrorMessage`) are the reply builders — there are no `BaseEmbed`/embed classes. Keep them pure — no side effects. `StatusMessage` shows one line for simple replies; pass a layout (title, hint) for announcements in a channel. Use `Warning` when something isn't possible right now, `Error` when it's wrong or failed, `Record` for highscores.

## Panels and settings

A panel is one message that is re-rendered from its state after every interaction (`/settings overview`, `/counting stats`, …).

- A panel extends `BasePanel` (`src/shared/presenter/discord/services/BasePanel.ts`) in the module's `services/`, and is bound to a token as `Panel<TData>`. `BasePanel` stores the state, checks that the user opened the panel, and re-renders.
- Component handlers inject `Panel<TData>` through the token, never the class: the panel imports its messages and those import the components, so importing the class back creates a cycle that breaks `@inject`. They change data with a use case and end with `return this.panel.update(i, stateId, changes)`.
- Messages build components with the static `build(t, stateId, …)` of the handler. `getBuilder` uses the same method.
- Every component handler overrides `getPermissions()`. Lists use a select menu, because custom IDs have to be unique within a message.
- Paged panels use `PageButton.buildRow` with three handlers of their own: the previous and next `PageButton`, and a `PageSelectButton` in the middle that opens the panel's `PageSelectModal`.

Adding a settings page:
1. Add the settings entity, repository and `Get…`/`Update…SettingsUseCase` to the feature's own module. Rules such as "needs a channel before it can be enabled" belong in the entity.
2. In `src/modules/settings/presenter/discord/`: add the page to `SETTINGS_PAGES`, its permission to `SettingsAccess`, a message built with `SettingsPageMessage`, an `Open…SettingsButton` in `components/overview/`, the page's own components in `components/<page>/`, and a case in `SettingsOverviewMessage`, `SettingsSummaryService` and `SettingsPanelService`.

Groups have a hierarchy, enforced by `GroupActor` in the use cases: people only change groups with less access than they have, never their own highest group, and only give access that stays below their own. Administrators (the server owner, Discord administrators and people with the `Administrator` permission from a group) are above every group, and only they can give `ADMIN_PERMISSIONS` or change groups that have them.

The client never pings anyone by default. Set `allowedMentions` on messages that should.

## Languages

- Replies to an interaction use the language of the user: `translator.forLocale(resolveLocale(i))`.
- Everything else uses the default language of the server: `GuildTranslator.forGuild(guildId)`. It's set on the language page of `/settings overview` and is English until then. Never use `preferredLocale` of the server.

## Voice channels

- `VoiceContextResolver` is the only way to get a channel to change: people can only change the personal channel they are in, including people with `ManageVoiceChannels`.
- People with `ManageVoiceChannels` have the rights of the owner, so they can claim or transfer a channel while the owner is in the call. Everyone else can only claim it once the owner has left.
- Bans aren't stored. A banned user is a member overwrite in Discord that denies `Connect` (`getBannedIds`). Admins, the whitelist, locked and hidden are stored.
- After changing a stored channel, call `VoiceDashboard.update` (from its components) or `VoiceChannelSync.sync`. They rebuild all permissions from the category (`buildVoiceOverwrites`) and update the dashboard in the side chat, so never change overwrites directly. Pass the channel from before the change as `previous`: when Discord refuses, the change is undone and the dashboard stays as it was.
- The dashboard in the side chat is shared and doesn't expire, so it isn't a `BasePanel`. Other voice panels expire after 15 minutes (`VoiceContextResolver`). Its components use the Discord ID of the channel as `stateId`.

## State between handlers

`StateService` (`src/shared/application/services/StateService.ts`) keeps short-lived data between separate handler runs (command → button → modal, or any other event). It isn't tied to Discord.

- Each feature declares its own state with `defineState({ name, schema, ttlSeconds })` (`src/shared/application/interfaces/State.ts`) in `src/modules/<feature>/presenter/discord/states/<Flow>State.ts`: one file per flow, named after the flow, not a component (e.g. `DeleteGroupState.ts`). States that belong to no feature go in `src/shared/presenter/discord/states/`. `name` must be unique, data must be JSON-safe. `schema` is a Zod schema owned by the feature; the application layer only knows the `StateSchema` interface, so don't import Zod there.
- Use cases never receive a `State`: handlers map `state.data` to the use case's input DTO.
- `set` returns an `id`; pass it to `getBuilder(t, stateId)` for components, or give `set` a known ID (e.g. a channel ID, overwrites existing state) for events without a `customId`.
- `get` / `update` / `consume` return an `Expired` error once the state is gone. Use `consume` for one-shot actions such as confirmations.
- State never checks access. Store an `ownerId` in the data and compare it with `i.user.id` in the handlers that need it, before `consume`.
- Component handlers can just return the error: `ComponentRegistry` replies with it if the handler hasn't replied yet.

## HTTP endpoints

`HttpServer` (`src/shared/infrastructure/http/`) listens on `HTTP_PORT` (9000) and knows nothing about the endpoints. To add one, implement `HttpEndpoint` in `presenter/http/endpoints/` and bind it to `SharedDiTypes.HttpEndpoint`. Return an `AppError` for a fitting error status. Paths match exactly, and there is no authentication: add that before serving anything private.

## Metrics

- Define a metric with `defineCounter` / `defineHistogram` / `defineGauge` (`src/shared/application/interfaces/Metrics.ts`) in the feature's `application/metrics/<Feature>Metrics.ts`. Names start with `jairco_`, counters end with `_total` and durations are in seconds.
- Bind counters and histograms to `SharedDiTypes.Metric`. Only `src/shared/infrastructure/metrics/` may import `prom-client`.
- Count what a use case returns in the module, with `bind(…).toSelf().onActivation(recordResult(…))`, so the use case knows nothing about metrics. Only inject `Metrics` for what no use case returns, such as whether a message was sent.
- Gauges are read on every scrape: implement `GaugeSource` and bind it to `SharedDiTypes.GaugeSource`. Keep it cheap, it's left out when it takes longer than 3 seconds.
- Never use IDs or user input in labels, every value is stored separately. List all values of a label, and only use `"any"` when they come from code, such as names of handlers.
- Interactions, events and tasks are measured for every handler already (`trackRun`), so only add metrics for what those can't show, such as the outcome of a game.
- A feature with an `enabled` setting binds an `EnabledGuildsGauge` with its settings repository.
- Add a panel to `grafana-dashboard.json` for every new metric. Stat and gauge panels show "Offline" without data: copy the `noValue` and `null` mapping of an existing one.

## Code conventions

- **Imports: `@/` path alias only.** `@/*` resolves to `./src/*`. No relative imports (`./`, `../`) — anywhere, including same-folder. This is a hard rule.
- **TS extensions on imports.** `allowImportingTsExtensions` is on; write `import { X } from "@/foo/Bar.ts"` (note the `.ts`).
- **IDs**: use `IdGenerator` (CUID2) via DI. Never roll your own.
- **Dates**: use `DateProvider` via DI. Never call `new Date()` directly in application/domain code.
- **Logging**: use `Logger` via DI.
- **Validation**: Zod at edges only (request DTOs, env config). Domain types don't re-validate.
- **Errors**: use `ResultType<T, E>` (`src/shared/kernel/types/ResultType.ts`) with the `okRes`/`errRes` helpers (`src/shared/kernel/lib/OkResult.ts` and `ErrResult.ts`) and `AppError` (`src/shared/kernel/errors/AppError.ts`). Don't throw across application boundaries.
- **Style**: Biome enforces — double quotes, organized imports, space indent. Don't fight it.
- **TS strictness**: TypeScript 7 enables the full `strict` family (`strictNullChecks`, `noImplicitAny`, `strictPropertyInitialization`, `useUnknownInCatchVariables`, etc.) **by default** — `tsconfig.json` has no `strict: true` and doesn't need one. On top of that it explicitly sets `noUnusedLocals` and `noFallthroughCasesInSwitch`. Don't add `strict: false` or per-flag opt-outs to route around this; keep edits clean under the default strictness.

## Testing

No test runner is wired up yet — there's no `vitest` dependency or `test` script on v2. When that lands:
- Colocate as `*.test.ts` next to the source file.
- Prefer testing application use cases against fakes/in-memory repos over end-to-end.
- Domain layer should be trivially testable — pure functions / pure objects.

## CI

`.github/workflows/ci.yaml` has two jobs on PR / push to `master`: `quality` runs `biome ci .` directly (via `biomejs/setup-biome`), `validation` runs `npm install -g npm@11`, `npm ci`, `npm run prisma:emit`, then `npm run type-check`. Don't merge red.

## Don'ts

- Don't use relative imports — `@/` alias only.
- Don't put bindings or token definitions in `src/di/DiTypes.ts` — it's a pure aggregator. Feature services belong in the feature's `<Feature>Module.ts`, shared ones in `SharedModule.ts`; loading happens in `src/di/container.ts`.
- Don't invent a `check`/`check:fix` script — use `format`/`lint` directly. Don't use a single `--` to pass flags through npm (silently swallowed on this npm version) — use `---` (`npm run lint --- --write`).
- Don't add libraries when `shared/` already covers it (logger, date provider, ID provider, ResultType/AppError).
- Don't remove enabled `tsconfig.json` compiler options, add `strict: false`/per-flag strict opt-outs, or disable Biome rules per-file without a real reason.
- Don't introduce new top-level directories without asking.
- Don't write multi-paragraph JSDoc — names + types should carry meaning.
