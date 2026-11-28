import { useLiveQuery } from 'dexie-react-hooks';
import { profileService } from '../services/profile-service';

export function useProfileName(): string {
  return useLiveQuery(() => profileService.getName(), []) ?? '';
}

export function useProfileActions() {
  return { setProfileName: profileService.setName };
}
