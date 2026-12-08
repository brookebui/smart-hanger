import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { confirmOutfit, recordWornOutfit, type PlannedOutfit } from './outfit-plan-data';
import { smartHanger, today, type DressCode, type OutfitRecommendation } from './smart-hanger';
import { useSavedOutfitPlan } from './use-saved-outfit-plan';

type FlashStatus = { outfit: OutfitRecommendation; pending: boolean; message: string };

type OutfitReview = { outfit: OutfitRecommendation; dressCode: DressCode };

export { isSameOutfit } from './outfit-plan-data';

type SavedPlanState = Omit<ReturnType<typeof useSavedOutfitPlan>, 'savePlan'>;

const OutfitPlan = createContext<SavedPlanState & {
  chosen: OutfitRecommendation | undefined;
  choose: (outfit: OutfitRecommendation, dressCode: DressCode) => Promise<void>;
  markWorn: (entry: PlannedOutfit) => Promise<void>;
  review: OutfitReview | undefined;
  setReview: (review: OutfitReview) => void;
  getFlashStatus: (outfit: OutfitRecommendation) => FlashStatus | undefined;
  flash: (outfit: OutfitRecommendation) => Promise<void>;
} | null>(null);

export function OutfitPlanProvider({ children }: { children: ReactNode }) {
  const { savePlan, ...savedPlan } = useSavedOutfitPlan();
  const chosen = savedPlan.plan.planned.find(({ event }) => event.id === today.event.id)?.outfit;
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

  function choose(outfit: OutfitRecommendation, dressCode: DressCode) {
    const { id, name, location } = today.event;
    const event = { id, name, location, date: today.date, time: today.event.time.replace(/^Today, /, '') };
    return savePlan((plan) => confirmOutfit(plan, { event, outfit, dressCode }));
  }

  function markWorn(entry: PlannedOutfit) {
    return savePlan((plan) => recordWornOutfit(plan, entry, new Date().toISOString()));
  }

  return (
    <OutfitPlan.Provider value={{ ...savedPlan, chosen, choose, markWorn, review, setReview, getFlashStatus, flash }}>
      {children}
    </OutfitPlan.Provider>
  );
}

export function useOutfitPlan() {
  const plan = useContext(OutfitPlan);
  if (!plan) throw new Error('OutfitPlanProvider is missing');
  return plan;
}
