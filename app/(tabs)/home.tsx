import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { QuickStartSheet } from '@/components/onboarding/quick-start-sheet';
import { ScreenContainer } from '@/components/screen-container';
import { QuickActionTile } from '@/components/ui/quick-action-tile';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { APP_ROUTES } from '@/navigation/routes';
import { getQuickStartDismissed, setQuickStartDismissed } from '@/repositories/settings-repository';
import { spacing } from '@/theme';

export default function HomeTabScreen() {
  const [showQuickStart, setShowQuickStart] = useState(false);

  useEffect(() => {
    void (async () => {
      const dismissed = await getQuickStartDismissed();
      setShowQuickStart(!dismissed);
    })();
  }, []);

  return (
    <ScreenContainer withTabPadding>
      <SectionHeading
        title="GarageStorage"
        right={<HeaderHelpButton title={PAGE_HELP.home.title} message={PAGE_HELP.home.message} />}
      />

      <View style={{ gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <QuickActionTile
            title="Scan Item"
            icon="qr-code-outline"
            onPress={() => router.push(APP_ROUTES.scan({ mode: 'item' }))}
            accent="lavender"
          />
          <QuickActionTile
            title="Scan Location"
            icon="cube-outline"
            onPress={() => router.push(APP_ROUTES.scan({ mode: 'box' }))}
            accent="sky"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <QuickActionTile
            title="Find"
            icon="search-outline"
            onPress={() => router.push(APP_ROUTES.tabs.find)}
            accent="rose"
          />
          <QuickActionTile
            title="Items"
            icon="list-outline"
            onPress={() => router.push(APP_ROUTES.items({ view: 'items' }))}
            accent="lavender"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <QuickActionTile
            title="Add Item"
            icon="add-circle-outline"
            onPress={() => router.push(APP_ROUTES.itemEdit())}
            accent="sky"
          />
          <QuickActionTile
            title="Add Location"
            icon="add-circle-outline"
            onPress={() => router.push(APP_ROUTES.boxEdit())}
            accent="rose"
          />
        </View>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <QuickActionTile
            title="Food"
            icon="restaurant-outline"
            onPress={() => router.push(APP_ROUTES.food)}
            accent="lavender"
          />
          <QuickActionTile
            title="Settings"
            icon="settings-outline"
            onPress={() => router.push(APP_ROUTES.settings)}
            accent="sky"
          />
        </View>
      </View>

      <QuickStartSheet
        visible={showQuickStart}
        onDismiss={() => {
          void (async () => {
            await setQuickStartDismissed(true);
            setShowQuickStart(false);
          })();
        }}
        onOpenGuide={() => {
          void (async () => {
            await setQuickStartDismissed(true);
            setShowQuickStart(false);
            router.push(APP_ROUTES.help);
          })();
        }}
      />
    </ScreenContainer>
  );
}
