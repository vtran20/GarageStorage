import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import FindTabScreen from '../../app/(tabs)/find';

jest.mock('@/hooks/use-debounced-value', () => ({
  useDebouncedValue: (value: string) => value
}));

jest.mock('@/repositories/search-repository', () => ({
  searchItemsByText: jest.fn(async () => [])
}));

jest.mock('@/repositories/recent-searches-repository', () => ({
  addRecentSearch: jest.fn(async () => undefined),
  clearRecentSearches: jest.fn(async () => undefined),
  listRecentSearches: jest.fn(async () => [])
}));

describe('Find tab', () => {
  it('renders find heading, search action, and recent-search state', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({});

    render(<FindTabScreen />);

    expect(screen.getByText('Find')).toBeTruthy();
    expect(screen.getByPlaceholderText('Try: red cable')).toBeTruthy();
    expect(screen.getByText('Search')).toBeTruthy();
    expect(screen.getByText('All')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
    await waitFor(() => {
      expect(screen.getByText('Recent Searches')).toBeTruthy();
    });
  });

  it('uses food scope from route and opens food detail from result', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ q: 'milk', scope: 'food' });

    const searchRepo = jest.requireMock('@/repositories/search-repository') as {
      searchItemsByText: jest.Mock;
    };

    searchRepo.searchItemsByText.mockResolvedValueOnce([
      {
        item: {
          id: 'item_1',
          name: 'Milk',
          barcode: 'MILK-001',
          photoUri: null,
          notes: null,
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z'
        },
        box: {
          id: 'box_1',
          name: 'Kitchen Fridge',
          barcode: 'LOC-FRIDGE-1'
        },
        locationCount: 1,
        aliases: [],
        tags: [],
        isFood: true
      }
    ]);

    render(<FindTabScreen />);

    await waitFor(() => {
      expect(searchRepo.searchItemsByText).toHaveBeenCalledWith('milk', 50, { scope: 'food' });
      expect(screen.getByText('Milk')).toBeTruthy();
      expect(screen.getAllByText('Food').length).toBeGreaterThan(0);
    });

    fireEvent.press(screen.getByLabelText('Open item Milk'));
    expect(router.push).toHaveBeenCalledWith('/food/item_1');
  });

  it('submits search from keyboard return and stores history', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({});

    const searchRepo = jest.requireMock('@/repositories/search-repository') as {
      searchItemsByText: jest.Mock;
    };
    const recentRepo = jest.requireMock('@/repositories/recent-searches-repository') as {
      addRecentSearch: jest.Mock;
    };

    searchRepo.searchItemsByText.mockResolvedValue([]);

    render(<FindTabScreen />);

    const input = screen.getByPlaceholderText('Try: red cable');
    fireEvent.changeText(input, 'adapter');
    fireEvent(input, 'submitEditing', { nativeEvent: { text: 'adapter' } });

    await waitFor(() => {
      expect(searchRepo.searchItemsByText).toHaveBeenCalledWith('adapter', 50, { scope: 'all' });
      expect(recentRepo.addRecentSearch).toHaveBeenCalledWith('adapter');
    });
  });
});
