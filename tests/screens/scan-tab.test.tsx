import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import ScanTabScreen from '../../app/(tabs)/scan';

jest.mock('@/components/barcode-scanner-panel', () => {
  const React = require('react');
  const { Text, View } = require('react-native');
  return {
    BarcodeScannerPanel: ({ title }: { title: string }) =>
      React.createElement(
        View,
        null,
        React.createElement(Text, null, title)
      )
  };
});

jest.mock('@/repositories/items-repository', () => ({
  createItem: jest.fn(async () => ({
    id: 'item_new',
    name: 'Created Item',
    barcode: 'NEW-ITEM-1',
    photoUri: null,
    notes: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  })),
  findItemsByBarcodePrefix: jest.fn(async () => []),
  getItemByBarcode: jest.fn(async () => null),
  getItemById: jest.fn(async () => null)
}));

jest.mock('@/repositories/food-profiles-repository', () => ({
  markItemAsFood: jest.fn(async () => ({
    itemId: 'item_new',
    isFood: true,
    defaultUnit: 'pcs',
    lowStockThreshold: null,
    storageType: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z'
  }))
}));

jest.mock('@/repositories/boxes-repository', () => ({
  findBoxesByBarcodePrefix: jest.fn(async () => []),
  getBoxByBarcode: jest.fn(async () => null)
}));

jest.mock('@/repositories/item-locations-repository', () => ({
  assignItemToBox: jest.fn(async () => ({ id: 'loc_1' })),
  listLocationsForItem: jest.fn(async () => []),
  removeItemLocation: jest.fn(async () => undefined)
}));

jest.mock('@/services/scan-feedback-service', () => ({
  playScanSuccessFeedback: jest.fn(async () => undefined),
  playScanFailureFeedback: jest.fn(async () => undefined)
}));

