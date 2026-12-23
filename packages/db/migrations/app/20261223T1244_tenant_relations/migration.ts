#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/69f724bd12f2eeb9fd388dae8cf1b8fb699ce3dcabd054b2e0ee1bf78a08806f/contract';
import endContract from '../../snapshots/69f724bd12f2eeb9fd388dae8cf1b8fb699ce3dcabd054b2e0ee1bf78a08806f/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/82a8852ccade2a514660381642c976e7b4c12f325c1bf111a2fcbb4e3c19de25/contract';
import startContract from '../../snapshots/82a8852ccade2a514660381642c976e7b4c12f325c1bf111a2fcbb4e3c19de25/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'Conversation',
        constraint: 'Conversation_visitorId_fkey',
        kind: 'foreignKey',
      }),
      this.dropConstraint({
        schema: 'public',
        table: 'Message',
        constraint: 'Message_conversationId_fkey',
        kind: 'foreignKey',
      }),
      this.dropIndex({
        schema: 'public',
        table: 'Conversation',
        index: 'Conversation_visitorId_idx_9d3ff46a',
      }),
      this.dropIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_conversationId_idx_669215a6',
      }),
      this.addUnique({
        schema: 'public',
        table: 'Conversation',
        constraint: 'Conversation_workspaceId_id_key',
        columns: ['workspaceId', 'id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Visitor',
        constraint: 'Visitor_workspaceId_id_key',
        columns: ['workspaceId', 'id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Conversation',
        index: 'Conversation_workspaceId_visitorId_idx_d74d200a',
        columns: ['workspaceId', 'visitorId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Message',
        index: 'Message_workspaceId_conversationId_idx_97f9ba37',
        columns: ['workspaceId', 'conversationId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Conversation',
        foreignKey: {
          name: 'Conversation_workspaceId_visitorId_fkey',
          columns: ['workspaceId', 'visitorId'],
          references: { schema: 'public', table: 'Visitor', columns: ['workspaceId', 'id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Message',
        foreignKey: {
          name: 'Message_workspaceId_conversationId_fkey',
          columns: ['workspaceId', 'conversationId'],
          references: { schema: 'public', table: 'Conversation', columns: ['workspaceId', 'id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
