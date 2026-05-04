import * as ImagePicker from 'expo-image-picker';

export async function pickImageFromLibrary(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    aspect: [4, 3]
  });

  if (result.canceled || !result.assets.length) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}

export async function captureImageWithCamera(): Promise<string | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new Error('Camera permission is required to take a photo.');
  }

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    aspect: [4, 3]
  });

  if (result.canceled || !result.assets.length) {
    return null;
  }

  return result.assets[0]?.uri ?? null;
}
