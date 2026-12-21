// src/components/CSVManager.tsx
import { useState, useEffect } from 'react';
import Papa from 'papaparse';
import type { Exercise, WorkoutTemplate, Program } from '../types';
import { sessionService, exerciseService, workoutTemplateService, programService, profileService } from '../db';

interface CSVManagerProps {
  defaultProgramId?: number;
  onBack?: () => void;
}

export default function CSVManager({ defaultProgramId, onBack }: CSVManagerProps) {
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [selectedProgramId, setSelectedProgramId] = useState<number | undefined>(defaultProgramId);

  useEffect(() => {
    programService.getAll().then(setPrograms);
  }, []);

  useEffect(() => {
    setSelectedProgramId(defaultProgramId);
  }, [defaultProgramId]);

  const showMessage = (type: 'success' | 'error', text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  // ========== ЭКСПОРТ ==========
  const exportSessions = async (extended: boolean) => {
    const sessions = await sessionService.getAll();
    const exercises = await exerciseService.getAll();

    if (sessions.length === 0) {
      showMessage('error', 'Нет тренировок для экспорта');
      return;
    }

    const rows: any[] = [];
    const userProfile = await profileService.getProfile();
    const userName = userProfile?.name || 'Пользователь';
    
    for (const session of sessions) {
      for (const ex of session.exercises) {
        const exInfo = exercises.find(e => e.id === ex.exerciseId);
        const exName = exInfo?.name || 'Неизвестно';
    
        for (const set of ex.sets) {
          const row: any = {
            'Имя': userName,
            'Дата': new Date(session.createdAt).toLocaleDateString('ru-RU'),
            'Тренировка': session.workoutId,
            'Упражнение': exName,
            'Подход': set.setNumber,
            'Вес (кг)': set.weight,
            'Повторения': set.reps,
            'Отдых (сек)': set.restTime
          };
    
          if (extended) {
            row['Объём (кг)'] = set.weight * set.reps;
            row['Замена'] = ex.wasReplaced ? 'Да' : 'Нет';
          }
    
          rows.push(row);
        }
      }
    }

    const csv = Papa.unparse(rows, { delimiter: ';' });
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `тренировки_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);

    showMessage('success', `✅ Экспортировано ${sessions.length} тренировок`);
  };

  // ========== ИМПОРТ ==========
  const importWorkout = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      delimiter: ';',
      complete: async (results) => {
        try {
          const data = results.data as any[];
          if (data.length === 0) {
            showMessage('error', 'Файл пустой');
            return;
          }

          const firstRow = data[0];
          const required = ['День', 'Упражнение', 'Подходы', 'Повторения'];
          const hasAll = required.every(col => col in firstRow);
          
          if (!hasAll) {
            showMessage('error', 'Неверный формат CSV. Нужны колонки: День, Упражнение, Подходы, Повторения');
            return;
          }

          const days = new Map<number, any[]>();
          for (const row of data) {
            const day = parseInt(row['День']) || 1;
            if (!days.has(day)) days.set(day, []);
            days.get(day)!.push(row);
          }

          const allExercises = await exerciseService.getAll();
          const exercisesMap = new Map<string, number>();
          allExercises.forEach(ex => exercisesMap.set(ex.name.toLowerCase(), ex.id!));

          let createdCount = 0;
          for (const [dayNum, rows] of days.entries()) {
            const workoutExercises = [];
            
            for (let i = 0; i < rows.length; i++) {
              const row = rows[i];
              const exName = row['Упражнение'].trim();
              
              let exId = exercisesMap.get(exName.toLowerCase());
              if (!exId) {
                const newEx: Omit<Exercise, 'id'> = {
                  name: exName,
                  targetMuscle: 'chest',
                  muscleGroup: 'upper_chest',
                  equipment: 'barbell',
                  biomechanics: 'compound',
                  movementPattern: 'push',
                  isCustom: true,
                  createdAt: new Date().toISOString()
                };
                exId = await exerciseService.add(newEx);
                exercisesMap.set(exName.toLowerCase(), exId!);
              }

              workoutExercises.push({
                exerciseId: exId!,
                order: i,
                plannedSets: parseInt(row['Подходы']) || 3
              });
            }

            const workoutName = `Тренировка от тренера — День ${dayNum}`;
            const newWorkout: Omit<WorkoutTemplate, 'id'> = {
              name: workoutName,
              exercises: workoutExercises,
              createdAt: new Date().toISOString(),
              programId: selectedProgramId // <-- Используем выбранный комплекс
            };
            await workoutTemplateService.add(newWorkout);
            createdCount++;
          }

          const target = selectedProgramId 
            ? `в комплекс "${programs.find(p => p.id === selectedProgramId)?.name}"`
            : 'как самостоятельные';
          showMessage('success', `✅ Импортировано ${createdCount} тренировок ${target}`);
          
          event.target.value = '';
        } catch (err) {
          console.error(err);
          showMessage('error', 'Ошибка при импорте: ' + (err as Error).message);
        }
      },
      error: (err) => {
        showMessage('error', 'Ошибка чтения файла: ' + err.message);
      }
    });
  };

  const currentTargetLabel = selectedProgramId 
    ? `📦 ${programs.find(p => p.id === selectedProgramId)?.name || 'Комплекс'}`
    : '🏃 Самостоятельные тренировки';

  return (
    <div>
      <h2 style={{ color: '#fff', marginBottom: '20px' }}>📤 Обмен с тренером</h2>

      {onBack && (
        <button 
          onClick={onBack}
          style={{ 
            width: '100%', padding: '10px', background: '#333', color: '#fff',
            border: 'none', borderRadius: '8px', cursor: 'pointer', marginBottom: '15px'
          }}
        >
          ← Назад к программам
        </button>
      )}

      {/* Индикатор текущей цели */}
      <div style={{ 
        background: '#1a1a1a', padding: '10px 15px', borderRadius: '8px',
        marginBottom: '20px', fontSize: '0.9em', color: '#aaa',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <span>Импорт → {currentTargetLabel}</span>
        {programs.length > 0 && (
          <button 
            onClick={() => {
              const names = ['0. Самостоятельные', ...programs.map((p, i) => `${i + 1}. ${p.name}`)].join('\n');
              const choice = prompt(`Выбери цель для импорта:\n${names}`);
              if (choice !== null) {
                const idx = parseInt(choice);
                if (idx === 0) setSelectedProgramId(undefined);
                else if (idx > 0 && idx <= programs.length) setSelectedProgramId(programs[idx - 1].id!);
              }
            }}
            style={{ background: 'transparent', color: '#3b82f6', border: 'none', cursor: 'pointer', fontSize: '0.9em', textDecoration: 'underline' }}
          >
            Изменить
          </button>
        )}
      </div>

      {message && (
        <div style={{
          padding: '12px', borderRadius: '8px', marginBottom: '20px',
          background: message.type === 'success' ? '#065f46' : '#7f1d1d',
          color: '#fff', textAlign: 'center'
        }}>
          {message.text}
        </div>
      )}

      {/* ЭКСПОРТ */}
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <h3 style={{ color: '#fff', margin: '0 0 10px 0' }}>📥 Экспорт моих тренировок</h3>
        <p style={{ color: '#888', fontSize: '0.9em', marginBottom: '15px' }}>
          Отправь файл тренеру для анализа прогресса
        </p>
        <div style={{ display: 'grid', gap: '10px' }}>
          <button onClick={() => exportSessions(false)} style={buttonStyle('#3b82f6')}>
            📄 Простой CSV
          </button>
          <button onClick={() => exportSessions(true)} style={buttonStyle('#8b5cf6')}>
            📊 Расширенный CSV (с объёмом)
          </button>
        </div>
      </div>

      {/* ИМПОРТ */}
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px' }}>
        <h3 style={{ color: '#fff', margin: '0 0 10px 0' }}>📤 Импорт программы от тренера</h3>
        <p style={{ color: '#888', fontSize: '0.9em', marginBottom: '15px' }}>
          Загрузи CSV-файл с программой тренировок. Формат: День, Упражнение, Подходы, Повторения
        </p>
        <label style={{
          display: 'block', padding: '20px', background: '#1a1a1a', 
          border: '2px dashed #444', borderRadius: '8px', textAlign: 'center',
          cursor: 'pointer', color: '#aaa'
        }}>
          <div style={{ fontSize: '2em', marginBottom: '8px' }}>📁</div>
          <div>Нажми, чтобы выбрать CSV-файл</div>
          <input 
            type="file" 
            accept=".csv"
            onChange={importWorkout}
            style={{ display: 'none' }}
          />
        </label>
      </div>
    </div>
  );
}

const buttonStyle = (color: string): React.CSSProperties => ({
  padding: '14px', background: color, color: '#fff',
  border: 'none', borderRadius: '8px', fontWeight: 'bold',
  cursor: 'pointer', fontSize: '1em'
});