describe('Scan tab', () => {
  it('renders mode selector and manual lookup controls', () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item' });

    render(<ScanTabScreen />);

    expect(screen.getByText('Scan')).toBeTruthy();
    expect(screen.getAllByText('Find Item').length).toBeGreaterThan(0);
    expect(screen.getByText('Find Location')).toBeTruthy();
    expect(screen.getByText('Assign')).toBeTruthy();
    expect(screen.getByText('Manual')).toBeTruthy();
    expect(screen.getByText('Lookup')).toBeTruthy();
  });

  it('shows matched result list for manual partial item barcode', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      findItemsByBarcodePrefix: jest.Mock;
    };

    itemRepo.findItemsByBarcodePrefix.mockResolvedValueOnce([
      {
        item: {
          id: 'item_1',
          name: 'Red Cable',
          barcode: '12345',
          photoUri: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        },
        box: null,
        locations: [],
        aliases: [],
        tags: []
      },
      {
        item: {
          id: 'item_2',
          name: 'Red Charger',
          barcode: '12388',
          photoUri: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        },
        box: null,
        locations: [],
        aliases: [],
        tags: []
      }
    ]);

    render(<ScanTabScreen />);

    fireEvent.changeText(screen.getByPlaceholderText('Type full or starting barcode digits'), '123');
    fireEvent.press(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(screen.getByText('Matched Results')).toBeTruthy();
      expect(screen.getByText('Red Cable')).toBeTruthy();
      expect(screen.getByText('Red Charger')).toBeTruthy();
    });

    expect(screen.queryByText('Scan Error')).toBeNull();
  });

  it('opens item detail for a single normal item-mode manual match', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      findItemsByBarcodePrefix: jest.Mock;
    };

    itemRepo.findItemsByBarcodePrefix.mockResolvedValueOnce([
      {
        item: {
          id: 'item_1',
          name: 'Blue Cable',
          barcode: '32100',
          photoUri: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        },
        box: null,
        locations: [],
        aliases: [],
        tags: []
      }
    ]);

    render(<ScanTabScreen />);

    fireEvent.changeText(screen.getByPlaceholderText('Type full or starting barcode digits'), '321');
    fireEvent.press(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith({
        pathname: '/items/[itemId]',
        params: { itemId: 'item_1', fromScan: '1' }
      });
    });
  });

  it('opens food detail for food-stock scan intent', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item', intent: 'food-stock' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      findItemsByBarcodePrefix: jest.Mock;
    };

    itemRepo.findItemsByBarcodePrefix.mockResolvedValueOnce([
      {
        item: {
          id: 'item_food_1',
          name: 'Whole Milk',
          barcode: 'MILK-123',
          photoUri: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        },
        box: null,
        locations: [],
        aliases: [],
        tags: []
      }
    ]);

    render(<ScanTabScreen />);

    expect(screen.getByText('Food Stock Mode')).toBeTruthy();
    fireEvent.changeText(screen.getByPlaceholderText('Type full or starting barcode digits'), 'MILK');
    fireEvent.press(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(router.replace).toHaveBeenCalledWith('/food/item_food_1');
    });
  });

  it('creates missing food item quickly from food-stock not-found flow', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item', intent: 'food-stock' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      findItemsByBarcodePrefix: jest.Mock;
      createItem: jest.Mock;
    };
    const foodProfileRepo = jest.requireMock('@/repositories/food-profiles-repository') as {
      markItemAsFood: jest.Mock;
    };

    itemRepo.findItemsByBarcodePrefix.mockResolvedValueOnce([]);
    itemRepo.createItem.mockResolvedValueOnce({
      id: 'item_food_new',
      name: 'Yogurt',
      barcode: 'FOOD-999',
      photoUri: null,
      notes: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    });

    render(<ScanTabScreen />);

    fireEvent.changeText(screen.getByPlaceholderText('Type full or starting barcode digits'), 'FOOD-999');
    fireEvent.press(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(screen.getByText('Create food item with barcode: FOOD-999')).toBeTruthy();
      expect(screen.getAllByText('Create Food Item').length).toBeGreaterThan(0);
    });

    fireEvent.changeText(screen.getByPlaceholderText('Enter item name'), 'Yogurt');
    const createButtons = screen.getAllByText('Create Food Item');
    fireEvent.press(createButtons[createButtons.length - 1]);

    await waitFor(() => {
      expect(foodProfileRepo.markItemAsFood).toHaveBeenCalledWith('item_food_new');
      expect(router.replace).toHaveBeenCalledWith('/food/item_food_new');
    });
  });

  it('submits quick-create food item from keyboard return key', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ mode: 'item', intent: 'food-stock' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      findItemsByBarcodePrefix: jest.Mock;
      createItem: jest.Mock;
    };
    const foodProfileRepo = jest.requireMock('@/repositories/food-profiles-repository') as {
      markItemAsFood: jest.Mock;
    };

    itemRepo.findItemsByBarcodePrefix.mockResolvedValueOnce([]);
    itemRepo.createItem.mockResolvedValueOnce({
      id: 'item_food_submit',
      name: 'Cheese',
      barcode: 'FOOD-123',
      photoUri: null,
      notes: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    });

    render(<ScanTabScreen />);

    fireEvent.changeText(screen.getByPlaceholderText('Type full or starting barcode digits'), 'FOOD-123');
    fireEvent.press(screen.getByText('Lookup'));

    await waitFor(() => {
      expect(screen.getByText('Create food item with barcode: FOOD-123')).toBeTruthy();
    });

    const nameInput = screen.getByPlaceholderText('Enter item name');
    fireEvent.changeText(nameInput, 'Cheese');
    fireEvent(nameInput, 'submitEditing', { nativeEvent: { text: 'Cheese' } });

    await waitFor(() => {
      expect(foodProfileRepo.markItemAsFood).toHaveBeenCalledWith('item_food_submit');
      expect(router.replace).toHaveBeenCalledWith('/food/item_food_submit');
    });
  });
});
