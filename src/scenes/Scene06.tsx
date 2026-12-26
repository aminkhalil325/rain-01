import React from 'react';
import { interpolate, interpolateColors } from 'remotion';

import { SCENE_06 } from '../timing';
import {
  ActorCard,
  applyDayCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  DayLighting,
  RainCloud,
  RainStreaks,
  StreetDust,
  StreetWorld,
} from '../rainKit';
import type { Vec3 } from '../rainKit';

export const Scene06: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_06.durationFrames;
  const cameraFrom: Vec3 = [-0.9, 6.5, 14.8];
  const cameraTo: Vec3 = [-0.2, 5.0, 9.7];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);
  const rainFade = interpolate(frame, [106, 145, 171], [1, 0.42, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const cloudFade = interpolate(frame, [105, 158, 190], [1, 0.55, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const leadMood = frame < 18 ? 'tense' : 'truthful';
  const sunlight = interpolate(frame, [0, 105, 165, duration - 1], [2.2, 2.2, 3.7, 3.7], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const warm = interpolate(frame, [105, 168], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const skyTop = interpolateColors(warm, [0, 1], ['#2E62C2', '#3C79BE']);
  const skyMid = interpolateColors(warm, [0, 1], ['#86A9CF', '#B7D0E2']);
  const skyHorizon = interpolateColors(warm, [0, 1], ['#C6D9E6', '#F2D6A4']);

  applyDayCardLighting([-0.55, 1.35, 0.72], sunlight);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0.0, 3.8, -2.7]}
        lookTo={[0.0, 3.35, -0.15]}
        fovFrom={57}
        fovTo={49}
      />
      <StreetWorld includeStore includeProps skyTop={skyTop} skyMid={skyMid} skyHorizon={skyHorizon} sunPosition={[-5.0 - warm * 1.4, 17.3 - warm * 4.6, -31]} sunScale={1.35 + warm * 0.7} />
      <DayLighting bloom={0.14} includeFloorReflection sunIntensity={sunlight} />
      <ContactShadow position={[-0.55, 0, 0.72]} scale={[1.15, 0.70, 1]} opacity={0.38} />
      <ActorCard
        id="lead_scene06"
        kind="lead"
        mood={leadMood}
        position={[-0.55, 0.03, 0.72]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.52}
        height={2.58}
        weightShiftAt={63}
      />
      <ActorCard
        id="friend_scene06"
        kind="friend"
        mood="surprised"
        position={[2.2, 0.03, -1.75]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.03}
        height={2.0}
        weightShiftAt={91}
      />
      {cloudFade > 0.015 && (
        <RainCloud
          position={[-0.55, 4.12, 0.62]}
          scale={0.88 * cloudFade}
          intensity={0.8}
          color="#6A7482"
        />
      )}
      {rainFade > 0.015 && (
        <RainStreaks
          frame={frame}
          center={[-0.55, 3.0, 0.65]}
          count={Math.floor(48 * rainFade)}
          spreadX={1.5}
          spreadZ={1.0}
          speed={0.56}
          opacity={0.68 * rainFade}
        />
      )}
      <StreetDust frame={frame} />
    </>
  );
};
