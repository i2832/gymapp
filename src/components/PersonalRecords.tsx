// src/components/PersonalRecords.tsx
import { useEffect, useState } from 'react';
import { exerciseService, oneRMService } from '../db';
import type { Exercise } from '../types';

export default function PersonalRecords() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filter, setFilter] = useState<'all' | 'with-record' | 'without-record'>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingValue, setEditingValue] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    const data = await exerciseService.getAll();
    // Сортируем: сначала с рекордами (по убыванию веса), потом без
    const sorted = data.sort((a, b) => {
      const aHas = a.personalRecord && a.personalRecord > 0;
      const bHas = b.personalRecord && b.personalRecord > 0;
      if (aHas && !bHas) return -1;
      if (!aHas && bHas) return 1;
      if (aHas && bHas) return (b.personalRecord || 0) - (a.personalRecord || 0);
      return a.name.localeCompare(b.name);
    });
    setExercises(sorted);
  };

  const startEditing = (ex: Exercise) => {
    setEditingId(ex.id!);
    setEditingValue(ex.personalRecord?.toString() || '');
  };

  const saveRecord = async () => {
    if (!editingId) return;
    const weight = parseFloat(editingValue);
    if (!weight || weight <= 0) {
      alert('Введите корректный вес');
      return;
    }

    await oneRMService.updatePersonalRecord(editingId, weight);
    setEditingId(null);
    setEditingValue('');
    loadExercises();
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingValue('');
  };

  // Фильтрация
  let filtered = exercises;
  if (filter === 'with-record') {
    filtered = filtered.filter(ex => ex.personalRecord && ex.personalRecord > 0);
  } else if (filter === 'without-record') {
    filtered = filtered.filter(ex => !ex.personalRecord || ex.personalRecord === 0);
  }
  if (searchQuery) {
    filtered = filtered.filter(ex => ex.name.toLowerCase().includes(searchQuery.toLowerCase()));
  }

  const totalWithRecords = exercises.filter(ex => ex.personalRecord && ex.personalRecord > 0).length;
  const totalExercises = exercises.length;

  return (
    <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
      <h3 style={{ color: '#fff', margin: '0 0 5px' }}>🏆 Мои рекорды (1ПМ)</h3>
      <p style={{ color: '#888', fontSize: '0.85em', margin: '0 0 15px' }}>
        Заполнено: {totalWithRecords} из {totalExercises} упражнений
      </p>

      {/* Поиск */}
      <input
        type="text"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        placeholder="🔍 Поиск упражнения..."
        style={{
          width: '100%', padding: '10px', background: '#1a1a1a',
          border: '1px solid #444', color: '#fff', borderRadius: '8px',
          fontSize: '0.95em', marginBottom: '12px', boxSizing: 'border-box'
        }}
      />

      {/* Фильтры */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '15px' }}>
        <button
          onClick={() => setFilter('all')}
          style={filterButtonStyle(filter === 'all')}
        >
          Все ({totalExercises})
        </button>
        <button
          onClick={() => setFilter('with-record')}
          style={filterButtonStyle(filter === 'with-record')}
        >
          С рекордом ({totalWithRecords})
        </button>
        <button
          onClick={() => setFilter('without-record')}
          style={filterButtonStyle(filter === 'without-record')}
        >
          Без рекорда ({totalExercises - totalWithRecords})
        </button>
      </div>

      {/* Список упражнений */}
      <div style={{ display: 'grid', gap: '6px', maxHeight: '500px', overflowY: 'auto' }}>
        {filtered.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>
            Упражнения не найдены
          </p>
        ) : (
          filtered.map(ex => {
            const isEditing = editingId === ex.id;
            const hasRecord = ex.personalRecord && ex.personalRecord > 0;

            return (
              <div
                key={ex.id}
                style={{
                  background: '#1a1a1a', padding: '10px 12px', borderRadius: '8px',
                  border: isEditing ? '1px solid #f59e0b' : '1px solid #333',
                  display: 'flex', alignItems: 'center', gap: '10px'
                }}
              >
                <div style={{ flex: 1 }}>
                  <div style={{ color: '#fff', fontSize: '0.95em', fontWeight: 'bold' }}>
                    {ex.name}
                  </div>
                  <div style={{ color: '#888', fontSize: '0.8em', marginTop: '2px' }}>
                    {ex.equipment === 'barbell' ? 'Штанга' : ex.equipment === 'dumbbell' ? 'Гантели' : ex.equipment === 'machine' ? 'Тренажёр' : ex.equipment === 'cable' ? 'Блок' : 'Свой вес'}
                  </div>
                </div>

                {isEditing ? (
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    <input
                      type="number"
                      value={editingValue}
                      onChange={(e) => setEditingValue(e.target.value)}
                      placeholder="кг"
                      autoFocus
                      style={{
                        width: '80px', padding: '8px', background: '#2a2a2a',
                        border: '1px solid #444', color: '#fff', borderRadius: '6px',
                        textAlign: 'center', fontSize: '0.95em'
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveRecord();
                        if (e.key === 'Escape') cancelEditing();
                      }}
                    />
                    <button
                      onClick={saveRecord}
                      style={{ background: '#22c55e', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
                    >
                      ✓
                    </button>
                    <button
                      onClick={cancelEditing}
                      style={{ background: '#444', color: '#fff', border: 'none', padding: '8px 12px', borderRadius: '6px', cursor: 'pointer' }}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => startEditing(ex)}
                    style={{
                      background: hasRecord ? '#14532d' : '#333',
                      color: hasRecord ? '#4ade80' : '#888',
                      border: `1px solid ${hasRecord ? '#22c55e' : '#444'}`,
                      padding: '8px 14px', borderRadius: '6px',
                      cursor: 'pointer', fontWeight: 'bold', minWidth: '90px'
                    }}
                  >
                    {hasRecord ? `${ex.personalRecord} кг` : '— Указать'}
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      <p style={{ color: '#666', fontSize: '0.8em', margin: '15px 0 0', textAlign: 'center' }}>
        💡 Рекорд автоматически подставится при создании тренировки. Во время тренировки можно обновить, если пожал больше.
      </p>
    </div>
  );
}

const filterButtonStyle = (isActive: boolean): React.CSSProperties => ({
  padding: '6px 12px',
  background: isActive ? '#3b82f6' : '#1a1a1a',
  color: isActive ? '#fff' : '#888',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  fontSize: '0.85em',
  fontWeight: isActive ? 'bold' : 'normal'
});