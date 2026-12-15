// All money is stored as integer pesewas (GHS x 100) to avoid rounding errors.
const fmt = new Intl.NumberFormat("en-GH", {
  style: "currency",
  currency: "GHS",
  minimumFractionDigits: 2,
});

export function formatMoney(minor: number) {
  return fmt.format(minor / 100);
}

// "12.50" -> 1250. Returns null for empty / invalid input.
export function parseMoney(input: FormDataEntryValue | null): number | null {
  if (input === null) return null;
  const s = String(input).replace(/[^0-9.]/g, "");
  if (!s) return null;
  const n = Number.parseFloat(s);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

export function toInputMoney(minor: number | null | undefined) {
  return minor == null ? "" : (minor / 100).toFixed(2);
}
