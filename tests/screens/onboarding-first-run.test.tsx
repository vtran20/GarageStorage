import { render, screen, waitFor } from '@testing-library/react-native';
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
  getQuickStartDismissed: jest.fn(async () => false),
  setQuickStartDismissed: jest.fn(async () => undefined)
}));

describe('Home onboarding', () => {
  it('shows quick start sheet on first run', async () => {
    render(<HomeTabScreen />);

    await waitFor(() => {
      expect(screen.getByText('Quick Start')).toBeTruthy();
      expect(screen.getByText('Got It')).toBeTruthy();
    });
  });
});
