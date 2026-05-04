import { useMemo, useState } from 'react';

export interface AssignSelectedItem {
  id: string;
  name: string;
  barcode: string | null;
  photoUri: string | null;
  locations: Array<{
    boxId: string;
    name: string;
    barcode: string;
    isPrimary: boolean;
  }>;
}

export function useAssignScanSession() {
  const [selectedItem, setSelectedItem] = useState<AssignSelectedItem | null>(null);

  const awaitingBoxScan = useMemo(() => selectedItem !== null, [selectedItem]);

  const reset = () => {
    setSelectedItem(null);
  };

  return {
    selectedItem,
    awaitingBoxScan,
    setSelectedItem,
    reset
  };
}
