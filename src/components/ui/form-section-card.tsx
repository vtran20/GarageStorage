import { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { colors, spacing, typography } from '@/theme';

interface FormSectionCardProps {
  title: string;
  helpMessage?: string;
  children: ReactNode;
}

export function FormSectionCard({ title, helpMessage, children }: FormSectionCardProps) {
  return (
    <ElevatedCard style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: spacing.xs }}>
        <Text style={{ color: colors.text, fontSize: typography.h3.fontSize, fontWeight: '800' }} selectable>
          {title}
        </Text>
        {helpMessage ? <HeaderHelpButton title={title} message={helpMessage} /> : null}
      </View>
      {children}
    </ElevatedCard>
  );
}
