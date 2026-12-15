import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface ThreeSantaBackgroundProps {
  revealed: boolean;
  burstKey: number;
}

interface FloatingItem {
  group: THREE.Group;
  basePos: THREE.Vector3;
  rotSpeed: THREE.Vector3;
  floatSpeed: number;
  floatAmp: number;
  phase: number;
}

interface SantaRig {
  root: THREE.Group;
  wavingArm: THREE.Group;
  headGroup: THREE.Group;
  baseY: number;
}

interface Disposables {
  geometries: THREE.BufferGeometry[];
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedSquareShape(size: number, radius: number): THREE.Shape {
  const half = size / 2;
  const r = Math.min(radius, half * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-half + r, -half);
  shape.lineTo(half - r, -half);
  shape.quadraticCurveTo(half, -half, half, -half + r);
  shape.lineTo(half, half - r);
  shape.quadraticCurveTo(half, half, half - r, half);
  shape.lineTo(-half + r, half);
  shape.quadraticCurveTo(-half, half, -half, half - r);
  shape.lineTo(-half, -half + r);
  shape.quadraticCurveTo(-half, -half, -half + r, -half);
  return shape;
}

function createSnowflakeTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(148, 178, 212, 0.95)');
    grad.addColorStop(0.45, 'rgba(186, 209, 232, 0.55)');
    grad.addColorStop(1, 'rgba(215, 230, 245, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

function createCandyCaneTexture(renderer: THREE.WebGLRenderer): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#cc1e35';
    for (let i = -size; i < size * 2; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 14, 0);
      ctx.lineTo(i + 14 + size, size);
      ctx.lineTo(i + size, size);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 5);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function createSantaCharacter(disposables: Disposables): SantaRig {
  const root = new THREE.Group();

  const redSuitMat = new THREE.MeshStandardMaterial({
    color: 0xc81e32,
    roughness: 0.72,
    metalness: 0.04,
  });
  const furTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfdfcfa,
    roughness: 0.92,
    metalness: 0.0,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xf4c7a9,
    roughness: 0.65,
    metalness: 0.02,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xe68484,
    roughness: 0.7,
    metalness: 0.0,
  });
  const beltMat = new THREE.MeshStandardMaterial({
    color: 0x1f1d1c,
    roughness: 0.42,
    metalness: 0.15,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xe2b144,
    roughness: 0.24,
    metalness: 0.88,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0x161618,
    roughness: 0.2,
    metalness: 0.1,
  });
  const sackMat = new THREE.MeshStandardMaterial({
    color: 0x9b6b43,
    roughness: 0.88,
    metalness: 0.02,
  });
  disposables.materials.push(
    redSuitMat,
    furTrimMat,
    skinMat,
    cheekMat,
    beltMat,
    goldMat,
    eyeMat,
    sackMat
  );

  // 1. Boots & Legs (grounded at y = 0)
  const bootGeo = new THREE.CapsuleGeometry(0.22, 0.22, 8, 14);
  const legGeo = new THREE.CylinderGeometry(0.18, 0.19, 0.48, 14);
  const bootCuffGeo = new THREE.TorusGeometry(0.2, 0.07, 10, 18);
  disposables.geometries.push(bootGeo, legGeo, bootCuffGeo);

  [-0.28, 0.28].forEach((xPos) => {
    const boot = new THREE.Mesh(bootGeo, beltMat);
    boot.rotation.x = Math.PI / 2;
    boot.position.set(xPos, 0.2, 0.08);
    boot.castShadow = true;
    root.add(boot);

    const cuff = new THREE.Mesh(bootCuffGeo, furTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(xPos, 0.38, 0);
    root.add(cuff);

    const leg = new THREE.Mesh(legGeo, redSuitMat);
    leg.position.set(xPos, 0.58, 0);
    leg.castShadow = true;
    root.add(leg);
  });

  // 2. Tailored Santa Belly & Coat (LatheGeometry silhouette)
  const coatPoints = [
    new THREE.Vector2(0.0, 0.68),
    new THREE.Vector2(0.68, 0.72),
    new THREE.Vector2(0.76, 1.05),
    new THREE.Vector2(0.72, 1.45),
    new THREE.Vector2(0.54, 1.85),
    new THREE.Vector2(0.32, 2.02),
    new THREE.Vector2(0.0, 2.04),
  ];
  const coatGeo = new THREE.LatheGeometry(coatPoints, 28);
  disposables.geometries.push(coatGeo);
  const coatMesh = new THREE.Mesh(coatGeo, redSuitMat);
  coatMesh.castShadow = true;
  coatMesh.receiveShadow = true;
  root.add(coatMesh);

  // Coat white fur hem & vertical placket
  const hemFurGeo = new THREE.TorusGeometry(0.7, 0.1, 12, 32);
  const placketGeo = new THREE.BoxGeometry(0.18, 1.25, 0.14);
  const buttonGeo = new THREE.SphereGeometry(0.05, 10, 10);
  disposables.geometries.push(hemFurGeo, placketGeo, buttonGeo);

  const hemFur = new THREE.Mesh(hemFurGeo, furTrimMat);
  hemFur.rotation.x = Math.PI / 2;
  hemFur.position.y = 0.75;
  root.add(hemFur);

  const placket = new THREE.Mesh(placketGeo, furTrimMat);
  placket.position.set(0, 1.38, 0.65);
  root.add(placket);

  [1.02, 1.56, 1.78].forEach((by) => {
    const btn = new THREE.Mesh(buttonGeo, goldMat);
    btn.position.set(0, by, 0.73);
    root.add(btn);
  });

  // 3. Leather Belt & Gold Buckle
  const beltGeo = new THREE.CylinderGeometry(0.75, 0.77, 0.2, 28);
  const buckleFrameGeo = new THREE.BoxGeometry(0.32, 0.26, 0.08);
  const buckleInnerGeo = new THREE.BoxGeometry(0.18, 0.14, 0.1);
  disposables.geometries.push(beltGeo, buckleFrameGeo, buckleInnerGeo);

  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.y = 1.24;
  root.add(belt);

  const buckle = new THREE.Mesh(buckleFrameGeo, goldMat);
  buckle.position.set(0, 1.24, 0.74);
  root.add(buckle);

  const buckleHole = new THREE.Mesh(buckleInnerGeo, beltMat);
  buckleHole.position.set(0, 1.24, 0.745);
  root.add(buckleHole);

  // 4. Head, Beard, Mustache & Santa Hat
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.38, 0);

  const headGeo = new THREE.SphereGeometry(0.42, 24, 24);
  const noseGeo = new THREE.SphereGeometry(0.085, 14, 14);
  const cheekGeo = new THREE.SphereGeometry(0.075, 12, 12);
  const eyeGeo = new THREE.SphereGeometry(0.042, 10, 10);
  const beardMainGeo = new THREE.SphereGeometry(0.36, 20, 20);
  const beardTipGeo = new THREE.ConeGeometry(0.3, 0.42, 18);
  const mustacheGeo = new THREE.CapsuleGeometry(0.06, 0.16, 6, 12);
  const hatBrimGeo = new THREE.TorusGeometry(0.41, 0.1, 12, 28);
  const hatConeGeo = new THREE.ConeGeometry(0.4, 0.78, 22);
  const pomGeo = new THREE.SphereGeometry(0.12, 14, 14);
  disposables.geometries.push(
    headGeo,
    noseGeo,
    cheekGeo,
    eyeGeo,
    beardMainGeo,
    beardTipGeo,
    mustacheGeo,
    hatBrimGeo,
    hatConeGeo,
    pomGeo
  );

  const headMesh = new THREE.Mesh(headGeo, skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  const nose = new THREE.Mesh(noseGeo, cheekMat);
  nose.position.set(0, -0.02, 0.41);
  headGroup.add(nose);

  [-0.2, 0.2].forEach((cx) => {
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(cx, -0.04, 0.35);
    headGroup.add(cheek);
  });

  [-0.14, 0.14].forEach((ex) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(ex, 0.09, 0.37);
    headGroup.add(eye);
  });

  const beardMain = new THREE.Mesh(beardMainGeo, furTrimMat);
  beardMain.scale.set(1.05, 0.95, 0.8);
  beardMain.position.set(0, -0.24, 0.2);
  headGroup.add(beardMain);

  const beardTip = new THREE.Mesh(beardTipGeo, furTrimMat);
  beardTip.rotation.x = Math.PI;
  beardTip.position.set(0, -0.45, 0.24);
  headGroup.add(beardTip);

  [-0.12, 0.12].forEach((mx, idx) => {
    const stache = new THREE.Mesh(mustacheGeo, furTrimMat);
    stache.rotation.z = idx === 0 ? 1.1 : -1.1;
    stache.position.set(mx, -0.1, 0.38);
    headGroup.add(stache);
  });

  const hatBrim = new THREE.Mesh(hatBrimGeo, furTrimMat);
  hatBrim.rotation.x = Math.PI / 2 - 0.12;
  hatBrim.position.set(0, 0.26, 0);
  headGroup.add(hatBrim);

  const hatCone = new THREE.Mesh(hatConeGeo, redSuitMat);
  hatCone.position.set(-0.08, 0.62, -0.05);
  hatCone.rotation.z = 0.24;
  hatCone.rotation.x = -0.15;
  hatCone.castShadow = true;
  headGroup.add(hatCone);

  const pom = new THREE.Mesh(pomGeo, furTrimMat);
  pom.position.set(-0.22, 0.96, -0.13);
  headGroup.add(pom);

  root.add(headGroup);

  // 5. Left Arm holding gift sack + Right Waving Arm
  const armGeo = new THREE.CapsuleGeometry(0.14, 0.45, 8, 14);
  const cuffGeo = new THREE.TorusGeometry(0.14, 0.055, 8, 16);
  const mittenGeo = new THREE.SphereGeometry(0.14, 14, 14);
  disposables.geometries.push(armGeo, cuffGeo, mittenGeo);

  // Left arm (holding gift sack)
  const leftArm = new THREE.Group();
  leftArm.position.set(-0.62, 1.75, 0);
  const lSleeve = new THREE.Mesh(armGeo, redSuitMat);
  lSleeve.position.set(-0.14, -0.2, 0.08);
  lSleeve.rotation.z = 0.45;
  lSleeve.rotation.x = -0.35;
  const lCuff = new THREE.Mesh(cuffGeo, furTrimMat);
  lCuff.position.set(-0.26, -0.4, 0.16);
  lCuff.rotation.x = Math.PI / 2;
  const lMitten = new THREE.Mesh(mittenGeo, redSuitMat);
  lMitten.position.set(-0.28, -0.5, 0.2);
  leftArm.add(lSleeve, lCuff, lMitten);
  root.add(leftArm);

  // Right arm (cheerfully waving)
  const wavingArm = new THREE.Group();
  wavingArm.position.set(0.6, 1.78, 0);
  const rSleeve = new THREE.Mesh(armGeo, redSuitMat);
  rSleeve.position.set(0.24, 0.16, 0.08);
  rSleeve.rotation.z = -1.05;
  rSleeve.castShadow = true;
  const rCuff = new THREE.Mesh(cuffGeo, furTrimMat);
  rCuff.position.set(0.45, 0.28, 0.08);
  rCuff.rotation.z = -1.05;
  rCuff.rotation.x = Math.PI / 2;
  const rMitten = new THREE.Mesh(mittenGeo, redSuitMat);
  rMitten.position.set(0.56, 0.36, 0.1);
  wavingArm.add(rSleeve, rCuff, rMitten);
  root.add(wavingArm);

  // 6. Santa's Toy Sack beside him
  const sackGeo = new THREE.SphereGeometry(0.62, 20, 20);
  const sackNeckGeo = new THREE.CylinderGeometry(0.22, 0.32, 0.28, 16);
  disposables.geometries.push(sackGeo, sackNeckGeo);
  const sack = new THREE.Mesh(sackGeo, sackMat);
  sack.scale.set(1.0, 1.15, 0.95);
  sack.position.set(-0.98, 0.65, -0.08);
  sack.castShadow = true;
  root.add(sack);

  const sackNeck = new THREE.Mesh(sackNeckGeo, sackMat);
  sackNeck.position.set(-0.98, 1.32, -0.08);
  root.add(sackNeck);

  return { root, wavingArm, headGroup, baseY: -2.45 };
}

