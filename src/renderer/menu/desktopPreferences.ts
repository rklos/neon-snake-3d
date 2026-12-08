export type DesktopPreferences = { sound: boolean; layout: 'classic' | 'right-hand' };
export type CampaignRecord = { stage: string; score: number };

const preferencesKey = 'snake.desktop.preferences.v1';
const recordsKey = 'snake.campaign.records.v1';

export function loadPreferences(storage: Storage): DesktopPreferences {
  try {
    const saved = JSON.parse(storage.getItem(preferencesKey) ?? 'null');
    return { sound: saved?.sound !== false, layout: saved?.layout === 'right-hand' ? 'right-hand' : 'classic' };
  } catch {
    return { sound: true, layout: 'classic' };
  }
}

export function savePreferences(storage: Storage, preferences: DesktopPreferences) {
  storage.setItem(preferencesKey, JSON.stringify(preferences));
}

export function loadRecords(storage: Storage): CampaignRecord[] {
  try {
    const saved: unknown = JSON.parse(storage.getItem(recordsKey) ?? '[]');
    if (!Array.isArray(saved)) {
      return [];
    }

    return saved.filter(record => typeof record?.stage === 'string' &&
      Number.isSafeInteger(record.score) && record.score >= 0);
  } catch {
    return [];
  }
}

export function resetRecords(storage: Storage) {
  storage.removeItem(recordsKey);
}

export function removeGameData(storage: Storage) {
  resetRecords(storage);
  for (const key of [
    preferencesKey,
    'snake.campaign.checkpoint.v1',
    'snake.campaign.life-progress.v1',
    'snake.prototype.checkpoint.v1',
    'snake.editor.boards.v1',
  ]) {
    storage.removeItem(key);
  }
}

export function saveRecord(storage: Storage, stage: string, score: number) {
  const records = loadRecords(storage);
  const previous = records.find(record => record.stage === stage);
  if (previous && previous.score >= score) {
    return;
  }

  const next = [...records.filter(record => record.stage !== stage), { stage, score }];
  next.sort((a, b) => a.stage.localeCompare(b.stage));
  storage.setItem(recordsKey, JSON.stringify(next));
}
