import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { interpolate, spring } from 'remotion';

import { COLORS } from './theme';
import { LitCard, LightPost, setCardLights } from './lightkit';
import { FPS, SCENE_01_DURATION_FRAMES } from './timing';

type Vec3 = [number, number, number];
type ActorKind = 'lead' | 'friend' | 'pedestrian';
type CharacterPaint = {
  canvas: HTMLCanvasElement;
  texture: THREE.CanvasTexture;
};

type BoxProps = {
  position: Vec3;
  size: Vec3;
  color?: string;
  material?: THREE.Material;
  rotation?: Vec3;
  castShadow?: boolean;
  receiveShadow?: boolean;
};

const Box: React.FC<BoxProps> = ({
  position,
  size,
  color = '#FFFFFF',
  material,
  rotation = [0, 0, 0],
  castShadow = true,
  receiveShadow = true,
}) => (
  <mesh
    position={position}
    rotation={rotation}
    castShadow={castShadow}
    receiveShadow={receiveShadow}
    material={material}
  >
    <boxGeometry args={size} />
    {!material && <meshStandardMaterial color={color} roughness={0.88} />}
  </mesh>
);

const makeTexture = (
  paint: (context: CanvasRenderingContext2D, width: number, height: number) => void,
  width = 512,
  height = 512,
): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable while creating a scene texture.');
  }
  paint(context, width, height);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
};

const createAsphaltTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = COLORS.asphalt;
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < 3200; i++) {
      const x = ((Math.sin(i * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1 * width;
      const y = ((Math.sin(i * 269.5 + 183.3) * 24634.6345) % 1 + 1) % 1 * height;
      const r = 0.5 + (i % 5) * 0.35;
      context.fillStyle = i % 3 === 0 ? 'rgba(20,23,28,0.28)' : 'rgba(210,207,197,0.14)';
      context.beginPath();
      context.arc(x, y, r, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = 'rgba(25,27,31,0.32)';
    context.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const x = (i * 73) % width;
      const y = (i * 113) % height;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 24, y + 8);
      context.lineTo(x + 39, y + 23);
      context.stroke();
    }
  });

const createBrickTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = '#B8A28F';
    context.fillRect(0, 0, width, height);
    const brickWidth = 78;
    const brickHeight = 38;
    for (let row = 0; row < 14; row++) {
      const offset = row % 2 === 0 ? 0 : brickWidth / 2;
      for (let column = -1; column < 8; column++) {
        const x = column * brickWidth + offset;
        const y = row * brickHeight;
        const variation = (row * 13 + column * 7 + 90) % 27;
        context.fillStyle = `rgb(${142 + variation},${91 + variation},${70 + Math.floor(variation * 0.7)})`;
        context.fillRect(x + 2, y + 2, brickWidth - 4, brickHeight - 4);
        context.fillStyle = 'rgba(255,224,194,0.12)';
        context.fillRect(x + 5, y + 5, brickWidth - 12, 2);
      }
    }
  });

const createConcreteTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = COLORS.concrete;
    context.fillRect(0, 0, width, height);
    for (let i = 0; i < 1800; i++) {
      const x = (i * 73) % width;
      const y = (i * 137) % height;
      context.fillStyle = i % 2 === 0 ? 'rgba(40,38,35,0.12)' : 'rgba(245,235,220,0.18)';
      context.fillRect(x, y, 1 + (i % 3), 1 + (i % 2));
    }
  });

const createSignTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = '#173D42';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#D5AE70';
    context.lineWidth = 12;
    context.strokeRect(12, 12, width - 24, height - 24);
    context.fillStyle = '#F4E8D2';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.font = '900 74px Arial';
    context.fillText('MINI MARKET', width / 2, height / 2);
  }, 512, 160);

const createSkyTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, COLORS.skyTop);
    gradient.addColorStop(0.68, '#86A9CF');
    gradient.addColorStop(1, COLORS.skyHorizon);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }, 512, 512);

const makeCharacterPaint = (): CharacterPaint => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return { canvas, texture };
};

