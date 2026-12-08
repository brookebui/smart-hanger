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

export function OutfitPhotos({ items }: { items: string[] }) {
  return (
    <View style={styles.photos} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      {items.map((id) => <Image key={id} source={wardrobe[id].image} style={styles.photo} />)}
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
  photo: { width: 53, height: 53, borderRadius: 12, backgroundColor: colors.neutral },
});
