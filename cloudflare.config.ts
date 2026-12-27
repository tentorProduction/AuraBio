import { bindings, defineConfig, defineWorker, triggers } from "cf/config";
import { JOBS } from "./src/lib/cron-jobs.ts";

// The Worker cannot start without these. Set any other name from .env.example the same way in the dashboard.
const SECRETS = [
  "NEXT_PUBLIC_APP_URL", "DB_HOST", "DB_PORT", "DB_USER", "DB_PASS", "DB_NAME", "REDIS_URL",
  "JWT_SECRET_KEY", "TWO_FACTOR_ENCRYPTION_KEY", "CRON_SECRET", "TURNSTILE_SECRET_KEY", "RESEND_API_KEY",
];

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
    triggers: Object.keys(JOBS).map((schedule) => triggers.scheduled({ schedule })),
    env: {
      ASSETS: bindings.assets(),
      ...Object.fromEntries(SECRETS.map((name) => [name, bindings.secret()])),
      // After `cf hyperdrive create`, add: HYPERDRIVE: bindings.hyperdrive({ id: "..." }),
    },
  }),
});
