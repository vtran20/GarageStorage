import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { ActionButton } from '@/components/action-button';
import { HeaderHelpButton } from '@/components/navigation/header-help-button';
import { ScreenContainer } from '@/components/screen-container';
import { ElevatedCard } from '@/components/ui/elevated-card';
import { SectionHeading } from '@/components/ui/section-heading';
import { PAGE_HELP } from '@/content/page-help';
import { APP_ROUTES } from '@/navigation/routes';
import { colors, spacing, typography } from '@/theme';

const usageSteps = [
  {
    title: 'Find an item fast',
    body: 'Go to Scan -> Find Item, scan barcode, and open the highlighted storage location.'
  },
  {
    title: 'See location contents',
    body: 'Go to Scan -> Find Location, scan the location barcode, and review all items inside.'
  },
  {
    title: 'Assign item to a location',
    body: 'Go to Scan -> Assign, scan item first, then scan location. The item can live in multiple locations.'
  },
  {
    title: 'No barcode?',
    body: 'Use Find to search by name or tags.'
  },
  {
    title: 'Track food expiry',
    body: 'Open Food from Home to review expired and expiring items, then update quantity with quick actions.'
  }
];

export default function HelpScreen() {
  return (
    <ScreenContainer>
      <SectionHeading
        title="How to Use GarageStorage"
        right={<HeaderHelpButton title={PAGE_HELP.help.title} message={PAGE_HELP.help.message} />}
      />

      <View style={{ gap: spacing.sm }}>
        {usageSteps.map((step) => (
          <ElevatedCard key={step.title}>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: typography.body.fontSize }} selectable>
              {step.title}
            </Text>
            <Text style={{ color: colors.textMuted, fontSize: typography.bodySmall.fontSize }} selectable>
              {step.body}
            </Text>
          </ElevatedCard>
        ))}
      </View>

      <ActionButton
        label="Scan Item"
        iconName="qr-code-outline"
        onPress={() => router.replace('/scan?mode=item')}
      />
      <ActionButton
        label="Assign"
        iconName="link-outline"
        onPress={() => router.replace('/scan?mode=assign')}
      />
      <ActionButton
        label="Find"
        iconName="search-outline"
        onPress={() => router.replace(APP_ROUTES.tabs.find)}
        variant="secondary"
      />
      <ActionButton
        label="Food"
        iconName="restaurant-outline"
        onPress={() => router.replace(APP_ROUTES.food)}
        variant="secondary"
      />
    </ScreenContainer>
  );
}
