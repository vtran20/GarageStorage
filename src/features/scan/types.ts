export interface ItemMatchSummary {
  id: string;
  name: string;
  barcode: string | null;
  primaryLocation: string | null;
}

export interface LocationMatchSummary {
  id: string;
  name: string;
  barcode: string;
}

export interface LookupState {
  status: 'idle' | 'not-found' | 'error' | 'matches';
  barcode: string;
  target: 'item' | 'box';
  message?: string;
  itemMatches?: ItemMatchSummary[];
  locationMatches?: LocationMatchSummary[];
}

export interface CreateItemPromptState {
  visible: boolean;
  barcode: string;
}

export interface CreateBoxPromptState {
  visible: boolean;
  barcode: string;
}

export type ScanIntent = 'default' | 'food-stock';
