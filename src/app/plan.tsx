import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action, OutfitPhotos } from '../outfit-controls';
import { useOutfitPlan } from '../outfit-plan';
import { smartHanger, today, type OutfitRecommendation } from '../smart-hanger';
import { colors, layout } from '../theme';
import { describeOutfit } from '../wardrobe';

export default function Plan() {
  const { chosen } = useOutfitPlan();
  const [status, setStatus] = useState<{ outfit: OutfitRecommendation; message: string }>();

  async function locate(outfit: OutfitRecommendation, hangerId: string) {
    try {
      await smartHanger.locateHanger(hangerId);
      setStatus({ outfit, message: `Demo: ${hangerId} would light up.` });
    } catch {
      setStatus({ outfit, message: 'Could not locate the hanger. Try again.' });
    }
  }

  const hangerId = chosen?.hangerId;
  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page}>
        <Text accessibilityRole="header" style={layout.heading}>Plan</Text>
        <View style={styles.card}>
          <Text accessibilityRole="header" style={styles.title}>{today.event.name}</Text>
          <Text style={layout.supporting}>{today.event.time} · {today.event.location}</Text>
          {chosen ? (
            <>
              <Text style={styles.title}>{chosen.name}</Text>
              <OutfitPhotos items={chosen.items} />
              <Text style={layout.supporting}>{describeOutfit(chosen.items)}</Text>
              {hangerId && <Action label="Find on hanger" onPress={() => void locate(chosen, hangerId)} />}
              {status && status.outfit === chosen && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{status.message}</Text>}
            </>
          ) : <Text style={layout.supporting}>Choose an outfit to add it to your plan.</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.surface, borderRadius: 24, padding: 18, gap: 12 },
  title: { color: colors.ink, fontSize: 20, fontWeight: '800' },
});
