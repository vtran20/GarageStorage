import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { getScanAutoEnabled, getScanNativeEnabled } from '@/repositories/settings-repository';
import {
  MODERN_SCANNER_BARCODE_TYPES,
  isModernBarcodeScannerSupported,
  startModernBarcodeScanSession,
  type ModernScannerSession
} from '@/services/modern-barcode-scanner-service';
import { colors, radii, spacing, typography } from '@/theme';

interface BarcodeScannerPanelProps {
  title: string;
  helpMessage?: string;
  active: boolean;
  onScanned: (value: string) => void;
  height?: number;
}

interface ScannerPreferences {
  autoScanEnabled: boolean;
  nativeScannerEnabled: boolean;
}

const NATIVE_FALLBACK_MESSAGE = 'Native scanner unavailable right now. Using camera scanner fallback.';

const NATIVE_SCANNER_HINT = Platform.OS === 'ios'
  ? 'Native scanner detects multiple barcodes so you can tap the one you want.'
  : 'Native scanner opens in a fast system view for reliable barcode capture.';

const NATIVE_SCANNER_BUTTON_LABEL = Platform.OS === 'ios' ? 'Open Tap Scanner' : 'Open Native Scanner';

async function loadScannerPreferences(): Promise<ScannerPreferences> {
  const [autoScanEnabled, nativeScannerEnabled] = await Promise.all([
    getScanAutoEnabled(),
    getScanNativeEnabled()
  ]);

  return {
    autoScanEnabled,
    nativeScannerEnabled
  };
}

function ScannerHeading({ title, helpMessage }: { title: string; helpMessage?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs }}>
      <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
        {title}
      </Text>
      {helpMessage ? (
        <HeaderHelpButton
          title={title}
          message={helpMessage}
        />
      ) : null}
    </View>
  );
}

function CameraPermissionPrompt({ onRequestPermission }: { onRequestPermission: () => void }) {
  return (
    <View
      style={{
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        padding: spacing.lg,
        gap: spacing.md
      }}
    >
      <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
        Camera Access Needed
      </Text>
      <Text style={{ color: colors.textMuted, lineHeight: 20 }} selectable>
        Allow camera access to scan item and location barcodes quickly.
      </Text>
      <Pressable
        onPress={onRequestPermission}
        style={({ pressed }) => ({
          borderRadius: radii.pill,
          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          padding: spacing.md
        })}
      >
        <Text style={{ color: colors.onPrimary, textAlign: 'center', fontWeight: '800' }} selectable>
          Grant Camera Permission
        </Text>
      </Pressable>
    </View>
  );
}

function NativeScannerPrompt({
  active,
  launching,
  onOpen
}: {
  active: boolean;
  launching: boolean;
  onOpen: () => void;
}) {
  return (
    <View style={{ flex: 1, padding: spacing.md, alignItems: 'center', justifyContent: 'center', gap: spacing.md }}>
      <View
        style={{
          borderRadius: radii.pill,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm
        }}
      >
        <Text style={{ color: colors.text, fontWeight: '800' }} selectable>
          {NATIVE_SCANNER_HINT}
        </Text>
      </View>

      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel="Open native scanner"
        disabled={!active || launching}
        style={({ pressed }) => ({
          borderRadius: radii.pill,
          borderWidth: 1,
          borderColor: colors.primary,
          backgroundColor: pressed ? colors.primaryPressed : colors.primary,
          paddingHorizontal: spacing.xl,
          paddingVertical: spacing.md,
          opacity: !active || launching ? 0.6 : 1
        })}
      >
        <Text style={{ color: colors.onPrimary, fontWeight: '900' }} selectable>
          {launching ? 'Opening Scanner...' : NATIVE_SCANNER_BUTTON_LABEL}
        </Text>
      </Pressable>

      <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize, textAlign: 'center' }} selectable>
        If native scanner is unavailable, camera fallback starts automatically.
      </Text>
    </View>
  );
}

function TapToScanOverlay({
  active,
  armed,
  onArm
}: {
  active: boolean;
  armed: boolean;
  onArm: () => void;
}) {
  return (
    <Pressable
      onPress={onArm}
      accessibilityRole="button"
      accessibilityLabel="Tap scanner to arm next scan"
      style={({ pressed }) => ({
        position: 'absolute',
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: armed ? 'rgba(20, 34, 60, 0.18)' : 'rgba(12, 18, 35, 0.44)',
        opacity: pressed ? 0.88 : 1
      })}
    >
      <View
        style={{
          borderRadius: radii.pill,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          paddingHorizontal: spacing.lg,
          paddingVertical: spacing.sm
        }}
      >
        <Text style={{ color: colors.text, fontWeight: '800' }} selectable>
          {active ? (armed ? 'Scanning...' : 'Tap To Scan') : 'Scanner Paused'}
        </Text>
      </View>
    </Pressable>
  );
}

