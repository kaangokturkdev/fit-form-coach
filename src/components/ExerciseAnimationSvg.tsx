import React from 'react';
import Svg, {
  Circle,
  Ellipse,
  G,
  Line,
  Path,
  Rect,
  Text as SvgText,
} from 'react-native-svg';

interface Props {
  exerciseId: string;
  /** 0 = başlangıç pozisyonu, 1 = tam sıkışma/itiş zirvesi */
  progress: number;
  /** true = zorlanma/itiş/çekiş fazı (NEFES VER), false = dönüş fazı (NEFES AL) */
  isExhaling: boolean;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const MACHINE_FRAME = '#334155';
const MACHINE_PAD = '#1E293B';
const CABLE = '#64748B';
const BODY = '#CBD5E1';
const JOINT = '#94A3B8';
const MUSCLE_GLOW = '#10B981';
const MUSCLE_CORE = '#34D399';
const INHALE_COLOR = '#38BDF8';
const EXHALE_COLOR = '#10B981';

function Hotspot({
  cx,
  cy,
  rx = 12,
  ry = 7,
  angle = 0,
  intensity,
  label,
  labelDx = 0,
  labelDy = -16,
}: {
  cx: number;
  cy: number;
  rx?: number;
  ry?: number;
  angle?: number;
  intensity: number;
  label?: string;
  labelDx?: number;
  labelDy?: number;
}) {
  const pulse = 1 + intensity * 0.35;
  const opacity = 0.25 + intensity * 0.55;
  return (
    <G>
      <Ellipse
        cx={cx}
        cy={cy}
        rx={rx * pulse}
        ry={ry * pulse}
        fill={MUSCLE_GLOW}
        opacity={opacity * 0.55}
        transform={`rotate(${angle}, ${cx}, ${cy})`}
      />
      <Ellipse
        cx={cx}
        cy={cy}
        rx={rx * 0.72}
        ry={ry * 0.72}
        fill={MUSCLE_CORE}
        opacity={0.45 + intensity * 0.5}
        transform={`rotate(${angle}, ${cx}, ${cy})`}
      />
      {label ? (
        <G>
          <Rect
            x={cx + labelDx - label.length * 3.1 - 6}
            y={cy + labelDy - 9}
            width={label.length * 6.2 + 12}
            height={16}
            rx={8}
            fill="#064E3B"
            stroke={MUSCLE_CORE}
            strokeWidth={1}
          />
          <SvgText
            x={cx + labelDx}
            y={cy + labelDy + 2}
            fill="#ECFDF5"
            fontSize={9}
            fontWeight="700"
            textAnchor="middle"
          >
            {label}
          </SvgText>
        </G>
      ) : null}
    </G>
  );
}

function BreathWave({
  x,
  y,
  dir = 1,
  isExhaling,
  progress,
}: {
  x: number;
  y: number;
  dir?: 1 | -1;
  isExhaling: boolean;
  progress: number;
}) {
  const color = isExhaling ? EXHALE_COLOR : INHALE_COLOR;
  const shift = isExhaling ? progress * 10 * dir : (1 - progress) * 10 * dir;
  return (
    <G opacity={0.9}>
      <Path
        d={`M ${x + shift} ${y - 4} Q ${x + 6 * dir + shift} ${y} ${x + shift} ${y + 4}`}
        stroke={color}
        strokeWidth={2}
        fill="none"
        strokeLinecap="round"
      />
      <Path
        d={`M ${x + 6 * dir + shift} ${y - 7} Q ${x + 13 * dir + shift} ${y} ${x + 6 * dir + shift} ${y + 7}`}
        stroke={color}
        strokeWidth={1.8}
        fill="none"
        strokeLinecap="round"
        opacity={0.7}
      />
    </G>
  );
}

export function ExerciseAnimationSvg({
  exerciseId,
  progress,
  isExhaling,
}: Props) {
  const p = Math.max(0, Math.min(1, progress));
  // Kas aktivasyonu zirvede (p=1) maksimum parlar
  const intensity = 0.25 + p * 0.75;

  const renderScene = () => {
    switch (exerciseId) {
      case 'leg_press': {
        // Eğimli leg press: bacaklar yukarı-sağa iter
        const kneeX = lerp(128, 152, p);
        const kneeY = lerp(102, 114, p);
        const footX = lerp(172, 212, p);
        const footY = lerp(108, 76, p);
        return (
          <G>
            {/* Makine rayı ve koltuğu */}
            <Line x1={120} y1={165} x2={245} y2={62} stroke={MACHINE_FRAME} strokeWidth={6} strokeLinecap="round" />
            <Line x1={55} y1={142} x2={108} y2={152} stroke={MACHINE_PAD} strokeWidth={12} strokeLinecap="round" />
            <Line x1={58} y1={138} x2={46} y2={92} stroke={MACHINE_PAD} strokeWidth={12} strokeLinecap="round" />
            {/* Sled (ayak platformu) */}
            <Line
              x1={footX + 6}
              y1={footY - 22}
              x2={footX + 20}
              y2={footY + 20}
              stroke="#64748B"
              strokeWidth={9}
              strokeLinecap="round"
            />
            {/* İnsan figürü */}
            <Circle cx={58} cy={78} r={12} fill={BODY} />
            <BreathWave x={72} y={76} dir={1} isExhaling={isExhaling} progress={p} />
            {/* Gövde */}
            <Line x1={62} y1={91} x2={98} y2={140} stroke={BODY} strokeWidth={12} strokeLinecap="round" />
            {/* Kol tutamağı tutuyor */}
            <Line x1={68} y1={104} x2={92} y2={132} stroke={JOINT} strokeWidth={6} strokeLinecap="round" />
            {/* Uyluk & Baldır */}
            <Line x1={98} y1={140} x2={kneeX} y2={kneeY} stroke={BODY} strokeWidth={11} strokeLinecap="round" />
            <Line x1={kneeX} y1={kneeY} x2={footX} y2={footY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            {/* Çalışan kas noktaları */}
            <Hotspot cx={(98 + kneeX) / 2 - 2} cy={(140 + kneeY) / 2 - 4} rx={15} ry={7} angle={-34} intensity={intensity} label="Ön Bacak" labelDx={-6} labelDy={-20} />
            <Hotspot cx={95} cy={142} rx={11} ry={8} intensity={intensity} label="Kalça" labelDx={-24} labelDy={22} />
          </G>
        );
      }

      case 'chest_press': {
        const handX = lerp(128, 198, p);
        const elbowX = lerp(96, 152, p);
        const elbowY = lerp(108, 95, p);
        return (
          <G>
            {/* Makine sırtlık & koltuk */}
            <Rect x={66} y={66} width={12} height={74} rx={5} fill={MACHINE_PAD} />
            <Rect x={72} y={134} width={52} height={11} rx={5} fill={MACHINE_PAD} />
            {/* Makine itiş kolu */}
            <Line x1={185} y1={36} x2={handX} y2={92} stroke={MACHINE_FRAME} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={handX} cy={92} r={6} fill="#94A3B8" />
            {/* İnsan figürü */}
            <Circle cx={94} cy={62} r={12} fill={BODY} />
            <BreathWave x={110} y={62} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={92} y1={75} x2={92} y2={132} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            {/* Bacaklar */}
            <Line x1={94} y1={132} x2={134} y2={134} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            <Line x1={134} y1={134} x2={136} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* Kol */}
            <Line x1={96} y1={88} x2={elbowX} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={elbowX} y1={elbowY} x2={handX} y2={92} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Kas noktaları */}
            <Hotspot cx={102} cy={92} rx={12} ry={9} intensity={intensity} label="Göğüs" labelDx={-14} labelDy={26} />
            <Hotspot cx={(96 + elbowX) / 2} cy={(88 + elbowY) / 2 + 4} rx={10} ry={5} intensity={intensity * 0.85} label="Arka Kol" labelDx={16} labelDy={-18} />
          </G>
        );
      }

      case 'seated_row': {
        const handX = lerp(204, 134, p);
        const elbowX = lerp(156, 86, p);
        const elbowY = lerp(96, 108, p);
        return (
          <G>
            {/* Göğüs desteği ve koltuk */}
            <Rect x={122} y={76} width={11} height={46} rx={5} fill={MACHINE_PAD} />
            <Rect x={74} y={134} width={52} height={11} rx={5} fill={MACHINE_PAD} />
            {/* Kablo */}
            <Line x1={236} y1={96} x2={handX} y2={98} stroke={CABLE} strokeWidth={3} strokeDasharray="4 3" />
            <Rect x={234} y={54} width={14} height={90} rx={4} fill={MACHINE_FRAME} />
            <Circle cx={handX} cy={98} r={6} fill="#94A3B8" />
            {/* İnsan */}
            <Circle cx={108} cy={62} r={12} fill={BODY} />
            <BreathWave x={124} y={60} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={104} y1={75} x2={98} y2={132} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={100} y1={132} x2={140} y2={134} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            <Line x1={140} y1={134} x2={142} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* Kol */}
            <Line x1={104} y1={88} x2={elbowX} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={elbowX} y1={elbowY} x2={handX} y2={98} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Kas noktaları */}
            <Hotspot cx={95} cy={94} rx={11} ry={14} intensity={intensity} label="Orta Sırt" labelDx={-36} labelDy={-6} />
            <Hotspot cx={(elbowX + handX) / 2} cy={elbowY - 3} rx={9} ry={5} intensity={intensity * 0.75} label="Ön Kol" labelDx={16} labelDy={-18} />
          </G>
        );
      }

