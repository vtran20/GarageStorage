import { Modal, Pressable, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActionButton } from '@/components/action-button';
import { colors, radii, spacing, typography } from '@/theme';

interface CreateItemModalProps {
  visible: boolean;
  barcode: string;
  isFoodMode: boolean;
  quickItemName: string;
  working: boolean;
  onQuickItemNameChange: (value: string) => void;
  onCreate: () => void;
  onCancel: () => void;
}

export function CreateItemModal({
  visible,
  barcode,
  isFoodMode,
  quickItemName,
  working,
  onQuickItemNameChange,
  onCreate,
  onCancel
}: CreateItemModalProps) {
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
              Item not found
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
            {isFoodMode
              ? `Create food item with barcode: ${barcode}`
              : `Create item with barcode: ${barcode}`}
          </Text>

          <TextInput
            value={quickItemName}
            onChangeText={onQuickItemNameChange}
            placeholder="Enter item name"
            placeholderTextColor={colors.textMuted}
            returnKeyType="done"
            onSubmitEditing={() => {
              if (!working) {
                onCreate();
              }
            }}
            style={{
              minHeight: 48,
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radii.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              fontSize: typography.body.fontSize,
              backgroundColor: colors.surface,
              color: colors.text
            }}
          />

          <ActionButton
            label={working ? 'Creating...' : isFoodMode ? 'Create Food Item' : 'Create Item'}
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
