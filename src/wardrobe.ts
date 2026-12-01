import type { ImageSourcePropType } from 'react-native';

export const wardrobe: Record<string, { name: string; image: ImageSourcePropType }> = {
  blazer: { name: 'Navy blazer', image: require('../assets/wardrobe/blazer.jpg') },
  oxford: { name: 'White Oxford shirt', image: require('../assets/wardrobe/oxford.jpg') },
  'grey-trousers': { name: 'Grey trousers', image: require('../assets/wardrobe/grey-trousers.jpg') },
  sweater: { name: 'Cream sweater', image: require('../assets/wardrobe/sweater.jpg') },
  'black-trousers': { name: 'Black trousers', image: require('../assets/wardrobe/black-trousers.jpg') },
  loafers: { name: 'Brown loafers', image: require('../assets/wardrobe/loafers.jpg') },
  'blue-shirt': { name: 'Blue shirt', image: require('../assets/wardrobe/blue-shirt.jpg') },
  chinos: { name: 'Navy chinos', image: require('../assets/wardrobe/chinos.jpg') },
  sneakers: { name: 'White sneakers', image: require('../assets/wardrobe/sneakers.jpg') },
};

export function describeOutfit(items: string[]) {
  return items.map((id, index) => {
    const name = wardrobe[id].name;
    return index === 0 ? name : name[0].toLowerCase() + name.slice(1);
  }).join(', ');
}
