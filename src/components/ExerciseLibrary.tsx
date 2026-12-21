// src/components/ExerciseLibrary.tsx
import { useEffect, useState } from 'react';
import { exerciseService } from '../db';
import type { Exercise, TargetMuscle } from '../types';
import AddExerciseForm from './AddExerciseForm';

const muscleLabels: Record<TargetMuscle, string> = {
  chest: 'Грудь', back: 'Спина', legs: 'Ноги',
  shoulders: 'Плечи', arms: 'Руки', core: 'Кор',
  other: 'Другое'
};

export default function ExerciseLibrary() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [filter, setFilter] = useState<TargetMuscle | 'all'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    loadExercises();
  }, []);

  const loadExercises = async () => {
    const data = await exerciseService.getAll();
    setExercises(data);
  };

  const filtered = filter === 'all' 
    ? exercises 
    : exercises.filter(ex => ex.targetMuscle === filter);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ color: '#fff', margin: 0 }}>📚 База упражнений</h2>
        <button 
          onClick={() => setShowAddForm(!showAddForm)}
          style={{ 
            background: showAddForm ? '#ef4444' : '#3b82f6', color: '#fff', 
            border: 'none', padding: '10px 20px', borderRadius: '8px', 
            fontWeight: 'bold', cursor: 'pointer'
          }}
        >
          {showAddForm ? '✕ Закрыть' : '➕ Своё'}
        </button>
      </div>

      {showAddForm && <AddExerciseForm onAdded={() => { setShowAddForm(false); loadExercises(); }} />}
      
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '20px' }}>
        <button onClick={() => setFilter('all')} style={getButtonStyle(filter === 'all')}>Все</button>
        {Object.entries(muscleLabels).map(([key, label]) => (
          <button key={key} onClick={() => setFilter(key as TargetMuscle)} style={getButtonStyle(filter === key)}>
            {label}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gap: '10px' }}>
        {filtered.map(ex => (
          <div key={ex.id} style={{
            background: '#2a2a2a', padding: '15px', borderRadius: '8px',
            border: '1px solid #333'
          }}>
            <div style={{ color: '#fff', fontWeight: 'bold', fontSize: '1.1em' }}>{ex.name}</div>
            <div style={{ color: '#888', fontSize: '0.9em', marginTop: '4px' }}>
              {muscleLabels[ex.targetMuscle]} • {ex.equipment === 'barbell' ? 'Штанга' : ex.equipment === 'dumbbell' ? 'Гантели' : ex.equipment === 'machine' ? 'Тренажёр' : ex.equipment === 'cable' ? 'Блок' : 'Свой вес'} 
              • {ex.biomechanics === 'compound' ? 'Многосуставное' : 'Изоляция'}
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p style={{ color: '#888' }}>Упражнений не найдено.</p>}
      </div>
    </div>
  );
}

function getButtonStyle(isActive: boolean) {
  return {
    padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer',
    background: isActive ? '#3b82f6' : '#333',
    color: isActive ? '#fff' : '#aaa', fontWeight: 'bold' as const
  };
}