// Gift amounts the person types in. Stored as dollars, rounded to cents.

export function parseAmount(text: string): number | null {
  // Some phones type a comma for the decimal point: "0,50" is fifty cents, not $50.
  // A comma followed by three digits ("1,000") is still a thousands mark.
  const bare = text.replace(/[$\s]/g, "");
  const cleaned = /^\d*,\d{1,2}$/.test(bare) ? bare.replace(",", ".") : bare.replace(/,/g, "");
  if (!/^(\d+(\.\d{0,2})?|\.\d{1,2})$/.test(cleaned)) return null;
  const n = Math.round(Number(cleaned) * 100) / 100;
  return n > 0 && n <= 1_000_000 ? n : null;
}

// $12 for whole dollars, $12.50 otherwise.
export function money(raw: number): string {
  const n = Math.round(raw * 100) / 100; // sums of cents can drift
  const whole = Number.isInteger(n);
  return `$${n.toLocaleString("en-US", { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: 2 })}`;
}
