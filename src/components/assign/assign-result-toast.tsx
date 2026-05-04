import { Text, View } from 'react-native';
import { ActionButton } from '@/components/action-button';
import { colors, radii, spacing, typography } from '@/theme';

interface AssignResultToastProps {
  itemName: string;
  boxName: string;
  alreadyAssigned?: boolean;
  onUndo: () => void;
}

export function AssignResultToast({ itemName, boxName, alreadyAssigned = false, onUndo }: AssignResultToastProps) {
  const message = alreadyAssigned
    ? `${itemName} was already assigned to ${boxName}.`
    : `${itemName} is now stored in ${boxName}.`;

  return (
    <View
      style={{
        borderRadius: radii.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
        padding: spacing.md,
        gap: spacing.sm
      }}
    >
      <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
        {alreadyAssigned ? 'Already assigned' : 'Assigned successfully'}
      </Text>
      <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
        {message}
      </Text>
      <ActionButton
        label={alreadyAssigned ? 'Remove' : 'Undo'}
        iconName={alreadyAssigned ? 'close-circle-outline' : 'arrow-undo-outline'}
        onPress={onUndo}
        variant="secondary"
      />
    </View>
  );
}