      case 'leg_curl': {
        // Oturarak leg curl: bacak düzden aşağı-geriye bükülür
        const angleRad = lerp(0.1, 1.65, p); // radyan
        const kneeX = 148;
        const kneeY = 122;
        const shinLen = 48;
        const ankleX = kneeX + Math.cos(angleRad) * shinLen;
        const ankleY = kneeY + Math.sin(angleRad) * shinLen;
        return (
          <G>
            {/* Koltuk ve sırtlık */}
            <Rect x={68} y={56} width={12} height={70} rx={5} fill={MACHINE_PAD} />
            <Rect x={76} y={122} width={68} height={11} rx={5} fill={MACHINE_PAD} />
            {/* Üst bacak sabitleme pedi */}
            <Circle cx={136} cy={110} r={8} fill={MACHINE_FRAME} />
            {/* İnsan */}
            <Circle cx={92} cy={52} r={12} fill={BODY} />
            <BreathWave x={108} y={50} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={90} y1={66} x2={92} y2={120} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={94} y1={120} x2={kneeX} y2={kneeY} stroke={BODY} strokeWidth={11} strokeLinecap="round" />
            <Line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            {/* Makine ayak silindiri */}
            <Circle cx={ankleX - 4} cy={ankleY + 4} r={7} fill="#64748B" />
            {/* Kas noktası */}
            <Hotspot cx={120} cy={127} rx={18} ry={6} intensity={intensity} label="Arka Bacak" labelDx={-8} labelDy={22} />
          </G>
        );
      }

