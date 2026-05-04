import { Pressable, Text } from 'react-native';
import { colors, spacing, typography } from '@/theme';

interface HeaderActionButtonProps {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}

export function HeaderActionButton({ label, onPress, disabled = false }: HeaderActionButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        opacity: disabled ? 0.45 : pressed ? 0.7 : 1
      })}
    >
      <Text
        style={{
          color: colors.primary,
          fontWeight: '800',
          fontSize: typography.bodySmall.fontSize
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

