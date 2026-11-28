import { DayId, ExerciseDef, PhaseDef, WorkoutDay, WorkoutSessionRecord } from '../types';

export const PHASES: PhaseDef[] = [
  {
    id: 1,
    name: 'Faz 1: Alışma & Form',
    weekStart: 1,
    weekEnd: 2,
    setsOverride: 2,
    repRangeLabel: '2 × 12 tekrar',
    rpeLabel: 'RPE 5–6 / 10',
    rirNote: 'Set sonunda 4–5 tekrar daha yapabilecek rahatlıkta bırak.',
    goal: 'Makine ayarlarını öğrenme, eklem ve tendon adaptasyonu.',
  },
  {
    id: 2,
    name: 'Faz 2: Temel Hacim',
    weekStart: 3,
    weekEnd: 6,
    repRangeLabel: '3 × 10–12 tekrar',
    rpeLabel: 'RPE 7 / 10',
    rirNote: 'Set sonunda 3 tekrar cepte kalacak şekilde çalış.',
    goal: 'Kas kütlesini koruyan haftalık set hacmine ulaşma.',
  },
  {
    id: 3,
    name: 'Faz 3: Progresif Yüklenme',
    weekStart: 7,
    weekEnd: 12,
    repRangeLabel: '3 × 10–12 tekrar',
    rpeLabel: 'RPE 8 / 10',
    rirNote: 'Son 2 tekrar zorlayıcı olmalı, form bozulmamalı.',
    goal: 'Kas hacmini artırarak deri altı dolguyu güçlendirme.',
  },
  {
    id: 4,
    name: 'Faz 4: Deri & Güç Konsolidasyonu',
    weekStart: 13,
    weekEnd: 16,
    repRangeLabel: '3 × 10 tekrar',
    rpeLabel: 'RPE 8–8.5 (%75–80 1RM)',
    rirNote: 'Fujita (2023) dermis kalınlaşma yoğunluğu — 2 tekrar cepte.',
    goal: 'Dermis kalınlığı, elastikiyet ve kalıcı kas gücü.',
  },
];

export function getPhaseForWeek(week: number): PhaseDef {
  const clamped = Math.max(1, Math.min(16, week));
  return (
    PHASES.find((p) => clamped >= p.weekStart && clamped <= p.weekEnd) || PHASES[0]
  );
}

