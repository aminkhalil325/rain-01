import React from 'react';
import { interpolate, spring } from 'remotion';

import { SCENE_04, FPS } from '../timing';
import {
  ActorCard,
  applyIndoorCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  IndoorLighting,
  RainCloud,
  RainStreaks,
  ShopInteriorRoom,
} from '../rainKit';
import type { Vec3 } from '../rainKit';
import { Box } from '../rainKit';

export const Scene04: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_04.durationFrames;
  const cameraFrom: Vec3 = [-4.1, 5.6, 8.6];
  const cameraTo: Vec3 = [-2.0, 4.75, 5.3];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);
  const stormStart = Math.round(4.5 * FPS);
  const stormGrow = frame < stormStart ? 0 : spring({
    frame: frame - stormStart,
    fps: FPS,
    config: { mass: 1.8, stiffness: 66, damping: 23 },
  });
  const stormScale = interpolate(stormGrow, [0, 1], [0.9, 1.95], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const rainCount = Math.floor(interpolate(frame, [stormStart, duration - 1], [10, 72], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const rainOpacity = interpolate(frame, [stormStart, duration - 1], [0.42, 0.82], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  applyIndoorCardLighting([-0.9, 1.35, -1.8]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0.1, 2.8, -5.2]}
        lookTo={[0.75, 2.6, -4.9]}
        fovFrom={51}
        fovTo={43}
      />
      <color attach="background" args={['#6E6258']} />
      <fog attach="fog" args={['#6E6258', 22, 48]} />
      <ShopInteriorRoom />
      <Box position={[0, 4.5, -12]} size={[18, 9, 0.45]} color="#6A4B3A" />
      <Box position={[-7.6, 3.7, -6.4]} size={[0.18, 7.4, 12]} color="#8D715B" />
      <Box position={[7.6, 3.7, -6.4]} size={[0.18, 7.4, 12]} color="#8D715B" />
      <IndoorLighting />

      <ContactShadow position={[-0.9, 0, -1.8]} scale={[1.2, 0.72, 1]} opacity={0.42} />
      <ActorCard
        id="lead_scene04"
        kind="lead"
        mood="denial"
        position={[-0.9, 0.03, -1.8]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.58}
        height={2.62}
        wet
        gestureStart={Math.round(1.8 * FPS)}
        weightShiftAt={54}
      />
      <ContactShadow position={[2.35, 0, -2.6]} scale={[1.05, 0.65, 1]} opacity={0.38} />
      <ActorCard
        id="clerk_scene04"
        kind="clerk"
        mood="sarcastic"
        position={[2.35, 0.03, -2.6]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.45}
        height={2.48}
        weightShiftAt={93}
      />
      <Box position={[2.2, 0.52, -0.75]} size={[4.3, 1.0, 1.1]} color="#684A36" />
      <Box position={[2.2, 1.08, -0.75]} size={[4.4, 0.12, 1.16]} color="#C08D5A" />
      <RainCloud
        position={[-0.86, 4.1, -1.82]}
        scale={stormScale}
        intensity={stormScale}
        color="#515C6A"
      />
      <RainStreaks
        frame={frame}
        center={[-0.9, 3.25, -1.85]}
        count={frame < stormStart ? 0 : rainCount}
        spreadX={1.65}
        spreadZ={1.05}
        speed={0.62}
        opacity={rainOpacity}
      />
    </>
  );
};
