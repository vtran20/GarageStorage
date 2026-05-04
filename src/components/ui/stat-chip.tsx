import { Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';

interface StatChipProps {
  label: string;
  value: string;
  tone?: 'default' | 'warning' | 'danger';
}

interface TonePalette {
  background: string;
  border: string;
  label: string;
  value: string;
}

const toneMap: Record<NonNullable<StatChipProps['tone']>, TonePalette> = {
  default: {
    background: colors.surfaceMuted,
    border: colors.border,
    label: colors.textMuted,
    value: colors.text
  },
  warning: {
    background: '#FFF8EE',
    border: '#F0DAB7',
    label: colors.warning,
    value: colors.text
  },
  danger: {
    background: '#FFF1F3',
    border: colors.dangerBorder,
    label: colors.danger,
    value: colors.text
  }
};

export function StatChip({ label, value, tone = 'default' }: StatChipProps) {
  const palette = toneMap[tone];

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.background,
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: palette.border,
        paddingVertical: spacing.sm,
        paddingHorizontal: spacing.md,
        gap: spacing.xxs
      }}
    >
      <Text style={{ color: palette.label, fontSize: typography.caption.fontSize }} selectable>
        {label}
      </Text>
      <Text style={{ color: palette.value, fontWeight: '800', fontSize: typography.bodySmall.fontSize }} selectable>
        {value}
      </Text>
    </View>
  );
}
