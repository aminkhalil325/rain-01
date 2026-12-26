import React, { useMemo } from 'react';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { interpolate, spring } from 'remotion';

import { COLORS, DAY_LIGHT, VIDEO } from './theme';
import { FPS } from './timing';
import { LitCard, LightPost, setCardLights } from './lightkit';

export type Vec3 = [number, number, number];
export type ActorKind = 'lead' | 'friend' | 'clerk' | 'pedestrian' | 'woman' | 'elder';
export type Mood = 'neutral' | 'denial' | 'tense' | 'sarcastic' | 'panic' | 'truthful' | 'surprised' | 'worried';

export const clamp01 = (value: number): number => Math.max(0, Math.min(1, value));
export const smooth = (value: number): number => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};

export const Box: React.FC<{
  position: Vec3;
  size: Vec3;
  color?: string;
  material?: THREE.Material;
  rotation?: Vec3;
  castShadow?: boolean;
  receiveShadow?: boolean;
}> = ({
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
    context.fillStyle = '#41464F';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 3600; index++) {
      const x = (((Math.sin(index * 127.1 + 311.7) * 43758.5453) % 1 + 1) % 1) * width;
      const y = (((Math.sin(index * 269.5 + 183.3) * 24634.6345) % 1 + 1) % 1) * height;
      const radius = 0.45 + (index % 5) * 0.34;
      context.fillStyle = index % 3 === 0 ? 'rgba(18,22,29,0.34)' : 'rgba(208,217,222,0.16)';
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    }
    context.strokeStyle = 'rgba(220,228,232,0.12)';
    context.lineWidth = 3;
    for (let index = 0; index < 24; index++) {
      const x = (index * 67) % width;
      const y = (index * 113) % height;
      context.beginPath();
      context.moveTo(x, y);
      context.lineTo(x + 18 + (index % 5) * 8, y + 3 + (index % 4) * 2);
      context.stroke();
    }
  });

const createBrickTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = '#A9826D';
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
    context.fillStyle = '#A6A29C';
    context.fillRect(0, 0, width, height);
    for (let index = 0; index < 1800; index++) {
      const x = (index * 73) % width;
      const y = (index * 137) % height;
      context.fillStyle = index % 2 === 0 ? 'rgba(40,38,35,0.12)' : 'rgba(245,235,220,0.18)';
      context.fillRect(x, y, 1 + (index % 3), 1 + (index % 2));
    }
  });


const createSignTexture = (): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    context.fillStyle = '#183E43';
    context.fillRect(0, 0, width, height);
    context.strokeStyle = '#D6AD69';
    context.lineWidth = 9;
    context.strokeRect(9, 9, width - 18, height - 18);
    context.fillStyle = '#F3E8D2';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    let size = 96;
    do {
      context.font = `900 ${size}px Arial, Helvetica, sans-serif`;
      size -= 2;
    } while (size > 20 && context.measureText('MINI MARKET').width > width - 90);
    context.fillText('MINI MARKET', width / 2, height / 2 - 4);
    context.fillStyle = '#D6AD69';
    context.fillRect(width / 2 - 90, height - 34, 180, 5);
  }, 1024, 148);

const createSkyTexture = (top: string = COLORS.skyTop, mid: string = '#86A9CF', horizon: string = COLORS.skyHorizon): THREE.CanvasTexture =>
  makeTexture((context, width, height) => {
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, top);
    gradient.addColorStop(0.58, mid);
    gradient.addColorStop(1, horizon);
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);
  }, 512, 512);

const CharacterPaint = {
  width: 512,
  height: 768,
};

const eyeOpenAt = (frame: number, blinkStarts: readonly number[]): number => {
  const values = [0.42, 0.04, 0.04, 0.42];
  for (const start of blinkStarts) {
    const offset = frame - start;
    if (offset >= 0 && offset < values.length) return values[offset] ?? 1;
  }
  return 1;
};

