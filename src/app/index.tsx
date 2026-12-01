import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action, OutfitPhotos } from '../outfit-controls';
import { useOutfitPlan } from '../outfit-plan';
import { dressCodes, recommendations, today, type DressCode, type OutfitRecommendation } from '../smart-hanger';
import { colors, layout } from '../theme';
import { describeOutfit, wardrobe } from '../wardrobe';

type OutfitDraft = {
  id: string;
  name: string;
  items: string[];
  original?: OutfitRecommendation;
};

export default function DayAtAGlance() {
  const [dressCode, setDressCode] = useState<DressCode>('Business Casual');
  const [edits, setEdits] = useState<Record<string, OutfitRecommendation>>({});
  const [draft, setDraft] = useState<OutfitDraft>();
  const { chosen, choose } = useOutfitPlan();
  const custom = edits[`custom-${dressCode}`];
  const suggestions = recommendations[dressCode].map((outfit) => edits[outfit.id] ?? outfit);
  const outfits = custom ? [...suggestions, custom] : suggestions;

  function saveOutfit() {
    if (!draft || draft.items.length !== 3) return;
    const sameItems = draft.original?.items.every((id) => draft.items.includes(id));
    setEdits((previous) => ({
      ...previous,
      [draft.id]: { id: draft.id, name: draft.name, items: draft.items, saved: true, hangerId: sameItems ? draft.original?.hangerId : undefined },
    }));
    setDraft(undefined);
  }

  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page} showsVerticalScrollIndicator={false}>
        <View style={styles.greeting}>
          <Text accessibilityRole="header" style={layout.heading}>Welcome back</Text>
          <Text style={layout.supporting}>{today.date}</Text>
        </View>

        <LinearGradient colors={['#527398', '#364D69']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.weather}>
          <Ionicons name="rainy-outline" color="#FFF" size={33} />
          <View style={styles.weatherCopy}>
            <Text style={styles.temperature} accessibilityLabel={`${today.weather.temperature} degrees Fahrenheit`}>{today.weather.temperature}°</Text>
            <Text style={styles.weatherDescription}>{today.weather.description}</Text>
          </View>
        </LinearGradient>

        <View style={styles.event}>
          <View style={styles.eventRow}>
            <Text accessibilityRole="header" style={styles.eventName}>{today.event.name}</Text>
            <Pressable accessibilityRole="button" onPress={() => setDraft({
              id: `custom-${dressCode}`, name: 'My outfit', items: custom?.items ?? [],
            })} style={styles.create}>
              <Text style={styles.createLabel}>Create my own</Text>
            </Pressable>
          </View>
          <View style={styles.eventMeta}>
            <Ionicons name="time-outline" color={colors.muted} size={16} />
            <Text style={layout.supporting}>{today.event.time} · {today.event.location}</Text>
          </View>
        </View>

        <View style={styles.segments}>
          {dressCodes.map((code) => (
            <Pressable key={code} accessibilityRole="button" accessibilityState={{ selected: dressCode === code }} onPress={() => setDressCode(code)} style={[styles.segment, dressCode === code && styles.segmentActive]}>
              <Text style={[styles.segmentLabel, dressCode === code && styles.segmentLabelActive]}>{code}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.cards}>
          {outfits.map((outfit) => {
            const isChosen = chosen?.id === outfit.id && chosen.items === outfit.items;
            const highlighted = isChosen || outfit.saved;
            const badge = isChosen ? 'Planned' : outfit.saved ? 'Saved' : 'Suggested';
            return (
              <View key={outfit.id} style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text accessibilityRole="header" style={styles.cardTitle}>{outfit.name}</Text>
                  <Text style={[styles.badge, highlighted && styles.savedBadge]}>{badge}</Text>
                </View>
                <View style={styles.cardBody}>
                  <OutfitPhotos items={outfit.items} />
                  <Text style={styles.itemNames}>{describeOutfit(outfit.items)}</Text>
                </View>
                <View style={styles.actions}>
                  <Action label={isChosen ? 'View plan' : 'Wear this'} onPress={() => {
                    choose(outfit);
                    router.navigate('/plan');
                  }} />
                  <Action label="Modify" secondary onPress={() => setDraft({ ...outfit, original: outfit })} />
                </View>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <Modal visible={Boolean(draft)} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setDraft(undefined)}>
        <SafeAreaView style={layout.safe}>
          <ScrollView contentContainerStyle={layout.page}>
            <Text accessibilityRole="header" style={layout.heading}>{draft?.original ? 'Modify outfit' : 'Create my own'}</Text>
            <Text style={layout.supporting}>Choose three pieces from your closet. {draft?.items.length ?? 0} of 3 selected.</Text>
            <View style={styles.picker}>
              {Object.entries(wardrobe).map(([id, item]) => {
                const selected = draft?.items.includes(id) ?? false;
                const disabled = !selected && draft?.items.length === 3;
                return (
                  <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} style={[styles.pickItem, selected && styles.pickSelected, disabled && styles.pickDisabled]} onPress={() => {
                    setDraft((previous) => previous && ({
                      ...previous,
                      items: selected ? previous.items.filter((entry) => entry !== id) : [...previous.items, id],
                    }));
                  }}>
                    <Image source={item.image} style={styles.pickPhoto} />
                    <Text style={styles.pickLabel}>{item.name}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={styles.actions}>
              <Action label="Cancel" secondary onPress={() => setDraft(undefined)} />
              {draft?.items.length === 3 && <Action label="Save outfit" onPress={saveOutfit} />}
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  greeting: { gap: 3 },
  weather: { flexDirection: 'row', alignItems: 'center', gap: 15, borderRadius: 24, paddingHorizontal: 20, paddingVertical: 16 },
  weatherCopy: { flex: 1, gap: 2 },
  temperature: { color: '#FFF', fontSize: 32, fontWeight: '800', letterSpacing: -0.8 },
  weatherDescription: { color: '#F3F7FD', fontSize: 15, lineHeight: 20 },
  event: { gap: 2 },
  eventRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', columnGap: 12 },
  eventName: { color: colors.ink, fontSize: 30, fontWeight: '800', letterSpacing: -0.8 },
  create: { minHeight: 44, justifyContent: 'center' },
  createLabel: { color: colors.blue, fontSize: 14, fontWeight: '700' },
  eventMeta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  segments: { flexDirection: 'row', backgroundColor: '#E5E8EF', borderRadius: 19, padding: 3 },
  segment: { flex: 1, minHeight: 39, justifyContent: 'center', alignItems: 'center', padding: 4, borderRadius: 16 },
  segmentActive: { backgroundColor: colors.surface },
  segmentLabel: { color: colors.muted, fontSize: 12, textAlign: 'center', fontWeight: '600' },
  segmentLabelActive: { color: colors.ink, fontWeight: '800' },
  cards: { gap: 12 },
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 16, gap: 13 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  cardTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  badge: { color: '#005BB9', backgroundColor: colors.paleBlue, borderRadius: 14, overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 4, fontSize: 12, fontWeight: '700' },
  savedBadge: { color: '#14683C', backgroundColor: '#E0F5E8' },
  cardBody: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10 },
  itemNames: { flexGrow: 1, flexBasis: 105, color: colors.muted, fontSize: 14, lineHeight: 19 },
  actions: { flexDirection: 'row', gap: 8 },
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pickItem: { width: '30%', flexGrow: 1, padding: 6, gap: 6, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 2, borderColor: colors.surface },
  pickSelected: { borderColor: colors.blue },
  pickDisabled: { opacity: 0.55 },
  pickPhoto: { width: '100%', aspectRatio: 1, borderRadius: 8 },
  pickLabel: { color: colors.ink, textAlign: 'center', fontSize: 12, fontWeight: '600' },
});
