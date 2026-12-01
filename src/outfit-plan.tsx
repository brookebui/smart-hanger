import { createContext, useContext, useState, type ReactNode } from 'react';

import type { OutfitRecommendation } from './smart-hanger';

const OutfitPlan = createContext<{
  chosen: OutfitRecommendation | undefined;
  choose: (outfit: OutfitRecommendation) => void;
} | null>(null);

export function OutfitPlanProvider({ children }: { children: ReactNode }) {
  const [chosen, choose] = useState<OutfitRecommendation>();
  return <OutfitPlan.Provider value={{ chosen, choose }}>{children}</OutfitPlan.Provider>;
}

export function useOutfitPlan() {
  const plan = useContext(OutfitPlan);
  if (!plan) throw new Error('OutfitPlanProvider is missing');
  return plan;
}
