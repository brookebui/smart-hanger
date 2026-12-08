import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentWeather } from '../../current-weather';
import { useGarmentDetails } from '../../garment-details';
import { Action } from '../../outfit-controls';
import { OutfitPicker } from '../../outfit-picker';
import { isSameOutfit, useOutfitPlan } from '../../outfit-plan';
import { recommendations, today, type DressCode, type OutfitRecommendation } from '../../smart-hanger';
import { colors, layout } from '../../theme';
import { wardrobe } from '../../wardrobe';

const pairingNotes: Record<string, string> = {
  A: 'The tailored blazer adds structure, while the white Oxford and grey trousers keep the palette simple.',
  B: 'Black trousers and brown loafers dress up the soft cream knit.',
  C: 'The blue shirt and navy chinos coordinate, and sneakers keep the look relaxed for the fair.',
  D: 'The warm knit works with structured chinos and casual sneakers.',
  E: 'The blue shirt brings color to black trousers, and brown loafers give the look a dressier finish.',
  F: 'The white Oxford brightens the dark tailored pieces for a formal look.',
  G: 'Brown loafers warm up the cool tones of the tailored blazer and trousers.',
};

function describePairing(items: string[]) {
  const pieces = items.map((id) => wardrobe[id]);
  const layer = pieces.find((piece) => piece.category === 'Layers');
  const top = pieces.find((piece) => piece.category === 'Tops');
  const bottom = pieces.find((piece) => piece.category === 'Bottoms');
  const shoes = pieces.find((piece) => piece.category === 'Shoes');

  if (layer && top) {
    return `Wear the ${layer.name.toLowerCase()} over the ${top.name.toLowerCase()} for an easy layer you can take off indoors.`;
  }
  if (bottom && shoes) {
    const finish = shoes.name === wardrobe.loafers.name ? 'a dressier finish' : 'a casual finish for walking the fair';
    return `Pair the ${bottom.name.toLowerCase()} with the ${shoes.name.toLowerCase()} for ${finish}.`;
  }
  if (top && bottom) {
    return `Use the ${top.name.toLowerCase()} and ${bottom.name.toLowerCase()} as the base of your outfit for the fair.`;
  }
  return undefined;
}

function goBack() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function OutfitDetails() {
  const { review } = useOutfitPlan();
  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <View style={[layout.page, styles.topBar]}>
        <Pressable accessibilityRole="button" onPress={goBack} style={styles.back}>
          <Ionicons name="chevron-back" size={20} color={colors.blue} />
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
      </View>
      {review ? <Review outfit={review.outfit} dressCode={review.dressCode} /> : (
        <Text style={[layout.page, layout.supporting]}>Choose an outfit to see its details.</Text>
      )}
    </SafeAreaView>
  );
}

