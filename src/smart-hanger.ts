export const dressCodes = ['Smart Casual', 'Business Casual', 'Formal'] as const;

export type DressCode = (typeof dressCodes)[number];

export type OutfitRecommendation = {
  id: string;
  name: string;
  items: string[];
  hangerId?: string;
  saved?: boolean;
};

export const today = {
  date: 'Tuesday, December 1',
  weather: { temperature: 41, condition: 'Drizzle', description: 'Colder than usual · drizzle' },
  event: { name: 'Career Fair', time: 'Today, 2:00 PM', location: 'Indoors' },
};

export const recommendations: Record<DressCode, OutfitRecommendation[]> = {
  'Smart Casual': [
    { id: 'D', name: 'Outfit A', items: ['sweater', 'chinos', 'sneakers'], hangerId: 'Hanger 2' },
    { id: 'E', name: 'Outfit B', items: ['blue-shirt', 'black-trousers', 'loafers'], hangerId: 'Hanger 3' },
  ],
  'Business Casual': [
    { id: 'A', name: 'Outfit A', items: ['blazer', 'oxford', 'grey-trousers'], hangerId: 'Hanger 1', saved: true },
    { id: 'B', name: 'Outfit B', items: ['sweater', 'black-trousers', 'loafers'], hangerId: 'Hanger 2' },
    { id: 'C', name: 'Outfit C', items: ['blue-shirt', 'chinos', 'sneakers'], hangerId: 'Hanger 3' },
  ],
  Formal: [
    { id: 'F', name: 'Outfit A', items: ['blazer', 'oxford', 'black-trousers'], hangerId: 'Hanger 1' },
    { id: 'G', name: 'Outfit B', items: ['blazer', 'grey-trousers', 'loafers'], hangerId: 'Hanger 1' },
  ],
};

export interface SmartHangerService {
  locateHanger(hangerId: string): Promise<void>;
}

export const smartHanger: SmartHangerService = {
  async locateHanger(hangerId) {
    if (!Object.values(recommendations).flat().some((outfit) => outfit.hangerId === hangerId)) {
      throw new Error('Unknown hanger');
    }
  },
};
