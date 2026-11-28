import { useLiveQuery } from 'dexie-react-hooks';
import type { PlannerSettings } from '@todoapp/shared';
import { plannerService } from '../services/planner-service';

export function usePlannerSettings(): PlannerSettings | undefined {
  return useLiveQuery(() => plannerService.getSettings(), []);
}

export function usePlannerActions() {
  return {
    proposeSchedule: plannerService.propose,
    applySuggestions: plannerService.apply,
    savePlannerSettings: plannerService.saveSettings,
  };
}
