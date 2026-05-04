import { useCallback, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { StatChip } from '@/components/ui/stat-chip';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useFocusRefresh } from '@/hooks/use-focus-refresh';
import { APP_ROUTES } from '@/navigation/routes';
import {
  listExpiredFoodBatches,
  listExpiringFoodBatches,
  listLowStockFoodItems
} from '@/repositories/food-batches-repository';
import { FoodBatchWithContext, FoodLowStockItem } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

function formatExpiry(expiryIso: string | null): string {
  if (!expiryIso) {
    return 'No expiry';
  }

  const date = new Date(expiryIso);
  if (Number.isNaN(date.getTime())) {
    return expiryIso;
  }
  return date.toLocaleDateString();
}

interface BatchSectionProps {
  title: string;
  entries: FoodBatchWithContext[];
}

function BatchSection({ title, entries }: BatchSectionProps) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <ElevatedCard>
      <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
        {title}
      </Text>
      <View style={{ gap: spacing.sm }}>
        {entries.map((entry) => (
          <Pressable
            key={`${title}-${entry.batch.id}`}
            onPress={() => router.push(APP_ROUTES.foodDetail(entry.item.id))}
            style={({ pressed }) => ({
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              padding: spacing.md,
              gap: spacing.xxs,
              opacity: pressed ? 0.75 : 1
            })}
          >
            <Text style={{ color: colors.text, fontWeight: '800' }} selectable>
              {entry.item.name}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
              {entry.batch.quantity} {entry.batch.unit} • Expires {formatExpiry(entry.batch.expiresAt)}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
              {entry.location.name} ({entry.location.barcode})
            </Text>
          </Pressable>
        ))}
      </View>
    </ElevatedCard>
  );
}

function LowStockSection({ entries }: { entries: FoodLowStockItem[] }) {
  if (entries.length === 0) {
    return null;
  }

  return (
    <ElevatedCard>
      <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
        Low Stock
      </Text>
      <View style={{ gap: spacing.sm }}>
        {entries.map((entry) => (
          <Pressable
            key={`low-${entry.item.id}`}
            onPress={() => router.push(APP_ROUTES.foodDetail(entry.item.id))}
            style={({ pressed }) => ({
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface,
              padding: spacing.md,
              gap: spacing.xxs,
              opacity: pressed ? 0.75 : 1
            })}
          >
            <Text style={{ color: colors.text, fontWeight: '800' }} selectable>
              {entry.item.name}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
              {entry.totalQuantity} {entry.unit} remaining • Threshold {entry.threshold}
            </Text>
          </Pressable>
        ))}
      </View>
    </ElevatedCard>
  );
}

export default function FoodTabScreen() {
  const [loading, setLoading] = useState(false);
  const [expired, setExpired] = useState<FoodBatchWithContext[]>([]);
  const [expiringSoon, setExpiringSoon] = useState<FoodBatchWithContext[]>([]);
  const [lowStock, setLowStock] = useState<FoodLowStockItem[]>([]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [expiredData, expiringData, lowData] = await Promise.all([
        listExpiredFoodBatches(80),
        listExpiringFoodBatches(7, 120),
        listLowStockFoodItems(80)
      ]);

      setExpired(expiredData);
      setExpiringSoon(expiringData);
      setLowStock(lowData);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusRefresh(refresh);

  const hasAnyData = expired.length > 0 || expiringSoon.length > 0 || lowStock.length > 0;

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title="Food"
        right={<HeaderHelpButton title={PAGE_HELP.food.title} message={PAGE_HELP.food.message} />}
      />

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <StatChip label="Expired" value={String(expired.length)} tone={expired.length > 0 ? 'danger' : 'default'} />
        <StatChip label="Expiring" value={String(expiringSoon.length)} />
        <StatChip label="Low Stock" value={String(lowStock.length)} tone={lowStock.length > 0 ? 'warning' : 'default'} />
      </View>

      <View style={{ gap: spacing.sm }}>
        <ActionButton
          label="Scan Stock"
          iconName="qr-code-outline"
          onPress={() => router.push(APP_ROUTES.scan({ mode: 'item', intent: 'food-stock' }))}
        />
        <ActionButton
          label="Find Item"
          iconName="search-outline"
          onPress={() => router.push(APP_ROUTES.find({ scope: 'food' }))}
          variant="secondary"
        />
      </View>

      {loading ? (
        <Text style={{ color: colors.textMuted }} selectable>
          Loading food summary...
        </Text>
      ) : null}

      {!loading && !hasAnyData ? (
        <EmptyState
          title="No food tracking data yet"
          message="Open any item and use Food tracking to add stock batches with quantity and expiry."
        />
      ) : (
        <View style={{ gap: spacing.sm }}>
          <BatchSection title="Expired" entries={expired} />
          <BatchSection title="Expiring Soon (7 days)" entries={expiringSoon} />
          <LowStockSection entries={lowStock} />
        </View>
      )}
    </ScreenContainer>
  );
}
