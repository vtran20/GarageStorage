import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { GlobalFooter } from '@/components/navigation/global-footer';
import { useAppBootstrap } from '@/hooks/use-app-bootstrap';
import { colors, radii, spacing, typography } from '@/theme';

export default function RootLayout() {
  const { loading, error, retry } = useAppBootstrap();

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.background,
          gap: spacing.md
        }}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ color: colors.textMuted, fontSize: typography.body.fontSize }} selectable>
          Preparing local storage...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: colors.background,
          alignItems: 'center',
          justifyContent: 'center',
          padding: spacing.xl,
          gap: spacing.md
        }}
      >
        <Text style={{ fontSize: typography.h2.fontSize, fontWeight: '800', color: colors.text }} selectable>
          Unable to Start
        </Text>
        <Text style={{ color: colors.textMuted, textAlign: 'center', lineHeight: 22 }} selectable>
          {error}
        </Text>
        <Pressable
          onPress={() => {
            void retry();
          }}
          style={({ pressed }) => ({
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.md,
            borderRadius: radii.pill,
            backgroundColor: pressed ? colors.primaryPressed : colors.primary
          })}
        >
          <Text style={{ color: colors.onPrimary, fontWeight: '700' }} selectable>
            Retry
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          contentStyle: { backgroundColor: colors.background },
          headerShadowVisible: false
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="food/[itemId]" options={{ title: 'Food Item' }} />
        <Stack.Screen name="items/[itemId]" options={{ title: 'Item Detail' }} />
        <Stack.Screen name="items/edit" options={{ title: 'Add / Edit Item' }} />
        <Stack.Screen name="boxes/[boxId]" options={{ title: 'Location Detail' }} />
        <Stack.Screen name="boxes/edit" options={{ title: 'Add / Edit Location' }} />
        <Stack.Screen name="settings" options={{ title: 'Settings & Backup' }} />
        <Stack.Screen name="help" options={{ title: 'How to Use' }} />
      </Stack>
      <GlobalFooter />
    </View>
  );
}
