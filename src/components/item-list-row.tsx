import { Pressable, Text, View } from 'react-native';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { ItemEntity } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

interface ItemListRowProps {
  item: ItemEntity;
  onPress: () => void;
  subtitle?: string;
  detail?: string;
  badgeLabel?: string;
}

export function ItemListRow({ item, onPress, subtitle, detail, badgeLabel }: ItemListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open item ${item.name}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        gap: spacing.md,
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: radii.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        opacity: pressed ? 0.78 : 1
      })}
    >
      {item.photoUri ? (
        <StoredPhotoImage
          photoUri={item.photoUri}
          fallbackText="No photo"
          style={{ width: 56, height: 56, borderRadius: radii.md }}
        />
      ) : (
        <View
          style={{
            width: 56,
            height: 56,
            borderRadius: radii.md,
            backgroundColor: colors.surfaceMuted,
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
            No photo
          </Text>
        </View>
      )}

      <View style={{ flex: 1, gap: spacing.xxs }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' }}>
          <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
            {item.name}
          </Text>
          {badgeLabel ? (
            <View
              style={{
                borderRadius: radii.pill,
                paddingHorizontal: spacing.sm,
                paddingVertical: 4,
                backgroundColor: colors.surfaceSoft,
                borderWidth: 1,
                borderColor: colors.border
              }}
            >
              <Text style={{ color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' }} selectable>
                {badgeLabel}
              </Text>
            </View>
          ) : null}
        </View>
        {subtitle ? (
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            {subtitle}
          </Text>
        ) : null}
        {detail ? (
          <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
            {detail}
          </Text>
        ) : null}
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          {item.barcode ? `Barcode: ${item.barcode}` : 'No barcode'}
        </Text>
      </View>
    </Pressable>
  );
}