const paintCharacter = (
  canvas: HTMLCanvasElement,
  kind: ActorKind,
  mood: Mood,
  breathing: number,
  weightShift: number,
  eyeOpen: number,
  runPhase: number,
  armLift: number,
  wet: boolean,
): void => {
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Canvas 2D context is unavailable while painting a character.');
  }
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.lineCap = 'round';
  context.lineJoin = 'round';

  const isLead = kind === 'lead';
  const isFriend = kind === 'friend';
  const isClerk = kind === 'clerk';
  const isElder = kind === 'elder';
  const jacket = isLead ? COLORS.leadJacket
    : isFriend ? COLORS.friendJacket
      : isClerk ? '#637C66'
        : kind === 'woman' ? '#80658E'
          : kind === 'elder' ? '#8B785E' : '#66717A';
  const accent = isLead ? COLORS.leadAccent
    : isFriend ? COLORS.friendAccent
      : isClerk ? '#D7C08A'
        : kind === 'woman' ? '#D4B3D6'
          : kind === 'elder' ? '#D0B78E' : '#B7A27C';
  const trousers = isLead ? COLORS.leadTrousers
    : isFriend ? COLORS.friendTrousers : '#3D4650';
  const skin = kind === 'elder' ? '#D8AD8B' : '#D7A47D';
  const ink = COLORS.outline;
  const stride = runPhase === 0 ? 0 : Math.sin(runPhase) * 20;
  const leftKnee = (isLead ? 187 : isFriend ? 214 : 197) + stride + weightShift * 0.38;
  const rightKnee = (isLead ? 323 : isFriend ? 300 : 315) - stride - weightShift * 0.38;

  // The feet remain fixed; the knees change around one planted support leg.
  context.strokeStyle = ink;
  context.lineWidth = 46;
  context.beginPath();
  context.moveTo(220, 478);
  context.bezierCurveTo(214, 548, leftKnee, 622, 190 + (runPhase === 0 ? 0 : stride * 0.30), 695);
  context.moveTo(292, 478);
  context.bezierCurveTo(304, 548, rightKnee, 624, 320 - (runPhase === 0 ? 0 : stride * 0.30), 695);
  context.stroke();
  context.strokeStyle = trousers;
  context.lineWidth = 29;
  context.stroke();
  context.fillStyle = '#292B31';
  context.beginPath();
  context.ellipse(190 + (runPhase === 0 ? 0 : stride * 0.30), 714, 39, 17, -0.08, 0, Math.PI * 2);
  context.ellipse(320 - (runPhase === 0 ? 0 : stride * 0.30), 714, 39, 17, 0.08, 0, Math.PI * 2);
  context.fill();

  // A single purposeful weight transfer, followed by a held support pose.
  context.save();
  context.translate(256 + weightShift, 490 - breathing);
  context.rotate((isLead ? -0.025 : isFriend ? 0.035 : -0.012) + weightShift * 0.0012);
  context.translate(-256, -490);

  // Chest and jacket carry the breathing motion; the lower body stays planted.
  context.beginPath();
  context.moveTo(184, 303 + breathing * 0.25);
  context.bezierCurveTo(145, 319, 151, 397, 169, 493);
  context.quadraticCurveTo(255, 527 + breathing * 0.45, 343, 493);
  context.bezierCurveTo(361, 397, 366, 319, 324, 303 + breathing * 0.25);
  context.quadraticCurveTo(255, 278 + breathing, 184, 303 + breathing * 0.25);
  context.closePath();
  context.fillStyle = jacket;
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 17;
  context.stroke();

  context.strokeStyle = accent;
  context.lineWidth = 7;
  context.beginPath();
  context.moveTo(256, 320);
  context.lineTo(256, 492);
  context.stroke();
  context.fillStyle = accent;
  context.fillRect(274, 388, 39, 7);

  // Jacket folds show the torso compressing and relaxing with breath.
  context.strokeStyle = 'rgba(20,18,28,0.26)';
  context.lineWidth = 4;
  context.beginPath();
  context.moveTo(190, 390 + breathing * 0.35);
  context.quadraticCurveTo(218, 405 + breathing * 0.35, 236, 405);
  context.moveTo(322, 390 + breathing * 0.35);
  context.quadraticCurveTo(294, 405 + breathing * 0.35, 276, 405);
  context.stroke();

  // Arms are joined to the shoulder before the forearm and hand.
  context.strokeStyle = ink;
  context.lineWidth = 37;
  context.beginPath();
  context.moveTo(185, 340);
  context.bezierCurveTo(145, 372, 149, 429, 176, 457);
  context.stroke();
  context.strokeStyle = jacket;
  context.lineWidth = 23;
  context.stroke();

  const handX = isLead ? 382 : isFriend ? 180 : isClerk ? 356 : 354;
  const handY = isLead ? 456 - 178 * armLift : isFriend ? 276 : 454;
  context.strokeStyle = ink;
  context.lineWidth = 38;
  context.beginPath();
  if (isLead) {
    context.moveTo(326, 342);
    context.bezierCurveTo(369, 369 - 95 * armLift, 394, 420 - 170 * armLift, handX, handY);
  } else if (isFriend) {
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
  context.fillStyle = skin;
  context.beginPath();
  context.arc(handX, handY, 18, 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 7;
  context.stroke();

  if (isFriend) {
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
  context.fillStyle = skin;
  context.fillRect(isClerk ? 230 : 228, 278, 56, 48);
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

  // Distinct head silhouettes: angular lead, broad friend, square clerk, and varied extras.
  context.fillStyle = wet ? '#D4A88D' : COLORS.skin;
  context.beginPath();
  if (isLead) {
    context.moveTo(145, 165);
    context.bezierCurveTo(135, 86, 184, 42, 257, 42);
    context.bezierCurveTo(333, 38, 375, 90, 365, 176);
    context.lineTo(351, 238);
    context.quadraticCurveTo(330, 292, 256, 293);
    context.quadraticCurveTo(179, 286, 158, 237);
    context.closePath();
  } else if (isFriend) {
    context.moveTo(125, 171);
    context.bezierCurveTo(117, 91, 170, 37, 254, 39);
    context.bezierCurveTo(344, 35, 399, 93, 389, 177);
    context.bezierCurveTo(384, 259, 329, 300, 254, 299);
    context.bezierCurveTo(179, 298, 130, 255, 125, 171);
    context.closePath();
  } else if (isClerk) {
    context.moveTo(143, 146);
    context.quadraticCurveTo(143, 44, 256, 43);
    context.quadraticCurveTo(369, 44, 369, 146);
    context.lineTo(356, 243);
    context.quadraticCurveTo(342, 292, 256, 294);
    context.quadraticCurveTo(170, 292, 156, 243);
    context.closePath();
  } else if (kind === 'woman') {
    context.moveTo(135, 174);
    context.bezierCurveTo(128, 73, 184, 34, 257, 40);
    context.bezierCurveTo(347, 36, 384, 100, 378, 185);
    context.bezierCurveTo(370, 267, 322, 298, 256, 296);
    context.bezierCurveTo(185, 295, 139, 253, 135, 174);
    context.closePath();
  } else if (isElder) {
    context.moveTo(153, 165);
    context.quadraticCurveTo(142, 51, 256, 46);
    context.quadraticCurveTo(369, 51, 359, 165);
    context.lineTo(346, 255);
    context.quadraticCurveTo(329, 305, 256, 304);
    context.quadraticCurveTo(183, 305, 166, 255);
    context.closePath();
  } else {
    context.moveTo(137, 171);
    context.quadraticCurveTo(126, 49, 256, 42);
    context.quadraticCurveTo(382, 48, 375, 177);
    context.lineTo(359, 250);
    context.quadraticCurveTo(329, 304, 255, 292);
    context.quadraticCurveTo(175, 300, 151, 243);
    context.closePath();
  }
  context.fill();
  context.strokeStyle = ink;
  context.lineWidth = 18;
  context.stroke();

  // Hair and headwear are different enough to preserve each character's silhouette.
  context.fillStyle = isClerk ? '#4A3D34' : kind === 'elder' ? '#D0C5B7' : '#25232A';
  context.beginPath();
  if (isLead) {
    context.moveTo(144, 153);
    context.bezierCurveTo(130, 75, 191, 31, 267, 39);
    context.bezierCurveTo(330, 27, 374, 73, 371, 127);
    context.bezierCurveTo(329, 111, 301, 100, 267, 111);
    context.bezierCurveTo(221, 91, 177, 114, 144, 153);
  } else if (isFriend) {
    context.moveTo(127, 151);
    context.bezierCurveTo(113, 75, 169, 29, 221, 44);
    context.bezierCurveTo(255, 19, 306, 31, 326, 52);
    context.bezierCurveTo(377, 56, 400, 103, 385, 152);
    context.bezierCurveTo(354, 127, 330, 116, 302, 113);
    context.bezierCurveTo(256, 96, 183, 111, 127, 151);
  } else if (isClerk) {
    context.moveTo(148, 125);
    context.quadraticCurveTo(151, 35, 256, 39);
    context.quadraticCurveTo(362, 35, 365, 125);
    context.lineTo(344, 105);
    context.quadraticCurveTo(255, 83, 168, 108);
  } else if (kind === 'woman') {
    context.moveTo(135, 175);
    context.bezierCurveTo(105, 71, 170, 21, 256, 38);
    context.bezierCurveTo(354, 27, 406, 99, 378, 210);
    context.lineTo(359, 245);
    context.lineTo(351, 162);
    context.bezierCurveTo(298, 112, 205, 116, 153, 168);
  } else {
    context.moveTo(139, 142);
    context.quadraticCurveTo(149, 32, 256, 38);
    context.quadraticCurveTo(363, 32, 373, 142);
    context.quadraticCurveTo(339, 105, 256, 112);
  }
  context.closePath();
  context.fill();

  if (isFriend) {
    for (let index = 0; index < 7; index++) {
      context.beginPath();
      context.arc(145 + index * 36, 61 + (index % 2) * 7, 22, Math.PI, Math.PI * 2);
      context.fill();
    }
  }
  if (isClerk) {
    context.fillStyle = '#D9C9A7';
    context.fillRect(158, 79, 196, 15);
    context.strokeStyle = ink;
    context.lineWidth = 6;
    context.strokeRect(158, 79, 196, 15);
  }

  // Facial structure and brows change with character and acting beat.
  const leftEyeX = isFriend ? 196 : isClerk ? 204 : isElder ? 201 : kind === 'woman' ? 198 : 203;
  const rightEyeX = isFriend ? 310 : isClerk ? 308 : isElder ? 311 : kind === 'woman' ? 314 : 307;
  const eyeY = isFriend ? 190 : isClerk ? 185 : isElder ? 194 : 187;
  const eyeWidth = isFriend ? 16 : isClerk ? 12 : isElder ? 11 : kind === 'woman' ? 15 : 14;
  const eyeHeight = isFriend ? 20 : isClerk ? 13 : isElder ? 12 : kind === 'woman' ? 18 : 17;
  const browColor = '#30232A';
  context.strokeStyle = browColor;
  context.lineWidth = isFriend ? 12 : isElder ? 7 : isClerk ? 9 : 10;
  context.beginPath();
  if (mood === 'denial' && isLead) {
    context.moveTo(169, 153);
    context.quadraticCurveTo(195, 137, 228, 151);
    context.moveTo(283, 151);
    context.quadraticCurveTo(315, 135, 342, 150);
  } else if (mood === 'tense' || mood === 'worried' || mood === 'panic') {
    context.moveTo(170, 145);
    context.quadraticCurveTo(198, 160, 229, 170);
    context.moveTo(283, 170);
    context.quadraticCurveTo(314, 160, 342, 145);
  } else if (mood === 'sarcastic') {
    context.moveTo(170, 158);
    context.quadraticCurveTo(198, 146, 228, 157);
    context.moveTo(283, 143);
    context.quadraticCurveTo(314, 130, 342, 145);
  } else if (mood === 'truthful') {
    context.moveTo(171, 155);
    context.quadraticCurveTo(200, 142, 229, 153);
    context.moveTo(283, 153);
    context.quadraticCurveTo(312, 142, 341, 155);
  } else if (mood === 'surprised') {
    context.moveTo(171, 137);
    context.quadraticCurveTo(200, 126, 229, 140);
    context.moveTo(283, 140);
    context.quadraticCurveTo(312, 126, 341, 137);
  } else {
    context.moveTo(172, 157);
    context.quadraticCurveTo(199, 145, 228, 157);
    context.moveTo(284, 157);
    context.quadraticCurveTo(312, 145, 340, 157);
  }
  context.stroke();

  const eyeScale = mood === 'surprised' ? 1.22 : mood === 'sarcastic' ? 0.76 : mood === 'panic' ? 1.12 : 1;
  if (eyeOpen > 0.08) {
    context.fillStyle = '#17181D';
    context.beginPath();
    context.ellipse(leftEyeX, eyeY, eyeWidth, eyeHeight * eyeOpen * eyeScale, 0, 0, Math.PI * 2);
    context.ellipse(rightEyeX, eyeY, eyeWidth, eyeHeight * eyeOpen * eyeScale, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = '#FFFFFF';
    const pupilOffset = mood === 'sarcastic' ? 7 : mood === 'surprised' ? 0 : 3;
    context.beginPath();
    context.arc(leftEyeX + pupilOffset, eyeY - 6 * eyeOpen, 4.3 * eyeOpen, 0, Math.PI * 2);
    context.arc(rightEyeX + pupilOffset, eyeY - 6 * eyeOpen, 4.3 * eyeOpen, 0, Math.PI * 2);
    context.fill();
  } else {
    context.strokeStyle = '#17181D';
    context.lineWidth = 7;
    context.beginPath();
    context.moveTo(leftEyeX - 15, eyeY);
    context.quadraticCurveTo(leftEyeX, eyeY + 5, leftEyeX + 15, eyeY);
    context.moveTo(rightEyeX - 15, eyeY);
    context.quadraticCurveTo(rightEyeX, eyeY + 5, rightEyeX + 15, eyeY);
    context.stroke();
  }

  context.strokeStyle = '#542E32';
  context.lineWidth = 7;
  context.beginPath();
  if (mood === 'sarcastic') {
    context.moveTo(235, 243);
    context.quadraticCurveTo(264, 229, 283, 239);
  } else if (mood === 'tense' || mood === 'panic') {
    context.moveTo(238, 245);
    context.quadraticCurveTo(256, 236, 275, 245);
  } else if (mood === 'truthful') {
    context.moveTo(237, 242);
    context.quadraticCurveTo(256, 252, 276, 242);
  } else {
    context.moveTo(238, 244);
    context.quadraticCurveTo(256, 249, 275, 243);
  }
  context.stroke();
  context.restore();

  if (wet) {
    context.strokeStyle = 'rgba(157,215,235,0.82)';
    context.lineWidth = 5;
    context.beginPath();
    context.moveTo(357, 269);
    context.quadraticCurveTo(367, 295, 360, 322);
    context.moveTo(145, 316);
    context.quadraticCurveTo(137, 334, 144, 348);
    context.stroke();
    context.fillStyle = 'rgba(150,211,233,0.78)';
    context.beginPath();
    context.ellipse(347, 365, 7, 14, 0.2, 0, Math.PI * 2);
    context.fill();
  }
};

export const ActorCard: React.FC<{
  id: string;
  kind: ActorKind;
  mood?: Mood;
  position: Vec3;
  frame: number;
  cameraPosition: Vec3;
  width?: number;
  height?: number;
  running?: boolean;
  walking?: boolean;
  wet?: boolean;
  gestureStart?: number;
  weightShiftAt?: number;
}> = ({
  id,
  kind,
  mood = 'neutral',
  position,
  frame,
  cameraPosition,
  width = 1.45,
  height = 2.52,
  running = false,
  walking = false,
  wet = false,
  gestureStart,
  weightShiftAt,
}) => {
  const paint = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = CharacterPaint.width;
    canvas.height = CharacterPaint.height;
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.needsUpdate = true;
    return { canvas, texture };
  }, []);

  const kindSeed = kind === 'lead' ? 0 : kind === 'friend' ? 1 : kind === 'clerk' ? 2 : kind === 'woman' ? 3 : kind === 'elder' ? 4 : 5;
  const phase = kindSeed * 0.71;
  const breathing = Math.sin((frame / FPS) * (Math.PI * 2 / 3.6) + phase) * 1.05;
  const shiftStart = weightShiftAt ?? Math.round(FPS * (0.9 + (kindSeed % 4) * 0.35));
  const shiftDirection = kindSeed % 2 === 0 ? -1 : 1;
  const shiftAnticipation = frame < shiftStart - 8 ? 0 : frame < shiftStart
    ? interpolate(frame, [shiftStart - 8, shiftStart], [0, 0.22], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
    : 0;
  const shiftProgress = frame < shiftStart ? 0 : Math.min(1, spring({
    frame: frame - shiftStart,
    fps: FPS,
    config: { mass: 0.9, stiffness: 70, damping: 22 },
  }));
  const weightShift = shiftDirection * (shiftProgress - shiftAnticipation) * 9;
  const blinkStart = kind === 'lead' ? [68, 188] : kind === 'friend' ? [94, 225] : kind === 'clerk' ? [74, 180] : [58 + kindSeed * 3, 192];
  const eyeOpen = eyeOpenAt(frame, blinkStart);
  const armLift = gestureStart === undefined || kind !== 'lead'
    ? 0
    : frame < gestureStart - 10
      ? 0
      : frame < gestureStart
        ? interpolate(frame, [gestureStart - 10, gestureStart], [0, -0.12], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })
        : Math.min(1, spring({
            frame: frame - gestureStart,
            fps: FPS,
            config: { mass: 0.9, stiffness: 118, damping: 27 },
          }));
  const runPhase = running ? (frame * Math.PI * 2) / 8 + phase : walking ? (frame * Math.PI * 2) / 18 + phase : 0;

  paintCharacter(paint.canvas, kind, mood, breathing, weightShift, eyeOpen, runPhase, armLift, wet);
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
      texPx={[CharacterPaint.width, CharacterPaint.height]}
      shadow
    />
  );
};

