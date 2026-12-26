import React from 'react';

import { SCENE_05 } from '../timing';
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
import type { ActorKind, Vec3 } from '../rainKit';

const CROWD: ReadonlyArray<{
  id: string;
  kind: ActorKind;
  position: Vec3;
  scale: number;
  mood: 'tense' | 'worried' | 'panic' | 'sarcastic';
}> = [
  { id: 'crowd_a', kind: 'woman', position: [-5.2, 0.02, -2.0], scale: 0.82, mood: 'tense' },
  { id: 'crowd_b', kind: 'elder', position: [-3.15, 0.02, -4.1], scale: 0.78, mood: 'worried' },
  { id: 'crowd_c', kind: 'friend', position: [-1.25, 0.02, -1.75], scale: 0.92, mood: 'sarcastic' },
  { id: 'crowd_d', kind: 'clerk', position: [1.55, 0.02, -3.7], scale: 0.86, mood: 'panic' },
  { id: 'crowd_e', kind: 'pedestrian', position: [3.75, 0.02, -1.85], scale: 0.9, mood: 'tense' },
  { id: 'crowd_f', kind: 'woman', position: [5.65, 0.02, -4.25], scale: 0.76, mood: 'worried' },
];

export const Scene05: React.FC<{ frame: number }> = ({ frame }) => {
  const duration = SCENE_05.durationFrames;
  const cameraFrom: Vec3 = [0.2, 10.4, 24.0];
  const cameraTo: Vec3 = [-0.25, 9.1, 20.2];
  const cameraPosition = cameraPoint(frame, duration, cameraFrom, cameraTo);

  applyDayCardLighting([-0.2, 1.35, -1.2]);

  return (
    <>
      <CameraRig
        frame={frame}
        duration={duration}
        from={cameraFrom}
        to={cameraTo}
        lookFrom={[0, 4.1, -4.6]}
        lookTo={[0, 3.8, -3.1]}
        fovFrom={68}
        fovTo={62}
      />
      <StreetWorld includeStore={false} includeProps />
      <DayLighting bloom={0.14} includeFloorReflection />

      {CROWD.map((actor, index) => {
        const [x, y, z] = actor.position;
        const actorHeight = 2.34 * actor.scale;
        return (
          <group key={actor.id}>
            <ContactShadow position={[x, 0, z]} scale={[0.78 * actor.scale, 0.52 * actor.scale, 1]} opacity={0.30} />
            <ActorCard
              id={`${actor.id}_scene05`}
              kind={actor.kind}
              mood={actor.mood}
              position={[x, y, z]}
              frame={frame}
              cameraPosition={cameraPosition}
              width={1.26 * actor.scale}
              height={actorHeight}
              walking={index % 3 === 0}
              weightShiftAt={42 + index * 5}
            />
            <RainCloud
              position={[x, 3.95 * actor.scale, z]}
              scale={0.62 * actor.scale}
              intensity={1.1}
              color={index % 2 === 0 ? '#677281' : '#596474'}
            />
            <RainStreaks
              frame={frame + index * 7}
              center={[x, 2.9 * actor.scale, z]}
              count={7}
              spreadX={0.72 * actor.scale}
              spreadZ={0.52}
              speed={0.52}
              length={0.25}
              opacity={0.48}
            />
          </group>
        );
      })}

      <ContactShadow position={[0.05, 0, 0.72]} scale={[1.15, 0.70, 1]} opacity={0.38} />
      <ActorCard
        id="lead_scene05"
        kind="lead"
        mood="surprised"
        position={[0.05, 0.03, 0.72]}
        frame={frame}
        cameraPosition={cameraPosition}
        width={1.55}
        height={2.62}
        weightShiftAt={72}
      />
      <RainCloud position={[0.05, 4.2, 0.62]} scale={0.82} intensity={1.2} color="#5D6878" />
      <RainStreaks frame={frame} center={[0.05, 3.2, 0.62]} count={12} spreadX={1.0} spreadZ={0.75} speed={0.54} />
      <StreetDust frame={frame} />
    </>
  );
};
