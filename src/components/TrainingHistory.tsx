// src/components/TrainingHistory.tsx
import { useEffect, useState } from 'react';
import { sessionService, exerciseService, workoutTemplateService } from '../db';
import type { TrainingSession, Exercise, WorkoutTemplate } from '../types';

export default function TrainingHistory() {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>([]);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const s = await sessionService.getAll();
    const e = await exerciseService.getAll();
    const w = await workoutTemplateService.getAll();
    setSessions(s.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
    setExercises(e);
    setWorkouts(w);
  };

  const deleteSession = async (id: number) => {
    if (confirm('Удалить эту тренировку из истории?')) {
      await sessionService.delete(id);
      loadData();
    }
  };

  const getWorkoutName = (workoutId: number) => {
    const w = workouts.find(w => w.id === workoutId);
    return w ? w.name : 'Свободная тренировка';
  };

  const formatDuration = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    if (h > 0) return `${h}ч ${m}мин`;
    return `${m} мин`;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { 
      day: 'numeric', month: 'long', year: 'numeric' 
    });
  };

  return (
    <div>
      <h2 style={{ color: '#fff', marginBottom: '20px' }}>📅 История тренировок</h2>
      
      {sessions.length === 0 ? (
        <div style={{ 
          background: '#2a2a2a', padding: '40px', borderRadius: '12px', 
          textAlign: 'center', color: '#888'
        }}>
          <p style={{ fontSize: '1.2em', marginBottom: '10px' }}>Пока нет завершённых тренировок</p>
          <p>Проведи первую тренировку — и она появится здесь!</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '12px' }}>
          {sessions.map(session => (
            <div key={session.id} style={{ 
              background: '#2a2a2a', borderRadius: '12px', 
              border: '1px solid #333', overflow: 'hidden'
            }}>
              <div 
                onClick={() => setExpandedId(expandedId === session.id ? null : session.id!)}
                style={{ padding: '15px', cursor: 'pointer' }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <div>
                    <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.1em' }}>
                      {getWorkoutName(session.workoutId)}
                    </div>
                    <div style={{ color: '#888', fontSize: '0.9em', marginTop: '4px' }}>
                      {formatDate(session.createdAt)}
                    </div>
                  </div>
                  <span style={{ color: '#888', fontSize: '1.2em' }}>
                    {expandedId === session.id ? '▼' : '▶'}
                  </span>
                </div>
                
                <div style={{ display: 'flex', gap: '15px', color: '#aaa', fontSize: '0.9em' }}>
                  <span>⏱ {formatDuration(session.duration)}</span>
                  <span>🏋️ {session.exercises.length} упр.</span>
                  <span>📊 {Math.round(session.totalVolume)} кг</span>
                </div>
              </div>

              {expandedId === session.id && (
                <div style={{ padding: '0 15px 15px', borderTop: '1px solid #333' }}>
                  {session.exercises.map((ex, idx) => {
                    const exInfo = exercises.find(e => e.id === ex.exerciseId);
                    const isSkipped = ex.sets.length === 0;
                    
                    return (
                      <div key={idx} style={{ marginTop: '12px', opacity: isSkipped ? 0.5 : 1 }}>
                        <div style={{ color: isSkipped ? '#888' : '#3b82f6', fontWeight: 'bold', marginBottom: '6px' }}>
                          {exInfo?.name || 'Неизвестно'}
                          {ex.wasReplaced && !isSkipped && (
                            <span style={{ color: '#fbbf24', fontSize: '0.8em', marginLeft: '8px' }}>
                              (замена)
                            </span>
                          )}
                          {isSkipped && (
                            <span style={{ color: '#6b7280', fontSize: '0.8em', marginLeft: '8px' }}>
                              (пропущено)
                            </span>
                          )}
                        </div>
                        {!isSkipped && ex.sets.map((set, setIdx) => (
                          <div key={setIdx} style={{ 
                            color: '#ccc', fontSize: '0.9em', padding: '3px 0',
                            display: 'flex', justifyContent: 'space-between'
                          }}>
                            <span>Подход {set.setNumber}</span>
                            <span>{set.weight} кг × {set.reps} • отдых {set.restTime}с</span>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                  
                  {session.notes && (
                    <div style={{ marginTop: '12px', padding: '10px', background: '#1a1a1a', borderRadius: '6px', color: '#aaa', fontSize: '0.9em' }}>
                      💬 {session.notes}
                    </div>
                  )}

                  <button 
                    onClick={() => deleteSession(session.id!)}
                    style={{ 
                      marginTop: '12px', background: 'transparent', color: '#ef4444', 
                      border: '1px solid #ef4444', padding: '8px 16px', borderRadius: '6px', 
                      cursor: 'pointer', fontSize: '0.9em'
                    }}
                  >
                    🗑 Удалить запись
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}