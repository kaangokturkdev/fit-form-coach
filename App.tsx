import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { RestTimerBar } from './src/components/RestTimerBar';
import { getDayRotation, getNextDayId } from './src/data/program';
import { HabitsScreen } from './src/screens/HabitsScreen';
import { ProgressScreen } from './src/screens/ProgressScreen';
import { WorkoutScreen } from './src/screens/WorkoutScreen';
import {
  DEFAULT_STATE,
  EMPTY_HABITS,
  getTodayKey,
  loadAppState,
  saveAppState,
} from './src/storage/storage';
import { colors } from './src/theme';
import {
  AppState,
  BodyMeasurement,
  DailyHabits,
  DayId,
  DaysPerWeek,
  UserProfile,
  WaterReminderSettings,
  WeightEntry,
  WorkoutSessionRecord,
} from './src/types';

type TabKey = 'workout' | 'habits' | 'progress';

export default function App() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<TabKey>('workout');

  const [restTimer, setRestTimer] = useState<{
    secondsLeft: number;
    exerciseName: string;
  } | null>(null);

  useEffect(() => {
    loadAppState().then((loaded) => {
      setState(loaded);
      setReady(true);
    });
  }, []);

  const persist = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => {
      const next = updater(prev);
      saveAppState(next);
      return next;
    });
  }, []);

  const handleCompleteWorkout = useCallback(
    (record: WorkoutSessionRecord) => {
      persist((prev) => {
        const nextSessions = [record, ...prev.sessions];
        const perWeek = prev.profile.daysPerWeek ?? 3;
        const nextDayId = getNextDayId(record.dayId, perWeek);
        // Haftalık gün sayısı kadar antrenmanda bir sonraki haftaya otomatik geç
        const shouldAdvanceWeek = nextSessions.length % perWeek === 0;
        const nextWeek = shouldAdvanceWeek
          ? Math.min(16, prev.profile.currentWeek + 1)
          : prev.profile.currentWeek;

        return {
          ...prev,
          sessions: nextSessions,
          profile: {
            ...prev.profile,
            nextDayId,
            currentWeek: nextWeek,
          },
        };
      });
      setRestTimer(null);
    },
    [persist]
  );

  const handleDeleteWorkout = useCallback(
    (sessionId: string) => {
      persist((prev) => {
        const target = prev.sessions.find((s) => s.id === sessionId);
        if (!target) return prev;

        const wasLatest = prev.sessions[0]?.id === sessionId;
        const hadAdvancedWeek =
          wasLatest &&
          prev.sessions.length % (prev.profile.daysPerWeek ?? 3) === 0 && prev.profile.currentWeek > 1;
        const nextSessions = prev.sessions.filter((s) => s.id !== sessionId);

        const currentRotation = getDayRotation(prev.profile.daysPerWeek ?? 3);
        const canRevertDay = wasLatest && currentRotation.includes(target.dayId);

        return {
          ...prev,
          sessions: nextSessions,
          profile: {
            ...prev.profile,
            nextDayId: canRevertDay ? target.dayId : prev.profile.nextDayId,
            currentWeek: hadAdvancedWeek
              ? prev.profile.currentWeek - 1
              : prev.profile.currentWeek,
          },
        };
      });
    },
    [persist]
  );

  const todayKey = getTodayKey();
  const todayHabits = state.habitsByDate[todayKey] ?? EMPTY_HABITS;

  const handleUpdateHabits = useCallback(
    (nextHabits: DailyHabits) => {
      persist((prev) => ({
        ...prev,
        habitsByDate: {
          ...prev.habitsByDate,
          [todayKey]: nextHabits,
        },
      }));
    },
    [persist, todayKey]
  );

  const handleUpdateWaterReminder = useCallback(
    (waterReminder: WaterReminderSettings) => {
      persist((prev) => ({ ...prev, waterReminder }));
    },
    [persist]
  );

  const handleUpdateProfile = useCallback(
    (profile: UserProfile) => {
      persist((prev) => ({ ...prev, profile }));
    },
    [persist]
  );

  const handleAddWeight = useCallback(
    (entry: WeightEntry) => {
      persist((prev) => ({
        ...prev,
        weightHistory: [
          entry,
          ...prev.weightHistory.filter((w) => w.date !== entry.date),
        ],
      }));
    },
    [persist]
  );

  const handleAddMeasurement = useCallback(
    (entry: BodyMeasurement) => {
      persist((prev) => ({
        ...prev,
        measurements: [entry, ...prev.measurements],
      }));
    },
    [persist]
  );

  const handleDeleteMeasurement = useCallback(
    (id: string) => {
      persist((prev) => ({
        ...prev,
        measurements: prev.measurements.filter((m) => m.id !== id),
      }));
    },
    [persist]
  );

  const handleReorderExercises = useCallback(
    (dayId: DayId, orderedIds: string[] | null) => {
      persist((prev) => {
        const nextMap = { ...prev.exerciseOrderByDay };
        if (orderedIds === null) {
          delete nextMap[dayId];
        } else {
          nextMap[dayId] = orderedIds;
        }
        return { ...prev, exerciseOrderByDay: nextMap };
      });
    },
    [persist]
  );

  const handleUpdateSchedule = useCallback(
    (daysPerWeek: DaysPerWeek, trainingWeekdays: number[]) => {
      persist((prev) => {
        const rotation = getDayRotation(daysPerWeek);
        const keepNext =
          prev.profile.daysPerWeek === daysPerWeek &&
          rotation.includes(prev.profile.nextDayId);
        return {
          ...prev,
          profile: {
            ...prev.profile,
            daysPerWeek,
            trainingWeekdays: [...trainingWeekdays].sort((a, b) => a - b),
            nextDayId: keepNext ? prev.profile.nextDayId : rotation[0],
          },
        };
      });
    },
    [persist]
  );

  const handleTickRest = useCallback(() => {
    setRestTimer((curr) =>
      curr ? { ...curr, secondsLeft: Math.max(0, curr.secondsLeft - 1) } : null
    );
  }, []);

  if (!ready) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.loadingWrap}>
          <ActivityIndicator color={colors.primary} size="large" />
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.body}>
          {tab === 'workout' && (
            <WorkoutScreen
              profile={state.profile}
              sessions={state.sessions}
              exerciseOrderByDay={state.exerciseOrderByDay}
              onReorderExercises={handleReorderExercises}
              onUpdateSchedule={handleUpdateSchedule}
              onStartRest={(seconds, exerciseName) =>
                setRestTimer({ secondsLeft: seconds, exerciseName })
              }
              onCompleteWorkout={handleCompleteWorkout}
            />
          )}
          {tab === 'habits' && (
            <HabitsScreen
              profile={state.profile}
              habits={todayHabits}
              waterReminder={state.waterReminder}
              onUpdateHabits={handleUpdateHabits}
              onUpdateWaterReminder={handleUpdateWaterReminder}
            />
          )}
          {tab === 'progress' && (
            <ProgressScreen
              profile={state.profile}
              sessions={state.sessions}
              weightHistory={state.weightHistory}
              measurements={state.measurements}
              onUpdateProfile={handleUpdateProfile}
              onAddWeight={handleAddWeight}
              onDeleteWorkout={handleDeleteWorkout}
              onAddMeasurement={handleAddMeasurement}
              onDeleteMeasurement={handleDeleteMeasurement}
            />
          )}
        </View>

        {restTimer && (
          <RestTimerBar
            secondsLeft={restTimer.secondsLeft}
            exerciseName={restTimer.exerciseName}
            onTick={handleTickRest}
            onAdjust={(delta) =>
              setRestTimer((curr) =>
                curr
                  ? { ...curr, secondsLeft: Math.max(0, curr.secondsLeft + delta) }
                  : null
              )
            }
            onDismiss={() => setRestTimer(null)}
          />
        )}

        {/* Alt Navigasyon Çubuğu */}
        <View style={styles.tabBar}>
          {[
            { key: 'workout' as const, label: '🏋️ Antrenman' },
            { key: 'habits' as const, label: '💧 Cilt & Beslenme' },
            { key: 'progress' as const, label: '📈 İlerleme' },
          ].map((item) => {
            const active = tab === item.key;
            return (
              <TouchableOpacity
                key={item.key}
                style={[styles.tabItem, active && styles.tabItemActive]}
                onPress={() => setTab(item.key)}
              >
                <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    backgroundColor: colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 6,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 12,
  },
  tabItemActive: {
    backgroundColor: colors.primarySoft,
  },
  tabLabel: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '700',
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: '800',
  },
});