const EX: Record<string, ExerciseDef> = {
  leg_press: {
    id: 'leg_press',
    name: 'Leg Press Makinesi',
    turkishSubtitle: 'Bacak İtiş',
    muscleGroup: 'Ön/Arka Bacak & Kalça',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 90,
    incrementKg: 5,
    defaultStartKg: 40,
    formCue: 'Belini koltuğa tam yasla, dizleri tamamen kilitlemeden kontrollü it.',
    skinBenefitNote: 'Büyük bacak ve kalça kaslarını koruyarak uyluk sarkmasını azaltır.',
  },
  chest_press: {
    id: 'chest_press',
    name: 'Chest Press Makinesi',
    turkishSubtitle: 'Göğüs İtiş',
    muscleGroup: 'Göğüs & Arka Kol',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 75,
    incrementKg: 2.5,
    defaultStartKg: 20,
    formCue: 'Tutamaklar göğüs orta hizasında olsun, omuzları geride tut.',
    skinBenefitNote: 'Fujita (2023) protokolü — üst gövde ve göğüs bölgesini destekler.',
  },
  seated_row: {
    id: 'seated_row',
    name: 'Seated Row Makinesi',
    turkishSubtitle: 'Oturarak Sırt Çekiş',
    muscleGroup: 'Orta Sırt & Duruş',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 75,
    incrementKg: 2.5,
    defaultStartKg: 25,
    formCue: 'Göğsünü pede yasla, dirsekleri geriye çekerken kürek kemiklerini sık.',
    skinBenefitNote: 'Fujita (2023) protokolü — sırt kaslarını sıkılaştırır ve duruşu düzeltir.',
  },
  leg_curl: {
    id: 'leg_curl',
    name: 'Leg Curl Makinesi',
    turkishSubtitle: 'Arka Bacak Bükme',
    muscleGroup: 'Arka Bacak (Hamstring)',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 60,
    incrementKg: 2.5,
    defaultStartKg: 20,
    formCue: 'Topuklarını kontrollü çek, başlangıç pozisyonuna yavaşça bırak.',
    skinBenefitNote: 'Fujita (2023) protokolü — arka uyluk sıkılığını destekler.',
  },
  shoulder_press: {
    id: 'shoulder_press',
    name: 'Shoulder Press Makinesi',
    turkishSubtitle: 'Omuz İtiş',
    muscleGroup: 'Omuz & Üst Kol',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 75,
    incrementKg: 2.5,
    defaultStartKg: 15,
    formCue: 'Belini aşırı çukurlaştırmadan yukarı it, kulak hizasına kontrollü indir.',
    skinBenefitNote: 'Fujita (2023) protokolü — üst kol ve omuz formunu doldurur.',
  },
  triceps_pushdown: {
    id: 'triceps_pushdown',
    name: 'Triceps Pushdown (Kablo)',
    turkishSubtitle: 'Arka Kol İtiş',
    muscleGroup: 'Arka Kol (Triceps)',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 60,
    incrementKg: 2.5,
    defaultStartKg: 15,
    formCue: 'Dirsekleri gövdeye sabit tut, sadece ön kolları aşağı bastır.',
    skinBenefitNote: 'Kilo kaybında en sık sarkma görülen arka kol bölgesini doldurur.',
  },
  leg_extension: {
    id: 'leg_extension',
    name: 'Leg Extension Makinesi',
    turkishSubtitle: 'Ön Bacak Açış',
    muscleGroup: 'Ön Bacak (Quadriceps)',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 75,
    incrementKg: 5,
    defaultStartKg: 25,
    formCue: 'Diz ekseni makine pivotuyla hizalı olsun, tepede 1 sn sık.',
    skinBenefitNote: 'Fujita (2023) protokolü — ön bacak kas kütlesini güçlendirir.',
  },
  lat_pulldown: {
    id: 'lat_pulldown',
    name: 'Lat Pulldown',
    turkishSubtitle: 'Üstten Sırt Çekiş',
    muscleGroup: 'Geniş Sırt (Kanat)',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 75,
    incrementKg: 2.5,
    defaultStartKg: 25,
    formCue: 'Barı göğsünün üst kısmına doğru çek, hafifçe geriye yaslan.',
    skinBenefitNote: 'Üst gövde genişliğini ve sırt sıkılığını destekler.',
  },
  pec_deck: {
    id: 'pec_deck',
    name: 'Pec Deck / Göğüs Sıkıştırma',
    turkishSubtitle: 'Göğüs İzolasyon',
    muscleGroup: 'Göğüs',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 60,
    incrementKg: 2.5,
    defaultStartKg: 20,
    formCue: 'Dirsekler hafif bükülü, omuzları kaldırmadan ortada birleştir.',
    skinBenefitNote: 'Göğüs kaslarını izole çalıştırarak üst gövde formunu korur.',
  },
  hip_adduction: {
    id: 'hip_adduction',
    name: 'Hip Adduction & Abduction',
    turkishSubtitle: 'İç / Dış Bacak Makinesi',
    muscleGroup: 'İç & Dış Uyluk',
    defaultSets: 3,
    repMin: 12,
    repMax: 15,
    restSeconds: 60,
    incrementKg: 5,
    defaultStartKg: 25,
    formCue: 'Dik otur, savurmadan yavaş ve kontrollü kapatıp aç.',
    skinBenefitNote: 'Kilo verirken sarkmaya en hassas iç bacak bölgesini destekler.',
  },
  arm_curl: {
    id: 'arm_curl',
    name: 'Arm Curl Makinesi',
    turkishSubtitle: 'Ön Kol Bükme',
    muscleGroup: 'Ön Kol (Biceps)',
    defaultSets: 3,
    repMin: 10,
    repMax: 12,
    restSeconds: 60,
    incrementKg: 2.5,
    defaultStartKg: 12.5,
    formCue: 'Üst kolları pede sabitle, kontrollü büküp yavaşça indir.',
    skinBenefitNote: 'Fujita (2023) protokolü — üst kol hacmini korur.',
  },
  ab_crunch: {
    id: 'ab_crunch',
    name: 'Abdominal Crunch Makinesi',
    turkishSubtitle: 'Karın Sıkıştırma',
    muscleGroup: 'Karın Duvarı (Core)',
    defaultSets: 3,
    repMin: 12,
    repMax: 15,
    restSeconds: 60,
    incrementKg: 2.5,
    defaultStartKg: 20,
    formCue: 'Boyundan değil göğüs kafesini kalçaya yaklaştırarak nefes verip sık.',
    skinBenefitNote: 'Karın duvarını güçlendirerek göbek bölgesine iç destek sağlar.',
  },
};

