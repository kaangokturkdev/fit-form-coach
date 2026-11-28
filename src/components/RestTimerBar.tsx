import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, Vibration, View } from 'react-native';
import { colors, radius, spacing } from '../theme';

interface Props {
  secondsLeft: number;
  exerciseName: string;
  onTick: () => void;
  onAdjust: (delta: number) => void;
  onDismiss: () => void;
}

export function RestTimerBar({
  secondsLeft,
  exerciseName,
  onTick,
  onAdjust,
  onDismiss,
}: Props) {
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const id = setInterval(() => {
      onTick();
    }, 1000);
    return () => clearInterval(id);
  }, [secondsLeft, onTick]);

  useEffect(() => {
    if (secondsLeft === 0) {
      Vibration.vibrate([0, 250, 120, 250]);
    }
  }, [secondsLeft]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const isDone = secondsLeft <= 0;

  return (
    <View style={[styles.container, isDone && styles.containerDone]}>
      <View style={styles.left}>
        <Text style={styles.label}>
          {isDone ? 'Dinlenme bitti! Sıradaki sete geç' : `Dinlenme · ${exerciseName}`}
        </Text>
        <Text style={styles.timer}>
          {mins}:{secs}
        </Text>
      </View>

      <View style={styles.actions}>
        {!isDone && (
          <TouchableOpacity
            style={styles.pillBtn}
            onPress={() => onAdjust(15)}
            accessibilityLabel="15 saniye ekle"
          >
            <Text style={styles.pillText}>+15 sn</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.closeBtn} onPress={onDismiss}>
          <Text style={styles.closeText}>{isDone ? 'Tamam' : 'Atla'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderTopWidth: 1,
    borderTopColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  containerDone: {
    backgroundColor: colors.primaryDark,
    borderTopColor: colors.white,
  },
  left: {
    flex: 1,
    paddingRight: spacing.sm,
  },
  label: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: '600',
  },
  timer: {
    color: colors.white,
    fontSize: 22,
    fontWeight: '800',
    fontVariant: ['tabular-nums'],
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pillBtn: {
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radius.full,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: '700',
  },
  closeBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.full,
  },
  closeText: {
    color: colors.bg,
    fontSize: 13,
    fontWeight: '800',
  },
});
