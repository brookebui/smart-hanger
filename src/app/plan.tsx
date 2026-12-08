import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action, OutfitPhotos } from '../outfit-controls';
import { useOutfitPlan } from '../outfit-plan';
import { today } from '../smart-hanger';
import { colors, layout } from '../theme';
import { describeOutfit } from '../wardrobe';

export default function Plan() {
  const { chosen, flash, flashStatus } = useOutfitPlan();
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
              {chosen.hangerId && !flashStatus?.pending && <Action label="Find on hanger" onPress={() => void flash(chosen)} />}
              {flashStatus && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{flashStatus.message}</Text>}
              {!chosen.hangerId && <Text style={layout.supporting}>This outfit has no assigned hanger.</Text>}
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
