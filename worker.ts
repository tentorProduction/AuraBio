// Cloudflare entry point: one client scope per request, the timed jobs and the Store Durable Object.
import handler from "vinext/server/fetch-handler";
import { requestScope } from "./src/lib/request-scope";
import { MEDIA_HOST, serveMedia, type MediaStore } from "./src/lib/serve-media";
import { JOBS } from "./src/lib/cron-jobs";

export { Store } from "./src/lib/store-object";

type Env = Record<string, unknown>;
type Context = Parameters<typeof handler.fetch>[2] & { exports?: { Store: unknown } };

const serve = (request: Request, env: Env, ctx: Context) =>
  requestScope.run({ env: { ...env, STORE: ctx.exports?.Store }, clients: new Map() }, () =>
    handler.fetch(request, env as never, ctx),
  );

const worker = {
  fetch: (request: Request, env: Env, ctx: Context) =>
    new URL(request.url).hostname === MEDIA_HOST ? serveMedia(request, env.MEDIA as MediaStore, ctx) : serve(request, env, ctx),
  async scheduled(event: { cron: string }, env: Env, ctx: Context) {
    const job = JOBS[event.cron];
    const response = await serve(
      new Request(`https://aurabio.app/api/cron/${job}`, { headers: { authorization: `Bearer ${env.CRON_SECRET}` } }),
      env,
      ctx,
    );
    if (!response.ok) console.error(`[cron] ${job} failed with ${response.status}`);
  },
};

export default worker;
