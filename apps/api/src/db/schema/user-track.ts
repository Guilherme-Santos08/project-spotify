import { relations } from 'drizzle-orm'
import { integer, pgTable, text, unique, uuid } from 'drizzle-orm/pg-core'

import { user } from './user'

export const userTrack = pgTable(
  'user_tracks',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: text('user_id').notNull(),
    trackId: text('track_id').notNull(),
    trackName: text('track_name').notNull(),
    artistName: text('artist_name').notNull(),
    albumName: text('album_name').notNull(),
    popularity: integer('popularity').notNull(),
  },
  (table) => ({
    userTrackUnique: unique().on(table.userId, table.trackId),
  }),
)

export const userTrackRelations = relations(userTrack, ({ one }) => ({
  user: one(user, {
    fields: [userTrack.userId],
    references: [user.id],
  }),
}))
