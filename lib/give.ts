// Recording a gift the person confirmed. Several gifts a day are fine: the
// streak counts days, so a second gift today does not change the count.
import { dayKey, getSnapshot, update } from "./streak";

// Set when the first gift of a day is recorded, so Today can show the finale
// once, even if the gift was confirmed on another screen.
let celebrate: string | null = null;

export function recordGift(charityId: string, amount: number): { firstToday: boolean } {
  const { gifts } = getSnapshot();
  const today = dayKey(new Date());
  const firstToday = !gifts.some((g) => g.date === today);
  update({ gifts: [...gifts, { date: today, charityId, amount }], charityId });
  if (firstToday) celebrate = charityId;
  return { firstToday };
}

// The last amount given, to fill in next time.
export function lastAmount(): number | null {
  const { gifts } = getSnapshot();
  return gifts.length ? gifts[gifts.length - 1].amount : null;
}

export function takeCelebrate(): string | null {
  const id = celebrate;
  celebrate = null;
  return id;
}