export function BarcodeScannerPanel({
  title,
  helpMessage,
  active,
  onScanned,
  height = 300
}: BarcodeScannerPanelProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [preferences, setPreferences] = useState<ScannerPreferences>({
    autoScanEnabled: true,
    nativeScannerEnabled: true
  });
  const [isTapArmed, setIsTapArmed] = useState(false);
  const [isLaunchingNativeScanner, setIsLaunchingNativeScanner] = useState(false);
  const [fallbackMessage, setFallbackMessage] = useState<string | null>(null);
  const [forceCameraFallback, setForceCameraFallback] = useState(false);
  const lastScanAtRef = useRef(0);
  const nativeSessionRef = useRef<ModernScannerSession | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      const nextPreferences = await loadScannerPreferences();
      if (!cancelled) {
        setPreferences(nextPreferences);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [active]);

  const cancelNativeSession = async () => {
    const activeSession = nativeSessionRef.current;
    if (!activeSession) {
      return;
    }

    nativeSessionRef.current = null;
    await activeSession.cancel();
  };

  useEffect(() => {
    if (!active) {
      setIsTapArmed(false);
      setIsLaunchingNativeScanner(false);
      void cancelNativeSession();
    }
  }, [active]);

  useEffect(() => {
    return () => {
      void cancelNativeSession();
    };
  }, []);

  const handleBarcodeScanned = (rawValue: string) => {
    const now = Date.now();
    if (now - lastScanAtRef.current < 1200) {
      return;
    }

    lastScanAtRef.current = now;
    if (!preferences.autoScanEnabled) {
      setIsTapArmed(false);
    }
    onScanned(rawValue);
  };

  const cameraScannerEnabled = active && (preferences.autoScanEnabled || isTapArmed);
  const nativeScannerAvailable = preferences.nativeScannerEnabled
    && !forceCameraFallback
    && isModernBarcodeScannerSupported();

  const openNativeScanner = () => {
    if (!active || isLaunchingNativeScanner) {
      return;
    }

    if (!permission?.granted) {
      void requestPermission();
      return;
    }

    setFallbackMessage(null);
    setIsLaunchingNativeScanner(true);

    nativeSessionRef.current = startModernBarcodeScanSession({
      onScanned: (value) => {
        setIsLaunchingNativeScanner(false);
        nativeSessionRef.current = null;
        handleBarcodeScanned(value);
      },
      onError: () => {
        setIsLaunchingNativeScanner(false);
        nativeSessionRef.current = null;
        setForceCameraFallback(true);
        setFallbackMessage(NATIVE_FALLBACK_MESSAGE);
      }
    });
  };

  if (!permission) {
    return (
      <Text style={{ color: colors.textMuted }} selectable>
        Checking camera permission...
      </Text>
    );
  }

  if (!permission.granted) {
    return (
      <CameraPermissionPrompt
        onRequestPermission={() => {
          void requestPermission();
        }}
      />
    );
  }

  return (
    <View style={{ gap: spacing.sm }}>
      <ScannerHeading title={title} helpMessage={helpMessage} />

      <View
        style={{
          overflow: 'hidden',
          borderRadius: radii.xl,
          borderWidth: 1,
          borderColor: colors.border,
          height,
          backgroundColor: colors.surfaceMuted
        }}
      >
        {nativeScannerAvailable ? (
          <NativeScannerPrompt
            active={active}
            launching={isLaunchingNativeScanner}
            onOpen={openNativeScanner}
          />
        ) : (
          <>
            <CameraView
              style={{ flex: 1 }}
              facing="back"
              barcodeScannerSettings={{ barcodeTypes: MODERN_SCANNER_BARCODE_TYPES }}
              onBarcodeScanned={cameraScannerEnabled ? (event) => handleBarcodeScanned(event.data) : undefined}
            />

            {!preferences.autoScanEnabled ? (
              <TapToScanOverlay
                active={active}
                armed={isTapArmed}
                onArm={() => {
                  if (active) {
                    setIsTapArmed(true);
                  }
                }}
              />
            ) : null}
          </>
        )}
      </View>

      {fallbackMessage ? (
        <Text style={{ color: colors.warning, fontSize: typography.caption.fontSize }} selectable>
          {fallbackMessage}
        </Text>
      ) : null}
    </View>
  );
}
