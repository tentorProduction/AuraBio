/** Cron expression (UTC) to the /api/cron route it runs. */
export const JOBS: Record<string, string> = {
  "*/5 * * * *": "flush-views",
  "0 * * * *": "sync-badges",
  "0 3 * * *": "cleanup-views",
  "30 3 * * *": "cleanup-auth",
};
