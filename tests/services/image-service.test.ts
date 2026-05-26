jest.mock('expo-image-picker', () => ({
  launchImageLibraryAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn()
}));

jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file://documents/',
  cacheDirectory: 'file://cache/',
  EncodingType: { UTF8: 'utf8', Base64: 'base64' },
  makeDirectoryAsync: jest.fn(async () => undefined),
  moveAsync: jest.fn(async () => undefined),
  deleteAsync: jest.fn(async () => undefined)
}));

jest.mock('@/utils/id', () => ({
  createId: jest.fn(() => 'photo_123')
}));

import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system/legacy';
import {
  deleteStoredPhoto,
  pickImageFromLibrary,
  resolveStoredPhotoUri,
  storeOptimizedPhotoFromUri
} from '@/services/image-service';

type ImagePickerMock = jest.Mocked<typeof ImagePicker>;
type FileSystemMock = jest.Mocked<typeof FileSystem>;
type ImageManipulatorMock = jest.Mocked<typeof ImageManipulator>;

describe('image-service', () => {
  const mockedImagePicker = ImagePicker as ImagePickerMock;
  const mockedFileSystem = FileSystem as unknown as FileSystemMock;
  const mockedImageManipulator = ImageManipulator as ImageManipulatorMock;

  beforeEach(() => {
    jest.clearAllMocks();
    mockedFileSystem.makeDirectoryAsync.mockResolvedValue(undefined);
    mockedFileSystem.moveAsync.mockResolvedValue(undefined);
    mockedFileSystem.deleteAsync.mockResolvedValue(undefined);
    mockedImageManipulator.manipulateAsync.mockResolvedValue({
      uri: 'file://cache/optimized.jpg',
      width: 1024,
      height: 683
    });
  });

  it('stores a picked image as one optimized app-owned photo path', async () => {
    mockedImagePicker.launchImageLibraryAsync.mockResolvedValueOnce({
      canceled: false,
      assets: [{ uri: 'file://cache/original.jpg', width: 3000, height: 2000 }]
    } as Awaited<ReturnType<typeof ImagePicker.launchImageLibraryAsync>>);

    const photoPath = await pickImageFromLibrary();

    expect(photoPath).toBe('photos/photo_123.jpg');
    expect(mockedImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://cache/original.jpg',
      [{ resize: { width: 1024 } }],
      { compress: 0.7, format: 'jpeg' }
    );
    expect(mockedFileSystem.makeDirectoryAsync).toHaveBeenCalledWith('file://documents/photos/', {
      intermediates: true
    });
    expect(mockedFileSystem.moveAsync).toHaveBeenCalledWith({
      from: 'file://cache/optimized.jpg',
      to: 'file://documents/photos/photo_123.jpg'
    });
    expect(mockedFileSystem.deleteAsync).toHaveBeenCalledWith('file://cache/original.jpg', {
      idempotent: true
    });
    expect(resolveStoredPhotoUri(photoPath)).toBe('file://documents/photos/photo_123.jpg');
  });

  it('uses height as the resize limit for portrait photos', async () => {
    await storeOptimizedPhotoFromUri('file://cache/portrait.jpg', { width: 900, height: 2000 });

    expect(mockedImageManipulator.manipulateAsync).toHaveBeenCalledWith(
      'file://cache/portrait.jpg',
      [{ resize: { height: 1024 } }],
      { compress: 0.7, format: 'jpeg' }
    );
  });

  it('deletes only app-owned stored photos', async () => {
    await deleteStoredPhoto('photos/photo_123.jpg');
    await deleteStoredPhoto('file://external/original.jpg');

    expect(mockedFileSystem.deleteAsync).toHaveBeenCalledTimes(1);
    expect(mockedFileSystem.deleteAsync).toHaveBeenCalledWith('file://documents/photos/photo_123.jpg', {
      idempotent: true
    });
  });
});
