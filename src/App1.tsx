// src/App.tsx
import { useEffect, useState } from 'react';
import { db, exerciseService } from './db';
import { initialExercises } from './data/seed';
import ProgramList from './components/ProgramList';
import WorkoutBuilder from './components/WorkoutBuilder';
import ActiveWorkout from './components/ActiveWorkout';
import CSVManager from './components/CSVManager';
import UserProfileComponent from './components/UserProfile';
import Statistics from './components/Statistics';

type Screen = 'programs' | 'builder' | 'csv' | 'profile' | 'statistics' | 'active';

function App() {
  const [isReady, setIsReady] = useState(false);
  const [screen, setScreen] = useState<Screen>('programs');
  const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(null);
  const [builderProgramId, setBuilderProgramId] = useState<number | undefined>(undefined);
  const [editingWorkoutId, setEditingWorkoutId] = useState<number | undefined>(undefined);

  useEffect(() => {
    const init = async () => {
      await db.open();
      if (window.__fitnessAppInitialized) {
        setIsReady(true);
        return;
      }
      window.__fitnessAppInitialized = true;
      const existing = await exerciseService.getAll();
      for (const ex of initialExercises) {
        if (!existing.some(e => e.name === ex.name)) {
          await exerciseService.add({ ...ex, createdAt: new Date().toISOString() });
        }
      }
      setIsReady(true);
    };
    init();
  }, []);

  const handleStartWorkout = (workoutId: number) => {
    setActiveWorkoutId(workoutId);
    setScreen('active');
  };

  const handleCreateWorkout = (programId?: number) => {
    setBuilderProgramId(programId);
    setEditingWorkoutId(undefined);
    setScreen('builder');
  };

  const handleEditWorkout = (workoutId: number) => {
    setEditingWorkoutId(workoutId);
    setBuilderProgramId(undefined);
    setScreen('builder');
  };

  if (!isReady) {
    return <div style={{ padding: '40px', color: '#fff', textAlign: 'center' }}>⏳ Загрузка...</div>;
  }

  const navItems = [
    { id: 'programs', label: 'Программы', icon: '💪' },
    { id: 'statistics', label: 'Статистика', icon: '📊' },
    { id: 'csv', label: 'Тренер', icon: '📤' },
    { id: 'profile', label: 'Профиль', icon: '👤' }
  ] as const;

  const hideNav = screen === 'active' || screen === 'builder';

  return (
    <div style={{
      fontFamily: 'Arial, sans-serif', background: '#121212', color: '#fff',
      minHeight: '100vh', maxWidth: '600px', margin: '0 auto',
      paddingBottom: hideNav ? '0' : '80px'
    }}>
      <div style={{
        background: '#1a1a1a', padding: '15px 20px', borderBottom: '1px solid #333',
        position: 'sticky', top: 0, zIndex: 50,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px'
      }}>
        {screen === 'builder' && (
          <button
            onClick={() => setScreen('programs')}
            style={{ position: 'absolute', left: '15px', background: 'transparent', border: 'none', color: '#888', cursor: 'pointer', fontSize: '0.95em' }}
          >
            ← Отмена
          </button>
        )}
        <h1 style={{ margin: 0, fontSize: '1.2em' }}>🏋️ Fitness App</h1>
      </div>

      <div style={{ padding: '20px' }}>
        {screen === 'programs' && (
          <ProgramList
            onStartWorkout={handleStartWorkout}
            onCreateWorkout={handleCreateWorkout}
            onEditWorkout={handleEditWorkout}
          />
        )}
        {screen === 'builder' && (
          <WorkoutBuilder
            defaultProgramId={builderProgramId}
            editWorkoutId={editingWorkoutId}
            onComplete={() => setScreen('programs')}
          />
        )}
        {screen === 'csv' && <CSVManager />}
        {screen === 'profile' && <UserProfileComponent />}
        {screen === 'statistics' && <Statistics />}
        {screen === 'active' && activeWorkoutId && (
          <ActiveWorkout
            workoutId={activeWorkoutId}
            onFinish={() => { setActiveWorkoutId(null); setScreen('programs'); }}
          />
        )}
      </div>

      {!hideNav && (
        <div style={{
          position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: '600px', background: '#1a1a1a',
          borderTop: '1px solid #333', display: 'flex', justifyContent: 'space-around', padding: '10px 0'
        }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => setScreen(item.id)}
              style={{
                background: 'transparent', border: 'none',
                color: screen === item.id ? '#3b82f6' : '#888',
                padding: '8px 12px', cursor: 'pointer', display: 'flex', flexDirection: 'column',
                alignItems: 'center', gap: '4px', fontSize: '0.75em',
                fontWeight: screen === item.id ? 'bold' : 'normal'
              }}
            >
              <span style={{ fontSize: '1.5em' }}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default App;