import { createContext, useContext, useRef, useState, type ReactNode } from 'react';

import { confirmOutfit, recordWornOutfit, type PlannedOutfit } from './outfit-plan-data';
import { smartHanger, today, type DressCode, type OutfitRecommendation } from './smart-hanger';
import { useSavedOutfitPlan } from './use-saved-outfit-plan';

type FlashStatus = { pending: boolean; message: string };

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
  getHangerStatus: (hangerId: string | undefined) => FlashStatus | undefined;
  flashGarment: (hangerId: string) => Promise<void>;
  flash: (outfit: OutfitRecommendation) => Promise<void>;
} | null>(null);

export function OutfitPlanProvider({ children }: { children: ReactNode }) {
  const { savePlan, ...savedPlan } = useSavedOutfitPlan();
  const chosen = savedPlan.plan.planned.find(({ event }) => event.id === today.event.id)?.outfit;
  const [review, setReview] = useState<OutfitReview>();
  const [statuses, setStatuses] = useState<Record<string, FlashStatus>>({});
  const pending = useRef(new Set<string>());

  function getHangerStatus(hangerId: string | undefined) {
    return hangerId ? statuses[hangerId] : undefined;
  }

  function getFlashStatus(outfit: OutfitRecommendation) {
    return getHangerStatus(outfit.hangerId);
  }

  async function sendFlash(hangerId: string | undefined, demoIfUnconfigured = false) {
    if (!hangerId || pending.current.has(hangerId)) return;
    pending.current.add(hangerId);
    setStatuses((previous) => ({
      ...previous,
      [hangerId]: { pending: true, message: 'Sending signal to the hanger…' },
    }));

    let message;
    try {
      const result = await smartHanger.locateHanger(hangerId, demoIfUnconfigured);
      message = result === 'demo'
        ? `Demo: the light on ${hangerId} would flash.`
        : `Light signal sent to ${hangerId}.`;
    } catch (error) {
      message = error instanceof Error && error.name === 'Error'
        ? error.message
        : 'Could not contact the hanger. Check the connection and try again.';
    } finally {
      pending.current.delete(hangerId);
    }
    setStatuses((previous) => ({ ...previous, [hangerId]: { pending: false, message } }));
  }

  function flash(outfit: OutfitRecommendation) {
    return sendFlash(outfit.hangerId);
  }

  function flashGarment(hangerId: string) {
    return sendFlash(hangerId, true);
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
    <OutfitPlan.Provider value={{ ...savedPlan, chosen, choose, markWorn, review, setReview, getFlashStatus, getHangerStatus, flash, flashGarment }}>
      {children}
    </OutfitPlan.Provider>
  );
}

export function useOutfitPlan() {
  const plan = useContext(OutfitPlan);
  if (!plan) throw new Error('OutfitPlanProvider is missing');
  return plan;
}
