import { ReactNode } from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { colors, radii, shadows, spacing } from '@/theme';

interface ElevatedCardProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export function ElevatedCard({ children, style }: ElevatedCardProps) {
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderRadius: radii.lg,
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.md,
          boxShadow: shadows.card,
          gap: spacing.sm
        },
        style
      ]}
    >
      {children}
    </View>
  );
}