export const ContactShadow: React.FC<{ position: Vec3; scale?: Vec3; opacity?: number }> = ({
  position,
  scale = [1, 1, 1],
  opacity = 0.28,
}) => (
  <mesh position={[position[0], 0.025, position[2]]} rotation={[-Math.PI / 2, 0, 0]} scale={scale} renderOrder={2}>
    <circleGeometry args={[0.55, 32]} />
    <meshBasicMaterial color="#1A0E38" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

export const cameraPoint = (frame: number, duration: number, from: Vec3, to: Vec3): Vec3 => {
  const progress = smooth(frame / Math.max(1, duration - 1));
  return [
    from[0] + (to[0] - from[0]) * progress,
    from[1] + (to[1] - from[1]) * progress,
    from[2] + (to[2] - from[2]) * progress,
  ];
};

export const CameraRig: React.FC<{
  frame: number;
  duration: number;
  from: Vec3;
  to: Vec3;
  lookFrom: Vec3;
  lookTo: Vec3;
  fovFrom?: number;
  fovTo?: number;
}> = ({ frame, duration, from, to, lookFrom, lookTo, fovFrom = 54, fovTo = 49 }) => {
  const { camera } = useThree();
  const progress = interpolate(frame, [0, Math.max(1, duration - 1)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: smooth,
  });
  const vector = (a: Vec3, b: Vec3): Vec3 => [
    interpolate(progress, [0, 1], [a[0], b[0]]),
    interpolate(progress, [0, 1], [a[1], b[1]]),
    interpolate(progress, [0, 1], [a[2], b[2]]),
  ];
  const position = vector(from, to);
  const target = vector(lookFrom, lookTo);
  camera.position.set(position[0], position[1], position[2]);
  camera.up.set(0, 1, 0);
  camera.lookAt(target[0], target[1], target[2]);
  const perspective = camera as THREE.PerspectiveCamera;
  perspective.fov = interpolate(progress, [0, 1], [fovFrom, fovTo]);
  perspective.near = 0.1;
  perspective.far = 180;
  perspective.updateProjectionMatrix();
  return null;
};

export const applyDayCardLighting = (at: Vec3, sunIntensity: number = DAY_LIGHT.sunIntensity): void => {
  setCardLights(
    [{ dir: [-0.38, 0.82, 0.43], col: '#FFF0D2', cardCol: '#FFF4E2', i: 2.35 * (sunIntensity / DAY_LIGHT.sunIntensity), rim: 0 }],
    { amb: '#DCDCFF', ambI: 0.5, at, level: 1.3 },
  );
};

export const DayLighting: React.FC<{ bloom?: number; includeFloorReflection?: boolean; sunIntensity?: number }> = ({
  bloom = DAY_LIGHT.bloom,
  includeFloorReflection = true,
  sunIntensity = DAY_LIGHT.sunIntensity,
}) => (
  <>
    <hemisphereLight args={['#8C98FF', '#6A588C', 1.0]} />
    <directionalLight
      position={[-10, 18, 8]}
      intensity={sunIntensity}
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
    <LightPost
      fd={15}
      ap={0}
      expo={DAY_LIGHT.exposure}
      bloom={bloom}
      floors={includeFloorReflection ? ['wetAsphalt'] : []}
      floorY={-0.08}
    />
  </>
);

export const applyIndoorCardLighting = (at: Vec3): void => {
  setCardLights(
    [{ pos: [-1.2, 6.4, -6.2], col: '#FFE3BC', cardCol: '#FFF1D6', i: 34, rim: 1.4 }],
    { amb: '#A79CE6', ambI: 0.34, at, level: 2.35 },
  );
};

export const IndoorLighting: React.FC = () => (
  <>
    <hemisphereLight args={['#6C74F0', '#4B3188', 1.15]} />
    <ambientLight intensity={0.75} color="#CFC8FF" />
    <pointLight position={[-1.2, 6.4, -6.2]} color="#FFE3BC" intensity={42} distance={30} decay={2} castShadow />
    <pointLight position={[4.5, 4.3, -4.8]} color="#F4B96F" intensity={16} distance={18} decay={2} />
    <pointLight position={[-4.6, 3.6, -5.4]} color="#FFEBC8" intensity={12} distance={16} decay={2} />
    <LightPost fd={9} ap={0.015} expo={1.28} bloom={0.24} />
  </>
);

const ShopInterior: React.FC<{ x: number; index: number }> = ({ x, index }) => (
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
      const productColors = ['#D45B43', '#E6C45C', '#4E9B83', '#5478B7', '#D9D1BE'];
      const productColor = productColors[(itemIndex + index) % productColors.length] ?? '#D9D1BE';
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
    <mesh position={[x, 2.85, -9.82]} rotation={[0, 0, -0.23]}>
      <planeGeometry args={[0.20, 2.24]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.24} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[x + 1.12, 2.90, -9.815]} rotation={[0, 0, -0.23]}>
      <planeGeometry args={[0.10, 1.90]} />
      <meshBasicMaterial color="#FFFFFF" transparent opacity={0.24} depthWrite={false} side={THREE.DoubleSide} />
    </mesh>
  </group>
);

