/** The Redis commands this app uses, served by the Store Durable Object. */
import { command, store } from "@/lib/store";
import type { Command } from "@/lib/store-object";

const one = async (c: Command) => (await command(c))[0];

function batch() {
  const commands: Command[] = [];
  const add = (c: Command) => {
    commands.push(c);
    return chain;
  };
  const chain = {
    get: (key: string) => add(["get", key]),
    del: (key: string) => add(["del", key]),
    hgetall: (key: string) => add(["hgetall", key]),
    hincrby: (key: string, field: string, by: number) => add(["hincrby", key, field, by]),
    srem: (key: string, member: string) => add(["srem", key, member]),
    sadd: (key: string, member: string) => add(["sadd", key, member]),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- results differ per command
    exec: async (): Promise<[Error | null, any][]> => (await command(...commands)).map((result) => [null, result]),
  };
  return chain;
}

export const redis = {
  ping: (): Promise<string> => one(["ping"]),
  get: (key: string): Promise<string | null> => one(["get", key]),
  set: (key: string, value: string, ex?: "EX", seconds?: number, nx?: "NX"): Promise<"OK" | null> =>
    one(["set", key, value, { seconds: ex ? seconds : undefined, onlyNew: nx === "NX" }]),
  del: async (...keys: string[]): Promise<number> =>
    (await command(...keys.map((key): Command => ["del", key]))).reduce((sum, removed) => sum + removed, 0),
  ttl: (key: string): Promise<number> => one(["ttl", key]),
  expire: (key: string, seconds: number): Promise<number> => one(["expire", key, seconds]),
  incr: (key: string): Promise<number> => one(["incr", key]),
  incrby: (key: string, by: number): Promise<number> => one(["incrby", key, by]),
  decrby: (key: string, by: number): Promise<number> => one(["incrby", key, -by]),
  exists: async (...keys: string[]): Promise<number> =>
    (await command(...keys.map((key): Command => ["exists", key]))).reduce((sum, found) => sum + found, 0),
  mget: (...keys: string[]): Promise<(string | null)[]> => command(...keys.map((key): Command => ["get", key])),
  // Everything comes back at once, so the cursor is always finished.
  scan: async (_cursor: string, _match: "MATCH", pattern: string, _count?: "COUNT", _size?: number): Promise<[string, string[]]> =>
    ["0", await one(["keys", pattern.replace(/\*$/, "")])],
  sscan: async (key: string, _cursor: string, _count?: "COUNT", _size?: number): Promise<[string, string[]]> =>
    ["0", await one(["smembers", key])],
  multi: batch,
  pipeline: batch,
  limit: (key: string, windowMs: number, max: number, record: boolean) => store().limit(key, windowMs, max, record),
  trackView: (view: Parameters<ReturnType<typeof store>["trackView"]>[0]) => store().trackView(view),
  releaseIfOwner: (key: string, owner: string) => store().releaseIfOwner(key, owner),
};
