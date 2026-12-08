import Ionicons from '@expo/vector-icons/Ionicons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCurrentWeather } from '../current-weather';
import { useGarmentDetails } from '../garment-details';
import { useOutfitPlan } from '../outfit-plan';
import { recommendations } from '../smart-hanger';
import { colors, layout } from '../theme';
import { closetCategories, wardrobe, type ClosetCategory } from '../wardrobe';

const featuredItemId = 'blazer';
const items = Object.entries(wardrobe).sort(([first], [second]) =>
  Number(second === featuredItemId) - Number(first === featuredItemId),
);

const suggestedItems = new Set(Object.values(recommendations).flatMap((outfits) => outfits.flatMap(({ items }) => items)));

const tagStyle = {
  Suggested: { backgroundColor: colors.paleBlue, color: '#0054AA' },
  'Frequently worn': { backgroundColor: '#E0F5E8', color: '#14683C' },
  'Rarely worn': { backgroundColor: '#FFF0DE', color: '#8D4300' },
  Dirty: { backgroundColor: '#FBE6E9', color: '#A52343' },
};

type ClosetTag = keyof typeof tagStyle;

function GarmentTag({ tag }: { tag: ClosetTag }) {
  const { backgroundColor, color } = tagStyle[tag];
  return (
    <View style={[styles.tag, { backgroundColor }]}>
      <Text style={[styles.tagText, { color }]}>{tag}</Text>
    </View>
  );
}

const millisecondsPerDay = 24 * 60 * 60 * 1000;

function wearDateLabel(wornAt: string, now: Date) {
  const date = new Date(wornAt);
  if (date.toDateString() === now.toDateString()) return 'Worn today';
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Worn yesterday';
  const sameYear = date.getFullYear() === now.getFullYear();
  return `Last worn ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: sameYear ? undefined : 'numeric' })}`;
}

export default function Closet() {
  const openGarment = useGarmentDetails();
  const { current: weather, status: weatherStatus } = useCurrentWeather();
  const { plan: { history } } = useOutfitPlan();
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(useCallback(() => { setNow(new Date()); }, []));
  const wearByItem = useMemo(() => {
    const wear = new Map<string, { lastWorn: string; recentDays: Set<string> }>();
    const recentCutoff = now.getTime() - 30 * millisecondsPerDay;
    for (const { outfit, wornAt } of history) {
      const wornDate = new Date(wornAt);
      for (const id of outfit.items) {
        const item = wear.get(id) ?? { lastWorn: wornAt, recentDays: new Set<string>() };
        if (wornDate.getTime() >= recentCutoff) item.recentDays.add(wornDate.toDateString());
        wear.set(id, item);
      }
    }
    return wear;
  }, [history, now]);
  const [category, setCategory] = useState<ClosetCategory>('All');
  const [query, setQuery] = useState('');
  const searchTerms = query.trim().toLowerCase().split(/\s+/);
  const visibleItems = items.filter(([, item]) => {
    const searchable = `${item.name} ${item.category}`.toLowerCase();
    return (category === 'All' || item.category === category)
      && searchTerms.every((term) => searchable.includes(term));
  });

  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={visibleItems}
        numColumns={2}
        keyExtractor={([id]) => id}
        contentContainerStyle={layout.page}
        columnWrapperStyle={styles.row}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={(
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Text accessibilityRole="header" style={layout.heading}>Closet</Text>
              {weather && weatherStatus === 'ready' && (
                <Text style={[layout.supporting, styles.weather]}>{weather.temperature}°F · {weather.condition}</Text>
              )}
            </View>

            <View style={styles.search}>
              <Ionicons name="search-outline" size={20} color={colors.muted} />
              <TextInput
                accessibilityLabel="Search your clothes"
                placeholder="Search your clothes"
                placeholderTextColor={colors.muted}
                value={query}
                onChangeText={setQuery}
                autoCapitalize="none"
                returnKeyType="search"
                style={styles.searchInput}
              />
              {query.length > 0 && (
                <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setQuery('')} style={styles.clear}>
                  <Ionicons name="close-circle" size={20} color={colors.muted} />
                </Pressable>
              )}
            </View>

            <View style={styles.segments}>
              {closetCategories.map((option) => {
                const selected = category === option;
                return (
                  <Pressable
                    key={option}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setCategory(option)}
                    style={[styles.segment, selected && styles.segmentActive]}
                  >
                    <Text style={[styles.segmentLabel, selected && styles.segmentLabelActive]}>{option}</Text>
                  </Pressable>
                );
              })}
            </View>

          </View>
        )}
        ListEmptyComponent={<Text accessibilityLiveRegion="polite" style={layout.supporting}>No clothes match your search or category.</Text>}
        renderItem={({ item: [id, item] }) => {
          const wear = wearByItem.get(id);
          const tags: ClosetTag[] = [];
          if (suggestedItems.has(id)) tags.push('Suggested');
          if ((wear?.recentDays.size ?? 0) >= 3 || item.wear?.status === 'frequent') {
            tags.push('Frequently worn');
          } else if (item.wear?.status === 'rare') {
            tags.push('Rarely worn');
          }
          if (item.dirty) tags.push('Dirty');
          const lastWorn = wear ? wearDateLabel(wear.lastWorn, now) : item.wear?.label;

          return (
            <Pressable
              accessibilityRole="button"
              accessibilityHint="Opens garment details"
              onPress={() => openGarment(id)}
              style={({ pressed }) => [styles.item, pressed && styles.pressed]}
            >
              <View style={styles.photoFrame}>
                <Image source={item.image} resizeMode="cover" style={styles.photo} />
              </View>
              <View style={styles.itemHeading}>
                <Text style={styles.name}>{item.name}</Text>
                <Ionicons name="chevron-forward" size={14} color={colors.muted} />
              </View>
              <View style={styles.tags}>{tags.map((tag) => <GarmentTag key={tag} tag={tag} />)}</View>
              {lastWorn && <Text style={styles.wearText}>{lastWorn}</Text>}
            </Pressable>
          );
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  weather: { flexShrink: 1, textAlign: 'right' },
  header: { gap: 16 },
  titleRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', columnGap: 12 },
  search: { flexDirection: 'row', alignItems: 'center', gap: 9, minHeight: 49, borderRadius: 26, paddingHorizontal: 14, backgroundColor: '#E3E5EB' },
  searchInput: { flex: 1, minHeight: 46, paddingVertical: 8, color: colors.ink, fontSize: 17 },
  clear: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center', marginRight: -12 },
  segments: { flexDirection: 'row', borderRadius: 24, backgroundColor: '#E7E9EF', padding: 3 },
  segment: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22, paddingVertical: 4 },
  segmentActive: { backgroundColor: colors.surface },
  segmentLabel: { color: colors.muted, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  segmentLabelActive: { color: colors.ink, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  tag: { maxWidth: '100%', borderRadius: 12, paddingHorizontal: 8, paddingVertical: 3 },
  tagText: { fontSize: 11, lineHeight: 15, fontWeight: '700' },
  wearText: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  row: { justifyContent: 'space-between' },
  item: { width: '48.5%', gap: 6 },
  photoFrame: {
    width: '100%',
    aspectRatio: 1.5,
    maxHeight: 120,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.neutral,
  },
  photo: { width: '100%', height: '100%' },
  pressed: { opacity: 0.7 },
  itemHeading: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 3 },
  name: { flexShrink: 1, color: colors.ink, fontSize: 16, lineHeight: 21, fontWeight: '700' },
});
