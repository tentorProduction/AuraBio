import { defineConfig } from 'drizzle-kit'

// `npx drizzle-kit generate` writes the SQL that `npx cf d1 migrations apply` runs.
export default defineConfig({
  dialect: 'sqlite',
  schema: './src/lib/db/schema.ts',
  out: './migrations',
})
