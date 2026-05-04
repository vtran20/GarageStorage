import { usePathname } from 'expo-router';
import { render, screen } from '@testing-library/react-native';
import { GlobalFooter } from '@/components/navigation/global-footer';

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0
  })
}));

describe('Global footer', () => {
  it('shows primary tabs with Items and Food', () => {
    const mockedPathname = usePathname as jest.Mock;
    mockedPathname.mockReturnValue('/home');

    render(<GlobalFooter />);

    expect(screen.getByText('Home')).toBeTruthy();
    expect(screen.getByText('Scan')).toBeTruthy();
    expect(screen.getByText('Find')).toBeTruthy();
    expect(screen.getByText('Items')).toBeTruthy();
    expect(screen.getByText('Food')).toBeTruthy();
    expect(screen.queryByText('Add')).toBeNull();
    expect(screen.queryByText('Locations')).toBeNull();
  });
});
