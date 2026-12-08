import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from './outfit-controls';
import { colors, layout } from './theme';
import { wardrobe } from './wardrobe';

export function OutfitPicker({ visible, title, items, submitLabel, onChange, onCancel, onApply }: {
  visible: boolean;
  title: string;
  items: string[];
  submitLabel: string;
  onChange: (items: string[]) => void;
  onCancel: () => void;
  onApply: () => void;
}) {
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCancel}>
      <SafeAreaView style={layout.safe}>
        <ScrollView contentContainerStyle={layout.page}>
          <Text accessibilityRole="header" style={layout.heading}>{title}</Text>
          <Text style={layout.supporting}>Choose three pieces from your closet. {items.length} of 3 selected.</Text>
          <View style={styles.picker}>
            {Object.entries(wardrobe).map(([id, item]) => {
              const selected = items.includes(id);
              const disabled = !selected && items.length === 3;
              return (
                <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected, disabled }} disabled={disabled} style={[styles.pickItem, selected && styles.pickSelected, disabled && styles.pickDisabled]} onPress={() => onChange(selected ? items.filter((entry) => entry !== id) : [...items, id])}>
                  <Image source={item.image} style={styles.pickPhoto} />
                  <Text style={styles.pickLabel}>{item.name}</Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.actions}>
            <Action label="Cancel" secondary onPress={onCancel} />
            {items.length === 3 && <Action label={submitLabel} onPress={onApply} />}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: 8 },
  picker: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  pickItem: { width: '30%', flexGrow: 1, padding: 6, gap: 6, backgroundColor: colors.surface, borderRadius: 14, borderWidth: 2, borderColor: colors.surface },
  pickSelected: { borderColor: colors.blue },
  pickDisabled: { opacity: 0.55 },
  pickPhoto: { width: '100%', aspectRatio: 1, borderRadius: 8 },
  pickLabel: { color: colors.ink, textAlign: 'center', fontSize: 12, fontWeight: '600' },
});
