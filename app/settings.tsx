import { Alert, Pressable, Switch, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { APP_ROUTES } from '@/navigation/routes';
import { clearRecentSearches } from '@/repositories/recent-searches-repository';
import {
  getScanAutoEnabled,
  getScanFeedbackSettings,
  getScanNativeEnabled,
  type ScanFeedbackSettings,
  setScanAutoEnabled,
  setScanNativeEnabled,
  setQuickStartDismissed,
  setScanFeedbackSettings
} from '@/repositories/settings-repository';
import { exportBackupToJsonAndShare, importBackupFromPicker } from '@/services/backup-service';
import { colors, radii, spacing, typography } from '@/theme';

const VOLUME_PRESETS: Array<{ label: string; value: number }> = [
  { label: 'Low', value: 0.35 },
  { label: 'Medium', value: 0.7 },
  { label: 'High', value: 1 }
];

export default function SettingsScreen() {
  const [lastExportPath, setLastExportPath] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [scanFeedback, setScanFeedback] = useState<ScanFeedbackSettings>({
    soundEnabled: true,
    hapticsEnabled: true,
    failureSoundEnabled: true,
    soundVolume: 0.7
  });
  const [scanAutoEnabled, setScanAutoEnabledState] = useState(true);
  const [scanNativeEnabled, setScanNativeEnabledState] = useState(true);

  useEffect(() => {
    void (async () => {
      const [settings, autoEnabled, nativeEnabled] = await Promise.all([
        getScanFeedbackSettings(),
        getScanAutoEnabled(),
        getScanNativeEnabled()
      ]);
      setScanFeedback(settings);
      setScanAutoEnabledState(autoEnabled);
      setScanNativeEnabledState(nativeEnabled);
    })();
  }, []);

  const updateScanFeedback = (update: Partial<ScanFeedbackSettings>) => {
    setScanFeedback((previous) => ({ ...previous, ...update }));
    void setScanFeedbackSettings(update);
  };

  const updateScanAutoEnabled = (enabled: boolean) => {
    setScanAutoEnabledState(enabled);
    void setScanAutoEnabled(enabled);
  };

  const updateScanNativeEnabled = (enabled: boolean) => {
    setScanNativeEnabledState(enabled);
    void setScanNativeEnabled(enabled);
  };

  const handleExport = async () => {
    setBusy(true);
    try {
      const uri = await exportBackupToJsonAndShare();
      setLastExportPath(uri);
      Alert.alert('Backup exported', 'Local backup JSON has been generated and shared.');
    } catch (error) {
      Alert.alert('Export failed', error instanceof Error ? error.message : 'Unable to export backup.');
    } finally {
      setBusy(false);
    }
  };

  const handleImport = async () => {
    Alert.alert(
      'Import backup?',
      'Import replaces current local data with backup data from file.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Import',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              setBusy(true);
              try {
                await importBackupFromPicker();
                Alert.alert('Import complete', 'Local data has been restored from backup.');
                router.replace(APP_ROUTES.tabs.home);
              } catch (error) {
                Alert.alert('Import failed', error instanceof Error ? error.message : 'Unable to import backup file.');
              } finally {
                setBusy(false);
              }
            })();
          }
        }
      ]
    );
  };

  return (
    <ScreenContainer>
      <SectionHeading
        title="Settings & Backup"
        right={<HeaderHelpButton title={PAGE_HELP.settings.title} message={PAGE_HELP.settings.message} />}
      />

      <ActionButton
        label={busy ? 'Working...' : 'Export Backup'}
        iconName="share-outline"
        onPress={() => {
          void handleExport();
        }}
        disabled={busy}
      />

      <ActionButton
        label={busy ? 'Working...' : 'Import Backup'}
        iconName="download-outline"
        onPress={() => {
          void handleImport();
        }}
        variant="secondary"
        disabled={busy}
      />

      <ElevatedCard>
        <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
          Scan feedback
        </Text>

        <View style={{ gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Scan Sound
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                Play a short sound on scan result
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle scan sound"
              value={scanFeedback.soundEnabled}
              onValueChange={(value) => {
                updateScanFeedback({ soundEnabled: value });
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Haptics
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                Vibrate lightly for scan success/failure
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle scan haptics"
              value={scanFeedback.hapticsEnabled}
              onValueChange={(value) => {
                updateScanFeedback({ hapticsEnabled: value });
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Failure Sound
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                Play a warning tone when barcode isn't found
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle failure sound"
              value={scanFeedback.failureSoundEnabled}
              onValueChange={(value) => {
                updateScanFeedback({ failureSoundEnabled: value });
              }}
              trackColor={{ false: colors.border, true: colors.primary }}
              disabled={!scanFeedback.soundEnabled}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Auto Scan
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                Off = tap scanner area to arm one scan when you are ready
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle auto scan"
              value={scanAutoEnabled}
              onValueChange={updateScanAutoEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md }}>
            <View style={{ flex: 1, gap: spacing.xxs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Native Scanner
              </Text>
              <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                Use iPhone/Android native scanner when device supports it
              </Text>
            </View>
            <Switch
              accessibilityLabel="Toggle native scanner"
              value={scanNativeEnabled}
              onValueChange={updateScanNativeEnabled}
              trackColor={{ false: colors.border, true: colors.primary }}
            />
          </View>

          <View style={{ gap: spacing.xs }}>
            <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
              Sound Volume
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing.xs }}>
              {VOLUME_PRESETS.map((preset) => {
                const selected = Math.abs(scanFeedback.soundVolume - preset.value) < 0.01;
                const disabled = !scanFeedback.soundEnabled;
                return (
                  <Pressable
                    key={preset.label}
                    accessibilityRole="button"
                    accessibilityLabel={`Set sound volume ${preset.label}`}
                    onPress={() => {
                      updateScanFeedback({ soundVolume: preset.value });
                    }}
                    disabled={disabled}
                    style={{
                      paddingHorizontal: spacing.md,
                      paddingVertical: spacing.xs,
                      borderRadius: radii.pill,
                      borderWidth: 1,
                      borderColor: selected ? colors.primary : colors.border,
                      backgroundColor: selected ? colors.selectionTint : colors.surfaceSoft,
                      opacity: disabled ? 0.5 : 1
                    }}
                  >
                    <Text
                      style={{
                        color: selected ? colors.primary : colors.textMuted,
                        fontSize: typography.caption.fontSize,
                        fontWeight: '700'
                      }}
                      selectable
                    >
                      {preset.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
            More local preference toggles can be added here without schema changes.
          </Text>
        </View>
      </ElevatedCard>

      <ActionButton
        label="Guide"
        iconName="help-circle-outline"
        onPress={() => router.push(APP_ROUTES.help)}
        variant="secondary"
      />

      <ActionButton
        label="Reset Quick Start"
        iconName="refresh-outline"
        onPress={() => {
          void (async () => {
            await setQuickStartDismissed(false);
            Alert.alert('Quick start reset', 'You will see quick start again on Home.');
          })();
        }}
        variant="secondary"
      />

      {lastExportPath ? (
        <EmptyState
          title="Last backup path"
          message={lastExportPath}
        />
      ) : null}

      <ActionButton
        label="Clear History"
        iconName="close-circle-outline"
        onPress={() => {
          void (async () => {
            await clearRecentSearches();
            Alert.alert('Cleared', 'Recent searches were removed.');
          })();
        }}
        variant="secondary"
      />

      <ElevatedCard>
        <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
          Security and privacy
        </Text>
        <View style={{ gap: spacing.xs }}>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Data remains local on this device.
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Manual backup transfer is optional and user-controlled.
          </Text>
        </View>
      </ElevatedCard>
    </ScreenContainer>
  );
}
