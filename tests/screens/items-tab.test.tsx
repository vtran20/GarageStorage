import { useLocalSearchParams } from 'expo-router';
import { render, screen, waitFor } from '@testing-library/react-native';
import ItemsTabScreen from '../../app/(tabs)/items';

jest.mock('@/hooks/use-focus-refresh', () => ({
  useFocusRefresh: (refresh: () => Promise<void>) => {
    const React = require('react');
    React.useEffect(() => {
      void refresh();
    }, [refresh]);
  }
}));

jest.mock('@/repositories/items-repository', () => ({
  listItemWorkspaceSummaries: jest.fn(async () => [])
}));

jest.mock('@/repositories/boxes-repository', () => ({
  countItemsForBox: jest.fn(async () => 0),
  listBoxes: jest.fn(async () => [])
}));

describe('Items tab', () => {
  it('renders real item summaries by default with quick actions and food badge', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({});
    const itemRepo = jest.requireMock('@/repositories/items-repository') as {
      listItemWorkspaceSummaries: jest.Mock;
    };

    itemRepo.listItemWorkspaceSummaries.mockResolvedValueOnce([
      {
        item: {
          id: 'item_1',
          name: 'Whole Milk',
          barcode: 'MILK-123',
          photoUri: null,
          notes: null,
          createdAt: '2026-04-23T00:00:00.000Z',
          updatedAt: '2026-04-23T00:00:00.000Z'
        },
        primaryLocation: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-01'
        },
        locationCount: 2,
        isFood: true
      }
    ]);

    render(<ItemsTabScreen />);

    expect(screen.getAllByText('Items').length).toBeGreaterThan(0);
    expect(screen.getByText('Add Item')).toBeTruthy();
    expect(screen.getByText('Add Location')).toBeTruthy();
    expect(screen.queryByText('Add')).toBeNull();

    await waitFor(() => {
      expect(screen.getByText('All Items (1)')).toBeTruthy();
      expect(screen.getByText('Whole Milk')).toBeTruthy();
      expect(screen.getByText('Primary: Kitchen Fridge (LOC-01)')).toBeTruthy();
      expect(screen.getByText('Food')).toBeTruthy();
    });
  });

  it('renders locations mode from query param', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ view: 'locations' });

    render(<ItemsTabScreen />);

    expect(screen.getByText('Add Item')).toBeTruthy();
    expect(screen.getByText('Add Location')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByText('All Locations (0)')).toBeTruthy();
    });
  });
});
