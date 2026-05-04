import { Pressable, Text } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';

interface PillChipProps {
  label: string;
  active?: boolean;
  onPress?: () => void;
}

export function PillChip({ label, active = false, onPress }: PillChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityState={active ? { selected: true } : undefined}
      accessibilityLabel={label}
      style={({ pressed }) => ({
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: active ? colors.primary : colors.border,
        backgroundColor: active ? colors.primary : colors.surface,
        paddingVertical: spacing.xs,
        paddingHorizontal: spacing.md,
        opacity: pressed ? 0.78 : 1
      })}
    >
      <Text
        style={{
          color: active ? colors.onPrimary : colors.text,
          fontSize: typography.bodySmall.fontSize,
          fontWeight: '700'
        }}
        selectable
      >
        {label}
      </Text>
    </Pressable>
  );
}
