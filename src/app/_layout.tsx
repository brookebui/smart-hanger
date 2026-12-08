import Ionicons from '@expo/vector-icons/Ionicons';
import { DefaultTheme, Tabs, ThemeProvider } from 'expo-router';
import { PlatformPressable } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CurrentWeatherProvider } from '../current-weather';
import { GarmentDetailsProvider } from '../garment-details';
import { OutfitPlanProvider } from '../outfit-plan';
import { colors } from '../theme';

const tabs = [
  { name: '(outfits)', label: 'Outfits', icon: 'layers-outline' },
  { name: 'closet', label: 'Closet', icon: 'shirt-outline' },
  { name: 'plan', label: 'Plan', icon: 'calendar-outline' },
  { name: 'profile', label: 'Profile', icon: 'person-circle-outline' },
] as const;

const navigationTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.surface, card: colors.surface },
};

export default function Layout() {
  const { bottom, left, right } = useSafeAreaInsets();
  return (
    <CurrentWeatherProvider>
      <OutfitPlanProvider>
        <GarmentDetailsProvider>
          <ThemeProvider value={navigationTheme}>
            <View style={styles.navigationSurface}>
              <StatusBar style="dark" />
              <Tabs screenOptions={{
                headerShown: false,
                sceneStyle: { backgroundColor: colors.background },
                tabBarActiveTintColor: colors.blue,
                tabBarInactiveTintColor: colors.ink,
                tabBarActiveBackgroundColor: colors.paleBlue,
                tabBarInactiveBackgroundColor: colors.surface,
                tabBarLabelPosition: 'below-icon',
                tabBarLabelStyle: { fontSize: 11, lineHeight: 16, fontWeight: '700' },
                tabBarButton: ({ style, ...props }) => (
                  <PlatformPressable
                    {...props}
                    style={[style, { flex: 1, borderRadius: 999, justifyContent: 'center', padding: 0 }]}
                  />
                ),
                tabBarStyle: {
                  height: 68,
                  paddingTop: 5,
                  paddingBottom: 5,
                  paddingHorizontal: 6,
                  marginHorizontal: Math.max(left, right) + 16,
                  marginBottom: Math.max(bottom, 8),
                  borderRadius: 32,
                  borderWidth: 1,
                  borderTopWidth: 1,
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
            </View>
          </ThemeProvider>
        </GarmentDetailsProvider>
      </OutfitPlanProvider>
    </CurrentWeatherProvider>
  );
}

const styles = StyleSheet.create({
  navigationSurface: { flex: 1, backgroundColor: colors.surface },
});
