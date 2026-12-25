#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/1d915635170cd64484d07817c6b0fdaa6bd0c596f7d70ff98b59ed16a2d7907c/contract';
import endContract from '../../snapshots/1d915635170cd64484d07817c6b0fdaa6bd0c596f7d70ff98b59ed16a2d7907c/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/7214f72b6f4a950f29778327c7ee166903638e02fe0918718e7dffbc46001e6e/contract';
import startContract from '../../snapshots/7214f72b6f4a950f29778327c7ee166903638e02fe0918718e7dffbc46001e6e/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'VoiceChannel',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('dashboardMessageId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('discordId', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('hidden', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('locked', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('ownerId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('ownerLeftAt', 'timestamptz(3)', {
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'VoiceChannelMember',
        columns: [
          col('access', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('userId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('voiceChannelId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['voiceChannelId', 'userId'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'VoiceChannelSettings',
        columns: [
          col('categoryId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('claimDelayMinutes', 'int4', {
            notNull: true,
            default: lit(5),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('enabled', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('hidden', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('locked', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('logActions', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('logPresence', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('nameTemplate', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('triggerChannelId', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('userLimit', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VoiceChannel',
        constraint: 'VoiceChannel_discordId_key',
        columns: ['discordId'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'VoiceChannel',
        constraint: 'VoiceChannel_guildId_ownerId_key',
        columns: ['guildId', 'ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VoiceChannel',
        index: 'VoiceChannel_guildId_idx_b8c02cbb',
        columns: ['guildId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VoiceChannel',
        index: 'VoiceChannel_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VoiceChannelMember',
        index: 'VoiceChannelMember_userId_idx_a489d58a',
        columns: ['userId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'VoiceChannelMember',
        index: 'VoiceChannelMember_voiceChannelId_idx_2f4c3073',
        columns: ['voiceChannelId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VoiceChannel',
        foreignKey: {
          name: 'VoiceChannel_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VoiceChannel',
        foreignKey: {
          name: 'VoiceChannel_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VoiceChannelMember',
        foreignKey: {
          name: 'VoiceChannelMember_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VoiceChannelMember',
        foreignKey: {
          name: 'VoiceChannelMember_voiceChannelId_fkey',
          columns: ['voiceChannelId'],
          references: { schema: 'public', table: 'VoiceChannel', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'VoiceChannelSettings',
        foreignKey: {
          name: 'VoiceChannelSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
