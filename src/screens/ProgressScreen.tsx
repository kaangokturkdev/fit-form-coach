import React, { useMemo, useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { WORKOUT_DAYS } from '../data/program';
import { getTodayKey } from '../storage/storage';
import { colors, radius, spacing } from '../theme';
import {
  BodyMeasurement,
  UserProfile,
  WeightEntry,
  WorkoutSessionRecord,
} from '../types';

interface Props {
  profile: UserProfile;
  sessions: WorkoutSessionRecord[];
  weightHistory: WeightEntry[];
  measurements: BodyMeasurement[];
  onUpdateProfile: (next: UserProfile) => void;
  onAddWeight: (entry: WeightEntry) => void;
  onDeleteWorkout: (sessionId: string) => void;
  onAddMeasurement: (entry: BodyMeasurement) => void;
  onDeleteMeasurement: (id: string) => void;
}

export function ProgressScreen({
  profile,
  sessions,
  weightHistory,
  measurements,
  onUpdateProfile,
  onAddWeight,
  onDeleteWorkout,
  onAddMeasurement,
  onDeleteMeasurement,
}: Props) {
  const [weightInput, setWeightInput] = useState(String(profile.currentWeightKg));
  const [targetInput, setTargetInput] = useState(String(profile.targetWeightKg));
  const [calTargetInput, setCalTargetInput] = useState(
    String(profile.dailyCalorieTarget || 2200)
  );
  const [stepTargetInput, setStepTargetInput] = useState(
    String(profile.dailyStepTarget || 7000)
  );

  // Mezura ölçüm girişleri
  const [waistInput, setWaistInput] = useState('');
  const [chestInput, setChestInput] = useState('');
  const [armInput, setArmInput] = useState('');
  const [thighInput, setThighInput] = useState('');

  // Haftalık kilo kaybı hızı analizi
  const paceAnalysis = useMemo(() => {
    if (weightHistory.length < 2) {
      return {
        status: 'info' as const,
        title: 'Haftalık hız için en az 2 ölçüm gerekli',
        desc: 'Haftada 1 kez sabah aç karnına tartılıp kaydet. İdeal hız haftalık %0.5–1.0 kayıptır.',
      };
    }

    const latest = weightHistory[0];
    const previous = weightHistory[1];
    const diffKg = previous.weightKg - latest.weightKg;
    const pct = (diffKg / previous.weightKg) * 100;

    if (pct > 1.2) {
      return {
        status: 'warning' as const,
        title: `Dikkat: Hızlı Kayıp (%${pct.toFixed(1)} / -${diffKg.toFixed(1)} kg)`,
        desc: 'Haftalık %1.2 üzeri kayıp kas kaybı ve deri sarkması riskini artırır. Proteinini ve kalorini hafifçe artır.',
      };
    }

    if (pct >= 0.4) {
      return {
        status: 'good' as const,
        title: `İdeal Hız! (%${pct.toFixed(1)} / -${diffKg.toFixed(1)} kg)`,
        desc: 'Tam sarkma önleyici güvenli aralıktasın (%0.5–1.0). Direnç antrenmanına ve proteine devam!',
      };
    }

    return {
      status: 'info' as const,
      title: `Dengeli / Yavaş Seyir (${diffKg >= 0 ? `-${diffKg.toFixed(1)}` : `+${Math.abs(diffKg).toFixed(1)}`} kg)`,
      desc: 'Kas kütlesi kazanırken tartı yavaş düşebilir; aşağıdaki mezura ölçümlerini takip et.',
    };
  }, [weightHistory]);

  // İlk ölçüm ile son ölçüm arası değişim özeti
  const measurementDelta = useMemo(() => {
    if (measurements.length < 2) return null;
    const latest = measurements[0];
    const first = measurements[measurements.length - 1];
    const calc = (a?: number, b?: number) =>
      a !== undefined && b !== undefined ? Number((a - b).toFixed(1)) : undefined;

    return {
      waist: calc(latest.waistCm, first.waistCm),
      chest: calc(latest.chestCm, first.chestCm),
      arm: calc(latest.armCm, first.armCm),
      thigh: calc(latest.thighCm, first.thighCm),
    };
  }, [measurements]);

  const parseOptNum = (s: string) => {
    const trimmed = s.trim();
    if (!trimmed) return undefined;
    const v = parseFloat(trimmed.replace(',', '.'));
    return isNaN(v) || v <= 0 ? undefined : v;
  };

  const handleSaveWeight = () => {
    const val = parseFloat(weightInput.replace(',', '.'));
    if (isNaN(val) || val < 35 || val > 300) {
      Alert.alert('Geçersiz kilo', 'Lütfen 35 ile 300 arasında bir değer girin.');
      return;
    }
    onAddWeight({ date: getTodayKey(), weightKg: val });
    onUpdateProfile({ ...profile, currentWeightKg: val });
    Alert.alert('Kaydedildi', `Güncel kilon ${val} kg olarak işlendi.`);
  };

  const handleSaveGoals = () => {
    const targetKg = parseFloat(targetInput.replace(',', '.'));
    const cal = parseInt(calTargetInput, 10);
    const steps = parseInt(stepTargetInput, 10);

    if (isNaN(targetKg) || targetKg < 40 || targetKg > 200) {
      Alert.alert('Geçersiz hedef kilo', 'Lütfen geçerli bir hedef kilo girin.');
      return;
    }
    if (isNaN(cal) || cal < 1200 || cal > 5000) {
      Alert.alert('Geçersiz kalori', 'Günlük kalori hedefi 1200–5000 arası olmalı.');
      return;
    }
    if (isNaN(steps) || steps < 1000 || steps > 30000) {
      Alert.alert('Geçersiz adım', 'Günlük adım hedefi 1000–30000 arası olmalı.');
      return;
    }

    onUpdateProfile({
      ...profile,
      targetWeightKg: targetKg,
      dailyCalorieTarget: cal,
      dailyStepTarget: steps,
    });
    Alert.alert(
      'Hedefler güncellendi',
      `Protein: ${Math.round(targetKg * 1.6)} g · Kalori: ${cal} kcal · Adım: ${steps}`
    );
  };

  const handleSaveMeasurement = () => {
    const waistCm = parseOptNum(waistInput);
    const chestCm = parseOptNum(chestInput);
    const armCm = parseOptNum(armInput);
    const thighCm = parseOptNum(thighInput);

    if (!waistCm && !chestCm && !armCm && !thighCm) {
      Alert.alert('Ölçüm girin', 'Kaydetmek için en az bir bölgeye cm değeri girin.');
      return;
    }

    onAddMeasurement({
      id: `${Date.now()}`,
      date: getTodayKey(),
      waistCm,
      chestCm,
      armCm,
      thighCm,
    });
    setWaistInput('');
    setChestInput('');
    setArmInput('');
    setThighInput('');
    Alert.alert('Ölçüm Kaydedildi', 'Mezura kaydın eklendi.');
  };

  const progressPct = Math.min(100, Math.round((profile.currentWeek / 16) * 100));

  const fmtDelta = (v?: number) => {
    if (v === undefined) return '—';
    return `${v > 0 ? '+' : ''}${v} cm`;
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>İlerleme, Ölçüm & Hedefler</Text>

      {/* 16 Haftalık Program İlerlemesi */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardTitle}>16 Haftalık Deri & Kas Programı</Text>
          <Text style={styles.accentValue}>{profile.currentWeek} / 16 Hafta</Text>
        </View>
        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${progressPct}%` }]} />
        </View>
        <View style={styles.rowBetween}>
          <Text style={styles.muted}>Toplam antrenman: {sessions.length}</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() =>
                onUpdateProfile({
                  ...profile,
                  currentWeek: Math.max(1, profile.currentWeek - 1),
                })
              }
            >
              <Text style={styles.smallBtnText}>−1 Hafta</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() =>
                onUpdateProfile({
                  ...profile,
                  currentWeek: Math.min(16, profile.currentWeek + 1),
                })
              }
            >
              <Text style={styles.smallBtnText}>+1 Hafta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Kilo Verme Hızı Koruması */}
      <View
        style={[
          styles.card,
          paceAnalysis.status === 'warning' && styles.cardWarning,
          paceAnalysis.status === 'good' && styles.cardGood,
        ]}
      >
        <Text style={styles.cardTitle}>{paceAnalysis.title}</Text>
        <Text style={[styles.muted, { marginTop: 4, lineHeight: 19 }]}>
          {paceAnalysis.desc}
        </Text>
      </View>

      {/* Tartı & Günlük Hedef Ayarları */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tartı & Günlük Hedefler</Text>

        <Text style={styles.inputLabel}>Bugünkü Kilon (kg)</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            placeholder="148"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveWeight}>
            <Text style={styles.primaryBtnText}>Tartıyı Kaydet</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.gridRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Hedef Kilo (kg)</Text>
            <TextInput
              style={styles.input}
              value={targetInput}
              onChangeText={setTargetInput}
              keyboardType="decimal-pad"
              placeholder="95"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Günlük Kalori</Text>
            <TextInput
              style={styles.input}
              value={calTargetInput}
              onChangeText={setCalTargetInput}
              keyboardType="number-pad"
              placeholder="2200"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Günlük Adım</Text>
            <TextInput
              style={styles.input}
              value={stepTargetInput}
              onChangeText={setStepTargetInput}
              keyboardType="number-pad"
              placeholder="7000"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.secondaryBtn, { marginTop: 10, paddingVertical: 11, alignItems: 'center' }]}
          onPress={handleSaveGoals}
        >
          <Text style={styles.secondaryBtnText}>Hedefleri Güncelle</Text>
        </TouchableOpacity>
      </View>

      {/* Mezura Vücut Ölçümleri Kartı */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>📏 Vücut Ölçümleri (Mezura · cm)</Text>
        <Text style={[styles.muted, { marginTop: 2, marginBottom: 8 }]}>
          2 haftada bir ölç. Tartı sabit kalsa bile belin inceliyorsa yağ yakıp kas koruyorsun demektir.
        </Text>

        {measurementDelta && (
          <View style={styles.deltaBox}>
            <Text style={styles.deltaTitle}>Toplam Değişim (İlk → Son Ölçüm)</Text>
            <View style={styles.deltaRow}>
              <Text style={styles.deltaItem}>Bel: {fmtDelta(measurementDelta.waist)}</Text>
              <Text style={styles.deltaItem}>Göğüs: {fmtDelta(measurementDelta.chest)}</Text>
              <Text style={styles.deltaItem}>Kol: {fmtDelta(measurementDelta.arm)}</Text>
              <Text style={styles.deltaItem}>Uyluk: {fmtDelta(measurementDelta.thigh)}</Text>
            </View>
          </View>
        )}

        <View style={styles.gridRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Bel (cm)</Text>
            <TextInput
              style={styles.input}
              value={waistInput}
              onChangeText={setWaistInput}
              keyboardType="decimal-pad"
              placeholder="örn. 128"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Göğüs (cm)</Text>
            <TextInput
              style={styles.input}
              value={chestInput}
              onChangeText={setChestInput}
              keyboardType="decimal-pad"
              placeholder="örn. 132"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <View style={styles.gridRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Kol (cm)</Text>
            <TextInput
              style={styles.input}
              value={armInput}
              onChangeText={setArmInput}
              keyboardType="decimal-pad"
              placeholder="örn. 42"
              placeholderTextColor={colors.textMuted}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.inputLabel}>Uyluk (cm)</Text>
            <TextInput
              style={styles.input}
              value={thighInput}
              onChangeText={setThighInput}
              keyboardType="decimal-pad"
              placeholder="örn. 72"
              placeholderTextColor={colors.textMuted}
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.primaryBtn, { marginTop: 10, paddingVertical: 11, alignItems: 'center' }]}
          onPress={handleSaveMeasurement}
        >
          <Text style={styles.primaryBtnText}>Mezura Ölçümünü Kaydet</Text>
        </TouchableOpacity>

        {measurements.length > 0 && (
          <View style={{ marginTop: 10 }}>
            {measurements.slice(0, 6).map((m) => (
              <View key={m.id} style={styles.historyRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.historyTitle}>{m.date}</Text>
                  <Text style={styles.muted}>
                    {[
                      m.waistCm ? `Bel ${m.waistCm}` : null,
                      m.chestCm ? `Göğüs ${m.chestCm}` : null,
                      m.armCm ? `Kol ${m.armCm}` : null,
                      m.thighCm ? `Uyluk ${m.thighCm}` : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}{' '}
                    cm
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={() => onDeleteMeasurement(m.id)}
                >
                  <Text style={styles.deleteBtnText}>Sil</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}
      </View>

      {/* Son Antrenmanlar */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Son Antrenman Geçmişi</Text>
        <Text style={[styles.muted, { marginTop: 2, marginBottom: 6 }]}>
          Yanlışlıkla kaydedilen son antrenmanı sildiğinde program otomatik olarak o güne geri döner.
        </Text>
        {sessions.length === 0 ? (
          <Text style={[styles.muted, { marginTop: 8 }]}>
            Henüz tamamlanmış antrenman yok. İlk antrenmanını Antrenman sekmesinden
            kaydettiğinde burada görünecek.
          </Text>
        ) : (
          sessions.slice(0, 8).map((s, idx) => {
            const confirmDelete = () => {
              const title = 'Antrenmanı Sil';
              const dayInfo = WORKOUT_DAYS[s.dayId];
              const msg =
                idx === 0
                  ? `${dayInfo.title} (${s.date}) silinsin mi? Sıradaki antrenman tekrar "${dayInfo.shortLabel}" olarak geri alınacak.`
                  : `${dayInfo.title} (${s.date}) kaydı silinsin mi?`;

              if (Platform.OS === 'web' && typeof window !== 'undefined') {
                if (window.confirm(`${title}\n\n${msg}`)) {
                  onDeleteWorkout(s.id);
                }
                return;
              }

              Alert.alert(title, msg, [
                { text: 'Vazgeç', style: 'cancel' },
                {
                  text: 'Sil',
                  style: 'destructive',
                  onPress: () => onDeleteWorkout(s.id),
                },
              ]);
            };

            return (
              <View key={s.id} style={styles.historyRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <Text style={styles.historyTitle}>
                    {WORKOUT_DAYS[s.dayId].title}
                  </Text>
                  <Text style={styles.muted}>
                    {s.date} · {s.weekNumber}. Hafta · {s.totalSetsCompleted} set
                    {s.cardioDone ? ' + Kardiyo' : ''}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={confirmDelete}
                >
                  <Text style={styles.deleteBtnText}>Sil</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 40, gap: spacing.md },
  pageTitle: { color: colors.text, fontSize: 24, fontWeight: '800' },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardWarning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warning,
  },
  cardGood: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  accentValue: { color: colors.primary, fontSize: 14, fontWeight: '800' },
  muted: { color: colors.textMuted, fontSize: 12 },
  barTrack: {
    height: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginVertical: 12,
  },
  barFill: { height: '100%', backgroundColor: colors.primary, borderRadius: radius.full },
  smallBtn: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  smallBtnText: { color: colors.text, fontSize: 12, fontWeight: '700' },
  inputLabel: { color: colors.textMuted, fontSize: 11, marginTop: 8, marginBottom: 4 },
  inputRow: { flexDirection: 'row', gap: 8 },
  gridRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 9,
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    justifyContent: 'center',
  },
  primaryBtnText: { color: colors.bg, fontWeight: '800', fontSize: 14 },
  secondaryBtn: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    borderRadius: radius.md,
    justifyContent: 'center',
  },
  secondaryBtnText: { color: colors.text, fontWeight: '700', fontSize: 14 },
  deltaBox: {
    backgroundColor: colors.primarySoft,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.md,
    padding: 10,
    marginBottom: 8,
  },
  deltaTitle: { color: colors.primary, fontSize: 12, fontWeight: '800', marginBottom: 4 },
  deltaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  deltaItem: { color: colors.text, fontSize: 12, fontWeight: '700' },
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  deleteBtn: {
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.sm,
  },
  deleteBtnText: { color: colors.danger, fontSize: 12, fontWeight: '800' },
});
