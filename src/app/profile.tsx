import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from '../outfit-controls';
import { useOutfitPlan } from '../outfit-plan';
import { colors, layout, slateGradient } from '../theme';
import { wardrobe } from '../wardrobe';
import { weatherLocation } from '../weather';

export default function Profile() {
  const { plan, planStatus } = useOutfitPlan();
  const [calendarConnected, setCalendarConnected] = useState(true);
  const [calendarExpanded, setCalendarExpanded] = useState(false);
  const [signedIn, setSignedIn] = useState(true);

  if (!signedIn) {
    return (
      <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
        <ScrollView contentContainerStyle={layout.page}>
          <Text accessibilityRole="header" style={layout.heading}>Profile</Text>
          <View style={[styles.card, styles.signedOut]}>
            <Text accessibilityLiveRegion="polite" style={styles.accountName}>You’re logged out</Text>
            <Action label="Log back in as Taylor" onPress={() => setSignedIn(true)} />
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" style={layout.heading}>Profile</Text>

        <LinearGradient {...slateGradient} style={styles.overview}>
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text accessible={false} style={styles.avatarEmoji}>🐶</Text>
            </View>
            <View style={styles.fill}>
              <Text accessibilityRole="header" style={[styles.accountName, styles.overviewName]}>Taylor</Text>
              <Text style={[layout.supporting, styles.overviewLocation]}>{weatherLocation.name}</Text>
            </View>
          </View>
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{Object.keys(wardrobe).length}</Text>
              <Text style={styles.supporting}>Closet items</Text>
            </View>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{planStatus === 'ready' ? plan.history.length : '—'}</Text>
              <Text style={styles.supporting}>Outfits worn</Text>
            </View>
          </View>
        </LinearGradient>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Connections</Text>
          <View style={styles.card}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: calendarExpanded }}
              accessibilityLabel={`Google Calendar, ${calendarConnected ? 'Connected in demo' : 'Disconnected'}`}
              onPress={() => setCalendarExpanded((expanded) => !expanded)}
              style={({ pressed }) => [styles.row, styles.calendarRow, pressed && styles.pressed]}
            >
              <View style={styles.logoFrame}>
                <Image source={require('../../assets/google-calendar.png')} resizeMode="contain" style={styles.logo} />
              </View>
              <View style={styles.fill}>
                <Text style={styles.rowTitle}>Google Calendar</Text>
                <Text style={calendarConnected ? styles.connected : styles.supporting}>
                  {calendarConnected ? 'Connected' : 'Disconnected'}
                </Text>
              </View>
              <Ionicons name={calendarExpanded ? 'chevron-up' : 'chevron-down'} size={17} color={colors.muted} />
            </Pressable>
            {calendarExpanded && (
              <View style={styles.connectionDetails}>
                <Text style={styles.supporting}>Demo connection. Outfits uses a sample event.</Text>
                <Action
                  label={calendarConnected ? 'Disconnect' : 'Connect Google Calendar'}
                  secondary={calendarConnected}
                  onPress={() => setCalendarConnected((connected) => !connected)}
                />
              </View>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>App details</Text>
          <View style={styles.card}>
            <View style={styles.preference}>
              <Ionicons name="partly-sunny-outline" size={20} color={colors.blue} />
              <View style={styles.fill}>
                <Text style={styles.rowTitle}>Weather location</Text>
                <Text style={styles.supporting}>{weatherLocation.name} · Fahrenheit</Text>
              </View>
            </View>
            <View style={[styles.preference, styles.divider]}>
              <Ionicons name="phone-portrait-outline" size={20} color={colors.blue} />
              <View style={styles.fill}>
                <Text style={styles.rowTitle}>Outfit history</Text>
                <Text style={styles.supporting}>Saved on this device</Text>
              </View>
            </View>
          </View>
        </View>

        <Action label="Log out" onPress={() => {
          setCalendarExpanded(false);
          setSignedIn(false);
        }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  overview: { borderRadius: 24, padding: 16, gap: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fill: { flex: 1, gap: 3 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  avatarEmoji: { fontSize: 28 },
  accountName: { color: colors.ink, fontSize: 21, fontWeight: '800' },
  overviewName: { color: colors.surface },
  overviewLocation: { color: colors.surface },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, backgroundColor: colors.surface, borderRadius: 16, padding: 12, gap: 3 },
  statValue: { color: colors.ink, fontSize: 24, fontWeight: '800' },
  section: { gap: 9 },
  sectionTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: 20 },
  calendarRow: { padding: 14, minHeight: 72 },
  logoFrame: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 34, height: 34 },
  rowTitle: { color: colors.ink, fontSize: 16, fontWeight: '700' },
  connected: { color: '#14683C', fontSize: 13, lineHeight: 18, fontWeight: '700' },
  supporting: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  signedOut: { padding: 16, gap: 12 },
  connectionDetails: { gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  preference: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.neutral },
  pressed: { opacity: 0.7 },
});
