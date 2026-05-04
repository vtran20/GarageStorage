import { Alert, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, radii } from '@/theme';

interface HeaderHelpButtonProps {
  title: string;
  message: string;
}

export function HeaderHelpButton({ title, message }: HeaderHelpButtonProps) {
  return (
    <Pressable
      onPress={() => Alert.alert(title, message)}
      accessibilityRole="button"
      accessibilityLabel={`Help for ${title}`}
      style={({ pressed }) => ({
        width: 34,
        height: 34,
        borderRadius: radii.pill,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: pressed ? colors.surfacePressed : colors.surface,
        alignItems: 'center',
        justifyContent: 'center'
      })}
    >
      <Ionicons name="help-circle-outline" size={18} color={colors.text} />
    </Pressable>
  );
}
