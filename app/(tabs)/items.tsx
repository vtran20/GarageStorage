import { useCallback, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { ActionButton } from '@/components/action-button';
import { BoxListRow } from '@/components/box-list-row';
import { EmptyState } from '@/components/empty-state';
import { ItemListRow } from '@/components/item-list-row';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { PillChip } from '@/components/ui/pill-chip';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useFocusRefresh } from '@/hooks/use-focus-refresh';
import { APP_ROUTES } from '@/navigation/routes';
import { countItemsForBox, listBoxes } from '@/repositories/boxes-repository';
import { listItemWorkspaceSummaries } from '@/repositories/items-repository';
import { BoxEntity, ItemWorkspaceSummary } from '@/types/entities';
import { colors, spacing, typography } from '@/theme';

type ItemsView = 'items' | 'locations';

interface BoxWithCount extends BoxEntity {
  itemCount: number;
}

function normalizeItemsView(raw: string | undefined): ItemsView {
  if (raw === 'locations') {
    return 'locations';
  }

  return 'items';
}

export default function ItemsTabScreen() {
  const params = useLocalSearchParams<{ view?: string }>();
  const view = useMemo(() => normalizeItemsView(params.view), [params.view]);
  const [boxes, setBoxes] = useState<BoxWithCount[]>([]);
  const [items, setItems] = useState<ItemWorkspaceSummary[]>([]);

  const refreshItems = useCallback(async () => {
    if (view !== 'items') {
      return;
    }

    const summaries = await listItemWorkspaceSummaries();
    setItems(summaries);
  }, [view]);

  const refreshLocations = useCallback(async () => {
    if (view !== 'locations') {
      return;
    }

    const allBoxes = await listBoxes();
    const withCounts = await Promise.all(
      allBoxes.map(async (box) => ({
        ...box,
        itemCount: await countItemsForBox(box.id)
      }))
    );
    setBoxes(withCounts);
  }, [view]);

  const refresh = useCallback(async () => {
    if (view === 'locations') {
      await refreshLocations();
      return;
    }

    await refreshItems();
  }, [refreshItems, refreshLocations, view]);

  useFocusRefresh(refresh);

  const primaryActions = (
    <View style={{ flexDirection: 'row', gap: spacing.sm }}>
      <View style={{ flex: 1 }}>
        <ActionButton
          label="Add Item"
          iconName="add-circle-outline"
          onPress={() => router.push(APP_ROUTES.itemEdit())}
        />
      </View>
      <View style={{ flex: 1 }}>
        <ActionButton
          label="Add Location"
          iconName="add-circle-outline"
          onPress={() => router.push(APP_ROUTES.boxEdit())}
          variant="secondary"
        />
      </View>
    </View>
  );

  const renderItemDetails = (entry: ItemWorkspaceSummary) => {
    if (!entry.primaryLocation) {
      return 'No location assigned';
    }

    return `Primary: ${entry.primaryLocation.name} (${entry.primaryLocation.barcode})`;
  };

  const renderItemLocationCount = (entry: ItemWorkspaceSummary) => {
    if (entry.locationCount <= 1) {
      return null;
    }

    return `${entry.locationCount} locations`;
  };

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title="Items"
        right={<HeaderHelpButton title={PAGE_HELP.items.title} message={PAGE_HELP.items.message} />}
      />

      {primaryActions}

      <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
        <PillChip
          label="Items"
          active={view === 'items'}
          onPress={() => router.replace(APP_ROUTES.items({ view: 'items' }))}
        />
        <PillChip
          label="Locations"
          active={view === 'locations'}
          onPress={() => router.replace(APP_ROUTES.items({ view: 'locations' }))}
        />
      </View>

      {view === 'locations' ? (
        <>
          <View style={{ gap: spacing.sm }}>
            <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
              All Locations ({boxes.length})
            </Text>

            {boxes.length === 0 ? (
              <EmptyState
                title="No locations yet"
                message="Create your first location to start organizing household storage."
              />
            ) : (
              <View style={{ gap: spacing.sm }}>
                {boxes.map((box) => (
                  <BoxListRow
                    key={box.id}
                    box={box}
                    itemCount={box.itemCount}
                    onPress={() => router.push(APP_ROUTES.boxDetail(box.id))}
                  />
                ))}
              </View>
            )}
          </View>
        </>
      ) : null}

      {view === 'items' ? (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
            All Items ({items.length})
          </Text>

          {items.length === 0 ? (
            <EmptyState
              title="No items yet"
              message="Add your first item to start tracking where things are stored."
            />
          ) : (
            <View style={{ gap: spacing.sm }}>
              {items.map((entry) => (
                <ItemListRow
                  key={entry.item.id}
                  item={entry.item}
                  subtitle={renderItemDetails(entry)}
                  detail={renderItemLocationCount(entry) ?? undefined}
                  badgeLabel={entry.isFood ? 'Food' : undefined}
                  onPress={() => router.push(APP_ROUTES.itemDetail(entry.item.id))}
                />
              ))}
            </View>
          )}
        </View>
      ) : null}
    </ScreenContainer>
  );
}
