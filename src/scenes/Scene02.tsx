import React from 'react';
import { spring } from 'remotion';

import { SCENE_02, FPS } from '../timing';
import {
  ActorCard,
  applyDayCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  DayLighting,
  RainCloud,
  RainStreaks,
  SingleRainDrop,
  StreetDust,
  StreetWorld,
} from '../rainKit';
import type { Vec3 } from '../rainKit';

export const Scene02: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_02.durationFrames;
  const cameraFrom: Vec3 = [-0.7, 5.8, 12.0];
  const cameraTo: Vec3 = [-0.25, 5.0, 8.9];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);
  const cloudStart = Math.round(0.62 * FPS);
  const cloudScale = frame < cloudStart ? 0 : spring({
    frame: frame - cloudStart,
    fps: FPS,
    config: { mass: 1.2, stiffness: 72, damping: 25 },
  });
  const rainStart = Math.round(2.72 * FPS);
  const leadMood = frame < rainStart ? 'tense' : 'surprised';

  applyDayCardLighting([-0.68, 1.3, 0.75]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0.0, 3.8, -2.5]}
        lookTo={[-0.1, 4.35, -0.2]}
        fovFrom={54}
        fovTo={47}
      />
      <StreetWorld includeStore includeProps />
      <DayLighting bloom={0.14} includeFloorReflection />
      <ContactShadow position={[-0.68, 0, 0.75]} scale={[1.15, 0.70, 1]} opacity={0.38} />
      <ActorCard
        id="lead_scene02"
        kind="lead"
        mood={leadMood}
        position={[-0.68, 0.03, 0.75]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.52}
        height={2.58}
        weightShiftAt={49}
      />
      <ActorCard
        id="friend_scene02"
        kind="friend"
        mood="worried"
        position={[0.95, 0.03, 0.55]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.34}
        height={2.42}
        weightShiftAt={74}
      />
      {frame >= cloudStart && (
        <RainCloud
          position={[-0.62, 4.15, 0.55]}
          scale={0.34 + Math.min(0.55, cloudScale * 0.25)}
          intensity={0.75}
          color="#7A8492"
        />
      )}
      {frame >= cloudStart + 8 && (
        <RainStreaks
          frame={frame}
          center={[-0.62, 3.05, 0.58]}
          count={26}
          spreadX={0.52}
          spreadZ={0.34}
          speed={0.62}
          length={0.30}
          opacity={0.72}
        />
      )}
      <SingleRainDrop
        frame={frame}
        startFrame={rainStart}
        from={[-0.62, 3.55, 0.60]}
        to={[-0.58, 2.55, 0.70]}
        durationFrames={26}
      />
      <StreetDust frame={frame} />
    </>
  );
};
