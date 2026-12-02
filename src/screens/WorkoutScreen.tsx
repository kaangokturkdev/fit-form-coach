import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native';
import { DraggableItem } from '../components/DraggableItem';
import { ExerciseGuideModal } from '../components/ExerciseGuideModal';
import {
  getPhaseForWeek,
  getDayRotation,
  getProgressionSuggestion,
  getTodayIsoWeekday,
  DEFAULT_WEEKDAYS,
  WEEKDAY_FULL,
  WEEKDAY_SHORT,
  WORKOUT_DAYS,
} from '../data/program';
import { getTodayKey } from '../storage/storage';
import { colors, radius, spacing } from '../theme';
import {
  DayId,
  DaysPerWeek,
  ExerciseDef,
  SetLog,
  UserProfile,
  WorkoutSessionRecord,
} from '../types';

interface Props {
  profile: UserProfile;
  sessions: WorkoutSessionRecord[];
  exerciseOrderByDay: Partial<Record<DayId, string[]>>;
  onReorderExercises: (dayId: DayId, orderedIds: string[] | null) => void;
  onUpdateSchedule: (daysPerWeek: DaysPerWeek, weekdays: number[]) => void;
  onStartRest: (seconds: number, exerciseName: string) => void;
  onCompleteWorkout: (record: WorkoutSessionRecord) => void;
}

