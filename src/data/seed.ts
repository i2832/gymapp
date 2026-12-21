import type { Exercise } from '../types';

export const initialExercises: Omit<Exercise, 'id' | 'createdAt'>[] = [
  { name: 'Жим штанги лёжа', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим гантелей на наклонной скамье', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим штанги на наклонной скамье', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим в машине Смита на наклонной скамье', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'machine', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Сведение рук сидя', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Разводка гантелей стоя', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Рычажный жим сидя от себя', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'machine', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Кроссовер', targetMuscle: 'chest', muscleGroup: 'lower_chest', equipment: 'cable', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Жим штанги узким хватом', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Пулловер', targetMuscle: 'chest', muscleGroup: 'upper_chest', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Становая тяга', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'hinge', isCustom: false },
  { name: 'Тяга штанги в наклоне', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Подтягивания', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'bodyweight', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Тяга верхнего блока к груди', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'cable', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Тяга верхнего блока за голову', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'cable', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Тяга нижнего блока к поясу', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'cable', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Тяга гантели в наклоне', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Рычажная тяга', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'machine', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Тяга Т-грифа', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Шраги со штангой стоя', targetMuscle: 'back', muscleGroup: 'traps', equipment: 'barbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Гиперэкстензия', targetMuscle: 'back', muscleGroup: 'lats', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'hinge', isCustom: false },
  { name: 'Приседания со штангой', targetMuscle: 'legs', muscleGroup: 'quads', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'squat', isCustom: false },
  { name: 'Жим ногами лёжа', targetMuscle: 'legs', muscleGroup: 'quads', equipment: 'machine', biomechanics: 'compound', movementPattern: 'squat', isCustom: false },
  { name: 'Разгибание ног сидя', targetMuscle: 'legs', muscleGroup: 'quads', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Сгибание ног сидя', targetMuscle: 'legs', muscleGroup: 'hamstrings', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Выпады с гантелями', targetMuscle: 'legs', muscleGroup: 'quads', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'squat', isCustom: false },
  { name: 'Приседания в широкой стойке', targetMuscle: 'legs', muscleGroup: 'quads', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'squat', isCustom: false },
  { name: 'Румынская тяга', targetMuscle: 'legs', muscleGroup: 'hamstrings', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'hinge', isCustom: false },
  { name: 'Отведение ноги на блоке', targetMuscle: 'legs', muscleGroup: 'glutes', equipment: 'cable', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Подъём на носки стоя', targetMuscle: 'legs', muscleGroup: 'calves', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Подъём на носки сидя', targetMuscle: 'legs', muscleGroup: 'calves', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Жим штанги стоя с груди', targetMuscle: 'shoulders', muscleGroup: 'front_delts', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим штанги стоя из-за головы', targetMuscle: 'shoulders', muscleGroup: 'front_delts', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим гантелей стоя', targetMuscle: 'shoulders', muscleGroup: 'front_delts', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим гантелей сидя', targetMuscle: 'shoulders', muscleGroup: 'front_delts', equipment: 'dumbbell', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Жим сидя в тренажёре', targetMuscle: 'shoulders', muscleGroup: 'front_delts', equipment: 'machine', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Махи гантелями в стороны', targetMuscle: 'shoulders', muscleGroup: 'side_delts', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Махи гантелями в наклоне', targetMuscle: 'shoulders', muscleGroup: 'rear_delts', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Разводка гантелей сидя', targetMuscle: 'shoulders', muscleGroup: 'side_delts', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Тяга штанги к подбородку', targetMuscle: 'shoulders', muscleGroup: 'side_delts', equipment: 'barbell', biomechanics: 'compound', movementPattern: 'pull', isCustom: false },
  { name: 'Шраги с гантелями стоя', targetMuscle: 'shoulders', muscleGroup: 'traps', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Подъём штанги на бицепс', targetMuscle: 'arms', muscleGroup: 'biceps', equipment: 'barbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Подъём гантелей на бицепс', targetMuscle: 'arms', muscleGroup: 'biceps', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Сгибание рук на блоке', targetMuscle: 'arms', muscleGroup: 'biceps', equipment: 'cable', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Молотки с гантелями', targetMuscle: 'arms', muscleGroup: 'biceps', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'pull', isCustom: false },
  { name: 'Французский жим', targetMuscle: 'arms', muscleGroup: 'triceps', equipment: 'barbell', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Французский жим с гантелью', targetMuscle: 'arms', muscleGroup: 'triceps', equipment: 'dumbbell', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Разгибание рук на блоке', targetMuscle: 'arms', muscleGroup: 'triceps', equipment: 'cable', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Отжимания на брусьях', targetMuscle: 'arms', muscleGroup: 'triceps', equipment: 'bodyweight', biomechanics: 'compound', movementPattern: 'push', isCustom: false },
  { name: 'Пресс на тренажёре', targetMuscle: 'core', muscleGroup: 'abs', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Скручивания лёжа', targetMuscle: 'core', muscleGroup: 'abs', equipment: 'bodyweight', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Обратные скручивания', targetMuscle: 'core', muscleGroup: 'abs', equipment: 'bodyweight', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Подъёмы ног сидя', targetMuscle: 'core', muscleGroup: 'abs', equipment: 'bodyweight', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
  { name: 'Наклоны в стороны на тренажёре', targetMuscle: 'core', muscleGroup: 'obliques', equipment: 'machine', biomechanics: 'isolation', movementPattern: 'push', isCustom: false },
];

export const readyPrograms = [
  {
    name: 'Комплекс №1 (полное тело)',
    description: 'Базовый комплекс на всё тело',
    workouts: [
      {
        name: 'Тренировка',
        exercises: [
          { name: 'Пресс на тренажёре', sets: 3, reps: 20 },
          { name: 'Сведение рук сидя', sets: 3, reps: 15 },
          { name: 'Тяга верхнего блока за голову', sets: 3, reps: 15 },
          { name: 'Тяга штанги к подбородку', sets: 3, reps: 15 },
          { name: 'Подъём гантелей на бицепс', sets: 3, reps: 15 },
          { name: 'Разгибание рук на блоке', sets: 3, reps: 15 },
          { name: 'Выпады с гантелями', sets: 3, reps: 15 },
          { name: 'Подъём на носки сидя', sets: 3, reps: 15 },
          { name: 'Наклоны в стороны на тренажёре', sets: 3, reps: 20 },
          { name: 'Скручивания лёжа', sets: 3, reps: 25 },
        ]
      }
    ]
  },
  {
    name: 'Раздельный комплекс (А/Б)',
    description: 'Чередование тренировок А и Б',
    workouts: [
      {
        name: 'Тренировка А',
        exercises: [
          { name: 'Пресс на тренажёре', sets: 3, reps: 25 },
          { name: 'Жим сидя в тренажёре', sets: 3, reps: 15 },
          { name: 'Сведение рук сидя', sets: 3, reps: 15 },
          { name: 'Пулловер', sets: 3, reps: 15 },
          { name: 'Тяга нижнего блока к поясу', sets: 3, reps: 15 },
          { name: 'Тяга верхнего блока к груди', sets: 3, reps: 15 },
          { name: 'Тяга гантели в наклоне', sets: 3, reps: 15 },
          { name: 'Разводка гантелей сидя', sets: 3, reps: 15 },
          { name: 'Выпады с гантелями', sets: 3, reps: 15 },
          { name: 'Скручивания лёжа', sets: 3, reps: 25 },
          { name: 'Подъёмы ног сидя', sets: 3, reps: 25 },
        ]
      },
      {
        name: 'Тренировка Б',
        exercises: [
          { name: 'Пресс на тренажёре', sets: 3, reps: 25 },
          { name: 'Разгибание ног сидя', sets: 3, reps: 20 },
          { name: 'Жим ногами лёжа', sets: 3, reps: 20 },
          { name: 'Сгибание ног сидя', sets: 3, reps: 20 },
          { name: 'Приседания в широкой стойке', sets: 3, reps: 20 },
          { name: 'Подъём на носки сидя', sets: 3, reps: 20 },
          { name: 'Наклоны в стороны на тренажёре', sets: 3, reps: 20 },
          { name: 'Гиперэкстензия', sets: 3, reps: 20 },
          { name: 'Разгибание рук на блоке', sets: 3, reps: 15 },
          { name: 'Отведение ноги на блоке', sets: 3, reps: 20 },
          { name: 'Скручивания лёжа', sets: 3, reps: 25 },
          { name: 'Подъёмы ног сидя', sets: 3, reps: 25 },
        ]
      }
    ]
  },
  {
    name: 'Комплекс №2 (2 дня)',
    description: 'Верх / Низ с гантелями и блоками',
    workouts: [
      {
        name: 'День 1 — Верх',
        exercises: [
          { name: 'Пресс на тренажёре', sets: 3, reps: 20 },
          { name: 'Сведение рук сидя', sets: 3, reps: 12 },
          { name: 'Жим сидя в тренажёре', sets: 3, reps: 12 },
          { name: 'Жим гантелей стоя', sets: 3, reps: 12 },
          { name: 'Тяга штанги к подбородку', sets: 3, reps: 12 },
          { name: 'Подъём гантелей на бицепс', sets: 3, reps: 12 },
          { name: 'Сгибание рук на блоке', sets: 3, reps: 12 },
          { name: 'Французский жим', sets: 3, reps: 12 },
          { name: 'Разгибание рук на блоке', sets: 3, reps: 12 },
          { name: 'Скручивания лёжа', sets: 3, reps: 20 },
        ]
      },
      {
        name: 'День 2 — Низ + Спина',
        exercises: [
          { name: 'Пресс на тренажёре', sets: 3, reps: 20 },
          { name: 'Жим ногами лёжа', sets: 3, reps: 12 },
          { name: 'Разгибание ног сидя', sets: 3, reps: 12 },
          { name: 'Сгибание ног сидя', sets: 3, reps: 12 },
          { name: 'Подъём на носки сидя', sets: 3, reps: 12 },
          { name: 'Тяга нижнего блока к поясу', sets: 3, reps: 12 },
          { name: 'Тяга верхнего блока за голову', sets: 3, reps: 12 },
          { name: 'Наклоны в стороны на тренажёре', sets: 3, reps: 20 },
          { name: 'Скручивания лёжа', sets: 3, reps: 20 },
        ]
      }
    ]
  },
  {
    name: 'Базовый комплекс (3 раза в неделю)',
    description: 'Классическая базовая программа со штангой',
    workouts: [
      {
        name: 'Базовая тренировка',
        exercises: [
          { name: 'Приседания со штангой', sets: 2, reps: 15 },
          { name: 'Жим штанги лёжа', sets: 2, reps: 15 },
          { name: 'Тяга штанги в наклоне', sets: 2, reps: 15 },
          { name: 'Жим штанги стоя из-за головы', sets: 2, reps: 15 },
          { name: 'Подъём штанги на бицепс', sets: 2, reps: 15 },
          { name: 'Отжимания на брусьях', sets: 2, reps: 15 },
          { name: 'Становая тяга', sets: 2, reps: 15 },
        ]
      }
    ]
  },
  {
    name: 'Трехдневный сплит',
    description: 'Пн-Ноги, Ср-Спина/Дельты, Пт-Грудь/Руки',
    workouts: [
      {
        name: 'Понедельник — Ноги',
        exercises: [
          { name: 'Приседания со штангой', sets: 4, reps: 10 },
          { name: 'Жим ногами лёжа', sets: 3, reps: 10 },
          { name: 'Разгибание ног сидя', sets: 3, reps: 15 },
          { name: 'Подъём на носки стоя', sets: 3, reps: 10 },
          { name: 'Подъём на носки сидя', sets: 3, reps: 10 },
        ]
      },
      {
        name: 'Среда — Спина и дельты',
        exercises: [
          { name: 'Подтягивания', sets: 4, reps: 9 },
          { name: 'Тяга штанги в наклоне', sets: 4, reps: 9 },
          { name: 'Рычажная тяга', sets: 3, reps: 9 },
          { name: 'Жим штанги стоя из-за головы', sets: 3, reps: 9 },
          { name: 'Тяга штанги к подбородку', sets: 3, reps: 9 },
          { name: 'Махи гантелями в стороны', sets: 3, reps: 9 },
        ]
      },
      {
        name: 'Пятница — Грудь и руки',
        exercises: [
          { name: 'Жим штанги на наклонной скамье', sets: 4, reps: 8 },
          { name: 'Жим гантелей на наклонной скамье', sets: 4, reps: 8 },
          { name: 'Отжимания на брусьях', sets: 4, reps: 8 },
          { name: 'Разгибание рук на блоке', sets: 3, reps: 10 },
          { name: 'Подъём штанги на бицепс', sets: 4, reps: 8 },
          { name: 'Молотки с гантелями', sets: 3, reps: 10 },
        ]
      }
    ]
  },
  {
    name: 'Четырехдневный сплит',
    description: 'Пн-Грудь, Вт-Спина, Чт-Плечи, Пт-Ноги',
    workouts: [
      {
        name: 'Понедельник — Грудь',
        exercises: [
          { name: 'Жим штанги на наклонной скамье', sets: 4, reps: 9 },
          { name: 'Жим гантелей на наклонной скамье', sets: 4, reps: 9 },
          { name: 'Жим в машине Смита на наклонной скамье', sets: 4, reps: 9 },
        ]
      },
      {
        name: 'Вторник — Спина',
        exercises: [
          { name: 'Становая тяга', sets: 4, reps: 8 },
          { name: 'Рычажная тяга', sets: 4, reps: 9 },
          { name: 'Тяга верхнего блока за голову', sets: 4, reps: 9 },
          { name: 'Тяга Т-грифа', sets: 4, reps: 9 },
        ]
      },
      {
        name: 'Четверг — Плечи',
        exercises: [
          { name: 'Жим штанги стоя из-за головы', sets: 4, reps: 9 },
          { name: 'Тяга штанги к подбородку', sets: 4, reps: 9 },
          { name: 'Махи гантелями в стороны', sets: 4, reps: 9 },
        ]
      },
      {
        name: 'Пятница — Ноги',
        exercises: [
          { name: 'Приседания со штангой', sets: 4, reps: 9 },
          { name: 'Жим ногами лёжа', sets: 4, reps: 9 },
          { name: 'Разгибание ног сидя', sets: 4, reps: 12 },
          { name: 'Подъём на носки стоя', sets: 4, reps: 17 },
          { name: 'Подъём на носки сидя', sets: 4, reps: 17 },
        ]
      }
    ]
  },
  {
    name: 'Пятидневный сплит',
    description: 'Спина, Грудь, Ноги, Плечи, Руки',
    workouts: [
      {
        name: 'Спина',
        exercises: [
          { name: 'Подтягивания', sets: 4, reps: 9 },
          { name: 'Тяга штанги в наклоне', sets: 4, reps: 9 },
          { name: 'Рычажная тяга', sets: 4, reps: 9 },
          { name: 'Шраги со штангой стоя', sets: 3, reps: 16 },
        ]
      },
      {
        name: 'Грудь',
        exercises: [
          { name: 'Жим штанги на наклонной скамье', sets: 4, reps: 9 },
          { name: 'Жим гантелей на наклонной скамье', sets: 4, reps: 9 },
          { name: 'Рычажный жим сидя от себя', sets: 4, reps: 9 },
          { name: 'Кроссовер', sets: 3, reps: 17 },
        ]
      },
      {
        name: 'Ноги',
        exercises: [
          { name: 'Приседания со штангой', sets: 4, reps: 9 },
          { name: 'Жим ногами лёжа', sets: 3, reps: 9 },
          { name: 'Разгибание ног сидя', sets: 3, reps: 12 },
          { name: 'Подъём на носки стоя', sets: 4, reps: 16 },
          { name: 'Подъём на носки сидя', sets: 3, reps: 16 },
        ]
      },
      {
        name: 'Плечи',
        exercises: [
          { name: 'Жим гантелей сидя', sets: 4, reps: 9 },
          { name: 'Тяга штанги к подбородку', sets: 4, reps: 9 },
          { name: 'Махи гантелями в стороны', sets: 4, reps: 12 },
          { name: 'Махи гантелями в наклоне', sets: 4, reps: 12 },
          { name: 'Шраги с гантелями стоя', sets: 4, reps: 12 },
        ]
      },
      {
        name: 'Руки',
        exercises: [
          { name: 'Подъём штанги на бицепс', sets: 4, reps: 9 },
          { name: 'Жим штанги узким хватом', sets: 4, reps: 9 },
          { name: 'Молотки с гантелями', sets: 4, reps: 9 },
          { name: 'Разгибание рук на блоке', sets: 4, reps: 9 },
        ]
      }
    ]
  },
  {
    name: 'Комплекс для женщин №1 (Базовый)',
    description: 'Базовая программа для женщин',
    workouts: [
      {
        name: 'Тренировка',
        exercises: [
          { name: 'Скручивания лёжа', sets: 5, reps: 30 },
          { name: 'Обратные скручивания', sets: 5, reps: 25 },
          { name: 'Приседания со штангой', sets: 5, reps: 12 },
          { name: 'Тяга верхнего блока к груди', sets: 5, reps: 12 },
          { name: 'Жим штанги узким хватом', sets: 5, reps: 12 },
          { name: 'Тяга штанги к подбородку', sets: 5, reps: 12 },
          { name: 'Гиперэкстензия', sets: 5, reps: 12 },
        ]
      }
    ]
  },
  {
    name: 'Комплекс для женщин №2 (Супер-серии)',
    description: 'Программа с тягами и супер-сериями',
    workouts: [
      {
        name: 'Тренировка',
        exercises: [
          { name: 'Скручивания лёжа', sets: 5, reps: 30 },
          { name: 'Обратные скручивания', sets: 5, reps: 25 },
          { name: 'Приседания со штангой', sets: 5, reps: 12 },
          { name: 'Румынская тяга', sets: 5, reps: 12 },
          { name: 'Тяга верхнего блока к груди', sets: 5, reps: 12 },
          { name: 'Тяга штанги к подбородку', sets: 5, reps: 12 },
          { name: 'Жим штанги узким хватом', sets: 5, reps: 12 },
          { name: 'Подъём гантелей на бицепс', sets: 5, reps: 12 },
          { name: 'Гиперэкстензия', sets: 5, reps: 12 },
        ]
      }
    ]
  },
  {
    name: 'Двухдневный сплит',
    description: 'Ноги-Спина / Грудь-Плечи-Руки',
    workouts: [
      {
        name: 'Ноги и Спина',
        exercises: [
          { name: 'Приседания со штангой', sets: 3, reps: 10 },
          { name: 'Разгибание ног сидя', sets: 4, reps: 15 },
          { name: 'Сгибание ног сидя', sets: 3, reps: 10 },
          { name: 'Тяга верхнего блока к груди', sets: 4, reps: 9 },
          { name: 'Тяга штанги в наклоне', sets: 4, reps: 9 },
          { name: 'Подъём на носки сидя', sets: 4, reps: 9 },
        ]
      },
      {
        name: 'Грудь, Плечи, Руки',
        exercises: [
          { name: 'Жим штанги лёжа', sets: 3, reps: 9 },
          { name: 'Жим гантелей на наклонной скамье', sets: 4, reps: 9 },
          { name: 'Жим штанги стоя с груди', sets: 3, reps: 9 },
          { name: 'Подъём штанги на бицепс', sets: 4, reps: 9 },
          { name: 'Отжимания на брусьях', sets: 3, reps: 9 },
        ]
      }
    ]
  }
];
