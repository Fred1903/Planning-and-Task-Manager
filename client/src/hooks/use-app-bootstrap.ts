import { useEffect } from 'react';
import { seedService } from '../services/seed-service';
import { useApplyTheme } from './use-theme';

export function useAppBootstrap(): void {
  useApplyTheme();
  useEffect(() => {
    void seedService.ensureCategoriesSeeded();
  }, []);
}