      case 'shoulder_press': {
        const handY = lerp(84, 34, p);
        const handX = lerp(146, 134, p);
        const elbowX = lerp(136, 134, p);
        const elbowY = lerp(108, 64, p);
        return (
          <G>
            <Rect x={82} y={70} width={12} height={74} rx={5} fill={MACHINE_PAD} />
            <Rect x={88} y={138} width={52} height={11} rx={5} fill={MACHINE_PAD} />
            {/* Makine kolu */}
            <Line x1={194} y1={52} x2={handX} y2={handY} stroke={MACHINE_FRAME} strokeWidth={6} strokeLinecap="round" />
            <Circle cx={handX} cy={handY} r={6} fill="#94A3B8" />
            {/* İnsan */}
            <Circle cx={110} cy={64} r={12} fill={BODY} />
            <BreathWave x={126} y={62} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={108} y1={78} x2={108} y2={136} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={110} y1={136} x2={148} y2={138} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            <Line x1={148} y1={138} x2={150} y2={174} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* Kol */}
            <Line x1={112} y1={88} x2={elbowX} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Kas noktaları */}
            <Hotspot cx={114} cy={84} rx={11} ry={8} intensity={intensity} label="Omuz" labelDx={-34} labelDy={-10} />
            <Hotspot cx={(112 + elbowX) / 2 + 6} cy={(88 + elbowY) / 2 + 6} rx={9} ry={5} intensity={intensity * 0.8} label="Arka Kol" labelDx={32} labelDy={12} />
          </G>
        );
      }

      case 'triceps_pushdown': {
        const elbowX = 128;
        const elbowY = 98;
        const angleRad = lerp(-0.55, 1.35, p);
        const handX = elbowX + Math.cos(angleRad) * 38;
        const handY = elbowY + Math.sin(angleRad) * 38;
        return (
          <G>
            {/* Kablo kulesi */}
            <Rect x={198} y={20} width={16} height={155} rx={4} fill={MACHINE_FRAME} />
            <Line x1={198} y1={28} x2={handX} y2={handY} stroke={CABLE} strokeWidth={3} strokeDasharray="4 3" />
            <Circle cx={handX} cy={handY} r={6} fill="#94A3B8" />
            {/* Ayakta insan */}
            <Circle cx={114} cy={46} r={12} fill={BODY} />
            <BreathWave x={130} y={46} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={114} y1={60} x2={112} y2={116} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={112} y1={116} x2={116} y2={172} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            {/* Sabit üst kol + hareketli ön kol */}
            <Line x1={118} y1={70} x2={elbowX} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Kas noktası */}
            <Hotspot cx={121} cy={86} rx={8} ry={13} angle={-18} intensity={intensity} label="Arka Kol" labelDx={-42} labelDy={2} />
          </G>
        );
      }

      case 'leg_extension': {
        const kneeX = 148;
        const kneeY = 124;
        const angleRad = lerp(1.5, 0.05, p);
        const ankleX = kneeX + Math.cos(angleRad) * 48;
        const ankleY = kneeY + Math.sin(angleRad) * 48;
        return (
          <G>
            <Rect x={68} y={56} width={12} height={70} rx={5} fill={MACHINE_PAD} />
            <Rect x={76} y={124} width={68} height={11} rx={5} fill={MACHINE_PAD} />
            <Circle cx={92} cy={52} r={12} fill={BODY} />
            <BreathWave x={108} y={50} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={90} y1={66} x2={92} y2={122} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={94} y1={122} x2={kneeX} y2={kneeY} stroke={BODY} strokeWidth={11} strokeLinecap="round" />
            <Line x1={kneeX} y1={kneeY} x2={ankleX} y2={ankleY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Circle cx={ankleX + 4} cy={ankleY - 4} r={7} fill="#64748B" />
            <Hotspot cx={120} cy={116} rx={18} ry={7} intensity={intensity} label="Ön Bacak" labelDx={-4} labelDy={-20} />
          </G>
        );
      }

      case 'lat_pulldown': {
        // Önden görünüm: bar yukarıdan göğüs üstüne çekilir
        const barY = lerp(26, 78, p);
        const elbowY = lerp(52, 108, p);
        const elbowXOffset = lerp(34, 48, p);
        return (
          <G>
            {/* Üst makara ve kablo */}
            <Line x1={140} y1={10} x2={140} y2={barY} stroke={CABLE} strokeWidth={3} strokeDasharray="4 3" />
            <Line x1={82} y1={barY} x2={198} y2={barY} stroke="#94A3B8" strokeWidth={6} strokeLinecap="round" />
            {/* Koltuk */}
            <Rect x={108} y={148} width={64} height={10} rx={5} fill={MACHINE_PAD} />
            {/* İnsan önden */}
            <Circle cx={140} cy={64} r={12} fill={BODY} />
            <BreathWave x={156} y={62} dir={1} isExhaling={isExhaling} progress={p} />
            <Path d="M 118 82 L 162 82 L 154 144 L 126 144 Z" fill={BODY} />
            {/* Sol & Sağ Kollar */}
            <Line x1={120} y1={86} x2={140 - elbowXOffset} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={140 - elbowXOffset} y1={elbowY} x2={92} y2={barY} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            <Line x1={160} y1={86} x2={140 + elbowXOffset} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={140 + elbowXOffset} y1={elbowY} x2={188} y2={barY} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Kanat / Sırt kas noktaları */}
            <Hotspot cx={122} cy={108} rx={9} ry={16} angle={10} intensity={intensity} label="Kanat" labelDx={-36} labelDy={4} />
            <Hotspot cx={158} cy={108} rx={9} ry={16} angle={-10} intensity={intensity} />
          </G>
        );
      }

      case 'pec_deck': {
        // Önden görünüm: kollar iki yandan ortada birleşir
        const handOffset = lerp(66, 14, p);
        const elbowOffset = lerp(58, 30, p);
        return (
          <G>
            <Rect x={122} y={70} width={36} height={74} rx={8} fill={MACHINE_PAD} />
            <Rect x={108} y={146} width={64} height={10} rx={5} fill={MACHINE_PAD} />
            <Circle cx={140} cy={56} r={12} fill={BODY} />
            <BreathWave x={156} y={54} dir={1} isExhaling={isExhaling} progress={p} />
            <Path d="M 118 74 L 162 74 L 154 142 L 126 142 Z" fill={BODY} />
            {/* Sol & Sağ Kollar */}
            <Line x1={120} y1={82} x2={140 - elbowOffset} y2={98} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={140 - elbowOffset} y1={98} x2={140 - handOffset} y2={82} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            <Line x1={160} y1={82} x2={140 + elbowOffset} y2={98} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={140 + elbowOffset} y1={98} x2={140 + handOffset} y2={82} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            {/* Göğüs kas noktası */}
            <Hotspot cx={140} cy={92} rx={18} ry={11} intensity={intensity} label="Göğüs" labelDx={0} labelDy={28} />
          </G>
        );
      }

      case 'hip_adduction': {
        // Önden oturur görünüm: dizler açılıp kapanır
        const kneeOffset = lerp(52, 16, p);
        return (
          <G>
            <Rect x={118} y={52} width={44} height={58} rx={8} fill={MACHINE_PAD} />
            <Rect x={104} y={108} width={72} height={12} rx={5} fill={MACHINE_PAD} />
            <Circle cx={140} cy={38} r={11} fill={BODY} />
            <BreathWave x={156} y={38} dir={1} isExhaling={isExhaling} progress={p} />
            <Path d="M 122 54 L 158 54 L 154 108 L 126 108 Z" fill={BODY} />
            {/* Uyluklar ve alt bacaklar */}
            <Line x1={130} y1={110} x2={140 - kneeOffset} y2={136} stroke={BODY} strokeWidth={11} strokeLinecap="round" />
            <Line x1={140 - kneeOffset} y1={136} x2={140 - kneeOffset} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            <Line x1={150} y1={110} x2={140 + kneeOffset} y2={136} stroke={BODY} strokeWidth={11} strokeLinecap="round" />
            <Line x1={140 + kneeOffset} y1={136} x2={140 + kneeOffset} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* İç bacak pedleri */}
            <Circle cx={140 - kneeOffset + 9} cy={136} r={5} fill="#64748B" />
            <Circle cx={140 + kneeOffset - 9} cy={136} r={5} fill="#64748B" />
            {/* Kas noktası */}
            <Hotspot cx={140} cy={126} rx={16} ry={9} intensity={intensity} label="İç / Dış Uyluk" labelDx={0} labelDy={30} />
          </G>
        );
      }

      case 'arm_curl': {
        const elbowX = 148;
        const elbowY = 112;
        const angleRad = lerp(0.45, -1.65, p);
        const handX = elbowX + Math.cos(angleRad) * 40;
        const handY = elbowY + Math.sin(angleRad) * 40;
        return (
          <G>
            {/* Preacher ped ve koltuk */}
            <Line x1={134} y1={94} x2={166} y2={122} stroke={MACHINE_PAD} strokeWidth={14} strokeLinecap="round" />
            <Rect x={74} y={136} width={52} height={11} rx={5} fill={MACHINE_PAD} />
            {/* İnsan */}
            <Circle cx={106} cy={60} r={12} fill={BODY} />
            <BreathWave x={122} y={58} dir={1} isExhaling={isExhaling} progress={p} />
            <Line x1={104} y1={74} x2={100} y2={134} stroke={BODY} strokeWidth={13} strokeLinecap="round" />
            <Line x1={102} y1={134} x2={138} y2={136} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            <Line x1={138} y1={136} x2={140} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* Üst kol pedde sabit, ön kol bükülüyor */}
            <Line x1={110} y1={84} x2={elbowX} y2={elbowY} stroke={BODY} strokeWidth={9} strokeLinecap="round" />
            <Line x1={elbowX} y1={elbowY} x2={handX} y2={handY} stroke={BODY} strokeWidth={8} strokeLinecap="round" />
            <Circle cx={handX} cy={handY} r={6} fill="#94A3B8" />
            <Hotspot cx={130} cy={94} rx={12} ry={6} angle={35} intensity={intensity} label="Ön Kol (Biceps)" labelDx={28} labelDy={-22} />
          </G>
        );
      }

      case 'ab_crunch':
      default: {
        // Oturarak karın sıkıştırma: üst gövde öne bükülür
        const torsoAngle = lerp(-0.15, 0.55, p);
        const hipX = 104;
        const hipY = 132;
        const shoulderX = hipX + Math.sin(torsoAngle) * 52;
        const shoulderY = hipY - Math.cos(torsoAngle) * 52;
        const headX = shoulderX + Math.sin(torsoAngle) * 18;
        const headY = shoulderY - Math.cos(torsoAngle) * 18;
        return (
          <G>
            <Rect x={78} y={66} width={12} height={70} rx={5} fill={MACHINE_PAD} />
            <Rect x={86} y={134} width={54} height={11} rx={5} fill={MACHINE_PAD} />
            {/* İnsan */}
            <Circle cx={headX} cy={headY} r={12} fill={BODY} />
            <BreathWave x={headX + 16} y={headY} dir={1} isExhaling={isExhaling} progress={p} />
            <Path
              d={`M ${hipX} ${hipY} Q ${hipX + 8 + p * 12} ${(hipY + shoulderY) / 2} ${shoulderX} ${shoulderY}`}
              stroke={BODY}
              strokeWidth={13}
              fill="none"
              strokeLinecap="round"
            />
            {/* Tutamakları omuz hizasında tutan kollar */}
            <Line x1={shoulderX} y1={shoulderY + 4} x2={shoulderX + 16} y2={shoulderY + 18} stroke={JOINT} strokeWidth={7} strokeLinecap="round" />
            {/* Bacaklar */}
            <Line x1={hipX} y1={hipY} x2={146} y2={134} stroke={JOINT} strokeWidth={10} strokeLinecap="round" />
            <Line x1={146} y1={134} x2={148} y2={172} stroke={JOINT} strokeWidth={8} strokeLinecap="round" />
            {/* Karın kas noktası */}
            <Hotspot cx={hipX + 12 + p * 10} cy={hipY - 22} rx={11} ry={15} angle={14} intensity={intensity} label="Karın (Core)" labelDx={44} labelDy={-8} />
          </G>
        );
      }
    }
  };

  return (
    <Svg width="100%" height={195} viewBox="0 0 280 190">
      {/* Zemin çizgisi */}
      <Line x1={20} y1={176} x2={260} y2={176} stroke="#1E293B" strokeWidth={2} />
      {renderScene()}
    </Svg>
  );
}
