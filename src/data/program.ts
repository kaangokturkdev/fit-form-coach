import { DayId, DaysPerWeek, ExerciseDef, PhaseDef, WorkoutDay, WorkoutSessionRecord } from '../types';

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
    inhaleCue: 'Platformu dizlerini bükerek yavaşça kendine indirirken burundan nefes al.',
    exhaleCue: 'Platformu bacaklarınla yukarı iterken ağızdan kontrollü nefes ver.',
    exertionLabel: 'İtiş (Zorlanma)',
    returnLabel: 'Kontrollü İniş',
    primaryMuscles: ['Ön Bacak (Quadriceps)', 'Kalça (Gluteus)'],
    secondaryMuscles: ['Arka Bacak (Hamstring)', 'Baldır'],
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
    inhaleCue: 'Kolları göğüs hizasına yavaşça geri getirirken burundan nefes al.',
    exhaleCue: 'Tutamakları öne doğru iterken ağızdan nefes ver.',
    exertionLabel: 'Öne İtiş',
    returnLabel: 'Geri Bırakış',
    primaryMuscles: ['Göğüs (Pectoralis Major)'],
    secondaryMuscles: ['Ön Omuz (Anterior Deltoid)', 'Arka Kol (Triceps)'],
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
    inhaleCue: 'Kolları öne doğru kontrollü uzatırken burundan nefes al.',
    exhaleCue: 'Tutamakları gövdene çekip kürek kemiklerini sıkarken nefes ver.',
    exertionLabel: 'Geriye Çekiş',
    returnLabel: 'Öne Uzatış',
    primaryMuscles: ['Orta Sırt (Rhomboid)', 'Geniş Sırt (Latissimus)'],
    secondaryMuscles: ['Arka Omuz', 'Ön Kol (Biceps)'],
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
    inhaleCue: 'Bacaklarını düz konuma yavaşça geri bırakırken nefes al.',
    exhaleCue: 'Topuklarını koltuk altına doğru bükerken nefes ver.',
    exertionLabel: 'Bacak Bükme',
    returnLabel: 'Kontrollü Açış',
    primaryMuscles: ['Arka Bacak (Hamstring)'],
    secondaryMuscles: ['Baldır (Gastrocnemius)'],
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
    inhaleCue: 'Tutamakları kulak hizasına yavaşça indirirken burundan nefes al.',
    exhaleCue: 'Kolları baş üstüne doğru iterken ağızdan nefes ver.',
    exertionLabel: 'Yukarı İtiş',
    returnLabel: 'Kontrollü İniş',
    primaryMuscles: ['Ön & Yan Omuz (Deltoid)'],
    secondaryMuscles: ['Arka Kol (Triceps)', 'Üst Trapez'],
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
    inhaleCue: 'Ön kolları 90 dereceye kadar yavaşça yukarı bırakırken nefes al.',
    exhaleCue: 'Kabloyu aşağı bastırıp kolları düzleştirirken nefes ver.',
    exertionLabel: 'Aşağı Bastırış',
    returnLabel: 'Yukarı Bırakış',
    primaryMuscles: ['Arka Kol (Triceps)'],
    secondaryMuscles: ['Ön Kol Stabilizatörleri'],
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
    inhaleCue: 'Ayakları kontrollü şekilde aşağı indirirken burundan nefes al.',
    exhaleCue: 'Dizlerini düzleştirip ağırlığı yukarı kaldırırken nefes ver.',
    exertionLabel: 'Yukarı Kaldırış',
    returnLabel: 'Yavaş İniş',
    primaryMuscles: ['Ön Bacak (Quadriceps)'],
    secondaryMuscles: ['Diz Çevresi Stabilizatörleri'],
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
    inhaleCue: 'Barı baş üstüne doğru yavaşça geri bırakırken nefes al.',
    exhaleCue: 'Barı göğüs üstüne doğru çekip dirsekleri aşağı indirirken nefes ver.',
    exertionLabel: 'Aşağı Çekiş',
    returnLabel: 'Yukarı Uzatış',
    primaryMuscles: ['Geniş Sırt / Kanat (Latissimus Dorsi)'],
    secondaryMuscles: ['Ön Kol (Biceps)', 'Orta Sırt', 'Arka Omuz'],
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
    inhaleCue: 'Kolları iki yana kontrollü şekilde açarken burundan nefes al.',
    exhaleCue: 'Kolları göğüs önünde birleştirip sıkarken ağızdan nefes ver.',
    exertionLabel: 'Ortada Sıkıştırma',
    returnLabel: 'Yana Açış',
    primaryMuscles: ['Göğüs (Pectoralis Major)'],
    secondaryMuscles: ['Ön Omuz (Anterior Deltoid)'],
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
    inhaleCue: 'Bacakları başlangıç pozisyonuna yavaşça bırakırken nefes al.',
    exhaleCue: 'Pedleri birbirine bastırırken (veya dışa iterken) nefes ver.',
    exertionLabel: 'Kapatma / Sıkıştırma',
    returnLabel: 'Kontrollü Açış',
    primaryMuscles: ['İç Uyluk (Adduktorlar)', 'Dış Kalça (Abduktorlar)'],
    secondaryMuscles: ['Kalça Yanı (Gluteus Medius)'],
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
    inhaleCue: 'Tutamakları aşağı doğru yavaşça indirirken burundan nefes al.',
    exhaleCue: 'Kolları omuzlarına doğru bükerken ağızdan nefes ver.',
    exertionLabel: 'Yukarı Bükme',
    returnLabel: 'Yavaş İniş',
    primaryMuscles: ['Ön Kol (Biceps Brachii)'],
    secondaryMuscles: ['Brachialis', 'Ön Kol (Forearm)'],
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
    inhaleCue: 'Gövdeni sırtlığa doğru yavaşça geri açarken burundan nefes al.',
    exhaleCue: 'Gövdeni öne büküp karın kaslarını sıkarken tüm havayı ağızdan ver.',
    exertionLabel: 'Öne Sıkıştırma',
    returnLabel: 'Geri Açılış',
    primaryMuscles: ['Karın Duvarı (Rectus Abdominis)'],
    secondaryMuscles: ['Yan Karın (Oblikler)', 'Derin Core'],
  },
};

