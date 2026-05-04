import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';

export function useFocusRefresh(refresh: () => Promise<void>): void {
  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh])
  );
}
