import { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

interface SectionHeadingProps {
  title: string;
  subtitle?: string;
  right?: ReactNode;
}

export function SectionHeading({ title, subtitle, right }: SectionHeadingProps) {
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs }}>
        <Text style={{ color: colors.text, fontSize: typography.h2.fontSize, fontWeight: '800' }} selectable>
          {title}
        </Text>
        {right}
      </View>
      {subtitle ? (
        <Text style={{ color: colors.textMuted, fontSize: typography.body.fontSize }} selectable>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}
