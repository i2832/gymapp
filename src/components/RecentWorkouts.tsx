// src/components/RecentWorkouts.tsx
import { useEffect, useState } from 'react';
import { sessionService, workoutTemplateService } from '../db';
import type { TrainingSession } from '../types';

interface RecentWorkoutsProps {
  onContinue: (workoutId: number, sessionId: number) => void;
}

export default function RecentWorkouts({ onContinue }: RecentWorkoutsProps) {
  const [recentSessions, setRecentSessions] = useState<(TrainingSession & { workoutName: string })[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // 🔥 ИСПОЛЬЗУЕМ sessionService вместо прямого обращения к db
      const allSessions = await sessionService.getAll();

      const sortedSessions = allSessions
        .sort((a, b) => {
          const dateA = new Date(a.createdAt || a.date).getTime();
          const dateB = new Date(b.createdAt || b.date).getTime();
          return dateB - dateA;
        })
        .slice(0, 3);

      const sessionsWithNames = await Promise.all(
        sortedSessions.map(async (session) => {
          const workout = await workoutTemplateService.getById(session.workoutId);
          return {
            ...session,
            workoutName: workout?.name || 'Неизвестная тренировка'
          };
        })
      );

      setRecentSessions(sessionsWithNames);
    } catch (error) {
      console.error('Ошибка загрузки недавних тренировок:', error);
    }
  };

  if (recentSessions.length === 0) return null;

  return (
    <div style={{ marginBottom: 'var(--spacing-xl)' }}>
      <h3 style={{
        fontFamily: 'var(--font-primary)',
        fontSize: '1.1em',
        fontWeight: 700,
        color: 'var(--text-primary)',
        marginBottom: 'var(--spacing-md)'
      }}>
        Недавние тренировки
      </h3>

      <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
        {recentSessions.map((session) => {
          const sessionDate = new Date(session.createdAt || session.date).getTime();
          const hoursPassed = (Date.now() - sessionDate) / (1000 * 60 * 60);
          const canContinue = hoursPassed < 24;

          return (
            <div
              key={session.id}
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border-muted)',
                borderRadius: 'var(--radius-md)',
                padding: 'var(--spacing-md)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div>
                <p style={{
                  fontFamily: 'var(--font-primary)',
                  fontWeight: 600,
                  fontSize: '0.95em',
                  color: 'var(--text-primary)',
                  margin: '0 0 4px 0'
                }}>
                  {session.workoutName}
                </p>
                <p style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8em',
                  color: 'var(--text-muted)',
                  margin: 0
                }}>
                  {Math.round(session.totalVolume)} кг • {session.exercises.length} упр.
                  {canContinue && (
                    <span style={{ color: 'var(--accent-lime)', marginLeft: '8px' }}>
                      (можно продолжить)
                    </span>
                  )}
                </p>
              </div>

              {canContinue && (
                <button
                  onClick={() => onContinue(session.workoutId, session.id!)}
                  style={{
                    background: 'var(--accent-lime)',
                    color: '#000',
                    border: 'none',
                    borderRadius: 'var(--radius-full)',
                    padding: '8px 16px',
                    fontFamily: 'var(--font-primary)',
                    fontWeight: 700,
                    fontSize: '0.85em',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  Продолжить
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}