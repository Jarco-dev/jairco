#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/7214f72b6f4a950f29778327c7ee166903638e02fe0918718e7dffbc46001e6e/contract';
import endContract from '../../snapshots/7214f72b6f4a950f29778327c7ee166903638e02fe0918718e7dffbc46001e6e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'CalendarEvent',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('date', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('description', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('endDate', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('organisers', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CalendarSettings',
        columns: [
          col('autoDelete', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Channel',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('stickerFilter', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('givenById', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('reason', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CountingGame',
        columns: [
          col('currentCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('currentUserDiscordId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('highestCount', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CountingSettings',
        columns: [
          col('channelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CountingStats',
        columns: [
          col('correct', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('highest', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('incorrect', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId', 'userId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Cringe',
        columns: [
          col('channelDiscordId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('givenById', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('messageContent', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('messageDiscordId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('receivedById', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'CringeSettings',
        columns: [
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Group',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('permissions', 'int8', {
            notNull: true,
            default: lit('0'),
            codecRef: { codecId: 'pg/int8@1' },
          }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'GroupRole',
        columns: [
          col('groupId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('roleId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['groupId', 'roleId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'GroupUser',
        columns: [
          col('groupId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['groupId', 'userId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Guild',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Reminder',
        columns: [
          col('channelDiscordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('cronExpression', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('message', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('nextRunAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('roleDiscordId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'RemindersSettings',
        columns: [
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Role',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'StickerFilterSettings',
        columns: [
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'User',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('discordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WelcomeSettings',
        columns: [
          col('channelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('message', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WordSnakeGame',
        columns: [
          col('currentUserDiscordId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('currentWord', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('highestLength', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('length', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WordSnakeSettings',
        columns: [
          col('channelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WordSnakeStats',
        columns: [
          col('correct', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('incorrect', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['guildId', 'userId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'WordSnakeUsedWord',
        columns: [
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('word', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['guildId', 'word'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Channel',
        constraint: 'Channel_discordId_key',
        columns: ['discordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        constraint: 'CountingBlacklistEntry_guildId_userId_key',
        columns: ['guildId', 'userId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Cringe',
        constraint: 'Cringe_messageDiscordId_key',
        columns: ['messageDiscordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Group',
        constraint: 'Group_guildId_name_key',
        columns: ['guildId', 'name'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Guild',
        constraint: 'Guild_discordId_key',
        columns: ['discordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Role',
        constraint: 'Role_discordId_key',
        columns: ['discordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Role',
        constraint: 'Role_guildId_discordId_key',
        columns: ['guildId', 'discordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'User',
        constraint: 'User_discordId_key',
        columns: ['discordId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CalendarEvent',
        index: 'CalendarEvent_guildId_endDate_idx_83d709af',
        columns: ['guildId', 'endDate'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CalendarEvent',
        index: 'CalendarEvent_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Channel',
        index: 'Channel_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Channel',
        index: 'Channel_guildId_stickerFilter_idx_cb167caa',
        columns: ['guildId', 'stickerFilter'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        index: 'CountingBlacklistEntry_givenById_idx_c72a8163',
        columns: ['givenById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        index: 'CountingBlacklistEntry_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        index: 'CountingBlacklistEntry_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CountingStats',
        index: 'CountingStats_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'CountingStats',
        index: 'CountingStats_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Cringe',
        index: 'Cringe_givenById_idx_c72a8163',
        columns: ['givenById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Cringe',
        index: 'Cringe_guildId_givenById_idx_4a87ec84',
        columns: ['guildId', 'givenById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Cringe',
        index: 'Cringe_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Cringe',
        index: 'Cringe_guildId_receivedById_idx_17cc78c9',
        columns: ['guildId', 'receivedById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Cringe',
        index: 'Cringe_receivedById_idx_78db0ce0',
        columns: ['receivedById'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Group',
        index: 'Group_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GroupRole',
        index: 'GroupRole_groupId_idx_e2fb5578',
        columns: ['groupId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GroupRole',
        index: 'GroupRole_roleId_idx_ffccc9a4',
        columns: ['roleId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GroupUser',
        index: 'GroupUser_groupId_idx_e2fb5578',
        columns: ['groupId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'GroupUser',
        index: 'GroupUser_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Reminder',
        index: 'Reminder_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Reminder',
        index: 'Reminder_nextRunAt_idx_2f0cff69',
        columns: ['nextRunAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Role',
        index: 'Role_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WordSnakeStats',
        index: 'WordSnakeStats_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WordSnakeStats',
        index: 'WordSnakeStats_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'WordSnakeUsedWord',
        index: 'WordSnakeUsedWord_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CalendarEvent',
        foreignKey: {
          name: 'CalendarEvent_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CalendarSettings',
        foreignKey: {
          name: 'CalendarSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Channel',
        foreignKey: {
          name: 'Channel_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        foreignKey: {
          name: 'CountingBlacklistEntry_givenById_fkey',
          columns: ['givenById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        foreignKey: {
          name: 'CountingBlacklistEntry_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingBlacklistEntry',
        foreignKey: {
          name: 'CountingBlacklistEntry_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingGame',
        foreignKey: {
          name: 'CountingGame_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingSettings',
        foreignKey: {
          name: 'CountingSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingStats',
        foreignKey: {
          name: 'CountingStats_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CountingStats',
        foreignKey: {
          name: 'CountingStats_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Cringe',
        foreignKey: {
          name: 'Cringe_givenById_fkey',
          columns: ['givenById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Cringe',
        foreignKey: {
          name: 'Cringe_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Cringe',
        foreignKey: {
          name: 'Cringe_receivedById_fkey',
          columns: ['receivedById'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'CringeSettings',
        foreignKey: {
          name: 'CringeSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Group',
        foreignKey: {
          name: 'Group_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GroupRole',
        foreignKey: {
          name: 'GroupRole_groupId_fkey',
          columns: ['groupId'],
          references: { schema: 'public', table: 'Group', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GroupRole',
        foreignKey: {
          name: 'GroupRole_roleId_fkey',
          columns: ['roleId'],
          references: { schema: 'public', table: 'Role', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GroupUser',
        foreignKey: {
          name: 'GroupUser_groupId_fkey',
          columns: ['groupId'],
          references: { schema: 'public', table: 'Group', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GroupUser',
        foreignKey: {
          name: 'GroupUser_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Reminder',
        foreignKey: {
          name: 'Reminder_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'RemindersSettings',
        foreignKey: {
          name: 'RemindersSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Role',
        foreignKey: {
          name: 'Role_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'StickerFilterSettings',
        foreignKey: {
          name: 'StickerFilterSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WelcomeSettings',
        foreignKey: {
          name: 'WelcomeSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WordSnakeGame',
        foreignKey: {
          name: 'WordSnakeGame_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WordSnakeSettings',
        foreignKey: {
          name: 'WordSnakeSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WordSnakeStats',
        foreignKey: {
          name: 'WordSnakeStats_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WordSnakeStats',
        foreignKey: {
          name: 'WordSnakeStats_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'WordSnakeUsedWord',
        foreignKey: {
          name: 'WordSnakeUsedWord_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
