import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ItemListRow } from '@/components/item-list-row';
import { ScreenContainer } from '@/components/screen-container';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { DetailInfoRow } from '@/components/ui/detail-info-row';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useFocusRefresh } from '@/hooks/use-focus-refresh';
import { APP_ROUTES } from '@/navigation/routes';
import { deleteBox, getBoxById } from '@/repositories/boxes-repository';
import { listItemSummariesByBoxId } from '@/repositories/items-repository';
import { BoxEntity, ItemInBoxSummary } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

export default function BoxDetailScreen() {
  const params = useLocalSearchParams<{ boxId: string; fromScan?: string }>();
  const [box, setBox] = useState<BoxEntity | null>(null);
  const [items, setItems] = useState<ItemInBoxSummary[]>([]);

  const refresh = useCallback(async () => {
    if (!params.boxId) {
      return;
    }

    const [foundBox, boxItems] = await Promise.all([
      getBoxById(params.boxId),
      listItemSummariesByBoxId(params.boxId)
    ]);

    setBox(foundBox);
    setItems(boxItems);
  }, [params.boxId]);

  useFocusRefresh(refresh);

  if (!box) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Location not found"
          message="This location may have been deleted."
        />
        <ActionButton
          label="Home"
          iconName="home-outline"
          onPress={() => router.replace(APP_ROUTES.tabs.home)}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <SectionHeading
        title={box.name}
        right={<HeaderHelpButton title={PAGE_HELP.boxDetail.title} message={PAGE_HELP.boxDetail.message} />}
      />

      {params.fromScan === '1' ? (
        <ElevatedCard>
          <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.primary }} selectable>
            Location found: {box.barcode}
          </Text>
        </ElevatedCard>
      ) : null}

      {box.photoUri ? (
        <StoredPhotoImage
          photoUri={box.photoUri}
          fallbackText="No photo"
          style={{ width: '100%', height: 230, borderRadius: radii.xl, backgroundColor: colors.surfaceMuted }}
        />
      ) : null}

      <ElevatedCard>
        <DetailInfoRow label="Barcode" value={box.barcode} />
      </ElevatedCard>

      {box.notes ? (
        <ElevatedCard>
          <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
            Notes
          </Text>
          <Text style={{ color: colors.textMuted, lineHeight: 22 }} selectable>
            {box.notes}
          </Text>
        </ElevatedCard>
      ) : null}

      <View style={{ gap: spacing.sm }}>
        <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
          Contents ({items.length})
        </Text>

        {items.length === 0 ? (
          <EmptyState
            title="Location is empty"
            message="Add items to this location so scanning it shows useful results."
          />
        ) : (
          <View style={{ gap: spacing.sm }}>
            {items.map((item) => (
              <ItemListRow
                key={item.item.id}
                item={item.item}
                subtitle={
                  item.locationCount > 1
                    ? `${item.locationCount} locations${item.isPrimaryInBox ? ' • Primary here' : ''}`
                    : item.isPrimaryInBox
                      ? 'Primary location'
                      : undefined
                }
                onPress={() => router.push(APP_ROUTES.itemDetail(item.item.id))}
              />
            ))}
          </View>
        )}
      </View>

      <View style={{ gap: spacing.sm }}>
        <ActionButton
          label="Add Item"
          iconName="add-circle-outline"
          onPress={() => router.push(APP_ROUTES.itemEdit({ boxId: box.id }))}
        />
        <ActionButton
          label="Edit"
          iconName="create-outline"
          onPress={() => router.push(APP_ROUTES.boxEdit({ boxId: box.id }))}
          variant="secondary"
        />
        <ActionButton
          label="Scan Again"
          iconName="qr-code-outline"
          onPress={() => router.push(APP_ROUTES.scan({ mode: 'box' }))}
          variant="secondary"
        />
        <ActionButton
          label="Delete"
          iconName="trash-outline"
          onPress={() => {
            Alert.alert(
              'Delete location?',
              'Items inside this location will remain but no longer be assigned to a location.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      await deleteBox(box.id);
                      router.replace(APP_ROUTES.items({ view: 'locations' }));
                    })();
                  }
                }
              ]
            );
          }}
          variant="danger"
        />
      </View>
    </ScreenContainer>
  );
}
