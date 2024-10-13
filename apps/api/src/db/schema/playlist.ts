import { relations } from 'drizzle-orm'
import { boolean, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'

import { user } from '.'

export const playlist = pgTable(
  'playlists',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    playlistId: text('playlist_id').notNull(),
    name: text('name').notNull(),
    uri: text('uri'),
    description: text('description'),
    public: boolean('public'),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => {
    return {
      playlistIdUnique: uniqueIndex().on(table.playlistId),
    }
  },
)

export const playlistRelations = relations(playlist, ({ one }) => ({
  user: one(user, {
    fields: [playlist.ownerId],
    references: [user.id],
  }),
}))
