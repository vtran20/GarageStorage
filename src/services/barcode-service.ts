export type ScanMode = 'item' | 'box' | 'assign';

export function normalizeScannedBarcode(raw: string): string {
  return raw.trim();
}

export function scanModeTitle(mode: ScanMode): string {
  if (mode === 'item') {
    return 'Find Item';
  }
  if (mode === 'box') {
    return 'Find Location';
  }
  return 'Assign Item to Location';
}

export function scanModeDescription(mode: ScanMode): string {
  if (mode === 'item') {
    return 'Scan an item barcode to instantly locate its storage locations.';
  }
  if (mode === 'box') {
    return 'Scan a location barcode to instantly see everything inside.';
  }
  return 'Scan item first, then scan target location to assign it.';
}

export function buildStoredInMessage(boxName: string, boxBarcode: string): string {
  return `Stored in ${boxName} (${boxBarcode})`;
}
