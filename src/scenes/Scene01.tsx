import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { interpolate, spring } from 'remotion';

import { COLORS, DAY_LIGHT, VIDEO } from '../theme';
import { FPS, SCENE_01_DURATION_FRAMES } from '../timing';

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

  // Legs and shoes: drawn as connected shapes rather than separate primitive limbs.
  context.strokeStyle = ink;
  context.lineWidth = 46;
  context.beginPath();
  context.moveTo(220, 478);
  context.bezierCurveTo(214, 548, 194, 622, 204, 695);
  context.moveTo(292, 478);
  context.bezierCurveTo(304, 548, 320, 624, 310, 695);
  context.stroke();
  context.strokeStyle = trousers;
  context.lineWidth = 29;
  context.stroke();

  context.fillStyle = '#292B31';
  context.beginPath();
  context.ellipse(201, 714, 39, 17, -0.08, 0, Math.PI * 2);
  context.ellipse(311, 714, 39, 17, 0.08, 0, Math.PI * 2);
  context.fill();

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
  const handX = lead ? 382 : friend ? 180 : 354;
  const handY = lead ? 456 - 178 * raisedArm : friend ? 276 : 454;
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
  context.fillStyle = '#17181D';
  context.beginPath();
  context.ellipse(203, 187, 14, 17, 0, 0, Math.PI * 2);
  context.ellipse(307, 187, 14, 17, 0, 0, Math.PI * 2);
  context.fill();
  context.fillStyle = '#FFFFFF';
  context.beginPath();
  context.arc(208, 181, 4, 0, Math.PI * 2);
  context.arc(312, 181, 4, 0, Math.PI * 2);
  context.fill();

  // Narrator carries the dialogue; the character's mouth remains closed.
  context.strokeStyle = '#542E32';
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(238, 244);
  context.quadraticCurveTo(256, 249, 275, 243);
  context.stroke();
};

const CharacterCard: React.FC<{
  kind: ActorKind;
  position: Vec3;
  frame: number;
  cameraPosition: Vec3;
  width: number;
  height: number;
}> = ({ kind, position, frame, cameraPosition, width, height }) => {
  const paint = useMemo(makeCharacterPaint, []);
  const gestureStart = secondsToFrame(7.03);
  const gesture = kind === 'lead' && frame >= gestureStart
    ? spring({
        frame: frame - gestureStart,
        fps: FPS,
        config: { mass: 0.8, stiffness: 125, damping: 18 },
      })
    : 0;

  paintCharacter(paint.canvas, kind, gesture);
  paint.texture.needsUpdate = true;

  const yaw = Math.atan2(
    cameraPosition[0] - position[0],
    cameraPosition[2] - position[2],
  );

  return (
    <group position={position} rotation={[0, yaw, 0]}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          map={paint.texture}
          transparent
          alphaTest={0.12}
          side={THREE.DoubleSide}
          roughness={0.98}
          metalness={0}
        />
      </mesh>
    </group>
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
  const push = frame < secondsToFrame(6.8)
    ? 0
    : spring({
        frame: frame - secondsToFrame(6.8),
        fps: FPS,
        config: { mass: 1, stiffness: 70, damping: 22 },
      });
  return [
    interpolate(progress, [0, 1], [0, 0.18]),
    interpolate(progress, [0, 1], [4.0, 3.15]) - push * 0.12,
    interpolate(progress, [0, 1], [17, 11.8]) - push * 0.28,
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
    interpolate(progress, [0, 1], [0, -0.18]),
    1.55,
    interpolate(progress, [0, 1], [-2.6, 0.25]),
  );
  const perspective = camera as THREE.PerspectiveCamera;
  perspective.fov = interpolate(progress, [0, 1], [45, 41]);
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
    <meshBasicMaterial color={COLORS.contactShadow} transparent opacity={0.28} depthWrite={false} />
  </mesh>
);

export const Scene01: React.FC<{ frame: number }> = ({ frame }) => {
  const cameraPosition = getCameraPosition(frame);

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
      glass: new THREE.MeshStandardMaterial({ color: COLORS.glass, roughness: 0.2, metalness: 0.2 }),
      sign: new THREE.MeshStandardMaterial({ map: signTexture, roughness: 0.8, emissive: '#173D42', emissiveIntensity: 0.08 }),
      sky: new THREE.MeshBasicMaterial({ map: skyTexture, side: THREE.DoubleSide, depthWrite: false }),
    };
  }, []);

  return (
    <>
      <CameraRig frame={frame} />
      <color attach="background" args={[COLORS.skyHorizon]} />
      <fog attach="fog" args={[COLORS.fog, DAY_LIGHT.fogNear, DAY_LIGHT.fogFar]} />
      <hemisphereLight args={[COLORS.hemisphereTop, COLORS.hemisphereBottom, DAY_LIGHT.hemisphereIntensity]} />
      <directionalLight
        position={[-8, 16, 9]}
        intensity={DAY_LIGHT.sunIntensity}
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
      <mesh position={[-10, 13, -31]}>
        <sphereGeometry args={[1.15, 24, 18]} />
        <meshBasicMaterial color={COLORS.sun} toneMapped={false} />
      </mesh>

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
        </group>
      ))}

      <Box position={[5.15, 2.45, -9.96]} size={[1.55, 4.25, 0.20]} material={materials.iron} />
      <Box position={[5.15, 2.48, -9.82]} size={[1.32, 3.98, 0.04]} material={materials.glass} castShadow={false} />
      <mesh position={[5.65, 2.4, -9.73]}>
        <sphereGeometry args={[0.055, 12, 10]} />
        <meshStandardMaterial color="#D5B26B" metalness={0.7} roughness={0.35} />
      </mesh>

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
      <ContactShadow position={[-0.95, 0, 0.75]} scale={[1.25, 0.72, 1]} />
      <ContactShadow position={[1.15, 0, 0.55]} scale={[1.2, 0.7, 1]} />
      <CharacterCard
        kind="lead"
        position={[-0.95, 0.03, 0.75]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.48}
        height={2.55}
      />
      <CharacterCard
        kind="friend"
        position={[1.15, 0.03, 0.55]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.42}
        height={2.48}
      />
      <CharacterCard
        kind="pedestrian"
        position={[-3.9, 0.02, -2.5]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.82}
        height={1.58}
      />
      <CharacterCard
        kind="pedestrian"
        position={[4.1, 0.02, -2.8]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.78}
        height={1.50}
      />
    </>
  );
};
