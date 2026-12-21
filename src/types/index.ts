// ============================================
// ТИПЫ ДАННЫХ ДЛЯ ФИТНЕС-ПРИЛОЖЕНИЯ
// ============================================

// Целевые мышечные группы
export type TargetMuscle = 
  | 'chest' 
  | 'back' 
  | 'legs' 
  | 'shoulders' 
  | 'arms' 
  | 'core'
  | 'other'; // Для комплексных или неопределённых упражнений

// Детальные группы мышц
export type MuscleGroup = 
  | 'upper_chest' 
  | 'lower_chest' 
  | 'lats' 
  | 'traps' 
  | 'biceps' 
  | 'triceps' 
  | 'quads' 
  | 'hamstrings' 
  | 'calves' 
  | 'front_delts' 
  | 'side_delts' 
  | 'rear_delts' 
  | 'abs' 
  | 'obliques';

// Тип оборудования
export type Equipment = 
  | 'barbell' 
  | 'dumbbell' 
  | 'machine' 
  | 'cable' 
  | 'bodyweight';

// Биомеханика упражнения
export type Biomechanics = 'compound' | 'isolation';

// Паттерн движения
export type MovementPattern = 'push' | 'pull' | 'squat' | 'hinge' | 'carry';

// Упражнение
export interface Exercise {
  id?: number;
  name: string;
  targetMuscle: TargetMuscle;
  muscleGroup: string;
  equipment: Equipment;
  biomechanics: Biomechanics;
  movementPattern: MovementPattern;
  isCustom: boolean;
  createdAt: string;
  personalRecord?: number; // Текущий 1ПМ (для быстрого доступа)
}

// Правило прогрессии
export type ProgressionRule = 'linear' | 'custom' | 'from_1rm';

// Упражнение в тренировке
export interface WorkoutExercise {
  id?: number;
  exerciseId: number;
  sets: number;
  reps: number | { min: number; max: number };
  weight?: number;
  restTime: number; // в секундах
  progressionRule?: ProgressionRule;
  notes?: string;
  order: number;
}

// Тренировка (день)
export interface Workout {
  id?: number;
  name: string;
  exercises: WorkoutExercise[];
  order: number;
}

// Шаблон периодизации
export interface PeriodizationTemplate {
  id?: number;
  name: string;
  weeks: number;
  description?: string;
}

// Программа тренировок
export interface Program {
  id?: number;
  name: string;
  description?: string;
  order?: number; // Порядок отображения
  createdAt: string;
}

// Выполненный подход
export interface CompletedSet {
  setNumber: number;
  weight: number;
  reps: number;
  restTime: number;
  timestamp: string;
}

// Выполненное упражнение
export interface CompletedExercise {
  exerciseId: number;
  sets: CompletedSet[];
  wasReplaced: boolean;
  replacementFor?: number;
  wasSkipped?: boolean; // Упражнение было пропущено пользователем
}

// Самочувствие
export type Feeling = 'great' | 'good' | 'okay' | 'bad';

// Тренировочная сессия
export interface TrainingSession {
  id?: number;
  date: string;
  programId: number;
  workoutId: number;
  exercises: CompletedExercise[];
  totalVolume: number;
  duration: number;
  notes?: string;
  feeling?: Feeling;
  createdAt: string;
}
// Упражнение в шаблоне тренировки
export interface WorkoutExerciseTemplate {
  exerciseId: number;
  order: number;
  plannedSets: number;
  restTime?: number;
  oneRM?: number; // Личный рекорд (1ПМ) для этого упражнения
}

// Тренировка (шаблон, который пользователь создаёт)
export interface WorkoutTemplate {
  id?: number;
  name: string;
  exercises: WorkoutExerciseTemplate[];
  createdAt: string;
  lastCompletedAt?: string;
  programId?: number;
  order?: number; // Порядок внутри комплекса
}
// Комплекс (программа тренировок)
export interface Program {
  id?: number;
  name: string;
  description?: string;
  createdAt: string;
}
// Профиль пользователя
export interface UserProfile {
  id?: number;
  name: string;
  weight?: number; // текущий вес в кг
  height?: number; // рост в см
  createdAt: string;
  updatedAt: string;
}

// Запись веса (история изменений)
export interface WeightEntry {
  id?: number;
  weight: number;
  date: string;
  createdAt: string;
}

// Запись объёмов тела
export interface BodyMeasurement {
  id?: number;
  chest?: number; // грудь
  waist?: number; // талия
  hips?: number; // бёдра
  bicep?: number; // бицепс
  thigh?: number; // бедро
  date: string;
  createdAt: string;
}

// Запись личного рекорда (1ПМ)
export interface OneRMRecord {
  id?: number;
  exerciseId: number;
  weight: number; // Максимальный вес на 1 раз
  date: string;
  createdAt: string;
}

// Тип периодизации
export type PeriodizationMode = 
  | 'none'          // Без периодизации
  | 'linear'        // Линейная прогрессия
  | 'wave'          // Волновая (недельная)
  | 'block'         // Блочная (макроциклы)
  | 'percentage';   // Процентная от 1ПМ

// Тип блока в блочной периодизации
export type BlockType = 
  | 'hypertrophy'   // Гипертрофия (8-12 повт, 65-75%)
  | 'strength'      // Сила (4-6 повт, 80-85%)
  | 'peak'          // Пик/максимум (2-3 повт, 90%+)
  | 'deload';       // Разгрузка (50-60%)

// Тип недели в волновой периодизации
export type WeekType = 'light' | 'medium' | 'heavy' | 'deload';

export interface PeriodizationSettings {
  id?: number;
  mode: PeriodizationMode; // Активный режим (только один!)
  
  // Настройки для линейной
  progressionStep: number; // Шаг увеличения веса (кг)
  
  // Настройки для волновой
  currentWeekType: WeekType;
  waveStartDate: string;
  
  // Настройки для блочной
  currentBlock: BlockType;
  blockStartDate: string;
  
  // Настройки для процентной
  defaultPercentage: number;
}