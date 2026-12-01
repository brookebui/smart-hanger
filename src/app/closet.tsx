import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, layout } from '../theme';
import { wardrobe } from '../wardrobe';

export default function Closet() {
  return (
    <SafeAreaView style={layout.safe} edges={['top', 'left', 'right']}>
      <ScrollView contentContainerStyle={layout.page}>
        <Text accessibilityRole="header" style={layout.heading}>Closet</Text>
        <View style={styles.grid}>
          {Object.entries(wardrobe).map(([id, item]) => (
            <View key={id} style={styles.item}>
              <Image source={item.image} style={styles.photo} />
              <Text style={styles.name}>{item.name}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  item: { width: '30%', flexGrow: 1, backgroundColor: colors.surface, borderRadius: 16, padding: 8, gap: 8 },
  photo: { width: '100%', aspectRatio: 1, borderRadius: 10 },
  name: { color: colors.ink, fontSize: 13, fontWeight: '600' },
});
