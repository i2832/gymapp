// src/components/HeroCards.tsx
import type { WorkoutTemplate } from '../types';
import { getWorkoutGradient, TEXTURE_SVG } from '../utils/workoutPhotos';

interface HeroCardsProps {
  activeWorkout?: WorkoutTemplate;
  nextWorkout?: WorkoutTemplate;
  onStartWorkout: (workoutId: number) => void;
}

export default function HeroCards({
  activeWorkout,
  nextWorkout,
  onStartWorkout
}: HeroCardsProps) {
  if (!activeWorkout) return null;

  const activeIndex = activeWorkout.id ? activeWorkout.id % 10 : 0;
  const activeGradient = getWorkoutGradient(activeIndex);
  const nextIndex = nextWorkout?.id ? nextWorkout.id % 10 : 1;
  const nextGradient = getWorkoutGradient(nextIndex);

  return (
    <div style={{ marginBottom: 'var(--spacing-xl)' }}>
      {/* Главная карточка — Активная тренировка */}
      <div
        style={{
          position: 'relative',
          borderRadius: 'var(--radius-xl)',
          overflow: 'hidden',
          marginBottom: 'var(--spacing-md)',
          minHeight: '220px',
          background: activeGradient
        }}
      >
        {/* Текстура */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: TEXTURE_SVG,
            backgroundSize: '150px 150px',
            opacity: 0.6
          }}
        />

        {/* Декоративный салатовый круг справа */}
        <div
          style={{
            position: 'absolute',
            right: '-60px',
            top: '50%',
            transform: 'translateY(-50%)',
            width: '220px',
            height: '220px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(173,250,4,0.2) 0%, transparent 70%)',
            zIndex: 0
          }}
        />

        {/* Затемнение слева для читаемости текста */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.5) 45%, rgba(0,0,0,0.1) 100%)',
            zIndex: 1
          }}
        />

        {/* Контент */}
        <div
          style={{
            position: 'relative',
            padding: 'var(--spacing-lg)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: '220px',
            zIndex: 2
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}
          >
            <div
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                padding: '6px 14px',
                borderRadius: 'var(--radius-full)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.85em',
                fontWeight: 600,
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.15)'
              }}
            >
              <span style={{ color: 'var(--accent-lime)' }}>✦</span>
              Активная
            </div>
            <div
              style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: '0.9em',
                fontFamily: 'var(--font-mono)'
              }}
            >
              Сегодня
            </div>
          </div>

          <div style={{ marginTop: 'auto' }}>
            <h2
              style={{
                fontFamily: 'var(--font-primary)',
                fontWeight: 800,
                fontSize: '2em',
                color: '#fff',
                margin: '0 0 8px 0',
                lineHeight: 1.1,
                textShadow: '0 2px 8px rgba(0,0,0,0.5)'
              }}
            >
              {activeWorkout.name}
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.95em',
                color: 'rgba(255,255,255,0.7)',
                margin: '0 0 var(--spacing-md) 0'
              }}
            >
              {activeWorkout.exercises.length} упр. •{' '}
              {activeWorkout.exercises.reduce(
                (acc, ex) => acc + (ex.plannedSets || 3),
                0
              )}{' '}
              подх.
            </p>

            <button
              onClick={() => onStartWorkout(activeWorkout.id!)}
              style={{
                background: 'var(--accent-lime)',
                color: '#000',
                border: 'none',
                borderRadius: 'var(--radius-full)',
                padding: '14px 28px',
                fontFamily: 'var(--font-primary)',
                fontWeight: 800,
                fontSize: '1.05em',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 16px rgba(173, 250, 4, 0.3)'
              }}
            >
              ▶ Начать тренировку
            </button>
          </div>
        </div>
      </div>

      {/* Карточка следующей тренировки */}
      {nextWorkout && (
        <div
          style={{
            position: 'relative',
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            minHeight: '120px',
            background: nextGradient,
            border: '1px solid var(--border-muted)'
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: TEXTURE_SVG,
              backgroundSize: '150px 150px',
              opacity: 0.5
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 60%, rgba(0,0,0,0) 100%)'
            }}
          />
          <div
            style={{
              position: 'relative',
              padding: 'var(--spacing-md)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              minHeight: '120px',
              zIndex: 1
            }}
          >
            <div>
              <p
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.75em',
                  color: 'var(--accent-lime)',
                  margin: '0 0 4px 0',
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  fontWeight: 700
                }}
              >
                Далее
              </p>
              <h3
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontWeight: 700,
                  fontSize: '1.3em',
                  color: '#fff',
                  margin: 0
                }}
              >
                {nextWorkout.name}
              </h3>
              <p
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85em',
                  color: 'rgba(255,255,255,0.7)',
                  margin: '4px 0 0 0'
                }}
              >
                {nextWorkout.exercises.length} упр.
              </p>
            </div>
            <button
              onClick={() => onStartWorkout(nextWorkout.id!)}
              style={{
                background: 'rgba(255,255,255,0.1)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255,255,255,0.2)',
                borderRadius: 'var(--radius-full)',
                color: '#fff',
                padding: '10px 18px',
                fontFamily: 'var(--font-primary)',
                fontWeight: 600,
                fontSize: '0.9em',
                cursor: 'pointer'
              }}
            >
              Начать →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}