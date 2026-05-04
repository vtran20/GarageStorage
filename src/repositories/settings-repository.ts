import { db } from '@/database/sqlite';

export async function setSetting(key: string, value: string): Promise<void> {
  await db.runAsync(
    `
      INSERT INTO settings (key, value, updated_at)
      VALUES (?, ?, ?)
      ON CONFLICT(key) DO UPDATE SET
        value = excluded.value,
        updated_at = excluded.updated_at;
    `,
    key,
    value,
    new Date().toISOString()
  );
}

export async function getSetting(key: string): Promise<string | null> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ? LIMIT 1;', key);
  return row?.value ?? null;
}

const LAST_USED_BOX_KEY = 'last_used_box_id';
const SCAN_SOUND_ENABLED_KEY = 'scan_sound_enabled';
const SCAN_HAPTICS_ENABLED_KEY = 'scan_haptics_enabled';
const SCAN_FAILURE_SOUND_ENABLED_KEY = 'scan_failure_sound_enabled';
const SCAN_SOUND_VOLUME_KEY = 'scan_sound_volume';
const SCAN_AUTO_ENABLED_KEY = 'scan_auto_enabled';
const SCAN_NATIVE_ENABLED_KEY = 'scan_native_enabled';
const QUICK_START_DISMISSED_KEY = 'quick_start_dismissed';

const DEFAULT_SCAN_SOUND_VOLUME = 0.7;

export type ScanFeedbackSettings = {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  failureSoundEnabled: boolean;
  soundVolume: number;
};

export async function getLastUsedBoxId(): Promise<string | null> {
  return getSetting(LAST_USED_BOX_KEY);
}

export async function setLastUsedBoxId(boxId: string | null): Promise<void> {
  if (!boxId) {
    await db.runAsync('DELETE FROM settings WHERE key = ?;', LAST_USED_BOX_KEY);
    return;
  }

  await setSetting(LAST_USED_BOX_KEY, boxId);
}

async function getBooleanSetting(key: string, fallback: boolean): Promise<boolean> {
  const value = await getSetting(key);
  if (value == null) {
    return fallback;
  }
  return value === '1';
}

async function setBooleanSetting(key: string, value: boolean): Promise<void> {
  await setSetting(key, value ? '1' : '0');
}

function clampSoundVolume(value: number): number {
  if (!Number.isFinite(value)) {
    return DEFAULT_SCAN_SOUND_VOLUME;
  }
  return Math.max(0, Math.min(1, value));
}

async function getNumberSetting(key: string, fallback: number): Promise<number> {
  const value = await getSetting(key);
  if (value == null) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }

  return parsed;
}

export async function getScanFeedbackSettings(): Promise<ScanFeedbackSettings> {
  const [soundEnabled, hapticsEnabled, failureSoundEnabled, soundVolume] = await Promise.all([
    getBooleanSetting(SCAN_SOUND_ENABLED_KEY, true),
    getBooleanSetting(SCAN_HAPTICS_ENABLED_KEY, true),
    getBooleanSetting(SCAN_FAILURE_SOUND_ENABLED_KEY, true),
    getNumberSetting(SCAN_SOUND_VOLUME_KEY, DEFAULT_SCAN_SOUND_VOLUME)
  ]);

  return {
    soundEnabled,
    hapticsEnabled,
    failureSoundEnabled,
    soundVolume: clampSoundVolume(soundVolume)
  };
}

export async function setScanFeedbackSettings(settings: Partial<ScanFeedbackSettings>): Promise<void> {
  const updates: Array<Promise<void>> = [];

  if (typeof settings.soundEnabled === 'boolean') {
    updates.push(setBooleanSetting(SCAN_SOUND_ENABLED_KEY, settings.soundEnabled));
  }

  if (typeof settings.hapticsEnabled === 'boolean') {
    updates.push(setBooleanSetting(SCAN_HAPTICS_ENABLED_KEY, settings.hapticsEnabled));
  }

  if (typeof settings.failureSoundEnabled === 'boolean') {
    updates.push(setBooleanSetting(SCAN_FAILURE_SOUND_ENABLED_KEY, settings.failureSoundEnabled));
  }

  if (typeof settings.soundVolume === 'number') {
    updates.push(setSetting(SCAN_SOUND_VOLUME_KEY, String(clampSoundVolume(settings.soundVolume))));
  }

  await Promise.all(updates);
}

export async function getScanSoundEnabled(): Promise<boolean> {
  const settings = await getScanFeedbackSettings();
  return settings.soundEnabled;
}

export async function setScanSoundEnabled(enabled: boolean): Promise<void> {
  await setScanFeedbackSettings({ soundEnabled: enabled });
}

export async function getScanHapticsEnabled(): Promise<boolean> {
  const settings = await getScanFeedbackSettings();
  return settings.hapticsEnabled;
}

export async function setScanHapticsEnabled(enabled: boolean): Promise<void> {
  await setScanFeedbackSettings({ hapticsEnabled: enabled });
}

export async function getScanAutoEnabled(): Promise<boolean> {
  return getBooleanSetting(SCAN_AUTO_ENABLED_KEY, true);
}

export async function setScanAutoEnabled(enabled: boolean): Promise<void> {
  await setBooleanSetting(SCAN_AUTO_ENABLED_KEY, enabled);
}

export async function getScanNativeEnabled(): Promise<boolean> {
  return getBooleanSetting(SCAN_NATIVE_ENABLED_KEY, true);
}

export async function setScanNativeEnabled(enabled: boolean): Promise<void> {
  await setBooleanSetting(SCAN_NATIVE_ENABLED_KEY, enabled);
}

export async function getQuickStartDismissed(): Promise<boolean> {
  return getBooleanSetting(QUICK_START_DISMISSED_KEY, false);
}

export async function setQuickStartDismissed(dismissed: boolean): Promise<void> {
  await setBooleanSetting(QUICK_START_DISMISSED_KEY, dismissed);
}
