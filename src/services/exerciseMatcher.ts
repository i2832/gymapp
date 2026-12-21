// src/services/exerciseMatcher.ts
import type { Exercise } from '../types';

export interface AlternativeOptions {
  maxResults?: number;
  excludeIds?: number[];
}

/**
 * Находит биомеханические аналоги упражнения
 * Приоритет: та же группа + биомеханика → то же оборудование → тот же паттерн движения
 */
export function findAlternatives(
  currentExercise: Exercise,
  allExercises: Exercise[],
  options: AlternativeOptions = {}
): Exercise[] {
  const { maxResults = 3, excludeIds = [] } = options;
  
   // Исключаем текущее и уже добавленные в тренировку
   const excludeSet = new Set([currentExercise.id!, ...excludeIds]);
  
   // Если текущее упражнение — "Другое", ищем только по оборудованию и биомеханике
   if (currentExercise.targetMuscle === 'other') {
     let candidates = allExercises.filter(ex => 
       !excludeSet.has(ex.id!) &&
       ex.equipment === currentExercise.equipment &&
       ex.biomechanics === currentExercise.biomechanics
     );
     
     // Если не нашли — расширяем до той же биомеханики
     if (candidates.length === 0) {
       candidates = allExercises.filter(ex => 
         !excludeSet.has(ex.id!) &&
         ex.biomechanics === currentExercise.biomechanics
       );
     }
     
     const scored = candidates.map(ex => {
       let score = 0;
       if (ex.movementPattern === currentExercise.movementPattern) score += 5;
       if (ex.muscleGroup === currentExercise.muscleGroup) score += 3;
       return { ex, score };
     });
     
     scored.sort((a, b) => b.score - a.score);
     return scored.slice(0, maxResults).map(s => s.ex);
   }
   
   // Обычный поиск по целевой группе + биомеханике
   let candidates = allExercises.filter(ex => 
     !excludeSet.has(ex.id!) &&
     ex.targetMuscle === currentExercise.targetMuscle &&
     ex.biomechanics === currentExercise.biomechanics
   );
  
  // Если не нашли — расширяем до той же целевой группы
  if (candidates.length === 0) {
    candidates = allExercises.filter(ex => 
      !excludeSet.has(ex.id!) &&
      ex.targetMuscle === currentExercise.targetMuscle
    );
  }
  
  // Сортируем по приоритету сходства
  const scored = candidates.map(ex => {
    let score = 0;
    if (ex.equipment === currentExercise.equipment) score += 10;
    if (ex.movementPattern === currentExercise.movementPattern) score += 5;
    if (ex.muscleGroup === currentExercise.muscleGroup) score += 3;
    return { ex, score };
  });
  
  scored.sort((a, b) => b.score - a.score);
  
  return scored.slice(0, maxResults).map(s => s.ex);
}