import React from 'react';
import { ThreeCanvas } from '@remotion/three';
import { useThree } from '@react-three/fiber';
import { AbsoluteFill } from 'remotion';
import { ActorCard, applyDayCardLighting, VIDEO_FRAME_CENTER } from './rainKit';
import { VIDEO } from './theme';

const Cam: React.FC = () => {
  const { camera } = useThree();
  camera.position.set(0, 2.6, 7.5);
  camera.lookAt(0, 1.6, 0);
  (camera as any).fov = 45;
  (camera as any).updateProjectionMatrix();
  return null;
};

export const DebugActor: React.FC<{ frame: number }> = ({ frame }) => {
  applyDayCardLighting([0, 1.35, 0.72]);
  return (
    <AbsoluteFill style={{ backgroundColor: '#8A8FA8' }}>
      <ThreeCanvas width={VIDEO.width} height={VIDEO.height} camera={{ fov: 45, position: [0, 2.6, 7.5] }} shadows>
        <Cam />
        <hemisphereLight args={['#8C98FF', '#6A588C', 1.0]} />
        <directionalLight position={[-0.38, 0.82, 0.43]} intensity={2.35} />
        <ActorCard id="dbg" kind="lead" mood="denial" position={[0, 0.03, 0]} frame={frame} cameraPosition={VIDEO_FRAME_CENTER} width={1.58} height={2.62} gestureStart={27} weightShiftAt={67} />
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
