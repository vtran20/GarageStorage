import { Modal, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ActionButton } from '@/components/action-button';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { AssignSelectedItem } from '@/hooks/use-assign-scan-session';
import { colors, radii, spacing, typography } from '@/theme';

interface ItemReadyModalProps {
  visible: boolean;
  selectedItem: AssignSelectedItem | null;
  onClose: () => void;
}

export function ItemReadyModal({ visible, selectedItem, onClose }: ItemReadyModalProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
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
            borderColor: colors.success,
            backgroundColor: '#EAF8F0',
            padding: spacing.lg,
            gap: spacing.md
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.success, fontSize: typography.h3.fontSize, fontWeight: '900' }} selectable>
              Item found
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close popup"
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
              <Ionicons name="close" size={18} color={colors.text} />
            </Pressable>
          </View>

          {selectedItem ? (
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
              {selectedItem.photoUri ? (
                <StoredPhotoImage
                  photoUri={selectedItem.photoUri}
                  fallbackText="No photo"
                  style={{
                    width: 62,
                    height: 62,
                    borderRadius: radii.md,
                    borderWidth: 1,
                    borderColor: colors.border,
                    backgroundColor: colors.surface
                  }}
                />
              ) : null}
              <View style={{ flex: 1, gap: spacing.xxs }}>
                <Text style={{ color: colors.text, fontSize: typography.body.fontSize, fontWeight: '800' }} selectable>
                  {selectedItem.name}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
                  {selectedItem.barcode ?? 'No barcode'}
                </Text>
              </View>
            </View>
          ) : null}

          {selectedItem?.locations.length ? (
            <View style={{ gap: spacing.xs }}>
              <Text style={{ color: colors.text, fontSize: typography.bodySmall.fontSize, fontWeight: '700' }} selectable>
                Current locations
              </Text>
              {selectedItem.locations.slice(0, 3).map((location) => (
                <Text
                  key={`${location.boxId}-${location.barcode}`}
                  style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }}
                  selectable
                >
                  {location.isPrimary ? 'Primary • ' : ''}{location.name} ({location.barcode})
                </Text>
              ))}
              {selectedItem.locations.length > 3 ? (
                <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
                  +{selectedItem.locations.length - 3} more location(s)
                </Text>
              ) : null}
            </View>
          ) : (
            <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
              No location assigned yet.
            </Text>
          )}

          <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
            Scan a location barcode now to assign this item.
          </Text>

          <ActionButton
            label="OK"
            iconName="checkmark-outline"
            onPress={onClose}
          />
        </View>
      </View>
    </Modal>
  );
}
