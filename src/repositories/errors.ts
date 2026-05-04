export class DuplicateBarcodeError extends Error {
  public readonly entityType: 'item' | 'box';
  public readonly barcode: string;

  constructor(entityType: 'item' | 'box', barcode: string) {
    super(`Duplicate ${entityType} barcode: ${barcode}`);
    this.name = 'DuplicateBarcodeError';
    this.entityType = entityType;
    this.barcode = barcode;
  }
}
