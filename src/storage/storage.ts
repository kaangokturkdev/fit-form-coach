import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, DailyHabits } from '../types';

const STORAGE_KEY = 'fit_form_coach_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const EMPTY_HABITS: DailyHabits = {
  proteinGrams: 0,
  waterMl: 0,
  caloriesKcal: 0,
  steps: 0,
  vitaminC: false,
  collagen: false,
  sunscreen: false,
  sleep7h: false,
};

export const DEFAULT_STATE: AppState = {
  profile: {
    currentWeightKg: 148,
    targetWeightKg: 95,
    dailyCalorieTarget: 2200,
    dailyStepTarget: 7000,
    currentWeek: 1,
    nextDayId: 'A',
    daysPerWeek: 3,
    trainingWeekdays: [1, 3, 5],
  },
  sessions: [],
  habitsByDate: {},
  weightHistory: [],
  measurements: [],
  waterReminder: {
    enabled: false,
    intervalHours: 2,
    startHour: 9,
    endHour: 22,
  },
  exerciseOrderByDay: {},
};

export async function loadAppState(): Promise<AppState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;

    // Eski günlük kayıtlarda caloriesKcal / steps yoksa 0 ile tamamla
    const normalizedHabits: Record<string, DailyHabits> = {};
    for (const [dateKey, h] of Object.entries(parsed.habitsByDate ?? {})) {
      normalizedHabits[dateKey] = { ...EMPTY_HABITS, ...h };
    }

    return {
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile ?? {}) },
      sessions: parsed.sessions ?? [],
      habitsByDate: normalizedHabits,
      weightHistory: parsed.weightHistory ?? [],
      measurements: parsed.measurements ?? [],
      waterReminder: {
        ...DEFAULT_STATE.waterReminder,
        ...(parsed.waterReminder ?? {}),
      },
      exerciseOrderByDay: parsed.exerciseOrderByDay ?? {},
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export async function saveAppState(state: AppState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Sessizce yoksay
  }
}