export const StoreFront: React.FC = () => {
  const materials = useMemo(() => {
    const brickTexture = createBrickTexture();
    brickTexture.repeat.set(3, 2);
    return {
      brick: new THREE.MeshStandardMaterial({ map: brickTexture, roughness: 0.93, bumpMap: brickTexture, bumpScale: 0.045 }),
      stone: new THREE.MeshStandardMaterial({ color: COLORS.stone, roughness: 0.9 }),
      iron: new THREE.MeshStandardMaterial({ color: COLORS.iron, roughness: 0.58, metalness: 0.55 }),
      glass: new THREE.MeshPhysicalMaterial({ color: '#C8E2E9', roughness: 0.08, metalness: 0.03, transmission: 0.68, thickness: 0.08, ior: 1.5, transparent: true, opacity: 0.42, depthWrite: false }),
      sign: new THREE.MeshStandardMaterial({ map: createSignTexture(), color: '#FFFFFF', roughness: 0.8, emissive: '#173D42', emissiveIntensity: 0.18 }),
    };
  }, []);

  return (
    <group scale={[1, 0.64, 1]}>
      {/* The facade is built around real openings, so the entrance is physically passable. */}
      <Box position={[-3.06, 0.74, -10.5]} size={[14.87, 1.48, 0.85]} material={materials.brick} />
      <Box position={[8.21, 0.74, -10.5]} size={[4.58, 1.48, 0.85]} material={materials.brick} />
      <Box position={[0, 7.45, -10.5]} size={[21, 5.7, 0.85]} material={materials.brick} />
      <Box position={[-7.85, 3.04, -10.5]} size={[5.3, 3.12, 0.85]} material={materials.brick} />
      <Box position={[-1.18, 3.04, -10.5]} size={[0.65, 3.12, 0.85]} material={materials.brick} />
      <Box position={[3.61, 3.04, -10.5]} size={[1.53, 3.12, 0.85]} material={materials.brick} />
      <Box position={[8.21, 3.04, -10.5]} size={[4.58, 3.12, 0.85]} material={materials.brick} />
      <Box position={[0, 10.35, -9.95]} size={[21.6, 0.38, 1.1]} material={materials.stone} />
      <Box position={[0, 0.42, -9.92]} size={[21.2, 0.38, 1.1]} material={materials.stone} />

      {[-3.35, 1.0].map((x, index) => (
        <group key={`shop-window-${index}`}>
          <Box position={[x, 2.85, -9.95]} size={[3.7, 2.75, 0.16]} material={materials.iron} />
          <Box position={[x, 2.85, -9.84]} size={[3.48, 2.52, 0.035]} material={materials.glass} castShadow={false} />
          <Box position={[x, 2.85, -9.80]} size={[0.06, 2.52, 0.04]} material={materials.stone} castShadow={false} />
          <Box position={[x, 2.85, -9.80]} size={[3.48, 0.06, 0.04]} material={materials.stone} castShadow={false} />
          <Box position={[x, 1.38, -9.78]} size={[3.9, 0.18, 0.28]} material={materials.stone} />
          <ShopInterior x={x} index={index} />
        </group>
      ))}

      <Box position={[5.15, 2.45, -9.96]} size={[1.55, 4.25, 0.20]} material={materials.iron} />
      <group position={[4.38, 0, -9.82]}>
        <Box position={[0.66, 2.48, 0]} size={[1.32, 4.25, 0.04]} material={materials.glass} rotation={[0, -0.62, 0]} castShadow={false} />
        <Box position={[0.66, 2.48, 0.045]} size={[0.05, 4.25, 0.05]} color="#C1A47C" rotation={[0, -0.62, 0]} castShadow={false} />
      </group>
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
          <Box position={[x, 8.35, -10.03]} size={[1.26, 1.48, 0.035]} color="#A17C5C" castShadow={false} />
          <Box position={[x, 8.35, -9.95]} size={[1.55, 1.82, 0.16]} material={materials.iron} />
          <Box position={[x, 8.35, -9.83]} size={[1.34, 1.62, 0.035]} material={materials.glass} castShadow={false} />
          <Box position={[x - 0.31, 8.25, -9.77]} size={[0.18, 0.62, 0.10]} color="#E0BB82" castShadow={false} />
          <Box position={[x + 0.27, 8.34, -9.77]} size={[0.30, 0.43, 0.10]} color="#547B77" castShadow={false} />
          <Box position={[x, 7.35, -9.75]} size={[1.9, 0.13, 0.28]} material={materials.stone} />
        </group>
      ))}
    </group>
  );
};

