import React, { useState } from 'react';
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, radius, spacing } from '../theme';
import { DailyHabits, UserProfile, WaterReminderSettings } from '../types';
import {
  getReminderTimes,
  sendTestWaterReminder,
  syncWaterReminders,
} from '../utils/waterReminders';

interface Props {
  profile: UserProfile;
  habits: DailyHabits;
  waterReminder: WaterReminderSettings;
  onUpdateHabits: (next: DailyHabits) => void;
  onUpdateWaterReminder: (next: WaterReminderSettings) => void;
}

export function HabitsScreen({
  profile,
  habits,
  waterReminder,
  onUpdateHabits,
  onUpdateWaterReminder,
}: Props) {
  const [reminderStatus, setReminderStatus] = useState<string | null>(null);

  const proteinTarget = Math.round(profile.targetWeightKg * 1.6);
  const waterTargetMl = 3000;
  const calorieTarget = profile.dailyCalorieTarget || 2200;
  const stepTarget = profile.dailyStepTarget || 7000;

  const proteinPct = Math.min(
    100,
    Math.round((habits.proteinGrams / proteinTarget) * 100)
  );
  const waterPct = Math.min(100, Math.round((habits.waterMl / waterTargetMl) * 100));
  const caloriePct = Math.min(
    100,
    Math.round(((habits.caloriesKcal ?? 0) / calorieTarget) * 100)
  );
  const caloriesOver = (habits.caloriesKcal ?? 0) > calorieTarget;
  const stepPct = Math.min(
    100,
    Math.round(((habits.steps ?? 0) / stepTarget) * 100)
  );

  const addProtein = (g: number) =>
    onUpdateHabits({ ...habits, proteinGrams: Math.max(0, habits.proteinGrams + g) });

  const addWater = (ml: number) =>
    onUpdateHabits({ ...habits, waterMl: Math.max(0, habits.waterMl + ml) });

  const addCalories = (kcal: number) =>
    onUpdateHabits({
      ...habits,
      caloriesKcal: Math.max(0, (habits.caloriesKcal ?? 0) + kcal),
    });

  const addSteps = (count: number) =>
    onUpdateHabits({
      ...habits,
      steps: Math.max(0, (habits.steps ?? 0) + count),
    });

  const toggle = (key: 'vitaminC' | 'collagen' | 'sunscreen' | 'sleep7h') =>
    onUpdateHabits({ ...habits, [key]: !habits[key] });

  const applyReminderChange = async (next: WaterReminderSettings) => {
    onUpdateWaterReminder(next);
    const res = await syncWaterReminders(next);
    setReminderStatus(res.message);
    if (!res.ok && Platform.OS !== 'web') {
      Alert.alert('Bildirim İzni', res.message);
    }
  };

  const handleTestReminder = async () => {
    const res = await sendTestWaterReminder();
    setReminderStatus(res.message);
    if (Platform.OS !== 'web') {
      Alert.alert(res.ok ? 'Test Planlandı' : 'Uyarı', res.message);
    }
  };

  const scheduledCount = getReminderTimes(waterReminder).length;
  const remainingKcal = calorieTarget - (habits.caloriesKcal ?? 0);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Cilt, Beslenme & Adım</Text>
      <Text style={styles.pageSub}>
        Kilo verirken kas kaybını ve sarkmayı önleyen günlük hedefler
      </Text>

      {/* Günlük Kalori Hedefi Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>🔥 Günlük Kalori</Text>
            <Text style={styles.cardHint}>
              {caloriesOver
                ? `Hedefi ${Math.abs(remainingKcal)} kcal aştın`
                : `Kalan güvenli bütçe: ${remainingKcal} kcal`}
            </Text>
          </View>
          <Text
            style={[
              styles.metricValue,
              { color: caloriesOver ? colors.warning : colors.primary },
            ]}
          >
            {habits.caloriesKcal ?? 0} / {calorieTarget}
          </Text>
        </View>

        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              {
                width: `${caloriePct}%`,
                backgroundColor: caloriesOver ? colors.warning : colors.primary,
              },
            ]}
          />
        </View>

        <View style={styles.quickRow}>
          {[250, 500, 750].map((kcal) => (
            <TouchableOpacity
              key={kcal}
              style={styles.quickBtn}
              onPress={() => addCalories(kcal)}
            >
              <Text style={styles.quickBtnText}>+{kcal}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => onUpdateHabits({ ...habits, caloriesKcal: 0 })}
          >
            <Text style={styles.resetBtnText}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Günlük Adım Hedefi Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>👟 Günlük Adım</Text>
            <Text style={styles.cardHint}>
              Eklem dostu yağ yakımı (Hedef: {stepTarget.toLocaleString('tr-TR')} adım)
            </Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.accent }]}>
            {(habits.steps ?? 0).toLocaleString('tr-TR')}
          </Text>
        </View>

        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              { width: `${stepPct}%`, backgroundColor: colors.accent },
            ]}
          />
        </View>

        <View style={styles.quickRow}>
          {[1000, 2500, 5000].map((st) => (
            <TouchableOpacity
              key={st}
              style={styles.quickBtn}
              onPress={() => addSteps(st)}
            >
              <Text style={styles.quickBtnText}>+{st}</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => onUpdateHabits({ ...habits, steps: 0 })}
          >
            <Text style={styles.resetBtnText}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Protein Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>🥩 Günlük Protein</Text>
            <Text style={styles.cardHint}>
              Hedef kilon ({profile.targetWeightKg} kg) × 1.6 g/kg
            </Text>
          </View>
          <Text style={styles.metricValue}>
            {habits.proteinGrams} / {proteinTarget} g
          </Text>
        </View>

        <View style={styles.barTrack}>
          <View style={[styles.barFill, { width: `${proteinPct}%` }]} />
        </View>

        <View style={styles.quickRow}>
          {[15, 25, 35].map((g) => (
            <TouchableOpacity
              key={g}
              style={styles.quickBtn}
              onPress={() => addProtein(g)}
            >
              <Text style={styles.quickBtnText}>+{g} g</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => onUpdateHabits({ ...habits, proteinGrams: 0 })}
          >
            <Text style={styles.resetBtnText}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Su Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>💧 Su Tüketimi</Text>
            <Text style={styles.cardHint}>Deri nemi ve elastikiyeti için min. 3 L</Text>
          </View>
          <Text style={[styles.metricValue, { color: colors.accent }]}>
            {(habits.waterMl / 1000).toFixed(2)} / 3.0 L
          </Text>
        </View>

        <View style={styles.barTrack}>
          <View
            style={[
              styles.barFill,
              { width: `${waterPct}%`, backgroundColor: colors.accent },
            ]}
          />
        </View>

        <View style={styles.quickRow}>
          {[250, 500].map((ml) => (
            <TouchableOpacity
              key={ml}
              style={styles.quickBtn}
              onPress={() => addWater(ml)}
            >
              <Text style={styles.quickBtnText}>+{ml} ml</Text>
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => onUpdateHabits({ ...habits, waterMl: 0 })}
          >
            <Text style={styles.resetBtnText}>Sıfırla</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Su Hatırlatıcısı Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.cardTitle}>⏰ Su Hatırlatıcısı</Text>
            <Text style={styles.cardHint}>
              {waterReminder.enabled
                ? `0${waterReminder.startHour}:00 – ${waterReminder.endHour}:00 arası günde ${scheduledCount} bildirim`
                : 'Gün içinde düzenli su içmen için telefonuna bildirim gönderir'}
            </Text>
          </View>
          <Switch
            value={waterReminder.enabled}
            onValueChange={(enabled) =>
              applyReminderChange({ ...waterReminder, enabled })
            }
            trackColor={{ false: colors.surfaceAlt, true: colors.accent }}
            thumbColor={colors.white}
          />
        </View>

        <Text style={styles.subLabel}>Hatırlatma Sıklığı</Text>
        <View style={styles.intervalRow}>
          {([1, 1.5, 2, 3] as const).map((hrs) => {
            const active = waterReminder.intervalHours === hrs;
            return (
              <TouchableOpacity
                key={hrs}
                style={[styles.intervalBtn, active && styles.intervalBtnActive]}
                onPress={() =>
                  applyReminderChange({
                    ...waterReminder,
                    intervalHours: hrs,
                    enabled: true,
                  })
                }
              >
                <Text
                  style={[
                    styles.intervalBtnText,
                    active && styles.intervalBtnTextActive,
                  ]}
                >
                  {hrs} sa
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.testBtn} onPress={handleTestReminder}>
          <Text style={styles.testBtnText}>🔔 Test Bildirimi Gönder (5 sn)</Text>
        </TouchableOpacity>

        {reminderStatus ? (
          <Text style={styles.statusNote}>{reminderStatus}</Text>
        ) : null}
      </View>

      {/* Günlük Kontrol Listesi */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Günlük Cilt & Toparlanma Listesi</Text>
        <Text style={[styles.cardHint, { marginBottom: spacing.sm }]}>
          Kolajen sentezi ve elastin koruması için bilimsel destek alışkanlıkları
        </Text>

        {[
          {
            key: 'vitaminC' as const,
            title: 'C Vitamini (Besin veya Takviye)',
            desc: 'Kolajen çapraz bağlanması için zorunlu kofaktör',
          },
          {
            key: 'collagen' as const,
            title: 'Hidrolize Kolajen Peptit (5–10 g, Opsiyonel)',
            desc: '12+ hafta düzenli kullanımda elastikiyete destek',
          },
          {
            key: 'sunscreen' as const,
            title: 'Güneş Koruyucu (SPF 30+)',
            desc: 'UV ışınlarının elastin liflerini yıkmasını önler',
          },
          {
            key: 'sleep7h' as const,
            title: 'En Az 7 Saat Uyku',
            desc: 'Kas onarımı ve büyüme hormonu salınımı için kritik',
          },
        ].map((item) => {
          const checked = habits[item.key];
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.checkRow, checked && styles.checkRowDone]}
              onPress={() => toggle(item.key)}
            >
              <View style={[styles.checkbox, checked && styles.checkboxDone]}>
                <Text style={styles.checkmark}>{checked ? '✓' : ''}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[styles.checkTitle, checked && styles.checkTitleDone]}>
                  {item.title}
                </Text>
                <Text style={styles.checkDesc}>{item.desc}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.md, paddingBottom: 40, gap: spacing.md },
  pageTitle: { color: colors.text, fontSize: 24, fontWeight: '800' },
  pageSub: { color: colors.textMuted, fontSize: 13, marginTop: -8, lineHeight: 19 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  cardTitle: { color: colors.text, fontSize: 16, fontWeight: '700' },
  cardHint: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
  metricValue: { color: colors.primary, fontSize: 15, fontWeight: '800' },
  barTrack: {
    height: 10,
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.md,
  },
  barFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: radius.full,
  },
  quickRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  quickBtn: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.md,
  },
  quickBtnText: { color: colors.text, fontSize: 13, fontWeight: '700' },
  resetBtn: {
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.md,
    marginLeft: 'auto',
  },
  resetBtnText: { color: colors.textMuted, fontSize: 12, fontWeight: '600' },
  subLabel: { color: colors.textMuted, fontSize: 12, fontWeight: '700', marginBottom: 6 },
  intervalRow: { flexDirection: 'row', gap: 8, marginBottom: 10 },
  intervalBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 9,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  intervalBtnActive: {
    backgroundColor: colors.accentSoft,
    borderColor: colors.accent,
  },
  intervalBtnText: { color: colors.textMuted, fontSize: 13, fontWeight: '700' },
  intervalBtnTextActive: { color: colors.accent, fontWeight: '800' },
  testBtn: {
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 10,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  testBtnText: { color: colors.accent, fontSize: 13, fontWeight: '700' },
  statusNote: {
    color: colors.primary,
    fontSize: 12,
    marginTop: 8,
    lineHeight: 17,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
    marginTop: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  checkRowDone: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: colors.textMuted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  checkmark: { color: colors.bg, fontWeight: '900', fontSize: 14 },
  checkTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  checkTitleDone: { color: colors.primary },
  checkDesc: { color: colors.textMuted, fontSize: 12, marginTop: 2 },
});
