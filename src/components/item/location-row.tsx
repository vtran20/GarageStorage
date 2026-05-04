import { Pressable, Text, View } from 'react-native';
import { ItemLocationWithBox } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

interface LocationRowProps {
  location: ItemLocationWithBox;
  canMakePrimary: boolean;
  canRemove: boolean;
  onOpenBox: () => void;
  onMakePrimary: () => void;
  onRemove: () => void;
}

export function LocationRow({
  location,
  canMakePrimary,
  canRemove,
  onOpenBox,
  onMakePrimary,
  onRemove
}: LocationRowProps) {
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radii.md,
        backgroundColor: colors.surface,
        padding: spacing.md,
        gap: spacing.sm
      }}
    >
      <Pressable
        onPress={onOpenBox}
        accessibilityRole="button"
        accessibilityLabel={`Open location ${location.box.name}`}
        style={({ pressed }) => ({
          opacity: pressed ? 0.75 : 1,
          gap: spacing.xxs
        })}
      >
        <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
          {location.box.name} ({location.box.barcode})
        </Text>
      </Pressable>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {location.isPrimary ? (
          <View
            style={{
              borderRadius: radii.pill,
              backgroundColor: colors.selectionTint,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xxs
            }}
          >
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: typography.caption.fontSize }} selectable>
              Primary
            </Text>
          </View>
        ) : null}

        {canMakePrimary ? (
          <Pressable
            onPress={onMakePrimary}
            accessibilityRole="button"
            accessibilityLabel={`Set ${location.box.name} as primary location`}
            style={({ pressed }) => ({
              borderRadius: radii.pill,
              borderWidth: 1,
              borderColor: colors.border,
              backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSoft,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xxs
            })}
          >
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: typography.caption.fontSize }} selectable>
              Make Primary
            </Text>
          </Pressable>
        ) : null}

        {canRemove ? (
          <Pressable
            onPress={onRemove}
            accessibilityRole="button"
            accessibilityLabel={`Remove location ${location.box.name}`}
            style={({ pressed }) => ({
              borderRadius: radii.pill,
              borderWidth: 1,
              borderColor: colors.dangerBorder,
              backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSoft,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xxs
            })}
          >
            <Text style={{ color: colors.danger, fontWeight: '700', fontSize: typography.caption.fontSize }} selectable>
              Remove
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}
