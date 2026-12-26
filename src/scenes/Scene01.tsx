import React from 'react';

import { SCENE_01, FPS } from '../timing';
import {
  ActorCard,
  applyDayCardLighting,
  CameraRig,
  cameraPoint,
  ContactShadow,
  DayLighting,
  StreetDust,
  StreetWorld,
  smooth,
} from '../rainKit';
import type { Vec3 } from '../rainKit';
import { interpolate } from 'remotion';

export const Scene01: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_01.durationFrames;
  const cameraFrom: Vec3 = [-0.75, 6.6, 14.8];
  const cameraTo: Vec3 = [-0.35, 5.9, 11.7];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);

  const denialAt = Math.round(6.97 * FPS);
  const friendTenseAt = Math.round(4.12 * FPS);
  const leadMood = frame < denialAt ? 'neutral' : 'denial';
  const friendMood = frame < friendTenseAt ? 'worried' : frame < denialAt ? 'tense' : 'sarcastic';

  const pedestrianOneX = interpolate(frame, [0, duration - 1], [-5.5, -3.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: smooth,
  });
  const pedestrianTwoX = interpolate(frame, [0, duration - 1], [5.8, 4.0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: smooth,
  });

  applyDayCardLighting([-0.68, 1.35, 0.72]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0.05, 4.3, -3.3]}
        lookTo={[-0.1, 4.25, -2.1]}
        fovFrom={65}
        fovTo={58.5}
      />

      <StreetWorld includeStore includeProps />
      <DayLighting bloom={0.14} includeFloorReflection />

      <ContactShadow position={[-0.68, 0, 0.75]} scale={[1.18, 0.74, 1]} opacity={0.40} />
      <ActorCard
        id="lead_scene01"
        kind="lead"
        mood={leadMood}
        position={[-0.68, 0.03, 0.75]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.55}
        height={2.62}
        gestureStart={Math.round(7.08 * FPS)}
        weightShiftAt={62}
      />

      <ContactShadow position={[0.98, 0, 0.52]} scale={[1.08, 0.70, 1]} opacity={0.38} />
      <ActorCard
        id="friend_scene01"
        kind="friend"
        mood={friendMood}
        position={[0.98, 0.03, 0.52]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.42}
        height={2.50}
        weightShiftAt={136}
      />

      <ContactShadow position={[pedestrianOneX, 0, -5.1]} scale={[0.64, 0.44, 1]} opacity={0.23} />
      <ActorCard
        id="pedestrian_scene01_a"
        kind="pedestrian"
        mood="neutral"
        position={[pedestrianOneX, 0.02, -5.1]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.92}
        height={1.72}
        walking
        weightShiftAt={43}
      />
      <ContactShadow position={[pedestrianTwoX, 0, -6.8]} scale={[0.58, 0.40, 1]} opacity={0.20} />
      <ActorCard
        id="pedestrian_scene01_b"
        kind="woman"
        mood="neutral"
        position={[pedestrianTwoX, 0.02, -6.8]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={0.84}
        height={1.64}
        walking
        weightShiftAt={88}
      />

      <StreetDust frame={frame} />
    </>
  );
};
