import { Pressable, Text, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii, shadows, spacing, typography } from '@/theme';

interface HelpFabProps {
  onPress: () => void;
  style?: ViewStyle;
}

export function HelpFab({ onPress, style }: HelpFabProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel="Open how-to guide"
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        borderRadius: radii.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.surfacePressed : colors.surface,
        boxShadow: shadows.soft,
        ...style
      })}
    >
      <Ionicons name="help-circle-outline" size={18} color={colors.text} />
      <Text style={{ color: colors.text, fontSize: typography.caption.fontSize, fontWeight: '700' }} selectable>
        How to Use
      </Text>
    </Pressable>
  );
}
