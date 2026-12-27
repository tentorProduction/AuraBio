import { AsyncLocalStorage } from "node:async_hooks";

// Cloudflare Workers cannot share sockets between requests, so worker.ts opens a scope for each one.
// Under Node there is no scope and every client lives as long as the process.
type Scope = { env: Record<string, unknown>; clients: Map<string, unknown> };

const shared = globalThis as unknown as { requestScope?: AsyncLocalStorage<Scope>; clients?: Map<string, unknown> };

export const requestScope = (shared.requestScope ??= new AsyncLocalStorage<Scope>());

export const binding = <T>(name: string) => requestScope.getStore()?.env[name] as T | undefined;

/** An object that builds its real client on first use, once per request (Workers) or per process (Node). */
export function lazyClient<T extends object>(name: string, create: () => T): T {
  return new Proxy({} as T, {
    get(_target, property) {
      const clients = requestScope.getStore()?.clients ?? (shared.clients ??= new Map());
      let client = clients.get(name) as T | undefined;
      if (!client) clients.set(name, (client = create()));
      const value = Reflect.get(client, property, client);
      return typeof value === "function" ? value.bind(client) : value;
    },
  });
}
