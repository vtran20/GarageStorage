import { Text, TextInput, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';

interface LabeledInputProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
  multiline?: boolean;
  keyboardType?: 'default' | 'numeric' | 'email-address' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'default' | 'done' | 'go' | 'next' | 'search' | 'send';
  blurOnSubmit?: boolean;
  onSubmitEditing?: () => void;
}

export function LabeledInput({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  returnKeyType = 'done',
  blurOnSubmit,
  onSubmitEditing
}: LabeledInputProps) {
  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={{ fontSize: typography.bodySmall.fontSize, fontWeight: '700', color: colors.text }} selectable>
        {label}
      </Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        returnKeyType={returnKeyType}
        blurOnSubmit={blurOnSubmit}
        onSubmitEditing={onSubmitEditing}
        placeholderTextColor={colors.textMuted}
        style={{
          minHeight: multiline ? 98 : 50,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          paddingVertical: spacing.sm,
          fontSize: typography.body.fontSize,
          color: colors.text,
          backgroundColor: colors.surface
        }}
      />
    </View>
  );
}
