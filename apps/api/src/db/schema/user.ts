import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core'

import { account } from '.'
import { playlist } from './playlist'
import { userTrack } from './user-track'

export const user = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name'),
  email: text('email').unique(),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdateFn(() => new Date()),
})

export const userRelations = relations(user, ({ many }) => ({
  accounts: many(account),
  playlists: many(playlist),
  tracks: many(userTrack),
}))
