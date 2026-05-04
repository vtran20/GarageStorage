import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import { BarcodeScannerPanel } from '@/components/barcode-scanner-panel';
import { colors, radii, spacing, typography } from '@/theme';

interface BarcodeInputProps {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  placeholder?: string;
}

export function BarcodeInput({
  label,
  value,
  onChangeText,
  placeholder = 'Scan or type barcode'
}: BarcodeInputProps) {
  const [scannerOpen, setScannerOpen] = useState(false);

  return (
    <View style={{ gap: spacing.xs }}>
      <Text style={{ fontSize: typography.bodySmall.fontSize, fontWeight: '700', color: colors.text }} selectable>
        {label}
      </Text>

      <View
        style={{
          minHeight: 50,
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radii.md,
          paddingHorizontal: spacing.md,
          backgroundColor: colors.surface,
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing.sm
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          autoCapitalize="characters"
          placeholderTextColor={colors.textMuted}
          style={{
            flex: 1,
            fontSize: typography.body.fontSize,
            color: colors.text,
            paddingVertical: spacing.sm
          }}
        />

        <Pressable
          onPress={() => {
            setScannerOpen((prev) => !prev);
          }}
          accessibilityRole="button"
          accessibilityLabel={scannerOpen ? 'Close barcode scanner' : 'Open barcode scanner'}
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
          <Ionicons name="barcode-outline" size={18} color={colors.text} />
        </Pressable>
      </View>

      {scannerOpen ? (
        <BarcodeScannerPanel
          title="Scan Barcode"
          helpMessage="Center the barcode and keep the phone steady. Barcode value will fill this field automatically."
          active
          height={230}
          onScanned={(barcode) => {
            onChangeText(barcode);
            setScannerOpen(false);
          }}
        />
      ) : null}
    </View>
  );
}

