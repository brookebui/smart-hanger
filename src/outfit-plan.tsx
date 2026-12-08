import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { smartHanger, type DressCode, type OutfitRecommendation } from './smart-hanger';

type FlashStatus = { outfit: OutfitRecommendation; pending: boolean; message: string };

type OutfitReview = { outfit: OutfitRecommendation; dressCode: DressCode };

export function isSameOutfit(first: OutfitRecommendation | undefined, second: OutfitRecommendation) {
  return first?.id === second.id && first.items.length === second.items.length
    && first.items.every((item) => second.items.includes(item));
}

const OutfitPlan = createContext<{
  chosen: OutfitRecommendation | undefined;
  choose: (outfit: OutfitRecommendation) => void;
  review: OutfitReview | undefined;
  setReview: (review: OutfitReview) => void;
  getFlashStatus: (outfit: OutfitRecommendation) => FlashStatus | undefined;
  flash: (outfit: OutfitRecommendation) => Promise<void>;
  flashStatus: FlashStatus | undefined;
} | null>(null);

export function OutfitPlanProvider({ children }: { children: ReactNode }) {
  const [chosen, setChosen] = useState<OutfitRecommendation>();
  const [review, setReview] = useState<OutfitReview>();
  const [statuses, setStatuses] = useState<Record<string, FlashStatus>>({});
  const pending = useRef(new Set<OutfitRecommendation>());
  function getFlashStatus(outfit: OutfitRecommendation) {
    const status = statuses[outfit.id];
    return status?.outfit === outfit ? status : undefined;
  }

  async function flash(outfit: OutfitRecommendation) {
    if (!outfit.hangerId || pending.current.has(outfit)) return;
    pending.current.add(outfit);
    setStatuses((previous) => ({
      ...previous,
      [outfit.id]: { outfit, pending: true, message: 'Sending display command…' },
    }));

    let message;
    try {
      const result = await smartHanger.locateHanger(outfit.hangerId);
      message = result === 'demo'
        ? `Demo: the display at ${outfit.hangerId} would flash.`
        : `Flash command accepted for ${outfit.hangerId}.`;
    } catch (error) {
      message = error instanceof Error && error.name === 'Error'
        ? error.message
        : 'Could not contact the display. Check the connection and try again.';
    } finally {
      pending.current.delete(outfit);
    }
    setStatuses((previous) => previous[outfit.id]?.outfit === outfit
      ? { ...previous, [outfit.id]: { outfit, pending: false, message } }
      : previous);
  }

  function choose(outfit: OutfitRecommendation) {
    setChosen(outfit);
  }

  return (
    <OutfitPlan.Provider value={{ chosen, choose, review, setReview, getFlashStatus, flash, flashStatus: chosen && getFlashStatus(chosen) }}>
      {children}
    </OutfitPlan.Provider>
  );
}

export function useOutfitPlan() {
  const plan = useContext(OutfitPlan);
  if (!plan) throw new Error('OutfitPlanProvider is missing');
  return plan;
}
