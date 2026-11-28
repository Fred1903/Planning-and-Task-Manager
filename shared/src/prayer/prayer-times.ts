import { CalculationMethod, Coordinates, HighLatitudeRule, Madhab, PrayerTimes, type CalculationParameters } from 'adhan';
import { format } from 'date-fns';
import { parseLocalDate } from '../dates/local-date';
import { PRAYER_NAMES, type PrayerMethod, type PrayerSettings, type PrayerTime } from '../types/prayer';

/** Twilight angles of the French conventions (UOIF 12°, and 15°), not built into adhan. */
const FRANCE_12_ANGLE = 12;
const FRANCE_15_ANGLE = 15;

function customAngles(angle: number): CalculationParameters {
  const parameters = CalculationMethod.Other();
  parameters.fajrAngle = angle;
  parameters.ishaAngle = angle;
  return parameters;
}

function parametersFor(method: PrayerMethod): CalculationParameters {
  switch (method) {
    case 'muslimWorldLeague':
      return CalculationMethod.MuslimWorldLeague();
    case 'france12':
      return customAngles(FRANCE_12_ANGLE);
    case 'france15':
      return customAngles(FRANCE_15_ANGLE);
    case 'egyptian':
      return CalculationMethod.Egyptian();
    case 'karachi':
      return CalculationMethod.Karachi();
    case 'ummAlQura':
      return CalculationMethod.UmmAlQura();
    case 'dubai':
      return CalculationMethod.Dubai();
    case 'moonsightingCommittee':
      return CalculationMethod.MoonsightingCommittee();
    case 'northAmerica':
      return CalculationMethod.NorthAmerica();
    case 'kuwait':
      return CalculationMethod.Kuwait();
    case 'qatar':
      return CalculationMethod.Qatar();
    case 'singapore':
      return CalculationMethod.Singapore();
    case 'tehran':
      return CalculationMethod.Tehran();
    case 'turkey':
      return CalculationMethod.Turkey();
  }
}

/**
 * The five prayer times of a local day, in the device's time zone, computed offline.
 * Empty when no location is set.
 */
export function computePrayerTimes(day: string, settings: PrayerSettings): PrayerTime[] {
  if (settings.latitude === null || settings.longitude === null) {
    return [];
  }
  const coordinates = new Coordinates(settings.latitude, settings.longitude);
  const parameters = parametersFor(settings.method);
  parameters.madhab = settings.madhab === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  parameters.highLatitudeRule = HighLatitudeRule.recommended(coordinates);
  const times = new PrayerTimes(coordinates, parseLocalDate(day), parameters);
  return PRAYER_NAMES.map((prayer) => ({ prayer, date: day, time: format(times[prayer], 'HH:mm') }));
}
