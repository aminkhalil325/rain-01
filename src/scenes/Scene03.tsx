import React from 'react';
import { interpolate } from 'remotion';

import { SCENE_03 } from '../timing';
import {
  ActorCard,
  applyDayCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  DayLighting,
  RainCloud,
  RainStreaks,
  StreetWorld,
  smooth,
} from '../rainKit';
import type { Vec3 } from '../rainKit';

export const Scene03: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_03.durationFrames;
  const cameraFrom: Vec3 = [-3.2, 5.5, 13.5];
  const cameraTo: Vec3 = [-1.6, 4.7, 8.4];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);
  const travel = smooth(interpolate(frame, [5, duration - 9], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }));
  const runX = interpolate(travel, [0, 1], [-0.55, 4.75]);
  const runZ = interpolate(travel, [0, 1], [0.8, -10.35]);
  const cloudX = interpolate(travel, [0, 1], [-0.75, 4.35]);
  const cloudZ = interpolate(travel, [0, 1], [0.45, -9.85]);

  applyDayCardLighting([runX, 1.3, runZ]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0.2, 3.45, -3.1]}
        lookTo={[3.8, 3.1, -7.2]}
        fovFrom={56}
        fovTo={49}
      />
      <StreetWorld includeStore includeProps />
      <DayLighting bloom={0.14} includeFloorReflection />
      <ContactShadow position={[runX, 0, runZ]} scale={[1.05, 0.68, 1]} opacity={0.36} />
      <ActorCard
        id="lead_scene03"
        kind="lead"
        mood="panic"
        position={[runX, 0.03, runZ]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.52}
        height={2.58}
        running
        wet
        weightShiftAt={20}
      />
      <ActorCard
        id="friend_scene03"
        kind="friend"
        mood="worried"
        position={[-2.3, 0.03, 0.15]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.12}
        height={2.16}
        weightShiftAt={31}
      />
      <RainCloud
        position={[cloudX, 4.15, cloudZ]}
        scale={0.72}
        intensity={1.15}
        color="#697482"
      />
      <RainStreaks
        frame={frame}
        center={[runX, 3.1, runZ]}
        count={14}
        spreadX={1.25}
        spreadZ={0.9}
        speed={0.48}
        opacity={0.48}
      />
    </>
  );
};
