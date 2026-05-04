import { Tabs } from 'expo-router';
import { colors } from '@/theme';

interface TabConfig {
  name: string;
  title: string;
}

const tabs: TabConfig[] = [
  { name: 'home', title: 'Home' },
  { name: 'scan', title: 'Scan' },
  { name: 'find', title: 'Find' },
  { name: 'items', title: 'Items' },
  { name: 'food', title: 'Food' }
];

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          display: 'none'
        },
        sceneStyle: {
          backgroundColor: colors.background
        }
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title
          }}
        />
      ))}
    </Tabs>
  );
}
