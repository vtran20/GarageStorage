import { Ionicons } from '@expo/vector-icons';
import { router, usePathname } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_ROUTES } from '@/navigation/routes';
import { colors, radii, shadows, spacing, typography } from '@/theme';

type FooterKey = (typeof TAB_ROUTES)[number]['key'];
type IconName = keyof typeof Ionicons.glyphMap;

const iconMap: Record<FooterKey, { icon: IconName; activeIcon: IconName; label: string }> = {
  home: { icon: 'home-outline', activeIcon: 'home', label: 'Home' },
  scan: { icon: 'qr-code-outline', activeIcon: 'qr-code', label: 'Scan' },
  find: { icon: 'search-outline', activeIcon: 'search', label: 'Find' },
  items: { icon: 'list-outline', activeIcon: 'list', label: 'Items' },
  food: { icon: 'restaurant-outline', activeIcon: 'restaurant', label: 'Food' }
};

function getActiveTab(pathname: string): FooterKey | null {
  const match = TAB_ROUTES.find((tab) => pathname === tab.path || pathname.startsWith(`${tab.path}/`));
  return match?.key ?? null;
}

export function GlobalFooter() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  const active = getActiveTab(pathname);
  const bottomOffset = Math.max(insets.bottom, spacing.xs);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        paddingHorizontal: spacing.md,
        paddingBottom: bottomOffset
      }}
    >
      <View
        style={{
          borderRadius: radii.xl,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.tabBackground,
          boxShadow: shadows.tab,
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          paddingVertical: spacing.xs,
          paddingHorizontal: spacing.xs
        }}
      >
        {TAB_ROUTES.map((tab) => {
          const meta = iconMap[tab.key];
          const focused = active === tab.key;

          return (
            <Pressable
              key={tab.key}
              onPress={() => router.replace(tab.path)}
              accessibilityRole="button"
              accessibilityLabel={`${meta.label} tab`}
              style={({ pressed }) => ({
                flex: 1,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                minHeight: 52,
                borderRadius: radii.lg,
                opacity: pressed ? 0.72 : 1
              })}
            >
              <Ionicons
                name={focused ? meta.activeIcon : meta.icon}
                size={20}
                color={focused ? colors.primary : colors.tabInactive}
              />
              <Text
                style={{
                  fontSize: typography.caption.fontSize,
                  fontWeight: '700',
                  color: focused ? colors.primary : colors.tabInactive
                }}
              >
                {meta.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