function Review({ outfit: original, dressCode }: { outfit: OutfitRecommendation; dressCode: DressCode }) {
  const openGarment = useGarmentDetails();
  const [outfit, setOutfit] = useState(original);
  const [draft, setDraft] = useState<string[]>();
  const { chosen, choose, flash, getFlashStatus, planStatus, planError, saving, reloadPlan } = useOutfitPlan();
  const status = getFlashStatus(outfit);
  const { current: weather, status: weatherStatus } = useCurrentWeather();
  const coldWeather = weatherStatus === 'ready' && weather && weather.feelsLike < 50;
  const layer = outfit.items.map((id) => wardrobe[id]).find((item) => item.category === 'Layers');
  const saved = isSameOutfit(chosen, outfit);
  const recommendation = recommendations[dressCode].find((entry) => isSameOutfit(entry, outfit));
  const pairingNote = (recommendation && pairingNotes[recommendation.id]) || describePairing(outfit.items);

  function applyChanges() {
    if (draft?.length !== 3) return;
    const edited = { ...original, items: draft };
    setOutfit(isSameOutfit(original, edited) ? original : { ...edited, hangerId: undefined });
    setDraft(undefined);
  }

  return (
    <>
      <ScrollView style={styles.scroll} contentContainerStyle={[layout.page, styles.content]}>
        <View style={styles.heading}>
          <View style={styles.event}>
            <Ionicons name="calendar-outline" size={15} color={colors.muted} />
            <Text style={styles.eventText}>{today.event.name} · {today.event.time}</Text>
          </View>
          <View style={styles.titleRow}>
            <Text accessibilityRole="header" style={layout.heading}>{outfit.name}</Text>
            <Text style={styles.dressCode}>{dressCode}</Text>
          </View>
        </View>

        <View style={styles.garments}>
          {outfit.items.map((id) => (
            <Pressable
              key={id}
              accessibilityRole="button"
              accessibilityHint="Opens garment details"
              onPress={() => openGarment(id)}
              style={({ pressed }) => [styles.garment, pressed && styles.pressed]}
            >
              <View style={styles.photoFrame}>
                <Image source={wardrobe[id].image} resizeMode="contain" style={styles.photo} />
                <Ionicons name="chevron-forward" size={14} color={colors.muted} style={styles.garmentChevron} />
              </View>
              <Text style={styles.garmentName}>{wardrobe[id].name}</Text>
              <Text style={styles.garmentNote}>{wardrobe[id].detail}</Text>
            </Pressable>
          ))}
        </View>

        {(pairingNote || coldWeather) && (
          <View style={styles.card}>
            {pairingNote && (
              <View style={styles.infoRow}>
                <Ionicons name="sparkles-outline" size={20} color={colors.blue} />
                <View style={styles.infoCopy}>
                  <Text accessibilityRole="header" style={styles.sectionTitle}>Why it works</Text>
                  <Text style={styles.supporting}>{pairingNote}</Text>
                </View>
              </View>
            )}
            {coldWeather && (
              <View style={styles.infoRow}>
                <Ionicons name="thermometer-outline" size={20} color={colors.blue} />
                <Text style={[styles.supporting, styles.infoCopy]}>
                  Feels like {weather.feelsLike}°F · {layer ? 'Bring your layer for the trip.' : 'Consider adding an outer layer.'}
                </Text>
              </View>
            )}
          </View>
        )}

        <View style={[styles.card, outfit.hangerId && styles.hanger]}>
          <View style={styles.infoRow}>
            <Ionicons name="bulb-outline" size={20} color={colors.blue} />
            <View style={styles.infoCopy}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>{outfit.hangerId ? 'Find a piece' : 'Hanger light unavailable'}</Text>
              {outfit.hangerId && <Text style={styles.supporting}>Each piece has its own hanger. Look for the light on {outfit.hangerId}.</Text>}
            </View>
          </View>
          {outfit.hangerId && (
            <Action
              label={status?.pending ? 'Sending signal…' : 'Light up a hanger'}
              disabled={status?.pending}
              onPress={() => void flash(outfit)}
            />
          )}
          {status && !status.pending && <Text accessibilityLiveRegion="polite" style={styles.supporting}>{status.message}</Text>}
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={[layout.page, styles.footerContent]}>
          {planError && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{planError}</Text>}
          {saved && (
            <View style={styles.saved}>
              <Ionicons name="checkmark-circle" size={17} color="#14683C" />
              <Text accessibilityLiveRegion="polite" style={styles.savedText}>Saved to Plan</Text>
            </View>
          )}
          <View style={styles.actions}>
            <Action label="Edit outfit" secondary disabled={saving} onPress={() => setDraft(outfit.items)} />
            {saved && <Action label="View Plan" onPress={() => router.navigate('/plan')} />}
            {planStatus === 'error' && <Action label="Try again" onPress={reloadPlan} />}
            {!saved && planStatus !== 'error' && (
              <Action
                label={saving ? 'Saving…' : planStatus === 'loading' ? 'Loading plan…' : 'Confirm outfit'}
                disabled={saving || planStatus === 'loading'}
                onPress={() => void choose(outfit, dressCode)}
              />
            )}
          </View>
        </View>
      </View>

      <OutfitPicker
        visible={Boolean(draft)}
        title="Edit outfit"
        items={draft ?? []}
        submitLabel="Apply changes"
        onChange={setDraft}
        onCancel={() => setDraft(undefined)}
        onApply={applyChanges}
      />
    </>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingTop: 4, paddingBottom: 0 },
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 4 },
  backLabel: { color: colors.blue, fontSize: 15, fontWeight: '700' },
  scroll: { flex: 1 },
  content: { gap: 12, paddingTop: 0, paddingBottom: 14 },
  heading: { gap: 4 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eventText: { flexShrink: 1, color: colors.muted, fontSize: 13, lineHeight: 18 },
  titleRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', columnGap: 10, rowGap: 4 },
  dressCode: {
    color: '#0054AA', backgroundColor: colors.paleBlue, borderRadius: 14, overflow: 'hidden',
    paddingHorizontal: 9, paddingVertical: 5, fontSize: 12, fontWeight: '700',
  },
  garments: { flexDirection: 'row', gap: 7 },
  garment: { flex: 1, minWidth: 0, gap: 4, backgroundColor: colors.surface, borderRadius: 16, padding: 7 },
  pressed: { opacity: 0.7 },
  garmentChevron: { position: 'absolute', top: 0, right: 0 },
  photoFrame: { height: 88, alignItems: 'center', justifyContent: 'center' },
  photo: { width: '100%', maxWidth: 104, height: '100%' },
  garmentName: { color: colors.ink, fontSize: 12, lineHeight: 16, fontWeight: '700' },
  garmentNote: { color: colors.muted, fontSize: 11, lineHeight: 15 },
  card: { backgroundColor: colors.surface, borderRadius: 20, padding: 14, gap: 10 },
  hanger: { backgroundColor: colors.paleBlue },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  infoCopy: { flex: 1, gap: 2 },
  sectionTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  supporting: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  footer: { backgroundColor: colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.neutral },
  footerContent: { gap: 8, paddingTop: 10, paddingBottom: 10 },
  saved: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  savedText: { color: '#14683C', fontSize: 13, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8 },
});
