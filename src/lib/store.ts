/** Client for the Store Durable Object (see store-object.ts): counters, locks and password hashing. */
import { binding } from '@/lib/request-scope'
import type { Store, Command } from './store-object'

// Over RPC every method answers with a promise.
type Stub = {
  [K in keyof Store]: Store[K] extends (...args: infer A) => infer R ? (...args: A) => Promise<Awaited<R>> : never
}
type Namespace = { idFromName(name: string): unknown; get(id: unknown): Stub }

export function store(name = 'data'): Stub {
  const namespace = binding<Namespace>('STORE')
  if (!namespace) throw new Error('The Durable Object binding "STORE" is missing.')
  return namespace.get(namespace.idFromName(name))
}

export const command = (...commands: Command[]) => store().command(commands)

/** Runs `work` while no other request holds the same lock. */
export async function locked<T>(name: string, work: () => Promise<T>): Promise<T> {
  const locks = store('locks')
  const owner = await locks.lock(name)
  try {
    return await work()
  } finally {
    await locks.unlock(name, owner)
  }
}
