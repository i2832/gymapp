// src/components/ExerciseCard.tsx
import type { Exercise, WorkoutExercise } from '../types';

interface ExerciseCardProps {
  workoutExercise: WorkoutExercise;
  exercise: Exercise | undefined;
  isExpanded: boolean;
  onToggle: () => void;
  onUpdate: (updated: WorkoutExercise) => void;
  onDelete: () => void;
  onDragHandle: () => void;
}

export default function ExerciseCard({
  workoutExercise,
  exercise,
  isExpanded,
  onToggle,
  onUpdate,
  onDelete,
  onDragHandle
}: ExerciseCardProps) {
  const exName = exercise?.name || 'Неизвестное упражнение';
  const sets = (workoutExercise as any).plannedSets || workoutExercise.sets || 3
  const rest = workoutExercise.restTime || 90;

  return (
    <div style={{
      background: 'var(--bg-surface)',
      border: '1px solid var(--border-muted)',
      borderRadius: 'var(--radius-md)',
      marginBottom: 'var(--spacing-sm)',
      overflow: 'hidden'
    }}>
      {/* Шапка карточки (всегда видна) */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        padding: 'var(--spacing-sm) var(--spacing-md)',
        gap: 'var(--spacing-sm)'
      }}>
        {/* Ручка для перетаскивания */}
        <button
          onClick={(e) => { e.stopPropagation(); onDragHandle(); }}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'grab',
            fontSize: '1.2em',
            padding: '4px',
            touchAction: 'none'
          }}
        >
          ⋮⋮
        </button>

        {/* Название и сводка */}
        <div
          onClick={onToggle}
          style={{ flex: 1, cursor: 'pointer' }}
        >
          <div style={{
            fontFamily: 'var(--font-primary)',
            fontWeight: 700,
            fontSize: '1em',
            color: 'var(--text-primary)'
          }}>
            {exName}
          </div>
          <div style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8em',
            color: 'var(--text-secondary)',
            marginTop: '2px'
          }}>
            {sets} подх. • {rest}с
          </div>
        </div>

        {/* Кнопка удаления */}
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'var(--color-red)',
            cursor: 'pointer',
            fontSize: '1.2em',
            padding: '4px'
          }}
        >
          ×
        </button>
      </div>

      {/* Развернутый контент */}
      {isExpanded && (
        <div style={{
          padding: '0 var(--spacing-md) var(--spacing-md)',
          borderTop: '1px solid var(--border-muted)'
        }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 'var(--spacing-sm)',
            marginTop: 'var(--spacing-md)'
          }}>
            {/* Инпут подходов */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75em', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-primary)' }}>
                Подходы
              </label>
              <input
                type="number"
                value={sets}
                onChange={(e) => onUpdate({ ...workoutExercise, plannedSets: parseInt(e.target.value) || 0 })}
                style={{
                  width: '100%',
                  padding: '8px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-muted)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1em',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>

            {/* Инпут отдыха */}
            <div>
              <label style={{ display: 'block', fontSize: '0.75em', color: 'var(--text-muted)', marginBottom: '4px', fontFamily: 'var(--font-primary)' }}>
                Отдых (с)
              </label>
              <input
                type="number"
                value={rest}
                onChange={(e) => onUpdate({ ...workoutExercise, restTime: parseInt(e.target.value) || 0 })}
                style={{
                  width: '100%',
                  padding: '8px',
                  background: 'var(--bg-elevated)',
                  border: '1px solid var(--border-muted)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1em',
                  textAlign: 'center',
                  boxSizing: 'border-box',
                  outline: 'none'
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}