function createGiftBoxGroup(
  boxColor: number,
  ribbonColor: number,
  scale: number,
  disposables: Disposables
): THREE.Group {
  const group = new THREE.Group();

  const paperMat = new THREE.MeshStandardMaterial({
    color: boxColor,
    roughness: 0.55,
    metalness: 0.05,
  });
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: ribbonColor,
    roughness: 0.25,
    metalness: 0.82,
  });
  disposables.materials.push(paperMat, ribbonMat);

  const bodyShape = createRoundedSquareShape(1.0, 0.08);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.74,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.04,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const lidShape = createRoundedSquareShape(1.1, 0.08);
  const lidGeo = new THREE.ExtrudeGeometry(lidShape, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  lidGeo.center();
  const bandXGeo = new THREE.BoxGeometry(1.18, 0.94, 0.14);
  const bandZGeo = new THREE.BoxGeometry(0.14, 0.94, 1.18);
  const loopGeo = new THREE.TorusGeometry(0.15, 0.042, 8, 20);
  const knotGeo = new THREE.SphereGeometry(0.08, 12, 12);
  disposables.geometries.push(bodyGeo, lidGeo, bandXGeo, bandZGeo, loopGeo, knotGeo);

  const body = new THREE.Mesh(bodyGeo, paperMat);
  body.rotation.x = Math.PI / 2;
  body.position.y = -0.04;
  body.castShadow = true;
  group.add(body);

  const lid = new THREE.Mesh(lidGeo, paperMat);
  lid.rotation.x = Math.PI / 2;
  lid.position.y = 0.38;
  lid.castShadow = true;
  group.add(lid);

  const r1 = new THREE.Mesh(bandXGeo, ribbonMat);
  const r2 = new THREE.Mesh(bandZGeo, ribbonMat);
  group.add(r1, r2);

  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + Math.PI / 4;
    const loop = new THREE.Mesh(loopGeo, ribbonMat);
    loop.position.set(Math.cos(angle) * 0.14, 0.56, Math.sin(angle) * 0.14);
    loop.rotation.y = -angle;
    loop.rotation.x = Math.PI / 3.2;
    group.add(loop);
  }
  const knot = new THREE.Mesh(knotGeo, ribbonMat);
  knot.position.y = 0.54;
  group.add(knot);

  group.scale.setScalar(scale);
  return group;
}

