import { render, screen } from '@testing-library/react-native';
import FoodTabScreen from '../../app/(tabs)/food';

jest.mock('@/hooks/use-focus-refresh', () => ({
  useFocusRefresh: jest.fn()
}));

jest.mock('@/repositories/food-batches-repository', () => ({
  listExpiredFoodBatches: jest.fn(async () => []),
  listExpiringFoodBatches: jest.fn(async () => []),
  listLowStockFoodItems: jest.fn(async () => [])
}));

describe('Food dashboard', () => {
  it('renders heading and core actions', () => {
    render(<FoodTabScreen />);

    expect(screen.getByText('Food')).toBeTruthy();
    expect(screen.getByText('Expired')).toBeTruthy();
    expect(screen.getByText('Expiring')).toBeTruthy();
    expect(screen.getByText('Low Stock')).toBeTruthy();
    expect(screen.getByText('Scan Stock')).toBeTruthy();
    expect(screen.getByText('Find Item')).toBeTruthy();
  });
});
