import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from './theme';
import { wardrobe } from './wardrobe';

export function Action({ label, onPress, secondary = false, disabled = false }: {
  label: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={({ pressed }) => [
      styles.button, secondary && styles.secondary, (pressed || disabled) && styles.pressed,
    ]}>
      <Text style={[styles.label, secondary && styles.secondaryLabel]}>{label}</Text>
    </Pressable>
  );
}

export function OutfitPhotos({ items, onSelect }: { items: string[]; onSelect: (id: string) => void }) {
  return (
    <View style={styles.photos}>
      {items.map((id) => (
        <Pressable
          key={id}
          accessibilityRole="button"
          accessibilityLabel={wardrobe[id].name}
          accessibilityHint="Opens garment details"
          onPress={() => onSelect(id)}
          style={({ pressed }) => [styles.photoTile, pressed && styles.pressed]}
        >
          <Image source={wardrobe[id].image} resizeMode="cover" style={styles.photo} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  button: { flex: 1, minHeight: 46, borderRadius: 24, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.blue, paddingHorizontal: 8, paddingVertical: 9 },
  secondary: { backgroundColor: colors.neutral },
  pressed: { opacity: 0.72 },
  label: { color: '#FFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  secondaryLabel: { color: colors.blue },
  photos: { flexDirection: 'row', gap: 6 },
  photoTile: { flex: 1, minWidth: 0, aspectRatio: 1, borderRadius: 12, overflow: 'hidden' },
  photo: { width: '100%', height: '100%' },
});