function createCandyCaneGroup(
  tex: THREE.CanvasTexture,
  scale: number,
  disposables: Disposables
): THREE.Group {
  const group = new THREE.Group();
  const caneCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.75, 0),
    new THREE.Vector3(0, 0.35, 0),
    new THREE.Vector3(0.12, 0.65, 0),
    new THREE.Vector3(0.36, 0.68, 0),
    new THREE.Vector3(0.46, 0.44, 0),
  ]);
  const geo = new THREE.TubeGeometry(caneCurve, 36, 0.085, 12, false);
  const mat = new THREE.MeshPhysicalMaterial({
    map: tex,
    roughness: 0.2,
    metalness: 0.04,
    clearcoat: 0.85,
  });
  disposables.geometries.push(geo);
  disposables.materials.push(mat);

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  group.add(mesh);
  group.scale.setScalar(scale);
  return group;
}

function createSnowyPineTree(scale: number, disposables: Disposables): THREE.Group {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4a35, roughness: 0.9 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1b663e, roughness: 0.78 });
  const snowCapMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.9 });
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xe6b647,
    roughness: 0.25,
    metalness: 0.88,
  });
  disposables.materials.push(trunkMat, pineMat, snowCapMat, starMat);

  const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 0.8, 10);
  disposables.geometries.push(trunkGeo);
  const trunk = new THREE.Mesh(trunkGeo, trunkMat);
  trunk.position.y = 0.4;
  group.add(trunk);

  const tiers = [
    { r: 1.25, h: 1.35, y: 1.25 },
    { r: 0.95, h: 1.15, y: 1.98 },
    { r: 0.65, h: 0.95, y: 2.62 },
  ];
  tiers.forEach((t) => {
    const g = new THREE.ConeGeometry(t.r, t.h, 14);
    const sg = new THREE.ConeGeometry(t.r * 0.62, t.h * 0.48, 14);
    disposables.geometries.push(g, sg);
    const cone = new THREE.Mesh(g, pineMat);
    cone.position.y = t.y;
    cone.castShadow = true;
    group.add(cone);

    const snowCap = new THREE.Mesh(sg, snowCapMat);
    snowCap.position.y = t.y + t.h * 0.27;
    group.add(snowCap);
  });

  const starGeo = new THREE.OctahedronGeometry(0.16, 0);
  disposables.geometries.push(starGeo);
  const star = new THREE.Mesh(starGeo, starMat);
  star.position.y = 3.22;
  group.add(star);

  group.scale.setScalar(scale);
  return group;
}

