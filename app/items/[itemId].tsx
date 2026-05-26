import { useCallback, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { EmptyState } from '@/components/empty-state';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ItemLocationsCard } from '@/components/item/item-locations-card';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { DetailInfoRow } from '@/components/ui/detail-info-row';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { useFocusRefresh } from '@/hooks/use-focus-refresh';
import { APP_ROUTES } from '@/navigation/routes';
import { removeItemLocation, setPrimaryLocation } from '@/repositories/item-locations-repository';
import { deleteItem, getItemById } from '@/repositories/items-repository';
import { ItemWithBox } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

export default function ItemDetailScreen() {
  const params = useLocalSearchParams<{ itemId: string; fromScan?: string }>();
  const [data, setData] = useState<ItemWithBox | null>(null);

  const refresh = useCallback(async () => {
    if (!params.itemId) {
      return;
    }

    const result = await getItemById(params.itemId);
    setData(result);
  }, [params.itemId]);

  useFocusRefresh(refresh);

  if (!data) {
    return (
      <ScreenContainer>
        <EmptyState
          title="Item not found"
          message="This item may have been deleted."
        />
        <ActionButton
          label="Home"
          iconName="home-outline"
          onPress={() => router.replace(APP_ROUTES.tabs.home)}
        />
      </ScreenContainer>
    );
  }

  const { item, locations, tags } = data;
  const primaryLocation = locations.find((location) => location.isPrimary) ?? locations[0] ?? null;
  return (
    <ScreenContainer>
      <SectionHeading
        title={item.name}
        right={<HeaderHelpButton title={PAGE_HELP.itemDetail.title} message={PAGE_HELP.itemDetail.message} />}
      />

      <ElevatedCard style={{ gap: spacing.md }}>
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
          Item
        </Text>

        <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
          {item.photoUri ? (
            <StoredPhotoImage
              photoUri={item.photoUri}
              fallbackText="No photo"
              style={{ width: 90, height: 90, borderRadius: radii.lg, backgroundColor: colors.surfaceMuted }}
            />
          ) : (
            <View
              style={{
                width: 90,
                height: 90,
                borderRadius: radii.lg,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.surfaceSoft
              }}
            />
          )}

          <View style={{ flex: 1, gap: spacing.xxs }}>
            <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
              {item.name}
            </Text>
            {params.fromScan === '1' && primaryLocation ? (
              <Text style={{ color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '700' }} selectable>
                Stored in {primaryLocation.box.name}
              </Text>
            ) : null}
          </View>
        </View>

        <DetailInfoRow label="Barcode" value={item.barcode ?? 'No barcode'} />
        <DetailInfoRow
          label="Primary Location"
          value={primaryLocation ? `${primaryLocation.box.name} (${primaryLocation.box.barcode})` : 'Not assigned'}
        />
        {tags.length ? <DetailInfoRow label="Tags" value={tags.join(', ')} /> : null}

        <View style={{ gap: spacing.sm }}>
          <ActionButton
            label="Food"
            iconName="restaurant-outline"
            onPress={() => router.push(APP_ROUTES.foodDetail(item.id))}
            variant="secondary"
          />
          <ActionButton
            label="Edit"
            iconName="create-outline"
            onPress={() => router.push(APP_ROUTES.itemEdit({ itemId: item.id }))}
          />
          <ActionButton
            label="Delete"
            iconName="trash-outline"
            onPress={() => {
              Alert.alert('Delete item?', 'This action cannot be undone.', [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Delete',
                  style: 'destructive',
                  onPress: () => {
                    void (async () => {
                      await deleteItem(item.id);
                      router.replace(APP_ROUTES.tabs.home);
                    })();
                  }
                }
              ]);
            }}
            variant="danger"
          />
        </View>
      </ElevatedCard>

      {locations.length > 1 ? (
        <ItemLocationsCard
          locations={locations}
          onOpenBox={(boxId) => router.push(APP_ROUTES.boxDetail(boxId))}
          onMakePrimary={(boxId) => {
            void (async () => {
              const changed = await setPrimaryLocation(item.id, boxId);
              if (!changed) {
                Alert.alert('Location missing', 'That location no longer exists for this item.');
                await refresh();
                return;
              }
              await refresh();
            })();
          }}
          onRemoveLocation={(boxId) => {
            Alert.alert('Remove location?', 'This only removes the selected location for this item.', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Remove',
                style: 'destructive',
                onPress: () => {
                  void (async () => {
                    await removeItemLocation(item.id, boxId);
                    await refresh();
                  })();
                }
              }
            ]);
          }}
          onAssignByScan={() => router.push(`/scan?mode=assign&itemId=${item.id}`)}
        />
      ) : null}
    </ScreenContainer>
  );
}
