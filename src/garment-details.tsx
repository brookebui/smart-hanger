import Ionicons from '@expo/vector-icons/Ionicons';
import { createContext, useContext, useState, type ReactNode } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from './outfit-controls';
import { useOutfitPlan } from './outfit-plan';
import { colors, layout } from './theme';
import { wardrobe } from './wardrobe';

const GarmentDetailsContext = createContext<((id: string) => void) | null>(null);

export function GarmentDetailsProvider({ children }: { children: ReactNode }) {
  const [id, setId] = useState<string>();
  return (
    <GarmentDetailsContext.Provider value={setId}>
      {children}
      {id && <GarmentDetails id={id} onClose={() => setId(undefined)} />}
    </GarmentDetailsContext.Provider>
  );
}

export function useGarmentDetails() {
  const open = useContext(GarmentDetailsContext);
  if (!open) throw new Error('GarmentDetailsProvider is missing');
  return open;
}

function GarmentDetails({ id, onClose }: { id: string; onClose: () => void }) {
  const item = wardrobe[id];
  const { plan: { history }, flashGarment, getHangerStatus } = useOutfitPlan();
  const status = getHangerStatus(item.hangerId);
  const lastWear = history.find(({ outfit }) => outfit.items.includes(id));
  const lastWorn = lastWear
    ? `Last worn ${new Date(lastWear.wornAt).toLocaleDateString(undefined, { dateStyle: 'medium' })}`
    : item.wear?.label;
  return (
    <Modal visible animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <SafeAreaView style={layout.safe}>
        <ScrollView contentContainerStyle={layout.page}>
          <View style={styles.heading}>
            <View style={styles.title}>
              <Text style={layout.supporting}>{item.category}</Text>
              <Text accessibilityRole="header" style={layout.heading}>{item.name}</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Close garment details" onPress={onClose} style={styles.close}>
              <Ionicons name="close" size={23} color={colors.ink} />
            </Pressable>
          </View>
          <View style={styles.photoCard}>
            <Image source={item.image} resizeMode="contain" style={styles.photo} />
          </View>
          <View style={styles.meta}>
            <Text style={styles.detail}>{item.detail}</Text>
            {lastWorn && <Text style={layout.supporting}>{lastWorn}</Text>}
            {item.dirty && <Text style={styles.dirty}>Dirty</Text>}
          </View>
          <View style={styles.hanger}>
            <View style={styles.hangerHeading}>
              <Ionicons name="bulb-outline" size={22} color={colors.blue} />
              <View style={styles.title}>
                <Text accessibilityRole="header" style={styles.detail}>{item.hangerId}</Text>
                <Text style={layout.supporting}>Look for the light to find this piece.</Text>
              </View>
            </View>
            <Action
              label={status?.pending ? 'Sending signal…' : 'Light up hanger'}
              disabled={status?.pending}
              onPress={() => void flashGarment(item.hangerId)}
            />
            {status && <Text accessibilityLiveRegion="polite" style={layout.supporting}>{status.message}</Text>}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  heading: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  title: { flex: 1, gap: 3 },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  photoCard: { height: 180, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface, borderRadius: 20, padding: 12 },
  photo: { width: '100%', maxWidth: 220, height: '100%' },
  meta: { gap: 4 },
  detail: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  dirty: { color: '#A52343', fontSize: 14, fontWeight: '700' },
  hanger: { backgroundColor: colors.paleBlue, borderRadius: 20, padding: 14, gap: 10 },
  hangerHeading: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
});