export const StreetWorld: React.FC<{
  includeStore?: boolean;
  includeProps?: boolean;
  skyTop?: string;
  skyMid?: string;
  skyHorizon?: string;
  sunPosition?: Vec3;
  sunScale?: number;
}> = ({
  includeStore = true,
  includeProps = true,
  skyTop = COLORS.skyTop,
  skyMid = '#86A9CF',
  skyHorizon = COLORS.skyHorizon,
  sunPosition = [-5.0, 17.3, -31],
  sunScale = 1.35,
}) => {
  const materials = useMemo(() => {
    const asphaltTexture = createAsphaltTexture();
    asphaltTexture.repeat.set(3, 12);
    const concreteTexture = createConcreteTexture();
    concreteTexture.repeat.set(2, 4);
    const brickTexture = createBrickTexture();
    brickTexture.repeat.set(3, 2);
    const asphalt = new THREE.MeshPhysicalMaterial({
      name: 'wetAsphalt',
      map: asphaltTexture,
      roughness: 0.32,
      metalness: 0.12,
      clearcoat: 0.58,
      clearcoatRoughness: 0.24,
      bumpMap: asphaltTexture,
      bumpScale: 0.035,
    });
    return {
      asphalt,
      concrete: new THREE.MeshStandardMaterial({ map: concreteTexture, roughness: 0.92, bumpMap: concreteTexture, bumpScale: 0.025 }),
      brick: new THREE.MeshStandardMaterial({ map: brickTexture, roughness: 0.93 }),
      stone: new THREE.MeshStandardMaterial({ color: COLORS.stone, roughness: 0.9 }),
    };
  }, []);
  const sky = useMemo(() => createSkyTexture(skyTop, skyMid, skyHorizon), [skyTop, skyMid, skyHorizon]);

  return (
    <>
      <color attach="background" args={[COLORS.skyHorizon]} />
      <fog attach="fog" args={[COLORS.fog, DAY_LIGHT.fogNear, DAY_LIGHT.fogFar]} />
      <mesh position={[0, 14, -34]}>
        <planeGeometry args={[90, 42]} />
        <meshBasicMaterial map={sky} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={sunPosition}>
        <sphereGeometry args={[sunScale, 24, 18]} />
        <meshBasicMaterial color={COLORS.sun} toneMapped={false} />
      </mesh>
      <group position={[0, 16.1, -33]}>
        {([[-8.1, 0.0, 0], [-7.2, 0.18, 0], [-6.3, 0.02, 0], [4.3, 1.0, 0], [5.1, 1.2, 0], [5.9, 1.02, 0]] as Vec3[]).map((position, index) => (
          <mesh key={`sky-cloud-${index}`} position={position} scale={index < 3 ? [1.0, 0.32, 0.25] : [0.78, 0.27, 0.22]}>
            <sphereGeometry args={[1, 12, 8]} />
            <meshBasicMaterial color="#FFFFFF" transparent opacity={0.54} depthWrite={false} />
          </mesh>
        ))}
      </group>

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

      {[-11.8, 11.8].map((x, index) => (
        <group key={`street-side-building-${index}`}>
          <Box position={[x, 4.7 + index * 0.6, -12]} size={[7.2, 9.4 + index * 1.2, 1.5]} material={materials.brick} />
          <Box position={[x, 9.5 + index * 1.2, -11.0]} size={[7.6, 0.28, 1.8]} material={materials.stone} />
        </group>
      ))}

      {[-1.8, 4.2, 10.2].map((z, index) => (
        <group key={`road-marking-${index}`}>
          <mesh position={[0, -0.065, z]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[0.16, 2.0]} />
            <meshBasicMaterial color="#D9D7CB" transparent opacity={0.62} />
          </mesh>
        </group>
      ))}

      {includeStore && <StoreFront />}

      {includeProps && (
        <>
          <group position={[-6.25, 0, -8.25]}>
            <Box position={[0, 0.34, 0]} size={[0.78, 0.68, 0.62]} color="#9A6A43" />
            <Box position={[0, 0.70, 0]} size={[0.78, 0.055, 0.62]} color="#C18B61" />
            <Box position={[0.08, 1.03, -0.02]} size={[0.66, 0.58, 0.55]} color="#B88A57" />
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
          <group position={[-4.2, 0, -3.7]}>
            <Box position={[0, 0.68, 0]} size={[2.65, 0.72, 1.35]} color="#687277" />
            <Box position={[0.02, 1.2, -0.02]} size={[1.62, 0.62, 1.1]} color="#4D626B" />
            <Box position={[0.02, 1.22, 0.55]} size={[1.4, 0.40, 0.035]} color="#B8CDD4" castShadow={false} />
            {[-0.85, 0.85].map((x, index) => [-0.48, 0.48].map((z, wheelIndex) => (
              <mesh key={`car-wheel-${index}-${wheelIndex}`} position={[x, 0.36, z]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.30, 0.30, 0.18, 20]} />
                <meshStandardMaterial color="#202328" roughness={0.95} />
              </mesh>
            )))}
          </group>
          <group position={[6.7, 0, -1.7]}>
            <mesh position={[0, 3.2, 0]}>
              <cylinderGeometry args={[0.075, 0.12, 6.4, 12]} />
              <meshStandardMaterial color={COLORS.iron} metalness={0.55} roughness={0.55} />
            </mesh>
            <Box position={[-0.36, 6.05, 0]} size={[0.85, 0.12, 0.12]} color={COLORS.iron} />
            <Box position={[-0.76, 5.82, 0]} size={[0.62, 0.36, 0.48]} color={COLORS.iron} />
            <mesh position={[-0.76, 5.60, 0]}>
              <sphereGeometry args={[0.17, 16, 12]} />
              <meshBasicMaterial color="#FFE0A7" toneMapped={false} />
            </mesh>
          </group>
        </>
      )}
    </>
  );
};

