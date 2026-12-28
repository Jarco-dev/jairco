#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/1d915635170cd64484d07817c6b0fdaa6bd0c596f7d70ff98b59ed16a2d7907c/contract';
import startContract from '../../snapshots/1d915635170cd64484d07817c6b0fdaa6bd0c596f7d70ff98b59ed16a2d7907c/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/26689d0a9a323887a9d98c570e523518df360ef44f106446f675071c54454b05/contract';
import endContract from '../../snapshots/26689d0a9a323887a9d98c570e523518df360ef44f106446f675071c54454b05/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, primaryKey } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'GuildSettings',
        columns: [
          col('guildId', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('locale', 'text', {
            notNull: true,
            default: lit('en-US'),
            codecRef: { codecId: 'pg/text@1' },
          }),
        ],
        constraints: [primaryKey(['guildId'])],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'GuildSettings',
        foreignKey: {
          name: 'GuildSettings_guildId_fkey',
          columns: ['guildId'],
          references: { schema: 'public', table: 'Guild', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