export const WORKOUT_DAYS: Record<DayId, WorkoutDay> = {
  A: {
    id: 'A',
    weekday: 'Pazartesi',
    title: 'Gün A — Temel Tüm Vücut',
    subtitle: 'Bacak, Göğüs, Sırt, Omuz & Arka Kol',
    cardioNote: '15 dk hafif eğimli yürüyüş veya bisiklet (%65–70 nabız)',
    exercises: [
      EX.leg_press,
      EX.chest_press,
      EX.seated_row,
      EX.leg_curl,
      EX.shoulder_press,
      EX.triceps_pushdown,
    ],
  },
  B: {
    id: 'B',
    weekday: 'Çarşamba',
    title: 'Gün B — Sırt, İç Bacak & Core',
    subtitle: 'Ön Bacak, Geniş Sırt, İç Uyluk, Ön Kol & Karın',
    cardioNote: '15 dk yatay bisiklet veya eliptik (%65–70 nabız)',
    exercises: [
      EX.leg_extension,
      EX.lat_pulldown,
      EX.pec_deck,
      EX.hip_adduction,
      EX.arm_curl,
      EX.ab_crunch,
    ],
  },
  C: {
    id: 'C',
    weekday: 'Cuma',
    title: 'Gün C — Dengeli Tüm Vücut',
    subtitle: 'Fujita (2023) Deri Kalınlığı + Kollar',
    cardioNote: '15–20 dk eğimli yürüyüş (%65–70 nabız)',
    exercises: [
      EX.leg_press,
      EX.leg_curl,
      EX.chest_press,
      EX.seated_row,
      EX.shoulder_press,
      { ...EX.triceps_pushdown, defaultSets: 2 },
      { ...EX.arm_curl, defaultSets: 2 },
    ],
  },
};

export interface ProgressionSuggestion {
  recommendedKg: number;
  shouldIncrease: boolean;
  lastKg: number | null;
  message: string;
}

/**
 * ACSM 2026 kuralı: Art arda 2 antrenmanda tüm tamamlanan setlerde
 * hedef tekrarın üst sınırına (repMax) ulaşıldıysa ağırlık artışı önerir.
 */
export function getProgressionSuggestion(
  exercise: ExerciseDef,
  sessions: WorkoutSessionRecord[]
): ProgressionSuggestion {
  const relevant = sessions
    .filter((s) => s.exercises[exercise.id] && s.exercises[exercise.id].some((st) => st.completed))
    .slice(0, 2); // sessions are stored newest-first

  if (relevant.length === 0) {
    return {
      recommendedKg: exercise.defaultStartKg,
      shouldIncrease: false,
      lastKg: null,
      message: `Başlangıç önerisi: ${exercise.defaultStartKg} kg (rahat form ile başla)`,
    };
  }

  const latestSets = relevant[0].exercises[exercise.id].filter((st) => st.completed);
  const lastKg = latestSets[0]?.weightKg ?? exercise.defaultStartKg;

  if (relevant.length >= 2) {
    const prevSets = relevant[1].exercises[exercise.id].filter((st) => st.completed);
    const hitMaxLatest =
      latestSets.length > 0 && latestSets.every((st) => st.reps >= exercise.repMax);
    const hitMaxPrev =
      prevSets.length > 0 && prevSets.every((st) => st.reps >= exercise.repMax);

    if (hitMaxLatest && hitMaxPrev) {
      const nextKg = lastKg + exercise.incrementKg;
      return {
        recommendedKg: nextKg,
        shouldIncrease: true,
        lastKg,
        message: `Artış zamanı! +${exercise.incrementKg} kg → ${nextKg} kg dene`,
      };
    }
  }

  return {
    recommendedKg: lastKg,
    shouldIncrease: false,
    lastKg,
    message: `Son ağırlık: ${lastKg} kg · Hedef: ${exercise.repMin}–${exercise.repMax} tekrar`,
  };
}

export function getNextDayId(current: DayId): DayId {
  if (current === 'A') return 'B';
  if (current === 'B') return 'C';
  return 'A';
}
