import { Ionicons } from '@expo/vector-icons';
import { Alert, Pressable, Text, View } from 'react-native';
import { ActionButton } from '@/components/action-button';
import { StoredPhotoImage } from '@/components/stored-photo-image';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { colors, radii, spacing, typography } from '@/theme';
import { captureImageWithCamera, pickImageFromLibrary } from '@/services/image-service';

interface PhotoFieldProps {
  label: string;
  photoUri: string | null;
  onChange: (uri: string | null) => void;
}

export function PhotoField({ label, photoUri, onChange }: PhotoFieldProps) {
  const handlePick = async () => {
    try {
      const uri = await pickImageFromLibrary();
      if (uri) {
        onChange(uri);
      }
    } catch (error) {
      Alert.alert('Image error', error instanceof Error ? error.message : 'Unable to pick image.');
    }
  };

  const handleCapture = async () => {
    try {
      const uri = await captureImageWithCamera();
      if (uri) {
        onChange(uri);
      }
    } catch (error) {
      Alert.alert('Camera error', error instanceof Error ? error.message : 'Unable to capture image.');
    }
  };

  return (
    <ElevatedCard style={{ gap: spacing.md }}>
      <Text style={{ fontSize: typography.bodySmall.fontSize, fontWeight: '700', color: colors.text }} selectable>
        {label}
      </Text>

      {photoUri ? (
        <StoredPhotoImage
          photoUri={photoUri}
          fallbackText="No photo"
          style={{
            width: '100%',
            height: 200,
            borderRadius: radii.lg,
            backgroundColor: colors.surfaceMuted
          }}
        />
      ) : (
        <View
          style={{
            height: 180,
            borderRadius: radii.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surfaceSoft,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.md,
            paddingHorizontal: spacing.md
          }}
        >
          <Text style={{ color: colors.textMuted }} selectable>
            No photo selected
          </Text>

          <View style={{ flexDirection: 'row', gap: spacing.lg }}>
            <Pressable
              onPress={() => {
                void handlePick();
              }}
              accessibilityRole="button"
              accessibilityLabel="Choose photo from library"
              style={({ pressed }) => ({
                width: 72,
                height: 72,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: pressed ? colors.surfacePressed : colors.surface,
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <Ionicons name="images-outline" size={34} color={colors.text} />
            </Pressable>

            <Pressable
              onPress={() => {
                void handleCapture();
              }}
              accessibilityRole="button"
              accessibilityLabel="Take photo with camera"
              style={({ pressed }) => ({
                width: 72,
                height: 72,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: pressed ? colors.surfacePressed : colors.surface,
                alignItems: 'center',
                justifyContent: 'center'
              })}
            >
              <Ionicons name="camera-outline" size={34} color={colors.text} />
            </Pressable>
          </View>
        </View>
      )}

      <View style={{ gap: spacing.sm }}>
        {photoUri ? (
          <ActionButton
            label="Remove Photo"
            iconName="trash-outline"
            onPress={() => onChange(null)}
            variant="danger"
          />
        ) : null}
      </View>
    </ElevatedCard>
  );
}
