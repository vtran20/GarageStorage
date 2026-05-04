const mockLaunchScanner = jest.fn();
const mockDismissScanner = jest.fn();
const mockOnModernBarcodeScanned = jest.fn();

jest.mock('expo-camera', () => ({
  CameraView: {
    isModernBarcodeScannerAvailable: true,
    launchScanner: (...args: unknown[]) => mockLaunchScanner(...args),
    dismissScanner: (...args: unknown[]) => mockDismissScanner(...args),
    onModernBarcodeScanned: (...args: unknown[]) => mockOnModernBarcodeScanned(...args)
  }
}));

import {
  MODERN_SCANNER_BARCODE_TYPES,
  isModernBarcodeScannerSupported,
  startModernBarcodeScanSession
} from '@/services/modern-barcode-scanner-service';

describe('modern-barcode-scanner-service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('reports support only when device capability is true and not web', () => {
    expect(isModernBarcodeScannerSupported('ios')).toBe(true);
    expect(isModernBarcodeScannerSupported('android')).toBe(true);
    expect(isModernBarcodeScannerSupported('web')).toBe(false);

    const camera = jest.requireMock('expo-camera') as {
      CameraView: { isModernBarcodeScannerAvailable: boolean };
    };

    camera.CameraView.isModernBarcodeScannerAvailable = false;
    expect(isModernBarcodeScannerSupported('ios')).toBe(false);

    camera.CameraView.isModernBarcodeScannerAvailable = true;
  });

  it('launches scanner and resolves first scanned value', async () => {
    mockLaunchScanner.mockResolvedValue(undefined);

    const remove = jest.fn();
    mockOnModernBarcodeScanned.mockImplementation(() => ({ remove }));

    const onScanned = jest.fn();

    startModernBarcodeScanSession({ onScanned }, 'ios');

    expect(mockLaunchScanner).toHaveBeenCalledWith({
      barcodeTypes: MODERN_SCANNER_BARCODE_TYPES,
      isGuidanceEnabled: true,
      isHighlightingEnabled: true,
      isPinchToZoomEnabled: true
    });

    const modernScanHandler = mockOnModernBarcodeScanned.mock.calls[0]?.[0] as
      | ((event: { data: string }) => void)
      | undefined;
    if (!modernScanHandler) {
      throw new Error('Expected modern scanner event handler to be registered.');
    }
    modernScanHandler({ data: 'ABC-123' });

    await Promise.resolve();

    expect(onScanned).toHaveBeenCalledWith('ABC-123');
    expect(remove).toHaveBeenCalledTimes(1);
    expect(mockDismissScanner).toHaveBeenCalledTimes(1);
  });

  it('calls onError when launch fails', async () => {
    const remove = jest.fn();
    mockOnModernBarcodeScanned.mockReturnValue({ remove });
    mockLaunchScanner.mockRejectedValueOnce(new Error('native unavailable'));

    const onError = jest.fn();

    startModernBarcodeScanSession({ onScanned: jest.fn(), onError }, 'ios');

    await Promise.resolve();
    await Promise.resolve();

    expect(onError).toHaveBeenCalled();
    expect(remove).toHaveBeenCalledTimes(1);
  });

  it('can cancel active session and dismiss on iOS', async () => {
    mockLaunchScanner.mockResolvedValue(undefined);
    const remove = jest.fn();
    mockOnModernBarcodeScanned.mockReturnValue({ remove });

    const session = startModernBarcodeScanSession({ onScanned: jest.fn() }, 'ios');
    await session.cancel();

    expect(remove).toHaveBeenCalledTimes(1);
    expect(mockDismissScanner).toHaveBeenCalledTimes(1);
  });
});
