import * as FileSystem from 'expo-file-system/legacy';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { createId } from '@/utils/id';

const PHOTO_DIRECTORY = 'photos/';
const MAX_PHOTO_EDGE = 1024;
const PHOTO_JPEG_QUALITY = 0.7;

interface PhotoDimensions {
  width?: number | null;
  height?: number | null;
}

function getDocumentDirectory(): string {
  if (!FileSystem.documentDirectory) {
    throw new Error('Photo storage is unavailable on this device.');
  }

  return FileSystem.documentDirectory;
}

function getPhotoDirectoryUri(): string {
  return `${getDocumentDirectory()}${PHOTO_DIRECTORY}`;
}

export function getStoredPhotoDirectoryUri(): string {
  return getPhotoDirectoryUri();
}

function getStoredPhotoDestination(photoPath: string): string {
  return `${getDocumentDirectory()}${photoPath}`;
}

export function isStoredPhotoPath(photoUri: string | null | undefined): boolean {
  return typeof photoUri === 'string'
    && photoUri.startsWith(PHOTO_DIRECTORY)
    && !photoUri.includes('..')
    && !photoUri.includes('//');
}

export function resolveStoredPhotoUri(photoUri: string | null | undefined): string | null {
  if (!photoUri) {
    return null;
  }

  if (isStoredPhotoPath(photoUri)) {
    return getStoredPhotoDestination(photoUri);
  }

  return photoUri;
}

function getResizeActions(dimensions?: PhotoDimensions): ImageManipulator.Action[] {
  const width = dimensions?.width ?? 0;
  const height = dimensions?.height ?? 0;

  if (width > 0 && height > 0) {
    if (width <= MAX_PHOTO_EDGE && height <= MAX_PHOTO_EDGE) {
      return [];
    }

    return width >= height
      ? [{ resize: { width: MAX_PHOTO_EDGE } }]
      : [{ resize: { height: MAX_PHOTO_EDGE } }];
  }

  return [{ resize: { width: MAX_PHOTO_EDGE } }];
}

async function deleteTemporarySourcePhoto(sourceUri: string, optimizedUri: string): Promise<void> {
  if (!FileSystem.cacheDirectory || !sourceUri.startsWith(FileSystem.cacheDirectory) || sourceUri === optimizedUri) {
    return;
  }

  await FileSystem.deleteAsync(sourceUri, { idempotent: true });
}

export async function storeOptimizedPhotoFromUri(sourceUri: string, dimensions?: PhotoDimensions): Promise<string> {
  const photoPath = `${PHOTO_DIRECTORY}${createId('photo')}.jpg`;
  const destinationUri = getStoredPhotoDestination(photoPath);

  await FileSystem.makeDirectoryAsync(getPhotoDirectoryUri(), { intermediates: true });

  const optimized = await ImageManipulator.manipulateAsync(
    sourceUri,
    getResizeActions(dimensions),
    {
      compress: PHOTO_JPEG_QUALITY,
      format: ImageManipulator.SaveFormat.JPEG
    }
  );

  await FileSystem.moveAsync({
    from: optimized.uri,
    to: destinationUri
  });

  await deleteTemporarySourcePhoto(sourceUri, optimized.uri);

  return photoPath;
}

export async function deleteStoredPhoto(photoUri: string | null | undefined): Promise<void> {
  if (!photoUri || !isStoredPhotoPath(photoUri)) {
    return;
  }

  await FileSystem.deleteAsync(getStoredPhotoDestination(photoUri), { idempotent: true });
}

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

  const asset = result.assets[0];
  if (!asset?.uri) {
    return null;
  }

  return storeOptimizedPhotoFromUri(asset.uri, {
    width: asset.width,
    height: asset.height
  });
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

  const asset = result.assets[0];
  if (!asset?.uri) {
    return null;
  }

  return storeOptimizedPhotoFromUri(asset.uri, {
    width: asset.width,
    height: asset.height
  });
}
