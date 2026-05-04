import { useCallback, useMemo, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { LabeledInput } from '@/components/forms/labeled-input';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { PillChip } from '@/components/ui/pill-chip';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useFocusRefresh } from '@/hooks/use-focus-refresh';
import { APP_ROUTES } from '@/navigation/routes';
import {
  addFoodBatch,
  consumeFoodBatchQuantity,
  discardFoodBatchQuantity,
  listFoodBatchesForItem
} from '@/repositories/food-batches-repository';
import { getFoodProfile, markItemAsFood, upsertFoodProfile } from '@/repositories/food-profiles-repository';
import { getItemById } from '@/repositories/items-repository';
import { FoodBatchWithContext, FoodProfileEntity, ItemWithBox } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

function parsePositiveNumber(raw: string): number | null {
  const parsed = Number(raw.trim());
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return null;
  }
  return parsed;
}

function parseOptionalDate(raw: string): string | null {
  const cleaned = raw.trim();
  if (!cleaned) {
    return null;
  }

  if (/^\d{4}-\d{2}-\d{2}$/.test(cleaned)) {
    return `${cleaned}T00:00:00.000Z`;
  }

  const parsed = new Date(cleaned);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('Expiry date must use YYYY-MM-DD format.');
  }

  return parsed.toISOString();
}

function formatDate(iso: string | null): string {
  if (!iso) {
    return 'No expiry';
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }
  return date.toLocaleDateString();
}

