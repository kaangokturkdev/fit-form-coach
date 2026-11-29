import React, { useEffect, useRef, useState } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, radius, spacing } from '../theme';
import { ExerciseDef } from '../types';
import { Exercise3DViewer } from './Exercise3DViewer';
import { ExerciseAnimationSvg } from './ExerciseAnimationSvg';

interface Props {
  exercise: ExerciseDef | null;
  onClose: () => void;
}

const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

export function ExerciseGuideModal({ exercise, onClose }: Props) {
  const [viewMode, setViewMode] = useState<'3d' | '2d'>('3d');
  const [cameraPreset, setCameraPreset] = useState<'iso' | 'side' | 'front' | 'back'>('iso');
  const [paused, setPaused] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [frame, setFrame] = useState({ progress: 0, isExhaling: true });

  const startTimeRef = useRef<number | null>(null);
  const elapsedRef = useRef<number>(0);

  useEffect(() => {
    if (!exercise) return;
    setPaused(false);
    setCameraPreset('iso');
    elapsedRef.current = 0;
    startTimeRef.current = null;
  }, [exercise?.id]);

  // 2D mod aktifken senkronize döngü
  useEffect(() => {
    if (!exercise || paused || viewMode !== '2d') return;

    const cycleMs = slowMode ? 6400 : 4000;
    const exhaleMs = cycleMs * 0.42;
    let rafId = 0;

    const tick = (now: number) => {
      if (startTimeRef.current === null) {
        startTimeRef.current = now - elapsedRef.current;
      }
      const total = now - startTimeRef.current;
      elapsedRef.current = total;

      const phaseMs = total % cycleMs;
      if (phaseMs < exhaleMs) {
        const raw = phaseMs / exhaleMs;
        setFrame({ progress: easeInOutSine(raw), isExhaling: true });
      } else {
        const raw = (phaseMs - exhaleMs) / (cycleMs - exhaleMs);
        setFrame({ progress: 1 - easeInOutSine(raw), isExhaling: false });
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      startTimeRef.current = null;
    };
  }, [exercise, paused, slowMode, viewMode]);

  if (!exercise) return null;

  return (
    <Modal
      visible={Boolean(exercise)}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Üst Başlık */}
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>3D HAREKET & NEFES REHBERİ</Text>
              <Text style={styles.title}>{exercise.name}</Text>
            </View>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.scrollContent}>
            {/* 3D / 2D Mod Seçici */}
            <View style={styles.modeRow}>
              <TouchableOpacity
                style={[styles.modeBtn, viewMode === '3d' && styles.modeBtnActive]}
                onPress={() => setViewMode('3d')}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    viewMode === '3d' && styles.modeBtnTextActive,
                  ]}
                >
                  🧍‍♂️ 3D Erkek Modeli
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeBtn, viewMode === '2d' && styles.modeBtnActive]}
                onPress={() => setViewMode('2d')}
              >
                <Text
                  style={[
                    styles.modeBtnText,
                    viewMode === '2d' && styles.modeBtnTextActive,
                  ]}
                >
                  📐 2D Şema (Çevrimdışı)
                </Text>
              </TouchableOpacity>
            </View>

            {/* Animasyon Sahnesi */}
            <View style={styles.stageCard}>
              {viewMode === '3d' ? (
                <>
                  <Exercise3DViewer
                    exerciseId={exercise.id}
                    exertionLabel={exercise.exertionLabel}
                    returnLabel={exercise.returnLabel}
                    paused={paused}
                    slowMode={slowMode}
                    cameraPreset={cameraPreset}
                  />

                  {/* 3D Kamera Açıları */}
                  <View style={styles.cameraRow}>
                    {[
                      { key: 'iso' as const, label: '3/4 Açı' },
                      { key: 'side' as const, label: 'Yan' },
                      { key: 'front' as const, label: 'Ön' },
                      { key: 'back' as const, label: 'Arka' },
                    ].map((cam) => (
                      <TouchableOpacity
                        key={cam.key}
                        style={[
                          styles.camBtn,
                          cameraPreset === cam.key && styles.camBtnActive,
                        ]}
                        onPress={() => setCameraPreset(cam.key)}
                      >
                        <Text
                          style={[
                            styles.camBtnText,
                            cameraPreset === cam.key && styles.camBtnTextActive,
                          ]}
                        >
                          {cam.label}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              ) : (
                <>
                  <ExerciseAnimationSvg
                    exerciseId={exercise.id}
                    progress={frame.progress}
                    isExhaling={frame.isExhaling}
                  />
                  <View
                    style={[
                      styles.breathBanner,
                      frame.isExhaling
                        ? styles.breathBannerExhale
                        : styles.breathBannerInhale,
                    ]}
                  >
                    <Text
                      style={[
                        styles.breathTitle,
                        {
                          color: frame.isExhaling
                            ? colors.primary
                            : colors.accent,
                        },
                      ]}
                    >
                      {frame.isExhaling
                        ? `💨 NEFES VER · ${exercise.exertionLabel}`
                        : `🌬️ NEFES AL · ${exercise.returnLabel}`}
                    </Text>
                    <View style={styles.breathTrack}>
                      <View
                        style={[
                          styles.breathFill,
                          {
                            width: `${Math.round(
                              (frame.isExhaling
                                ? frame.progress
                                : 1 - frame.progress) * 100
                            )}%`,
                            backgroundColor: frame.isExhaling
                              ? colors.primary
                              : colors.accent,
                          },
                        ]}
                      />
                    </View>
                  </View>
                </>
              )}

              {/* Oynatma Kontrolleri */}
              <View style={styles.controlsRow}>
                <TouchableOpacity
                  style={styles.ctrlBtn}
                  onPress={() => setPaused((p) => !p)}
                >
                  <Text style={styles.ctrlBtnText}>
                    {paused ? '▶ Devam Et' : '⏸ Duraklat'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.ctrlBtn, slowMode && styles.ctrlBtnActive]}
                  onPress={() => setSlowMode((s) => !s)}
                >
                  <Text
                    style={[
                      styles.ctrlBtnText,
                      slowMode && styles.ctrlBtnTextActive,
                    ]}
                  >
                    🐢 {slowMode ? 'Yavaş Mod (Açık)' : 'Yavaş İzle'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Nefes Alma / Verme Detayı */}
            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>Nefes Kontrolü</Text>
              <View style={styles.breathDetailRow}>
                <View style={[styles.breathPill, styles.inhalePill]}>
                  <Text style={styles.inhalePillTitle}>🌬️ NEREDE NEFES AL?</Text>
                  <Text style={styles.breathDetailText}>
                    {exercise.inhaleCue}
                  </Text>
                </View>
                <View style={[styles.breathPill, styles.exhalePill]}>
                  <Text style={styles.exhalePillTitle}>💨 NEREDE NEFES VER?</Text>
                  <Text style={styles.breathDetailText}>
                    {exercise.exhaleCue}
                  </Text>
                </View>
              </View>
            </View>

            {/* Çalıştırdığı Noktalar */}
            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>🎯 Çalıştırdığı Noktalar</Text>

              <Text style={styles.subLabel}>
                Ana Hedef Kaslar (3D Modelde Yeşil Parlayan Bölgeler)
              </Text>
              <View style={styles.chipWrap}>
                {exercise.primaryMuscles.map((m) => (
                  <View key={m} style={styles.primaryChip}>
                    <Text style={styles.primaryChipText}>● {m}</Text>
                  </View>
                ))}
              </View>

              <Text style={[styles.subLabel, { marginTop: 10 }]}>
                Destekleyen Kaslar
              </Text>
              <View style={styles.chipWrap}>
                {exercise.secondaryMuscles.map((m) => (
                  <View key={m} style={styles.secondaryChip}>
                    <Text style={styles.secondaryChipText}>{m}</Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Form ve Sarkma Koruması */}
            <View style={styles.infoCard}>
              <Text style={styles.sectionTitle}>✅ Doğru Form & Sarkma Koruması</Text>
              <Text style={styles.bodyText}>• {exercise.formCue}</Text>
              <Text style={[styles.bodyText, { marginTop: 6 }]}>
                • {exercise.skinBenefitNote}
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(2, 6, 23, 0.82)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.bg,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
    maxHeight: '94%',
    paddingTop: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  kicker: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  title: { color: colors.text, fontSize: 19, fontWeight: '800', marginTop: 2 },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeBtnText: { color: colors.text, fontSize: 16, fontWeight: '800' },
  scrollContent: {
    padding: spacing.md,
    paddingBottom: 36,
    gap: spacing.sm,
  },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  modeBtnActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  modeBtnText: { color: colors.textMuted, fontSize: 12, fontWeight: '700' },
  modeBtnTextActive: { color: colors.primary, fontWeight: '800' },
  stageCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cameraRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 8,
  },
  camBtn: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 6,
    borderRadius: radius.sm,
    alignItems: 'center',
  },
  camBtnActive: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSoft,
  },
  camBtnText: { color: colors.textMuted, fontSize: 11, fontWeight: '700' },
  camBtnTextActive: { color: colors.accent },
  breathBanner: {
    borderRadius: radius.md,
    padding: 10,
    marginTop: 6,
    borderWidth: 1,
  },
  breathBannerExhale: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  breathBannerInhale: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  breathTitle: { fontSize: 13, fontWeight: '800', marginBottom: 6 },
  breathTrack: {
    height: 6,
    borderRadius: radius.full,
    backgroundColor: colors.bg,
    overflow: 'hidden',
  },
  breathFill: { height: '100%', borderRadius: radius.full },
  controlsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  ctrlBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  ctrlBtnActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  ctrlBtnText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  ctrlBtnTextActive: { color: colors.accent },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 8,
  },
  breathDetailRow: { gap: 8 },
  breathPill: {
    borderRadius: radius.md,
    padding: 10,
    borderWidth: 1,
  },
  inhalePill: {
    backgroundColor: colors.accentSoft,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  exhalePill: {
    backgroundColor: colors.primarySoft,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  inhalePillTitle: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 3,
  },
  exhalePillTitle: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 3,
  },
  breathDetailText: { color: colors.text, fontSize: 13, lineHeight: 19 },
  subLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  primaryChip: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  primaryChipText: { color: colors.primary, fontSize: 12, fontWeight: '800' },
  secondaryChip: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radius.full,
  },
  secondaryChipText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  bodyText: { color: colors.textMuted, fontSize: 13, lineHeight: 19 },
});
