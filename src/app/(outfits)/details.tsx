import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentWeather } from '../../current-weather';
import { Action } from '../../outfit-controls';
import { OutfitPicker } from '../../outfit-picker';
import { isSameOutfit, useOutfitPlan } from '../../outfit-plan';
import { recommendations, today, type DressCode, type OutfitRecommendation } from '../../smart-hanger';
import { colors, layout } from '../../theme';
import { wardrobe } from '../../wardrobe';

const pairingNotes: Record<string, string> = {
  A: 'The navy blazer adds structure for the career fair. The white Oxford and grey trousers keep the palette simple.',
  B: 'The cream sweater gives the outfit a softer look. Black trousers and brown loafers dress up the knit for the career fair.',
  C: 'The blue shirt and navy chinos create a coordinated base. White sneakers keep the look relaxed and comfortable for walking the fair.',
  D: 'The cream sweater adds warmth, navy chinos give the knit some structure, and white sneakers keep the combination casual.',
  E: 'The blue shirt adds color to the black trousers, while brown loafers bring a dressier finish to the smart casual look.',
  F: 'The white Oxford brightens the navy blazer and black trousers. The tailored pieces give the outfit a formal look for the fair.',
  G: 'The navy blazer and grey trousers give the outfit a tailored shape. Brown loafers add a warm tone to the cool-colored separates.',
};

const garmentNotes: Record<string, string> = {
  'grey-crewneck': 'A soft, neutral knit for a chilly day.',
  'olive-overshirt': 'A relaxed layer that adds muted color.',
  'black-jeans': 'A dark denim base with a casual finish.',
  'wide-leg-khakis': 'A light neutral with a relaxed silhouette.',
  'denim-jacket': 'A casual outer layer with a structured shape.',
  'rust-cardigan': 'A warm knit that adds an earthy accent.',
  blazer: 'A tailored layer that adds structure.',
  oxford: 'A crisp collared shirt that brightens the outfit.',
  'grey-trousers': 'A neutral tailored base for darker layers.',
  sweater: 'A warm knit in a soft neutral.',
  'black-trousers': 'A dark tailored base that anchors lighter pieces.',
  loafers: 'A dressier shoe in a warm brown tone.',
  'blue-shirt': 'A collared top that brings color to the outfit.',
  chinos: 'A casual trouser with a clean shape.',
  sneakers: 'A casual, comfortable shoe for walking.',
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
      <ScrollView contentContainerStyle={layout.page}>
        <Pressable accessibilityRole="button" onPress={goBack} style={styles.back}>
          <Ionicons name="chevron-back" size={20} color={colors.blue} />
          <Text style={styles.backLabel}>Back</Text>
        </Pressable>
        {review ? <Review outfit={review.outfit} dressCode={review.dressCode} /> : (
          <Text style={layout.supporting}>Choose an outfit to see its details.</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Review({ outfit: original, dressCode }: { outfit: OutfitRecommendation; dressCode: DressCode }) {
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
      <View style={styles.heading}>
        <Text style={layout.supporting}>{today.event.name} · {today.event.time}</Text>
        <Text accessibilityRole="header" style={layout.heading}>{outfit.name}</Text>
        <Text style={layout.supporting}>{dressCode}</Text>
      </View>

      <View style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>Clothing details</Text>
        {outfit.items.map((id) => (
          <View key={id} style={styles.garment}>
            <Image source={wardrobe[id].image} style={styles.photo} />
            <View style={styles.garmentCopy}>
              <Text style={styles.garmentName}>{wardrobe[id].name}</Text>
              <Text style={layout.supporting}>{garmentNotes[id]}</Text>
            </View>
          </View>
        ))}
      </View>

      {(pairingNote || coldWeather) && (
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>Why this works</Text>
          {pairingNote && <Text style={layout.supporting}>{pairingNote}</Text>}
          {coldWeather && (
            <Text style={layout.supporting}>
              {layer
                ? `It feels like ${weather.feelsLike}°F outside. The ${layer.name.toLowerCase()} adds a layer for the trip.`
                : `It feels like ${weather.feelsLike}°F outside. Consider adding an outer layer for the trip.`}
            </Text>
          )}
        </View>
      )}

      <View style={[styles.card, outfit.hangerId && styles.hanger]}>
        <Text accessibilityRole="header" style={styles.title}>Find your outfit</Text>
        {outfit.hangerId ? (
          <>
            <Text style={layout.supporting}>{outfit.hangerId} should light up so you can spot it in your closet.</Text>
            {!status?.pending && <Action label="Light up hanger" onPress={() => void flash(outfit)} />}
            {status && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{status.message}</Text>}
          </>
        ) : <Text style={layout.supporting}>No hanger assigned to this outfit.</Text>}
      </View>

      {planError && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{planError}</Text>}
      {saved && <Text accessibilityLiveRegion="polite" style={styles.garmentName}>Saved to Plan</Text>}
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
  back: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', minHeight: 44, gap: 4 },
  backLabel: { color: colors.blue, fontSize: 15, fontWeight: '700' },
  heading: { gap: 4 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 16, gap: 12 },
  hanger: { backgroundColor: colors.paleBlue },
  title: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  garment: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  photo: { width: 64, height: 64, borderRadius: 12, backgroundColor: colors.neutral },
  garmentCopy: { flex: 1, gap: 2 },
  garmentName: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: 8 },
});
