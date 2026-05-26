import { useEffect, useState } from 'react';
import { Image, ImageProps, Text, View } from 'react-native';
import { colors, typography } from '@/theme';
import { resolveStoredPhotoUri } from '@/services/image-service';

interface StoredPhotoImageProps extends Omit<ImageProps, 'source'> {
  photoUri: string | null;
  fallbackText?: string;
}

export function StoredPhotoImage({ photoUri, fallbackText, onError, style, ...props }: StoredPhotoImageProps) {
  const [failedToLoad, setFailedToLoad] = useState(false);
  const resolvedUri = resolveStoredPhotoUri(photoUri);

  useEffect(() => {
    setFailedToLoad(false);
  }, [photoUri]);

  if (!resolvedUri || failedToLoad) {
    if (!fallbackText) {
      return null;
    }

    return (
      <View
        accessibilityLabel={props.accessibilityLabel}
        style={[
          style,
          {
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: colors.surfaceMuted
          }
        ]}
      >
        <Text style={{ color: colors.textMuted, fontSize: typography.caption.fontSize }} selectable>
          {fallbackText}
        </Text>
      </View>
    );
  }

  return (
    <Image
      {...props}
      style={style}
      source={{ uri: resolvedUri }}
      onError={(event) => {
        setFailedToLoad(true);
        onError?.(event);
      }}
    />
  );
}