export const WORKOUT_DAYS: Record<DayId, WorkoutDay> = {
  A: {
    id: 'A',
    shortLabel: 'A',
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
    shortLabel: 'B',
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
    shortLabel: 'C',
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
  U1: {
    id: 'U1',
    shortLabel: 'Üst A',
    title: 'Üst Vücut A — Göğüs, Sırt & Omuz',
    subtitle: 'İtme + Çekme Dengesi, Kollar',
    cardioNote: '15 dk hafif eğimli yürüyüş (%65–70 nabız)',
    exercises: [
      EX.chest_press,
      EX.seated_row,
      EX.shoulder_press,
      EX.lat_pulldown,
      EX.triceps_pushdown,
      EX.arm_curl,
    ],
  },
  L1: {
    id: 'L1',
    shortLabel: 'Alt A',
    title: 'Alt Vücut A — Bacak & Core',
    subtitle: 'Ön/Arka Bacak, İç Uyluk & Karın',
    cardioNote: '15 dk yatay bisiklet veya eliptik (%65–70 nabız)',
    exercises: [
      EX.leg_press,
      EX.leg_curl,
      EX.leg_extension,
      EX.hip_adduction,
      EX.ab_crunch,
    ],
  },
  U2: {
    id: 'U2',
    shortLabel: 'Üst B',
    title: 'Üst Vücut B — Sırt Ağırlıklı',
    subtitle: 'Geniş Sırt, Göğüs, Omuz & Kollar',
    cardioNote: '15 dk eğimli yürüyüş (%65–70 nabız)',
    exercises: [
      EX.lat_pulldown,
      EX.pec_deck,
      EX.seated_row,
      EX.shoulder_press,
      EX.arm_curl,
      EX.triceps_pushdown,
    ],
  },
  L2: {
    id: 'L2',
    shortLabel: 'Alt B',
    title: 'Alt Vücut B — Bacak & Core',
    subtitle: 'Ön Bacak Odaklı, İç Uyluk & Karın',
    cardioNote: '15–20 dk yatay bisiklet (%65–70 nabız)',
    exercises: [
      EX.leg_press,
      EX.leg_extension,
      EX.leg_curl,
      EX.hip_adduction,
      EX.ab_crunch,
    ],
  },
  F: {
    id: 'F',
    shortLabel: 'Kol+',
    title: 'Gün 5 — Kol, Core & Kardiyo',
    subtitle: 'Hafif Gün: Kollar, Göğüs, İç Uyluk & Karın',
    cardioNote: '25–30 dk eğimli yürüyüş veya eliptik (%60–70 nabız)',
    exercises: [
      EX.pec_deck,
      EX.arm_curl,
      EX.triceps_pushdown,
      EX.hip_adduction,
      EX.ab_crunch,
    ],
  },
};

export const DAY_ROTATIONS: Record<DaysPerWeek, DayId[]> = {
  3: ['A', 'B', 'C'],
  4: ['U1', 'L1', 'U2', 'L2'],
  5: ['U1', 'L1', 'U2', 'L2', 'F'],
};

export const DEFAULT_WEEKDAYS: Record<DaysPerWeek, number[]> = {
  3: [1, 3, 5],
  4: [1, 2, 4, 5],
  5: [1, 2, 4, 5, 6],
};

/** ISO hafta günü (1=Pazartesi ... 7=Pazar) */
export const WEEKDAY_SHORT: Record<number, string> = {
  1: 'Pzt', 2: 'Sal', 3: 'Çar', 4: 'Per', 5: 'Cum', 6: 'Cmt', 7: 'Paz',
};

export const WEEKDAY_FULL: Record<number, string> = {
  1: 'Pazartesi', 2: 'Salı', 3: 'Çarşamba', 4: 'Perşembe', 5: 'Cuma', 6: 'Cumartesi', 7: 'Pazar',
};

export function getTodayIsoWeekday(date: Date = new Date()): number {
  const d = date.getDay();
  return d === 0 ? 7 : d;
}

export function getDayRotation(daysPerWeek: DaysPerWeek): DayId[] {
  return DAY_ROTATIONS[daysPerWeek] ?? DAY_ROTATIONS[3];
}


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
  const lastKg =
    latestSets[latestSets.length - 1]?.weightKg ?? exercise.defaultStartKg;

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

export function getNextDayId(current: DayId, daysPerWeek: DaysPerWeek = 3): DayId {
  const rotation = getDayRotation(daysPerWeek);
  const idx = rotation.indexOf(current);
  if (idx === -1) return rotation[0];
  return rotation[(idx + 1) % rotation.length];
}
