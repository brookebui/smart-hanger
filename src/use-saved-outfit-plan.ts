import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useRef, useState } from 'react';

import { emptyPlan, type OutfitPlanData } from './outfit-plan-data';

const storageKey = 'smart-hanger:outfit-plan:v1';

export function useSavedOutfitPlan() {
  const storedPlan = useRef<OutfitPlanData | undefined>(undefined);
  const writing = useRef(false);
  const [plan, setPlan] = useState(emptyPlan);
  const [planStatus, setPlanStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [planError, setPlanError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let active = true;

    async function loadPlan() {
      try {
        const raw = await AsyncStorage.getItem(storageKey);
        if (!active) return;
        const loaded: OutfitPlanData = raw === null ? emptyPlan : JSON.parse(raw);
        if (!Array.isArray(loaded?.planned) || !Array.isArray(loaded?.history)) {
          throw new Error('Invalid saved outfit plan');
        }
        storedPlan.current = loaded;
        setPlan(loaded);
        setPlanStatus('ready');
      } catch {
        if (!active) return;
        setPlanStatus('error');
        setPlanError('Could not load your plan. Try again.');
      }
    }

    void loadPlan();
    return () => { active = false; };
  }, [loadAttempt]);

  function reloadPlan() {
    setPlanError(undefined);
    setPlanStatus('loading');
    setLoadAttempt((attempt) => attempt + 1);
  }

  async function savePlan(update: (current: OutfitPlanData) => OutfitPlanData) {
    const current = storedPlan.current;
    if (!current || writing.current) return;
    const next = update(current);
    if (next === current) return;

    writing.current = true;
    setSaving(true);
    setPlanError(undefined);
    try {
      await AsyncStorage.setItem(storageKey, JSON.stringify(next));
      storedPlan.current = next;
      setPlan(next);
    } catch {
      setPlanError('Could not save your plan. Try again.');
    } finally {
      writing.current = false;
      setSaving(false);
    }
  }

  return { plan, planStatus, planError, saving, reloadPlan, savePlan };
}
