import { VIDEO } from './theme';

export const FPS = VIDEO.fps;
export const VOICEOVER_DURATION_SECONDS = 48.3;

export const secondsToFrames = (seconds: number): number => Math.round(seconds * FPS);

export type VoiceLine = {
  index: number;
  startSeconds: number;
  endSeconds: number;
  text: string;
};

// Voice-over line boundaries supplied for the current recording.
// Word-level synchronization still needs to be checked against the final MP3 waveform.
export const VOICEOVER_LINES: readonly VoiceLine[] = [
  { index: 1, startSeconds: 0.00, endSeconds: 4.12, text: 'تخيل لو المطر مبينزلش غير على الناس اللي بتكدب...' },
  { index: 2, startSeconds: 4.12, endSeconds: 6.97, text: 'في الأول، الموضوع كان عادي جدًا.' },
  { index: 3, startSeconds: 6.97, endSeconds: 9.83, text: 'واحد بيقول لصاحبه: أنا مش متأخر!' },
  { index: 4, startSeconds: 9.83, endSeconds: 14.78, text: 'وفجأة... سحابة صغيرة ظهرت فوق دماغه، وبدأت تمطر عليه هو بس!' },
  { index: 5, startSeconds: 14.78, endSeconds: 18.48, text: 'حاول يستخبى في محل... لكن السحابة دخلت وراه!' },
  { index: 6, startSeconds: 18.48, endSeconds: 23.02, text: 'قال لصاحب المحل: لا يا عم، أنا مش مبلول خالص!' },
  { index: 7, startSeconds: 23.02, endSeconds: 25.03, text: 'وفجأة... السحابة قلبت عاصفة!' },
  { index: 8, startSeconds: 25.03, endSeconds: 30.41, text: 'ولما خرج الشارع، اكتشف إن كل كداب حواليه عنده سحابة خاصة بيه!' },
  { index: 9, startSeconds: 30.41, endSeconds: 34.10, text: 'قرر إنه يبطل كدب... وقال الحقيقة لأول مرة.' },
  { index: 10, startSeconds: 34.10, endSeconds: 36.12, text: 'المطر وقف، والشمس طلعت...' },
  { index: 11, startSeconds: 36.12, endSeconds: 38.14, text: 'افتكر إنه أخيرًا نجا.' },
  { index: 12, startSeconds: 38.14, endSeconds: 41.41, text: 'وبكل ثقة قال: أنا عمري ما كدبت!' },
  { index: 13, startSeconds: 41.41, endSeconds: 42.17, text: 'وفجأة...' },
  { index: 14, startSeconds: 42.17, endSeconds: 45.02, text: 'نقطة مطر واحدة نزلت على دماغه.' },
  { index: 15, startSeconds: 45.02, endSeconds: 48.30, text: 'واضح إن السحابة لسه فاكرة كل حاجة!' },
];

export type SceneTiming = {
  startSeconds: number;
  endSeconds: number;
  startFrame: number;
  endFrame: number;
  durationFrames: number;
};

const makeSceneTiming = (startSeconds: number, endSeconds: number): SceneTiming => {
  const startFrame = secondsToFrames(startSeconds);
  const endFrame = secondsToFrames(endSeconds);
  return {
    startSeconds,
    endSeconds,
    startFrame,
    endFrame,
    durationFrames: endFrame - startFrame,
  };
};

export const SCENE_01 = makeSceneTiming(0, 9.83);
export const SCENE_02 = makeSceneTiming(9.83, 14.78);
export const SCENE_03 = makeSceneTiming(14.78, 18.48);
export const SCENE_04 = makeSceneTiming(18.48, 25.03);
export const SCENE_05 = makeSceneTiming(25.03, 30.41);
export const SCENE_06 = makeSceneTiming(30.41, 38.14);
export const SCENE_07 = makeSceneTiming(38.14, 48.30);

export const SCENE_01_DURATION_FRAMES = SCENE_01.durationFrames;
export const FULL_DURATION_FRAMES = SCENE_07.endFrame;
export const FULL_VOICE_DURATION_FRAMES = secondsToFrames(VOICEOVER_DURATION_SECONDS);
