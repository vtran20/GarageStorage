import { fireEvent, render, screen } from '@testing-library/react-native';
import { LabeledInput } from '@/components/forms/labeled-input';

describe('LabeledInput', () => {
  it('calls submit handler when keyboard return is pressed', () => {
    const onSubmitEditing = jest.fn();

    render(
      <LabeledInput
        label="Barcode"
        value="123"
        onChangeText={() => undefined}
        onSubmitEditing={onSubmitEditing}
        returnKeyType="search"
      />
    );

    fireEvent(screen.getByDisplayValue('123'), 'submitEditing', {
      nativeEvent: { text: '123' }
    });

    expect(onSubmitEditing).toHaveBeenCalledTimes(1);
  });
});
