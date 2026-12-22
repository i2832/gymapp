// src/components/ExportWorkouts.tsx
import { useState, useEffect } from 'react';
import { db, workoutTemplateService, exerciseService, profileService, programService } from '../db';
import type { TrainingSession } from '../types';

type Mode = 'menu' | 'select' | 'import' | null;

type SessionWithName = TrainingSession & { 
  workoutName: string;
  exerciseNames: Map<number, string>;
};

export default function DataManager() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState<Mode>(null);
  const [sessions, setSessions] = useState<SessionWithName[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [userName, setUserName] = useState('Пользователь');
  const [importStatus, setImportStatus] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadData();
    } else {
      setMode(null);
      setSelectedIds(new Set());
      setImportStatus(null);
    }
  }, [isOpen]);

  const loadData = async () => {
    const profile = await profileService.getProfile();
    setUserName(profile?.name || 'Пользователь');

    const allSessions = await db.trainingSessions.toArray();
    const allExercises = await exerciseService.getAll();
    const exerciseMap = new Map<number, string>(
      allExercises.filter(e => e.id !== undefined).map(e => [e.id!, e.name])
    );

    const enriched: SessionWithName[] = await Promise.all(
      allSessions.map(async (s) => {
        const w = await workoutTemplateService.getById(s.workoutId);
        return {
          ...s,
          workoutName: w?.name || 'Тренировка',
          exerciseNames: exerciseMap
        };
      })
    );

    const sorted = enriched.sort((a, b) => {
      const da = new Date(a.createdAt || a.date).getTime();
      const dbTime = new Date(b.createdAt || b.date).getTime();
      return dbTime - da;
    });

    setSessions(sorted);
  };

  // --- ЭКСПОРТ ---
  const toggleSelectAll = () => {
    if (selectedIds.size === sessions.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(sessions.map(s => s.id!)));
  };

  const toggleSession = (id: number) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const generateCSV = (sessionsToExport: SessionWithName[]): string => {
    const lines: string[] = [];
    lines.push(`Имя пользователя: ${userName}`);
    lines.push(`Дата экспорта: ${formatDate(new Date().toISOString())}`);
    lines.push(`Всего тренировок: ${sessionsToExport.length}`);
    lines.push('');
    lines.push('Дата;Тренировка;Упражнение;Подход №;Вес (кг);Повторы');
    
    for (const session of sessionsToExport) {
      const date = formatDate(session.date || session.createdAt || '');
      const workoutName = session.workoutName.replace(/;/g, ',');
      for (const ex of session.exercises) {
        const exName = (session.exerciseNames.get(ex.exerciseId) || `Упр.#${ex.exerciseId}`).replace(/;/g, ',');
        ex.sets.forEach((set, idx) => {
          lines.push(`${date};${workoutName};${exName};${idx + 1};${set.weight};${set.reps}`);
        });
      }
    }
    return lines.join('\n');
  };

  const downloadCSV = (content: string, fileName: string) => {
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const _handleExportLast = () => {
    if (sessions.length === 0) return;
    const csv = generateCSV([sessions[0]]);
    downloadCSV(csv, `тренировка_${sessions[0].date || new Date().toISOString().split('T')[0]}.csv`);
    setIsOpen(false);
  };

  const handleExportSelected = () => {
    if (selectedIds.size === 0) return;
    const selected = sessions.filter(s => selectedIds.has(s.id!));
    const csv = generateCSV(selected);
    downloadCSV(csv, `тренировки_экспорт_${new Date().toISOString().split('T')[0]}.csv`);
    setIsOpen(false);
  };

  // --- ИМПОРТ ---
  const handleFileImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split('\n').map(l => l.trim()).filter(l => l);
      if (lines.length < 2) throw new Error('Файл пуст или некорректен');

      // Убираем BOM из первой строки
      const headers = lines[0].replace(/^\uFEFF/, '').split(';').map(h => h.trim());
      
      const idx = {
        name: headers.indexOf('Имя'),
        program: headers.indexOf('Комплекс'),
        workout: headers.indexOf('Тренировка'),
        exercise: headers.indexOf('Упражнение'),
        sets: headers.indexOf('Подходы'),
        rest: headers.indexOf('Отдых')
      };

      if (idx.program === -1 || idx.workout === -1 || idx.exercise === -1) {
        throw new Error('Не найдены обязательные колонки: Комплекс, Тренировка, Упражнение');
      }

      // 1. Обновляем имя, если оно есть в файле и пустое в профиле
      const profile = await profileService.getProfile();
      if (idx.name !== -1 && lines.length > 1 && (!profile?.name || profile.name === 'Пользователь')) {
        const firstRow = lines[1].split(';');
        const importedName = firstRow[idx.name]?.trim();
        if (importedName) {
          await profileService.saveProfile({ ...profile, name: importedName, updatedAt: new Date().toISOString() } as any);
          setUserName(importedName);
        }
      }

      // 2. Группируем данные: Комплекс -> Тренировка -> [Упражнения]
      const structure = new Map<string, Map<string, any[]>>();
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(';').map(c => c.trim().replace(/\r/g, ''));
        if (cols.length < 4) continue;

        const progName = cols[idx.program] || 'Без комплекса';
        const workName = cols[idx.workout] || 'Тренировка';
        const exName = cols[idx.exercise];
        const sets = parseInt(cols[idx.sets]) || 3;
        const rest = parseInt(cols[idx.rest]) || 90;

        if (!structure.has(progName)) structure.set(progName, new Map());
        if (!structure.get(progName)!.has(workName)) structure.get(progName)!.set(workName, []);
        
        structure.get(progName)!.get(workName)!.push({ exName, sets, rest });
      }

      let programsCreated = 0;
      let workoutsCreated = 0;
      let exercisesCreated = 0;
      const allExercises = await exerciseService.getAll();

      // 3. Создаем или обновляем сущности
      for (const [progName, workouts] of structure) {
        let prog = (await programService.getAll()).find(p => p.name === progName);
        if (!prog) {
          const newId = await programService.add({ 
            name: progName, 
            description: 'Импортировано из CSV', 
            order: 999, 
            createdAt: new Date().toISOString() 
          });
          prog = { id: newId, name: progName, description: 'Импортировано из CSV', order: 999, createdAt: '' };
          programsCreated++;
        }

        for (const [workName, exercises] of workouts) {
          let work = (await workoutTemplateService.getAll()).find(w => w.name === workName && w.programId === prog.id);
          if (!work) {
            const newWorkId = await workoutTemplateService.add({
              name: workName,
              programId: prog.id,
              exercises: [],
              order: 999,
              createdAt: new Date().toISOString()
            });
            work = { id: newWorkId, name: workName, programId: prog.id, exercises: [], order: 999, createdAt: '' };
            workoutsCreated++;
          }

          const workExercises = [];
          for (let i = 0; i < exercises.length; i++) {
            const { exName, sets, rest } = exercises[i];
            let ex = allExercises.find(e => e.name === exName);
            
            if (!ex) {
              const newExId = await exerciseService.add({
                name: exName,
                targetMuscle: 'other',
                muscleGroup: 'other',
                equipment: 'other' as any,
                biomechanics: 'compound',
                movementPattern: 'push',
                isCustom: true,
                createdAt: new Date().toISOString()
              });
              ex = { id: newExId, name: exName, targetMuscle: 'other', muscleGroup: 'other', equipment: 'other', biomechanics: 'compound', movementPattern: 'push', isCustom: true, createdAt: '' };
              allExercises.push(ex); // Чтобы не искать в БД снова
              exercisesCreated++;
              if (!ex) return;
            }

            workExercises.push({
              exerciseId: ex.id!,
              plannedSets: sets,
              restTime: rest,
              order: i
            });
          }
          
          await workoutTemplateService.update(work.id!, { exercises: workExercises });
        }
      }

      setImportStatus(`✅ Успешно! Добавлено: ${programsCreated} компл., ${workoutsCreated} тренир., ${exercisesCreated} упр.`);
      event.target.value = ''; // Сброс инпута
    } catch (error: any) {
      setImportStatus(`❌ Ошибка: ${error.message}`);
    }
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        style={{
          width: '100%', padding: 'var(--spacing-md)', background: 'var(--bg-surface)',
          border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-md)',
          color: 'var(--text-primary)', cursor: 'pointer', fontFamily: 'var(--font-primary)',
          fontWeight: 600, fontSize: '0.95em', display: 'flex', alignItems: 'center',
          justifyContent: 'center', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)'
        }}
      >
        📊 Управление данными (Экспорт / Импорт)
      </button>

      {isOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0, 0, 0, 0.9)', zIndex: 700,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-lg)'
        }} onClick={() => setIsOpen(false)}>
          <div style={{
            background: 'var(--bg-elevated)', border: '1px solid var(--border-muted)',
            borderRadius: 'var(--radius-lg)', padding: 'var(--spacing-xl)', maxWidth: '450px',
            width: '100%', maxHeight: '90vh', display: 'flex', flexDirection: 'column', position: 'relative'
          }} onClick={(e) => e.stopPropagation()}>
            
            <button onClick={() => setIsOpen(false)} style={{
              position: 'absolute', top: 'var(--spacing-md)', right: 'var(--spacing-md)',
              background: 'transparent', border: 'none', color: 'var(--text-secondary)',
              fontSize: '1.5em', cursor: 'pointer', lineHeight: 1
            }}>×</button>

            {mode === null && (
              <>
                <h3 style={{ fontFamily: 'var(--font-primary)', fontWeight: 800, fontSize: '1.3em', color: 'var(--accent-lime)', margin: '0 0 var(--spacing-lg) 0', textTransform: 'uppercase', textAlign: 'center' }}>
                  Данные
                </h3>
                <div style={{ display: 'grid', gap: 'var(--spacing-sm)' }}>
                  <button onClick={() => setMode('select')} style={{
                    padding: 'var(--spacing-md)', background: 'var(--bg-surface)', border: '1px solid var(--border-muted)',
                    borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', cursor: 'pointer',
                    fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1em'
                  }}>
                    📤 Экспорт тренировок ({sessions.length})
                  </button>
                  <button onClick={() => setMode('import')} style={{
                    padding: 'var(--spacing-md)', background: 'var(--accent-lime)', border: 'none',
                    borderRadius: 'var(--radius-md)', color: '#000', cursor: 'pointer',
                    fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1em'
                  }}>
                    📥 Импорт от тренера
                  </button>
                </div>
              </>
            )}

            {mode === 'select' && (
              <>
                <h3 style={{ fontFamily: 'var(--font-primary)', fontWeight: 800, fontSize: '1.2em', color: 'var(--accent-lime)', margin: '0 0 var(--spacing-md) 0', textTransform: 'uppercase' }}>
                  Экспорт
                </h3>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', padding: 'var(--spacing-sm)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-sm)', cursor: 'pointer', border: '1px solid var(--accent-lime)' }}>
                  <input type="checkbox" checked={selectedIds.size === sessions.length && sessions.length > 0} onChange={toggleSelectAll} style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: 'var(--accent-lime)' }} />
                  <span style={{ fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1em', color: 'var(--accent-lime)' }}>✓ Все ({selectedIds.size} из {sessions.length})</span>
                </label>
                <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gap: 'var(--spacing-xs)', marginBottom: 'var(--spacing-md)', maxHeight: '40vh', scrollbarWidth: 'thin' }}>
                  {sessions.map(session => (
                    <label key={session.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--spacing-sm)', padding: 'var(--spacing-sm)', background: selectedIds.has(session.id!) ? 'rgba(173, 250, 4, 0.1)' : 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', border: selectedIds.has(session.id!) ? '1px solid var(--accent-lime)' : '1px solid var(--border-muted)' }}>
                      <input type="checkbox" checked={selectedIds.has(session.id!)} onChange={() => toggleSession(session.id!)} style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: 'var(--accent-lime)' }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontFamily: 'var(--font-primary)', fontWeight: 600, fontSize: '0.9em', color: 'var(--text-primary)' }}>{session.workoutName}</div>
                        <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75em', color: 'var(--text-muted)' }}>{formatDate(session.date || session.createdAt || '')}</div>
                      </div>
                    </label>
                  ))}
                </div>
                <button onClick={handleExportSelected} disabled={selectedIds.size === 0} style={{ padding: 'var(--spacing-md)', background: selectedIds.size === 0 ? 'var(--bg-surface)' : 'var(--accent-lime)', border: 'none', borderRadius: 'var(--radius-md)', color: selectedIds.size === 0 ? 'var(--text-muted)' : '#000', cursor: selectedIds.size === 0 ? 'default' : 'pointer', fontFamily: 'var(--font-primary)', fontWeight: 800, fontSize: '1em', flexShrink: 0 }}>
                  📤 Скачать CSV ({selectedIds.size})
                </button>
              </>
            )}

            {mode === 'import' && (
              <>
                <h3 style={{ fontFamily: 'var(--font-primary)', fontWeight: 800, fontSize: '1.2em', color: 'var(--accent-lime)', margin: '0 0 var(--spacing-md) 0', textTransform: 'uppercase' }}>
                  Импорт плана
                </h3>
                <div style={{ background: 'var(--bg-surface)', padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)', fontSize: '0.85em', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
                  <strong>Ожидаемый формат CSV:</strong><br/>
                  Имя;Комплекс;Тренировка;Упражнение;Подходы;Отдых<br/>
                  <span style={{ color: 'var(--text-muted)' }}>Роман;Массонабор;День 1;Жим лёжа;4;90</span>
                </div>
                
                <label style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 'var(--spacing-xl)', border: '2px dashed var(--border-muted)', borderRadius: 'var(--radius-md)', cursor: 'pointer', marginBottom: 'var(--spacing-md)', background: 'var(--bg-surface)' }}>
                  <span style={{ fontSize: '2em', marginBottom: 'var(--spacing-sm)' }}>📁</span>
                  <span style={{ fontFamily: 'var(--font-primary)', fontWeight: 600, color: 'var(--text-primary)' }}>Выбрать CSV файл</span>
                  <input type="file" accept=".csv" onChange={handleFileImport} style={{ display: 'none' }} />
                </label>

                {importStatus && (
                  <div style={{ padding: 'var(--spacing-md)', background: importStatus.includes('✅') ? 'rgba(173, 250, 4, 0.1)' : 'rgba(255, 0, 0, 0.1)', border: `1px solid ${importStatus.includes('✅') ? 'var(--accent-lime)' : 'red'}`, borderRadius: 'var(--radius-md)', color: importStatus.includes('✅') ? 'var(--accent-lime)' : '#ff6b6b', fontFamily: 'var(--font-primary)', fontWeight: 600, textAlign: 'center', marginBottom: 'var(--spacing-md)' }}>
                    {importStatus}
                  </div>
                )}

                <button onClick={() => setMode(null)} style={{ padding: 'var(--spacing-md)', background: 'var(--bg-surface)', border: '1px solid var(--border-muted)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', cursor: 'pointer', fontFamily: 'var(--font-primary)', fontWeight: 700, fontSize: '1em' }}>
                  ← Назад
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}