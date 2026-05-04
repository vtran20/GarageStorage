export interface BoxFormValues {
  name: string;
  barcode: string;
}

export interface ItemFormValues {
  name: string;
  barcode: string;
  photoUri: string | null;
  tagsText: string;
}
