import { Pressable, Text, View } from 'react-native';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { BoxEntity } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

interface BoxListRowProps {
  box: BoxEntity;
  itemCount?: number;
  onPress: () => void;
}

export function BoxListRow({ box, itemCount, onPress }: BoxListRowProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open location ${box.name}`}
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
      {box.photoUri ? (
        <StoredPhotoImage
          photoUri={box.photoUri}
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
        <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
          {box.name}
        </Text>
        <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
          Barcode: {box.barcode}
        </Text>
      </View>

      {typeof itemCount === 'number' ? (
        <View
          style={{
            borderRadius: radii.pill,
            backgroundColor: colors.surfaceMuted,
            minWidth: 36,
            height: 36,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: spacing.sm
          }}
        >
          <Text style={{ fontSize: typography.caption.fontSize, color: colors.text, fontVariant: ['tabular-nums'] }} selectable>
            {itemCount}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}
