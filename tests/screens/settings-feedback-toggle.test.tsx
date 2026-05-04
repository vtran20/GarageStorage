import { render, screen, waitFor } from '@testing-library/react-native';
import SettingsScreen from '../../app/settings';

jest.mock('@/repositories/recent-searches-repository', () => ({
  clearRecentSearches: jest.fn(async () => undefined)
}));

jest.mock('@/repositories/settings-repository', () => ({
  getScanAutoEnabled: jest.fn(async () => true),
  getScanNativeEnabled: jest.fn(async () => true),
  getScanFeedbackSettings: jest.fn(async () => ({
    soundEnabled: true,
    hapticsEnabled: true,
    failureSoundEnabled: true,
    soundVolume: 0.7
  })),
  setScanAutoEnabled: jest.fn(async () => undefined),
  setScanNativeEnabled: jest.fn(async () => undefined),
  setScanFeedbackSettings: jest.fn(async () => undefined),
  setQuickStartDismissed: jest.fn(async () => undefined)
}));

jest.mock('@/services/backup-service', () => ({
  exportBackupToJsonAndShare: jest.fn(async () => 'file://backup.json'),
  importBackupFromPicker: jest.fn(async () => undefined)
}));

describe('Settings feedback controls', () => {
  it('shows scan feedback toggles and help actions', async () => {
    render(<SettingsScreen />);

    expect(screen.getByText('Scan feedback')).toBeTruthy();
    expect(screen.getByText('Guide')).toBeTruthy();
    expect(screen.getByText('Reset Quick Start')).toBeTruthy();

    await waitFor(() => {
      expect(screen.getByLabelText('Toggle scan sound')).toBeTruthy();
      expect(screen.getByLabelText('Toggle scan haptics')).toBeTruthy();
      expect(screen.getByLabelText('Toggle failure sound')).toBeTruthy();
      expect(screen.getByLabelText('Toggle auto scan')).toBeTruthy();
      expect(screen.getByLabelText('Toggle native scanner')).toBeTruthy();
    });
  });
});
