// src/utils/activeWorkout.ts
import type { WorkoutTemplate } from '../types';

const STORAGE_KEY = 'fitness_active_workouts';

interface ActiveAndNext {
  active?: WorkoutTemplate;
  next?: WorkoutTemplate;
}

export function getActiveAndNext(
  workouts: WorkoutTemplate[],
  programId?: number
): ActiveAndNext {
  console.log('=== getActiveAndNext ===');
  console.log('Workouts:', workouts.map(w => ({
    id: w.id,
    name: w.name,
    lastCompletedAt: w.lastCompletedAt,
    order: w.order
  })));
  
  if (workouts.length === 0) return {};
  if (workouts.length === 1) return { active: workouts[0], next: undefined };

   // 1. Проверяем явный выбор пользователя
   const key = programId ? `p-${programId}` : 'standalone';
   let activeMap: Record<string, number> = {};
   try {
     activeMap = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
   } catch {}
   
   console.log('Active map from localStorage:', activeMap);
   console.log('Key:', key, 'Chosen ID:', activeMap[key]);
   
   const chosenId = activeMap[key];
   let activeIndex = -1;
 
   if (chosenId !== undefined) {
     activeIndex = workouts.findIndex(w => w.id === chosenId);
     console.log('Found chosen workout at index:', activeIndex);
   }

  // 2. Если явного выбора нет, берем ту, что не делалась дольше всего
  if (activeIndex === -1) {
    const sorted = [...workouts].sort((a, b) => {
      // Если у обеих нет даты, сортируем по порядку (order)
      if (!a.lastCompletedAt && !b.lastCompletedAt) return (a.order || 0) - (b.order || 0);
      if (!a.lastCompletedAt) return -1; // a не сделана — она первая
      if (!b.lastCompletedAt) return 1;  // b не сделана — она первая
      return a.lastCompletedAt.localeCompare(b.lastCompletedAt); // сравниваем даты
    });
    activeIndex = workouts.indexOf(sorted[0]);
  }

  // 3. Определяем Активную и Следующую
  const active = workouts[activeIndex];
  const nextIndex = (activeIndex + 1) % workouts.length; // Циклический переход
  const next = workouts[nextIndex];

  return { active, next };
}