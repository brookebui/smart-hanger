import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Action } from './outfit-controls';
import { colors, layout } from './theme';
import { wardrobe } from './wardrobe';

const selectionLimit = 3;
const garments = Object.entries(wardrobe);

export function OutfitPicker({ visible, title, items, submitLabel, onChange, onCancel, onApply }: {
  visible: boolean;
  title: string;
  items: string[];
  submitLabel: string;
  onChange: (items: string[]) => void;
  onCancel: () => void;
  onApply: () => void;
}) {
  const selectionComplete = items.length === selectionLimit;

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onCancel}>
      <SafeAreaView style={layout.safe}>
        <View style={[layout.page, styles.header]}>
          <Text accessibilityRole="header" style={layout.heading}>{title}</Text>
          <Text accessibilityLiveRegion="polite" style={styles.count}>{items.length} of {selectionLimit} selected</Text>
        </View>

        <ScrollView style={styles.scroll} contentContainerStyle={[layout.page, styles.content]}>
          <View style={styles.picker}>
            {garments.map(([id, item]) => {
              const selected = items.includes(id);
              const disabled = !selected && selectionComplete;
              return (
                <Pressable
                  key={id}
                  accessibilityRole="button"
                  accessibilityState={{ selected, disabled }}
                  disabled={disabled}
                  style={({ pressed }) => [
                    styles.pickItem, selected && styles.pickSelected, disabled && styles.pickDisabled, pressed && styles.pickPressed,
                  ]}
                  onPress={() => onChange(selected ? items.filter((entry) => entry !== id) : [...items, id])}
                >
                  <View style={styles.thumbFrame}>
                    <Image source={item.image} resizeMode="contain" style={styles.pickPhoto} />
                  </View>
                  {selected && (
                    <View style={styles.check}>
                      <Ionicons name="checkmark" size={13} color={colors.surface} />
                    </View>
                  )}
                  <Text style={styles.pickLabel}>{item.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <View style={[layout.page, styles.actions]}>
            <Action label="Cancel" secondary onPress={onCancel} />
            <Action label={submitLabel} disabled={!selectionComplete} onPress={onApply} />
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  header: { gap: 6, paddingBottom: 12 },
  count: { color: colors.muted, fontSize: 14, lineHeight: 20 },
  scroll: { flex: 1 },
  content: { paddingTop: 0, paddingBottom: 12 },
  picker: { flexDirection: 'row', flexWrap: 'wrap', columnGap: '2%', rowGap: 8 },
  pickItem: {
    width: '32%', padding: 7, gap: 5, backgroundColor: colors.surface,
    borderRadius: 14, borderWidth: 2, borderColor: colors.surface,
  },
  pickSelected: { borderColor: colors.blue, backgroundColor: colors.paleBlue },
  pickDisabled: { opacity: 0.6 },
  pickPressed: { opacity: 0.78 },
  thumbFrame: { height: 64, borderRadius: 8, backgroundColor: colors.neutral, alignItems: 'center', justifyContent: 'center' },
  pickPhoto: { width: '100%', maxWidth: 72, height: '100%' },
  pickLabel: { color: colors.ink, textAlign: 'center', fontSize: 12, lineHeight: 16, fontWeight: '600' },
  check: {
    position: 'absolute', top: 5, right: 5, width: 19, height: 19, borderRadius: 10,
    backgroundColor: colors.blue, alignItems: 'center', justifyContent: 'center',
  },
  footer: { backgroundColor: colors.surface, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.neutral },
  actions: { flexDirection: 'row', gap: 8, paddingTop: 10, paddingBottom: 10 },
});
