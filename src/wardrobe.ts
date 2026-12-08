import type { ImageSourcePropType } from 'react-native';

export const closetCategories = ['All', 'Tops', 'Bottoms', 'Layers'] as const;

export type ClosetCategory = (typeof closetCategories)[number];
export type WearStatus = 'frequent' | 'rare';

type WardrobeItem = {
  name: string;
  image: ImageSourcePropType;
  category: Exclude<ClosetCategory, 'All'> | 'Shoes';
  wear?: { status: WearStatus; label: string };
  dirty?: boolean;
};

export const wardrobe: Record<string, WardrobeItem> = {
  'grey-crewneck': {
    name: 'Grey crewneck sweater',
    image: require('../assets/wardrobe/grey-crewneck.jpg'),
    category: 'Tops',
    wear: { status: 'frequent', label: 'Worn 2 days ago' },
  },
  'olive-overshirt': {
    name: 'Olive overshirt',
    image: require('../assets/wardrobe/olive-overshirt.jpg'),
    category: 'Layers',
    wear: { status: 'rare', label: 'Not worn in 7 weeks' },
  },
  'black-jeans': {
    name: 'Black jeans',
    image: require('../assets/wardrobe/black-jeans.jpg'),
    category: 'Bottoms',
    wear: { status: 'frequent', label: 'Worn yesterday' },
    dirty: true,
  },
  'wide-leg-khakis': {
    name: 'Wide-leg khakis',
    image: require('../assets/wardrobe/wide-leg-khakis.jpg'),
    category: 'Bottoms',
    wear: { status: 'rare', label: 'Not worn in 2 months' },
  },
  'denim-jacket': {
    name: 'Denim jacket',
    image: require('../assets/wardrobe/denim-jacket.jpg'),
    category: 'Layers',
    wear: { status: 'frequent', label: 'Worn 4 days ago' },
  },
  'rust-cardigan': {
    name: 'Rust knit cardigan',
    image: require('../assets/wardrobe/rust-cardigan.jpg'),
    category: 'Layers',
    wear: { status: 'rare', label: 'Not worn in 6 weeks' },
  },
  blazer: { name: 'Navy blazer', image: require('../assets/wardrobe/blazer.jpg'), category: 'Layers' },
  oxford: { name: 'White Oxford shirt', image: require('../assets/wardrobe/oxford.jpg'), category: 'Tops' },
  'grey-trousers': { name: 'Grey trousers', image: require('../assets/wardrobe/grey-trousers.jpg'), category: 'Bottoms' },
  sweater: { name: 'Cream sweater', image: require('../assets/wardrobe/sweater.jpg'), category: 'Tops' },
  'black-trousers': { name: 'Black trousers', image: require('../assets/wardrobe/black-trousers.jpg'), category: 'Bottoms' },
  loafers: { name: 'Brown loafers', image: require('../assets/wardrobe/loafers.jpg'), category: 'Shoes' },
  'blue-shirt': { name: 'Blue shirt', image: require('../assets/wardrobe/blue-shirt.jpg'), category: 'Tops' },
  chinos: { name: 'Navy chinos', image: require('../assets/wardrobe/chinos.jpg'), category: 'Bottoms' },
  sneakers: { name: 'White sneakers', image: require('../assets/wardrobe/sneakers.jpg'), category: 'Shoes' },
};

export function describeOutfit(items: string[]) {
  return items.map((id, index) => {
    const name = wardrobe[id].name;
    return index === 0 ? name : name[0].toLowerCase() + name.slice(1);
  }).join(', ');
}
