// The few Workers types this app uses. The full generated set would override DOM types everywhere else.
interface DurableObjectState {
  storage: { sql: { exec(query: string, ...bindings: unknown[]): { toArray(): Record<string, unknown>[] } } };
}

declare module "cloudflare:workers" {
  export class DurableObject {
    protected ctx: DurableObjectState;
    constructor(ctx: DurableObjectState, env: never);
  }
}
