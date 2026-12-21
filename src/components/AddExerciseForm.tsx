// src/components/AddExerciseForm.tsx
import { useState } from 'react';
import { exerciseService } from '../db';
import type { TargetMuscle, Equipment, Biomechanics } from '../types';

export default function AddExerciseForm({ onAdded }: { onAdded: () => void }) {
  const [name, setName] = useState('');
  const [targetMuscle, setTargetMuscle] = useState<TargetMuscle>('chest');
  const [equipment, setEquipment] = useState<Equipment>('barbell');
  const [biomechanics, setBiomechanics] = useState<Biomechanics>('compound');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await exerciseService.add({
      name: name.trim(),
      targetMuscle,
      muscleGroup: 'other' as any, // Упрощение для формы
      equipment,
      biomechanics,
      movementPattern: 'push', // Упрощение
      isCustom: true,
      createdAt: new Date().toISOString()
    });

    setName('');
    onAdded(); // Обновляем список в родителе
  };

  return (
    <form onSubmit={handleSubmit} style={{ 
      background: '#2a2a2a', padding: '20px', borderRadius: '8px', marginBottom: '20px' 
    }}>
      <h3 style={{ color: '#fff', marginTop: 0 }}>➕ Добавить своё упражнение</h3>
      
      <input 
        type="text" placeholder="Название упражнения" value={name} onChange={e => setName(e.target.value)}
        style={{ width: '100%', padding: '10px', marginBottom: '10px', background: '#1a1a1a', border: '1px solid #444', color: '#fff', borderRadius: '4px', boxSizing: 'border-box' }}
      />
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
        <select value={targetMuscle} onChange={e => setTargetMuscle(e.target.value as TargetMuscle)} style={selectStyle}>
          <option value="chest">Грудь</option><option value="back">Спина</option>
          <option value="legs">Ноги</option><option value="shoulders">Плечи</option>
          <option value="arms">Руки</option><option value="core">Кор</option>
        </select>
        
        <select value={equipment} onChange={e => setEquipment(e.target.value as Equipment)} style={selectStyle}>
          <option value="barbell">Штанга</option><option value="dumbbell">Гантели</option>
          <option value="machine">Тренажёр</option><option value="cable">Блок</option>
          <option value="bodyweight">Свой вес</option>
        </select>

        <select value={biomechanics} onChange={e => setBiomechanics(e.target.value as Biomechanics)} style={{...selectStyle, gridColumn: '1 / -1'}}>
          <option value="compound">Многосуставное (база)</option>
          <option value="isolation">Изолирующее</option>
        </select>
      </div>

      <button type="submit" style={{ 
        width: '100%', padding: '12px', background: '#3b82f6', color: '#fff', 
        border: 'none', borderRadius: '4px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1em'
      }}>
        Сохранить упражнение
      </button>
    </form>
  );
}

const selectStyle = { padding: '10px', background: '#1a1a1a', border: '1px solid #444', color: '#fff', borderRadius: '4px' };