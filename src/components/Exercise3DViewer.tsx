import React, { useMemo } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { colors, radius } from '../theme';

interface Props {
  exerciseId: string;
  exertionLabel: string;
  returnLabel: string;
  paused: boolean;
  slowMode: boolean;
  cameraPreset: 'iso' | 'side' | 'front' | 'back';
}

function build3DHtml(
  exerciseId: string,
  exertionLabel: string,
  returnLabel: string,
  paused: boolean,
  slowMode: boolean,
  cameraPreset: 'iso' | 'side' | 'front' | 'back'
): string {
  const safeExertion = exertionLabel.replace(/['"<>&]/g, '');
  const safeReturn = returnLabel.replace(/['"<>&]/g, '');

  return `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; user-select: none; -webkit-user-select: none; }
  html, body { width: 100%; height: 100%; overflow: hidden; background: #0B1220; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
  #canvas-wrap { position: relative; width: 100%; height: 100%; touch-action: none; }
  #hud-top {
    position: absolute; top: 8px; left: 8px; right: 8px;
    display: flex; justify-content: space-between; align-items: center; pointer-events: none;
  }
  .badge {
    background: rgba(15, 23, 42, 0.78);
    border: 1px solid rgba(148, 163, 184, 0.25);
    color: #CBD5E1; font-size: 10px; font-weight: 700;
    padding: 4px 8px; border-radius: 999px; backdrop-filter: blur(6px);
  }
  #breath-hud {
    position: absolute; bottom: 8px; left: 8px; right: 8px;
    background: rgba(15, 23, 42, 0.84);
    border: 1px solid #10B981;
    border-radius: 12px; padding: 7px 10px; pointer-events: none;
    transition: border-color 0.2s ease;
  }
  #breath-text { font-size: 12px; font-weight: 800; color: #10B981; margin-bottom: 4px; }
  #breath-track { height: 5px; width: 100%; background: #0B1220; border-radius: 99px; overflow: hidden; }
  #breath-fill { height: 100%; width: 0%; background: #10B981; border-radius: 99px; }
  #fallback {
    display: none; position: absolute; inset: 0; align-items: center; justify-content: center;
    color: #94A3B8; font-size: 13px; text-align: center; padding: 16px;
  }
</style>
</head>
<body>
<div id="canvas-wrap">
  <div id="hud-top">
    <div class="badge">🧍‍♂️ 3D Erkek Modeli</div>
    <div class="badge">👆 360° Döndür</div>
  </div>
  <div id="breath-hud">
    <div id="breath-text">💨 NEFES VER · ${safeExertion}</div>
    <div id="breath-track"><div id="breath-fill"></div></div>
  </div>
  <div id="fallback">3D motoru yükleniyor... İnternet yoksa üstten 2D Şema moduna geçebilirsiniz.</div>
</div>

<script src="https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js"></script>
<script>
(function() {
  if (typeof THREE === 'undefined') {
    document.getElementById('fallback').style.display = 'flex';
    return;
  }

  const EXERCISE_ID = "${exerciseId}";
  const EXERTION_LABEL = "${safeExertion}";
  const RETURN_LABEL = "${safeReturn}";
  let isPaused = ${paused ? 'true' : 'false'};
  let isSlow = ${slowMode ? 'true' : 'false'};

  const wrap = document.getElementById('canvas-wrap');
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0b1220);

  const camera = new THREE.PerspectiveCamera(40, wrap.clientWidth / wrap.clientHeight, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  wrap.insertBefore(renderer.domElement, wrap.firstChild);

  // Stüdyo ışıklandırma (kas hatlarını belirginleştirir)
  const hemi = new THREE.HemisphereLight(0xe2e8f0, 0x0f172a, 0.85);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.25);
  keyLight.position.set(3.2, 5.2, 3.8);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
  rimLight.position.set(-3.5, 3.0, -3.0);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0x10b981, 0.35);
  fillLight.position.set(0, -1.5, 2.5);
  scene.add(fillLight);

  // Zemin ve ince ızgara
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 48),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.85, metalness: 0.1 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const grid = new THREE.GridHelper(4.8, 12, 0x1e293b, 0x162033);
  grid.position.y = 0.005;
  scene.add(grid);

  // Materyaller
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a78b, roughness: 0.55, metalness: 0.05 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.8 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.75 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.4, metalness: 0.65 });
  const padMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.7, metalness: 0.1 });
  const steelMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.25, metalness: 0.85 });

  // Her kas grubu için ayrı parlayabilen materyal
  const muscleMats = {};
  const MUSCLE_KEYS = ['pecs','abs','back','lats','delts','biceps','triceps','glutes','quads','hamstrings','innerThighs','calves'];
  MUSCLE_KEYS.forEach((k) => {
    muscleMats[k] = new THREE.MeshStandardMaterial({
      color: 0xd9a78b,
      emissive: 0x10b981,
      emissiveIntensity: 0,
      roughness: 0.45,
      metalness: 0.08,
    });
  });

  const ACTIVE_MAP = {
    leg_press: ['quads', 'glutes', 'hamstrings'],
    chest_press: ['pecs', 'delts', 'triceps'],
    seated_row: ['back', 'lats', 'biceps'],
    leg_curl: ['hamstrings', 'calves'],
    shoulder_press: ['delts', 'triceps'],
    triceps_pushdown: ['triceps'],
    leg_extension: ['quads'],
    lat_pulldown: ['lats', 'back', 'biceps'],
    pec_deck: ['pecs', 'delts'],
    hip_adduction: ['innerThighs', 'glutes'],
    arm_curl: ['biceps'],
    ab_crunch: ['abs'],
  };

  function makeCapsule(r, len, mat) {
    const g = new THREE.CapsuleGeometry(r, len, 8, 16);
    const m = new THREE.Mesh(g, mat);
    m.castShadow = true;
    return m;
  }

  // 3D Atletik Erkek Modeli Kurulumu
  const athlete = new THREE.Group();
  scene.add(athlete);

  // Kalça / Pelvis kök noktası
  const pelvis = new THREE.Group();
  pelvis.position.set(0, 0.96, 0);
  athlete.add(pelvis);

  const hipMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.21), shortsMat);
  hipMesh.castShadow = true;
  pelvis.add(hipMesh);

  // Glutes (Kalça kasları)
  [-0.08, 0.08].forEach((x) => {
    const glute = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 14), muscleMats.glutes);
    glute.position.set(x, -0.02, -0.075);
    glute.scale.set(1.0, 0.95, 0.85);
    glute.castShadow = true;
    pelvis.add(glute);
  });

  // Gövde (Torso - öne/geriye bükülebilir)
  const torso = new THREE.Group();
  torso.position.set(0, 0.08, 0);
  pelvis.add(torso);

  // Alt bel / karın çekirdeği
  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.165, 0.14, 0.28, 16), skinMat);
  waist.position.set(0, 0.15, 0);
  waist.scale.set(1.05, 1, 0.72);
  waist.castShadow = true;
  torso.add(waist);

  // Karın kasları (Rectus Abdominis blokları)
  for (let row = 0; row < 3; row++) {
    [-0.042, 0.042].forEach((x) => {
      const ab = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), muscleMats.abs);
      ab.position.set(x, 0.08 + row * 0.072, 0.102);
      ab.scale.set(1.0, 0.78, 0.55);
      torso.add(ab);
    });
  }

  // Üst göğüs kafesi (Geniş erkek omuz V-yapısı)
  const chestCore = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.165, 0.30, 18), skinMat);
  chestCore.position.set(0, 0.41, 0);
  chestCore.scale.set(1.08, 1, 0.68);
  chestCore.castShadow = true;
  torso.add(chestCore);

  // Pectorals (Göğüs kasları)
  [-0.095, 0.095].forEach((x) => {
    const pec = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 14), muscleMats.pecs);
    pec.position.set(x, 0.43, 0.095);
    pec.scale.set(1.05, 0.78, 0.62);
    pec.castShadow = true;
    torso.add(pec);
  });

  // Lats (Kanat kasları)
  [-0.17, 0.17].forEach((x) => {
    const lat = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), muscleMats.lats);
    lat.position.set(x, 0.36, -0.055);
    lat.scale.set(0.65, 1.55, 0.75);
    torso.add(lat);
  });

  // Orta Sırt (Rhomboid & Trapez)
  const upperBack = new THREE.Mesh(new THREE.SphereGeometry(0.135, 16, 14), muscleMats.back);
  upperBack.position.set(0, 0.46, -0.088);
  upperBack.scale.set(1.25, 1.0, 0.52);
  torso.add(upperBack);

  // Boyun ve Erkek Baş
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.068, 0.11, 14), skinMat);
  neck.position.set(0, 0.59, 0.01);
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0.015);
  torso.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.115, 20, 18), skinMat);
  cranium.scale.set(0.92, 1.08, 0.98);
  cranium.castShadow = true;
  headGroup.add(cranium);

  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.09, 0.13), skinMat);
  jaw.position.set(0, -0.065, 0.025);
  headGroup.add(jaw);

  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.119, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat);
  hair.position.set(0, 0.015, -0.008);
  hair.scale.set(0.94, 1.04, 1.0);
  headGroup.add(hair);

  // Kol oluşturucu (Sol & Sağ)
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.27, 0.50, 0);
    torso.add(shoulder);

    // Omuz kası (Deltoid)
    const delt = new THREE.Mesh(new THREE.SphereGeometry(0.082, 16, 14), muscleMats.delts);
    delt.scale.set(1.05, 1.05, 0.95);
    delt.castShadow = true;
    shoulder.add(delt);

    // Üst kol
    const upperArm = makeCapsule(0.054, 0.20, skinMat);
    upperArm.position.set(0, -0.15, 0);
    shoulder.add(upperArm);

    // Biceps (Ön üst kol)
    const bicep = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), muscleMats.biceps);
    bicep.position.set(0, -0.15, 0.036);
    bicep.scale.set(0.85, 1.55, 0.72);
    shoulder.add(bicep);

    // Triceps (Arka üst kol)
    const tricep = new THREE.Mesh(new THREE.SphereGeometry(0.052, 12, 12), muscleMats.triceps);
    tricep.position.set(0, -0.15, -0.038);
    tricep.scale.set(0.85, 1.55, 0.75);
    shoulder.add(tricep);

    // Dirsek & Ön kol
    const elbow = new THREE.Group();
    elbow.position.set(0, -0.30, 0);
    shoulder.add(elbow);

    const forearm = makeCapsule(0.044, 0.19, skinMat);
    forearm.position.set(0, -0.13, 0);
    elbow.add(forearm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.044, 12, 10), skinMat);
    hand.position.set(0, -0.26, 0);
    elbow.add(hand);

    return { shoulder, elbow, hand };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Bacak oluşturucu (Sol & Sağ)
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.115, -0.07, 0);
    pelvis.add(hip);

    const thighCore = makeCapsule(0.082, 0.28, shortsMat);
    thighCore.position.set(0, -0.19, 0);
    hip.add(thighCore);

    // Quadriceps (Ön bacak)
    const quad = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 12), muscleMats.quads);
    quad.position.set(0, -0.22, 0.052);
    quad.scale.set(0.95, 1.9, 0.65);
    hip.add(quad);

    // Hamstrings (Arka bacak)
    const ham = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 12), muscleMats.hamstrings);
    ham.position.set(0, -0.22, -0.052);
    ham.scale.set(0.92, 1.85, 0.65);
    hip.add(ham);

    // İç/Dış Uyluk
    const inner = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), muscleMats.innerThighs);
    inner.position.set(-side * 0.055, -0.20, 0);
    inner.scale.set(0.65, 1.8, 0.85);
    hip.add(inner);

    // Diz & Baldır
    const knee = new THREE.Group();
    knee.position.set(0, -0.42, 0);
    hip.add(knee);

    const shin = makeCapsule(0.052, 0.28, skinMat);
    shin.position.set(0, -0.19, 0);
    knee.add(shin);

    const calf = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), muscleMats.calves);
    calf.position.set(0, -0.15, -0.036);
    calf.scale.set(0.88, 1.6, 0.72);
    knee.add(calf);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.075, 0.21), shoeMat);
    shoe.position.set(0, -0.40, 0.045);
    shoe.castShadow = true;
    knee.add(shoe);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Makine parçaları (harekete özel 3D ekipman)
  const machine = new THREE.Group();
  scene.add(machine);
  const dynamicParts = {};

  function addBox(w, h, d, x, y, z, mat, rx = 0) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z);
    m.rotation.x = rx;
    m.castShadow = true;
    m.receiveShadow = true;
    machine.add(m);
    return m;
  }

  if (EXERCISE_ID === 'leg_press') {
    addBox(0.55, 0.08, 0.65, 0, 0.56, -0.15, padMat, -0.35);
    addBox(0.52, 0.68, 0.08, 0, 0.82, -0.52, padMat, -0.52);
    addBox(0.08, 0.08, 1.65, -0.34, 0.92, 0.42, frameMat, -0.55);
    addBox(0.08, 0.08, 1.65, 0.34, 0.92, 0.42, frameMat, -0.55);
    dynamicParts.sled = addBox(0.76, 0.44, 0.08, 0, 1.15, 0.75, steelMat, -0.55);
  } else if (EXERCISE_ID === 'triceps_pushdown') {
    addBox(0.18, 2.2, 0.18, 0, 1.1, 0.82, frameMat);
    addBox(0.36, 0.08, 0.55, 0, 2.15, 0.58, frameMat);
    dynamicParts.bar = addBox(0.46, 0.04, 0.04, 0, 1.25, 0.42, steelMat);
  } else if (EXERCISE_ID === 'lat_pulldown') {
    addBox(0.48, 0.08, 0.48, 0, 0.62, 0, padMat);
    addBox(0.14, 2.35, 0.14, 0, 1.18, 0.62, frameMat);
    addBox(0.24, 0.08, 0.72, 0, 2.3, 0.32, frameMat);
    dynamicParts.bar = addBox(1.05, 0.04, 0.04, 0, 2.05, 0.14, steelMat);
  } else {
    // Genel oturarak makine koltuğu + sırtlık
    addBox(0.48, 0.08, 0.50, 0, 0.62, 0.04, padMat);
    addBox(0.08, 0.62, 0.08, 0, 0.31, 0.0, frameMat);
    if (EXERCISE_ID !== 'seated_row' && EXERCISE_ID !== 'arm_curl') {
      addBox(0.44, 0.68, 0.08, 0, 1.02, -0.22, padMat);
    } else if (EXERCISE_ID === 'seated_row') {
      addBox(0.32, 0.36, 0.08, 0, 1.06, 0.24, padMat);
      addBox(0.16, 1.3, 0.16, 0, 0.65, 0.95, frameMat);
    } else if (EXERCISE_ID === 'arm_curl') {
      addBox(0.56, 0.32, 0.08, 0, 0.96, 0.36, padMat, -0.65);
    }
    if (EXERCISE_ID === 'leg_extension' || EXERCISE_ID === 'leg_curl') {
      dynamicParts.roller = addBox(0.56, 0.09, 0.09, 0, 0.45, 0.55, steelMat);
    }
  }

  // Kamera orbit kontrolü (parmakla 360° döndürme)
  let theta = 0.65;
  let phi = 1.28;
  let radius = 3.05;
  const target = new THREE.Vector3(0, 1.02, 0.05);

  function applyPreset(preset) {
    if (preset === 'side') { theta = 1.48; phi = 1.32; }
    else if (preset === 'front') { theta = 0.0; phi = 1.32; }
    else if (preset === 'back') { theta = Math.PI; phi = 1.30; }
    else { theta = 0.68; phi = 1.24; }
  }
  applyPreset("${cameraPreset}");

  let dragging = false, lastX = 0, lastY = 0;
  wrap.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; lastY = e.clientY; });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    theta -= (e.clientX - lastX) * 0.011;
    phi = Math.max(0.55, Math.min(1.65, phi - (e.clientY - lastY) * 0.008));
    lastX = e.clientX; lastY = e.clientY;
  });

  function lerp(a, b, t) { return a + (b - a) * t; }
  function easeInOutSine(t) { return -(Math.cos(Math.PI * t) - 1) / 2; }

  // Her hareketin 3D eklem pozu
  function poseAthlete(p) {
    // Varsayılan oturur pozisyon
    pelvis.position.set(0, 0.74, 0.0);
    pelvis.rotation.set(0, 0, 0);
    torso.rotation.set(0, 0, 0);

    leftLeg.hip.rotation.set(-1.45, 0, 0.06);
    rightLeg.hip.rotation.set(-1.45, 0, -0.06);
    leftLeg.knee.rotation.set(1.45, 0, 0);
    rightLeg.knee.rotation.set(1.45, 0, 0);

    leftArm.shoulder.rotation.set(0, 0, 0.12);
    rightArm.shoulder.rotation.set(0, 0, -0.12);
    leftArm.elbow.rotation.set(0, 0, 0);
    rightArm.elbow.rotation.set(0, 0, 0);

    switch (EXERCISE_ID) {
      case 'leg_press': {
        pelvis.position.set(0, 0.68, -0.18);
        torso.rotation.x = -0.52;
        const hipFlex = lerp(-2.25, -1.25, p);
        const kneeFlex = lerp(1.75, 0.18, p);
        leftLeg.hip.rotation.set(hipFlex, 0, 0.12);
        rightLeg.hip.rotation.set(hipFlex, 0, -0.12);
        leftLeg.knee.rotation.set(kneeFlex, 0, 0);
        rightLeg.knee.rotation.set(kneeFlex, 0, 0);
        leftArm.shoulder.rotation.set(-0.35, 0, 0.25);
        rightArm.shoulder.rotation.set(-0.35, 0, -0.25);
        if (dynamicParts.sled) {
          dynamicParts.sled.position.set(0, lerp(0.95, 1.28, p), lerp(0.54, 0.88, p));
        }
        break;
      }
      case 'chest_press': {
        const shX = lerp(-0.55, -1.48, p);
        const shZ = lerp(0.68, 0.16, p);
        const elX = lerp(-1.45, -0.22, p);
        leftArm.shoulder.rotation.set(shX, 0, shZ);
        rightArm.shoulder.rotation.set(shX, 0, -shZ);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        break;
      }
      case 'seated_row': {
        torso.rotation.x = 0.08;
        const shX = lerp(-1.45, -0.25, p);
        const elX = lerp(-0.22, -1.55, p);
        leftArm.shoulder.rotation.set(shX, 0, 0.18);
        rightArm.shoulder.rotation.set(shX, 0, -0.18);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        break;
      }
      case 'leg_curl': {
        const kneeAngle = lerp(0.15, 1.75, p);
        leftLeg.knee.rotation.set(kneeAngle, 0, 0);
        rightLeg.knee.rotation.set(kneeAngle, 0, 0);
        leftArm.shoulder.rotation.set(-0.35, 0, 0.2);
        rightArm.shoulder.rotation.set(-0.35, 0, -0.2);
        if (dynamicParts.roller) {
          dynamicParts.roller.position.set(0, lerp(0.68, 0.26, p), lerp(0.84, 0.36, p));
        }
        break;
      }
      case 'shoulder_press': {
        const shZ = lerp(1.35, 2.85, p);
        const elX = lerp(-1.45, -0.15, p);
        leftArm.shoulder.rotation.set(-0.25, 0, shZ);
        rightArm.shoulder.rotation.set(-0.25, 0, -shZ);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        break;
      }
      case 'triceps_pushdown': {
        pelvis.position.set(0, 0.96, 0);
        torso.rotation.x = 0.12;
        leftLeg.hip.rotation.set(0, 0, 0.06);
        rightLeg.hip.rotation.set(0, 0, -0.06);
        leftLeg.knee.rotation.set(0.08, 0, 0);
        rightLeg.knee.rotation.set(0.08, 0, 0);
        leftArm.shoulder.rotation.set(-0.18, 0, 0.12);
        rightArm.shoulder.rotation.set(-0.18, 0, -0.12);
        const elX = lerp(-1.75, -0.15, p);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        if (dynamicParts.bar) {
          dynamicParts.bar.position.set(0, lerp(1.36, 0.96, p), 0.34);
        }
        break;
      }
      case 'leg_extension': {
        const kneeAngle = lerp(1.55, 0.08, p);
        leftLeg.knee.rotation.set(kneeAngle, 0, 0);
        rightLeg.knee.rotation.set(kneeAngle, 0, 0);
        leftArm.shoulder.rotation.set(-0.35, 0, 0.2);
        rightArm.shoulder.rotation.set(-0.35, 0, -0.2);
        if (dynamicParts.roller) {
          dynamicParts.roller.position.set(0, lerp(0.32, 0.72, p), lerp(0.48, 0.88, p));
        }
        break;
      }
      case 'lat_pulldown': {
        torso.rotation.x = lerp(0.0, -0.16, p);
        const shZ = lerp(2.75, 0.95, p);
        const elX = lerp(-0.18, -1.55, p);
        leftArm.shoulder.rotation.set(-0.15, 0, shZ);
        rightArm.shoulder.rotation.set(-0.15, 0, -shZ);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        if (dynamicParts.bar) {
          dynamicParts.bar.position.set(0, lerp(1.98, 1.38, p), 0.14);
        }
        break;
      }
      case 'pec_deck': {
        const shY = lerp(-0.95, 0.45, p);
        leftArm.shoulder.rotation.set(-1.35, shY, 0.25);
        rightArm.shoulder.rotation.set(-1.35, -shY, -0.25);
        leftArm.elbow.rotation.set(-0.45, 0, 0);
        rightArm.elbow.rotation.set(-0.45, 0, 0);
        break;
      }
      case 'hip_adduction': {
        const spread = lerp(0.58, 0.08, p);
        leftLeg.hip.rotation.set(-1.45, spread, 0);
        rightLeg.hip.rotation.set(-1.45, -spread, 0);
        leftArm.shoulder.rotation.set(-0.35, 0, 0.22);
        rightArm.shoulder.rotation.set(-0.35, 0, -0.22);
        break;
      }
      case 'arm_curl': {
        torso.rotation.x = 0.18;
        leftArm.shoulder.rotation.set(-0.82, 0, 0.08);
        rightArm.shoulder.rotation.set(-0.82, 0, -0.08);
        const elX = lerp(-0.22, -1.95, p);
        leftArm.elbow.rotation.set(elX, 0, 0);
        rightArm.elbow.rotation.set(elX, 0, 0);
        break;
      }
      case 'ab_crunch': {
        torso.rotation.x = lerp(-0.14, 0.62, p);
        leftArm.shoulder.rotation.set(-1.15, 0, 0.28);
        rightArm.shoulder.rotation.set(-1.15, 0, -0.28);
        leftArm.elbow.rotation.set(-1.65, 0, 0);
        rightArm.elbow.rotation.set(-1.65, 0, 0);
        break;
      }
    }
  }

  const breathHud = document.getElementById('breath-hud');
  const breathText = document.getElementById('breath-text');
  const breathFill = document.getElementById('breath-fill');

  let elapsed = 0;
  let lastTs = performance.now();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = now - lastTs;
    lastTs = now;
    if (!isPaused) elapsed += dt;

    const cycleMs = isSlow ? 6400 : 4000;
    const exhaleMs = cycleMs * 0.42;
    const phaseMs = elapsed % cycleMs;

    let p = 0;
    let exhaling = true;
    let fillPct = 0;

    if (phaseMs < exhaleMs) {
      const raw = phaseMs / exhaleMs;
      p = easeInOutSine(raw);
      exhaling = true;
      fillPct = p * 100;
    } else {
      const raw = (phaseMs - exhaleMs) / (cycleMs - exhaleMs);
      p = 1 - easeInOutSine(raw);
      exhaling = false;
      fillPct = (1 - p) * 100;
    }

    poseAthlete(p);

    // Aktif kasları 3D model üzerinde parlat
    const activeList = ACTIVE_MAP[EXERCISE_ID] || [];
    const glow = 0.25 + p * 1.15;
    MUSCLE_KEYS.forEach((k) => {
      if (activeList.includes(k)) {
        muscleMats[k].emissiveIntensity = glow;
        muscleMats[k].color.setHex(0x6ee7b7);
      } else {
        muscleMats[k].emissiveIntensity = 0;
        muscleMats[k].color.setHex(0xd9a78b);
      }
    });

    // Canlı nefes göstergesi
    if (exhaling) {
      breathHud.style.borderColor = '#10B981';
      breathText.style.color = '#10B981';
      breathText.textContent = '💨 NEFES VER · ' + EXERTION_LABEL;
      breathFill.style.background = '#10B981';
    } else {
      breathHud.style.borderColor = '#38BDF8';
      breathText.style.color = '#38BDF8';
      breathText.textContent = '🌬️ NEFES AL · ' + RETURN_LABEL;
      breathFill.style.background = '#38BDF8';
    }
    breathFill.style.width = Math.round(fillPct) + '%';

    // Kamera pozisyonu
    camera.position.set(
      target.x + radius * Math.sin(phi) * Math.sin(theta),
      target.y + radius * Math.cos(phi),
      target.z + radius * Math.sin(phi) * Math.cos(theta)
    );
    camera.lookAt(target);
    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = wrap.clientWidth / wrap.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(wrap.clientWidth, wrap.clientHeight);
  });

  requestAnimationFrame(animate);
})();
</script>
</body>
</html>`;
}

export function Exercise3DViewer({
  exerciseId,
  exertionLabel,
  returnLabel,
  paused,
  slowMode,
  cameraPreset,
}: Props) {
  const html = useMemo(
    () =>
      build3DHtml(
        exerciseId,
        exertionLabel,
        returnLabel,
        paused,
        slowMode,
        cameraPreset
      ),
    [exerciseId, exertionLabel, returnLabel, paused, slowMode, cameraPreset]
  );

  if (Platform.OS === 'web') {
    return (
      <View style={styles.container}>
        {/* @ts-ignore web iframe */}
        <iframe
          srcDoc={html}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            borderRadius: 12,
            backgroundColor: '#0B1220',
          }}
          title="3D Exercise Model"
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <WebView
        originWhitelist={['*']}
        source={{ html }}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        scrollEnabled={false}
        bounces={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    height: 275,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.bg,
  },
  webview: {
    flex: 1,
    backgroundColor: colors.bg,
  },
});
