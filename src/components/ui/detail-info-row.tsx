import { Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

interface DetailInfoRowProps {
  label: string;
  value: string;
}

export function DetailInfoRow({ label, value }: DetailInfoRowProps) {
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: spacing.md
      }}
    >
      <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
        {label}
      </Text>
      <Text
        style={{
          color: colors.text,
          fontSize: typography.bodySmall.fontSize,
          fontWeight: '700',
          textAlign: 'right',
          flex: 1
        }}
        selectable
      >
        {value}
      </Text>
    </View>
  );
}
