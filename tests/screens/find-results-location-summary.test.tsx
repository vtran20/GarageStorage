import { render, screen, waitFor } from '@testing-library/react-native';
import { useLocalSearchParams } from 'expo-router';
import FindTabScreen from '../../app/(tabs)/find';

jest.mock('@/hooks/use-debounced-value', () => ({
  useDebouncedValue: (value: string) => value
}));

jest.mock('@/repositories/recent-searches-repository', () => ({
  addRecentSearch: jest.fn(async () => undefined),
  clearRecentSearches: jest.fn(async () => undefined),
  listRecentSearches: jest.fn(async () => [])
}));

jest.mock('@/repositories/search-repository', () => ({
  searchItemsByText: jest.fn(async () => [
    {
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
        barcode: 'BOX-A01'
      },
      locationCount: 3,
      aliases: [],
      tags: [],
      isFood: false
    }
  ])
}));

describe('Find location summary', () => {
  it('shows additional location count in search results', async () => {
    const mockedParams = useLocalSearchParams as jest.Mock;
    mockedParams.mockReturnValue({ q: 'red cable' });

    render(<FindTabScreen />);

    await waitFor(() => {
      expect(screen.getByText('Red Cable')).toBeTruthy();
      expect(screen.getByText('+2 other locations')).toBeTruthy();
    });
  });
});
