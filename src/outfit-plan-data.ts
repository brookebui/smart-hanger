import type { DressCode, OutfitRecommendation } from './smart-hanger';

export type PlanEvent = {
  id: string;
  name: string;
  date: string;
  time: string;
  location: string;
};

export type PlannedOutfit = {
  event: PlanEvent;
  outfit: OutfitRecommendation;
  dressCode: DressCode;
};

type WornOutfit = PlannedOutfit & { wornAt: string };

export type OutfitPlanData = {
  planned: PlannedOutfit[];
  history: WornOutfit[];
};

export const emptyPlan: OutfitPlanData = { planned: [], history: [] };

export function isSameOutfit(first: OutfitRecommendation | undefined, second: OutfitRecommendation) {
  return first?.id === second.id && first.items.length === second.items.length
    && first.items.every((item) => second.items.includes(item));
}

export function confirmOutfit(plan: OutfitPlanData, entry: PlannedOutfit): OutfitPlanData {
  const current = plan.planned.find(({ event }) => event.id === entry.event.id);
  if (current && current.dressCode === entry.dressCode && isSameOutfit(current.outfit, entry.outfit)) return plan;

  return {
    ...plan,
    planned: [...plan.planned.filter(({ event }) => event.id !== entry.event.id), entry],
  };
}

export function recordWornOutfit(plan: OutfitPlanData, entry: PlannedOutfit, wornAt: string): OutfitPlanData {
  if (!plan.planned.includes(entry)) return plan;

  return {
    planned: plan.planned.filter((planned) => planned !== entry),
    history: [{ ...entry, wornAt }, ...plan.history],
  };
}
