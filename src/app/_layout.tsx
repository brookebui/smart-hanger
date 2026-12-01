import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { OutfitPlanProvider } from '../outfit-plan';
import { colors } from '../theme';

const tabs = [
  { name: 'index', label: 'Outfits', icon: 'layers-outline' },
  { name: 'closet', label: 'Closet', icon: 'shirt-outline' },
  { name: 'plan', label: 'Plan', icon: 'calendar-outline' },
  { name: 'profile', label: 'Profile', icon: 'person-circle-outline' },
] as const;

export default function Layout() {
  const { bottom } = useSafeAreaInsets();
  return (
    <OutfitPlanProvider>
      <StatusBar style="dark" />
      <Tabs screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colors.background },
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: colors.ink,
        tabBarActiveBackgroundColor: colors.paleBlue,
        tabBarLabelPosition: 'below-icon',
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        tabBarItemStyle: { borderRadius: 24, paddingVertical: 3 },
        tabBarStyle: {
          height: 64 + bottom,
          paddingTop: 5,
          paddingBottom: Math.max(bottom, 6),
          paddingHorizontal: 8,
          marginHorizontal: 16,
          marginBottom: 6,
          borderRadius: 32,
          borderWidth: 1,
          borderColor: '#E3E6ED',
          backgroundColor: colors.surface,
        },
      }}>
        {tabs.map(({ name, label, icon }) => (
          <Tabs.Screen key={name} name={name} options={{
            title: label,
            tabBarIcon: ({ focused }) => <Ionicons name={icon} size={23} color={focused ? colors.blue : colors.ink} />,
          }} />
        ))}
      </Tabs>
    </OutfitPlanProvider>
  );
}
