// src/components/ProgramList.tsx
import { useEffect, useRef, useState } from 'react';
import { getWorkoutCardGradient, getWorkoutCardAccent } from '../utils/workoutPhotos';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { programService, workoutTemplateService, exerciseService } from '../db';
import { readyPrograms } from '../data/seed';
import type { Program, WorkoutTemplate, Exercise } from '../types';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';

interface ProgramListProps {
  onStartWorkout: (workoutId: number) => void;
  onCreateWorkout: (programId?: number) => void;
  onEditWorkout: (workoutId: number) => void;
  activeProgramId?: number; // <-- Добавь эту строку
}

// ===== Перетаскиваемая тренировка =====
function SortableWorkout({
  workout, children, onHandleDown
}: {
  workout: WorkoutTemplate;
  children: React.ReactNode;
  onHandleDown: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `workout-${workout.id}` });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.6 : 1 }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-xs)' }}>
        <div
          {...attributes}
          {...listeners}
          onClick={onHandleDown}
          style={{
            cursor: 'grab',
            padding: '14px 6px',
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-muted)',
            fontSize: '0.9em',
            userSelect: 'none',
            touchAction: 'none',
            marginTop: '15px',
            flexShrink: 0,
            border: '1px solid var(--border-muted)'
          }}
          title="Тап — сделать активной, перетаскивание — изменить порядок"
        >
          ⋮⋮
        </div>
        <div style={{ flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

// ===== Перетаскиваемый комплекс =====
function SortableProgram({
  program, children
}: {
  program: Program;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: `program-${program.id}` });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform), transition,
        opacity: isDragging ? 0.6 : 1, marginBottom: 'var(--spacing-lg)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)' }}>
        <div
          {...attributes}
          {...listeners}
          style={{
            cursor: 'grab',
            padding: '14px 6px',
            background: 'var(--bg-elevated)',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--text-muted)',
            fontSize: '0.9em',
            userSelect: 'none',
            touchAction: 'none',
            flexShrink: 0,
            border: '1px solid var(--border-muted)'
          }}
          title="Перетащи для изменения порядка комплексов"
        >
          ⋮⋮
        </div>
        <div style={{ flex: 1 }}>{children}</div>
      </div>
    </div>
  );
}

