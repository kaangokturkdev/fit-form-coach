export type DayId = 'A' | 'B' | 'C' | 'U1' | 'L1' | 'U2' | 'L2' | 'F';

export type DaysPerWeek = 3 | 4 | 5;

export interface ExerciseDef {
  id: string;
  name: string;
  turkishSubtitle: string;
  muscleGroup: string;
  defaultSets: number;
  repMin: number;
  repMax: number;
  restSeconds: number;
  incrementKg: number;
  defaultStartKg: number;
  formCue: string;
  skinBenefitNote: string;
  inhaleCue: string;
  exhaleCue: string;
  exertionLabel: string;
  returnLabel: string;
  primaryMuscles: string[];
  secondaryMuscles: string[];
}

export interface WorkoutDay {
  id: DayId;
  shortLabel: string;
  title: string;
  subtitle: string;
  cardioNote: string;
  exercises: ExerciseDef[];
}

export interface PhaseDef {
  id: number;
  name: string;
  weekStart: number;
  weekEnd: number;
  setsOverride?: number;
  repRangeLabel: string;
  rpeLabel: string;
  rirNote: string;
  goal: string;
}

export interface SetLog {
  weightKg: number;
  reps: number;
  completed: boolean;
}

export interface ExerciseHistoryEntry {
  date: string;
  sets: SetLog[];
}

export interface WorkoutSessionRecord {
  id: string;
  date: string;
  dayId: DayId;
  weekNumber: number;
  totalSetsCompleted: number;
  cardioDone: boolean;
  exercises: Record<string, SetLog[]>;
}

export interface DailyHabits {
  proteinGrams: number;
  waterMl: number;
  caloriesKcal: number;
  steps: number;
  vitaminC: boolean;
  collagen: boolean;
  sunscreen: boolean;
  sleep7h: boolean;
}

export interface WeightEntry {
  date: string; // YYYY-MM-DD
  weightKg: number;
}

export interface BodyMeasurement {
  id: string;
  date: string; // YYYY-MM-DD
  waistCm?: number;
  chestCm?: number;
  armCm?: number;
  thighCm?: number;
}

export interface UserProfile {
  currentWeightKg: number;
  targetWeightKg: number;
  dailyCalorieTarget: number;
  dailyStepTarget: number;
  currentWeek: number; // 1..16
  nextDayId: DayId;
  daysPerWeek: DaysPerWeek;
  trainingWeekdays: number[]; // ISO: 1=Pazartesi ... 7=Pazar
}

export interface WaterReminderSettings {
  enabled: boolean;
  intervalHours: 1 | 1.5 | 2 | 3;
  startHour: number;
  endHour: number;
}

export interface AppState {
  profile: UserProfile;
  sessions: WorkoutSessionRecord[];
  habitsByDate: Record<string, DailyHabits>;
  weightHistory: WeightEntry[];
  measurements: BodyMeasurement[];
  waterReminder: WaterReminderSettings;
  exerciseOrderByDay: Partial<Record<DayId, string[]>>;
}
