import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActionButton } from '@/components/action-button';
import { colors, radii, spacing, typography } from '@/theme';

interface CreateLocationModalProps {
  visible: boolean;
  barcode: string;
  working: boolean;
  onCreate: () => void;
  onCancel: () => void;
}

export function CreateLocationModal({
  visible,
  barcode,
  working,
  onCreate,
  onCancel
}: CreateLocationModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onCancel}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(12, 18, 35, 0.42)',
          justifyContent: 'center',
          padding: spacing.lg
        }}
      >
        <View
          style={{
            borderRadius: radii.xl,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
            padding: spacing.lg,
            gap: spacing.md
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontSize: typography.h3.fontSize, fontWeight: '900' }} selectable>
              Location not found
            </Text>
            <Pressable
              onPress={onCancel}
              accessibilityRole="button"
              accessibilityLabel="Close popup"
              style={({ pressed }) => ({
                width: 34,
                height: 34,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: pressed ? colors.surfacePressed : colors.surfaceSoft,
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <Ionicons name="close" size={18} color={colors.text} />
            </Pressable>
          </View>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Scanned location barcode: {barcode}
          </Text>
          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Create a quick location now and assign this item immediately. You can rename the location later.
          </Text>

          <ActionButton
            label={working ? 'Creating...' : 'Create Location'}
            iconName="add-circle-outline"
            onPress={onCreate}
            disabled={working}
          />
          <ActionButton
            label="Cancel"
            iconName="close-outline"
            onPress={onCancel}
            variant="secondary"
            disabled={working}
          />
        </View>
      </View>
    </Modal>
  );
}