export function WorkoutScreen({
  profile,
  sessions,
  exerciseOrderByDay,
  onReorderExercises,
  onUpdateSchedule,
  onStartRest,
  onCompleteWorkout,
}: Props) {
  const [selectedDayId, setSelectedDayId] = useState<DayId>(profile.nextDayId);
  const [warmupDone, setWarmupDone] = useState(false);
  const [cardioDone, setCardioDone] = useState(false);
  const [activeGuideEx, setActiveGuideEx] = useState<ExerciseDef | null>(null);
  const [reorderMode, setReorderMode] = useState(false);
  const [logs, setLogs] = useState<Record<string, SetLog[]>>({});
  const [scheduleOpen, setScheduleOpen] = useState(false);

  const daysPerWeek: DaysPerWeek = profile.daysPerWeek ?? 3;
  const trainingWeekdays = useMemo(() => {
    const list = profile.trainingWeekdays ?? DEFAULT_WEEKDAYS[daysPerWeek];
    return list.length === daysPerWeek ? [...list].sort((a, b) => a - b) : DEFAULT_WEEKDAYS[daysPerWeek];
  }, [profile.trainingWeekdays, daysPerWeek]);
  const rotation = getDayRotation(daysPerWeek);

  const [draftDays, setDraftDays] = useState<DaysPerWeek>(daysPerWeek);
  const [draftWeekdays, setDraftWeekdays] = useState<number[]>(trainingWeekdays);

  const openSchedule = () => {
    setDraftDays(daysPerWeek);
    setDraftWeekdays(trainingWeekdays);
    setScheduleOpen(true);
  };

  const chooseDraftDays = (n: DaysPerWeek) => {
    setDraftDays(n);
    setDraftWeekdays(DEFAULT_WEEKDAYS[n]);
  };

  const toggleDraftWeekday = (wd: number) => {
    setDraftWeekdays((prev) => {
      if (prev.includes(wd)) return prev.filter((x) => x !== wd);
      if (prev.length >= draftDays) return prev; // limit dolu
      return [...prev, wd].sort((a, b) => a - b);
    });
  };

  const saveSchedule = () => {
    if (draftWeekdays.length !== draftDays) return;
    onUpdateSchedule(draftDays, draftWeekdays);
    setScheduleOpen(false);
  };

  const todayIso = getTodayIsoWeekday();
  const todayIdx = trainingWeekdays.indexOf(todayIso);
  const isTrainingToday = todayIdx !== -1;
  const nextTrainingWeekday =
    trainingWeekdays.find((w) => w > todayIso) ?? trainingWeekdays[0];

  useEffect(() => {
    const r = getDayRotation(profile.daysPerWeek ?? 3);
    setSelectedDayId(r.includes(profile.nextDayId) ? profile.nextDayId : r[0]);
  }, [profile.nextDayId, profile.daysPerWeek]);

  const phase = useMemo(
    () => getPhaseForWeek(profile.currentWeek),
    [profile.currentWeek]
  );
  const day = WORKOUT_DAYS[selectedDayId] ?? WORKOUT_DAYS[rotation[0]];

  // Kullanıcının özel sıralamasına göre hareket listesini oluştur
  const orderedExercises = useMemo(() => {
    const customIds = exerciseOrderByDay[selectedDayId];
    if (!customIds || customIds.length === 0) return day.exercises;
    const byId = new Map(day.exercises.map((e) => [e.id, e]));
    const ordered: ExerciseDef[] = [];
    for (const id of customIds) {
      const found = byId.get(id);
      if (found) {
        ordered.push(found);
        byId.delete(id);
      }
    }
    // Yeni eklenen hareketler varsa sona ekle
    for (const leftover of byId.values()) {
      ordered.push(leftover);
    }
    return ordered;
  }, [day.exercises, exerciseOrderByDay, selectedDayId]);

  const moveExercise = (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= orderedExercises.length) return;
    const ids = orderedExercises.map((e) => e.id);
    const temp = ids[index];
    ids[index] = ids[targetIdx];
    ids[targetIdx] = temp;
    onReorderExercises(selectedDayId, ids);
  };

  // Basılı tutup sürükleyerek yer değiştirme (hem ana kartlarda hem Sırala modunda)
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const draggingIdRef = useRef<string | null>(null);
  const dragAnimY = useRef(new Animated.Value(0)).current;
  const dragAnchorYRef = useRef(0);
  const dragShiftRef = useRef(0);
  const lastPageYRef = useRef(0);
  const itemHeightsRef = useRef<Record<string, number>>({});

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView> | null>(null);
  const scrollOffsetRef = useRef(0);
  const contentHeightRef = useRef(0);
  const viewportHeightRef = useRef(Dimensions.get('window').height);
  const edgeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const orderedRef = useRef(orderedExercises);
  orderedRef.current = orderedExercises;
  const selectedDayRef = useRef(selectedDayId);
  selectedDayRef.current = selectedDayId;
  const reorderModeRef = useRef(reorderMode);
  reorderModeRef.current = reorderMode;
  const onReorderRef = useRef(onReorderExercises);
  onReorderRef.current = onReorderExercises;

  const stopEdgeScroll = useCallback(() => {
    if (edgeTimerRef.current) {
      clearInterval(edgeTimerRef.current);
      edgeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopEdgeScroll();
  }, [stopEdgeScroll]);

  const evaluateDragPosition = useCallback(
    (pageY: number) => {
      const activeId = draggingIdRef.current;
      if (!activeId) return;

      const list = orderedRef.current;
      const gap = reorderModeRef.current ? 8 : spacing.sm;
      let curIdx = list.findIndex((e) => e.id === activeId);
      if (curIdx === -1) return;

      let dy = pageY - dragAnchorYRef.current - dragShiftRef.current;

      // Aşağı doğru komşu kartın ortasını geçtiyse anlık yer değiştir
      if (curIdx < list.length - 1) {
        const nextId = list[curIdx + 1].id;
        const nextH = itemHeightsRef.current[nextId] ?? (reorderModeRef.current ? 64 : 260);
        if (dy > nextH * 0.52) {
          const ids = list.map((e) => e.id);
          [ids[curIdx], ids[curIdx + 1]] = [ids[curIdx + 1], ids[curIdx]];
          dragShiftRef.current += nextH + gap;
          dy = pageY - dragAnchorYRef.current - dragShiftRef.current;
          onReorderRef.current(selectedDayRef.current, ids);
          if (Platform.OS !== 'web') Vibration.vibrate(15);
        }
      }

      // Yukarı doğru komşu kartın ortasını geçtiyse anlık yer değiştir
      if (curIdx > 0) {
        const prevId = list[curIdx - 1].id;
        const prevH = itemHeightsRef.current[prevId] ?? (reorderModeRef.current ? 64 : 260);
        if (dy < -prevH * 0.52) {
          const ids = list.map((e) => e.id);
          [ids[curIdx], ids[curIdx - 1]] = [ids[curIdx - 1], ids[curIdx]];
          dragShiftRef.current -= prevH + gap;
          dy = pageY - dragAnchorYRef.current - dragShiftRef.current;
          onReorderRef.current(selectedDayRef.current, ids);
          if (Platform.OS !== 'web') Vibration.vibrate(15);
        }
      }

      dragAnimY.setValue(dy);
    },
    [dragAnimY]
  );

  const startEdgeScrollLoop = useCallback(() => {
    stopEdgeScroll();
    edgeTimerRef.current = setInterval(() => {
      if (!draggingIdRef.current) return;
      const winH = Dimensions.get('window').height;
      const y = lastPageYRef.current;
      const edgeZone = 110;
      let delta = 0;

      if (y < edgeZone) {
        delta = -8;
      } else if (y > winH - edgeZone) {
        delta = 8;
      }

      if (delta !== 0) {
        const maxScroll = Math.max(0, contentHeightRef.current - viewportHeightRef.current);
        const nextOffset = Math.max(0, Math.min(maxScroll, scrollOffsetRef.current + delta));
        const actualDelta = nextOffset - scrollOffsetRef.current;
        if (Math.abs(actualDelta) > 0.5) {
          scrollOffsetRef.current = nextOffset;
          dragAnchorYRef.current -= actualDelta;
          scrollRef.current?.scrollTo({ y: nextOffset, animated: false });
          evaluateDragPosition(lastPageYRef.current);
        }
      }
    }, 16);
  }, [evaluateDragPosition, stopEdgeScroll]);

  const handleLayoutHeight = useCallback((id: string, height: number) => {
    if (height > 0) itemHeightsRef.current[id] = height;
  }, []);

  const setScrollLocked = useCallback((locked: boolean) => {
    const node = scrollRef.current as
      | (React.ComponentRef<typeof ScrollView> & {
          setNativeProps?: (props: { scrollEnabled: boolean }) => void;
        })
      | null;
    node?.setNativeProps?.({ scrollEnabled: !locked });
  }, []);

  const handleDragStart = useCallback(
    (id: string, pageY: number) => {
      draggingIdRef.current = id;
      dragAnchorYRef.current = pageY;
      dragShiftRef.current = 0;
      lastPageYRef.current = pageY;
      dragAnimY.setValue(0);
      setScrollLocked(true);
      setDraggingId(id);
      if (Platform.OS !== 'web') Vibration.vibrate(25);
      startEdgeScrollLoop();
    },
    [dragAnimY, setScrollLocked, startEdgeScrollLoop]
  );

  const handleDragMove = useCallback(
    (pageY: number) => {
      lastPageYRef.current = pageY;
      evaluateDragPosition(pageY);
    },
    [evaluateDragPosition]
  );

  const handleDragEnd = useCallback(() => {
    stopEdgeScroll();
    draggingIdRef.current = null;
    setDraggingId(null);
    setScrollLocked(false);
    Animated.spring(dragAnimY, {
      toValue: 0,
      useNativeDriver: true,
      speed: 28,
      bounciness: 4,
    }).start();
  }, [dragAnimY, setScrollLocked, stopEdgeScroll]);

  // Gün veya faz değiştiğinde önerilen başlangıç ağırlıklarıyla setleri hazırla
  useEffect(() => {
    const initial: Record<string, SetLog[]> = {};
    for (const ex of day.exercises) {
      const suggestion = getProgressionSuggestion(ex, sessions);
      const setCount = phase.setsOverride ?? ex.defaultSets;
      initial[ex.id] = Array.from({ length: setCount }, () => ({
        weightKg: suggestion.recommendedKg,
        reps: ex.repMin,
        completed: false,
      }));
    }
    setLogs(initial);
    setWarmupDone(false);
    setCardioDone(false);
  }, [selectedDayId, profile.currentWeek, sessions.length]);

  const updateSet = (
    exId: string,
    setIdx: number,
    patch: Partial<SetLog>,
    restSeconds?: number,
    exName?: string
  ) => {
    setLogs((prev) => {
      const currentList = prev[exId] ?? [];
      const prevWeight = currentList[setIdx]?.weightKg;
      const updated = currentList.map((item, i) => {
        if (i === setIdx) return { ...item, ...patch };
        // Ağırlık değiştirildiğinde henüz tamamlanmamış ve aynı eski ağırlıktaki sonraki setleri de güncelle
        if (
          patch.weightKg !== undefined &&
          i > setIdx &&
          !item.completed &&
          item.weightKg === prevWeight
        ) {
          return { ...item, weightKg: patch.weightKg };
        }
        return item;
      });
      return { ...prev, [exId]: updated };
    });

    if (patch.completed === true && restSeconds && exName) {
      onStartRest(restSeconds, exName);
    }
  };

  const addSet = (ex: ExerciseDef) => {
    setLogs((prev) => {
      const currentList = prev[ex.id] ?? [];
      const last = currentList[currentList.length - 1];
      const nextSet: SetLog = {
        weightKg: last ? last.weightKg : ex.defaultStartKg,
        reps: last ? last.reps : ex.repMin,
        completed: false,
      };
      return { ...prev, [ex.id]: [...currentList, nextSet] };
    });
  };

  const removeLastSet = (exId: string) => {
    setLogs((prev) => {
      const currentList = prev[exId] ?? [];
      if (currentList.length <= 1) return prev;
      return { ...prev, [exId]: currentList.slice(0, -1) };
    });
  };

  const totalSets = Object.values(logs).reduce((acc, s) => acc + s.length, 0);
  const completedSets = Object.values(logs).reduce(
    (acc, s) => acc + s.filter((x) => x.completed).length,
    0
  );

  const handleFinish = () => {
    if (completedSets === 0) {
      Alert.alert(
        'Henüz set işaretlenmedi',
        'Antrenmanı kaydetmek için en az 1 seti tamamlandı olarak işaretleyin.'
      );
      return;
    }

    const record: WorkoutSessionRecord = {
      id: `${Date.now()}`,
      date: getTodayKey(),
      dayId: selectedDayId,
      weekNumber: profile.currentWeek,
      totalSetsCompleted: completedSets,
      cardioDone,
      exercises: logs,
    };

    onCompleteWorkout(record);
    Alert.alert(
      'Tebrikler! Antrenman Kaydedildi',
      `${completedSets} set tamamlandı. Bir sonraki antrenman için ağırlık önerilerin otomatik güncellendi.`
    );
  };

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.screen}
      contentContainerStyle={styles.content}
      scrollEnabled={!draggingId}
      scrollEventThrottle={16}
      onScroll={(e) => {
        scrollOffsetRef.current = e.nativeEvent.contentOffset.y;
      }}
      onContentSizeChange={(_, h) => {
        contentHeightRef.current = h;
      }}
      onLayout={(e) => {
        viewportHeightRef.current = e.nativeEvent.layout.height;
      }}
    >
      {/* Üst Başlık ve Faz Bilgisi */}
      <View style={styles.heroCard}>
        <View style={styles.heroTop}>
          <View style={styles.weekBadge}>
            <Text style={styles.weekBadgeText}>
              {profile.currentWeek}. Hafta / 16
            </Text>
          </View>
          <Text style={styles.rpeBadge}>{phase.rpeLabel}</Text>
        </View>
        <Text style={styles.phaseTitle}>{phase.name}</Text>
        <Text style={styles.phaseSub}>
          Hedef: {phase.repRangeLabel} · {phase.rirNote}
        </Text>

        <View style={styles.scheduleRow}>
          <View style={{ flex: 1, paddingRight: 8 }}>
            <Text style={styles.scheduleSummary}>
              📅 Haftada {daysPerWeek} gün ·{' '}
              {trainingWeekdays.map((w) => WEEKDAY_SHORT[w]).join(', ')}
            </Text>
            <Text style={styles.todayText}>
              {isTrainingToday
                ? '💪 Bugün antrenman günü!'
                : `😴 Bugün dinlenme · Sonraki: ${WEEKDAY_FULL[nextTrainingWeekday]}`}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.scheduleBtn}
            onPress={() => (scheduleOpen ? setScheduleOpen(false) : openSchedule())}
          >
            <Text style={styles.scheduleBtnText}>
              {scheduleOpen ? 'Kapat' : '⚙️ Gün Ayarı'}
            </Text>
          </TouchableOpacity>
        </View>

        {scheduleOpen ? (
          <View style={styles.schedulePanel}>
            <Text style={styles.scheduleLabel}>Haftada kaç gün?</Text>
            <View style={styles.freqRow}>
              {([3, 4, 5] as DaysPerWeek[]).map((n) => {
                const active = draftDays === n;
                return (
                  <TouchableOpacity
                    key={n}
                    style={[styles.freqBtn, active && styles.freqBtnActive]}
                    onPress={() => chooseDraftDays(n)}
                  >
                    <Text style={[styles.freqNum, active && styles.freqTextActive]}>
                      {n} gün
                    </Text>
                    <Text style={[styles.freqSub, active && styles.freqTextActive]}>
                      {n === 3 ? 'Tüm Vücut' : n === 4 ? 'Üst / Alt' : 'Üst/Alt + Kol'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.scheduleLabel}>
              Hangi günler? ({draftWeekdays.length}/{draftDays} seçildi)
            </Text>
            <View style={styles.weekdayRow}>
              {[1, 2, 3, 4, 5, 6, 7].map((wd) => {
                const active = draftWeekdays.includes(wd);
                const full = !active && draftWeekdays.length >= draftDays;
                return (
                  <TouchableOpacity
                    key={wd}
                    style={[
                      styles.weekdayChip,
                      active && styles.weekdayChipActive,
                      full && styles.weekdayChipDisabled,
                    ]}
                    onPress={() => toggleDraftWeekday(wd)}
                  >
                    <Text style={[styles.weekdayText, active && styles.freqTextActive]}>
                      {WEEKDAY_SHORT[wd]}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.scheduleHint}>
              {draftDays === 3
                ? 'Yeni başlayanlar için önerilen: 3 gün tüm vücut (araya 1 gün dinlenme).'
                : draftDays === 4
                ? '4 gün: Üst ve alt vücut dönüşümlü. Her kas haftada 2 kez çalışır.'
                : '5 gün: 4 gün üst/alt + 1 hafif kol, core ve uzun kardiyo günü.'}
              {' '}Seçimi değiştirirsen sıradaki antrenman yeni programın 1. gününden başlar.
            </Text>

            <TouchableOpacity
              style={[
                styles.saveScheduleBtn,
                draftWeekdays.length !== draftDays && styles.saveScheduleBtnDisabled,
              ]}
              disabled={draftWeekdays.length !== draftDays}
              onPress={saveSchedule}
            >
              <Text style={styles.saveScheduleText}>
                {draftWeekdays.length === draftDays
                  ? 'Kaydet'
                  : `${draftDays - draftWeekdays.length} gün daha seç`}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}
      </View>

      {/* Gün Seçici (seçilen hafta günlerine göre) */}
      <View style={styles.dayTabs}>
        {rotation.map((id, idx) => {
          const d = WORKOUT_DAYS[id];
          const active = selectedDayId === id;
          const isNext = profile.nextDayId === id;
          const wd = trainingWeekdays[idx];
          const isToday = wd === todayIso;
          return (
            <TouchableOpacity
              key={id}
              style={[styles.dayTab, active && styles.dayTabActive]}
              onPress={() => setSelectedDayId(id)}
            >
              <Text style={[styles.dayTabWeek, active && styles.dayTabTextActive]}>
                {WEEKDAY_SHORT[wd]}
                {isToday ? ' •' : ''}
              </Text>
              <Text
                style={[styles.dayTabCode, active && styles.dayTabTextActive]}
                numberOfLines={1}
              >
                {d.shortLabel}
              </Text>
              {isNext ? (
                <Text style={[styles.dayTabNext, active && styles.dayTabTextActive]}>
                  Sıradaki
                </Text>
              ) : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.dayHeaderRow}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text style={styles.dayWeekdayLabel}>
            {WEEKDAY_FULL[trainingWeekdays[rotation.indexOf(day.id)]] ?? ''}
          </Text>
          <Text style={styles.dayTitle}>{day.title}</Text>
          <Text style={styles.daySub}>{day.subtitle}</Text>
        </View>
        <TouchableOpacity
          style={[styles.reorderBtn, reorderMode && styles.reorderBtnActive]}
          onPress={() => setReorderMode((v) => !v)}
        >
          <Text
            style={[
              styles.reorderBtnText,
              reorderMode && styles.reorderBtnTextActive,
            ]}
          >
            {reorderMode ? '✓ Bitti' : '↕️ Sırala'}
          </Text>
        </TouchableOpacity>
      </View>

      {reorderMode ? (
        <View style={styles.reorderPanel}>
          <View style={styles.reorderPanelTop}>
            <Text style={styles.reorderHint}>
              Hareketin üstüne basılı tutup (veya ☰ tutamacından) aşağı/yukarı sürükle
            </Text>
            {exerciseOrderByDay[selectedDayId] ? (
              <TouchableOpacity
                onPress={() => onReorderExercises(selectedDayId, null)}
              >
                <Text style={styles.resetOrderText}>Varsayılan</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          {orderedExercises.map((ex, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === orderedExercises.length - 1;
            return (
              <DraggableItem
                key={ex.id}
                id={ex.id}
                isDragging={draggingId === ex.id}
                dragAnimY={dragAnimY}
                longPressMs={120}
                style={styles.reorderRow}
                draggingStyle={styles.cardDragging}
                onLayoutHeight={handleLayoutHeight}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
              >
                {({ gripPanHandlers, longPressHandlers }) => (
                  <View style={styles.reorderRowInner}>
                    <View style={styles.gripHandle} {...gripPanHandlers}>
                      <Text style={styles.gripText}>☰</Text>
                    </View>
                    <View style={styles.reorderBadge}>
                      <Text style={styles.reorderBadgeText}>{idx + 1}</Text>
                    </View>
                    <View
                      style={{ flex: 1, paddingRight: 8 }}
                      {...longPressHandlers}
                    >
                      <Text style={styles.reorderExName}>{ex.name}</Text>
                      <Text style={styles.reorderExSub}>{ex.muscleGroup}</Text>
                    </View>
                    <View style={styles.reorderArrows}>
                      <TouchableOpacity
                        style={[styles.arrowBtn, isFirst && styles.arrowBtnDisabled]}
                        disabled={isFirst}
                        onPress={() => moveExercise(idx, -1)}
                      >
                        <Text style={styles.arrowText}>▲</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={[styles.arrowBtn, isLast && styles.arrowBtnDisabled]}
                        disabled={isLast}
                        onPress={() => moveExercise(idx, 1)}
                      >
                        <Text style={styles.arrowText}>▼</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
              </DraggableItem>
            );
          })}
        </View>
      ) : (
        <>
          {/* Isınma Kartı */}
          <TouchableOpacity
            style={[styles.miniCheckCard, warmupDone && styles.miniCheckCardDone]}
            onPress={() => setWarmupDone((v) => !v)}
          >
            <View style={[styles.checkCircle, warmupDone && styles.checkCircleDone]}>
              <Text style={styles.checkIcon}>{warmupDone ? '✓' : ''}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.miniCheckTitle}>1. Isınma (5 dk)</Text>
              <Text style={styles.miniCheckDesc}>
                Hafif yürüyüş veya bisiklet + omuz/kalça eklem açma
              </Text>
            </View>
          </TouchableOpacity>

          <Text style={styles.dragTipText}>
            💡 Hareketin başlığına basılı tutup (veya ☰ ile) aşağı/yukarı sürükleyerek sırasını değiştirebilirsin
          </Text>

          {/* Hareket Kartları */}
          {orderedExercises.map((ex, idx) => {
            const sets = logs[ex.id] ?? [];
            const suggestion = getProgressionSuggestion(ex, sessions);

            return (
              <DraggableItem
                key={ex.id}
                id={ex.id}
                isDragging={draggingId === ex.id}
                dragAnimY={dragAnimY}
                longPressMs={220}
                style={styles.exCard}
                draggingStyle={styles.cardDragging}
                onLayoutHeight={handleLayoutHeight}
                onDragStart={handleDragStart}
                onDragMove={handleDragMove}
                onDragEnd={handleDragEnd}
              >
                {({ gripPanHandlers, longPressHandlers, isDragging }) => (
                  <>
                    <View style={styles.exHeader}>
                      <View style={styles.gripHandle} {...gripPanHandlers}>
                        <Text style={styles.gripText}>☰</Text>
                      </View>
                      <View style={{ flex: 1 }} {...longPressHandlers}>
                        <Text style={styles.exIndex}>
                          {isDragging
                            ? '↕️ SÜRÜKLENİYOR · BIRAKMAK İÇİN KALDIR'
                            : `HAREKET ${idx + 1} · ${ex.muscleGroup.toUpperCase()}`}
                        </Text>
                        <Text style={styles.exName}>{ex.name}</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.animBtn}
                        onPress={() => setActiveGuideEx(ex)}
                      >
                        <Text style={styles.animBtnText}>▶ Animasyon</Text>
                      </TouchableOpacity>
                    </View>

            {/* Otomatik Ağırlık Önerisi Rozeti */}
            <View
              style={[
                styles.suggestionBanner,
                suggestion.shouldIncrease && styles.suggestionBannerBoost,
              ]}
            >
              <Text
                style={[
                  styles.suggestionText,
                  suggestion.shouldIncrease && styles.suggestionTextBoost,
                ]}
              >
                {suggestion.shouldIncrease ? '🚀 ' : '💡 '}
                {suggestion.message} · Dinlenme {ex.restSeconds} sn
              </Text>
            </View>

            {/* Hızlı Nefes Özeti */}
            <TouchableOpacity
              style={styles.quickBreathRow}
              onPress={() => setActiveGuideEx(ex)}
            >
              <Text style={styles.quickBreathInhale}>
                🌬️ Al: {ex.returnLabel}
              </Text>
              <Text style={styles.quickBreathSep}>•</Text>
              <Text style={styles.quickBreathExhale}>
                💨 Ver: {ex.exertionLabel}
              </Text>
            </TouchableOpacity>

            {/* Set Satırları */}
            <View style={styles.setHeaderRow}>
              <Text style={[styles.colHeader, { width: 34 }]}>SET</Text>
              <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>
                AĞIRLIK (KG)
              </Text>
              <Text style={[styles.colHeader, { flex: 1, textAlign: 'center' }]}>
                TEKRAR
              </Text>
              <Text style={[styles.colHeader, { width: 44, textAlign: 'center' }]}>
                BİTTİ
              </Text>
            </View>

            {sets.map((st, sIdx) => (
              <View
                key={sIdx}
                style={[styles.setRow, st.completed && styles.setRowDone]}
              >
                <Text style={styles.setNum}>{sIdx + 1}</Text>

                {/* Ağırlık Stepper */}
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      updateSet(ex.id, sIdx, {
                        weightKg: Math.max(0, st.weightKg - ex.incrementKg),
                      })
                    }
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepValue}>{st.weightKg}</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      updateSet(ex.id, sIdx, {
                        weightKg: st.weightKg + ex.incrementKg,
                      })
                    }
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                {/* Tekrar Stepper */}
                <View style={styles.stepper}>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      updateSet(ex.id, sIdx, { reps: Math.max(1, st.reps - 1) })
                    }
                  >
                    <Text style={styles.stepBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.stepValue}>{st.reps}</Text>
                  <TouchableOpacity
                    style={styles.stepBtn}
                    onPress={() =>
                      updateSet(ex.id, sIdx, { reps: st.reps + 1 })
                    }
                  >
                    <Text style={styles.stepBtnText}>+</Text>
                  </TouchableOpacity>
                </View>

                {/* Tamamlandı Butonu */}
                <TouchableOpacity
                  style={[
                    styles.doneBtn,
                    st.completed && styles.doneBtnActive,
                  ]}
                  onPress={() =>
                    updateSet(
                      ex.id,
                      sIdx,
                      { completed: !st.completed },
                      ex.restSeconds,
                      ex.name
                    )
                  }
                >
                  <Text
                    style={[
                      styles.doneBtnText,
                      st.completed && styles.doneBtnTextActive,
                    ]}
                  >
                    ✓
                  </Text>
                </TouchableOpacity>
              </View>
            ))}

            {/* İsteğe Bağlı Set Ekle / Kaldır */}
            <View style={styles.setActionsRow}>
              <TouchableOpacity
                style={styles.addSetBtn}
                onPress={() => addSet(ex)}
              >
                <Text style={styles.addSetBtnText}>+ Set Ekle</Text>
              </TouchableOpacity>
              {sets.length > 1 ? (
                <TouchableOpacity
                  style={styles.removeSetBtn}
                  onPress={() => removeLastSet(ex.id)}
                >
                  <Text style={styles.removeSetBtnText}>− Son Seti Sil</Text>
                </TouchableOpacity>
              ) : null}
            </View>
                  </>
                )}
              </DraggableItem>
        );
      })}

      {/* Kardiyo Kartı */}
      <TouchableOpacity
        style={[styles.miniCheckCard, cardioDone && styles.miniCheckCardDone]}
        onPress={() => setCardioDone((v) => !v)}
      >
        <View style={[styles.checkCircle, cardioDone && styles.checkCircleDone]}>
          <Text style={styles.checkIcon}>{cardioDone ? '✓' : ''}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.miniCheckTitle}>Son Bölüm: Düşük Darbeli Kardiyo</Text>
          <Text style={styles.miniCheckDesc}>{day.cardioNote}</Text>
        </View>
      </TouchableOpacity>

      {/* Kaydet Butonu */}
      <TouchableOpacity style={styles.finishBtn} onPress={handleFinish}>
        <Text style={styles.finishBtnText}>
          Antrenmanı Tamamla ({completedSets}/{totalSets} set)
        </Text>
      </TouchableOpacity>
        </>
      )}

      <ExerciseGuideModal
        exercise={activeGuideEx}
        onClose={() => setActiveGuideEx(null)}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 48, gap: spacing.sm },
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  weekBadge: {
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
  weekBadgeText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  rpeBadge: { color: colors.accent, fontSize: 12, fontWeight: '700' },
  phaseTitle: { color: colors.text, fontSize: 18, fontWeight: '800' },
  phaseSub: { color: colors.textMuted, fontSize: 12, marginTop: 4, lineHeight: 18 },
  dayTabs: { flexDirection: 'row', gap: 8, marginTop: 4 },
  dayTab: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingVertical: 10,
    paddingHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  dayTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  dayTabWeek: { color: colors.text, fontSize: 13, fontWeight: '800' },
  dayTabCode: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  dayTabTextActive: { color: colors.bg },
  dayTabNext: { color: colors.primary, fontSize: 9, fontWeight: '800', marginTop: 2 },
  dayWeekdayLabel: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  scheduleSummary: { color: colors.text, fontSize: 13, fontWeight: '700' },
  todayText: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  scheduleBtn: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  scheduleBtnText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  schedulePanel: { marginTop: spacing.sm, gap: 8 },
  scheduleLabel: { color: colors.text, fontSize: 13, fontWeight: '700', marginTop: 4 },
  freqRow: { flexDirection: 'row', gap: 8 },
  freqBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  freqBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  freqNum: { color: colors.text, fontSize: 15, fontWeight: '800' },
  freqSub: { color: colors.textMuted, fontSize: 10, marginTop: 2 },
  freqTextActive: { color: colors.bg },
  weekdayRow: { flexDirection: 'row', gap: 4 },
  weekdayChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weekdayChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  weekdayChipDisabled: { opacity: 0.4 },
  weekdayText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  scheduleHint: { color: colors.textMuted, fontSize: 11, lineHeight: 16 },
  saveScheduleBtn: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  saveScheduleBtnDisabled: { opacity: 0.5 },
  saveScheduleText: { color: colors.bg, fontSize: 14, fontWeight: '800' },
  dayHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 6,
    marginBottom: 2,
  },
  reorderBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  reorderBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  reorderBtnText: { color: colors.text, fontSize: 12, fontWeight: '800' },
  reorderBtnTextActive: { color: colors.bg },
  reorderPanel: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.primary,
    gap: 8,
  },
  reorderPanelTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  reorderHint: { color: colors.textMuted, fontSize: 12, flex: 1, paddingRight: 8 },
  resetOrderText: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  reorderRow: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.md,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reorderRowInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  gripHandle: {
    width: 30,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  gripText: { color: colors.textMuted, fontSize: 15, fontWeight: '800' },
  cardDragging: {
    borderColor: colors.primary,
    borderWidth: 2,
    backgroundColor: colors.surfaceAlt,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 14,
  },
  dragTipText: {
    color: colors.textMuted,
    fontSize: 11,
    paddingHorizontal: 4,
  },
  reorderBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  reorderBadgeText: { color: colors.primary, fontSize: 13, fontWeight: '900' },
  reorderExName: { color: colors.text, fontSize: 14, fontWeight: '800' },
  reorderExSub: { color: colors.textMuted, fontSize: 11, marginTop: 2 },
  reorderArrows: { flexDirection: 'row', gap: 6 },
  arrowBtn: {
    width: 36,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowBtnDisabled: { opacity: 0.3 },
  arrowText: { color: colors.text, fontSize: 14, fontWeight: '900' },
  dayTitle: { color: colors.text, fontSize: 19, fontWeight: '800' },
  daySub: { color: colors.textMuted, fontSize: 13, marginTop: 2 },
  miniCheckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  miniCheckCardDone: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  checkCircle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkCircleDone: { backgroundColor: colors.primary, borderColor: colors.primary },
  checkIcon: { color: colors.bg, fontWeight: '900', fontSize: 14 },
  miniCheckTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  miniCheckDesc: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  exCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  exHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  exIndex: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 0.4 },
  exName: { color: colors.text, fontSize: 17, fontWeight: '800', marginTop: 2 },
  animBtn: {
    backgroundColor: colors.accentSoft,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.accent,
  },
  animBtnText: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  quickBreathRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
  },
  quickBreathInhale: { color: colors.accent, fontSize: 11, fontWeight: '700' },
  quickBreathSep: { color: colors.textMuted, fontSize: 11 },
  quickBreathExhale: { color: colors.primary, fontSize: 11, fontWeight: '700' },
  suggestionBanner: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginTop: 10,
  },
  suggestionBannerBoost: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  suggestionText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  suggestionTextBoost: { color: colors.primary, fontWeight: '800' },
  cueBox: {
    marginTop: 8,
    padding: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    gap: 4,
  },
  cueText: { color: colors.textMuted, fontSize: 12, lineHeight: 18 },
  setHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  colHeader: { color: colors.textMuted, fontSize: 10, fontWeight: '800' },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 6,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceAlt,
    marginBottom: 6,
  },
  setRowDone: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  setNum: {
    width: 26,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
  },
  stepper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.bg,
    borderRadius: radius.sm,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  stepBtn: {
    width: 28,
    height: 28,
    borderRadius: 7,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepBtnText: { color: colors.text, fontSize: 16, fontWeight: '800' },
  stepValue: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  doneBtn: {
    width: 40,
    height: 36,
    borderRadius: radius.sm,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  doneBtnActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  doneBtnText: { color: colors.textMuted, fontSize: 16, fontWeight: '900' },
  doneBtnTextActive: { color: colors.bg },
  setActionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  addSetBtn: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderStyle: 'dashed',
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  addSetBtnText: { color: colors.accent, fontSize: 12, fontWeight: '800' },
  removeSetBtn: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  removeSetBtnText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  finishBtn: {
    marginTop: 8,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  finishBtnText: { color: colors.bg, fontSize: 16, fontWeight: '900' },
});