export const ShopInteriorRoom: React.FC = () => (
  <>
    <Box position={[0, 4.5, -11]} size={[18, 9, 0.8]} color="#675044" />
    <Box position={[0, 8.7, -5.5]} size={[18, 0.35, 11]} color="#8C7560" />
    <mesh position={[0, -0.07, -5.5]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[18, 13]} />
      <meshStandardMaterial color="#8B7968" roughness={0.78} />
    </mesh>
    {[-5.7, -1.6, 2.6, 6.1].map((x, index) => (
      <group key={`interior-rack-${index}`}>
        <Box position={[x, 2.1, -10.25]} size={[3.5, 0.12, 0.6]} color="#875B3D" />
        <Box position={[x, 3.0, -10.25]} size={[3.5, 0.12, 0.6]} color="#875B3D" />
        <Box position={[x, 3.9, -10.25]} size={[3.5, 0.12, 0.6]} color="#875B3D" />
        <Box position={[x - 1.62, 3.0, -10.25]} size={[0.10, 2.1, 0.5]} color="#B28A5E" />
        <Box position={[x + 1.62, 3.0, -10.25]} size={[0.10, 2.1, 0.5]} color="#B28A5E" />
        {Array.from({ length: 4 }, (_, itemIndex) => (
          <Box
            key={`interior-item-${index}-${itemIndex}`}
            position={[x - 1.18 + itemIndex * 0.76, 2.38 + (itemIndex % 2) * 0.89, -9.88]}
            size={[0.40, 0.48 + (itemIndex % 3) * 0.12, 0.36]}
            color={['#D45B43', '#E6C45C', '#4E9B83', '#5478B7'][(itemIndex + index) % 4] ?? '#D45B43'}
          />
        ))}
      </group>
    ))}
    <Box position={[0.2, 1.0, -4.7]} size={[5.7, 1.1, 1.25]} color="#65432F" />
    <Box position={[0.2, 1.6, -4.7]} size={[5.8, 0.13, 1.3]} color="#C08B55" />
    <Box position={[-6.0, 4.8, -6.7]} size={[0.16, 0.16, 0.16]} color="#FFE3BC" />
    <mesh position={[-6.0, 4.8, -6.7]}>
      <sphereGeometry args={[0.20, 12, 10]} />
      <meshBasicMaterial color="#FFE3BC" toneMapped={false} />
    </mesh>
  </>
);

