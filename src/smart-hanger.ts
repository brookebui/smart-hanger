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
  event: { id: 'career-fair-2026-12-01', name: 'Career Fair', dressCode: 'Business Casual' as const, time: 'Today, 2:00 PM', location: 'Indoors' },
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
  locateHanger(hangerId: string, demoIfUnconfigured?: boolean): Promise<'sent' | 'demo'>;
}

const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL?.trim().replace(/\/+$/, '');

export const smartHanger: SmartHangerService = {
  async locateHanger(hangerId, demoIfUnconfigured = false) {
    if (!backendUrl) return 'demo';

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(`${backendUrl}/api/hangers/flash`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hangerId }),
        signal: controller.signal,
      });
      const result = await response.json();
      // The backend rejects a valid, unmapped hanger ID with 400 before calling Particle.
      if (demoIfUnconfigured && response.status === 400) return 'demo';
      if (response.ok && result?.ok === true) return 'sent';
      throw new Error(typeof result?.error === 'string' ? result.error : 'The display command failed.');
    } finally {
      clearTimeout(timeout);
    }
  },
};
