// src/utils/workoutPhotos.ts
import programPhoto from '../data/fivedaysplit.png';

// CSS-градиенты для тренировок (работают без интернета)
export const WORKOUT_GRADIENTS = [
  'linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #2d5a87 70%, #1a2332 100%)',
  'linear-gradient(135deg, #0a1f15 0%, #1a3d2e 40%, #2d6b4f 70%, #0d1a12 100%)',
  'linear-gradient(135deg, #1a0a0a 0%, #3d1a1a 40%, #6b2d2d 70%, #1a0d0d 100%)',
  'linear-gradient(135deg, #1a0f2e 0%, #2d1a4d 40%, #4d2d7a 70%, #150d24 100%)',
  'linear-gradient(135deg, #1f1205 0%, #3d2410 40%, #6b3f1d 70%, #1a0f05 100%)',
  'linear-gradient(135deg, #0a0e1a 0%, #1a2035 40%, #2d3a5c 70%, #0d1117 100%)',
  'linear-gradient(135deg, #051a1a 0%, #0a3333 40%, #1d5c5c 70%, #051414 100%)',
  'linear-gradient(135deg, #1a1205 0%, #332410 40%, #5c3f1d 70%, #140d05 100%)',
  'linear-gradient(135deg, #0f1115 0%, #1e2229 40%, #3a4250 70%, #0d0f12 100%)',
  'linear-gradient(135deg, #1a0505 0%, #3d0a0a 40%, #6b1515 70%, #140505 100%)'
];

// SVG-текстура (шум) поверх градиента
export const TEXTURE_SVG = `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.08'/%3E%3C/svg%3E")`;

// Градиент для тренировки (по индексу)
export const getWorkoutGradient = (index: number): string => {
  return WORKOUT_GRADIENTS[index % WORKOUT_GRADIENTS.length];
};

// Фото для программы (пока одно, позже можно маппинг по id)
export const getProgramPhoto = (): string => {
  return programPhoto;
};

// Мягкие градиенты для карточек тренировок (внутри комплекса)
export const WORKOUT_CARD_GRADIENTS = [
  'linear-gradient(135deg, rgba(30, 58, 95, 0.15) 0%, rgba(45, 90, 135, 0.05) 100%)',
  'linear-gradient(135deg, rgba(26, 61, 46, 0.15) 0%, rgba(45, 107, 79, 0.05) 100%)',
  'linear-gradient(135deg, rgba(61, 26, 26, 0.15) 0%, rgba(107, 45, 45, 0.05) 100%)',
  'linear-gradient(135deg, rgba(45, 26, 77, 0.15) 0%, rgba(77, 45, 122, 0.05) 100%)',
  'linear-gradient(135deg, rgba(61, 36, 16, 0.15) 0%, rgba(107, 63, 29, 0.05) 100%)',
  'linear-gradient(135deg, rgba(10, 14, 26, 0.15) 0%, rgba(45, 58, 92, 0.05) 100%)',
  'linear-gradient(135deg, rgba(5, 26, 26, 0.15) 0%, rgba(29, 92, 92, 0.05) 100%)',
  'linear-gradient(135deg, rgba(26, 18, 5, 0.15) 0%, rgba(92, 63, 29, 0.05) 100%)',
  'linear-gradient(135deg, rgba(15, 17, 21, 0.15) 0%, rgba(58, 66, 80, 0.05) 100%)',
  'linear-gradient(135deg, rgba(26, 5, 5, 0.15) 0%, rgba(107, 21, 21, 0.05) 100%)'
];

// Цветные полоски слева (для акцента)
export const WORKOUT_CARD_ACCENTS = [
  '#1e3a5f', '#1a3d2e', '#3d1a1a', '#2d1a4d', '#3d2410',
  '#1a2035', '#0a3333', '#332410', '#1e2229', '#3d0a0a'
];

export const getWorkoutCardGradient = (index: number): string => {
  return WORKOUT_CARD_GRADIENTS[index % WORKOUT_CARD_GRADIENTS.length];
};

export const getWorkoutCardAccent = (index: number): string => {
  return WORKOUT_CARD_ACCENTS[index % WORKOUT_CARD_ACCENTS.length];
};