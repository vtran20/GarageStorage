import { CameraView, type BarcodeType, type ScanningResult } from 'expo-camera';
import { Platform } from 'react-native';

const IOS_PLATFORM = 'ios';
const WEB_PLATFORM = 'web';
type RuntimePlatform = 'ios' | 'android' | 'web';

export const MODERN_SCANNER_BARCODE_TYPES: BarcodeType[] = [
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code39',
  'code93',
  'code128',
  'itf14',
  'pdf417',
  'qr'
];

interface ModernScannerCallbacks {
  onScanned: (barcode: string) => void;
  onError?: (error: unknown) => void;
}

interface ScannerSubscription {
  remove: () => void;
}

export interface ModernScannerSession {
  cancel: () => Promise<void>;
}

function getRuntimePlatform(): RuntimePlatform {
  return Platform.OS as RuntimePlatform;
}

export function isModernBarcodeScannerSupported(platform: RuntimePlatform = getRuntimePlatform()): boolean {
  if (platform === WEB_PLATFORM) {
    return false;
  }
  return Boolean(CameraView.isModernBarcodeScannerAvailable);
}

async function dismissNativeScanner(platform: RuntimePlatform): Promise<void> {
  if (platform !== IOS_PLATFORM) {
    return;
  }

  try {
    await CameraView.dismissScanner();
  } catch {
    // No-op: scanner can already be dismissed by user gesture.
  }
}

export function startModernBarcodeScanSession(
  callbacks: ModernScannerCallbacks,
  platform: RuntimePlatform = getRuntimePlatform()
): ModernScannerSession {
  let isSessionActive = true;
  let subscription: ScannerSubscription | null = null;

  const closeSession = () => {
    if (!isSessionActive) {
      return;
    }
    isSessionActive = false;
    subscription?.remove();
    subscription = null;
  };

  const handleModernScan = (event: ScanningResult) => {
    if (!isSessionActive) {
      return;
    }

    const value = event.data?.trim();
    if (!value) {
      return;
    }

    closeSession();
    void dismissNativeScanner(platform);
    callbacks.onScanned(value);
  };

  subscription = CameraView.onModernBarcodeScanned(handleModernScan);

  void CameraView.launchScanner({
    barcodeTypes: MODERN_SCANNER_BARCODE_TYPES,
    isGuidanceEnabled: true,
    isHighlightingEnabled: platform === IOS_PLATFORM,
    isPinchToZoomEnabled: true
  }).catch((error: unknown) => {
    closeSession();
    callbacks.onError?.(error);
  });

  return {
    cancel: async () => {
      closeSession();
      await dismissNativeScanner(platform);
    }
  };
}
