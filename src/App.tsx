// src/App.tsx
import RecentWorkouts from './components/RecentWorkouts';
import { useEffect, useState } from 'react';
import { db, exerciseService, workoutTemplateService, programService } from './db';
import { initialExercises } from './data/seed';
import { getActiveAndNext } from './utils/activeWorkout';
import type { WorkoutTemplate, Program } from './types'; // <-- Добавлен импорт Program
import ExportWorkouts from './components/ExportWorkouts';
import DataManager from './components/ExportWorkouts'; // Можно переименовать файл в DataManager.tsx, но пока оставим так

import ProgramSwitcher from './components/ProgramSwitcher';
import ProgramList from './components/ProgramList';
import WorkoutBuilder from './components/WorkoutBuilder';
import ActiveWorkout from './components/ActiveWorkout';
import CSVManager from './components/CSVManager';
import UserProfileComponent from './components/UserProfile';
import Statistics from './components/Statistics';
import HelloHeader from './components/HelloHeader';
import HeroCards from './components/HeroCards';
import { IconStatistics, IconProfile, IconPrograms, IconTraining, IconTrainer } from './components/Icons';

type Screen = 'programs' | 'builder' | 'csv' | 'profile' | 'statistics' | 'active';

function App() {
  const [isReady, setIsReady] = useState(false);
  const [screen, setScreen] = useState<Screen>('programs');
  const [activeWorkoutId, setActiveWorkoutId] = useState<number | null>(null);
  const [builderProgramId, setBuilderProgramId] = useState<number | undefined>(undefined);
  const [editingWorkoutId, setEditingWorkoutId] = useState<number | undefined>(undefined);
  const [userName, setUserName] = useState('спортсмен');
  const [resumedSessionId, setResumedSessionId] = useState<number | undefined>(undefined);
  
  // Состояния для логики активного комплекса
  const [programs, setPrograms] = useState<Program[]>([]);
  const [activeProgramId, setActiveProgramId] = useState<number | undefined>(undefined);

  const [activeWorkout, setActiveWorkout] = useState<WorkoutTemplate | undefined>(undefined);
  const [nextWorkout, setNextWorkout] = useState<WorkoutTemplate | undefined>(undefined);

  // Инициализация базы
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

      // Загружаем имя пользователя
      const profile = await db.userProfile.toCollection().first();
      if (profile?.name) setUserName(profile.name);

      setIsReady(true);
    };
    init();
  }, []);

  // Функция загрузки данных для HeroCards
  const loadHeroData = async () => {
    const allWorkouts = await workoutTemplateService.getAll();
    const allPrograms = await programService.getAll();
    
    setPrograms(allPrograms);

    // Если комплексы есть, но активный еще не выбран, выбираем первый по умолчанию
    let currentActiveId = activeProgramId;
    if (allPrograms.length > 0 && currentActiveId === undefined) {
      currentActiveId = allPrograms[0].id;
      setActiveProgramId(currentActiveId);
    }

    // Фильтруем тренировки для активного комплекса. 
    // Если комплексов нет вообще (currentActiveId === undefined), берем самостоятельные тренировки
    const targetWorkouts = currentActiveId 
      ? allWorkouts.filter(w => w.programId === currentActiveId)
      : allWorkouts.filter(w => !w.programId);

    const { active, next } = getActiveAndNext(targetWorkouts, currentActiveId);

    setActiveWorkout(active);
    setNextWorkout(next);
  };

  // Загружаем при старте и при смене активного комплекса или экрана
  useEffect(() => {
    if (!isReady) return;
    loadHeroData();
  }, [isReady, screen, activeProgramId]);

  const handleStartWorkout = (workoutId: number) => {
    setActiveWorkoutId(workoutId);
    setScreen('active');
  };

  const handleContinueWorkout = (workoutId: number, sessionId: number) => {
    setActiveWorkoutId(workoutId);
    // Нам нужно как-то передать sessionId в ActiveWorkout. 
    // Для этого добавим новое состояние:
    setResumedSessionId(sessionId);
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

  const handleQuickStart = async () => {
    // Сначала пытаемся запустить активную тренировку текущего выбранного комплекса
    if (activeWorkout?.id) {
      handleStartWorkout(activeWorkout.id);
      return;
    }
    
    // Фоллбэк: первая попавшаяся тренировка, если активная не определена
    const allWorkouts = await workoutTemplateService.getAll();
    if (allWorkouts.length > 0) {
      handleStartWorkout(allWorkouts[0].id!);
    }
  };

  if (!isReady) {
    return (
      <div
        style={{
          padding: '40px',
          color: 'var(--text-primary)',
          textAlign: 'center',
          fontFamily: 'var(--font-primary)'
        }}
      >
        ⏳ Загрузка...
      </div>
    );
  }

  // ... внутри компонента App:
  
    const navItems = [
      { id: 'programs', label: 'Программы', icon: <IconPrograms size="3vw" /> },
      { id: 'statistics', label: 'Статистика', icon: <IconStatistics size="3vw" /> },
      { id: 'active', label: 'Тренировка', icon: <IconTraining size="5vw" />, isCenter: true },
      { id: 'csv', label: 'Тренер', icon: <IconTrainer size="3vw" /> },
      { id: 'profile', label: 'Профиль', icon: <IconProfile size="3vw" /> }
    ] as const;

  const hideNav = screen === 'active' || screen === 'builder';

  return (
    <div
      style={{
        fontFamily: 'var(--font-primary)',
        background: 'var(--bg-primary)',
        color: 'var(--text-primary)',
        minHeight: '100vh',
        maxWidth: '600px',
        margin: '0 auto',
        paddingBottom: hideNav ? '0' : '120px'
      }}
    >
      {/* Шапка */}
      <div
        style={{
          background: 'var(--bg-primary)',
          padding: `${
            screen === 'programs' ? 'var(--spacing-lg) var(--spacing-lg) 0' : 'var(--spacing-lg)'
          }`,
          borderBottom: '1px solid var(--border-muted)',
          position: 'sticky',
          top: 0,
          zIndex: 50
        }}
      >
        {screen === 'programs' && <HelloHeader userName={userName} />}
        {screen === 'builder' && (
          <button
            onClick={() => setScreen('programs')}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-secondary)',
              cursor: 'pointer',
              fontSize: '0.95em',
              fontFamily: 'var(--font-primary)',
              padding: 'var(--spacing-sm) 0'
            }}
          >
            ← Отмена
          </button>
        )}
      </div>

      {/* Контент */}
      <div style={{ padding: 'var(--spacing-lg)' }}>
      {screen === 'programs' && (
          <>
            <ProgramSwitcher
              programs={programs}
              activeProgramId={activeProgramId}
              onSelect={(id) => setActiveProgramId(id)}
            />
            
            <HeroCards
              activeWorkout={activeWorkout}
              nextWorkout={nextWorkout}
              onStartWorkout={handleStartWorkout}
            />
            
            {/* <-- ДОБАВЛЯЕМ СЮДА --> */}
            <RecentWorkouts onContinue={handleContinueWorkout} />
            
            <ProgramList
              onStartWorkout={handleStartWorkout}
              onCreateWorkout={handleCreateWorkout}
              onEditWorkout={handleEditWorkout}
              activeProgramId={activeProgramId}
            />
          </>
        )}
        {screen === 'builder' && (
          <WorkoutBuilder
            defaultProgramId={builderProgramId}
            editWorkoutId={editingWorkoutId}
            onComplete={() => setScreen('programs')}
          />
        )}
{screen === 'csv' && (
  <div style={{ padding: 'var(--spacing-lg)' }}>
    <h2 style={{ fontFamily: 'var(--font-primary)', fontWeight: 800, fontSize: '1.5em', color: 'var(--text-primary)', margin: '0 0 var(--spacing-lg) 0', textTransform: 'uppercase' }}>
      Управление данными
    </h2>
    <DataManager />
  </div>
)}
        {screen === 'profile' && <UserProfileComponent />}
        {screen === 'statistics' && <Statistics />}
        {screen === 'active' && activeWorkoutId && (
          <ActiveWorkout
            workoutId={activeWorkoutId}
            sessionId={resumedSessionId} // <-- ПЕРЕДАЕМ СЮДА
            onFinish={async () => {
              console.log('=== onFinish called ===');
              setActiveWorkoutId(null);
              setResumedSessionId(undefined); // Сбрасываем после завершения
              await new Promise(resolve => setTimeout(resolve, 300));
              await loadHeroData();
              console.log('=== loadHeroData completed ===');
              setScreen('programs');
            }}
          />
        )}
      </div>

      {/* Нижняя навигация */}
      {!hideNav && (
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '100%',
            maxWidth: '600px',
            background: 'var(--bg-primary)',
            borderTop: '1px solid var(--border-muted)',
            padding: 'var(--spacing-xs) 0',
            zIndex: 100
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'flex-end',
              justifyContent: 'space-around',
              gap: '2px'
            }}
          >
            {navItems.map(item => {
              const isActive = screen === item.id;
              const isCenter = item.isCenter;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'active') {
                      handleQuickStart();
                    } else {
                      setScreen(item.id as Screen);
                    }
                  }}
                  style={{
                    // 🔥 КЛЮЧ: обычная кнопка flex: 1, центральная flex: 1.5
                    flex: isCenter ? 1.5 : 1,
                    background: isCenter ? 'var(--accent-lime)' : 'transparent',
                    border: 'none',
                    padding: isCenter ? '10px 0' : '6px 0',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '2px',
                    fontSize: 'clamp(0.6em, 2vw, 0.8em)', // Адаптивный размер текста
                    fontWeight: isActive || isCenter ? 700 : 500,
                    borderRadius: isCenter ? '50%' : 'var(--radius-sm)',
                    fontFamily: 'var(--font-primary)',
                    transition: 'all var(--transition-fast)',
                    transform: isCenter ? 'translateY(-8px)' : 'none',
                    boxShadow: isCenter ? '0 4px 15px rgba(173, 250, 4, 0.4)' : 'none',
                    color: isCenter ? '#000' : (isActive ? 'var(--accent-lime)' : 'var(--text-muted)')
                  }}
                >
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    lineHeight: 1
                  }}>
                    {item.icon}
                  </div>
                  <span style={{ lineHeight: 1.2 }}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;