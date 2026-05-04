import { Pressable, Text, View } from 'react-native';
import { ItemSearchResult } from '@/types/entities';
import { colors, radii, spacing, typography } from '@/theme';

interface SearchResultCardProps {
  result: ItemSearchResult;
  onPress: () => void;
}

export function SearchResultCard({ result, onPress }: SearchResultCardProps) {
  const otherLocations = Math.max(0, result.locationCount - (result.box ? 1 : 0));

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open item ${result.item.name}`}
      style={({ pressed }) => ({
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        padding: spacing.md,
        opacity: pressed ? 0.8 : 1,
        gap: spacing.xs
      })}
    >
      <Text style={{ fontSize: typography.body.fontSize, fontWeight: '800', color: colors.text }} selectable>
        {result.item.name}
      </Text>

      {result.isFood ? (
        <View
          style={{
            alignSelf: 'flex-start',
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xxs,
            borderRadius: radii.pill,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surfaceSoft
          }}
        >
          <Text style={{ color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' }} selectable>
            Food
          </Text>
        </View>
      ) : null}

      <Text style={{ color: colors.textMuted }} selectable>
        {result.box ? `Stored in ${result.box.name} (${result.box.barcode})` : 'No location assigned'}
      </Text>

      {otherLocations > 0 ? (
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          +{otherLocations} other location{otherLocations > 1 ? 's' : ''}
        </Text>
      ) : null}

      {result.tags.length ? (
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          Tags: {result.tags.join(', ')}
        </Text>
      ) : null}
    </Pressable>
  );
}