export const RainCloud: React.FC<{
  position: Vec3;
  scale?: number;
  intensity?: number;
  color?: string;
}> = ({ position, scale = 1, intensity = 1, color = '#68717F' }) => (
  <group position={position} scale={scale}>
    <mesh position={[-0.58, 0, 0]}>
      <sphereGeometry args={[0.48, 16, 12]} />
      <meshStandardMaterial color={color} roughness={0.98} transparent opacity={0.94} />
    </mesh>
    <mesh position={[0, 0.20, 0]}>
      <sphereGeometry args={[0.68, 18, 14]} />
      <meshStandardMaterial color={color} roughness={0.98} transparent opacity={0.96} />
    </mesh>
    <mesh position={[0.65, 0.02, 0]}>
      <sphereGeometry args={[0.46, 16, 12]} />
      <meshStandardMaterial color={color} roughness={0.98} transparent opacity={0.94} />
    </mesh>
    {intensity > 1.25 && (
      <mesh position={[0.05, -0.38, 0.01]}>
        <sphereGeometry args={[0.48, 14, 10]} />
        <meshStandardMaterial color="#485362" roughness={1} transparent opacity={0.9} />
      </mesh>
    )}
  </group>
);

export const RainStreaks: React.FC<{
  frame: number;
  center: Vec3;
  count?: number;
  spreadX?: number;
  spreadZ?: number;
  speed?: number;
  length?: number;
  opacity?: number;
}> = ({
  frame,
  center,
  count = 36,
  spreadX = 3.2,
  spreadZ = 1.6,
  speed = 0.54,
  length = 0.34,
  opacity = 0.65,
}) => (
  <group>
    {Array.from({ length: count }, (_, index) => {
      const cycle = (frame * speed + index * 13.7) % 9.5;
      const x = center[0] + Math.sin(index * 17.13) * spreadX;
      const z = center[2] + Math.cos(index * 11.7) * spreadZ;
      const y = center[1] + 4.2 - cycle;
      return (
        <mesh key={`rain-streak-${index}`} position={[x, y, z]} rotation={[0.04, 0, -0.08]}>
          <boxGeometry args={[0.018, length, 0.018]} />
          <meshBasicMaterial color="#A9D5E8" transparent opacity={opacity} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

export const SingleRainDrop: React.FC<{
  frame: number;
  startFrame: number;
  from: Vec3;
  to: Vec3;
  durationFrames?: number;
}> = ({ frame, startFrame, from, to, durationFrames = 28 }) => {
  const local = frame - startFrame;
  if (local < 0 || local > durationFrames) return null;
  const t = clamp01(local / durationFrames);
  const y = from[1] + (to[1] - from[1]) * t;
  const x = from[0] + (to[0] - from[0]) * smooth(t);
  const z = from[2] + (to[2] - from[2]) * smooth(t);
  return (
    <mesh position={[x, y, z]} rotation={[0, 0, -0.12]}>
      <sphereGeometry args={[0.075, 12, 10]} />
      <meshPhysicalMaterial color="#A9E4F7" roughness={0.08} metalness={0.02} transparent opacity={0.95} />
    </mesh>
  );
};

export const StreetDust: React.FC<{ frame: number }> = ({ frame }) => (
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

export const VIDEO_FRAME_CENTER: Vec3 = [0, VIDEO.height / VIDEO.width, 0];
