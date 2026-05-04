import { ReactNode } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { Pressable, Text, View } from 'react-native';
import { colors, radii, shadows, spacing, typography } from '@/theme';

interface ActionButtonProps {
  label: string;
  description?: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: ReactNode;
  iconName?: IconName;
  disabled?: boolean;
}

type IconName = keyof typeof Ionicons.glyphMap;

export function ActionButton({
  label,
  description: _description,
  onPress,
  variant = 'primary',
  icon,
  iconName,
  disabled = false
}: ActionButtonProps) {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const textColor = isPrimary || isDanger ? colors.onPrimary : colors.text;
  const iconNode = icon ?? (iconName ? <Ionicons name={iconName} size={18} color={textColor} /> : null);

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => ({
        backgroundColor: isPrimary
          ? (pressed ? colors.primaryPressed : colors.primary)
          : isDanger
            ? (pressed ? colors.dangerPressed : colors.danger)
            : (pressed ? colors.surfacePressed : colors.surface),
        borderRadius: radii.pill,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderWidth: isPrimary ? 0 : 1,
        borderColor: isDanger ? colors.dangerBorder : colors.border,
        opacity: disabled ? 0.5 : 1,
        gap: 0,
        boxShadow: isPrimary ? shadows.soft : undefined
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {iconNode}
        <Text
          style={{
            color: textColor,
            fontSize: typography.body.fontSize,
            fontWeight: '800'
          }}
          selectable
        >
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
