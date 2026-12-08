import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useGarmentDetails } from '../garment-details';
import { Action } from '../outfit-controls';
import { useOutfitPlan } from '../outfit-plan';
import { colors, layout } from '../theme';
import { wardrobe } from '../wardrobe';

function GarmentStrip({ items, compact = false }: { items: string[]; compact?: boolean }) {
  const openGarment = useGarmentDetails();
  return (
    <View style={styles.garments}>
      {items.map((id) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={wardrobe[id].name}
          accessibilityHint="Opens garment details"
          onPress={() => openGarment(id)}
          style={({ pressed }) => [styles.garmentFrame, compact && styles.compactGarment, pressed && styles.garmentPressed]}
        >
          <Image source={wardrobe[id].image} style={styles.garmentPhoto} />
        </Pressable>
      ))}
    </View>
  );
}

function EmptySection({ icon, message }: { icon: 'calendar-outline' | 'time-outline'; message: string }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Ionicons name={icon} size={21} color={colors.blue} />
      </View>
      <Text style={styles.emptyText}>{message}</Text>
    </View>
  );
}

export default function Plan() {
  const { plan, planStatus, planError, saving, reloadPlan, markWorn, flash, getFlashStatus } = useOutfitPlan();
  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page} showsVerticalScrollIndicator={false}>
        <Text accessibilityRole="header" style={layout.heading}>Plan</Text>
        {planStatus === 'loading' && <Text accessibilityLiveRegion="polite" style={layout.supporting}>Loading your plan…</Text>}
        {planError && (
          <View style={styles.card}>
            <Text accessibilityLiveRegion="polite" style={layout.supporting}>{planError}</Text>
            {planStatus === 'error' && <Action label="Try again" onPress={reloadPlan} />}
          </View>
        )}

        {planStatus === 'ready' && (
          <>
            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Planned</Text>
              {plan.planned.length === 0 && <EmptySection icon="calendar-outline" message="Confirm an outfit to add it here." />}
              {plan.planned.map((entry) => {
                const { event, outfit, dressCode } = entry;
                const flashStatus = getFlashStatus(outfit);
                return (
                  <View key={event.id} style={styles.card}>
                    <View style={styles.cardHeading}>
                      <Text accessibilityRole="header" style={styles.eventName}>{event.name}</Text>
                      <Text style={styles.dressCode}>{dressCode}</Text>
                    </View>
                    <View style={styles.metaRow}>
                      <Ionicons name="calendar-outline" size={15} color={colors.muted} />
                      <Text style={styles.meta}>{event.date} · {event.time} · {event.location}</Text>
                    </View>
                    <GarmentStrip items={outfit.items} />
                    <View style={styles.actions}>
                      {outfit.hangerId && (
                        <Action
                          label={flashStatus?.pending ? 'Finding…' : 'Find a piece'}
                          secondary
                          disabled={flashStatus?.pending}
                          onPress={() => void flash(outfit)}
                        />
                      )}
                      <Action label="Mark as worn" disabled={saving} onPress={() => void markWorn(entry)} />
                    </View>
                    {flashStatus && !flashStatus.pending && (
                      <Text accessibilityLiveRegion="polite" style={styles.status}>{flashStatus.message}</Text>
                    )}
                    {!outfit.hangerId && <Text style={styles.status}>Hanger light unavailable</Text>}
                  </View>
                );
              })}
            </View>

            <View style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>Worn history</Text>
              {plan.history.length === 0 && <EmptySection icon="time-outline" message="Outfits you mark as worn appear here." />}
              {plan.history.map(({ event, outfit, dressCode, wornAt }) => (
                <View key={`${event.id}-${wornAt}`} style={styles.historyCard}>
                  <View style={styles.cardHeading}>
                    <Text accessibilityRole="header" style={styles.historyName}>{event.name}</Text>
                    <Text style={styles.historyDate}>{new Date(wornAt).toLocaleDateString(undefined, {
                      month: 'short', day: 'numeric', year: 'numeric',
                    })}</Text>
                  </View>
                  <View style={styles.historyDetails}>
                    <GarmentStrip items={outfit.items} compact />
                    <Text style={styles.dressCode}>{dressCode}</Text>
                  </View>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  section: { gap: 10 },
  sectionTitle: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 16, gap: 12 },
  cardHeading: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 10, rowGap: 6 },
  eventName: { color: colors.ink, fontSize: 22, fontWeight: '800', flexShrink: 1 },
  dressCode: {
    color: '#0054AA', backgroundColor: colors.paleBlue, borderRadius: 14, overflow: 'hidden',
    paddingHorizontal: 9, paddingVertical: 5, fontSize: 12, fontWeight: '700',
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { flexShrink: 1, color: colors.muted, fontSize: 13, lineHeight: 18 },
  garments: { flexDirection: 'row', gap: 6 },
  garmentFrame: {
    flex: 1, maxHeight: 140, aspectRatio: 0.9, borderRadius: 14,
    overflow: 'hidden', backgroundColor: colors.neutral,
  },
  garmentPressed: { opacity: 0.7 },
  compactGarment: { flex: 0, width: 50, aspectRatio: 1, borderRadius: 9 },
  garmentPhoto: { width: '100%', height: '100%' },
  actions: { flexDirection: 'row', gap: 8 },
  status: { color: colors.muted, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  empty: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, backgroundColor: colors.surface, borderRadius: 20 },
  emptyIcon: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.paleBlue, alignItems: 'center', justifyContent: 'center' },
  emptyText: { flex: 1, color: colors.muted, fontSize: 14, lineHeight: 20 },
  historyCard: { backgroundColor: colors.surface, borderRadius: 20, padding: 14, gap: 10 },
  historyName: { color: colors.ink, fontSize: 16, fontWeight: '800', flexShrink: 1 },
  historyDate: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  historyDetails: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
});