export default function FoodItemScreen() {
  const params = useLocalSearchParams<{ itemId: string }>();
  const [itemData, setItemData] = useState<ItemWithBox | null>(null);
  const [profile, setProfile] = useState<FoodProfileEntity | null>(null);
  const [batches, setBatches] = useState<FoodBatchWithContext[]>([]);
  const [selectedBoxId, setSelectedBoxId] = useState<string>('');
  const [quantityText, setQuantityText] = useState('1');
  const [unitText, setUnitText] = useState('pcs');
  const [expiryText, setExpiryText] = useState('');
  const [thresholdText, setThresholdText] = useState('');
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    if (!params.itemId) {
      return;
    }

    const [item, foodProfile, foodBatches] = await Promise.all([
      getItemById(params.itemId),
      getFoodProfile(params.itemId),
      listFoodBatchesForItem(params.itemId)
    ]);

    setItemData(item);
    setProfile(foodProfile);
    setBatches(foodBatches);

    if (foodProfile) {
      setUnitText(foodProfile.defaultUnit || 'pcs');
      setThresholdText(foodProfile.lowStockThreshold == null ? '' : String(foodProfile.lowStockThreshold));
    }

    if (item && !selectedBoxId) {
      const primary = item.locations.find((entry) => entry.isPrimary) ?? item.locations[0];
      setSelectedBoxId(primary?.boxId ?? '');
    }
  }, [params.itemId, selectedBoxId]);

  useFocusRefresh(refresh);

  const activeBatches = useMemo(
    () => batches.filter((entry) => !entry.batch.consumedAt && entry.batch.quantity > 0),
    [batches]
  );

  if (!itemData) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Item not found"
          message="This item may have been deleted."
        />
        <ActionButton
          label="Food Dashboard"
          iconName="restaurant-outline"
          onPress={() => router.replace(APP_ROUTES.food)}
        />
      </ScreenContainer>
    );
  }

  const ensureFoodTracked = async () => {
    if (profile?.isFood) {
      return profile;
    }
    const tracked = await markItemAsFood(itemData.item.id, { defaultUnit: unitText });
    setProfile(tracked);
    return tracked;
  };

  const handleSaveFoodSettings = async () => {
    setBusy(true);
    try {
      const threshold = thresholdText.trim() ? parsePositiveNumber(thresholdText) : null;
      if (thresholdText.trim() && threshold == null) {
        Alert.alert('Invalid threshold', 'Low-stock threshold must be a positive number.');
        return;
      }

      const saved = await upsertFoodProfile({
        itemId: itemData.item.id,
        isFood: true,
        defaultUnit: unitText,
        lowStockThreshold: threshold,
        storageType: profile?.storageType ?? null
      });

      setProfile(saved);
      Alert.alert('Saved', 'Food settings updated.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddStock = async () => {
    if (itemData.locations.length === 0) {
      Alert.alert('Assign location first', 'Assign this item to a location before adding food stock.');
      return;
    }

    const selectedLocation = itemData.locations.find((entry) => entry.boxId === selectedBoxId);
    if (!selectedLocation) {
      Alert.alert('Location required', 'Select a location for this stock batch.');
      return;
    }

    const quantity = parsePositiveNumber(quantityText);
    if (quantity == null) {
      Alert.alert('Invalid quantity', 'Quantity must be a positive number.');
      return;
    }

    let expiresAt: string | null = null;
    try {
      expiresAt = parseOptionalDate(expiryText);
    } catch (error) {
      Alert.alert('Invalid expiry date', error instanceof Error ? error.message : 'Please use YYYY-MM-DD format.');
      return;
    }

    setBusy(true);
    try {
      await ensureFoodTracked();
      await addFoodBatch({
        itemLocationId: selectedLocation.id,
        quantity,
        unit: unitText,
        expiresAt
      });
      setQuantityText('1');
      setExpiryText('');
      await refresh();
    } catch (error) {
      Alert.alert('Add stock failed', error instanceof Error ? error.message : 'Unable to add stock batch.');
    } finally {
      setBusy(false);
    }
  };

  const updateBatchQuantity = async (batchId: string, mode: 'consume' | 'discard') => {
    setBusy(true);
    try {
      if (mode === 'consume') {
        await consumeFoodBatchQuantity(batchId, 1);
      } else {
        await discardFoodBatchQuantity(batchId, 1);
      }
      await refresh();
    } catch (error) {
      Alert.alert('Update failed', error instanceof Error ? error.message : 'Unable to update batch quantity.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title={itemData.item.name}
        right={<HeaderHelpButton title={PAGE_HELP.foodItem.title} message={PAGE_HELP.foodItem.message} />}
      />

      <ElevatedCard>
        <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
          Food Tracking
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
          {profile?.isFood ? 'Tracked as food' : 'Not tracked yet'}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          Barcode: {itemData.item.barcode ?? 'No barcode'}
        </Text>
      </ElevatedCard>

      {itemData.locations.length === 0 ? (
        <>
          <EmptyState
            title="No location assigned"
            message="Assign this item to at least one location before adding food stock."
          />
          <ActionButton
            label="Assign by Scan"
            iconName="link-outline"
            onPress={() => router.push(`/scan?mode=assign&itemId=${itemData.item.id}`)}
          />
        </>
      ) : (
        <>
          <ElevatedCard>
            <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
              Add Stock Batch
            </Text>

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
              {itemData.locations.map((location) => (
                <PillChip
                  key={`loc-${location.id}`}
                  label={location.box.name}
                  active={selectedBoxId === location.boxId}
                  onPress={() => setSelectedBoxId(location.boxId)}
                />
              ))}
            </View>

            <LabeledInput
              label="Quantity"
              value={quantityText}
              onChangeText={setQuantityText}
              placeholder="Example: 2"
              keyboardType="numeric"
            />
            <LabeledInput
              label="Unit"
              value={unitText}
              onChangeText={setUnitText}
              placeholder="Example: pcs"
              autoCapitalize="none"
            />
            <LabeledInput
              label="Expiry Date"
              value={expiryText}
              onChangeText={setExpiryText}
              placeholder="YYYY-MM-DD"
              autoCapitalize="none"
            />

            <ActionButton
              label={busy ? 'Saving...' : 'Add Stock'}
              iconName="add-circle-outline"
              onPress={() => {
                void handleAddStock();
              }}
              disabled={busy}
            />
          </ElevatedCard>

          <ElevatedCard>
            <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
              Food Settings
            </Text>
            <LabeledInput
              label="Low Stock Threshold"
              value={thresholdText}
              onChangeText={setThresholdText}
              placeholder="Optional, example: 3"
              keyboardType="numeric"
            />
            <ActionButton
              label={busy ? 'Saving...' : 'Save Food Settings'}
              iconName="checkmark-circle-outline"
              onPress={() => {
                void handleSaveFoodSettings();
              }}
              variant="secondary"
              disabled={busy}
            />
          </ElevatedCard>

          <ElevatedCard>
            <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
              Active Batches
            </Text>

            {activeBatches.length === 0 ? (
              <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                No active batches yet.
              </Text>
            ) : (
              <View style={{ gap: spacing.sm }}>
                {activeBatches.map((entry) => (
                  <View
                    key={entry.batch.id}
                    style={{
                      borderRadius: radii.md,
                      borderWidth: 1,
                      borderColor: colors.border,
                      backgroundColor: colors.surface,
                      padding: spacing.md,
                      gap: spacing.xs
                    }}
                  >
                    <Text style={{ color: colors.text, fontWeight: '800' }} selectable>
                      {entry.batch.quantity} {entry.batch.unit} • {entry.location.name}
                    </Text>
                    <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                      Expires: {formatDate(entry.batch.expiresAt)}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                      <Pressable
                        onPress={() => {
                          void updateBatchQuantity(entry.batch.id, 'consume');
                        }}
                        style={({ pressed }) => ({
                          flex: 1,
                          borderRadius: radii.pill,
                          borderWidth: 1,
                          borderColor: colors.border,
                          backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSoft,
                          paddingVertical: spacing.xs,
                          alignItems: 'center'
                        })}
                      >
                        <Text style={{ color: colors.text, fontSize: typography.caption.fontSize, fontWeight: '700' }} selectable>
                          Use 1
                        </Text>
                      </Pressable>
                      <Pressable
                        onPress={() => {
                          void updateBatchQuantity(entry.batch.id, 'discard');
                        }}
                        style={({ pressed }) => ({
                          flex: 1,
                          borderRadius: radii.pill,
                          borderWidth: 1,
                          borderColor: colors.dangerBorder,
                          backgroundColor: pressed ? '#FFECEE' : '#FFF4F5',
                          paddingVertical: spacing.xs,
                          alignItems: 'center'
                        })}
                      >
                        <Text style={{ color: colors.danger, fontSize: typography.caption.fontSize, fontWeight: '700' }} selectable>
                          Discard 1
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </ElevatedCard>
        </>
      )}
    </ScreenContainer>
  );
}
