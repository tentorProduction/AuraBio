import { bindings, defineConfig, defineWorker, exports, triggers } from "cf/config";
import { JOBS } from "./src/lib/cron-jobs.ts";

// The Worker cannot start without these. Set any other name from .env.example the same way in the dashboard.
const SECRETS = ["NEXT_PUBLIC_APP_URL", "JWT_SECRET_KEY", "TWO_FACTOR_ENCRYPTION_KEY", "CRON_SECRET", "TURNSTILE_SECRET_KEY", "CLERK_SECRET_KEY"];

export default defineConfig({
  worker: defineWorker({
    name: "aurabio",
    entrypoint: "./worker.ts",
    compatibilityDate: "2026-12-27",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    domains: ["aurabio.app", "www.aurabio.app", "cdn.aurabio.app"],
    exports: { Store: exports.durableObject({ storage: "sqlite" }) },
    triggers: Object.keys(JOBS).map((schedule) => triggers.scheduled({ schedule })),
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ name: "aurabio", id: "a7ea4548-ed7d-423c-94f0-210b1a572667" }),
      MEDIA: bindings.kv({ id: "e8c0c75953f54be9a1e6deee803e399b" }),
      ...Object.fromEntries(SECRETS.map((name) => [name, bindings.secret()])),
    },
  }),
});
