import { render, screen } from '@testing-library/react-native';
import HomeTabScreen from '../../app/(tabs)/home';

jest.mock('@/hooks/use-focus-refresh', () => ({
  useFocusRefresh: jest.fn()
}));

jest.mock('@/repositories/boxes-repository', () => ({
  countItemsForBox: jest.fn(async () => 0),
  listRecentlyUpdatedBoxes: jest.fn(async () => [])
}));

jest.mock('@/repositories/recent-searches-repository', () => ({
  listRecentSearches: jest.fn(async () => [])
}));

jest.mock('@/repositories/settings-repository', () => ({
  getQuickStartDismissed: jest.fn(async () => true),
  setQuickStartDismissed: jest.fn(async () => undefined)
}));

describe('Home tab', () => {
  it('renders dashboard heading and core quick actions', () => {
    render(<HomeTabScreen />);

    expect(screen.getByText('GarageStorage')).toBeTruthy();
    expect(screen.getByText('Scan Item')).toBeTruthy();
    expect(screen.getByText('Scan Location')).toBeTruthy();
    expect(screen.getByText('Find')).toBeTruthy();
    expect(screen.getByText('Items')).toBeTruthy();
    expect(screen.getByText('Add Item')).toBeTruthy();
    expect(screen.getByText('Add Location')).toBeTruthy();
    expect(screen.getByText('Settings')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
  });
});
