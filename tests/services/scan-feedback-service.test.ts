const mockCreateAudioPlayer = jest.fn();
const mockSetAudioModeAsync = jest.fn(async () => undefined);
const mockNotificationAsync = jest.fn(async () => undefined);
const mockGetScanFeedbackSettings = jest.fn();

jest.mock('expo-audio', () => ({
  createAudioPlayer: mockCreateAudioPlayer,
  setAudioModeAsync: mockSetAudioModeAsync
}));

jest.mock('expo-haptics', () => ({
  NotificationFeedbackType: {
    Success: 'success',
    Warning: 'warning'
  },
  notificationAsync: mockNotificationAsync
}));

jest.mock('@/repositories/settings-repository', () => ({
  getScanFeedbackSettings: mockGetScanFeedbackSettings
}));

describe('scan-feedback-service', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  async function loadService() {
    return require('@/services/scan-feedback-service') as typeof import('@/services/scan-feedback-service');
  }

  function createPlayer() {
    return {
      play: jest.fn(),
      seekTo: jest.fn(async () => undefined),
      remove: jest.fn(),
      volume: 1
    };
  }

  it('plays success feedback with configured volume and haptics', async () => {
    const player = createPlayer();
    mockCreateAudioPlayer.mockReturnValue(player);
    mockGetScanFeedbackSettings.mockResolvedValue({
      soundEnabled: true,
      hapticsEnabled: true,
      failureSoundEnabled: true,
      soundVolume: 0.5
    });

    const { playScanSuccessFeedback } = await loadService();
    await playScanSuccessFeedback();

    expect(mockSetAudioModeAsync).toHaveBeenCalledTimes(1);
    expect(mockCreateAudioPlayer).toHaveBeenCalledTimes(1);
    expect(player.volume).toBe(0.5);
    expect(player.seekTo).toHaveBeenCalledWith(0);
    expect(player.play).toHaveBeenCalledTimes(1);
    expect(mockNotificationAsync).toHaveBeenCalledWith('success');
  });

  it('does not play failure sound when failure tone is disabled', async () => {
    const player = createPlayer();
    mockCreateAudioPlayer.mockReturnValue(player);
    mockGetScanFeedbackSettings.mockResolvedValue({
      soundEnabled: true,
      hapticsEnabled: true,
      failureSoundEnabled: false,
      soundVolume: 0.7
    });

    const { playScanFailureFeedback } = await loadService();
    await playScanFailureFeedback();

    expect(mockSetAudioModeAsync).not.toHaveBeenCalled();
    expect(player.play).not.toHaveBeenCalled();
    expect(mockNotificationAsync).toHaveBeenCalledWith('warning');
  });

  it('configures audio mode only once across repeated calls', async () => {
    const player = createPlayer();
    mockCreateAudioPlayer.mockReturnValue(player);
    mockGetScanFeedbackSettings.mockResolvedValue({
      soundEnabled: true,
      hapticsEnabled: false,
      failureSoundEnabled: true,
      soundVolume: 0.7
    });

    const { playScanSuccessFeedback } = await loadService();
    await playScanSuccessFeedback();
    await playScanSuccessFeedback();

    expect(mockSetAudioModeAsync).toHaveBeenCalledTimes(1);
    expect(player.play).toHaveBeenCalledTimes(2);
  });
});