export default function ProgramList({ onStartWorkout, onCreateWorkout, onEditWorkout }: ProgramListProps) {
  const [programs, setPrograms] = useState<Program[]>([]);
  const [workouts, setWorkouts] = useState<WorkoutTemplate[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [expandedProgramId, setExpandedProgramId] = useState<number | null>(null);
  const [expandedWorkoutId, setExpandedWorkoutId] = useState<number | null>(null);
  const [showStandalone, setShowStandalone] = useState(true);

  const [showMenu, setShowMenu] = useState(false);
  const [showCreateProgram, setShowCreateProgram] = useState(false);
  const [showReadyPrograms, setShowReadyPrograms] = useState(false);
  const [newProgramName, setNewProgramName] = useState('');

  const [confirmState, setConfirmState] = useState<{ title: string; message: string; action: () => void } | null>(null);
  const [moveState, setMoveState] = useState<{ workout: WorkoutTemplate } | null>(null);

  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const longPressTimer = useRef<number | null>(null);

  // ===== АКТИВНАЯ ТРЕНИРОВКА =====
  const [activeMap, setActiveMap] = useState<Record<string, number>>(() => {
    try {
      return JSON.parse(localStorage.getItem('fitness_active_workouts') || '{}');
    } catch {
      return {};
    }
  });

  const groupKeyOf = (programId?: number) => (programId ? `p-${programId}` : 'standalone');

  const setActiveWorkout = (programId: number | undefined, workoutId: number) => {
    const key = groupKeyOf(programId);
    setActiveMap(prev => {
      const next = { ...prev };
      
      // Если эта тренировка уже активна — снимаем выделение
      if (next[key] === workoutId) {
        delete next[key];
      } else {
        next[key] = workoutId;
      }
      
      try { 
        localStorage.setItem('fitness_active_workouts', JSON.stringify(next)); 
      } catch {}
      return next;
    });
  };

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const [p, w, e] = await Promise.all([
      programService.getAll(),
      workoutTemplateService.getAll(),
      exerciseService.getAll()
    ]);
    p.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    w.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    setPrograms(p);
    setWorkouts(w);
    setExercises(e);
  };

  const exerciseName = (id: number) => exercises.find(e => e.id === id)?.name || 'Неизвестно';

  const standaloneWorkouts = workouts.filter(w => !w.programId);
  const workoutsByProgram = new Map<number, WorkoutTemplate[]>();
  for (const w of workouts) {
    if (w.programId) {
      if (!workoutsByProgram.has(w.programId)) workoutsByProgram.set(w.programId, []);
      workoutsByProgram.get(w.programId)!.push(w);
    }
  }
  for (const [, list] of workoutsByProgram) {
    list.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }

  const resolveActive = (list: WorkoutTemplate[], programId?: number) => {
    const key = groupKeyOf(programId);
    const chosen = activeMap[key];
    const chosenExists = chosen !== undefined && list.some(w => w.id === chosen);
    return chosenExists ? chosen : null;
  };

  const createProgram = async () => {
    if (!newProgramName.trim()) return;
    const maxOrder = Math.max(-1, ...programs.map(p => p.order ?? 0));
    const id = await programService.add({
      name: newProgramName.trim(),
      createdAt: new Date().toISOString(),
      order: maxOrder + 1
    });
    setNewProgramName('');
    setShowCreateProgram(false);
    setExpandedProgramId(id);
    await loadData();
  };

  const handleProgramDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = String(active.id).replace('program-', '');
    const overId = String(over.id).replace('program-', '');

    const oldIndex = programs.findIndex(p => String(p.id) === activeId);
    const newIndex = programs.findIndex(p => String(p.id) === overId);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(programs, oldIndex, newIndex);
    setPrograms(newOrder);
    for (let i = 0; i < newOrder.length; i++) {
      await programService.update(newOrder[i].id!, { order: i });
    }
  };

  const handleWorkoutDragEnd = async (event: DragEndEvent, programId: number) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeId = String(active.id).replace('workout-', '');
    const overId = String(over.id).replace('workout-', '');

    const list = workoutsByProgram.get(programId) || [];
    const oldIndex = list.findIndex(w => String(w.id) === activeId);
    const newIndex = list.findIndex(w => String(w.id) === overId);
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(list, oldIndex, newIndex);
    for (let i = 0; i < newOrder.length; i++) {
      await workoutTemplateService.update(newOrder[i].id!, { order: i });
    }

    setActiveWorkout(programId, parseInt(activeId));
    await loadData();
  };

  const askDeleteProgram = (program: Program) => {
    const programWorkouts = workoutsByProgram.get(program.id!) || [];
    const count = programWorkouts.length;
    const totalExercises = programWorkouts.reduce((acc, w) => acc + w.exercises.length, 0);

    setConfirmState({
      title: 'Удалить комплекс?',
      message: count > 0
        ? `«${program.name}» будет удалён вместе со всеми тренировками (${count}) и их упражнениями (${totalExercises}). История выполненных тренировок сохранится.`
        : `«${program.name}» будет удалён. Тренировок внутри нет.`,
      action: async () => {
        for (const w of programWorkouts) {
          await workoutTemplateService.delete(w.id!);
          if (expandedWorkoutId === w.id) setExpandedWorkoutId(null);
        }
        await programService.delete(program.id!);
        if (expandedProgramId === program.id) setExpandedProgramId(null);
        exitSelectionMode();
        await loadData();
      }
    });
  };

  const askDeleteWorkout = (workout: WorkoutTemplate) => {
    setConfirmState({
      title: 'Удалить тренировку?',
      message: `«${workout.name}» и все её упражнения (${workout.exercises.length}) будут удалены. История выполненных тренировок сохранится.`,
      action: async () => {
        await workoutTemplateService.delete(workout.id!);
        if (expandedWorkoutId === workout.id) setExpandedWorkoutId(null);
        await loadData();
      }
    });
  };

  const askDeleteExercise = (workout: WorkoutTemplate, index: number) => {
    setConfirmState({
      title: 'Удалить упражнение?',
      message: `«${exerciseName(workout.exercises[index].exerciseId)}» будет удалено из тренировки «${workout.name}».`,
      action: async () => {
        const updated = workout.exercises
          .filter((_, i) => i !== index)
          .map((we, i) => ({ ...we, order: i }));
        await workoutTemplateService.update(workout.id!, { exercises: updated });
        await loadData();
      }
    });
  };

  const askDeleteSelected = (workout: WorkoutTemplate) => {
    const indexes = [...selectedKeys]
      .filter(k => k.startsWith(`${workout.id}:`))
      .map(k => parseInt(k.split(':')[1]));
    if (indexes.length === 0) return;

    setConfirmState({
      title: 'Удалить выбранные упражнения?',
      message: `Будет удалено упражнений: ${indexes.length} из тренировки «${workout.name}».`,
      action: async () => {
        const updated = workout.exercises
          .filter((_, i) => !indexes.includes(i))
          .map((we, i) => ({ ...we, order: i }));
        await workoutTemplateService.update(workout.id!, { exercises: updated });
        exitSelectionMode();
        await loadData();
      }
    });
  };

  const moveWorkout = async (targetProgramId: number | undefined) => {
    if (!moveState) return;
    await workoutTemplateService.update(moveState.workout.id!, { programId: targetProgramId });
    setMoveState(null);
    await loadData();
  };

  const enterSelectionMode = (key: string) => {
    setSelectionMode(true);
    setSelectedKeys(new Set([key]));
    if (navigator.vibrate) navigator.vibrate(40);
  };

  const exitSelectionMode = () => {
    setSelectionMode(false);
    setSelectedKeys(new Set());
  };

  const toggleKey = (key: string) => {
    setSelectedKeys(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      if (next.size === 0) setSelectionMode(false);
      return next;
    });
  };

  const startLongPress = (key: string) => {
    longPressTimer.current = window.setTimeout(() => enterSelectionMode(key), 500);
  };

  const cancelLongPress = () => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const diffDays = Math.floor((Date.now() - date.getTime()) / 86400000);
    let daysAgo = 'сегодня';
    if (diffDays === 1) daysAgo = 'вчера';
    else if (diffDays > 1 && diffDays < 7) daysAgo = `${diffDays} дня назад`;
    else if (diffDays >= 7) daysAgo = `${diffDays} дней назад`;
    return `${date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} • ${daysAgo}`;
  };

    // Функция для получения пути к обложке комплекса
    const getProgramCover = (programName: string) => {
      // Кодируем имя, чтобы пробелы и кириллица корректно работали в URL
      return `/programs/${encodeURIComponent(programName)}.png`;
    };

  const renderExercises = (workout: WorkoutTemplate) => {
    const workoutSelectedCount = [...selectedKeys].filter(k => k.startsWith(`${workout.id}:`)).length;

    return (
      <div style={{ marginTop: 'var(--spacing-md)', borderTop: '1px solid var(--border-muted)', paddingTop: 'var(--spacing-md)' }}>
        {selectionMode && workoutSelectedCount > 0 && (
          <div style={{
            display: 'flex', alignItems: 'center', gap: 'var(--spacing-xs)',
            background: 'var(--bg-elevated)', padding: 'var(--spacing-sm)', borderRadius: 'var(--radius-sm)', marginBottom: 'var(--spacing-sm)'
          }}>
            <span style={{ color: 'var(--text-primary)', flex: 1, fontSize: '0.9em' }}>
              Выбрано: {workoutSelectedCount}
            </span>
            <Button variant="danger" size="sm" onClick={() => askDeleteSelected(workout)}>
              Удалить
            </Button>
            <Button variant="ghost" size="sm" onClick={exitSelectionMode}>
              Отмена
            </Button>
          </div>
        )}

        {workout.exercises.length === 0 ? (
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--spacing-sm)', fontSize: '0.9em' }}>
            В тренировке пока нет упражнений
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 'var(--spacing-xs)' }}>
            {workout.exercises.map((we, idx) => {
              const key = `${workout.id}:${idx}`;
              const isSelected = selectedKeys.has(key);

              return (
                <div
                  key={key}
                  onPointerDown={() => startLongPress(key)}
                  onPointerUp={cancelLongPress}
                  onPointerLeave={cancelLongPress}
                  onPointerCancel={cancelLongPress}
                  onClick={() => { if (selectionMode) toggleKey(key); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)',
                    background: isSelected ? 'var(--bg-elevated)' : 'var(--bg-surface)',
                    border: isSelected ? '1px solid var(--color-blue)' : '1px solid var(--border-muted)',
                    padding: 'var(--spacing-sm) var(--spacing-md)', borderRadius: 'var(--radius-sm)',
                    cursor: selectionMode ? 'pointer' : 'default',
                    userSelect: 'none', WebkitUserSelect: 'none', touchAction: 'pan-y'
                  } as React.CSSProperties}
                >
                  {selectionMode && (
                    <span style={{ color: isSelected ? 'var(--color-blue)' : 'var(--text-muted)', fontSize: '1.1em' }}>
                      {isSelected ? '☑' : '☐'}
                    </span>
                  )}
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.85em', width: '18px', fontFamily: 'var(--font-mono)' }}>{idx + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ color: 'var(--text-primary)', fontSize: '0.95em' }}>{exerciseName(we.exerciseId)}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8em', marginTop: '2px', fontFamily: 'var(--font-mono)' }}>
                      {we.plannedSets || 3} подх. • отдых {we.restTime || 90}с
                    </div>
                  </div>
                  {!selectionMode && (
                    <button
                      onClick={(e) => { e.stopPropagation(); askDeleteExercise(workout, idx); }}
                      style={{ background: 'transparent', border: 'none', color: 'var(--color-red)', cursor: 'pointer', fontSize: '1.1em', padding: '4px' }}
                    >
                      ×
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {!selectionMode && (
          <>
            <Button
              variant="ghost"
              fullWidth
              onClick={() => onEditWorkout(workout.id!)}
              style={{ marginTop: 'var(--spacing-sm)', border: '1px dashed var(--border-muted)' }}
            >
              Редактировать тренировку
            </Button>
            {workout.exercises.length > 1 && (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.75em', textAlign: 'center', margin: 'var(--spacing-xs) 0 0' }}>
                Долгое нажатие на упражнение — выбрать несколько
              </p>
            )}
          </>
        )}
      </div>
    );
  };

  const renderWorkoutCard = (
    workout: WorkoutTemplate,
    isActive: boolean,
    isUserChoice: boolean
  ) => {
    const isExpanded = expandedWorkoutId === workout.id;
    const gradientIndex = workout.id ? workout.id % 10 : 0;

    return (
      <div style={{
        position: 'relative',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-muted)',
        borderLeft: `4px solid ${getWorkoutCardAccent(gradientIndex)}`,
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        padding: 'var(--spacing-md)',
        marginBottom: 'var(--spacing-sm)'
      }}>
        {/* Лёгкий градиентный фон */}
        <div style={{
          position: 'absolute',
          inset: 0,
          background: getWorkoutCardGradient(gradientIndex),
          pointerEvents: 'none',
          zIndex: 0
        }} />

        {/* Контент карточки */}
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div
              onClick={() => {
                setActiveWorkout(workout.programId, workout.id!);
                setExpandedWorkoutId(isExpanded ? null : workout.id!);
                exitSelectionMode();
              }}
              style={{ flex: 1, cursor: 'pointer' }}
            >
              <h4 style={{ color: 'var(--text-primary)', margin: 0, fontSize: '1.05em', fontFamily: 'var(--font-primary)', fontWeight: 700 }}>
                {isActive && (
                  <span style={{ color: 'var(--accent-lime)', marginRight: '6px' }}>●</span>
                )}
                {workout.name}
                {isActive && (
                  <span style={{ color: 'var(--accent-lime)', fontSize: '0.72em', marginLeft: 'var(--spacing-xs)' }}>
                    {isUserChoice ? '← Активная' : '← Выбрана'}
                  </span>
                )}
              </h4>
              <p style={{ color: 'var(--text-muted)', margin: 'var(--spacing-xs) 0 0', fontSize: '0.85em', fontFamily: 'var(--font-mono)' }}>
                {workout.exercises.length} упр. {isExpanded ? '▼' : '▶'}
                {workout.lastCompletedAt && <span style={{ marginLeft: 'var(--spacing-xs)' }}>• {formatDate(workout.lastCompletedAt)}</span>}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => onEditWorkout(workout.id!)}
                title="Редактировать"
                style={{ background: 'transparent', border: 'none', color: 'var(--color-yellow)', cursor: 'pointer', fontSize: '1.1em', padding: '4px' }}
              >✏️</button>
              <button
                onClick={() => setMoveState({ workout })}
                title="Перенести в другой комплекс"
                style={{ background: 'transparent', border: 'none', color: 'var(--color-blue)', cursor: 'pointer', fontSize: '1.1em', padding: '4px' }}
              >📦</button>
              <button
                onClick={() => askDeleteWorkout(workout)}
                title="Удалить"
                style={{ background: 'transparent', border: 'none', color: 'var(--color-red)', cursor: 'pointer', fontSize: '1.1em', padding: '4px' }}
              >🗑</button>
            </div>
          </div>

          {isExpanded && renderExercises(workout)}

          <Button
            variant={isActive ? 'primary' : 'secondary'}
            fullWidth
            onClick={() => {
              setActiveWorkout(workout.programId, workout.id!);
              onStartWorkout(workout.id!);
            }}
            disabled={workout.exercises.length === 0}
            style={{ marginTop: 'var(--spacing-md)' }}
          >
            Начать
          </Button>
        </div>
      </div>
    );
  };

  const isEmpty = programs.length === 0 && standaloneWorkouts.length === 0;
  const isAnyProgramExpanded = expandedProgramId !== null;

  const renderProgramCard = (program: Program) => {
    const list = workoutsByProgram.get(program.id!) || [];
    const isExpanded = expandedProgramId === program.id;
    const completed = list.filter(w => w.lastCompletedAt).length;
    const activeId = resolveActive(list, program.id!);
    const isUserChoice = activeId !== null;

    return (
      <div key={program.id} style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div
          onClick={() => setExpandedProgramId(isExpanded ? null : program.id!)}
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            cursor: 'pointer',
            minHeight: '160px',
            background: '#1a1a1a',
            border: '1px solid var(--border-muted)'
          }}
        >
          {/* Фото программы */}
          <img
            src={getProgramCover(program.name)}
            alt={program.name}
            onError={(e) => {
              // Если картинка не найдена, подставляем дефолтную
              (e.target as HTMLImageElement).src = '/programs/default.png';
            }}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.55
            }}
          />

          {/* Градиент поверх фото */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.15) 100%)'
            }}
          />

          {/* Контент */}
          <div
            style={{
              position: 'relative',
              padding: 'var(--spacing-lg)',
              minHeight: '160px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              zIndex: 1
            }}
          >
            <div>
              <h3
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontWeight: 800,
                  fontSize: '1.4em',
                  color: '#fff',
                  margin: '0 0 6px 0',
                  textShadow: '0 2px 6px rgba(0,0,0,0.5)'
                }}
              >
                {program.name}
              </h3>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.9em',
                  color: 'rgba(255,255,255,0.75)',
                  margin: 0
                }}
              >
                {list.length} тренировок • Выполнено: {completed}/{list.length}
              </p>
            </div>

            <div style={{ display: 'flex', gap: 'var(--spacing-xs)', alignItems: 'center' }}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  askDeleteProgram(program);
                }}
                style={{
                  background: 'rgba(255,255,255,0.1)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  borderRadius: 'var(--radius-sm)',
                  color: '#fff',
                  cursor: 'pointer',
                  fontSize: '1em',
                  padding: '6px 10px'
                }}
              >
                ×
              </button>
              <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.2em' }}>
                {isExpanded ? '▼' : '▶'}
              </span>
            </div>
          </div>
        </div>

        {/* Развёрнутый контент (как раньше) */}
        {isExpanded && (
          <div style={{ padding: 'var(--spacing-sm) 0 0 var(--spacing-lg)', borderLeft: '2px solid var(--border-muted)', marginLeft: 'var(--spacing-md)', marginTop: 'var(--spacing-sm)' }}>
            <Button
              variant="primary"
              fullWidth
              onClick={() => onCreateWorkout(program.id!)}
              style={{ marginBottom: 'var(--spacing-md)' }}
            >
              Добавить тренировку в «{program.name}»
            </Button>

            {list.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', padding: 'var(--spacing-sm)', textAlign: 'center' }}>
                В комплексе пока нет тренировок
              </p>
            ) : (
              <>
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={(e) => handleWorkoutDragEnd(e, program.id!)}
                >
                  <SortableContext items={list.map(w => `workout-${w.id}`)} strategy={verticalListSortingStrategy}>
                    <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                      {list.map(w => (
                        <SortableWorkout
                          key={w.id}
                          workout={w}
                          onHandleDown={() => setActiveWorkout(program.id!, w.id!)}
                        >
                          {renderWorkoutCard(w, w.id === activeId, isUserChoice)}
                        </SortableWorkout>
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.75em', textAlign: 'center', margin: 'var(--spacing-sm) 0 0' }}>
                  Тап по ⋮⋮ или названию — сделать активной • перетаскивание ⋮⋮ — изменить порядок
                </p>
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const normalizeName = (s: string) =>
    s.toLowerCase().replace(/ё/g, 'е').replace(/[«»"',.\-–—()]/g, ' ').replace(/\s+/g, ' ').trim();

  const nameAliases: Record<string, string> = {
    'приседание со штангой': 'приседания со штангой',
    'тяга сверху к груди': 'тяга верхнего блока к груди',
    'тяга сверху за голову': 'тяга верхнего блока за голову',
    'тяга сидя к себе': 'тяга нижнего блока к поясу',
    'тяга снизу к подбородку': 'тяга штанги к подбородку',
    'тяга гантелей до груди': 'тяга гантели в наклоне',
    'жим сидя от себя': 'жим сидя в тренажере',
    'брусья': 'отжимания на брусьях',
    'жим узким хватом': 'жим штанги узким хватом',
    'наклоны на тренажере': 'наклоны в стороны на тренажере',
    'скручивание лежа': 'скручивания лежа',
    'махи гантелей в стороны': 'махи гантелями в стороны',
    'махи гантелей в наклоне': 'махи гантелями в наклоне',
    'подъемы на носки стоя': 'подъем на носки стоя',
    'подъемы на носки сидя': 'подъем на носки сидя'
  };

  const loadReadyProgram = async (programData: typeof readyPrograms[0]) => {
    const dbExercises = await exerciseService.getAll();
    const byName = new Map<string, Exercise>();
    for (const e of dbExercises) byName.set(normalizeName(e.name), e);

    const resolveExercise = async (rawName: string): Promise<Exercise> => {
      const key = normalizeName(rawName);
      const aliasKey = nameAliases[key];
      const direct = byName.get(key);
      if (direct) return direct;
      if (aliasKey) {
        const viaAlias = byName.get(normalizeName(aliasKey));
        if (viaAlias) return viaAlias;
      }
      const canonicalName = aliasKey ? aliasKey.charAt(0).toUpperCase() + aliasKey.slice(1) : rawName.trim();
      const newId = await exerciseService.add({
        name: canonicalName,
        targetMuscle: 'other', muscleGroup: 'other',
        equipment: 'barbell', biomechanics: 'compound', movementPattern: 'push',
        isCustom: false, createdAt: new Date().toISOString()
      } as any);
      const created = (await exerciseService.getAll()).find(e => e.id === newId)!;
      byName.set(normalizeName(created.name), created);
      return created;
    };

    const maxOrder = Math.max(-1, ...programs.map(p => p.order ?? 0));
    const programId = await programService.add({
      name: programData.name,
      createdAt: new Date().toISOString(),
      order: maxOrder + 1
    });

    for (let wIdx = 0; wIdx < programData.workouts.length; wIdx++) {
      const workoutData = programData.workouts[wIdx];
      const workoutExercises = [];
      for (const exData of workoutData.exercises) {
        const ex = await resolveExercise(exData.name);
        workoutExercises.push({
          exerciseId: ex.id!,
          order: workoutExercises.length,
          plannedSets: exData.sets,
          restTime: 90
        });
      }
      if (workoutExercises.length > 0) {
        await workoutTemplateService.add({
          name: workoutData.name,
          exercises: workoutExercises,
          createdAt: new Date().toISOString(),
          programId: programId,
          order: wIdx
        });
      }
    }

    setShowReadyPrograms(false);
    setExpandedProgramId(programId);
    await loadData();
  };

  const standaloneActiveId = resolveActive(standaloneWorkouts, undefined);
  const standaloneIsUserChoice = standaloneActiveId !== null;

  return (
    <div>
      {isEmpty ? (
        <div style={{ background: 'var(--bg-surface)', padding: 'var(--spacing-2xl)', borderRadius: 'var(--radius-lg)', textAlign: 'center' }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.1em', marginBottom: 'var(--spacing-lg)' }}>
            Пока нет программ и тренировок
          </p>
          <Button variant="primary" size="lg" fullWidth onClick={() => setShowMenu(true)}>
            Создать комплекс или тренировку
          </Button>
        </div>
      ) : (
        <>
          <Button variant="secondary" fullWidth onClick={() => setShowMenu(true)} style={{ marginBottom: 'var(--spacing-lg)' }}>
            Создать комплекс или тренировку
          </Button>

          {/* САМОСТОЯТЕЛЬНЫЕ */}
          {standaloneWorkouts.length > 0 && (
            <div style={{ marginBottom: 'var(--spacing-xl)' }}>
              <div
                onClick={() => setShowStandalone(!showStandalone)}
                style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: 'var(--spacing-sm)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', cursor: 'pointer', marginBottom: 'var(--spacing-sm)' }}
              >
                <h3 style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '1em', fontFamily: 'var(--font-primary)', fontWeight: 600 }}>
                  Самостоятельные тренировки ({standaloneWorkouts.length})
                </h3>
                <span style={{ color: 'var(--text-muted)' }}>{showStandalone ? '▼' : '▶'}</span>
              </div>
             
              {showStandalone && (
                <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                  {standaloneWorkouts.map(w => (
                    <div key={w.id}>
                      {renderWorkoutCard(w, w.id === standaloneActiveId, standaloneIsUserChoice)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* КОМПЛЕКСЫ */}
          {!isAnyProgramExpanded ? (
  <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleProgramDragEnd}>
    <SortableContext items={programs.map(p => `program-${p.id}`)} strategy={verticalListSortingStrategy}>
      {programs.map(program => {
        const list = workoutsByProgram.get(program.id!) || [];
        const completed = list.filter(w => w.lastCompletedAt).length;

        return (
          <SortableProgram key={program.id} program={program}>
            <div
              onClick={() => setExpandedProgramId(program.id!)}
              style={{
                position: 'relative',
                borderRadius: 'var(--radius-lg)',
                overflow: 'hidden',
                cursor: 'pointer',
                minHeight: '160px',
                background: '#1a1a1a',
                border: '1px solid var(--border-muted)'
              }}
            >
              <img
                src={getProgramCover(program.name)}
                alt={program.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/programs/default.png';
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 0.55
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background:
                    'linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.6) 50%, rgba(0,0,0,0.15) 100%)'
                }}
              />
              <div
                style={{
                  position: 'relative',
                  padding: 'var(--spacing-lg)',
                  minHeight: '160px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-end',
                  zIndex: 1
                }}
              >
                <div>
                  <h3 style={{
                    fontFamily: 'var(--font-primary)',
                    fontWeight: 800,
                    fontSize: '1.4em',
                    color: '#fff',
                    margin: '0 0 6px 0',
                    textShadow: '0 2px 6px rgba(0,0,0,0.5)'
                  }}>
                    {program.name}
                  </h3>
                  <p style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.9em',
                    color: 'rgba(255,255,255,0.75)',
                    margin: 0
                  }}>
                    {list.length} тренировок • Выполнено: {completed}/{list.length}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: 'var(--spacing-xs)', alignItems: 'center' }}>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      askDeleteProgram(program);
                    }}
                    style={{
                      background: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.2)',
                      borderRadius: 'var(--radius-sm)',
                      color: '#fff',
                      cursor: 'pointer',
                      fontSize: '1em',
                      padding: '6px 10px'
                    }}
                  >
                    ×
                  </button>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '1.2em' }}>▶</span>
                </div>
              </div>
            </div>
          </SortableProgram>
        );
      })}
    </SortableContext>
  </DndContext>
) : (

            <div>{programs.map(program => renderProgramCard(program))}</div>
          )}
        </>
      )}

      {/* МЕНЮ СОЗДАНИЯ */}
      <Modal isOpen={showMenu} onClose={() => setShowMenu(false)} variant="bottom" title="Что создать?">
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          <Button variant="primary" onClick={() => { setShowMenu(false); setShowCreateProgram(true); }}>
            Комплекс
          </Button>
          <Button variant="secondary" onClick={() => { setShowMenu(false); onCreateWorkout(); }}>
            Тренировку
          </Button>
          <Button variant="ghost" onClick={() => { setShowMenu(false); setShowReadyPrograms(true); }}>
            Готовую программу
          </Button>
        </div>
      </Modal>

      {/* СОЗДАНИЕ КОМПЛЕКСА */}
      <Modal isOpen={showCreateProgram} onClose={() => setShowCreateProgram(false)} variant="center" title="Новый комплекс">
        <Input
          value={newProgramName}
          onChange={(e) => setNewProgramName(e.target.value)}
          placeholder="Например: Массонабор 2026"
          fullWidth
          autoFocus
        />
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)' }}>
          <Button variant="ghost" onClick={() => setShowCreateProgram(false)} fullWidth>
            Отмена
          </Button>
          <Button variant="primary" onClick={createProgram} fullWidth>
            Создать
          </Button>
        </div>
      </Modal>

      {/* ПЕРЕНОС ТРЕНИРОВКИ */}
      <Modal isOpen={moveState !== null} onClose={() => setMoveState(null)} variant="center" title="Перенести тренировку">
        {moveState && (
          <>
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.9em', marginBottom: 'var(--spacing-md)' }}>
              «{moveState.workout.name}»
            </p>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => moveWorkout(undefined)}
              style={{ marginBottom: 'var(--spacing-sm)' }}
            >
              Сделать самостоятельной
            </Button>
            {programs
              .filter(p => p.id !== moveState.workout.programId)
              .map(program => (
                <Button
                  key={program.id}
                  variant="ghost"
                  fullWidth
                  onClick={() => moveWorkout(program.id!)}
                  style={{ marginBottom: 'var(--spacing-sm)' }}
                >
                  {program.name}
                </Button>
              ))}
            <Button variant="ghost" fullWidth onClick={() => setMoveState(null)} style={{ marginTop: 'var(--spacing-sm)' }}>
              Отмена
            </Button>
          </>
        )}
      </Modal>

      {/* ГОТОВЫЕ ПРОГРАММЫ */}
      <Modal isOpen={showReadyPrograms} onClose={() => setShowReadyPrograms(false)} variant="bottom" title="Готовые программы">
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)', marginBottom: 'var(--spacing-md)' }}>
          {readyPrograms.map((program, idx) => (
            <Button
              key={idx}
              variant="ghost"
              fullWidth
              onClick={() => loadReadyProgram(program)}
              style={{ textAlign: 'left', padding: 'var(--spacing-md)' }}
            >
              <div style={{ fontWeight: 700, fontSize: '1.05em', marginBottom: '4px' }}>
                {program.name}
              </div>
              <div style={{ fontSize: '0.85em', color: 'var(--text-muted)' }}>
                {program.description} • {program.workouts.length} {program.workouts.length === 1 ? 'тренировка' : 'тренировок'}
              </div>
            </Button>
          ))}
        </div>
        <Button variant="ghost" fullWidth onClick={() => setShowReadyPrograms(false)}>
          Отмена
        </Button>
      </Modal>

      {/* ПОДТВЕРЖДЕНИЕ УДАЛЕНИЯ */}
      <Modal isOpen={confirmState !== null} onClose={() => setConfirmState(null)} variant="center" title={confirmState?.title || ''}>
        {confirmState && (
          <>
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.95em', marginBottom: 'var(--spacing-lg)' }}>
              {confirmState.message}
            </p>
            <Button
              variant="danger"
              fullWidth
              onClick={async () => { const a = confirmState.action; setConfirmState(null); await a(); }}
              style={{ marginBottom: 'var(--spacing-sm)' }}
            >
              Да, удалить
            </Button>
            <Button variant="ghost" fullWidth onClick={() => setConfirmState(null)}>
              Отмена
            </Button>
          </>
        )}
      </Modal>
    </div>
  );
}