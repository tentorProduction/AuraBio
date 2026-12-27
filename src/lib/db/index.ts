import { drizzle } from 'drizzle-orm/mysql2'
import mysql from 'mysql2/promise'
import { schema } from './schema'
import { binding, lazyClient, requestScope } from '@/lib/request-scope'

type Server = { host: string; port: number; user: string; password: string; database: string }

export const db = lazyClient('db', () => {
  const worker = Boolean(requestScope.getStore())
  // Hyperdrive, when bound, replaces the direct connection settings.
  const hyperdrive = binding<Server>('HYPERDRIVE')

  return drizzle(mysql.createPool({
    host:             hyperdrive?.host ?? process.env.DB_HOST,
    port:             hyperdrive?.port ?? Number(process.env.DB_PORT || 3306),
    user:             hyperdrive?.user ?? process.env.DB_USER,
    password:         hyperdrive?.password ?? process.env.DB_PASS,
    database:         hyperdrive?.database ?? process.env.DB_NAME,
    ssl:              !hyperdrive && process.env.DB_SSL === 'true' ? {} : undefined,
    timezone:         'Z',
    disableEval:      worker,
    connectionLimit:  worker ? 5 : 20,
    queueLimit:       500,
    enableKeepAlive:  !worker,
    keepAliveInitialDelay: 10000,
    connectTimeout:   20000,
  }), { schema, mode: 'default' })
})

export { schema }
