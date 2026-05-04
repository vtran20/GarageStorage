import { render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import FoodItemScreen from '../../app/food/[itemId]';

jest.mock('@/hooks/use-focus-refresh', () => ({
  useFocusRefresh: (refresh: () => Promise<void>) => {
    const React = require('react');
    React.useEffect(() => {
      void refresh();
    }, [refresh]);
  }
}));

jest.mock('@/repositories/food-batches-repository', () => ({
  addFoodBatch: jest.fn(async () => ({ id: 'batch_new' })),
  consumeFoodBatchQuantity: jest.fn(async () => ({ id: 'batch_1' })),
  discardFoodBatchQuantity: jest.fn(async () => ({ id: 'batch_1' })),
  listFoodBatchesForItem: jest.fn(async () => [])
}));

jest.mock('@/repositories/food-profiles-repository', () => ({
  getFoodProfile: jest.fn(async () => null),
  markItemAsFood: jest.fn(async () => ({
    itemId: 'item_1',
    isFood: true,
    defaultUnit: 'pcs',
    lowStockThreshold: null,
    storageType: null,
    createdAt: '2026-04-19T00:00:00.000Z',
    updatedAt: '2026-04-19T00:00:00.000Z'
  })),
  upsertFoodProfile: jest.fn(async () => ({
    itemId: 'item_1',
    isFood: true,
    defaultUnit: 'pcs',
    lowStockThreshold: null,
    storageType: null,
    createdAt: '2026-04-19T00:00:00.000Z',
    updatedAt: '2026-04-19T00:00:00.000Z'
  }))
}));

jest.mock('@/repositories/items-repository', () => ({
  getItemById: jest.fn(async () => ({
    item: {
      id: 'item_1',
      name: 'Milk',
      barcode: 'MILK-001',
      photoUri: null,
      notes: null,
      createdAt: '2026-04-19T00:00:00.000Z',
      updatedAt: '2026-04-19T00:00:00.000Z'
    },
    box: {
      id: 'box_1',
      name: 'Kitchen Fridge',
      barcode: 'LOC-FRIDGE-1',
      photoUri: null,
      locationNote: null,
      notes: null,
      createdAt: '2026-04-19T00:00:00.000Z',
      updatedAt: '2026-04-19T00:00:00.000Z'
    },
    locations: [
      {
        id: 'loc_1',
        itemId: 'item_1',
        boxId: 'box_1',
        quantity: 1,
        note: null,
        isPrimary: true,
        createdAt: '2026-04-19T00:00:00.000Z',
        updatedAt: '2026-04-19T00:00:00.000Z',
        box: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-FRIDGE-1',
          photoUri: null,
          locationNote: null,
          notes: null,
          createdAt: '2026-04-19T00:00:00.000Z',
          updatedAt: '2026-04-19T00:00:00.000Z'
        }
      }
    ],
    aliases: [],
    tags: []
  }))
}));

describe('Food item detail', () => {
  it('renders stock form and settings for tracked item', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ itemId: 'item_1' });

    render(<FoodItemScreen />);

    await waitFor(() => {
      expect(screen.getByText('Food Tracking')).toBeTruthy();
      expect(screen.getByText('Add Stock Batch')).toBeTruthy();
      expect(screen.getByText('Food Settings')).toBeTruthy();
      expect(screen.getByText('Active Batches')).toBeTruthy();
    });
  });
});
