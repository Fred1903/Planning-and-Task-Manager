import { useState } from 'react';
import type { PrayerSettings } from '@todoapp/shared';
import { Button } from '../../components/button';
import { GEOLOCATION_TIMEOUT_MS } from '../../config/constants';
import { fr } from '../../i18n/fr';
import styles from './prayer-settings.module.css';

const t = fr.prayers.settings;
const COORDINATE_DECIMALS = 4;

const toNumber = (text: string) => (text.trim() === '' ? null : Number(text.replace(',', '.')));

interface PrayerLocationFieldsProps {
  draft: PrayerSettings;
  onChange: (changes: Partial<PrayerSettings>) => void;
}

/** Location from the device (GPS) or typed coordinates, plus a free label. */
export function PrayerLocationFields({ draft, onChange }: PrayerLocationFieldsProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [error, setError] = useState(false);

  function locate() {
    setIsLocating(true);
    setError(false);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        onChange({
          latitude: Number(position.coords.latitude.toFixed(COORDINATE_DECIMALS)),
          longitude: Number(position.coords.longitude.toFixed(COORDINATE_DECIMALS)),
        });
      },
      () => {
        setIsLocating(false);
        setError(true);
      },
      { timeout: GEOLOCATION_TIMEOUT_MS },
    );
  }

  return (
    <fieldset className={styles.location}>
      <legend>{t.locationTitle}</legend>
      <Button variant="secondary" disabled={isLocating} onClick={locate}>
        {isLocating ? t.locating : t.useMyLocation}
      </Button>
      {error && <p className={styles.hint}>{t.locationError}</p>}
      <div className={styles.coordinates}>
        <label>
          <span>{t.latitude}</span>
          <input inputMode="decimal" value={draft.latitude ?? ''} onChange={(event) => onChange({ latitude: toNumber(event.target.value) })} />
        </label>
        <label>
          <span>{t.longitude}</span>
          <input inputMode="decimal" value={draft.longitude ?? ''} onChange={(event) => onChange({ longitude: toNumber(event.target.value) })} />
        </label>
      </div>
      <label>
        <span>{t.locationLabel}</span>
        <input placeholder={t.locationPlaceholder} value={draft.locationLabel} onChange={(event) => onChange({ locationLabel: event.target.value })} />
      </label>
    </fieldset>
  );
}