const paintCharacter = (
  canvas: HTMLCanvasElement,
  kind: ActorKind,
  raisedArm: number,
  bodyLean: number,
  breathing: number,
  eyeOpen: number,
  walkPhase: number,
): void => {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable while painting a character.');
  }
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  const lead = kind === 'lead';
  const friend = kind === 'friend';
  const jacket = lead ? COLORS.leadJacket : friend ? COLORS.friendJacket : '#66717A';
  const accent = lead ? COLORS.leadAccent : friend ? COLORS.friendAccent : '#B7A27C';
  const trousers = lead ? COLORS.leadTrousers : friend ? COLORS.friendTrousers : '#3D4650';
  const ink = COLORS.outline;

  // Legs keep a staggered, weight-bearing stance. Pedestrians use a small grounded scissor.
  const stride = kind === 'pedestrian' ? Math.sin(walkPhase) * 18 : 0;
  const leftKnee = lead ? 188 : friend ? 216 : 198 + stride;
  const rightKnee = lead ? 322 : friend ? 300 : 314 - stride;
  context.strokeStyle = ink;
  context.lineWidth = 46;
  context.beginPath();
  context.moveTo(220, 478);
  context.bezierCurveTo(214, 548, leftKnee, 622, 194 + (kind === 'pedestrian' ? stride * 0.35 : 0), 695);
  context.moveTo(292, 478);
  context.bezierCurveTo(304, 548, rightKnee, 624, 320 - (kind === 'pedestrian' ? stride * 0.35 : 0), 695);
  context.stroke();
  context.strokeStyle = trousers;
  context.lineWidth = 29;
  context.stroke();

  context.fillStyle = '#292B31';
  context.beginPath();
  context.ellipse(190 + (kind === 'pedestrian' ? stride * 0.35 : 0), 714, 39, 17, -0.08, 0, Math.PI * 2);
  context.ellipse(320 - (kind === 'pedestrian' ? stride * 0.35 : 0), 714, 39, 17, 0.08, 0, Math.PI * 2);
  context.fill();

  // The hips stay planted while the upper body carries the held pose and breath.
  context.save();
  context.translate(256, 490 + breathing);
  context.rotate(bodyLean);
  context.translate(-256, -490);

  // Torso, with a visible shoulder slope and jacket hem.
  context.beginPath();
  context.moveTo(184, 303);
  context.bezierCurveTo(145, 319, 151, 397, 169, 493);
  context.quadraticCurveTo(255, 527, 343, 493);
  context.bezierCurveTo(361, 397, 366, 319, 324, 303);
  context.quadraticCurveTo(255, 278, 184, 303);
  context.closePath();
  context.fillStyle = jacket;
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 17;
  context.stroke();

  // Jacket seam and zipper.
  context.strokeStyle = accent;
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(256, 320);
  context.lineTo(256, 492);
  context.stroke();
  context.fillStyle = accent;
  context.fillRect(274, 388, 39, 7);

  // Left arm hangs naturally.
  context.strokeStyle = ink;
  context.lineWidth = 37;
  context.beginPath();
  context.moveTo(185, 340);
  context.bezierCurveTo(145, 372, 149, 429, 176, 457);
  context.stroke();
  context.strokeStyle = jacket;
  context.lineWidth = 23;
  context.stroke();

  // Right arm: the lead raises it to dismiss the friend's reminder.
  const handX = lead ? 382 : friend ? 180 : 354 + 7 * Math.sin(walkPhase);
  const handY = lead ? 456 - 178 * raisedArm : friend ? 276 : 454 + 8 * Math.sin(walkPhase + 0.7);
  context.strokeStyle = ink;
  context.lineWidth = 38;
  context.beginPath();
  if (lead) {
    context.moveTo(326, 342);
    context.bezierCurveTo(369, 369 - 95 * raisedArm, 394, 420 - 170 * raisedArm, handX, handY);
  } else if (friend) {
    context.moveTo(185, 345);
    context.bezierCurveTo(145, 325, 145, 293, handX, handY);
  } else {
    context.moveTo(326, 342);
    context.bezierCurveTo(370, 380, 376, 428, handX, handY);
  }
  context.stroke();
  context.strokeStyle = jacket;
  context.lineWidth = 24;
  context.stroke();

  context.fillStyle = '#D7A47D';
  context.beginPath();
  context.arc(handX, handY, 18, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 7;
  context.stroke();

  // Friend's watch makes the reason for the argument readable.
  if (friend) {
    context.fillStyle = '#D8D5C9';
    context.beginPath();
    context.arc(handX - 8, handY + 18, 17, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = ink;
    context.lineWidth = 5;
    context.stroke();
    context.beginPath();
    context.moveTo(handX - 8, handY + 18);
    context.lineTo(handX - 8, handY + 8);
    context.moveTo(handX - 8, handY + 18);
    context.lineTo(handX + 1, handY + 22);
    context.stroke();
  }

  // Neck and collar.
  context.fillStyle = '#D7A47D';
  context.fillRect(228, 278, 56, 48);
  context.fillStyle = accent;
  context.beginPath();
  context.moveTo(220, 301);
  context.lineTo(256, 335);
  context.lineTo(292, 301);
  context.lineTo(277, 288);
  context.lineTo(256, 309);
  context.lineTo(235, 288);
  context.closePath();
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 7;
  context.stroke();

  // Head: shaped silhouette, dark hair, simple readable face.
  context.fillStyle = COLORS.skin;
  context.beginPath();
  context.moveTo(128, 171);
  context.bezierCurveTo(122, 86, 177, 39, 255, 42);
  context.bezierCurveTo(337, 39, 392, 92, 383, 183);
  context.bezierCurveTo(376, 258, 326, 292, 255, 292);
  context.bezierCurveTo(183, 292, 132, 254, 128, 171);
  context.closePath();
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 18;
  context.stroke();

  context.fillStyle = '#25232A';
  context.beginPath();
  context.moveTo(132, 151);
  context.bezierCurveTo(132, 69, 185, 34, 255, 39);
  context.bezierCurveTo(325, 33, 374, 72, 380, 127);
  context.bezierCurveTo(335, 108, 299, 105, 258, 112);
  context.bezierCurveTo(215, 95, 174, 112, 132, 151);
  context.closePath();
  context.fill();

  context.strokeStyle = ink;
  context.lineWidth = 10;
  context.beginPath();
  context.moveTo(174, 157);
  context.quadraticCurveTo(200, 145, 226, 155);
  context.moveTo(284, 155);
  context.quadraticCurveTo(312, 144, 340, 158);
  context.stroke();
  if (eyeOpen > 0.08) {
    context.fillStyle = '#17181D';
    context.beginPath();
    context.ellipse(203, 187, 14, 17 * eyeOpen, 0, 0, Math.PI * 2);
    context.ellipse(307, 187, 14, 17 * eyeOpen, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#FFFFFF';
    context.beginPath();
    context.arc(208, 181 - 10 * (1 - eyeOpen), 4 * eyeOpen, 0, Math.PI * 2);
    context.arc(312, 181 - 10 * (1 - eyeOpen), 4 * eyeOpen, 0, Math.PI * 2);
    context.fill();
  } else {
    context.strokeStyle = '#17181D';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(188, 188);
    context.quadraticCurveTo(203, 193, 218, 188);
    context.moveTo(292, 188);
    context.quadraticCurveTo(307, 193, 322, 188);
    context.stroke();
  }

  // Narrator carries the dialogue; the character's mouth remains closed.
  context.strokeStyle = '#542E32';
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(238, 244);
  context.quadraticCurveTo(256, 249, 275, 243);
  context.stroke();
  context.restore();
};

const blinkAmount = (frame: number, starts: number[]): number => {
  const sequence = [0.45, 0.05, 0.05, 0.45];
  for (const start of starts) {
    const offset = frame - start;
    if (offset >= 0 && offset < sequence.length) return sequence[offset];
  }
  return 1;
};

const leadGestureAt = (frame: number): number => {
  const windStart = secondsToFrame(6.68);
  const actionStart = secondsToFrame(7.03);
  if (frame < windStart) return 0;
  if (frame < actionStart) {
    return interpolate(frame, [windStart, actionStart], [0, -0.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  }
  const hit = spring({
    frame: frame - actionStart,
    fps: FPS,
    config: { mass: 0.9, stiffness: 118, damping: 27 },
  });
  const follow = interpolate(
    frame,
    [actionStart + 5, actionStart + 10, actionStart + 15],
    [0, 0.045, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  return Math.min(1, hit + follow);
};

const CharacterCard: React.FC<{
  id: string;
  kind: ActorKind;
  position: Vec3;
  frame: number;
  cameraPosition: Vec3;
  width: number;
  height: number;
}> = ({ id, kind, position, frame, cameraPosition, width, height }) => {
  const paint = useMemo(makeCharacterPaint, []);
  const phase = kind === 'lead' ? 0.35 : kind === 'friend' ? 1.7 : 2.8;
  const breathing = Math.sin((frame / FPS) * (Math.PI * 2 / 3.7) + phase) * 0.72;
  const walkPhase = (frame * Math.PI * 2) / 16 + phase;
  const gesture = kind === 'lead' ? leadGestureAt(frame) : 0;
  const bodyLean = kind === 'lead'
    ? interpolate(frame, [secondsToFrame(6.68), secondsToFrame(7.03), secondsToFrame(7.45)], [0.025, -0.055, 0.015], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : kind === 'friend' ? -0.045 : 0.015 * Math.sin(walkPhase);
  const blinkStarts = kind === 'lead' ? [52, 151, 247] : kind === 'friend' ? [91, 190] : [68, 162, 250];
  const eyeOpen = blinkAmount(frame, blinkStarts);

  paintCharacter(paint.canvas, kind, gesture, bodyLean, breathing, eyeOpen, walkPhase);
  paint.texture.needsUpdate = true;

  return (
    <LitCard
      id={id}
      tex={paint.texture}
      base={position}
      w={width}
      h={height}
      yOff={0.03}
      cam={cameraPosition}
      texPx={[512, 768]}
      shadow
    />
  );
};

const secondsToFrame = (seconds: number): number => Math.round(seconds * FPS);

const getCameraPosition = (frame: number): Vec3 => {
  const progress = interpolate(
    frame,
    [0, SCENE_01_DURATION_FRAMES - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const settle = spring({
    frame: Math.max(0, frame - secondsToFrame(6.8)),
    fps: FPS,
    config: { mass: 1, stiffness: 72, damping: 25 },
  });
  return [
    interpolate(progress, [0, 1], [0, 0.08]),
    interpolate(progress, [0, 1], [3.25, 3.0]) - settle * 0.035,
    interpolate(progress, [0, 1], [11.2, 9.5]) - settle * 0.12,
  ];
};

const CameraRig: React.FC<{ frame: number }> = ({ frame }) => {
  const { camera } = useThree();
  const progress = interpolate(
    frame,
    [0, SCENE_01_DURATION_FRAMES - 1],
    [0, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' },
  );
  const [x, y, z] = getCameraPosition(frame);
  camera.position.set(x, y, z);
  camera.up.set(0, 1, 0);
  camera.lookAt(
    interpolate(progress, [0, 1], [0, 0.03]),
    1.58,
    interpolate(progress, [0, 1], [-0.65, 0.15]),
  );
  const perspective = camera as THREE.PerspectiveCamera;
  perspective.fov = interpolate(progress, [0, 1], [44, 42]);
  perspective.near = 0.1;
  perspective.far = 150;
  perspective.updateProjectionMatrix();
  return null;
};

const ContactShadow: React.FC<{ position: Vec3; scale?: Vec3 }> = ({
  position,
  scale = [1, 1, 1],
}) => (
  <mesh position={[position[0], 0.025, position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={scale}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#30264A" transparent opacity={0.22} depthWrite={false} />
  </mesh>
);

const ShopInterior: React.FC<{ x: number; index: number; materials: { reflection: THREE.Material } }> = ({ x, index, materials }) => (
  <group>
    <Box position={[x, 2.86, -10.015]} size={[3.34, 2.36, 0.035]} color="#514237" castShadow={false} />
    {[2.05, 2.72, 3.38].map((y, shelfIndex) => (
      <group key={`shop-shelf-${index}-${shelfIndex}`}>
        <Box position={[x, y, -9.99]} size={[3.12, 0.10, 0.28]} color="#8A5B36" />
        <Box position={[x, y - 0.075, -9.97]} size={[3.12, 0.035, 0.30]} color="#D0A36B" />
      </group>
    ))}
    {Array.from({ length: 5 }, (_, itemIndex) => {
      const itemX = x - 1.22 + itemIndex * 0.60;
      const shelfY = itemIndex % 2 === 0 ? 2.82 : 3.48;
      const height = 0.28 + (itemIndex % 3) * 0.08;
      const productColor = ['#D45B43', '#E6C45C', '#4E9B83', '#5478B7', '#D9D1BE'][(itemIndex + index) % 5];
      return (
        <group key={`shop-product-${index}-${itemIndex}`}>
          <Box position={[itemX, shelfY + height / 2, -9.91]} size={[0.34, height, 0.24]} color={productColor} castShadow={false} />
          <Box position={[itemX, shelfY + height * 0.72, -9.875]} size={[0.25, 0.035, 0.012]} color="#F7E7C6" castShadow={false} />
        </group>
      );
    })}
    <Box position={[x - 0.92, 2.28, -9.91]} size={[0.42, 0.34, 0.24]} color="#C18B45" castShadow={false} />
    <Box position={[x + 0.18, 2.28, -9.91]} size={[0.42, 0.34, 0.24]} color="#638C9B" castShadow={false} />
    <Box position={[x + 1.10, 2.28, -9.91]} size={[0.42, 0.34, 0.24]} color="#B85D4E" castShadow={false} />
    <mesh position={[x, 2.85, -9.82]} material={materials.reflection as THREE.Material} rotation={[0, 0, -0.23]}>
      <planeGeometry args={[0.20, 2.24]} />
    </mesh>
    <mesh position={[x + 1.12, 2.90, -9.815]} material={materials.reflection as THREE.Material} rotation={[0, 0, -0.23]}>
      <planeGeometry args={[0.10, 1.90]} />
    </mesh>
  </group>
);

const StreetDust: React.FC<{ frame: number }> = ({ frame }) => (
  <>
    {Array.from({ length: 10 }, (_, index) => {
      const drift = (frame * 0.006 + index * 0.73) % 1;
      const x = -5.8 + (index % 5) * 2.65 + Math.sin(frame * 0.025 + index) * 0.12;
      const y = 1.0 + (index % 3) * 0.78 + drift * 1.4;
      const z = -4.4 - (index % 4) * 1.4;
      return (
        <mesh key={`sun-dust-${index}`} position={[x, y, z]}>
          <sphereGeometry args={[0.018 + (index % 3) * 0.006, 6, 6]} />
          <meshBasicMaterial color="#FFF0C9" transparent opacity={0.16 + (index % 3) * 0.035} depthWrite={false} />
        </mesh>
      );
    })}
  </>
);

export const Scene01: React.FC<{ frame: number }> = ({ frame }) => {
  const cameraPosition = getCameraPosition(frame);
  setCardLights(
    [{ dir: [-0.38, 0.82, 0.43], col: '#FFF0D2', cardCol: '#FFF4E2', i: 2.35, rim: 0 }],
    { amb: '#DCDCFF', ambI: 0.5, at: [-0.65, 1.2, 0.75], level: 1.3 },
  );

  const materials = useMemo(() => {
    const asphaltTexture = createAsphaltTexture();
    asphaltTexture.repeat.set(3, 12);
    const brickTexture = createBrickTexture();
    brickTexture.repeat.set(3, 2);
    const concreteTexture = createConcreteTexture();
    concreteTexture.repeat.set(2, 4);
    const signTexture = createSignTexture();
    const skyTexture = createSkyTexture();

    return {
      asphalt: new THREE.MeshStandardMaterial({ map: asphaltTexture, roughness: 0.96, bumpMap: asphaltTexture, bumpScale: 0.035 }),
      brick: new THREE.MeshStandardMaterial({ map: brickTexture, roughness: 0.93, bumpMap: brickTexture, bumpScale: 0.045 }),
      concrete: new THREE.MeshStandardMaterial({ map: concreteTexture, roughness: 0.92, bumpMap: concreteTexture, bumpScale: 0.025 }),
      stone: new THREE.MeshStandardMaterial({ color: COLORS.stone, roughness: 0.9 }),
      iron: new THREE.MeshStandardMaterial({ color: COLORS.iron, roughness: 0.58, metalness: 0.55 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#C8E2E9', roughness: 0.08, metalness: 0.03, transmission: 0.68, thickness: 0.08, ior: 1.5, transparent: true, opacity: 0.42, depthWrite: false }),
      reflection: new THREE.MeshBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.24, depthWrite: false, side: THREE.DoubleSide }),
      sign: new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.8, emissive: '#173D42', emissiveIntensity: 0.08 }),
      sky: new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.DoubleSide, depthWrite: false }),
    };
  }, []);

  return (
    <>
      <CameraRig frame={frame} />
      <color attach="background" args={[COLORS.skyHorizon]} />
      <fog attach="fog" args={[COLORS.fog, 34, 92]} />
      <hemisphereLight args={['#8C98FF', '#6A588C', 1.0]} />
      <directionalLight
        position={[-10, 18, 8]}
        intensity={3.7}
        color={COLORS.sun}
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-14}
        shadow-normalBias={0.02}
        shadow-bias={-0.0004}
        shadow-radius={2.5}
      />

      {/* Sky gradient and the visible sun establish the daylight direction. */}
      <mesh position={[0, 14, -34]} material={materials.sky}>
        <planeGeometry args={[90, 42]} />
      </mesh>
      <mesh position={[-11.5, 15.5, -31]}>
        <sphereGeometry args={[1.35, 24, 18]} />
        <meshBasicMaterial color={COLORS.sun} toneMapped={false} />
      </mesh>
      <group position={[0, 16.6, -33]}>
        {([[ -8, 0, 0], [-7.1, 0.18, 0], [-6.2, 0.02, 0], [4.2, 1.1, 0], [5.0, 1.25, 0], [5.8, 1.08, 0]] as Vec3[]).map((p, index) => (
          <mesh key={`sky-cloud-${index}`} position={[p[0] + frame * 0.0015, p[1], p[2]]} scale={index < 3 ? [1.0, 0.32, 0.25] : [0.78, 0.27, 0.22]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.54} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* Street surface, sidewalks and curb. */}
      <mesh position={[0, -0.08, -1]} rotation={[-Math.PI / 2, 0, 0]} material={materials.asphalt} receiveShadow>
        <planeGeometry args={[26, 58]} />
      </mesh>
      <mesh position={[-8.0, 0.0, -1]} rotation={[-Math.PI / 2, 0, 0]} material={materials.concrete} receiveShadow>
        <planeGeometry args={[5.8, 58]} />
      </mesh>
      <mesh position={[8.0, 0.0, -1]} rotation={[-Math.PI / 2, 0, 0]} material={materials.concrete} receiveShadow>
        <planeGeometry args={[5.8, 58]} />
      </mesh>
      <Box position={[-5.15, 0.10, -1]} size={[0.24, 0.20, 58]} material={materials.stone} />
      <Box position={[5.15, 0.10, -1]} size={[0.24, 0.20, 58]} material={materials.stone} />

      {/* Main shop facade with real openings, frames, sign, awning and upper floor. */}
      <Box position={[0, 5.15, -10.5]} size={[21, 10.3, 0.85]} material={materials.brick} />
      <Box position={[0, 10.35, -9.95]} size={[21.6, 0.38, 1.1]} material={materials.stone} />
      <Box position={[0, 0.42, -9.92]} size={[21.2, 0.38, 1.1]} material={materials.stone} />

      {[-3.35, 1.0].map((x, index) => (
        <group key={`shop-window-${index}`}>
          <Box position={[x, 2.85, -9.95]} size={[3.7, 2.75, 0.16]} material={materials.iron} />
          <Box position={[x, 2.85, -9.84]} size={[3.48, 2.52, 0.035]} material={materials.glass} castShadow={false} />
          <Box position={[x, 2.85, -9.80]} size={[0.06, 2.52, 0.04]} material={materials.stone} castShadow={false} />
          <Box position={[x, 2.85, -9.80]} size={[3.48, 0.06, 0.04]} material={materials.stone} castShadow={false} />
          <Box position={[x, 1.38, -9.78]} size={[3.9, 0.18, 0.28]} material={materials.stone} />
          <ShopInterior x={x} index={index} materials={materials} />
        </group>
      ))}

      <Box position={[5.15, 2.45, -9.96]} size={[1.55, 4.25, 0.20]} material={materials.iron} />
      <Box position={[5.15, 2.48, -9.82]} size={[1.32, 3.98, 0.04]} material={materials.glass} castShadow={false} />
      <mesh position={[5.65, 2.4, -9.73]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshStandardMaterial color="#D5B26B" metalness={0.7} roughness={0.35} />
      </mesh>
      <pointLight position={[-1.2, 3.35, -10.42]} color="#FFD39A" intensity={2.2} distance={8} decay={2} />
      <pointLight position={[3.0, 3.25, -10.35]} color="#F5B96F" intensity={1.55} distance={6} decay={2} />

      <Box position={[0, 6.55, -9.84]} size={[7.1, 1.22, 0.28]} material={materials.iron} />
      <Box position={[0, 6.55, -9.66]} size={[6.82, 0.98, 0.04]} material={materials.sign} castShadow={false} />

      <Box position={[0, 4.42, -9.35]} size={[9.7, 0.18, 1.2]} material={materials.iron} />
      {Array.from({ length: 10 }, (_, index) => (
        <Box
          key={`awning-${index}`}
          position={[-4.2 + index * 0.93, 4.25, -8.82]}
          size={[0.79, 0.28, 1.05]}
          color={index % 2 === 0 ? '#D5A35C' : '#E7D7BB'}
          rotation={[-0.12, 0, 0]}
        />
      ))}

      {[-7.7, -3.8, 0.2, 4.2, 8.1].map((x, index) => (
        <group key={`upper-store-window-${index}`}>
          <Box position={[x, 8.35, -9.95]} size={[1.55, 1.82, 0.16]} material={materials.iron} />
          <Box position={[x, 8.35, -9.83]} size={[1.34, 1.62, 0.035]} material={materials.glass} castShadow={false} />
          <Box position={[x, 7.35, -9.75]} size={[1.9, 0.13, 0.28]} material={materials.stone} />
        </group>
      ))}

      {/* Crates, a hand trolley and a bicycle make the pavement feel used. */}
      <group position={[-6.25, 0, -8.25]}>
        <Box position={[0, 0.34, 0]} size={[0.78, 0.68, 0.62]} color="#9A6A43" />
        <Box position={[0, 0.70, 0]} size={[0.78, 0.055, 0.62]} color="#C18B61" />
        <Box position={[0.08, 1.03, -0.02]} size={[0.66, 0.58, 0.55]} color="#B88A57" />
        <Box position={[0.08, 1.03, 0.27]} size={[0.68, 0.035, 0.025]} color="#60452F" />
      </group>
      <group position={[6.1, 0, -7.2]}>
        <mesh position={[-0.38, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.31, 0.035, 8, 20]} />
          <meshStandardMaterial color="#252D35" metalness={0.65} roughness={0.5} />
        </mesh>
        <mesh position={[0.42, 0.34, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.31, 0.035, 8, 20]} />
          <meshStandardMaterial color="#252D35" metalness={0.65} roughness={0.5} />
        </mesh>
        <Box position={[0.02, 0.66, 0]} size={[0.72, 0.045, 0.045]} color="#B6B7B4" />
        <Box position={[-0.20, 0.84, 0]} size={[0.48, 0.045, 0.045]} color="#B6B7B4" rotation={[0, 0, -0.18]} />
        <Box position={[0.33, 0.90, 0]} size={[0.40, 0.045, 0.045]} color="#B6B7B4" rotation={[0, 0, 0.20]} />
      </group>

      {/* Adjacent buildings create a layered street canyon. */}
      <Box position={[-14.3, 5.8, -11]} size={[7.4, 11.6, 1.4]} material={materials.brick} />
      <Box position={[14.3, 6.4, -11]} size={[7.4, 12.8, 1.4]} material={materials.brick} />
      <Box position={[-14.3, 11.7, -10.1]} size={[7.8, 0.32, 1.8]} material={materials.stone} />
      <Box position={[14.3, 12.9, -10.1]} size={[7.8, 0.32, 1.8]} material={materials.stone} />

      {/* A parked compact car, broken into body, cabin, glazing, bumpers and wheels. */}
      <group position={[-4.2, 0, -3.7]}>
        <Box position={[0, 0.68, 0]} size={[2.65, 0.72, 1.35]} color="#687277" />
        <Box position={[0.02, 1.2, -0.02]} size={[1.62, 0.62, 1.1]} color="#4D626B" />
        <Box position={[0.02, 1.22, 0.55]} size={[1.4, 0.40, 0.035]} material={materials.glass} castShadow={false} />
        <Box position={[0.02, 1.22, -0.57]} size={[1.4, 0.40, 0.035]} material={materials.glass} castShadow={false} />
        <Box position={[0, 0.42, 0.71]} size={[2.4, 0.15, 0.12]} material={materials.iron} />
        {[-0.85, 0.85].map((x, index) => [-0.48, 0.48].map((z, wheelIndex) => (
          <mesh key={`car-wheel-${index}-${wheelIndex}`} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.30, 0.30, 0.18, 20]} />
            <meshStandardMaterial color="#202328" roughness={0.95} />
          </mesh>
        )))}
      </group>

      {/* Street lamp and a small planter at the edge of the pavement. */}
      <group position={[6.7, 0, -1.7]}>
        <mesh position={[0, 3.2, 0]}>
          <cylinderGeometry args={[0.075, 0.12, 6.4, 12]} />
          <meshStandardMaterial color={COLORS.iron} metalness={0.55} roughness={0.55} />
        </mesh>
        <Box position={[-0.36, 6.05, 0]} size={[0.85, 0.12, 0.12]} material={materials.iron} />
        <Box position={[-0.76, 5.82, 0]} size={[0.62, 0.36, 0.48]} material={materials.iron} />
        <mesh position={[-0.76, 5.60, 0]}>
          <sphereGeometry args={[0.17, 16, 12]} />
          <meshBasicMaterial color="#FFE0A7" toneMapped={false} />
        </mesh>
      </group>
      <group position={[5.7, 0, -3.4]}>
        <mesh position={[0, 0.28, 0]}>
          <cylinderGeometry args={[0.42, 0.33, 0.56, 18]} />
          <meshStandardMaterial color="#947458" roughness={0.92} />
        </mesh>
        {Array.from({ length: 5 }, (_, index) => (
          <mesh key={`plant-leaf-${index}`} position={[Math.sin(index * 1.2) * 0.22, 0.75 + (index % 2) * 0.1, Math.cos(index * 1.2) * 0.22]}>
            <sphereGeometry args={[0.19, 8, 8]} />
            <meshStandardMaterial color={index % 2 === 0 ? '#486C48' : '#638052'} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* The two people are the focal point; no rain cloud appears until Scene 02. */}
      <ContactShadow position={[-0.68, 0, 0.75]} scale={[1.15, 0.70, 1]} />
      <ContactShadow position={[0.78, 0, 0.55]} scale={[1.12, 0.68, 1]} />
      <CharacterCard
        id="lead_scene01"
        kind="lead"
        position={[-0.68, 0.03, 0.75]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.48}
        height={2.55}
      />
      <CharacterCard
        id="friend_scene01"
        kind="friend"
        position={[0.78, 0.03, 0.55]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.42}
        height={2.48}
      />
      <CharacterCard
        id="pedestrian_left_scene01"
        kind="pedestrian"
        position={[-3.95 + interpolate(frame, [0, SCENE_01_DURATION_FRAMES], [-0.22, 0.42], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), 0.02, -2.5]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.82}
        height={1.58}
      />
      <CharacterCard
        id="pedestrian_right_scene01"
        kind="pedestrian"
        position={[4.0 + interpolate(frame, [0, SCENE_01_DURATION_FRAMES], [0.25, -0.40], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }), 0.02, -2.8]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.78}
        height={1.50}
      />
      <StreetDust frame={frame} />
      <LightPost fd={13} ap={0} expo={1.06} bloom={0.14} />

    </>
  );
};
