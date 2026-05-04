import { Ionicons } from '@expo/vector-icons';
import { Modal, Pressable, Text, View } from 'react-native';
import { ActionButton } from '@/components/action-button';
import { colors, radii, spacing, typography } from '@/theme';

interface QuickStartSheetProps {
  visible: boolean;
  onDismiss: () => void;
  onOpenGuide: () => void;
}

const steps = [
  {
    title: '1. Scan Item',
    description: 'Scan an item barcode to instantly find where it is stored.'
  },
  {
    title: '2. Scan Location',
    description: 'Scan a location barcode to see everything inside that location.'
  },
  {
    title: '3. Assign in 2 scans',
    description: 'Use Assign mode: scan item first, then scan location to save it.'
  }
];

export function QuickStartSheet({ visible, onDismiss, onOpenGuide }: QuickStartSheetProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onDismiss}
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
            <Text style={{ color: colors.text, fontSize: typography.h3.fontSize, fontWeight: '800' }} selectable>
              Quick Start
            </Text>
            <Pressable
              onPress={onDismiss}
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
            This guide appears once. You can always reopen it from the Help button.
          </Text>

          <View style={{ gap: spacing.sm }}>
            {steps.map((step) => (
              <View
                key={step.title}
                style={{
                  borderRadius: radii.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceSoft,
                  padding: spacing.md,
                  gap: spacing.xxs
                }}
              >
                <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.bodySmall.fontSize }} selectable>
                  {step.title}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                  {step.description}
                </Text>
              </View>
            ))}
          </View>

          <ActionButton
            label="Open Full Guide"
            iconName="help-circle-outline"
            onPress={onOpenGuide}
            variant="secondary"
          />
          <ActionButton
            label="Got It"
            iconName="checkmark-outline"
            onPress={onDismiss}
          />
        </View>
      </View>
    </Modal>
  );
}
