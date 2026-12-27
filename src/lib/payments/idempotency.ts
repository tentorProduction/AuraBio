import { db, schema } from "@/lib/db";
import { duplicateKey } from "@/lib/errors";

type Change = Parameters<typeof db.batch>[0][number];

/** Records a provider event and applies `change` together. Returns false if the event was already handled. */
export async function processPaymentEventOnce(
  params: { provider: string; eventId: string; userId?: number | null; plan?: string | null },
  change: Change,
): Promise<boolean> {
  try {
    await db.batch([
      db.insert(schema.processedPaymentEvents).values({
        provider: params.provider,
        eventId: params.eventId,
        userId: params.userId ?? null,
        plan: params.plan ?? null,
      }),
      change,
    ]);
    return true;
  } catch (err) {
    if (duplicateKey(err) !== null) return false;
    throw err;
  }
}
