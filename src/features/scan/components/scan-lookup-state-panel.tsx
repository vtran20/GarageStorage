import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { APP_ROUTES } from '@/navigation/routes';
import { LookupState, ScanIntent } from '@/features/scan/types';
import { colors, radii, spacing, typography } from '@/theme';

interface ScanLookupStatePanelProps {
  lookup: LookupState;
  scanIntent: ScanIntent;
  onOpenItem: (itemId: string) => void;
  onCreateItem: (barcode: string) => void;
  onCreateLocation: (barcode: string) => void;
  onScanAgain: () => void;
}

export function ScanLookupStatePanel({
  lookup,
  scanIntent,
  onOpenItem,
  onCreateItem,
  onCreateLocation,
  onScanAgain
}: ScanLookupStatePanelProps) {
  if (lookup.status === 'idle') {
    return null;
  }

  if (lookup.status === 'matches') {
    return (
      <ElevatedCard>
        <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
          Matched Results
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
          {lookup.message ?? 'Select a result.'}
        </Text>

        <View style={{ gap: spacing.sm }}>
          {lookup.target === 'item'
            ? (lookup.itemMatches ?? []).map((match) => (
              <Pressable
                key={match.id}
                onPress={() => {
                  onOpenItem(match.id);
                }}
                style={({ pressed }) => ({
                  borderRadius: radii.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  padding: spacing.md,
                  gap: spacing.xxs,
                  opacity: pressed ? 0.78 : 1
                })}
              >
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
                  {match.name}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                  {match.barcode ?? 'No barcode'}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                  {match.primaryLocation ? `Primary: ${match.primaryLocation}` : 'No location assigned'}
                </Text>
              </Pressable>
            ))
            : (lookup.locationMatches ?? []).map((match) => (
              <Pressable
                key={match.id}
                onPress={() => {
                  router.replace({ pathname: '/boxes/[boxId]', params: { boxId: match.id, fromScan: '1' } });
                }}
                style={({ pressed }) => ({
                  borderRadius: radii.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                  padding: spacing.md,
                  gap: spacing.xxs,
                  opacity: pressed ? 0.78 : 1
                })}
              >
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
                  {match.name}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                  {match.barcode}
                </Text>
              </Pressable>
            ))}
        </View>

        <ActionButton
          label="Scan Again"
          iconName="qr-code-outline"
          onPress={onScanAgain}
          variant="secondary"
        />
      </ElevatedCard>
    );
  }

  if (lookup.status === 'not-found') {
    return (
      <View style={{ gap: spacing.sm }}>
        <EmptyState
          title={lookup.target === 'item' ? 'Item Not Found' : 'Location Not Found'}
          message={lookup.message ?? 'No matching barcode in local storage.'}
        />
        <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
          Scanned barcode: {lookup.barcode}
        </Text>

        {lookup.target === 'item' ? (
          <>
            {scanIntent === 'food-stock' ? (
              <>
                <ActionButton
                  label="Create Food Item"
                  iconName="add-circle-outline"
                  onPress={() => onCreateItem(lookup.barcode)}
                />
                <ActionButton
                  label="Food Dashboard"
                  iconName="restaurant-outline"
                  onPress={() => {
                    router.push(APP_ROUTES.food);
                  }}
                  variant="secondary"
                />
              </>
            ) : (
              <>
                <ActionButton
                  label="Create Item"
                  iconName="add-circle-outline"
                  onPress={() => onCreateItem(lookup.barcode)}
                />
                <ActionButton
                  label="Find"
                  iconName="search-outline"
                  onPress={() => {
                    router.push(APP_ROUTES.tabs.find);
                  }}
                  variant="secondary"
                />
              </>
            )}
          </>
        ) : (
          <ActionButton
            label="Create Location"
            iconName="add-circle-outline"
            onPress={() => onCreateLocation(lookup.barcode)}
          />
        )}

        <ActionButton
          label="Scan Again"
          iconName="qr-code-outline"
          onPress={onScanAgain}
          variant="secondary"
        />
      </View>
    );
  }

  return (
    <EmptyState
      title="Scan Error"
      message={lookup.message ?? 'Something went wrong while handling this barcode.'}
    />
  );
}
