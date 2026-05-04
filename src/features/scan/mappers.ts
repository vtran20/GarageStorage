import { AssignSelectedItem } from '@/hooks/use-assign-scan-session';
import { BoxEntity, ItemWithBox } from '@/types/entities';
import { ItemMatchSummary, LocationMatchSummary } from '@/features/scan/types';

export function mapAssignLocations(foundItem: ItemWithBox): AssignSelectedItem['locations'] {
  return foundItem.locations.map((location) => ({
    boxId: location.boxId,
    name: location.box.name,
    barcode: location.box.barcode,
    isPrimary: location.isPrimary
  }));
}

export function mapItemMatch(foundItem: ItemWithBox): ItemMatchSummary {
  const primary = foundItem.locations.find((location) => location.isPrimary) ?? foundItem.locations[0] ?? null;
  return {
    id: foundItem.item.id,
    name: foundItem.item.name,
    barcode: foundItem.item.barcode,
    primaryLocation: primary ? `${primary.box.name} (${primary.box.barcode})` : null
  };
}

export function mapLocationMatch(box: BoxEntity): LocationMatchSummary {
  return {
    id: box.id,
    name: box.name,
    barcode: box.barcode
  };
}
