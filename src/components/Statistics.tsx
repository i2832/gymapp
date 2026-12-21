// src/components/Statistics.tsx
import { useEffect, useState } from 'react';
import { sessionService, exerciseService, workoutTemplateService } from '../db';
import type { TrainingSession, Exercise, WorkoutTemplate } from '../types';

type Tab = 'week' | 'month' | 'body' | 'exercises' | 'calendar' | 'overview';

// Формула Эпли для расчёта 1ПМ
const calcOneRepMax = (weight: number, reps: number): number => {
  if (reps <= 0 || weight <= 0) return 0;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
};

// Получить начало текущей недели (понедельник 00:00)
const getWeekStart = (): Date => {
  const now = new Date();
  const day = now.getDay(); // 0=вс, 1=пн, ...
  const diff = day === 0 ? 6 : day - 1;
  const monday = new Date(now);
  monday.setDate(now.getDate() - diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

// Получить начало текущего месяца
const getMonthStart = (): Date => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
};

export default function Statistics() {
  const [activeTab, setActiveTab] = useState<Tab>('week');
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [workoutTemplates, setWorkoutTemplates] = useState<WorkoutTemplate[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null); // <-- Хук вынесен наверх

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [s, e, w] = await Promise.all([
      sessionService.getAll(),
      exerciseService.getAll(),
      workoutTemplateService.getAll()
    ]);
    setSessions(s);
    setExercises(e);
    setWorkoutTemplates(w);
  };

  const getFilteredSessions = (period: 'week' | 'month' | 'all') => {
    if (period === 'all') return sessions;
    const start = period === 'week' ? getWeekStart() : getMonthStart();
    return sessions.filter(s => new Date(s.date) >= start);
  };

  // ===== 1. Вкладка "За неделю" (ТОЛЬКО статистика, без календаря) =====
  const renderWeek = () => {
    const weekSessions = getFilteredSessions('week');
    const totalSessions = weekSessions.length;
    const totalVolume = weekSessions.reduce((acc, s) => acc + s.totalVolume, 0);
    const totalExercisesCount = weekSessions.reduce((acc, s) => acc + s.exercises.length, 0);
    const avgVolume = totalSessions > 0 ? Math.round(totalVolume / totalSessions) : 0;

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--spacing-lg)',
          textAlign: 'center'
        }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.85em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>
            Тренировок за неделю
          </p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5em', fontWeight: 700, color: 'var(--accent-lime)', margin: 0 }}>
            {totalSessions}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--spacing-sm)' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.7em', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Объём</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {totalVolume > 0 ? `${Math.round(totalVolume / 1000)}т` : '0'}
            </p>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.7em', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Средний</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {avgVolume > 0 ? `${Math.round(avgVolume / 1000)}т` : '0'}
            </p>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.7em', color: 'var(--text-secondary)', margin: '0 0 4px 0' }}>Упр.</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {totalExercisesCount}
            </p>
          </div>
        </div>

        {totalSessions === 0 && (
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-primary)', fontSize: '0.95em', margin: 0 }}>
              На этой неделе тренировок пока не было
            </p>
          </div>
        )}
      </div>
    );
  };

  // ===== 2. Вкладка "За месяц" =====
  const renderMonth = () => {
    const monthSessions = getFilteredSessions('month');
    const totalSessions = monthSessions.length;
    const totalVolume = monthSessions.reduce((acc, s) => acc + s.totalVolume, 0);
    const totalExercisesCount = monthSessions.reduce((acc, s) => acc + s.exercises.length, 0);
    const avgVolume = totalSessions > 0 ? Math.round(totalVolume / totalSessions) : 0;

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--spacing-lg)',
          textAlign: 'center'
        }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.85em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>
            Тренировок за месяц
          </p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5em', fontWeight: 700, color: 'var(--accent-lime)', margin: 0 }}>
            {totalSessions}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Общий объём</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {totalVolume > 0 ? `${Math.round(totalVolume / 1000)}т` : '0'}
            </p>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Средний объём</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {avgVolume > 0 ? `${Math.round(avgVolume / 1000)}т` : '0'}
            </p>
          </div>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.85em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Всего упражнений выполнено</p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '2em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {totalExercisesCount}
          </p>
        </div>

        {totalSessions === 0 && (
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)', textAlign: 'center' }}>
            <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-primary)', fontSize: '0.95em', margin: 0 }}>
              В этом месяце тренировок пока не было
            </p>
          </div>
        )}
      </div>
    );
  };

  // ===== 3. Вкладка "Общая" =====
  const renderOverview = () => {
    const totalSessions = sessions.length;
    const totalVolume = sessions.reduce((acc, s) => acc + s.totalVolume, 0);
    const totalExercisesCount = sessions.reduce((acc, s) => acc + s.exercises.length, 0);
    const avgVolume = totalSessions > 0 ? Math.round(totalVolume / totalSessions) : 0;

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)',
          borderRadius: 'var(--radius-lg)',
          padding: 'var(--spacing-lg)',
          textAlign: 'center'
        }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.85em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>
            Всего тренировок
          </p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '2.5em', fontWeight: 700, color: 'var(--accent-lime)', margin: 0 }}>
            {totalSessions}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--spacing-md)' }}>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Общий объём</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {totalVolume > 0 ? `${Math.round(totalVolume / 1000)}т` : '0'}
            </p>
          </div>
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Средний объём</p>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.5em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
              {avgVolume > 0 ? `${Math.round(avgVolume / 1000)}т` : '0'}
            </p>
          </div>
        </div>

        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.85em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-xs) 0' }}>Всего упражнений выполнено</p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '2em', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>
            {totalExercisesCount}
          </p>
        </div>
      </div>
    );
  };

  // ===== 4. Вкладка "По упражнениям" (1ПМ) =====
  const renderExercises = () => {
    const exerciseOneRepMax = new Map<number, { name: string; oneRepMax: number; weight: number; reps: number }>();

    for (const session of sessions) {
      for (const ex of session.exercises) {
        const exercise = exercises.find(e => e.id === ex.exerciseId);
        if (!exercise) continue;

        for (const set of ex.sets) {
          const oneRepMax = calcOneRepMax(set.weight, set.reps);
          const existing = exerciseOneRepMax.get(ex.exerciseId);

          if (!existing || oneRepMax > existing.oneRepMax) {
            exerciseOneRepMax.set(ex.exerciseId, {
              name: exercise.name,
              oneRepMax,
              weight: set.weight,
              reps: set.reps
            });
          }
        }
      }
    }

    const sorted = Array.from(exerciseOneRepMax.values()).sort((a, b) =>
      a.name.localeCompare(b.name, 'ru')
    );

    if (sorted.length === 0) {
      return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-2xl)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-primary)', fontSize: '1em', margin: 0 }}>Пока нет данных</p>
        </div>
      );
    }

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
        <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
          Лучший расчётный 1ПМ (формула Эпли)
        </p>
        {sorted.map((stat, idx) => (
          <div key={idx} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-md)', padding: 'var(--spacing-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <p style={{ fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1em', color: 'var(--text-primary)', margin: '0 0 4px 0' }}>{stat.name}</p>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8em', color: 'var(--text-secondary)', margin: 0 }}>
                {stat.weight}кг × {stat.reps} повт.
              </p>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontFamily: 'var(--font-mono)', fontSize: '1.3em', fontWeight: 700, color: 'var(--accent-lime)', margin: 0 }}>{stat.oneRepMax}кг</p>
              <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.75em', color: 'var(--text-muted)', margin: 0 }}>1ПМ</p>
            </div>
          </div>
        ))}
      </div>
    );
  };

  // ===== 5. Вкладка "Календарь" (с раскрытием деталей) =====
  const renderCalendar = () => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - i);
      return date.toISOString().split('T')[0];
    }).reverse();

    const sessionsByDate = new Map<string, TrainingSession[]>();
    for (const session of sessions) {
      const existing = sessionsByDate.get(session.date) || [];
      existing.push(session);
      sessionsByDate.set(session.date, existing);
    }

    const selectedSessions = selectedDate ? sessionsByDate.get(selectedDate) || [] : [];

    const formatDateLong = (dateStr: string) => {
      const date = new Date(dateStr);
      return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' });
    };

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)' }}>
          <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.9em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-md) 0', textAlign: 'center' }}>Последние 30 дней</p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' }}>
            {last30Days.map(date => {
              const daySessions = sessionsByDate.get(date) || [];
              const hasTraining = daySessions.length > 0;
              const day = new Date(date).getDate();
              const isSelected = selectedDate === date;

              return (
                <button
                  key={date}
                  onClick={() => hasTraining && setSelectedDate(isSelected ? null : date)}
                  disabled={!hasTraining}
                  style={{
                    aspectRatio: '1',
                    background: isSelected
                      ? 'var(--accent-lime)'
                      : hasTraining
                      ? 'var(--accent-lime)'
                      : 'var(--bg-elevated)',
                    borderRadius: 'var(--radius-sm)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7em', fontFamily: 'var(--font-mono)',
                    color: isSelected ? '#000' : hasTraining ? '#000' : 'var(--text-muted)',
                    fontWeight: hasTraining ? 700 : 400,
                    cursor: hasTraining ? 'pointer' : 'default',
                    border: isSelected ? '2px solid #fff' : 'none',
                    padding: 0,
                    opacity: hasTraining ? 1 : 0.5
                  }}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* Детали выбранного дня */}
        {selectedDate && (
          <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-md)' }}>
            <h4 style={{
              fontFamily: 'var(--font-primary)',
              fontWeight: 700,
              fontSize: '1em',
              color: 'var(--accent-lime)',
              margin: '0 0 var(--spacing-md) 0',
              textTransform: 'capitalize'
            }}>
              {formatDateLong(selectedDate)}
            </h4>

            {selectedSessions.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9em', margin: 0 }}>
                Тренировок в этот день не было
              </p>
            ) : (
              <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                {selectedSessions.map((session, sIdx) => {
                  const workout = workoutTemplates.find(w => w.id === session.workoutId);
                  const workoutName = workout?.name || 'Тренировка';

                  return (
                    <div
                      key={sIdx}
                      style={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border-muted)',
                        borderRadius: 'var(--radius-md)',
                        padding: 'var(--spacing-sm)'
                      }}
                    >
                      <p style={{
                        fontFamily: 'var(--font-primary)',
                        fontWeight: 700,
                        fontSize: '0.95em',
                        color: 'var(--text-primary)',
                        margin: '0 0 var(--spacing-xs) 0'
                      }}>
                        {workoutName}
                      </p>
                      <p style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.8em',
                        color: 'var(--text-secondary)',
                        margin: '0 0 var(--spacing-xs) 0'
                      }}>
                        Объём: {Math.round(session.totalVolume)} кг • {session.exercises.length} упр.
                      </p>

                      <div style={{ display: 'grid', gap: '4px', marginTop: 'var(--spacing-xs)' }}>
                        {session.exercises.map((ex, eIdx) => {
                          const exercise = exercises.find(e => e.id === ex.exerciseId);
                          const exName = exercise?.name || 'Неизвестно';
                          const completedSets = ex.sets.filter(s => s.weight > 0 || s.reps > 0);
                          const maxWeight = Math.max(...ex.sets.map(s => s.weight), 0);
                          const totalReps = ex.sets.reduce((acc, s) => acc + s.reps, 0);

                          return (
                            <div
                              key={eIdx}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '6px 8px',
                                background: 'var(--bg-surface)',
                                borderRadius: 'var(--radius-sm)',
                                fontSize: '0.85em'
                              }}
                            >
                              <span style={{
                                fontFamily: 'var(--font-primary)',
                                color: 'var(--text-primary)',
                                fontWeight: 500
                              }}>
                                {exName}
                              </span>
                              <span style={{
                                fontFamily: 'var(--font-mono)',
                                color: 'var(--text-secondary)',
                                fontSize: '0.9em'
                              }}>
                                {completedSets.length}×{maxWeight}кг • {totalReps} повт.
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {session.notes && (
                        <p style={{
                          fontFamily: 'var(--font-primary)',
                          fontSize: '0.8em',
                          color: 'var(--text-muted)',
                          margin: 'var(--spacing-xs) 0 0 0',
                          fontStyle: 'italic'
                        }}>
                          💬 {session.notes}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // ===== 6. Вкладка "Карта тела" (только текущая неделя) =====
  const renderBody = () => {
    const weekSessions = getFilteredSessions('week');
    const muscleSets = new Map<string, number>();

    for (const session of weekSessions) {
      for (const ex of session.exercises) {
        const exercise = exercises.find(e => e.id === ex.exerciseId);
        if (!exercise) continue;

        const muscle = exercise.targetMuscle || 'other';
        const setsCount = ex.sets.length;
        muscleSets.set(muscle, (muscleSets.get(muscle) || 0) + setsCount);
      }
    }

    const muscleNames: Record<string, string> = {
      chest: 'Грудь', back: 'Спина', legs: 'Ноги', shoulders: 'Плечи', arms: 'Руки', core: 'Кор', other: 'Другое'
    };

    const getFillColor = (count: number) => {
      if (count < 3) return '#666766';
      if (count <= 6) return 'rgba(173, 250, 4, 0.4)';
      if (count <= 10) return 'rgba(173, 250, 4, 0.7)';
      if (count === 11) return 'rgba(173, 250, 4, 0.9)';
      return '#ADFA04';
    };

    const getGroupColor = (svgId: string) => {
      const map: Record<string, string> = {
        chest: 'chest',
        traps: 'back', lats: 'back', lower_back: 'back',
        shoulders_front: 'shoulders', shoulders_back: 'shoulders',
        biceps: 'arms', triceps: 'arms',
        quads: 'legs', hamstrings: 'legs', calves_front: 'legs', calves_back: 'legs', glutes: 'legs',
        abs: 'core', obliques: 'core'
      };
      const muscleKey = map[svgId];
      if (!muscleKey) return '#666766';
      return getFillColor(muscleSets.get(muscleKey) || 0);
    };

    const sorted = Array.from(muscleSets.entries()).sort((a, b) => b[1] - a[1]);
    const maxSets = sorted.length > 0 ? sorted[0][1] : 0;

    if (sorted.length === 0 || maxSets === 0) {
      return (
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-2xl)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-primary)', fontSize: '1em', margin: 0 }}>На этой неделе тренировок пока не было. Карта тела обнуляется каждый понедельник.</p>
        </div>
      );
    }

    return (
      <div style={{ display: 'grid', gap: 'var(--spacing-lg)' }}>
        <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.8em', color: 'var(--text-muted)', margin: 0, textAlign: 'center' }}>
          Нагрузка за текущую неделю (обнуляется в понедельник)
        </p>
        <div style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-lg)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <svg viewBox="0 0 368.6 462.6" style={{ maxWidth: '100%', height: 'auto', maxHeight: '400px' }}>
            <g id="base" style={{ fill: '#666766', fillRule: 'evenodd' }}>
              <path d="M346.4,225.4c2.4,1,4.3,3.2,6.4,5.9,4.1,5.3,7.2,13.6,10.1,14.6,4,1.4,2.1,4.1-.5,3.6-3.1-.8-5.9-2.3-8.3-4.4-1.9-1.9-4.2-1.9-3.4,1.4s3.1,11.5,4,14.2-2,4.2-3,1.9-2.8-9.7-3.6-11.6-1.7-1.2-1.2.4,3.5,11.5,4.1,14.8-2.8,4.4-3.7,1.5-3.2-13.2-3.6-14.7-1.6-1.1-1.3.6,2,10.2,2.4,12.9-2.3,2.7-3,.2-2.2-9.3-2.7-11.4-2-1.3-1.6-.3c.4,1,1.3,5.2,1.5,6.3s-1.4,3.3-2.6-.3-1.8-6.4-2.9-10.1c-1-3.6-1.6-7.3-1.6-11.1-.2-4.1.4-8.2,2.4-11.4.9-1.5,6.2-5.3,12.3-2.7h0l-.2-.3Z"/>
              <path d="M94.1,63.6c-2.6,9.8-2.9,14.6-3.8,14.9s-1.3-5.6-3.8-14.9c-.3-1.1,8-1.1,7.6,0h0Z"/>
              <path d="M77.5,59.5c.9-.8,7,.7,7.9,4.9.9,4.2,2.3,12.9,3.7,18.3s-11.7-11.4-12.7-13,.3-9.5,1.1-10.2h0Z"/>
              <path d="M103.1,59.5c-.9-.8-7,.7-7.9,4.9-.9,4.2-2.3,12.9-3.7,18.3s11.7-11.4,12.7-13-.3-9.5-1.1-10.2h0Z"/>
              <path d="M56.6,78.2c2.2-1.4,14.9-7.6,17.4-7.5s7.1,7.8,10.3,12.3c1.9,2.6-6.3,0-12.4-1.2-6.6-1.4-9,2-11.1.9-5.8-3.1-6.4-3.1-4.2-4.5Z"/>
              <path d="M124,78.2c-2.2-1.4-14.9-7.6-17.4-7.5s-7.1,7.8-10.3,12.3c-1.9,2.6,6.3,0,12.4-1.2,6.6-1.4,9,2,11,.9,5.8-3.1,6.4-3.1,4.2-4.5h.1Z"/>
              <path d="M29.2,157.4c-4.3-1.8-7,12.6-6.8,19.8,0,4,2.5,15.1,2.2,23.6-.4,9.6-3.2,15.6-3,20.2.2,5.5,9.1-18.1,11.7-29.9s.3-31.9-4-33.6h-.1Z"/>
              <path d="M153.2,158.3c4.3-1.8,7,12.6,6.8,19.8-.1,4-2.5,15.1-2.2,23.6.4,9.6,3.2,15.6,3,20.2-.2,5.5-9.1-18.1-11.7-29.9-2.5-11.8-.3-31.9,4-33.6h0Z"/>
              <path d="M46.5,156.1c-3.7-3.5-11.8,25-11.4,36.3.4,11.2.8,29.3,2.1,34.2s5.4-20.3,7.8-32c2.4-11.6,5.1-35.1,1.4-38.5h0Z"/>
              <path d="M135.9,157.1c3.7-3.5,11.8,25,11.4,36.3-.4,11.2-.8,29.3-2.1,34.2s-5.4-20.3-7.8-31.9c-2.4-11.6-5.1-35.1-1.4-38.5h0Z"/>
              <path d="M69.9,124.5c-5.4.7-16-9.6-17.1-4.1s0,28.5,3,42c1.4,6.2,1.4-1,3.6-5,2.7-4.8,7.7-7.7,9-11.7,2.4-7.4,6.9-21.9,1.5-21.2h0Z"/>
              <path d="M110.7,124.5c5.4.7,16-9.6,17.1-4.1s.1,28.5-3,42c-1.4,6.2-1.4-1-3.6-5-2.7-4.8-7.7-7.7-9-11.7-2.4-7.4-6.9-21.9-1.5-21.2h0Z"/>
              <path d="M55.6,417.1c2.8,6.1,11.3,11.8,11.1,15.7s.9,16.9-3.8,20c-1.6,1.1-4.4,2.8-7.8,4.9-3.7,2.3-7.8,5.2-10.6,4.9-5.4-.6-14.2-.4-14.9-5s21-18,23.2-23.2,0-23.4,2.8-17.3h0Z"/>
              <path d="M127.5,417.1c-2.8,6.1-11.3,11.8-11.1,15.7s-.9,16.9,3.8,20c1.6,1.1,4.4,2.8,7.8,4.9,3.7,2.3,7.8,5.2,10.6,4.9,5.4-.6,14.2-.4,14.9-5s-21-18-23.2-23.2,0-23.4-2.8-17.3h0Z"/>
              <path d="M90.3,2.1c-16.7-.2-18.6,16.6-19,26.5,0,2.6-5.8-2.2-4.3,4.4,2.8,12.4,7.6,8.3,7.6,10.3,0,4.6-1,10.6,6,12.8,4.2,1.3,3.2,3.5,9.6,3.4,6.4,0,5.4-2.1,9.6-3.4,7-2.2,6-8.1,6-12.8s4.8,2.1,7.6-10.3c1.5-6.6-4.2-1.8-4.3-4.4-.3-9.9-2.3-26.7-19-26.5h.2Z"/>
              <path d="M33.3,202.4c-.2-9.3-5.5,12.4-9.6,19.1-1.4,2.3-4.4,3.1-6.5,5.7-4.3,5.2-7.6,13.3-10.4,14.3-3.9,1.4-2.1,4.2.6,3.7s3.8-1.5,6.1-2.7,4.6-1.1,3.8,2.1-3.5,11.4-4.3,14,1.9,4.3,3,1.9,3.6-11.4,4.5-13.3,1.7-1.2,1.1.4-4.4,13.1-5.1,16.5,2.8,4.7,3.8,1.9,4-13.8,4.4-15.3,1.6-1,1.2.7-2.8,10.5-3.3,13.2,2.2,2.8,3,.3,2.4-9.3,3-11.3,2-1.3,1.6-.3-1.6,5.1-1.8,6.3.9,3.4,2.8-.3c.9-1.7,2.1-5.9,3.4-9.6,1.6-4.3,3.6-10.1,3.4-13.1,0-2.4-3.4-8-4.6-16.1s0-8.9-.2-18.2h0Z"/>
              <path d="M148.6,202c.5-8.5,5.1,13.5,9.3,20.3,1.4,2.3,4.4,3.1,6.5,5.7,4.3,5.2,7.6,13.3,10.4,14.3,3.9,1.4,2.1,4.2-.6,3.7s-3.8-1.5-6.1-2.7-4.6-1.1-3.8,2.1,3.5,11.4,4.3,14-1.9,4.3-3,1.9-3.7-11.4-4.5-13.3-1.7-1.2-1.1.4,4.4,13.1,5.1,16.5-2.8,4.7-3.8,1.9-4-13.8-4.4-15.3-1.7-1-1.2.7,2.9,10.5,3.3,13.2-2.2,2.8-3,.3-2.4-9.3-3-11.3-2-1.3-1.6-.3,1.6,5.1,1.8,6.3-.9,3.4-2.8-.3c-.9-1.7-2.1-5.9-3.4-9.6-1.6-4.3-3.6-10.1-3.5-13.1.1-2.4,3.4-8,4.6-16.1s0-10.8.6-19.4h-.1Z"/>
              <path d="M211.7,163.1c.6-2.4-3.1-9.9-5-8.2s-5.5,29.9-3,23.4c2.6-6.5,7.4-12.8,8-15.2h0Z"/>
              <path d="M337.1,162.7c-.6-2.4,3.1-9.9,5-8.2s5.5,29.9,2.9,23.4-7.4-12.8-8-15.2h.1Z"/>
              <path d="M227.9,159c-.1-6-7.1,10.1-8.5,14.7s2.5,18.8,4.7,13.4c2.2-5.4,3.9-22,3.8-28h0Z"/>
              <path d="M320.8,158.5c.1-6,7.1,10.1,8.5,14.7s-2.5,18.8-4.7,13.3-3.9-22-3.7-28.1h0Z"/>
              <path d="M223.5,194.4c.9-2.4-4.4-6.2-5.7-13.3-1.5-8.3,5.9-18-.9-18.2-1.7,0-9.3,7.5-11.6,18.6-1.3,6.4-4,14.1-1.6,20.3,4.5,11.4,2.1,20.2,4.5,21.4,2.1,1.1,6.8,2,8.7-1.2,4.3-7.5,5.2-23.9,6.5-27.5h.1Z"/>
              <path d="M325.2,193.9c-.9-2.4,4.4-6.2,5.7-13.2,1.5-8.3-5.9-18,.9-18.2,1.7,0,9.3,7.5,11.5,18.6,1.3,6.4,4,14.1,1.5,20.3-4.5,11.4-2.2,20.2-4.6,21.4-2.1,1.1-6.9,2-8.7-1.2-4.3-7.5-5.1-23.9-6.4-27.5h0v-.2Z"/>
              <path d="M205.1,212.9c-.5-4.5-1.8-9.3-2.5-6.4s-3.6,19.6,0,17,2.9-6.1,2.5-10.6Z"/>
              <path d="M343.6,212.5c.5-4.5,1.8-9.3,2.5-6.4s3.6,19.6,0,17-2.9-6.1-2.5-10.6Z"/>
              <path d="M274.8,37.7c13.5,0,11.3,11.4,12.2,21.5.9,9.7,13.3,14.2,11,14.2-15.5-.2-20.5,3.3-23.2,15-2.7-11.7-7.8-15.2-23.2-15-2.3,0,10.1-4.5,11-14.2.9-10.1-1.3-21.5,12.2-21.5h0Z"/>
              <path d="M241.8,178.4c-8.4,5-11.6,21.2-10.4,25s3.1-5.2,9.3-10.6c5.5-4.8,12.8-5.5,14.2-9.1s-4-10.6-13.1-5.2h0Z"/>
              <path d="M307.9,178.4c8.4,5,11.6,21.2,10.4,25s-3.1-5.2-9.4-10.6c-5.5-4.8-12.8-5.5-14.2-9.1s4-10.6,13.1-5.2h.1Z"/>
              <path d="M238.3,168.2c.8-2.3,6.5,4,4.8,6s-7.4,7.6-7,3.5c.3-3.2,1.1-6.4,2.2-9.4h0Z"/>
              <path d="M311.3,168.2c-.8-2.3-6.5,4-4.8,6s7.4,7.6,7,3.5c-.3-3.2-1.1-6.4-2.2-9.4h0Z"/>
              <path d="M236.9,435.8c2.1-1.5,3.2-12.1,8.9-12.5,6.9-.5,8,5.9,7.3,9.4-1.8,8.2,2.7,22.4-3.1,27.9s-16.3-1.8-20.5-6.8c-1.9-2.3-13.2-.7-12.6-10.3s14.6-3.8,20.1-7.7h0Z"/>
              <path d="M312.7,435.8c-2.1-1.5-3.2-12.1-8.9-12.5-7-.5-8,5.9-7.3,9.4,1.8,8.2-2.7,22.4,3.1,27.9s16.3-1.8,20.5-6.8c2-2.3,13.2-.7,12.6-10.3s-14.6-3.8-20.1-7.7h0Z"/>
              <path d="M202.2,225.8c-2.4,1-4.3,3.2-6.4,5.9-4.1,5.3-7.3,13.6-10.1,14.6-4,1.4-2.1,4.1.5,3.6,3.1-.8,5.9-2.3,8.3-4.5,1.9-1.9,4.2-1.9,3.4,1.4s-3.2,11.5-4,14.1,2,4.2,3,1.9,2.8-9.7,3.6-11.6,1.7-1.2,1.1.4-3.5,11.5-4.1,14.8,2.8,4.4,3.7,1.5,3.2-13.2,3.6-14.7,1.6-1.1,1.2.7-2,10.2-2.4,12.9,2.3,2.7,3,.2,2.2-9.3,2.7-11.4,2-1.3,1.6-.3c-.4,1-1.3,5.2-1.5,6.3s1.4,3.3,2.6-.3,1.8-6.4,3-10.1c1-3.6,1.6-7.3,1.7-11.1.2-4.1-.3-8.2-2.4-11.4-.9-1.5-6.2-5.3-12.3-2.7h0l.2-.2Z"/>
              <path d="M274.8,2.4c-13.5.2-18.4,9.1-19.6,16.7-1,6.2,1.8,11.9-2,10.9-6.6-1.7.1,12.8,3.9,12.4,2.3-.2,1,4.4,1.4,7.6s2,5.2,2,4.5c.9-9.6,2.3-19.2,14.3-18.9,12-.3,13.4,9.4,14.3,18.9,0,.7,1.7-1.3,2-4.5s-.9-7.9,1.4-7.6c3.7.4,10.4-14.1,3.9-12.4-3.8,1-1-4.7-2-10.9-1.2-7.6-6.1-16.4-19.6-16.7h0Z"/>
            </g>

            <g id="calves_back" style={{ fill: getGroupColor('calves_back'), transition: 'fill 0.4s ease' }}>
              <path d="M243,327c2.2,6.2-1.5,19.5-2.4,31.5-.6,8.1,0,12.6-.7,14.5-1.8,4.7-9.2,2.6-12-3.3s.5-18.5,3.8-27.4,9.1-21.4,11.3-15.3h0ZM306.7,327c-2.2,6.2,1.5,19.5,2.4,31.5.6,8.1,0,12.6.7,14.5,1.8,4.7,9.2,2.6,12-3.3s-.5-18.5-3.8-27.4-9.1-21.4-11.3-15.3h0ZM254.1,328.4c0-2.5-9.2,4.2-10.1,16.2s-1.9,23.1-.1,32.9,10.7,10.3,12.5,5.5c.7-1.9,2.2-3.8,2.9-12.7s-3.9-16.5-4.8-21.5-.3-16.8-.4-20.4ZM295.6,328.4c-.1,3.6.5,15.4-.4,20.4s-5.6,12.6-4.8,21.5,2.2,10.8,2.9,12.7c1.8,4.7,10.7,4.3,12.5-5.5s.8-20.9-.1-32.9-10-18.7-10.1-16.2h0ZM227.3,374.9c1.6,3.8,11.7,29.2,10.8,48.8-.4,9.3,1.5-.8,6.8-1.8s7.9,4.2,6.9-1.3c-1.9-10.4-.6-17.4,2.2-31.3.4-2-3.3-.4-6.4-2.1s-5.3-6.5-6.8-7.2c-3.8-1.7-5.5-.8-7.6-2.2-1.2-.8-7.6-6.6-6-2.9h0ZM322.4,374.9c1.6-3.8-4.9,2.1-6,2.9-2.1,1.3-3.8.5-7.6,2.2-1.5.7-3.8,5.5-6.8,7.2s-6.8.1-6.4,2.1c2.9,13.9,4.1,20.9,2.2,31.3-1,5.5,1.7.2,6.9,1.3s7.2,11.1,6.8,1.8c-.9-19.6,9.2-45,10.8-48.8h.1Z"/>
            </g>
            <g id="calves_front" style={{ fill: getGroupColor('calves_front'), transition: 'fill 0.4s ease' }}>
              <path d="M68.1,314.9c1.1,5.3.9,41-6.6,56.1-2.6,5.3-.7-14.7-2.5-26.2-1.5-9.8,8-35.2,9.1-29.9h0ZM112.5,314.9c-1.1,5.3-.8,41,6.6,56.1,2.6,5.3.7-14.7,2.5-26.2,1.5-9.8-8-35.2-9.1-29.9h0ZM57.3,378.4c-4-34.3,3.4-54.6.6-49.9s-12.1,16.7-11.6,48.4,25.1,59.9,20,50.2-5-14.4-9-48.7h0ZM123.4,378.4c-4,34.2-3.8,39-9,48.7s19.5-18.4,20-50.2-8.8-43.7-11.6-48.4,4.6,15.7.6,49.9h0ZM71.1,346.8c-1.9-3.6-5.6,20.6-8.8,33.6s1.2,38.4,5.4,45.7-6.9-15.3,3.9-42.3c3.3-8.2,1.5-33.5-.4-37.1h0ZM109.6,346.8c-1.9,3.6-3.7,28.9-.4,37.1,10.8,27-.3,49.6,3.8,42.3s8.6-32.8,5.4-45.7-6.9-37.2-8.8-33.6h0Z"/>
            </g>
            <g id="lower_back" style={{ fill: getGroupColor('lower_back'), transition: 'fill 0.4s ease' }}>
              <path d="M274,145.5v67.5c0,2.6-6-4.6-12.5-28.3-2.8-10.5-10-9-10.3-12.9-.9-14.4,13.8-28.8,16.4-31.4s6.4,1,6.4,5.2h0ZM275.7,145.5v67.5c0,2.6,6-4.6,12.5-28.3,2.8-10.5,10-9,10.3-12.9.9-14.4-13.8-28.8-16.4-31.4s-6.4,1-6.4,5.2h0Z"/>
            </g>
            <g id="traps" style={{ fill: getGroupColor('traps'), transition: 'fill 0.4s ease' }}>
              <path d="M239.5,76.8c19-4.4,32.2-2.3,34.5,14.9v43.4c.2,1.9-3.8-6-6.4-9.2-5.9-7.2-12.4-15.2-16.2-22.8-3.8-7.4-3-14.4-6-20.1-1.2-2.3-7.4-5.9-5.8-6.1h-.1ZM310.2,76.8c-19-4.4-32.2-2.3-34.5,14.9v43.4c-.1,1.9,3.8-6,6.4-9.2,5.9-7.2,12.3-15.2,16.2-22.8,3.8-7.4,3-14.4,6-20.1,1.2-2.3,7.4-5.9,5.8-6.1h.1Z"/>
            </g>
            <g id="lats" style={{ fill: getGroupColor('lats'), transition: 'fill 0.4s ease' }}>
              <path d="M240.7,96.7c6.9-6.8,5.8,5.7,14,16.3,5.4,7,10.9,14.4,13.1,18.8,2.7,5.4-10.6,21.3-24.2,15.9-11.1-4.4-14-40-2.8-51h-.1ZM309,96.7c-6.9-6.8-5.8,5.7-14,16.3-5.4,7-10.9,14.4-13.1,18.8-2.7,5.4,10.6,21.3,24.2,15.9,11.1-4.4,14-40,2.8-51h.1ZM236.3,146.6c.5,10.2,12.6,36.4,12.8,21.1,0-4.2,2.1-9.6,3.9-12.9,2.1-3.8,3.8-5-2.3-3.4-11.5,3-14.8-11.2-14.5-4.8h.1ZM313.4,146.6c.3-6.4-3,7.8-14.5,4.8-6.1-1.6-4.4-.4-2.3,3.4,1.9,3.3,3.9,8.8,3.9,12.9.2,15.2,12.3-11,12.8-21.1h.1Z"/>
            </g>
            <g id="glutes" style={{ fill: getGroupColor('glutes'), transition: 'fill 0.4s ease' }}>
              <path d="M272.9,224.8c-3.2,7-22.6,17.7-29,17.6s.8-15.3-3.1-23.8c-3.4-7.3-8.7-4.5-7.7-10.2,1.7-9.5,16.7-22.1,23.4-20.2,3.5,1,5,11.3,8.4,18.7,4.2,9.2,11.2,10.9,8,17.9h0ZM276.9,224.8c3.2,7,22.6,17.7,29,17.6s-.8-15.3,3.1-23.8c3.4-7.3,8.7-4.5,7.7-10.2-1.7-9.5-16.7-22.1-23.4-20.2-3.5,1-5,11.3-8.4,18.7-4.2,9.2-11.2,10.9-8,17.9h0Z"/>
            </g>
            <g id="hamstrings" style={{ fill: getGroupColor('hamstrings'), transition: 'fill 0.4s ease' }}>
              <path d="M270.2,238.8c2.6,24.6-.8,77.3-12.8,102.3-3.1,6.5-.5-6.9-1.6-13.5s-4.5-3.9-6.6-13c-1.4-5.6.4-11.9.7-20.3.5-16.1,1.2-34.4,2.8-45.8,1.1-8,6-8.9,10.1-11.5,5.7-3.6,6.4-7.4,7.4,1.8h0ZM279.4,238.8c-2.6,24.6.8,77.3,12.8,102.3,3.1,6.5.5-6.9,1.6-13.5s4.5-3.9,6.6-13c1.3-5.6-.4-11.9-.7-20.3-.5-16.1-1.2-34.4-2.8-45.8-1.1-8-6-8.9-10.1-11.5-5.7-3.6-6.4-7.4-7.4,1.8h0ZM228.1,216c-.9,16.4-.8,32.9.2,49.3,1.2,20.4,7.7,37.2,6.3,63-.4,6.4,7.6-10.6,10.8-23.6,3.9-16.5,4.4-46.9,3.9-60.5-.1-3-11.5,3.3-11.3-.1.6-8.2,1.5-13.7,1.8-16.4,1.4-11.1-11.3-19.8-11.7-11.8h0ZM321.6,216c-.4-8-13.1.6-11.7,11.8.3,2.6,1.2,8.2,1.8,16.4.3,3.4-11.2-2.8-11.3.1-.5,13.5,0,44,3.9,60.5,3.1,13,11.1,30,10.7,23.5-1.4-25.8,5.1-42.5,6.3-63,1-16.4,1.1-32.9.2-49.3h.1Z"/>
            </g>
            <g id="quads" style={{ fill: getGroupColor('quads'), transition: 'fill 0.4s ease' }}>
              <path d="M84.8,226.5c4.6,2.1-4.8,63.4-6,53.5-2.3-19.2-21.8-72.9-18.8-75.6,1.5-1.4,5.8,7.5,12.2,14.2,4,4.2,10.1,6.7,12.6,7.9h0ZM95.8,226.5c-4.6,2.1,4.8,63.4,6,53.5,2.3-19.2,21.8-72.9,18.9-75.6-1.5-1.4-5.9,7.5-12.2,14.2-4,4.2-10.1,6.7-12.6,7.9h0ZM57.2,204.4c-1.6-10.2-2.8,13.2-3,32.6-.6,46.5-6.5,108.3,4.1,87,3.6-7.2,8.1-16.2,13-37s-11.7-67.8-14-82.6h0ZM123.5,204.4c-2.4,14.8-18.9,61.7-14,82.6,4.9,20.9,9.4,29.9,13,37,10.6,21.3,4.7-40.5,4.1-87-.3-19.4-1.4-42.8-3-32.6h-.1ZM53.1,197.3c-1-6.1-9.6,30.8-10.3,57.5-.4,14.7,10.4,62.9,7.7,40.2s3.7-91.6,2.7-97.7h0ZM127.5,197.3c-1,6.1,5.4,75.1,2.7,97.7s8.1-25.5,7.6-40.2c-.7-26.7-9.4-63.6-10.4-57.5h0ZM74.7,274c-1.6-1.9-.8,9.3-1.9,18.8-1,8.5-4.4,15.3-4.2,17.6.2,1.8,2.9,7.9,3.1,14.2,0,6.5-2.2,13.2,0,10.6,11.4-13.5,5.9-57.8,3-61.3h0ZM105.9,274c-2.9,3.5-8.5,47.8,3,61.3,2.2,2.6,0-4.2,0-10.6.1-6.3,2.9-12.5,3.1-14.2.2-2.3-3.1-9.1-4.1-17.6-1.1-9.5-.4-20.7-1.9-18.8h0Z"/>
            </g>
            <g id="obliques" style={{ fill: getGroupColor('obliques'), transition: 'fill 0.4s ease' }}>
              <path d="M68.3,180.3c1.5.6,2.9,6,2.8,11.3-.3,12.3,9.6,27,9.1,27.7-3.1,4-22.2-21.1-24.1-25.7s-2.1-20.2.3-23.4,3.8,6.5,12,10h-.1ZM112.3,180.3c-1.5.6-2.9,6-2.8,11.3.3,12.3-9.6,27-9.1,27.7,3.1,4,22.2-21.1,24.1-25.7s2.1-20.2-.3-23.4-3.8,6.5-12,10h.1ZM68.6,152.3c.3-1.8-9.4,4.1-9.3,12.7s11.5,15.8,12.3,13.8-3.1-5.7-3.9-11.3c-1-7.2.7-13.5.9-15.2h0ZM112.2,152.3c.3,1.7,2,8,.9,15.2-.8,5.5-4.7,9.3-3.9,11.3s12.2-5.3,12.3-13.8-9.6-14.5-9.3-12.7Z"/>
            </g>
            <g id="abs" style={{ fill: getGroupColor('abs'), transition: 'fill 0.4s ease' }}>
              <path d="M89.9,127.7v11.1c0,1.3-6.8-.1-12.1,2.2-3.6,1.6-5.9,4.4-5.9,2.9,0-3.8.6-16.6,6.7-19.4s11.3.9,11.3,3.2ZM90.7,127.7v11.1c0,1.3,6.8-.1,12.1,2.2,3.6,1.6,5.9,4.4,5.9,2.9,0-3.8-.6-16.6-6.7-19.4s-11.3.9-11.3,3.2h0ZM89.9,143.1c0-5-13.4-.1-16.4,3.3s-5,10.2-3.1,12.9c1,1.5,5.5-1.5,10.6-2.8,4.3-1.1,8.9-.3,8.9-2.1v-11.3h0ZM90.7,143.1v11.3c0,1.8,4.6,1,8.9,2.1,5,1.3,9.5,4.2,10.6,2.8,1.9-2.7,0-9.4-3-12.9s-16.4-8.4-16.4-3.3h0ZM89.9,160.9c0-6.3-16.9-1.3-19,2s-1.4,9.6,2.5,13.6,16.5,5.8,16.5,1v-16.6h0ZM90.7,160.9v16.6c0,4.8,12.6,3,16.5-1,3.9-4,4.7-10.3,2.5-13.6s-19-8.3-19-2h0ZM89.9,187.3c0-4.9-13.4-7.5-15.9-6.7s-1.3,12.5,2.7,25,13.2,25.2,13.2,12.5v-30.9h0ZM90.7,187.5v30.9c0,12.7,9.2,0,13.2-12.5s5.2-24.2,2.7-25-15.9,1.8-15.9,6.7h0Z"/>
            </g>
            <g id="triceps" style={{ fill: getGroupColor('triceps'), transition: 'fill 0.4s ease' }}>
              <path d="M232,137.5c-.4,3.7-1.7,14.1-7.2,18.2-5.2,3.9-12.4,4.6-15.3-1.6-3.3-7-2.5-19,8.1-21.6,3.2-.8-.8,9.9,6,10.6,6.1.6,8.9-9.4,8.5-5.6h-.1ZM316.8,137c.4,3.7,1.7,14.1,7.2,18.2,5.2,3.9,12.4,4.7,15.3-1.6,3.3-7,2.6-19-8-21.6-3.2-.8.8,9.9-6,10.6-6.1.6-8.9-9.4-8.5-5.6h0ZM220.4,116.4c1.9-5.3-9.8-2.1-13,.6s-1.4,22.1,4,17.3c5.4-4.7,7.2-12.7,9-18h0ZM328.5,115.9c-1.9-5.3,9.8-2,13,.7s1.3,22.1-4,17.3-7.1-12.7-9-18ZM231.4,131.8c-1.9,6.8-2.8,9.3-8,8.1s-2.2-27.3,2.5-31.5,7.3,16.7,5.5,23.4ZM317.4,131.3c-1.9-6.8.8-27.7,5.5-23.4s7.6,30.3,2.5,31.5-6.1-1.4-8-8.1h0Z"/>
            </g>
            <g id="biceps" style={{ fill: getGroupColor('biceps'), transition: 'fill 0.4s ease' }}>
              <path d="M42.4,113.7c2.9,1.3,1.5,14.4,1.6,24.7s-6.1,32.1-7.3,31.7-.4-5.3-3.7-12.1-9.7-8.2-10.2-21.2,16.7-24.3,19.5-23h0ZM140,114.6c-2.9,1.3-1.5,14.4-1.6,24.7s6.1,32.1,7.3,31.7.4-5.3,3.6-12.1,9.7-8.2,10.2-21.2-16.7-24.3-19.5-23h0ZM47.2,116.4c-3-5.5,0,6.5-.6,19-.6,14.1-3.3,20.5-.8,17.4,3.2-4,4.6-6.6,4.8-12.9s-.4-18-3.4-23.4h0ZM135.2,117.3c-3,5.5-3.7,17.1-3.4,23.4s1.7,8.9,4.9,12.9c2.5,3.2-.2-3.2-.8-17.4-.6-12.4,2.4-24.4-.6-19h0Z"/>
            </g>
            <g id="shoulders_back" style={{ fill: getGroupColor('shoulders_back'), transition: 'fill 0.4s ease' }}>
              <path d="M210.6,108.1c-1.4-2-.1-12,6-18.7,6.6-7.1,13-11.7,19.4-10.8s12.3,11,6.8,14.2-12.2,11.4-16.4,14.5-13.5,3.9-15.7.9h0ZM339,108.1c1.4-2,.1-12-6-18.7-6.6-7.1-13-11.7-19.4-10.8s-12.3,11-6.8,14.2,12.2,11.4,16.4,14.5,13.5,3.9,15.7.9h0Z"/>
            </g>
            <g id="shoulders_front" style={{ fill: getGroupColor('shoulders_front'), transition: 'fill 0.4s ease' }}>
              <path d="M153,115.2c-.9,1.3-5.7-2.7-8.7-3.6-.9-.3-2.4-.7-4-1.1h0l-.8-.2h-.2l-.8-.3h-.1l-.9-.3h-.2l-.7-.3h-.2l-.9-.4h-.2l-.7-.4h-.2l-.8-.4h-.1l-.6-.4h-.2c0,0-.6-.5-.6-.5h0c-.2-.2-.3-.3-.5-.4h-.1c-.1-.2-.3-.4-.4-.5-5.2-6.2-12.2-18.8-10.2-22.4,0-.2.2-.3.3-.5h0c.1-.3.3-.4.4-.5h0l.5-.5h0l.7-.4h.1c.2-.2.5-.3.8-.4h0c.3,0,.6-.2.9-.3h.1c.3,0,.6-.2,1-.3h.1c.3,0,.7,0,1-.2h0c5.8-.9,11.8.7,16.4,4.4,9,7.3,11.7,26.4,9.4,29.9h.4ZM60.2,83.7h0c0-.2-.3-.4-.4-.5h0l-.5-.5h0c-.2-.2-.4-.3-.7-.4h-.2c-.2-.2-.5-.3-.8-.4h0c-.3,0-.6-.2-.9-.3h-.2c-.3,0-.6-.2-1-.3h0c-.3,0-.7,0-1-.2h0c-5.9-.9-11.8.8-16.4,4.5-9,7.3-11.7,26.4-9.4,29.9.9,1.3,5.7-2.7,8.7-3.6,1-.3,2.4-.7,4-1.1h0l.8-.2h.2l.7-.3h.2l.9-.3h.2l.7-.3h.2c.3-.2.6-.3.8-.4h.2l.7-.3h.2l.8-.4h0l.6-.4h.2c.2-.2.4-.3.6-.5h0c.2,0,.3-.2.4-.4h0c0-.2.3-.4.4-.5,5.2-6.2,12.2-18.8,10.2-22.4,0-.2-.2-.4-.3-.6h0Z"/>
            </g>
            <g id="chest" style={{ fill: getGroupColor('chest'), transition: 'fill 0.4s ease' }}>
              <path d="M85.6,89.1c5.5,4,5.1,17.1-.4,27s-31-2.7-31.9-6.2,9-15.7,10.2-22.5,16.6-2.4,22.2,1.7h0ZM95.1,89.1c-5.6,4-5.1,17.1.4,27s31-2.7,31.9-6.2-9-15.7-10.2-22.5-16.6-2.4-22.1,1.7h0ZM92.5,86.9c0-1-1.2-1.3-2.1-1.3s-2.3.4-2.1,1.3c.3,2.2,1.1,4.1,2.1,4.2s1.9-1.4,2.1-4.2ZM93.7,118c0-2.1-2.1-2.4-3.4-2.4s-3.5.3-3.4,2.4c0,3.6,1.1,5.9,3.4,5.9s3.3-2,3.4-5.9Z"/>
            </g>
          </svg>
        </div>

        <div style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
          {sorted.map(([muscle, setsCount]) => {
            const percentage = maxSets > 0 ? (setsCount / maxSets) * 100 : 0;
            return (
              <div key={muscle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontFamily: 'var(--font-primary)', fontSize: '0.9em', color: 'var(--text-primary)', fontWeight: 600 }}>
                    {muscleNames[muscle] || muscle}
                  </span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85em', color: 'var(--text-secondary)' }}>
                    {setsCount} подх.
                  </span>
                </div>
                <div style={{ height: '8px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${percentage}%`,
                    background: getFillColor(setsCount),
                    transition: 'width 0.4s ease, background 0.4s ease'
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const tabs = [
    { id: 'week' as Tab, label: 'Неделя' },
    { id: 'month' as Tab, label: 'Месяц' },
    { id: 'body' as Tab, label: 'Тело' },
    { id: 'exercises' as Tab, label: 'Упражнения' },
    { id: 'calendar' as Tab, label: 'Календарь' },
    { id: 'overview' as Tab, label: 'Общая' }
  ];

  return (
    <div>
      <div style={{
        display: 'flex',
        gap: 'var(--spacing-sm)', // Равные отступы между вкладками
        marginBottom: 'var(--spacing-lg)',
        background: 'var(--bg-surface)',
        padding: '6px',
        borderRadius: 'var(--radius-md)',
        border: '1px solid var(--border-muted)',
        overflowX: 'auto',
        scrollbarWidth: 'none',
        justifyContent: 'flex-start'
      }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              flexShrink: 0, // Запрещаем кнопке сжиматься
              padding: 'var(--spacing-sm) var(--spacing-md)', // Равные отступы слева и справа
              background: activeTab === tab.id ? 'var(--accent-lime)' : 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              color: activeTab === tab.id ? '#000' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontFamily: 'var(--font-primary)',
              fontWeight: activeTab === tab.id ? 700 : 500,
              fontSize: '0.85em',
              transition: 'all var(--transition-fast)',
              whiteSpace: 'nowrap' // Запрещаем перенос текста
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'week' && renderWeek()}
      {activeTab === 'month' && renderMonth()}
      {activeTab === 'body' && renderBody()}
      {activeTab === 'exercises' && renderExercises()}
      {activeTab === 'calendar' && renderCalendar()}
      {activeTab === 'overview' && renderOverview()}
    </div>
  );
}