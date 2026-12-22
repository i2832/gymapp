// src/components/ActiveWorkout.tsx
import { useEffect, useRef, useState } from 'react';
import { db, workoutTemplateService, exerciseService, sessionService } from '../db';
import type { WorkoutTemplate, Exercise, TrainingSession, CompletedExercise } from '../types';
import { getExerciseImage } from '../utils/exerciseImages';

interface ActiveWorkoutProps {
  workoutId: number;
  sessionId?: number; // <-- Добавлено для продолжения тренировки
  onFinish: () => void;
}

type SetState = {
  weight: string;
  reps: string;
  completed: boolean;
};

type ExerciseState = {
  exerciseId: number;
  exerciseName: string;
  sets: SetState[];
};

type NewRecord = {
  exerciseName: string;
  weight: number;
  oldRecord?: number;
};

const playBeep = () => {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 800;
    gain.gain.value = 0.3;
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  } catch {}
};

export default function ActiveWorkout({ workoutId, sessionId, onFinish }: ActiveWorkoutProps) {
  const [workout, setWorkout] = useState<WorkoutTemplate | null>(null);
  const [exerciseStates, setExerciseStates] = useState<ExerciseState[]>([]);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [notes, setNotes] = useState('');
  const [showFinishConfirm, setShowFinishConfirm] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [transitionTimer, setTransitionTimer] = useState<number | null>(null);
  const [lastSetCompleted, setLastSetCompleted] = useState(false);
  const [newRecords, setNewRecords] = useState<NewRecord[]>([]);
  const [showRecordModal, setShowRecordModal] = useState(false);
  
  const transitionTimerRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const exerciseRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    loadData();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (transitionTimerRef.current) clearInterval(transitionTimerRef.current);
    };
  }, [workoutId, sessionId]); // <-- Добавили зависимости, чтобы перезагрузить данные при смене sessionId

  useEffect(() => {
    if (exerciseRefs.current[currentExerciseIndex]) {
      exerciseRefs.current[currentExerciseIndex]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center'
      });
    }
  }, [currentExerciseIndex]);

  const loadData = async () => {
    const w = await workoutTemplateService.getById(workoutId);
    if (!w) return;
    setWorkout(w);

    const allExercises = await exerciseService.getAll();
 
    // Если передан sessionId, загружаем данные из существующей сессии
    if (sessionId) {
      // ИСПРАВЛЕНО: используем db.trainingSessions
      const existingSession = await db.trainingSessions.get(sessionId); 
      if (existingSession) {
        setNotes(existingSession.notes || '');
        
        const states: ExerciseState[] = w.exercises.map(we => {
          const ex = allExercises.find(e => e.id === we.exerciseId);
          const sessionEx = existingSession.exercises.find((se: any) => se.exerciseId === we.exerciseId);
          
          let sets: SetState[] = [];
          if (sessionEx) {
            sets = sessionEx.sets.map((s: any) => ({
              weight: String(s.weight),
              reps: String(s.reps),
              completed: true // В сохраненной сессии подходы считаем выполненными
            }));
          } else {
            const plannedSets = we.plannedSets || 3;
            sets = Array.from({ length: plannedSets }, () => ({
              weight: '',
              reps: '',
              completed: false
            }));
          }

          return {
            exerciseId: we.exerciseId,
            exerciseName: ex?.name || 'Неизвестно',
            sets
          };
        });
        setExerciseStates(states);
        return; 
      }
    }

    // Стандартная инициализация (если sessionId нет)
    const states: ExerciseState[] = w.exercises.map(we => {
      const ex = allExercises.find(e => e.id === we.exerciseId);
      const plannedSets = we.plannedSets || 3;
      return {
        exerciseId: we.exerciseId,
        exerciseName: ex?.name || 'Неизвестно',
        sets: Array.from({ length: plannedSets }, () => ({
          weight: '',
          reps: '',
          completed: false
        }))
      };
    });

    setExerciseStates(states);
  };

  const startTimer = (seconds: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setTimerSeconds(seconds);
    setTimer(seconds);

    timerRef.current = window.setInterval(() => {
      setTimerSeconds(prev => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          setTimer(null);
          playBeep();
          if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const updateSet = (exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', value: string) => {
    const newStates = [...exerciseStates];
    newStates[exerciseIndex].sets[setIndex] = {
      ...newStates[exerciseIndex].sets[setIndex],
      [field]: value
    };
    setExerciseStates(newStates);
  };

  const adjustSet = (exerciseIndex: number, setIndex: number, field: 'weight' | 'reps', delta: number) => {
    const newStates = [...exerciseStates];
    const current = newStates[exerciseIndex].sets[setIndex];
    const currentVal = parseFloat(current[field]) || 0;
    const newVal = Math.max(0, currentVal + delta);

    newStates[exerciseIndex].sets[setIndex] = {
      ...current,
      [field]: field === 'weight' ? String(Math.round(newVal * 2) / 2) : String(Math.round(newVal))
    };
    setExerciseStates(newStates);
  };

  const toggleSetComplete = (exerciseIndex: number, setIndex: number, skipRestTimer = false) => {
    const newStates = [...exerciseStates];
    const set = newStates[exerciseIndex].sets[setIndex];
    set.completed = !set.completed;

    if (set.completed && set.weight && set.reps) {
      for (let i = setIndex + 1; i < newStates[exerciseIndex].sets.length; i++) {
        const nextSet = newStates[exerciseIndex].sets[i];
        if (!nextSet.completed) {
          if (!nextSet.weight) nextSet.weight = set.weight;
          if (!nextSet.reps) nextSet.reps = set.reps;
        }
      }
    }

    if (set.completed && workout && !skipRestTimer) {
      const restTime = workout.exercises[exerciseIndex]?.restTime || 90;
      startTimer(restTime);
    }

    setExerciseStates(newStates);
  };

  const addSet = (exerciseIndex: number) => {
    const newStates = [...exerciseStates];
    const sets = newStates[exerciseIndex].sets;

    let lastFilledSet = null;
    for (let i = sets.length - 1; i >= 0; i--) {
      if (sets[i].weight && sets[i].reps) {
        lastFilledSet = sets[i];
        break;
      }
    }

    const sourceSet = lastFilledSet || sets[sets.length - 1];

    newStates[exerciseIndex].sets.push({
      weight: sourceSet?.weight || '',
      reps: sourceSet?.reps || '',
      completed: false
    });
    setExerciseStates(newStates);
  };

  const completeCurrentSet = () => {
    if (!currentExercise) return;
    const firstIncomplete = currentExercise.sets.findIndex(s => !s.completed);

    if (firstIncomplete === -1) {
      if (currentExerciseIndex < exerciseStates.length - 1) {
        startTransitionTimer();
      } else {
        const skippedIndex = findFirstSkippedIndex();
        if (skippedIndex !== -1) {
          cancelTransitionTimer();
          setCurrentExerciseIndex(skippedIndex);
        } else {
          setLastSetCompleted(true);
        }
      }
      return;
    }

    const isLastSet = firstIncomplete === currentExercise.sets.length - 1;
    toggleSetComplete(currentExerciseIndex, firstIncomplete, isLastSet);

    if (isLastSet) {
      if (currentExerciseIndex < exerciseStates.length - 1) {
        startTransitionTimer();
      } else {
        const skippedIndex = findFirstSkippedIndex();
        if (skippedIndex !== -1) {
          cancelTransitionTimer();
          setCurrentExerciseIndex(skippedIndex);
        } else {
          setLastSetCompleted(true);
        }
      }
    }
  };

  const skipExercise = () => {
    cancelTransitionTimer();
    if (currentExerciseIndex < exerciseStates.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    }
  };

  const startTransitionTimer = () => {
    if (transitionTimerRef.current) {
      clearInterval(transitionTimerRef.current);
    }
    setTransitionTimer(10);

    transitionTimerRef.current = window.setInterval(() => {
      setTransitionTimer(prev => {
        if (prev === null) return null;
        if (prev <= 1) {
          if (transitionTimerRef.current) clearInterval(transitionTimerRef.current);
          setTransitionTimer(null);
          if (currentExerciseIndex < exerciseStates.length - 1) {
            setCurrentExerciseIndex(currentExerciseIndex + 1);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelTransitionTimer = () => {
    if (transitionTimerRef.current) {
      clearInterval(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
    setTransitionTimer(null);
  };

  const goToNextExercise = () => {
    cancelTransitionTimer();
    if (currentExerciseIndex < exerciseStates.length - 1) {
      setCurrentExerciseIndex(currentExerciseIndex + 1);
    }
  };

  const saveSession = async () => {
    if (!workout) return;

    const completedExercises: CompletedExercise[] = exerciseStates
      .filter(ex => ex.sets.some(s => s.completed))
      .map(ex => ({
        exerciseId: ex.exerciseId,
        sets: ex.sets
          .filter(s => s.completed)
          .map(s => ({
            weight: parseFloat(s.weight) || 0,
            reps: parseInt(s.reps) || 0,
            wasReplaced: false
          }))
      }));

    const totalVolume = completedExercises.reduce(
      (acc, ex) => acc + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
      0
    );

    const sessionData: Omit<TrainingSession, 'id'> = {
      date: new Date().toISOString().split('T')[0],
      programId: workout.programId || 0,
      workoutId: workout.id!,
      exercises: completedExercises,
      totalVolume,
      duration: 0,
      feeling: 'good',
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString()
    };

     // <-- КЛЮЧЕВОЕ ИЗМЕНЕНИЕ: Обновляем или создаем
     if (sessionId) {
      // ИСПРАВЛЕНО: используем db.trainingSessions
      await db.trainingSessions.update(sessionId, sessionData); 
    } else {
      await sessionService.add(sessionData);
    }

    await workoutTemplateService.update(workout.id!, {
      lastCompletedAt: new Date().toISOString()
    });

    // Проверяем рекорды
    const records: NewRecord[] = [];
    for (const ex of exerciseStates) {
      const maxWeightInSession = Math.max(
        ...ex.sets.filter(s => s.completed).map(s => parseFloat(s.weight) || 0)
      );

      if (maxWeightInSession > 0) {
        const allEx = await exerciseService.getAll();
        const exData = allEx.find(e => e.id === ex.exerciseId);

        if (exData) {
          const oldRecord = exData.personalRecord || 0;
          if (!exData.personalRecord || maxWeightInSession > exData.personalRecord) {
            await db.exercises.update(ex.exerciseId, {
              personalRecord: maxWeightInSession
            });
            records.push({
              exerciseName: exData.name,
              weight: maxWeightInSession,
              oldRecord: oldRecord > 0 ? oldRecord : undefined
            });
          }
        }
      }
    }

    if (records.length > 0) {
      setNewRecords(records);
      setShowRecordModal(true);
    } else {
      onFinish();
    }
  };

  const finishWorkout = async () => {
    const hasIncompleteSets = exerciseStates.some(ex =>
      ex.sets.some(s => !s.completed)
    );

    if (!hasIncompleteSets) {
      await saveSession();
      return;
    }

    setShowFinishConfirm(true);
  };

  const findFirstSkippedIndex = (): number => {
    return exerciseStates.findIndex((ex, idx) => 
      idx !== currentExerciseIndex && !ex.sets.every(s => s.completed)
    );
  };

  const isAllExercisesCompleted = (): boolean => {
    return exerciseStates.every(ex => ex.sets.every(s => s.completed));
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (!workout) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        Тренировка не найдена
      </div>
    );
  }

  const currentExercise = exerciseStates[currentExerciseIndex];
  const totalExercises = exerciseStates.length;
  const completedExercisesCount = exerciseStates.filter(ex =>
    ex.sets.some(s => s.completed)
  ).length;

  return (
    <div style={{ paddingBottom: '20px' }}>
      {/* Шапка */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 'var(--spacing-lg)'
      }}>
        <button
          onClick={finishWorkout}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-primary)',
            fontSize: '0.9em'
          }}
        >
          ← Завершить
        </button>
        <span style={{
          fontFamily: 'var(--font-mono)',
          fontSize: '0.9em',
          color: 'var(--text-muted)'
        }}>
          {completedExercisesCount}/{totalExercises}
        </span>
      </div>

      {/* Большая фотография текущего упражнения */}
      {(() => {
        const photo = currentExercise ? getExerciseImage(currentExercise.exerciseName) : null;
        return photo ? (
          <div style={{
            position: 'relative',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            marginBottom: 'var(--spacing-md)',
            width: '100%',
            background: '#1a1a1a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '200px',
            maxHeight: '400px'
          }}>
            <img
              src={photo}
              alt={currentExercise?.exerciseName}
              style={{
                width: '100%',
                height: '100%',
                maxHeight: '400px',
                objectFit: 'contain',
                background: '#1a1a1a'
              }}
            />
            <div style={{
              position: 'absolute',
              top: 'var(--spacing-sm)',
              left: 'var(--spacing-sm)',
              background: 'rgba(0,0,0,0.7)',
              backdropFilter: 'blur(10px)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-full)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85em',
              color: '#fff',
              fontWeight: 700
            }}>
              {currentExerciseIndex + 1} / {exerciseStates.length}
            </div>
          </div>
        ) : null;
      })()}

      {/* Название упражнения */}
      <h2 style={{
        fontFamily: 'var(--font-primary)',
        fontWeight: 800,
        fontSize: '1.6em',
        color: 'var(--text-primary)',
        margin: '0 0 var(--spacing-lg) 0',
        textTransform: 'uppercase'
      }}>
        {currentExercise?.exerciseName}
      </h2>

       {/* Таблица подходов */}
       <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-muted)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-sm)',
        marginBottom: 'var(--spacing-lg)',
        maxWidth: '100%',
        boxSizing: 'border-box',
        overflow: 'hidden'
      }}>
        {/* Заголовок таблицы */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '24px 1fr 1fr 32px',
          gap: 'var(--spacing-xs)',
          marginBottom: 'var(--spacing-xs)',
          paddingBottom: 'var(--spacing-xs)',
          borderBottom: '1px solid var(--border-muted)'
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.7em', textAlign: 'center' }}>#</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.7em', textAlign: 'center' }}>Кг</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.7em', textAlign: 'center' }}>Повт</span>
          <span></span>
        </div>

        {currentExercise?.sets.map((set, idx) => {
          const isCompleted = set.completed;
          const isFirstIncomplete = !isCompleted && currentExercise.sets.slice(0, idx).every(s => s.completed);

          const borderColor = isCompleted
            ? 'var(--border-muted)'
            : isFirstIncomplete
            ? 'var(--accent-lime)'
            : 'var(--text-primary)';

          const inputOpacity = isCompleted ? 0.5 : 1;
          const isEditable = isFirstIncomplete;

          const checkboxBackground = isCompleted ? 'var(--accent-lime)' : 'var(--bg-elevated)';
          const checkboxBorder = isCompleted ? 'none' : isFirstIncomplete ? '2px solid var(--accent-lime)' : '2px solid var(--border-muted)';
          const checkboxColor = isCompleted ? '#000' : isFirstIncomplete ? 'var(--accent-lime)' : 'var(--text-muted)';
          const checkboxOpacity = isCompleted ? 0.5 : isFirstIncomplete ? 1 : 0.3;
          const checkboxCursor = isFirstIncomplete ? 'pointer' : 'default';

          const inputGroupStyle: React.CSSProperties = {
            display: 'grid',
            gridTemplateColumns: '28px 1fr 28px',
            height: '36px',
            border: `1px solid ${borderColor}`,
            borderRadius: 'var(--radius-sm)',
            overflow: 'hidden',
            background: 'var(--bg-elevated)',
            opacity: inputOpacity
          };

          const adjustBtnStyle: React.CSSProperties = {
            background: 'var(--bg-elevated)',
            border: 'none',
            color: isEditable ? 'var(--text-primary)' : 'var(--text-muted)',
            cursor: isEditable ? 'pointer' : 'default',
            fontSize: '1.1em',
            fontWeight: 700,
            padding: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all var(--transition-fast)',
            fontFamily: 'var(--font-mono)'
          };

          const inputStyle: React.CSSProperties = {
            background: 'var(--bg-elevated)',
            border: 'none',
            borderLeft: `1px solid ${borderColor}`,
            borderRight: `1px solid ${borderColor}`,
            color: 'var(--text-primary)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.95em',
            padding: '0 4px',
            textAlign: 'center',
            outline: 'none',
            width: '100%',
            cursor: isEditable ? 'text' : 'default'
          };

          return (
            <div
              key={idx}
              style={{
                display: 'grid',
                gridTemplateColumns: '24px 1fr 1fr 32px',
                gap: 'var(--spacing-xs)',
                alignItems: 'center',
                padding: '4px 0',
                borderBottom: idx < currentExercise.sets.length - 1 ? '1px solid var(--border-muted)' : 'none',
                opacity: isCompleted ? 0.6 : 1
              }}
            >
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8em',
                color: isFirstIncomplete ? 'var(--accent-lime)' : 'var(--text-secondary)',
                fontWeight: isFirstIncomplete ? 700 : 400,
                textAlign: 'center'
              }}>
                {idx + 1}
              </span>

              {/* Вес */}
              <div style={inputGroupStyle}>
                <button
                  onClick={() => adjustSet(currentExerciseIndex, idx, 'weight', -2.5)}
                  disabled={!isEditable}
                  style={adjustBtnStyle}
                >
                  −
                </button>
                <input
                  type="number"
                  value={set.weight}
                  onChange={(e) => updateSet(currentExerciseIndex, idx, 'weight', e.target.value)}
                  placeholder="0"
                  disabled={!isEditable}
                  style={inputStyle}
                />
                <button
                  onClick={() => adjustSet(currentExerciseIndex, idx, 'weight', 2.5)}
                  disabled={!isEditable}
                  style={adjustBtnStyle}
                >
                  +
                </button>
              </div>

              {/* Повторы */}
              <div style={inputGroupStyle}>
                <button
                  onClick={() => adjustSet(currentExerciseIndex, idx, 'reps', -1)}
                  disabled={!isEditable}
                  style={adjustBtnStyle}
                >
                  −
                </button>
                <input
                  type="number"
                  value={set.reps}
                  onChange={(e) => updateSet(currentExerciseIndex, idx, 'reps', e.target.value)}
                  placeholder="0"
                  disabled={!isEditable}
                  style={inputStyle}
                />
                <button
                  onClick={() => adjustSet(currentExerciseIndex, idx, 'reps', 1)}
                  disabled={!isEditable}
                  style={adjustBtnStyle}
                >
                  +
                </button>
              </div>

              <button
                onClick={() => {
                  if (isFirstIncomplete) {
                    const isLastSet = idx === currentExercise.sets.length - 1;
                    toggleSetComplete(currentExerciseIndex, idx, isLastSet);
                    
                    if (isLastSet) {
                      if (currentExerciseIndex < exerciseStates.length - 1) {
                        startTransitionTimer();
                      } else {
                        const skippedIndex = findFirstSkippedIndex();
                        if (skippedIndex !== -1) {
                          cancelTransitionTimer();
                          setCurrentExerciseIndex(skippedIndex);
                        } else {
                          setLastSetCompleted(true);
                        }
                      }
                    }
                  }
                }}
                disabled={!isFirstIncomplete}
                style={{
                  width: '32px',
                  height: '36px',
                  background: checkboxBackground,
                  border: checkboxBorder,
                  borderRadius: 'var(--radius-sm)',
                  color: checkboxColor,
                  cursor: checkboxCursor,
                  fontSize: '1.2em',
                  fontWeight: 700,
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all var(--transition-fast)',
                  opacity: checkboxOpacity
                }}
              >
                {isCompleted ? '✓' : '○'}
              </button>
            </div>
          );
        })}

        <button
          onClick={() => addSet(currentExerciseIndex)}
          style={{
            width: '100%',
            marginTop: 'var(--spacing-sm)',
            padding: 'var(--spacing-xs)',
            background: 'var(--bg-elevated)',
            border: '1px dashed var(--border-muted)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            fontFamily: 'var(--font-primary)',
            fontSize: '0.85em',
            boxSizing: 'border-box'
          }}
        >
          + Добавить подход
        </button>
      </div>

      {/* Кнопки навигации */}
      {!lastSetCompleted && !isAllExercisesCompleted() && (
        <div style={{
          display: 'flex',
          gap: 'var(--spacing-sm)',
          marginBottom: 'var(--spacing-lg)'
        }}>
          <button
            onClick={skipExercise}
            disabled={currentExerciseIndex === exerciseStates.length - 1}
            style={{
              flex: 1,
              padding: 'var(--spacing-md)',
              background: 'transparent',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              color: currentExerciseIndex === exerciseStates.length - 1
                ? 'var(--text-muted)'
                : 'var(--text-secondary)',
              cursor: currentExerciseIndex === exerciseStates.length - 1 ? 'default' : 'pointer',
              fontFamily: 'var(--font-primary)',
              fontWeight: 600,
              fontSize: '1em'
            }}
          >
            Пропустить
          </button>

          {transitionTimer !== null ? (
            <button
              onClick={goToNextExercise}
              style={{
                flex: 1,
                padding: 'var(--spacing-md)',
                background: 'var(--accent-lime)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: '#000',
                cursor: 'pointer',
                fontFamily: 'var(--font-primary)',
                fontWeight: 800,
                fontSize: '1em',
                textTransform: 'uppercase',
                letterSpacing: '0.02em'
              }}
            >
              Следующее ({transitionTimer})
            </button>
          ) : (
            <button
              onClick={completeCurrentSet}
              style={{
                flex: 1,
                padding: 'var(--spacing-md)',
                background: '#000000',
                border: '1px solid var(--color-green)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--color-green)',
                cursor: 'pointer',
                fontFamily: 'var(--font-primary)',
                fontWeight: 800,
                fontSize: '1em',
                textTransform: 'uppercase',
                letterSpacing: '0.02em'
              }}
            >
              Выполнено
            </button>
          )}
        </div>
      )}

      {/* Лента упражнений */}
      <div style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-muted)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-md)',
        marginBottom: 'var(--spacing-lg)'
      }}>
        <p style={{
          fontFamily: 'var(--font-primary)',
          fontSize: '0.8em',
          color: 'var(--text-muted)',
          margin: '0 0 var(--spacing-sm) 0',
          textTransform: 'uppercase',
          letterSpacing: '0.05em'
        }}>
          Прогресс
        </p>
        <div 
          ref={scrollContainerRef}
          style={{
            display: 'flex',
            gap: 'var(--spacing-sm)',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            WebkitOverflowScrolling: 'touch',
            paddingBottom: 'var(--spacing-xs)',
            scrollbarWidth: 'thin',
            scrollbarColor: 'var(--border-muted) transparent'
          }}
        >
          {exerciseStates.map((ex, idx) => {
            const isCurrent = idx === currentExerciseIndex;
            const isCompleted = ex.sets.every(s => s.completed);
            const isSkipped = !isCompleted && idx < currentExerciseIndex;

            let borderColor = 'var(--accent-lime)';
            if (isCurrent) borderColor = 'var(--accent-lime)';
            else if (isCompleted) borderColor = 'var(--border-muted)';
            else if (isSkipped) borderColor = 'var(--color-yellow)';

            const photo = getExerciseImage(ex.exerciseName);

            return (
              <button
                key={idx}
                ref={(el) => { exerciseRefs.current[idx] = el; }}
                onClick={() => {
                  if (idx !== currentExerciseIndex) {
                    cancelTransitionTimer();
                    setCurrentExerciseIndex(idx);
                  }
                }}
                disabled={isCurrent}
                style={{
                  position: 'relative',
                  flexShrink: 0,
                  width: '72px',
                  height: '72px',
                  scrollSnapAlign: 'start',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: photo 
                    ? '#000' 
                    : 'linear-gradient(135deg, #ADFA04 0%, #8FD100 100%)',
                  border: `2px solid ${borderColor}`,
                  borderRadius: 'var(--radius-md)',
                  cursor: isCurrent ? 'default' : 'pointer',
                  overflow: 'hidden',
                  padding: 0,
                  transition: 'all var(--transition-fast)',
                  opacity: isCurrent ? 1 : (isCompleted ? 0.5 : 1)
                }}
              >
                {photo ? (
                  <>
                    <img
                      src={photo}
                      alt={ex.exerciseName}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                    {isCompleted && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }} />
                    )}
                    {isCompleted && (
                      <div style={{
                        position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: 'var(--accent-lime)', fontSize: '1.8em', fontWeight: 700
                      }}>
                        ✓
                      </div>
                    )}
                  </>
                ) : (
                  <span style={{
                    fontFamily: 'var(--font-primary)', fontSize: '2em', fontWeight: 800, color: '#000',
                    opacity: isCompleted ? 0.4 : 1
                  }}>
                    {ex.exerciseName.charAt(0).toUpperCase()}
                  </span>
                )}
                
                <span style={{
                  position: 'absolute', top: '2px', left: '4px', fontFamily: 'var(--font-mono)',
                  fontSize: '0.7em', fontWeight: 700, color: photo ? '#fff' : '#000',
                  textShadow: photo ? '0 1px 3px rgba(0,0,0,0.8)' : 'none', opacity: 0.9
                }}>
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Кнопка "Завершить тренировку" */}
      {(lastSetCompleted || isAllExercisesCompleted()) && (
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-lg)' }}>
          <button
            onClick={finishWorkout}
            style={{
              flex: 1, padding: 'var(--spacing-md)', background: 'var(--accent-lime)', border: 'none',
              borderRadius: 'var(--radius-md)', color: '#000', cursor: 'pointer', fontFamily: 'var(--font-primary)',
              fontWeight: 800, fontSize: '1em', textTransform: 'uppercase', letterSpacing: '0.02em'
            }}
          >
            Завершить тренировку
          </button>
        </div>
      )}

      {/* Заметки */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <label style={{
          display: 'block', marginBottom: 'var(--spacing-xs)', fontSize: '0.85em',
          color: 'var(--text-secondary)', fontFamily: 'var(--font-primary)'
        }}>
          💬 Заметка (необязательно)
        </label>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Как прошла тренировка?"
          rows={2}
          style={{
            width: '100%', padding: 'var(--spacing-sm)', background: 'var(--bg-elevated)',
            border: '1px solid var(--border-muted)', color: 'var(--text-primary)',
            borderRadius: 'var(--radius-sm)', fontSize: '0.95em', boxSizing: 'border-box',
            resize: 'vertical', fontFamily: 'var(--font-primary)'
          }}
        />
      </div>

       {/* Таймер отдыха */}
       {timer !== null && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.95)',
            zIndex: 400,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--spacing-lg)'
          }}
        >
          <p style={{
            fontFamily: 'var(--font-primary)',
            fontSize: '1em',
            color: 'var(--text-secondary)',
            marginBottom: 'var(--spacing-lg)',
            textTransform: 'uppercase',
            letterSpacing: '0.1em'
          }}>
            Отдых
          </p>

          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '5em',
            fontWeight: 700,
            color: 'var(--accent-orange)',
            marginBottom: 'var(--spacing-xl)'
          }}>
            {formatTime(timerSeconds)}
          </div>

          <div style={{
            display: 'flex',
            gap: 'var(--spacing-lg)',
            marginBottom: 'var(--spacing-xl)'
          }}>
            <button
              onClick={() => setTimerSeconds(prev => Math.max(0, prev - 15))}
              style={{
                padding: 'var(--spacing-md) var(--spacing-lg)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-muted)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                fontSize: '1.1em'
              }}
            >
              -15с
            </button>
            <button
              onClick={() => {
                if (timerRef.current) clearInterval(timerRef.current);
                setTimer(null);
              }}
              style={{
                padding: 'var(--spacing-md) var(--spacing-lg)',
                background: 'var(--accent-lime)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: '#000',
                cursor: 'pointer',
                fontFamily: 'var(--font-primary)',
                fontWeight: 700,
                fontSize: '1em'
              }}
            >
              Пропустить
            </button>
            <button
              onClick={() => setTimerSeconds(prev => prev + 15)}
              style={{
                padding: 'var(--spacing-md) var(--spacing-lg)',
                background: 'var(--bg-elevated)',
                border: '1px solid var(--border-muted)',
                borderRadius: 'var(--radius-md)',
                color: 'var(--text-primary)',
                cursor: 'pointer',
                fontFamily: 'var(--font-mono)',
                fontSize: '1.1em'
              }}
            >
              +15с
            </button>
          </div>

          {/* 🔥 НОВАЯ КНОПКА: Изменить время отдыха для всей тренировки */}
          <button
            onClick={async () => {
              if (!workout) return;
              const currentRest = workout.exercises[currentExerciseIndex]?.restTime || 90;
              
              const newRestStr = window.prompt(
                `Текущее время отдыха: ${currentRest} сек.\n\nВведите новое время отдыха (в секундах) для ВСЕХ упражнений в этой тренировке:`,
                String(currentRest)
              );
              
              if (newRestStr !== null) {
                const newRest = parseInt(newRestStr, 10);
                if (!isNaN(newRest) && newRest > 0) {
                  // 1. Обновляем локальный стейт
                  const updatedWorkout = {
                    ...workout,
                    exercises: workout.exercises.map(ex => ({ ...ex, restTime: newRest }))
                  };
                  setWorkout(updatedWorkout);

                  // 2. Сохраняем изменения в базу данных (в шаблон тренировки)
                  await workoutTemplateService.update(workout.id!, {
                    exercises: updatedWorkout.exercises
                  });

                  // 3. Перезапускаем текущий таймер с новым временем
                  startTimer(newRest);
                  
                  alert(`✅ Время отдыха изменено на ${newRest} сек. для всей тренировки!`);
                } else {
                  alert('❌ Пожалуйста, введите корректное число секунд.');
                }
              }
            }}
            style={{
              marginTop: 'var(--spacing-md)',
              background: 'transparent',
              border: '1px dashed var(--border-muted)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-secondary)',
              padding: 'var(--spacing-sm) var(--spacing-md)',
              cursor: 'pointer',
              fontFamily: 'var(--font-primary)',
              fontSize: '0.85em',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = 'var(--accent-lime)';
              e.currentTarget.style.color = 'var(--accent-lime)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = 'var(--border-muted)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            ⚙️ Изменить время отдыха для всех упражнений
          </button>
        </div>
      )}

      {/* Модалка нового рекорда */}
      {showRecordModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.9)',
            zIndex: 600,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--spacing-lg)'
          }}
        >
          <div style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-muted)',
            borderRadius: 'var(--radius-lg)',
            padding: 'var(--spacing-xl)',
            textAlign: 'center',
            maxWidth: '360px',
            width: '100%',
            // 🔥 КЛЮЧ: ограничиваем высоту и делаем flex-колонку
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{ fontSize: '3.5em', marginBottom: 'var(--spacing-sm)', flexShrink: 0 }}>
              🏆
            </div>
            <h3 style={{
              fontFamily: 'var(--font-primary)',
              fontWeight: 800,
              fontSize: '1.4em',
              color: 'var(--accent-lime)',
              margin: '0 0 var(--spacing-md) 0',
              textTransform: 'uppercase',
              flexShrink: 0
            }}>
              Новый рекорд!
            </h3>
            
            {/* 🔥 ПРОКРУЧИВАЕМЫЙ список рекордов */}
            <div style={{ 
              marginBottom: 'var(--spacing-lg)',
              flex: 1,
              overflowY: 'auto',
              // Красивый скроллбар
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--border-muted) transparent'
            }}>
              {newRecords.map((record, idx) => (
                <div
                  key={idx}
                  style={{
                    background: 'var(--bg-surface)',
                    borderRadius: 'var(--radius-md)',
                    padding: 'var(--spacing-sm) var(--spacing-md)',
                    marginBottom: idx < newRecords.length - 1 ? 'var(--spacing-sm)' : 0
                  }}
                >
                  <div style={{
                    fontFamily: 'var(--font-primary)',
                    fontWeight: 600,
                    fontSize: '0.95em',
                    color: 'var(--text-primary)',
                    marginBottom: '4px'
                  }}>
                    {record.exerciseName}
                  </div>
                  <div style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '1.3em',
                    fontWeight: 700,
                    color: 'var(--accent-lime)'
                  }}>
                    {record.weight} кг
                  </div>
                  {record.oldRecord && (
                    <div style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.8em',
                      color: 'var(--text-muted)',
                      marginTop: '2px'
                    }}>
                      было: {record.oldRecord} кг
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* 🔥 Кнопка всегда видна внизу */}
            <button
              onClick={() => {
                setShowRecordModal(false);
                setNewRecords([]);
                onFinish();
              }}
              style={{
                width: '100%',
                padding: 'var(--spacing-md)',
                background: 'var(--accent-lime)',
                border: 'none',
                borderRadius: 'var(--radius-md)',
                color: '#000',
                cursor: 'pointer',
                fontFamily: 'var(--font-primary)',
                fontWeight: 800,
                fontSize: '1em',
                textTransform: 'uppercase',
                flexShrink: 0 // 🔥 Кнопка никогда не сожмётся
              }}
            >
              Отлично!
            </button>
          </div>
        </div>
      )}
    
      {/* Подтверждение завершения */}
      {showFinishConfirm && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.9)',
          zIndex: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-lg)'
        }}>
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-muted)',
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)', textAlign: 'center', maxWidth: '320px'
          }}>
            <h3 style={{ fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1.2em', color: 'var(--text-primary)', margin: '0 0 var(--spacing-md) 0' }}>
              Завершить тренировку?
            </h3>
            <p style={{ fontFamily: 'var(--font-primary)', fontSize: '0.9em', color: 'var(--text-secondary)', margin: '0 0 var(--spacing-lg) 0' }}>
              Выполнено подходов: {exerciseStates.reduce((acc, ex) => acc + ex.sets.filter(s => s.completed).length, 0)}
            </p>
            <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
              <button onClick={() => setShowFinishConfirm(false)} style={{
                flex: 1, padding: 'var(--spacing-md)', background: 'var(--bg-surface)',
                border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', color: 'var(--color-green)',
                cursor: 'pointer', fontFamily: 'var(--font-primary)', fontWeight: 700
              }}>
                Продолжить
              </button>
              <button onClick={saveSession} style={{
                flex: 1, padding: 'var(--spacing-md)', background: 'var(--color-red)',
                border: 'none', borderRadius: 'var(--radius-md)', color: '#fff', cursor: 'pointer',
                fontFamily: 'var(--font-primary)', fontWeight: 700
              }}>
                Завершить
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}