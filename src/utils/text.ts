export function normalizeBarcode(raw: string): string {
  return raw.trim();
}

export function normalizeSearch(raw: string): string {
  return raw.trim().toLowerCase();
}

export function splitCsvList(raw: string): string[] {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function joinList(values: string[]): string {
  return values.join(', ');
}