function createHolidaySleighGroup(disposables: Disposables): THREE.Group {
  const group = new THREE.Group();

  const redMat = new THREE.MeshStandardMaterial({ color: 0xc81e32, roughness: 0.42, metalness: 0.12 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xe6b647, roughness: 0.22, metalness: 0.9 });
  const greenGiftMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.55 });
  disposables.materials.push(redMat, goldMat, greenGiftMat);

  // Sleigh body
  const bodyGeo = new THREE.BoxGeometry(1.1, 0.42, 0.64);
  const backGeo = new THREE.BoxGeometry(0.18, 0.45, 0.64);
  const runnerGeo = new THREE.BoxGeometry(1.45, 0.05, 0.06);
  const strutGeo = new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8);
  const giftGeo = new THREE.BoxGeometry(0.32, 0.3, 0.32);
  disposables.geometries.push(bodyGeo, backGeo, runnerGeo, strutGeo, giftGeo);

  const body = new THREE.Mesh(bodyGeo, redMat);
  body.position.y = 0.24;
  group.add(body);

  const back = new THREE.Mesh(backGeo, redMat);
  back.position.set(-0.48, 0.55, 0);
  back.rotation.z = 0.22;
  group.add(back);

  [-0.24, 0.24].forEach((rz) => {
    const runner = new THREE.Mesh(runnerGeo, goldMat);
    runner.position.set(0.05, -0.02, rz);
    group.add(runner);

    [-0.35, 0.35].forEach((sx) => {
      const strut = new THREE.Mesh(strutGeo, goldMat);
      strut.position.set(sx, 0.1, rz);
      group.add(strut);
    });
  });

  const gift1 = new THREE.Mesh(giftGeo, greenGiftMat);
  gift1.position.set(-0.1, 0.52, 0.06);
  gift1.rotation.y = 0.3;
  const gift2 = new THREE.Mesh(giftGeo, goldMat);
  gift2.scale.setScalar(0.8);
  gift2.position.set(0.22, 0.48, -0.08);
  gift2.rotation.y = -0.4;
  group.add(gift1, gift2);

  group.scale.setScalar(0.75);
  return group;
}

