import React from 'react';
import {
  AbsoluteFill,
  Audio,
  Composition,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { ThreeCanvas } from '@remotion/three';

import { Scene01 } from './scenes/Scene01';
import { Scene02 } from './scenes/Scene02';
import { Scene03 } from './scenes/Scene03';
import { Scene04 } from './scenes/Scene04';
import { Scene05 } from './scenes/Scene05';
import { Scene06 } from './scenes/Scene06';
import { Scene07 } from './scenes/Scene07';
import { COLORS, VIDEO } from './theme';
import {
  FPS,
  FULL_DURATION_FRAMES,
  SCENE_01,
  SCENE_02,
  SCENE_03,
  SCENE_04,
  SCENE_05,
  SCENE_06,
  SCENE_07,
} from './timing';

const FilmFrame: React.FC = () => {
  const frame = useCurrentFrame();
  let activeScene: React.ReactNode = null;

  if (frame < SCENE_01.endFrame) {
    activeScene = <Scene01 frame={frame - SCENE_01.startFrame} />;
  } else if (frame < SCENE_02.endFrame) {
    activeScene = <Scene02 frame={frame - SCENE_02.startFrame} />;
  } else if (frame < SCENE_03.endFrame) {
    activeScene = <Scene03 frame={frame - SCENE_03.startFrame} />;
  } else if (frame < SCENE_04.endFrame) {
    activeScene = <Scene04 frame={frame - SCENE_04.startFrame} />;
  } else if (frame < SCENE_05.endFrame) {
    activeScene = <Scene05 frame={frame - SCENE_05.startFrame} />;
  } else if (frame < SCENE_06.endFrame) {
    activeScene = <Scene06 frame={frame - SCENE_06.startFrame} />;
  } else {
    activeScene = <Scene07 frame={frame - SCENE_07.startFrame} />;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyHorizon }}>
      <ThreeCanvas
        width={VIDEO.width}
        height={VIDEO.height}
        dpr={1}
        gl={{ antialias: false, preserveDrawingBuffer: true }}
        camera={{ fov: 58, position: [0, 5, 14] }}
        shadows
      >
        {activeScene}
      </ThreeCanvas>
      <Audio src={staticFile('vo-rain-01.mp3')} volume={1} />
    </AbsoluteFill>
  );
};

import { DebugActor } from './DebugActor';

export const Root: React.FC = () => (
  <>
    <Composition
      id="RainFilm"
      component={FilmFrame}
      durationInFrames={FULL_DURATION_FRAMES}
      fps={FPS}
      width={VIDEO.width}
      height={VIDEO.height}
    />
    <Composition
      id="DebugActor"
      component={DebugActor}
      defaultProps={{ frame: 100 }}
      durationInFrames={150}
      fps={FPS}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  </>
);
