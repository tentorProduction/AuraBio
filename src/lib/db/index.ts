import { drizzle } from 'drizzle-orm/d1'
import type { BatchItem } from 'drizzle-orm/batch'
import type { BaseSQLiteDatabase } from 'drizzle-orm/sqlite-core'
import type { SQL } from 'drizzle-orm'
import { schema } from './schema'
import { binding, lazyClient } from '@/lib/request-scope'
import { locked } from '@/lib/store'

type Header = { insertId: number; affectedRows: number }
// What a write or a raw query resolves to: `[rows or header, null]`, with the header's fields on it too.
type Shape = [any, any] & Header // eslint-disable-line @typescript-eslint/no-explicit-any

type Db = Omit<BaseSQLiteDatabase<'async', Shape, typeof schema>, 'transaction'> & {
  execute(query: SQL): Promise<Shape>
  transaction<T>(work: (tx: Db) => Promise<T>): Promise<T>
  /** Several writes that all succeed or all fail. */
  batch(statements: Batched): Promise<unknown>
}

type Statement = { bind(...values: unknown[]): Statement; run(): Promise<unknown>; all(): unknown; raw(options?: unknown): unknown; native?: unknown }
type D1Result = { results: unknown[]; meta: { changes: number; last_row_id: number } }
type D1 = { prepare(query: string): Statement; batch(statements: unknown[]): unknown }
type Batched = [BatchItem<'sqlite'>, ...BatchItem<'sqlite'>[]]

function shaped(statement: Statement, reads: boolean): Statement {
  return {
    bind: (...values) => shaped(statement.bind(...values), reads),
    run: async () => {
      const result = (await statement.run()) as D1Result
      const header: Header = { insertId: result.meta.last_row_id, affectedRows: result.meta.changes }
      return Object.assign([reads ? result.results : header, null], header)
    },
    native: statement,
    all: () => statement.all(),
    raw: (options) => statement.raw(options),
  }
}

export const db = lazyClient<Db>('db', () => {
  const d1 = binding<D1>('DB')
  if (!d1) throw new Error('The D1 binding "DB" is missing.')

  const client = drizzle({
    prepare: (query: string) => shaped(d1.prepare(query), /^\s*(select|with)\b/i.test(query)),
    batch: (statements: Statement[]) => d1.batch(statements.map((s) => s.native ?? s)),
  } as never, { schema }) as unknown as Db & { run(query: SQL): Promise<Shape> }

  client.execute = (query) => client.run(query)
  // D1 has no interactive transactions. A shared lock keeps these sections from overlapping,
  // but a failure part way through does not undo the earlier writes.
  client.transaction = (work) => locked('transaction', () => work(db))
  return client
})

export { schema }
