import { Text, View } from 'react-native';
import { ActionButton } from '@/components/action-button';
import { LocationRow } from '@/components/item/location-row';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { ItemLocationWithBox } from '@/types/entities';
import { colors, spacing, typography } from '@/theme';

interface ItemLocationsCardProps {
  locations: ItemLocationWithBox[];
  onOpenBox: (boxId: string) => void;
  onMakePrimary: (boxId: string) => void;
  onRemoveLocation: (boxId: string) => void;
  onAssignByScan: () => void;
}

export function ItemLocationsCard({
  locations,
  onOpenBox,
  onMakePrimary,
  onRemoveLocation,
  onAssignByScan
}: ItemLocationsCardProps) {
  const sorted = [...locations].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
  const primary = sorted.find((location) => location.isPrimary) ?? sorted[0] ?? null;
  const others = primary ? sorted.filter((location) => location.id !== primary.id) : [];

  return (
    <ElevatedCard>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
        Locations
      </Text>

      {!primary ? (
        <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
          No location assigned yet.
        </Text>
      ) : (
        <View style={{ gap: spacing.sm }}>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Primary location
          </Text>
          <LocationRow
            location={primary}
            canMakePrimary={false}
            canRemove
            onOpenBox={() => onOpenBox(primary.boxId)}
            onMakePrimary={() => onMakePrimary(primary.boxId)}
            onRemove={() => onRemoveLocation(primary.boxId)}
          />

          {others.length ? (
            <>
              <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                Other locations
              </Text>
              <View style={{ gap: spacing.sm }}>
                {others.map((location) => (
                  <LocationRow
                    key={location.id}
                    location={location}
                    canMakePrimary
                    canRemove
                    onOpenBox={() => onOpenBox(location.boxId)}
                    onMakePrimary={() => onMakePrimary(location.boxId)}
                    onRemove={() => onRemoveLocation(location.boxId)}
                  />
                ))}
              </View>
            </>
          ) : null}
        </View>
      )}

      <ActionButton
        label="Assign Location"
        iconName="link-outline"
        onPress={onAssignByScan}
      />
    </ElevatedCard>
  );
}
