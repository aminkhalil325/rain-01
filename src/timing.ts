import { VIDEO } from './theme';

export const FPS = VIDEO.fps;
export const VOICEOVER_DURATION_SECONDS = 48.3;

export const secondsToFrames = (seconds: number): number =>
  Math.round(seconds * FPS);

export type VoiceLine = {
  index: number;
  startSeconds: number;
  endSeconds: number;
  text: string;
};

// Provisional line timing. Final word-level timing must be checked against the real MP3.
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

export const SCENE_01 = {
  startSeconds: 0,
  endSeconds: 9.83,
  firstLine: 1,
  lastLine: 3,
} as const;

export const SCENE_01_DURATION_FRAMES = secondsToFrames(
  SCENE_01.endSeconds - SCENE_01.startSeconds,
);

export const FULL_VOICE_DURATION_FRAMES = secondsToFrames(
  VOICEOVER_DURATION_SECONDS,
);
