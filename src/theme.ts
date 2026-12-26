export const VIDEO = {
  width: 1080,
  height: 1920,
  fps: 30,
} as const;

// Day palette follows the worked film's locked daylight palette.
export const COLORS = {
  skyTop: '#2E62C2',
  skyHorizon: '#D8E6F0',
  fog: '#C4D4E0',
  sun: '#FFF0D2',
  hemisphereTop: '#8C9CFF',
  hemisphereBottom: '#6A5A8C',
  ambient: '#DCDCFF',
  contactShadow: '#1A0E38',
  outline: '#160C0E',
  skin: '#FCF9F4',
  asphalt: '#454951',
  concrete: '#A6A29C',
  brick: '#986D5B',
  stone: '#C2B4A0',
  iron: '#30343B',
  glass: '#263D4C',
  leadJacket: '#28666B',
  leadAccent: '#D99A42',
  leadTrousers: '#343B49',
  friendJacket: '#A54F43',
  friendAccent: '#D6B36D',
  friendTrousers: '#343744',
} as const;

export const DAY_LIGHT = {
  sunIntensity: 3.7,
  hemisphereIntensity: 1.0,
  ambientIntensity: 0.5,
  characterLevel: 1.3,
  exposure: 1.06,
  bloom: 0.14,
  fogNear: 34,
  fogFar: 92,
} as const;
