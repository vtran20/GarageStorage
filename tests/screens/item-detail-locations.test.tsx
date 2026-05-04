import { render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import ItemDetailScreen from '../../app/items/[itemId]';

jest.mock('@/hooks/use-focus-refresh', () => ({
  useFocusRefresh: (callback: () => Promise<void>) => {
    const React = require('react');
    React.useEffect(() => {
      void callback();
    }, [callback]);
  }
}));

jest.mock('@/repositories/item-locations-repository', () => ({
  setPrimaryLocation: jest.fn(async () => true),
  removeItemLocation: jest.fn(async () => undefined)
}));

jest.mock('@/repositories/items-repository', () => ({
  deleteItem: jest.fn(async () => undefined),
  getItemById: jest.fn(async () => ({
    item: {
      id: 'item_1',
      name: 'Red Cable',
      barcode: 'RED-1',
      photoUri: null,
      notes: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    },
    box: {
      id: 'box_1',
      name: 'A-01',
      barcode: 'BOX-A01',
      photoUri: null,
      locationNote: 'Garage shelf 1',
      notes: null,
      createdAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-01-01T00:00:00.000Z'
    },
    locations: [
      {
        id: 'loc_1',
        itemId: 'item_1',
        boxId: 'box_1',
        quantity: 1,
        note: null,
        isPrimary: true,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        box: {
          id: 'box_1',
          name: 'A-01',
          barcode: 'BOX-A01',
          photoUri: null,
          locationNote: 'Garage shelf 1',
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        }
      },
      {
        id: 'loc_2',
        itemId: 'item_1',
        boxId: 'box_2',
        quantity: 1,
        note: null,
        isPrimary: false,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z',
        box: {
          id: 'box_2',
          name: 'B-03',
          barcode: 'BOX-B03',
          photoUri: null,
          locationNote: 'Storage room',
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        }
      }
    ],
    aliases: [],
    tags: []
  }))
}));

describe('Item detail locations', () => {
  it('renders primary and additional location controls', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ itemId: 'item_1' });

    render(<ItemDetailScreen />);

    await waitFor(() => {
      expect(screen.getByText('Item')).toBeTruthy();
      expect(screen.getByText('Locations')).toBeTruthy();
      expect(screen.getByText('Other locations')).toBeTruthy();
      expect(screen.getByText('Assign Location')).toBeTruthy();
      expect(screen.getByText('Make Primary')).toBeTruthy();
    });
  });

  it('hides locations card when item has one location only', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ itemId: 'item_1' });

    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      getItemById: jest.Mock;
    };

    itemRepo.getItemById.mockResolvedValueOnce({
      item: {
        id: 'item_1',
        name: 'Red Cable',
        barcode: 'RED-1',
        photoUri: null,
        notes: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      },
      box: {
        id: 'box_1',
        name: 'A-01',
        barcode: 'BOX-A01',
        photoUri: null,
        locationNote: null,
        notes: null,
        createdAt: '2026-01-01T00:00:00.000Z',
        updatedAt: '2026-01-01T00:00:00.000Z'
      },
      locations: [
        {
          id: 'loc_1',
          itemId: 'item_1',
          boxId: 'box_1',
          quantity: 1,
          note: null,
          isPrimary: true,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
          box: {
            id: 'box_1',
            name: 'A-01',
            barcode: 'BOX-A01',
            photoUri: null,
            locationNote: null,
            notes: null,
            createdAt: '2026-01-01T00:00:00.000Z',
            updatedAt: '2026-01-01T00:00:00.000Z'
          }
        }
      ],
      aliases: [],
      tags: []
    });

    render(<ItemDetailScreen />);

    await waitFor(() => {
      expect(screen.getByText('Primary Location')).toBeTruthy();
    });

    expect(screen.queryByText('Locations')).toBeNull();
    expect(screen.queryByText('Assign Location')).toBeNull();
  });
});
