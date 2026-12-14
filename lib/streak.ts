// The streak lives only on this device (localStorage). Nothing is sent anywhere.
//
// Forgiving rule: one missed day in any 7 days does not break the streak.
// Two misses in a row, or two misses within 7 days, do. Research behind it:
// docs/PLAN.md ("Forgiving streak").


export type Gift = { date: string; charityId: string; amount: number };

export type Milestone =
  | { kind: "days"; days: number }
  | { kind: "ramadan" };

export const MILESTONES: Milestone[] = [
  { kind: "days", days: 3 },
  { kind: "days", days: 7 },
  { kind: "days", days: 14 },
  { kind: "days", days: 30 },
  { kind: "ramadan" },
  { kind: "days", days: 100 },
];

const KEY = "daily-giving:v1";

type Stored = { gifts: Gift[]; charityId: string | null };

function isGift(g: unknown): g is Gift {
  if (!g || typeof g !== "object") return false;
  const { date, charityId, amount } = g as Record<string, unknown>;
  return typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) && typeof charityId === "string" && typeof amount === "number" && Number.isFinite(amount) && amount > 0;
}

export function load(): Stored {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as Stored;
      // Keep only entries shaped like a gift, so one damaged entry cannot stop every screen from loading.
      if (s && Array.isArray(s.gifts)) return { gifts: s.gifts.filter(isGift), charityId: typeof s.charityId === "string" ? s.charityId : null };
    }
  } catch {
    // private mode or blocked storage: start fresh, the app still works
  }
  return { gifts: [], charityId: null };
}

// True when the last save did not reach the device (storage blocked). The
// gifts then live only in memory, and must not be thrown away on a refresh.
let unsaved = false;

export function save(s: Stored) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
    unsaved = false;
  } catch {
    // storage unavailable: the streak just won't persist
    unsaved = true;
  }
}

// Local calendar date as YYYY-MM-DD.
export function dayKey(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function addDays(d: Date, n: number): Date {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}

export type StreakInfo = {
  count: number; // days given in the current streak
  days: string[]; // those days, oldest first
  givenToday: boolean;
};

export function streak(gifts: Gift[], now: Date): StreakInfo {
  const given = new Set(gifts.map((g) => g.date));
  const today = dayKey(now);
  const givenToday = given.has(today);
  const earliest = gifts.reduce((m, g) => (g.date < m ? g.date : m), today);

  // Today is not over yet, so not having given today is not a miss.
  let cursor = givenToday ? now : addDays(now, -1);
  const days: string[] = [];
  let lastMissAt = -Infinity; // index (days walked back) of the last forgiven miss
  for (let i = 0; ; i++) {
    const k = dayKey(cursor);
    if (k < earliest) break;
    if (given.has(k)) {
      days.push(k);
    } else if (i - lastMissAt >= 7 && days.length > 0) {
      lastMissAt = i; // forgive this one
    } else if (days.length === 0 && i === 0) {
      // nothing yesterday: allow one forgiven miss before the streak starts
      lastMissAt = i;
    } else {
      break;
    }
    cursor = addDays(cursor, -1);
  }
  return { count: days.length, days: days.reverse(), givenToday };
}

// Hijri month (1 to 12) and day for a date, using the Umm al-Qura calendar.
export function hijri(d: Date): { month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
    month: "numeric",
    day: "numeric",
  }).formatToParts(d);
  return {
    month: Number(parts.find((p) => p.type === "month")?.value),
    day: Number(parts.find((p) => p.type === "day")?.value),
  };
}

export function isRamadan(d: Date): boolean {
  return hijri(d).month === 9;
}

export type MilestoneView = {
  key: string;
  label: string;
  sub: string;
  short: string;
  state: "done" | "next" | "locked";
};

const shortDate = (k: string) =>
  new Date(`${k}T12:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric" });

export function milestoneViews(info: StreakInfo, gifts: Gift[], now: Date): MilestoneView[] {
  let nextAssigned = false;
  return MILESTONES.map((m) => {
    if (m.kind === "ramadan") {
      const inRamadan = isRamadan(now);
      if (inRamadan) {
        const { day } = hijri(now);
        const given = new Set(gifts.map((g) => g.date));
        let count = 0;
        for (let i = 0; i < day; i++) if (given.has(dayKey(addDays(now, -i)))) count++;
        return { key: "ramadan", label: "Ramadan", sub: `${count} of ${day} days so far`, short: "R", state: "next" };
      }
      return { key: "ramadan", label: "Ramadan", sub: "", short: "R", state: "locked" };
    }
    const reached = info.count >= m.days;
    if (reached) {
      return { key: `d${m.days}`, label: `${m.days} days`, sub: `Reached ${shortDate(info.days[m.days - 1])}`, short: String(m.days), state: "done" };
    }
    if (!nextAssigned) {
      nextAssigned = true;
      const left = m.days - info.count;
      return { key: `d${m.days}`, label: `${m.days} days`, sub: `${left} to go`, short: String(m.days), state: "next" };
    }
    return { key: `d${m.days}`, label: `${m.days} days`, sub: "", short: String(m.days), state: "locked" };
  });
}

export function nextMark(count: number): { days: number; left: number } | null {
  for (const m of MILESTONES) if (m.kind === "days" && m.days > count) return { days: m.days, left: m.days - count };
  return null;
}

// ---------- device store (for useSyncExternalStore) ----------
// The streak only exists in the browser, so the server renders an empty shell
// and the browser fills it in. "now" is captured here, never during a server render.

export type Snapshot = { gifts: Gift[]; charityId: string | null; now: Date };

let cache: Snapshot | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const l of listeners) l();
}

// Read the clock again, and the device too unless the gifts only exist in memory.
function refresh() {
  if (document.visibilityState !== "visible") return;
  cache = unsaved && cache ? { ...cache, now: new Date() } : null;
  emit();
}

// One clock for every screen: the time left counts down, and a screen left
// open past midnight moves on to the new day.
let clock: ReturnType<typeof setInterval> | null = null;

export function subscribe(listener: () => void) {
  listeners.add(listener);
  // The date may also have changed while the donate tab was open.
  document.addEventListener("visibilitychange", refresh);
  clock ??= setInterval(refresh, 60_000);
  return () => {
    listeners.delete(listener);
    document.removeEventListener("visibilitychange", refresh);
    if (listeners.size === 0 && clock) {
      clearInterval(clock);
      clock = null;
    }
  };
}

export function getSnapshot(): Snapshot {
  if (!cache) cache = { ...load(), now: new Date() };
  return cache;
}

export function getServerSnapshot(): Snapshot | null {
  return null;
}

export function update(next: { gifts: Gift[]; charityId: string | null }) {
  save(next);
  cache = { ...next, now: new Date() };
  emit();
}
