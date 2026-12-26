import React from 'react';
import { interpolate } from 'remotion';

import { SCENE_07, FPS } from '../timing';
import {
  ActorCard,
  applyDayCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  DayLighting,
  RainCloud,
  SingleRainDrop,
  StreetDust,
  StreetWorld,
} from '../rainKit';
import type { Vec3 } from '../rainKit';

export const Scene07: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_07.durationFrames;
  const cameraFrom: Vec3 = [-0.6, 5.8, 12.8];
  const cameraTo: Vec3 = [-0.15, 4.75, 8.8];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);
  const surpriseAt = Math.round(3.27 * FPS);
  const mood = frame < surpriseAt + 4 ? 'denial' : 'surprised';
  const finalPush = interpolate(frame, [222, duration - 1], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });

  applyDayCardLighting([-0.55, 1.35, 0.72]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={[cameraTo[0] - finalPush * 0.25, cameraTo[1] - finalPush * 0.2, cameraTo[2] - finalPush * 0.55]}
        lookFrom={[0.0, 3.65, -2.2]}
        lookTo={[0.0, 3.05, 0.1]}
        fovFrom={54}
        fovTo={46}
      />
      <StreetWorld includeStore includeProps skyTop="#3C79BE" skyMid="#B7D0E2" skyHorizon="#F2D6A4" sunPosition={[-6.4, 12.7, -31]} sunScale={2.05} />
      <DayLighting bloom={0.14} includeFloorReflection />
      <ContactShadow position={[-0.55, 0, 0.72]} scale={[1.15, 0.70, 1]} opacity={0.38} />
      <ActorCard
        id="lead_scene07"
        kind="lead"
        mood={mood}
        position={[-0.55, 0.03, 0.72]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.58}
        height={2.62}
        gestureStart={Math.round(0.9 * FPS)}
        weightShiftAt={67}
      />
      {frame >= Math.round(3.25 * FPS) && (
        <RainCloud
          position={[-0.55, 4.14, 0.65]}
          scale={0.42}
          intensity={0.7}
          color="#77818E"
        />
      )}
      <SingleRainDrop
        frame={frame}
        startFrame={Math.round(4.03 * FPS)}
        from={[-0.55, 4.05, 0.65]}
        to={[-0.52, 2.72, 0.72]}
        durationFrames={31}
      />
      <StreetDust frame={frame} />
    </>
  );
};
