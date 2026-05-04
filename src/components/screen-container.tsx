import { ReactNode } from 'react';
import { ScrollView, StyleProp, View, ViewStyle } from 'react-native';
import { GradientScreen } from '@/components/ui/gradient-screen';
import { spacing } from '@/theme';

interface ScreenContainerProps {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  scrollable?: boolean;
  withTabPadding?: boolean;
  withFooterPadding?: boolean;
}

export function ScreenContainer({
  children,
  contentContainerStyle,
  scrollable = true,
  withTabPadding = false,
  withFooterPadding = true
}: ScreenContainerProps) {
  const shouldPadForFooter = withTabPadding || withFooterPadding;

  const baseContentStyle: StyleProp<ViewStyle> = [
    {
      padding: spacing.md,
      gap: spacing.md,
      paddingBottom: shouldPadForFooter ? 104 : spacing.lg
    },
    contentContainerStyle
  ];

  if (!scrollable) {
    return (
      <GradientScreen>
        <View style={baseContentStyle}>{children}</View>
      </GradientScreen>
    );
  }

  return (
    <GradientScreen>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        style={{ flex: 1 }}
        contentContainerStyle={baseContentStyle}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    </GradientScreen>
  );
}
