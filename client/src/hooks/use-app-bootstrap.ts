import { useEffect } from 'react';
import { reviewService } from '../services/review-service';
import { seedService } from '../services/seed-service';
import { useToday } from './use-clock';
import { usePrayerNotifications } from './use-prayer-notifications';
import { useAutoSync } from './use-sync';
import { useApplyTheme } from './use-theme';

export function useAppBootstrap(): void {
  useApplyTheme();
  useAutoSync();
  usePrayerNotifications();
  const today = useToday();

  useEffect(() => {
    void seedService.ensureCategoriesSeeded();
  }, []);

  // Freeze last week's review once it is over (also when the app stays open past Sunday midnight).
  useEffect(() => {
    void reviewService.ensurePreviousWeekSnapshot(today);
  }, [today]);
}
