import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { today } from '../smart-hanger';
import { colors, layout } from '../theme';
import { closetCategories, wardrobe, type ClosetCategory, type WearStatus } from '../wardrobe';

const items = Object.entries(wardrobe);

function WearLabel({ status, label }: { status: WearStatus; label: string }) {
  return (
    <View style={styles.wearLabel}>
      <View style={[styles.dot, status === 'rare' && styles.rareDot]} />
      <Text style={styles.wearText}>{label}</Text>
    </View>
  );
}

export default function Closet() {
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
              <Text style={layout.supporting}>{today.weather.temperature}° {today.weather.condition}</Text>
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

            <View style={styles.legend}>
              <WearLabel status="recent" label="Worn recently" />
              <WearLabel status="rare" label="Rarely worn" />
            </View>
          </View>
        )}
        ListEmptyComponent={<Text accessibilityLiveRegion="polite" style={layout.supporting}>No clothes match your search or category.</Text>}
        renderItem={({ item: [, item] }) => (
          <View style={styles.item}>
            <View style={styles.photoFrame}>
              <Image source={item.image} resizeMode="cover" style={styles.photo} />
            </View>
            <Text style={styles.name}>{item.name}</Text>
            {item.wear && <WearLabel status={item.wear.status} label={item.wear.label} />}
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 6 },
  wearLabel: { flexDirection: 'row', alignItems: 'flex-start', gap: 6 },
  dot: { marginTop: 6, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.blue },
  rareDot: { backgroundColor: '#E57A18' },
  wearText: { flexShrink: 1, color: colors.muted, fontSize: 14, lineHeight: 20 },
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
  name: { color: colors.ink, fontSize: 16, lineHeight: 21, fontWeight: '700' },
});
