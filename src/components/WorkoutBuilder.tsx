// src/components/WorkoutBuilder.tsx
import { useEffect, useState } from 'react';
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
import { exerciseService, workoutTemplateService, programService } from '../db';
import type { Exercise, WorkoutExercise, WorkoutTemplate, Program } from '../types';
import ExerciseCard from './ExerciseCard';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';

interface WorkoutBuilderProps {
  defaultProgramId?: number;
  editWorkoutId?: number;
  onComplete: () => void;
}

// Перетаскиваемая обёртка для карточки
function SortableExerciseCard({ 
  id, 
  children 
}: { 
  id: string; 
  children: React.ReactNode; 
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: transform ? CSS.Transform.toString(transform) : undefined,
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 50 : 1, // Поднимаем перетаскиваемый элемент выше
        marginBottom: 'var(--spacing-sm)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--spacing-xs)' }}>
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
            WebkitUserSelect: 'none',
            touchAction: 'none', // 🔥 КРИТИЧНО для мобильных: запрещает браузеру скроллить при касании хваталки
            marginTop: '15px',
            flexShrink: 0,
            border: '1px solid var(--border-muted)',
            transition: 'background 0.2s',
          }}
          title="Перетащи для изменения порядка"
        >
          ⋮⋮
        </div>
        <div style={{ flex: 1 }}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default function WorkoutBuilder({
  defaultProgramId,
  editWorkoutId,
  onComplete
}: WorkoutBuilderProps) {
  const [workoutName, setWorkoutName] = useState('');
  const [exercises, setExercises] = useState<WorkoutExercise[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);

  // Модалки
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showExercisePicker, setShowExercisePicker] = useState(false);
  const [showCreateExercise, setShowCreateExercise] = useState(false);
  const [showSaveConfirm, setShowSaveConfirm] = useState(false);

  // Поиск в базе
  const [searchQuery, setSearchQuery] = useState('');

  // Создание своего упражнения
  const [newExerciseName, setNewExerciseName] = useState('');
  const [newExerciseMuscle, setNewExerciseMuscle] = useState('chest');

  // Выбор комплекса для сохранения
  const [selectedProgramId, setSelectedProgramId] = useState<number | undefined>(defaultProgramId);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      // Критично важно: позволяет отличить скролл от начала перетаскивания
      activationConstraint: { distance: 8 }, 
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    // Безопасное извлечение индекса из строки вида "ex-0"
    const oldIndex = parseInt(String(active.id).replace('ex-', ''), 10);
    const newIndex = parseInt(String(over.id).replace('ex-', ''), 10);

    if (isNaN(oldIndex) || isNaN(newIndex) || oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(exercises, oldIndex, newIndex).map((ex, i) => ({
      ...ex,
      order: i
    }));
    
    setExercises(newOrder);
  };

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const [exList, progList] = await Promise.all([
      exerciseService.getAll(),
      programService.getAll()
    ]);
    setAllExercises(exList);
    setPrograms(progList);

    // Если режим редактирования — загружаем существующую тренировку
    if (editWorkoutId) {
      const workout = await workoutTemplateService.getById(editWorkoutId);
      if (workout) {
        setWorkoutName(workout.name);
        setExercises(workout.exercises || []);
        setSelectedProgramId(workout.programId || defaultProgramId);
      }
    }
  };

  const addExerciseFromBase = (exercise: Exercise) => {
    const newWorkoutExercise: WorkoutExercise = {
      exerciseId: exercise.id!,
      order: exercises.length,
      plannedSets: 3,
      restTime: 90
    };
    setExercises([...exercises, newWorkoutExercise]);
    setShowExercisePicker(false);
    setSearchQuery('');
  };

  const createAndAddExercise = async () => {
    if (!newExerciseName.trim()) return;

    const newId = await exerciseService.add({
      name: newExerciseName.trim(),
      targetMuscle: newExerciseMuscle,
      muscleGroup: newExerciseMuscle,
      equipment: 'barbell',
      biomechanics: 'compound',
      movementPattern: 'push',
      isCustom: true,
      createdAt: new Date().toISOString()
    } as any);

    const created = (await exerciseService.getAll()).find(e => e.id === newId);
    if (created) {
      addExerciseFromBase(created);
    }
    setNewExerciseName('');
    setShowCreateExercise(false);
  };

  const updateExercise = (index: number, updated: WorkoutExercise) => {
    const newExercises = [...exercises];
    newExercises[index] = updated;
    setExercises(newExercises);
  };

  const deleteExercise = (index: number) => {
    const newExercises = exercises.filter((_, i) => i !== index).map((ex, i) => ({
      ...ex,
      order: i
    }));
    setExercises(newExercises);
    if (expandedId === `ex-${index}`) setExpandedId(null);
  };

  const saveWorkout = async () => {
    if (!workoutName.trim() || exercises.length === 0) return;

    const workoutData = {
      name: workoutName.trim(),
      exercises: exercises,
      createdAt: new Date().toISOString(),
      programId: selectedProgramId || null,
      order: 0
    };

    if (editWorkoutId) {
      await workoutTemplateService.update(editWorkoutId, workoutData);
    } else {
      await workoutTemplateService.add(workoutData);
    }

    onComplete();
  };

  // Фильтрация упражнений по поиску
  const filteredExercises = allExercises.filter(ex =>
    ex.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const isSaveDisabled = !workoutName.trim() || exercises.length === 0;

  return (
    <div>
      {/* Название тренировки */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <label style={{
          display: 'block',
          marginBottom: 'var(--spacing-xs)',
          fontSize: '0.85em',
          color: 'var(--text-secondary)',
          fontFamily: 'var(--font-primary)'
        }}>
          Название тренировки
        </label>
        <Input
          value={workoutName}
          onChange={(e) => setWorkoutName(e.target.value)}
          placeholder="Например: Грудь + Трицепс"
          fullWidth
        />
      </div>

      {/* Список упражнений */}
      <div style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 'var(--spacing-sm)'
        }}>
          <h3 style={{
            fontFamily: 'var(--font-primary)',
            fontWeight: 700,
            fontSize: '1.1em',
            color: 'var(--text-primary)',
            margin: 0
          }}>
            Упражнения ({exercises.length})
          </h3>
          <button
            onClick={() => setShowAddMenu(true)}
            style={{
              background: 'var(--accent-lime)',
              border: 'none',
              borderRadius: 'var(--radius-full)',
              width: '36px',
              height: '36px',
              color: '#000',
              fontSize: '1.5em',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            +
          </button>
        </div>

        {exercises.length === 0 ? (
          <div style={{
            background: 'var(--bg-surface)',
            border: '1px dashed var(--border-muted)',
            borderRadius: 'var(--radius-md)',
            padding: 'var(--spacing-xl)',
            textAlign: 'center'
          }}>
            <p style={{
              color: 'var(--text-muted)',
              fontFamily: 'var(--font-primary)',
              fontSize: '0.95em',
              margin: 0
            }}>
              Нажми + чтобы добавить упражнение
            </p>
          </div>
        ) : (
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext items={exercises.map((_, i) => `ex-${i}`)} strategy={verticalListSortingStrategy}>
              {exercises.map((we, idx) => {
                const exercise = allExercises.find(e => e.id === we.exerciseId);
                const isExpanded = expandedId === `ex-${idx}`;

                return (
                  <SortableExerciseCard key={`ex-${idx}`} id={`ex-${idx}`}>
                    <ExerciseCard
                      workoutExercise={we}
                      exercise={exercise}
                      isExpanded={isExpanded}
                      onToggle={() => setExpandedId(isExpanded ? null : `ex-${idx}`)}
                      onUpdate={(updated) => updateExercise(idx, updated)}
                      onDelete={() => deleteExercise(idx)}
                      onDragHandle={() => {}} // <-- ДОБАВИТЬ ЭТУ СТРОКУ
                    />
                  </SortableExerciseCard>
                );
              })}
            </SortableContext>
          </DndContext>
        )}
      </div>

      {/* Кнопка сохранения */}
      <Button
        variant="primary"
        fullWidth
        onClick={() => setShowSaveConfirm(true)}
        disabled={isSaveDisabled}
        size="lg"
      >
        {editWorkoutId ? 'Сохранить изменения' : 'Создать тренировку'}
      </Button>

      {/* Меню добавления */}
      <Modal isOpen={showAddMenu} onClose={() => setShowAddMenu(false)} variant="bottom" title="Добавить упражнение">
        <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
          <Button variant="primary" onClick={() => { setShowAddMenu(false); setShowExercisePicker(true); }}>
            Из базы упражнений
          </Button>
          <Button variant="secondary" onClick={() => { setShowAddMenu(false); setShowCreateExercise(true); }}>
            Создать своё
          </Button>
        </div>
      </Modal>

      {/* Выбор из базы */}
      <Modal isOpen={showExercisePicker} onClose={() => setShowExercisePicker(false)} variant="full" title="Выбрать упражнение">
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Поиск..."
          fullWidth
          autoFocus
        />
        <div style={{ marginTop: 'var(--spacing-md)', display: 'grid', gap: 'var(--spacing-xs)' }}>
          {filteredExercises.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 'var(--spacing-lg)' }}>
              Ничего не найдено
            </p>
          ) : (
            filteredExercises.map(ex => (
              <button
                key={ex.id}
                onClick={() => addExerciseFromBase(ex)}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-muted)',
                  borderRadius: 'var(--radius-sm)',
                  padding: 'var(--spacing-md)',
                  color: 'var(--text-primary)',
                  cursor: 'pointer',
                  textAlign: 'left',
                  fontFamily: 'var(--font-primary)',
                  fontSize: '1em'
                }}
              >
                {ex.name}
              </button>
            ))
          )}
        </div>
        <Button variant="ghost" fullWidth onClick={() => setShowExercisePicker(false)} style={{ marginTop: 'var(--spacing-md)' }}>
          Отмена
        </Button>
      </Modal>

      {/* Создание своего упражнения */}
      <Modal isOpen={showCreateExercise} onClose={() => setShowCreateExercise(false)} variant="center" title="Новое упражнение">
        <Input
          value={newExerciseName}
          onChange={(e) => setNewExerciseName(e.target.value)}
          placeholder="Название упражнения"
          fullWidth
          autoFocus
        />
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{
            display: 'block',
            marginBottom: 'var(--spacing-xs)',
            fontSize: '0.85em',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-primary)'
          }}>
            Группа мышц
          </label>
          <select
            value={newExerciseMuscle}
            onChange={(e) => setNewExerciseMuscle(e.target.value)}
            style={{
              width: '100%',
              padding: 'var(--spacing-sm)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-muted)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-primary)',
              fontSize: '1em',
              boxSizing: 'border-box'
            }}
          >
            <option value="chest">Грудь</option>
            <option value="back">Спина</option>
            <option value="legs">Ноги</option>
            <option value="shoulders">Плечи</option>
            <option value="arms">Руки</option>
            <option value="core">Кор</option>
          </select>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <Button variant="ghost" onClick={() => setShowCreateExercise(false)} fullWidth>
            Отмена
          </Button>
          <Button variant="primary" onClick={createAndAddExercise} fullWidth>
            Создать
          </Button>
        </div>
      </Modal>

      {/* Подтверждение сохранения */}
      <Modal isOpen={showSaveConfirm} onClose={() => setShowSaveConfirm(false)} variant="center" title="Сохранить тренировку">
        <div style={{ marginBottom: 'var(--spacing-md)' }}>
          <label style={{
            display: 'block',
            marginBottom: 'var(--spacing-xs)',
            fontSize: '0.85em',
            color: 'var(--text-secondary)',
            fontFamily: 'var(--font-primary)'
          }}>
            Добавить в комплекс (необязательно)
          </label>
          <select
            value={selectedProgramId || ''}
            onChange={(e) => setSelectedProgramId(e.target.value ? parseInt(e.target.value) : undefined)}
            style={{
              width: '100%',
              padding: 'var(--spacing-sm)',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border-muted)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-primary)',
              fontSize: '1em',
              boxSizing: 'border-box'
            }}
          >
            <option value="">Самостоятельная тренировка</option>
            {programs.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)',
          borderRadius: 'var(--radius-sm)',
          padding: 'var(--spacing-md)',
          marginBottom: 'var(--spacing-md)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--spacing-xs)' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>Название:</span>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.9em', fontWeight: 600 }}>{workoutName}</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--text-secondary)', fontSize: '0.9em' }}>Упражнений:</span>
            <span style={{ color: 'var(--text-primary)', fontSize: '0.9em', fontWeight: 600 }}>{exercises.length}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <Button variant="ghost" onClick={() => setShowSaveConfirm(false)} fullWidth>
            Отмена
          </Button>
          <Button variant="primary" onClick={saveWorkout} fullWidth>
            Сохранить
          </Button>
        </div>
      </Modal>
    </div>
  );
}