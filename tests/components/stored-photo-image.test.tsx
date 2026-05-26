jest.mock('expo-file-system/legacy', () => ({
  documentDirectory: 'file://documents/'
}));

import { Image } from 'react-native';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { StoredPhotoImage } from '@/components/stored-photo-image';

describe('StoredPhotoImage', () => {
  it('resolves app-owned photo paths before rendering', () => {
    const view = render(
      <StoredPhotoImage
        photoUri="photos/item.jpg"
        accessibilityLabel="Item photo"
        style={{ width: 56, height: 56 }}
      />
    );

    expect(view.UNSAFE_getByType(Image).props.source).toEqual({
      uri: 'file://documents/photos/item.jpg'
    });
  });

  it('renders fallback content when the stored image fails to load', () => {
    const view = render(
      <StoredPhotoImage
        photoUri="photos/missing.jpg"
        accessibilityLabel="Item photo"
        fallbackText="No photo"
        style={{ width: 56, height: 56 }}
      />
    );

    fireEvent(view.UNSAFE_getByType(Image), 'error', {});

    expect(screen.getByText('No photo')).toBeTruthy();
  });
});
