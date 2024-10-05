import { relations } from 'drizzle-orm'
import { pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core'

import { user } from '.'

export const AccountProvider = {
  SPOTIFY: 'SPOTIFY',
} as const

export const account = pgTable(
  'accounts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    provider: text('provider').notNull().$type<keyof typeof AccountProvider>(),
    providerAccountId: text('provider_account_id').notNull().unique(),
    scope: text('scope'),
    refreshToken: text('refresh_token'),
    userId: uuid('user_id')
      .notNull()
      .references(() => user.id, { onDelete: 'cascade' }),
  },
  (table) => {
    return {
      providerProviderAccountIdUnique: uniqueIndex().on(
        table.provider,
        table.providerAccountId,
      ),
    }
  },
)

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}))
