import type { ImageSourcePropType } from 'react-native';

export const closetCategories = ['All', 'Tops', 'Bottoms', 'Layers'] as const;

export type ClosetCategory = (typeof closetCategories)[number];
export type WearStatus = 'frequent' | 'rare';

type WardrobeItem = {
  name: string;
  detail: string;
  hangerId: string;
  image: ImageSourcePropType;
  category: Exclude<ClosetCategory, 'All'> | 'Shoes';
  wear?: { status: WearStatus; label: string };
  dirty?: boolean;
};

export const wardrobe: Record<string, WardrobeItem> = {
  'grey-crewneck': {
    hangerId: 'Hanger 10', detail: 'Soft knit',
    name: 'Grey crewneck sweater',
    image: require('../assets/wardrobe/grey-crewneck.jpg'),
    category: 'Tops',
    wear: { status: 'frequent', label: 'Worn 2 days ago' },
  },
  'olive-overshirt': {
    hangerId: 'Hanger 11', detail: 'Light layer',
    name: 'Olive overshirt',
    image: require('../assets/wardrobe/olive-overshirt.jpg'),
    category: 'Layers',
    wear: { status: 'rare', label: 'Not worn in 7 weeks' },
  },
  'black-jeans': {
    hangerId: 'Hanger 12', detail: 'Dark denim',
    name: 'Black jeans',
    image: require('../assets/wardrobe/black-jeans.jpg'),
    category: 'Bottoms',
    wear: { status: 'frequent', label: 'Worn yesterday' },
    dirty: true,
  },
  'wide-leg-khakis': {
    hangerId: 'Hanger 13', detail: 'Relaxed fit',
    name: 'Wide-leg khakis',
    image: require('../assets/wardrobe/wide-leg-khakis.jpg'),
    category: 'Bottoms',
    wear: { status: 'rare', label: 'Not worn in 2 months' },
  },
  'denim-jacket': {
    hangerId: 'Hanger 14', detail: 'Structured layer',
    name: 'Denim jacket',
    image: require('../assets/wardrobe/denim-jacket.jpg'),
    category: 'Layers',
    wear: { status: 'frequent', label: 'Worn 4 days ago' },
  },
  'rust-cardigan': {
    hangerId: 'Hanger 15', detail: 'Warm knit',
    name: 'Rust knit cardigan',
    image: require('../assets/wardrobe/rust-cardigan.jpg'),
    category: 'Layers',
    wear: { status: 'rare', label: 'Not worn in 6 weeks' },
  },
  blazer: { hangerId: 'Hanger 1', detail: 'Tailored layer', name: 'Navy blazer', image: require('../assets/wardrobe/blazer.jpg'), category: 'Layers' },
  oxford: { hangerId: 'Hanger 4', detail: 'Crisp collar', name: 'White Oxford shirt', image: require('../assets/wardrobe/oxford.jpg'), category: 'Tops' },
  'grey-trousers': { hangerId: 'Hanger 5', detail: 'Tailored fit', name: 'Grey trousers', image: require('../assets/wardrobe/grey-trousers.jpg'), category: 'Bottoms' },
  sweater: { hangerId: 'Hanger 2', detail: 'Soft knit', name: 'Cream sweater', image: require('../assets/wardrobe/sweater.jpg'), category: 'Tops' },
  'black-trousers': { hangerId: 'Hanger 6', detail: 'Tailored fit', name: 'Black trousers', image: require('../assets/wardrobe/black-trousers.jpg'), category: 'Bottoms' },
  loafers: { hangerId: 'Hanger 7', detail: 'Dressy shoe', name: 'Brown loafers', image: require('../assets/wardrobe/loafers.jpg'), category: 'Shoes' },
  'blue-shirt': { hangerId: 'Hanger 3', detail: 'Collared top', name: 'Blue shirt', image: require('../assets/wardrobe/blue-shirt.jpg'), category: 'Tops' },
  chinos: { hangerId: 'Hanger 8', detail: 'Smart casual', name: 'Navy chinos', image: require('../assets/wardrobe/chinos.jpg'), category: 'Bottoms' },
  sneakers: { hangerId: 'Hanger 9', detail: 'Casual shoe', name: 'White sneakers', image: require('../assets/wardrobe/sneakers.jpg'), category: 'Shoes' },
};

export function describeOutfit(items: string[]) {
  return items.map((id, index) => {
    const name = wardrobe[id].name;
    return index === 0 ? name : name[0].toLowerCase() + name.slice(1);
  }).join(', ');
}
