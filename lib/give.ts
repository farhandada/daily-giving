// Recording a gift the person confirmed. Several gifts a day are fine: the
// streak counts days, so a second gift today does not change the count.
import { dayKey, getSnapshot, update } from "./streak";

// Set when the first gift of a day is recorded, so Today can show the finale
// once, even if the gift was confirmed on another screen. It is a small store
// that Today subscribes to, because Today can already be mounted (kept alive
// in the background) when the gift is confirmed somewhere else.
let celebrate: string | null = null;
const listeners = new Set<() => void>();

function setCelebrate(id: string | null) {
  celebrate = id;
  listeners.forEach((l) => l());
}

export function subscribeCelebrate(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
export const getCelebrate = () => celebrate;
export const noCelebrate = () => null;
export const clearCelebrate = () => setCelebrate(null);

export function recordGift(charityId: string, amount: number): { firstToday: boolean } {
  const { gifts } = getSnapshot();
  const today = dayKey(new Date());
  const firstToday = !gifts.some((g) => g.date === today);
  if (firstToday) setCelebrate(charityId);
  update({ gifts: [...gifts, { date: today, charityId, amount }], charityId });
  return { firstToday };
}

// The last amount given, to fill in next time.
export function lastAmount(): number | null {
  const { gifts } = getSnapshot();
  return gifts.length ? gifts[gifts.length - 1].amount : null;
}
