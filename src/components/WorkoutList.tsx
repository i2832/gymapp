// src/components/WorkoutList.tsx
import { useEffect, useState } from 'react';
import { workoutTemplateService, exerciseService, programService } from '../db';
import { readyPrograms } from '../data/seed';
import type { WorkoutTemplate, Exercise, Program } from '../types';

interface WorkoutListProps {
  onStartWorkout: (workoutId: number) => void;
}

export default function WorkoutList({ onStartWorkout }: WorkoutListProps) {
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showCatalog, setShowCatalog] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [w, p, e] = await Promise.all([
      workoutTemplateService.getAll(),
      programService.getAll(),
      exerciseService.getAll()
    ]);
    
    // Сортировка тренировок
    const sorted = w.sort((a, b) => {
      if (!a.lastCompletedAt && !b.lastCompletedAt) return 0;
      if (!a.lastCompletedAt) return -1;
      if (!b.lastCompletedAt) return 1;
      return a.lastCompletedAt.localeCompare(b.lastCompletedAt);
    });
    
    setWorkouts(sorted);
    setPrograms(p);
    setExercises(e);
  };

  const deleteWorkout = async (id: number) => {
    if (confirm('Удалить эту тренировку?')) {
      await workoutTemplateService.delete(id);
      loadData();
    }
  };

  const addReadyProgram = async (programData: typeof readyPrograms[0]) => {
    // Создаём комплекс
    const programId = await programService.add({
      name: programData.name,
      description: programData.description,
      createdAt: new Date().toISOString()
    });

    // Создаём тренировки внутри комплекса
    for (const workoutData of programData.workouts) {
      const workoutExercises = [];
      
      for (const exData of workoutData.exercises) {
        const ex = exercises.find(e => e.name === exData.name);
        if (ex) {
          workoutExercises.push({
            exerciseId: ex.id!,
            order: workoutExercises.length,
            plannedSets: exData.sets,
            restTime: 90
          });
        } else {
          console.warn(`Упражнение не найдено: ${exData.name}`);
        }
      }

      if (workoutExercises.length > 0) {
        await workoutTemplateService.add({
          name: workoutData.name,
          exercises: workoutExercises,
          createdAt: new Date().toISOString(),
          programId: programId
        });
      }
    }

    setShowCatalog(false);
    setShowAddMenu(false);
    loadData();
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    let daysAgo = '';
    if (diffDays === 0) daysAgo = 'сегодня';
    else if (diffDays === 1) daysAgo = 'вчера';
    else if (diffDays < 7) daysAgo = `${diffDays} дня назад`;
    else daysAgo = `${diffDays} дней назад`;
    
    return `${date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} • ${daysAgo}`;
  };

  return (
    <div>
      <h2 style={{ color: '#fff', marginBottom: '20px' }}>💪 Мои тренировки</h2>
      
      {workouts.length === 0 ? (
        <div style={{ 
          background: '#2a2a2a', padding: '40px', borderRadius: '12px', 
          textAlign: 'center'
        }}>
          <p style={{ color: '#888', fontSize: '1.1em', marginBottom: '20px' }}>
            Пока нет тренировок
          </p>
          <button 
            onClick={() => setShowAddMenu(true)}
            style={{ 
              width: '100%', padding: '20px', background: '#22c55e', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1.2em', fontWeight: 'bold',
              cursor: 'pointer', marginBottom: '15px'
            }}
          >
            ➕ Добавить тренировку
          </button>
        </div>
      ) : (
        <>
          <button 
            onClick={() => setShowAddMenu(true)}
            style={{ 
              width: '100%', padding: '15px', background: '#333', color: '#fff',
              border: '2px dashed #555', borderRadius: '12px', fontSize: '1em',
              cursor: 'pointer', marginBottom: '20px'
            }}
          >
            ➕ Добавить ещё тренировку
          </button>

          <div style={{ display: 'grid', gap: '15px' }}>
            {workouts.map((workout, index) => {
              const isFirst = index === 0;
              const program = workout.programId ? programs.find(p => p.id === workout.programId) : null;
              
              return (
                <div key={workout.id} style={{ 
                  background: isFirst ? '#2a2a2a' : '#1f1f1f', 
                  padding: '20px', borderRadius: '12px',
                  border: isFirst ? '2px solid #3b82f6' : '1px solid #333',
                  opacity: isFirst ? 1 : 0.7
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2em' }}>
                        {workout.name}
                        {isFirst && <span style={{ color: '#3b82f6', fontSize: '0.8em', marginLeft: '8px' }}>← Следующая</span>}
                      </h3>
                      {program && (
                        <p style={{ color: '#888', margin: '4px 0 0', fontSize: '0.85em' }}>
                          📦 {program.name}
                        </p>
                      )}
                      <p style={{ color: '#888', margin: '4px 0 0', fontSize: '0.9em' }}>
                        {workout.exercises.length} упр.
                        {workout.lastCompletedAt && (
                          <span style={{ marginLeft: '10px' }}>
                            • {formatDate(workout.lastCompletedAt)}
                          </span>
                        )}
                      </p>
                    </div>
                    <button 
                      onClick={() => deleteWorkout(workout.id!)}
                      style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.2em' }}
                    >
                      🗑
                    </button>
                  </div>
                  <button 
                    onClick={() => onStartWorkout(workout.id!)}
                    style={{ 
                      width: '100%', background: isFirst ? '#22c55e' : '#444', color: '#fff', border: 'none', 
                      padding: '12px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1em'
                    }}
                  >
                    ▶ Начать тренировку
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showAddMenu && (
        <>
          <div 
            onClick={() => { setShowAddMenu(false); setShowCatalog(false); }}
            style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.7)', zIndex: 99 }}
          />
          <div style={{
            position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
            width: '100%', maxWidth: '600px',
            background: '#2a2a2a', borderRadius: '20px 20px 0 0',
            padding: '20px', zIndex: 100
          }}>
            <h3 style={{ color: '#fff', margin: '0 0 20px 0', textAlign: 'center' }}>
              {!showCatalog ? 'Как добавить тренировку?' : 'Выбери готовую программу'}
            </h3>

            {!showCatalog ? (
              <div style={{ display: 'grid', gap: '12px' }}>
                <button 
                  onClick={() => setShowCatalog(true)}
                  style={menuButtonStyle('#8b5cf6')}
                >
                  📋 Выбрать готовую программу
                  <span style={{ fontSize: '0.8em', opacity: 0.8, display: 'block', marginTop: '4px' }}>
                    Сплиты и комплексы
                  </span>
                </button>
              </div>
            ) : (
              <div>
                <div style={{ display: 'grid', gap: '10px', marginBottom: '15px', maxHeight: '60vh', overflowY: 'auto' }}>
                  {readyPrograms.map((program, idx) => (
                    <button 
                      key={idx}
                      onClick={() => addReadyProgram(program)}
                      style={{ 
                        padding: '15px', background: '#1a1a1a', border: '1px solid #444',
                        borderRadius: '8px', color: '#fff', textAlign: 'left', cursor: 'pointer'
                      }}
                    >
                      <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{program.name}</div>
                      <div style={{ fontSize: '0.85em', color: '#888' }}>
                        {program.description} • {program.workouts.length} тренировок
                      </div>
                    </button>
                  ))}
                </div>
                <button 
                  onClick={() => setShowCatalog(false)}
                  style={{ width: '100%', padding: '12px', background: '#444', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                >
                  ← Назад
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

const menuButtonStyle = (color: string): React.CSSProperties => ({
  padding: '20px', background: color, color: '#fff',
  border: 'none', borderRadius: '12px', fontSize: '1.1em',
  fontWeight: 'bold', cursor: 'pointer', textAlign: 'left'
});