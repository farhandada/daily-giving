// The quiet line on the finale, after a gift. One a day, in order.
// Each text is copied word for word from the page in `href`, read on Dec 13, 2026.
// Do not add one without opening its source. No statistics here: the only
// numbers this app shows come from the charity table.
export type Quote = { text: string; source: string; href: string };

export const QUOTES: Quote[] = [
  {
    // The opening words of a longer hadith narrated by Abu Huraira.
    text: "“Charity does not decrease wealth.”",
    source: "Sahih Muslim 2588",
    href: "https://sunnah.com/muslim:2588",
  },
  {
    text: "Allah said, “O son of Adam! Spend, and I shall spend on you.”",
    source: "Sahih al-Bukhari 5352",
    href: "https://sunnah.com/bukhari:5352",
  },
  {
    // The translation prints "you" as the translator's addition.
    text: "“And whatever you spend in charity, He will compensate you for it.”",
    source: "Qur’an 34:39, The Clear Quran",
    href: "https://quran.com/34/39",
  },
];

// Which quote today shows, by the date on this device.
export function quoteIndexFor(now: Date): number {
  const day = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86_400_000);
  return day % QUOTES.length;
}
