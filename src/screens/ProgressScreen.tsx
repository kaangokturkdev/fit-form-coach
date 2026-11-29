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
import { UserProfile, WeightEntry, WorkoutSessionRecord } from '../types';

interface Props {
  profile: UserProfile;
  sessions: WorkoutSessionRecord[];
  weightHistory: WeightEntry[];
  onUpdateProfile: (next: UserProfile) => void;
  onAddWeight: (entry: WeightEntry) => void;
  onDeleteWorkout: (sessionId: string) => void;
}

export function ProgressScreen({
  profile,
  sessions,
  weightHistory,
  onUpdateProfile,
  onAddWeight,
  onDeleteWorkout,
}: Props) {
  const [weightInput, setWeightInput] = useState(String(profile.currentWeightKg));
  const [targetInput, setTargetInput] = useState(String(profile.targetWeightKg));

  // Haftalık kilo kaybı hızı analizi (sağlıklı sarkma önleme bandı: %0.5 - %1.0 / hafta)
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
      desc: 'Kas kütlesi kazanırken tartı yavaş düşebilir; bel çevreni ve kaldırdığın ağırlıkları da takip et.',
    };
  }, [weightHistory]);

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

  const handleSaveTarget = () => {
    const val = parseFloat(targetInput.replace(',', '.'));
    if (isNaN(val) || val < 40 || val > 200) {
      Alert.alert('Geçersiz hedef', 'Lütfen geçerli bir hedef kilo girin.');
      return;
    }
    onUpdateProfile({ ...profile, targetWeightKg: val });
    Alert.alert(
      'Hedef güncellendi',
      `Günlük protein hedefin yeni hedef kilona göre ${Math.round(val * 1.6)} g/gün olarak ayarlandı.`
    );
  };

  const progressPct = Math.min(100, Math.round((profile.currentWeek / 16) * 100));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.pageTitle}>İlerleme & Kilo Hızı</Text>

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

      {/* Kilo & Hedef Girişi */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Kilo & Hedef Ayarları</Text>

        <Text style={styles.inputLabel}>Bugünkü Kilon (kg)</Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={weightInput}
            onChangeText={setWeightInput}
            keyboardType="decimal-pad"
            placeholder="110"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity style={styles.primaryBtn} onPress={handleSaveWeight}>
            <Text style={styles.primaryBtnText}>Tartıyı Kaydet</Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.inputLabel, { marginTop: 12 }]}>
          Hedef Kilon (Protein hedefi buradan hesaplanır)
        </Text>
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={targetInput}
            onChangeText={setTargetInput}
            keyboardType="decimal-pad"
            placeholder="82"
            placeholderTextColor={colors.textMuted}
          />
          <TouchableOpacity style={styles.secondaryBtn} onPress={handleSaveTarget}>
            <Text style={styles.secondaryBtnText}>Güncelle</Text>
          </TouchableOpacity>
        </View>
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
              const msg =
                idx === 0
                  ? `${WORKOUT_DAYS[s.dayId].title} (${s.date}) silinsin mi? Sıradaki gün tekrar Gün ${s.dayId} olarak geri alınacak.`
                  : `${WORKOUT_DAYS[s.dayId].title} (${s.date}) kaydı silinsin mi?`;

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
  inputLabel: { color: colors.textMuted, fontSize: 12, marginTop: 8, marginBottom: 6 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: colors.bg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 16,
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
  historyRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  historyTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  historyBadge: { color: colors.primary, fontSize: 12, fontWeight: '800' },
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
