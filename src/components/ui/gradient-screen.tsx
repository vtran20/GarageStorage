import { ReactNode } from 'react';
import { View } from 'react-native';
import { colors } from '@/theme';

interface GradientScreenProps {
  children: ReactNode;
}

export function GradientScreen({ children }: GradientScreenProps) {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: 260,
          height: 260,
          borderRadius: 140,
          backgroundColor: colors.accentLavender,
          opacity: 0.28,
          top: -80,
          right: -80
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: 220,
          height: 220,
          borderRadius: 120,
          backgroundColor: colors.accentSky,
          opacity: 0.25,
          top: 180,
          left: -100
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          width: 180,
          height: 180,
          borderRadius: 90,
          backgroundColor: colors.accentRose,
          opacity: 0.18,
          bottom: 90,
          right: -50
        }}
      />
      {children}
    </View>
  );
}