const _starDummy = new THREE.Object3D();

export function ThreeSantaBackground({ revealed, burstKey }: ThreeSantaBackgroundProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const revealedRef = useRef(revealed);
  const boostRef = useRef(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  useEffect(() => {
    if (burstKey > 0) {
      boostRef.current = 1.35;
    }
  }, [burstKey]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglUnavailable(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    const canvas = renderer.domElement;
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xfafbfc);
    scene.fog = new THREE.FogExp2(0xfafbfc, 0.025);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 100);
    camera.position.set(0, 0.9, 12.2);

    const disposables: Disposables = {
      geometries: [],
      materials: [],
      textures: [],
    };

    // Bright snowy daylight lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdbe5ef, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.75);
    keyLight.position.set(6, 11, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.PointLight(0xffd2a6, 12, 30, 1.4);
    rimLight.position.set(-7, 5, -4);
    scene.add(rimLight);

    // Bright snowy ground plane
    const snowFloorGeo = new THREE.PlaneGeometry(70, 44, 32, 20);
    snowFloorGeo.rotateX(-Math.PI / 2);
    const fPos = snowFloorGeo.attributes.position;
    for (let i = 0; i < fPos.count; i++) {
      const x = fPos.getX(i);
      const z = fPos.getZ(i);
      const drift = Math.sin(x * 0.22) * 0.25 + Math.cos(z * 0.25) * 0.2;
      fPos.setY(i, drift - 2.65);
    }
    snowFloorGeo.computeVertexNormals();
    const snowFloorMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.92,
      metalness: 0.0,
    });
    disposables.geometries.push(snowFloorGeo);
    disposables.materials.push(snowFloorMat);
    const snowFloor = new THREE.Mesh(snowFloorGeo, snowFloorMat);
    snowFloor.receiveShadow = true;
    scene.add(snowFloor);

    // 3D Hero Santa Claus positioned cleanly beside the centered UI
    const santaRig = createSantaCharacter(disposables);
    const isNarrow = width < 900;
    santaRig.root.position.set(isNarrow ? -2.4 : -4.65, santaRig.baseY, isNarrow ? -1.2 : 1.1);
    santaRig.root.rotation.y = 0.42;
    santaRig.root.scale.setScalar(isNarrow ? 0.9 : 1.12);
    scene.add(santaRig.root);

    // Snowy Evergreen Trees in the right/background landscape
    const treePlacements = [
      { x: 5.2, z: -2.2, scale: 1.05 },
      { x: 6.9, z: -5.5, scale: 1.35 },
      { x: -7.5, z: -5.0, scale: 1.3 },
      { x: 2.8, z: -8.5, scale: 1.25 },
      { x: -3.2, z: -8.2, scale: 1.15 },
    ];
    treePlacements.forEach((tp) => {
      const tree = createSnowyPineTree(tp.scale, disposables);
      const driftY = Math.sin(tp.x * 0.22) * 0.25 + Math.cos(tp.z * 0.25) * 0.2 - 2.65;
      tree.position.set(tp.x, driftY, tp.z);
      scene.add(tree);
    });

    // Grounded presents around Santa and opposite flank
    const groundedGifts = [
      { pos: [-5.8, -2.15, 1.9], color: 0x166534, ribbon: 0xe6b647, scale: 0.65, rotY: 0.4 },
      { pos: [4.8, -2.1, 1.5], color: 0xc81e32, ribbon: 0xe6b647, scale: 0.78, rotY: -0.5 },
      { pos: [5.6, -2.2, 0.3], color: 0xffffff, ribbon: 0xc81e32, scale: 0.62, rotY: 0.25 },
    ];
    groundedGifts.forEach((g) => {
      const box = createGiftBoxGroup(g.color, g.ribbon, g.scale, disposables);
      box.position.set(g.pos[0], g.pos[1], g.pos[2]);
      box.rotation.y = g.rotY;
      scene.add(box);
    });

    // Floating 3D gifts & candy canes framing the bright white canvas
    const floatingItems: FloatingItem[] = [];
    const candyTex = createCandyCaneTexture(renderer);
    disposables.textures.push(candyTex);

    const floatGiftSpecs = [
      { pos: [4.9, 2.2, 1.2], color: 0xc81e32, ribbon: 0xe6b647, scale: 0.85, phase: 0.5 },
      { pos: [-5.4, 2.6, -0.8], color: 0x166534, ribbon: 0xe6b647, scale: 0.75, phase: 1.9 },
      { pos: [5.9, -0.1, 0.4], color: 0xf4ece1, ribbon: 0xc81e32, scale: 0.74, phase: 3.1 },
      { pos: [-2.8, 3.2, -3.2], color: 0xc81e32, ribbon: 0xffffff, scale: 0.7, phase: 4.4 },
    ];
    floatGiftSpecs.forEach((spec, idx) => {
      const box = createGiftBoxGroup(spec.color, spec.ribbon, spec.scale, disposables);
      box.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      box.rotation.set(0.25, idx * 0.7, 0.12);
      scene.add(box);
      floatingItems.push({
        group: box,
        basePos: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
        rotSpeed: new THREE.Vector3(0.1, 0.25, 0.08),
        floatSpeed: 0.8 + idx * 0.12,
        floatAmp: 0.25,
        phase: spec.phase,
      });
    });

    const candySpecs = [
      { pos: [3.8, 2.8, -1.0], scale: 0.78, phase: 1.2 },
      { pos: [-4.1, 2.7, 0.2], scale: 0.72, phase: 2.8 },
    ];
    candySpecs.forEach((spec, idx) => {
      const cane = createCandyCaneGroup(candyTex, spec.scale, disposables);
      cane.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
      cane.rotation.z = idx === 0 ? -0.25 : 0.22;
      scene.add(cane);
      floatingItems.push({
        group: cane,
        basePos: new THREE.Vector3(spec.pos[0], spec.pos[1], spec.pos[2]),
        rotSpeed: new THREE.Vector3(0.04, 0.3, 0.05),
        floatSpeed: 0.9,
        floatAmp: 0.2,
        phase: spec.phase,
      });
    });

    // Soft visible winter snow particles against white sky
    const snowCount = 380;
    const snowPositions = new Float32Array(snowCount * 3);
    const snowSpeeds = new Float32Array(snowCount);
    for (let i = 0; i < snowCount; i++) {
      snowPositions[i * 3] = (Math.random() - 0.5) * 30;
      snowPositions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      snowSpeeds[i] = 0.5 + Math.random() * 0.75;
    }
    const snowGeo = new THREE.BufferGeometry();
    snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
    const snowTex = createSnowflakeTexture(renderer);
    const snowMat = new THREE.PointsMaterial({
      size: 0.22,
      map: snowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
    });
    disposables.geometries.push(snowGeo);
    disposables.materials.push(snowMat);
    disposables.textures.push(snowTex);
    const snowPoints = new THREE.Points(snowGeo, snowMat);
    scene.add(snowPoints);

    // Flying 3D Holiday Sleigh orbiting gently across the distant white sky
    const sleigh = createHolidaySleighGroup(disposables);
    sleigh.position.set(-6, 3.6, -6.5);
    scene.add(sleigh);

    // Instanced twinkling golden holiday stars floating around the scene
    const starCount = 34;
    const starGeo = new THREE.OctahedronGeometry(0.09, 0);
    const starMat = new THREE.MeshStandardMaterial({
      color: 0xe6b647,
      roughness: 0.22,
      metalness: 0.9,
    });
    disposables.geometries.push(starGeo);
    disposables.materials.push(starMat);
    const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
    starMesh.frustumCulled = false;
    const starSeeds = Array.from({ length: starCount }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: (Math.random() - 0.35) * 9,
      z: (Math.random() - 0.5) * 10 - 2,
      phase: Math.random() * Math.PI * 2,
      speed: 1.4 + Math.random() * 1.4,
      scale: 0.65 + Math.random() * 0.85,
    }));
    scene.add(starMesh);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const pointerTarget = { x: 0, y: 0 };
    const pointerCurrent = { x: 0, y: 0 };
    const handlePointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      const narrow = w < 900;
      santaRig.root.position.x = narrow ? -2.4 : -4.65;
      santaRig.root.position.z = narrow ? -1.2 : 1.1;
      santaRig.root.scale.setScalar(narrow ? 0.9 : 1.12);
    };
    window.addEventListener('resize', handleResize);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
    };
    const onContextRestored = () => {
      contextLost = false;
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();
    let elapsedTotal = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;

      const rawDelta = Math.min(clock.getDelta(), 0.1);
      const motionScale = prefersReducedMotion ? 0 : 1.0;
      const boost = boostRef.current;
      if (boost > 0.001) {
        boostRef.current = THREE.MathUtils.damp(boost, 0, 2.2, rawDelta);
      }
      const dt = rawDelta * (motionScale + boost * 1.6);
      elapsedTotal += dt;

      // Smooth pointer parallax
      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, pointerTarget.x, 4.5, rawDelta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, pointerTarget.y, 4.5, rawDelta);

      const targetCamZ = revealedRef.current ? 11.4 : 12.2;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, pointerCurrent.x * 0.7, 3.5, rawDelta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.9 + pointerCurrent.y * 0.35, 3.5, rawDelta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 2.8, rawDelta);
      camera.lookAt(0, 0.1, 0);

      // Animate Santa waving cheerfully & joyful bounce
      const waveSpeed = revealedRef.current ? 4.8 : 3.2;
      santaRig.wavingArm.rotation.z = Math.sin(elapsedTotal * waveSpeed) * 0.38 + 0.15;
      santaRig.headGroup.rotation.y = Math.sin(elapsedTotal * 1.35) * 0.16;
      santaRig.headGroup.rotation.z = Math.sin(elapsedTotal * 1.7) * 0.07;
      santaRig.root.position.y = santaRig.baseY + Math.abs(Math.sin(elapsedTotal * 2.1)) * 0.12;

      // Animate gliding holiday sleigh across the upper snowy sky
      const sleighCycle = ((elapsedTotal * 0.09) % 1) * 2 - 1; // -1 to 1
      sleigh.position.x = sleighCycle * 11;
      sleigh.position.y = 3.5 + Math.sin(elapsedTotal * 1.8) * 0.35 - Math.abs(sleighCycle) * 0.8;
      sleigh.position.z = -6.2 + Math.cos(elapsedTotal * 0.9) * 0.8;
      sleigh.rotation.z = Math.cos(elapsedTotal * 1.8) * 0.08;
      sleigh.rotation.y = 0.25;

      // Animate twinkling golden stars
      for (let i = 0; i < starCount; i++) {
        const st = starSeeds[i];
        const pulse = 0.65 + 0.45 * Math.sin(elapsedTotal * st.speed + st.phase);
        _starDummy.position.set(
          st.x + Math.sin(elapsedTotal * 0.5 + st.phase) * 0.2,
          st.y + Math.cos(elapsedTotal * 0.7 + st.phase) * 0.2,
          st.z
        );
        _starDummy.rotation.set(elapsedTotal * 0.8 + st.phase, elapsedTotal * 1.1, 0);
        _starDummy.scale.setScalar(st.scale * pulse);
        _starDummy.updateMatrix();
        starMesh.setMatrixAt(i, _starDummy.matrix);
      }
      starMesh.instanceMatrix.needsUpdate = true;

      // Animate floating gifts & candy canes
      for (let i = 0; i < floatingItems.length; i++) {
        const item = floatingItems[i];
        item.group.position.y =
          item.basePos.y + Math.sin(elapsedTotal * item.floatSpeed + item.phase) * item.floatAmp;
        item.group.rotation.x += item.rotSpeed.x * dt;
        item.group.rotation.y += item.rotSpeed.y * dt;
        item.group.rotation.z += item.rotSpeed.z * dt;
      }

      // Animate snowfall
      const snowAttr = snowGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < snowCount; i++) {
        let sy = snowAttr.getY(i) - snowSpeeds[i] * dt;
        let sx = snowAttr.getX(i) + Math.sin(elapsedTotal * 0.55 + i) * 0.18 * dt;
        if (sy < -5) sy = 9;
        if (sx > 15) sx = -15;
        if (sx < -15) sx = 15;
        snowAttr.setXY(i, sx, sy);
      }
      snowAttr.needsUpdate = true;

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (prefersReducedMotion) return;

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', handleResize);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);

      envTarget.dispose();
      disposables.geometries.forEach((g) => g.dispose());
      disposables.materials.forEach((m) => m.dispose());
      disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  if (webglUnavailable) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#ffffff] via-[#f8fafc] to-[#f1f5f9]"
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
