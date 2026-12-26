import { AbsoluteFill, Audio, staticFile, useCurrentFrame, interpolate } from "remotion";

export const Test: React.FC = () => {
  const frame = useCurrentFrame();
  const y = interpolate(frame, [0, 60], [200, 0], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ backgroundColor: "#0b1020" }}>
      <Audio src={staticFile("vo-rain-01.mp3")} />
      <div
        style={{
          position: "absolute",
          top: 400 + y,
          width: "100%",
          textAlign: "center",
          color: "#FBF7EE",
          fontFamily: "sans-serif",
          fontSize: 96,
          fontWeight: 700,
        }}
      >
        RAIN 01
      </div>
    </AbsoluteFill>
  );
};
