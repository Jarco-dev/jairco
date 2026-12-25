FROM node:26-alpine AS base

WORKDIR /usr/src/app

FROM base AS deps

COPY package*.json ./

RUN npm ci

FROM base AS development

COPY --from=deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --chown=node:node package*.json tsconfig.json ./

USER node

# src/ is bind-mounted, so the contract is emitted at start rather than baked in.
# prisma:update refuses to start when a change would lose data; run it by hand then
CMD ["sh", "-c", "npm run prisma:emit && npm run prisma:update --- --no-interactive && exec npm run dev"]

FROM deps AS build

COPY tsconfig.json ./
COPY ./src ./src

RUN npm run prisma:emit
RUN npm run build

FROM base AS production

ENV NODE_ENV=production

COPY --chown=node:node package*.json ./
COPY --from=deps --chown=node:node /usr/src/app/node_modules ./node_modules
COPY --from=build --chown=node:node /usr/src/app/dist ./dist
COPY --from=build --chown=node:node /usr/src/app/src/shared/infrastructure/persistence/prisma/generated ./src/shared/infrastructure/persistence/prisma/generated
COPY --from=build --chown=node:node /usr/src/app/src/shared/infrastructure/persistence/prisma/migrations ./src/shared/infrastructure/persistence/prisma/migrations
COPY --from=build --chown=node:node /usr/src/app/src/shared/infrastructure/persistence/prisma/prismaConfig.ts ./src/shared/infrastructure/persistence/prisma/prismaConfig.ts

USER node

# exec form + `exec` so node replaces the shell and actually receives SIGTERM,
# which src/index.ts uses to shut down the client and Prisma cleanly
CMD ["sh", "-c", "npm run prisma:migrate --- --no-interactive && exec node ./dist/shared/presenter/discord/index.js"]
