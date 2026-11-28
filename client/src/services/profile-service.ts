import { PROFILE_NAME_MAX_LENGTH, SETTING_KEYS } from '../config/constants';
import { settingRepository } from '../db/setting-repository';

/** The user's first name, used for the greeting. Optional, synced. */
export const profileService = {
  async getName(): Promise<string> {
    return (await settingRepository.get(SETTING_KEYS.profileName)) ?? '';
  },

  setName(name: string): Promise<void> {
    return settingRepository.set(SETTING_KEYS.profileName, name.trim().slice(0, PROFILE_NAME_MAX_LENGTH));
  },
};
