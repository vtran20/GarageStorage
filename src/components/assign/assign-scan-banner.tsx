import { Pressable, Text, View } from 'react-native';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { colors, radii, spacing, typography } from '@/theme';

interface AssignScanBannerProps {
  itemName: string;
  itemBarcode: string | null;
  itemPhotoUri?: string | null;
  onClear: () => void;
}

export function AssignScanBanner({ itemName, itemBarcode, itemPhotoUri = null, onClear }: AssignScanBannerProps) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.success,
        borderRadius: radii.lg,
        backgroundColor: '#EAF8F0',
        padding: spacing.md,
        gap: spacing.xs
      }}
    >
      <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
        {itemPhotoUri ? (
          <StoredPhotoImage
            photoUri={itemPhotoUri}
            fallbackText="No photo"
            style={{
              width: 54,
              height: 54,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: colors.surface
            }}
          />
        ) : null}
        <View style={{ flex: 1, gap: spacing.xxs }}>
          <Text style={{ color: colors.success, fontWeight: '900', fontSize: typography.body.fontSize }} selectable>
            Item scanned and found
          </Text>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: typography.bodySmall.fontSize }} selectable>
            {itemName}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
            {itemBarcode ?? 'No barcode'}
          </Text>
        </View>
      </View>

      <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
        Now scan a location barcode to assign this item to that location.
      </Text>

      <Pressable
        onPress={onClear}
        accessibilityRole="button"
        accessibilityLabel="Clear selected item"
        style={({ pressed }) => ({
          alignSelf: 'flex-start',
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.xs,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.pill,
          backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSoft
        })}
      >
        <Text style={{ color: colors.text, fontWeight: '700', fontSize: typography.caption.fontSize }} selectable>
          Clear Item
        </Text>
      </Pressable>
    </View>
  );
}
