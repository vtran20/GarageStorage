import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { colors, radii, shadows, spacing, typography } from '@/theme';

type IconName = keyof typeof Ionicons.glyphMap;

interface QuickActionTileProps {
  title: string;
  subtitle?: string;
  icon: IconName;
  onPress: () => void;
  accent?: 'lavender' | 'sky' | 'rose';
}

const accentMap = {
  lavender: colors.accentLavender,
  sky: colors.accentSky,
  rose: colors.accentRose
} as const;

export function QuickActionTile({ title, subtitle, icon, onPress, accent = 'lavender' }: QuickActionTileProps) {
  const hasSubtitle = Boolean(subtitle);
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={hasSubtitle ? `${title}. ${subtitle}` : title}
      style={({ pressed }) => ({
        flex: 1,
        minHeight: hasSubtitle ? 104 : 86,
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        padding: spacing.sm,
        gap: spacing.xs,
        opacity: pressed ? 0.8 : 1,
        boxShadow: shadows.soft
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radii.pill,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: accentMap[accent]
        }}
      >
        <Ionicons name={icon} size={18} color={colors.text} />
      </View>
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
        {title}
      </Text>
      {hasSubtitle ? (
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          {subtitle}
        </Text>
      ) : null}
    </Pressable>
  );
}
