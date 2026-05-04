export interface BoxEntity {
  id: string;
  name: string;
  barcode: string;
  photoUri: string | null;
  locationNote: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ItemEntity {
  id: string;
  name: string;
  barcode: string | null;
  photoUri: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ItemLocationEntity {
  id: string;
  itemId: string;
  boxId: string;
  quantity: number;
  note: string | null;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ItemAliasEntity {
  id: number;
  itemId: string;
  alias: string;
}

export interface ItemTagEntity {
  id: number;
  itemId: string;
  tag: string;
}

export interface RecentSearchEntity {
  id: number;
  query: string;
  createdAt: string;
}

export interface ItemSearchResult {
  item: ItemEntity;
  box: Pick<BoxEntity, 'id' | 'name' | 'barcode'> | null;
  locationCount: number;
  aliases: string[];
  tags: string[];
  isFood: boolean;
}

export interface ItemWorkspaceSummary {
  item: ItemEntity;
  primaryLocation: Pick<BoxEntity, 'id' | 'name' | 'barcode'> | null;
  locationCount: number;
  isFood: boolean;
}

export interface BoxWithItems {
  box: BoxEntity;
  items: ItemEntity[];
}

export interface ItemInBoxSummary {
  item: ItemEntity;
  locationCount: number;
  isPrimaryInBox: boolean;
}

export interface ItemWithBox {
  item: ItemEntity;
  box: BoxEntity | null;
  locations: ItemLocationWithBox[];
  aliases: string[];
  tags: string[];
}

export interface ItemLocationWithBox {
  id: string;
  itemId: string;
  boxId: string;
  quantity: number;
  note: string | null;
  isPrimary: boolean;
  createdAt: string;
  updatedAt: string;
  box: BoxEntity;
}

export type FoodStorageType = 'pantry' | 'fridge' | 'freezer' | 'other';

export interface FoodProfileEntity {
  itemId: string;
  isFood: boolean;
  defaultUnit: string;
  lowStockThreshold: number | null;
  storageType: FoodStorageType | null;
  createdAt: string;
  updatedAt: string;
}

export interface FoodBatchEntity {
  id: string;
  itemLocationId: string;
  quantity: number;
  unit: string;
  expiresAt: string | null;
  openedAt: string | null;
  consumedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface FoodBatchWithContext {
  batch: FoodBatchEntity;
  item: Pick<ItemEntity, 'id' | 'name' | 'barcode' | 'photoUri'>;
  location: Pick<BoxEntity, 'id' | 'name' | 'barcode'>;
}

export interface FoodLowStockItem {
  item: Pick<ItemEntity, 'id' | 'name' | 'barcode' | 'photoUri'>;
  totalQuantity: number;
  unit: string;
  threshold: number;
}
