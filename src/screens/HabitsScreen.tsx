import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, radius, spacing } from '../theme';
import { DailyHabits, UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  habits: DailyHabits;
  onUpdateHabits: (next: DailyHabits) => void;
}

export function HabitsScreen({ profile, habits, onUpdateHabits }: Props) {
  // Hedef kiloya göre günlük 1.6 g/kg protein hedefi
  const proteinTarget = Math.round(profile.targetWeightKg * 1.6);
  const waterTargetMl = 3000;

  const proteinPct = Math.min(100, Math.round((habits.proteinGrams / proteinTarget) * 100));
  const waterPct = Math.min(100, Math.round((habits.waterMl / waterTargetMl) * 100));

  const addProtein = (g: number) =>
    onUpdateHabits({ ...habits, proteinGrams: Math.max(0, habits.proteinGrams + g) });

  const addWater = (ml: number) =>
    onUpdateHabits({ ...habits, waterMl: Math.max(0, habits.waterMl + ml) });

  const toggle = (key: 'vitaminC' | 'collagen' | 'sunscreen' | 'sleep7h') =>
    onUpdateHabits({ ...habits, [key]: !habits[key] });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>Cilt & Kas Koruma</Text>
      <Text style={styles.pageSub}>
        Kilo verirken kas kaybını ve sarkmayı önleyen günlük beslenme & cilt destekleri
      </Text>

      {/* Protein Kartı */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.cardTitle}>Günlük Protein</Text>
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
            <Text style={styles.cardTitle}>Su Tüketimi</Text>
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
  metricValue: { color: colors.primary, fontSize: 16, fontWeight: '800' },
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
