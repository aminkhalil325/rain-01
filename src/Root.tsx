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
import { COLORS, VIDEO } from './theme';
import { FPS, SCENE_01_DURATION_FRAMES } from './timing';

const RainFilmScene01: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.skyHorizon }}>
      <ThreeCanvas
        width={VIDEO.width}
        height={VIDEO.height}
        dpr={1}
        gl={{ antialias: false, preserveDrawingBuffer: true }}
        camera={{ fov: 45, position: [0, 4, 17] }}
        shadows
      >
        <Scene01 frame={frame} />
      </ThreeCanvas>

      <Audio src={staticFile('vo-rain-01.mp3')} volume={1} />
    </AbsoluteFill>
  );
};

export const Root: React.FC = () => (
  <Composition
    id="RainFilm-Scene01"
    component={RainFilmScene01}
    durationInFrames={SCENE_01_DURATION_FRAMES}
    fps={FPS}
    width={VIDEO.width}
    height={VIDEO.height}
  />
);
