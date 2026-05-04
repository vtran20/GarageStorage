import { render, screen } from '@testing-library/react-native';
import HelpScreen from '../../app/help';

describe('Help screen', () => {
  it('renders the usage guide and quick action shortcuts', () => {
    render(<HelpScreen />);

    expect(screen.getByText('How to Use GarageStorage')).toBeTruthy();
    expect(screen.getByText('Find an item fast')).toBeTruthy();
    expect(screen.getByText('Scan Item')).toBeTruthy();
    expect(screen.getByText('Assign')).toBeTruthy();
    expect(screen.getByText('Find')).toBeTruthy();
  });
});
