import 'dotenv/config'

import { neon } from '@neondatabase/serverless'
import { drizzle } from 'drizzle-orm/neon-http'
import { migrate } from 'drizzle-orm/neon-http/migrator'

console.log(process.env.DATABASE_URL)

if (!process.env.DATABASE_URL) {
  throw new Error('Invalid environment variable DIRECT_DATABASE_URL')
}

const connection = neon(process.env.DATABASE_URL)
const db = drizzle(connection)

migrate(db, { migrationsFolder: __dirname.concat('/migrations') }).then(() => {
  console.log('Migrations applied successfully!')
})
