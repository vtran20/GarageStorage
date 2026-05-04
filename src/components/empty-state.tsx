import { Text } from 'react-native';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { colors, spacing, typography } from '@/theme';

interface EmptyStateProps {
  title: string;
  message: string;
}

export function EmptyState({ title, message }: EmptyStateProps) {
  return (
    <ElevatedCard style={{ backgroundColor: colors.surfaceSoft, gap: spacing.xs }}>
      <Text style={{ fontSize: typography.h3.fontSize, fontWeight: '800', color: colors.text }} selectable>
        {title}
      </Text>
      <Text style={{ fontSize: typography.bodySmall.fontSize, color: colors.textMuted, lineHeight: 21 }} selectable>
        {message}
      </Text>
    </ElevatedCard>
  );
}
