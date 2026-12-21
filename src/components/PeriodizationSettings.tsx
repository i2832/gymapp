// src/components/PeriodizationSettings.tsx
import { useEffect, useState } from 'react';
import { periodizationService } from '../db';
import type { PeriodizationSettings, PeriodizationMode, BlockType, WeekType } from '../types';

interface PeriodizationSettingsProps {
  onClose: () => void;
}

const modeInfo: Record<PeriodizationMode, { 
  name: string; 
  icon: string; 
  description: string; 
  color: string;
  details: string[];
}> = {
  none: {
    name: 'Без периодизации',
    icon: '⚪',
    description: 'Работа с фиксированными весами',
    color: '#6b7280',
    details: [
      'Веса не меняются автоматически',
      'Подходит для поддержания формы',
      'Простой и понятный подход'
    ]
  },
  linear: {
    name: 'Линейная прогрессия',
    icon: '📈',
    description: 'Добавляем вес при успехе',
    color: '#22c55e',
    details: [
      'Выполнил все подходы → +вес на следующей тренировке',
      'Идеально для новичков (0-12 месяцев)',
      'Классика: Starting Strength, StrongLifts 5×5'
    ]
  },
  wave: {
    name: 'Волновая (недельная)',
    icon: '🌊',
    description: 'Чередование нагрузки в неделе',
    color: '#3b82f6',
    details: [
      'Лёгкая → Средняя → Тяжёлая → Разгрузочная',
      'Интенсивность меняется в пределах недели',
      'Для среднего уровня (1-3 года)'
    ]
  },
  block: {
    name: 'Блочная (макроциклы)',
    icon: '🧱',
    description: 'Циклы по 4-6 недель с разной целью',
    color: '#8b5cf6',
    details: [
      'Гипертрофия → Сила → Пик → Разгрузка',
      'Золотой стандарт в силовых видах спорта',
      'Для продвинутых (2+ года)'
    ]
  },
  percentage: {
    name: 'Процентная от 1ПМ',
    icon: '%',
    description: 'Работа в % от максимума',
    color: '#f59e0b',
    details: [
      'Указываешь 1ПМ → вес считается автоматически',
      'Точный контроль интенсивности',
      'Для точных программ и подготовки к соревнованиям'
    ]
  }
};

const blockInfo: Record<BlockType, { 
  name: string; 
  description: string; 
  color: string;
  reps: string;
  percentage: string;
}> = {
  hypertrophy: {
    name: '🟢 Гипертрофия',
    description: 'Рост мышечной массы',
    color: '#22c55e',
    reps: '8-12 повторений',
    percentage: '65-75% от 1ПМ'
  },
  strength: {
    name: '🟡 Сила',
    description: 'Развитие силовых показателей',
    color: '#f59e0b',
    reps: '4-6 повторений',
    percentage: '80-85% от 1ПМ'
  },
  peak: {
    name: '🔴 Пик / Максимум',
    description: 'Работа с предельными весами',
    color: '#ef4444',
    reps: '2-3 повторения',
    percentage: '90%+ от 1ПМ'
  },
  deload: {
    name: '🔵 Разгрузка',
    description: 'Восстановление и суперкомпенсация',
    color: '#3b82f6',
    reps: '6-8 повторений',
    percentage: '50-60% от 1ПМ'
  }
};

const weekInfo: Record<WeekType, { 
  name: string; 
  description: string; 
  color: string;
}> = {
  light: { name: '🟢 Лёгкая', description: '60-70% от 1ПМ — восстановление и техника', color: '#22c55e' },
  medium: { name: '🟡 Средняя', description: '75-85% от 1ПМ — рабочая нагрузка', color: '#f59e0b' },
  heavy: { name: '🔴 Тяжёлая', description: '90%+ от 1ПМ — максимальная нагрузка', color: '#ef4444' },
  deload: { name: '🔵 Разгрузочная', description: '50-60% от 1ПМ — суперкомпенсация', color: '#3b82f6' }
};

export default function PeriodizationSettingsComponent({ onClose }: PeriodizationSettingsProps) {
  const [mode, setMode] = useState<PeriodizationMode>('none');
  const [step, setStep] = useState(2.5);
  const [percentage, setPercentage] = useState(70);
  const [currentWeekType, setCurrentWeekType] = useState<WeekType>('medium');
  const [currentBlock, setCurrentBlock] = useState<BlockType>('hypertrophy');

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const s = await periodizationService.getSettings();
    if (s) {
      setMode(s.mode);
      setStep(s.progressionStep);
      setPercentage(s.defaultPercentage);
      setCurrentWeekType(s.currentWeekType || 'medium');
      setCurrentBlock(s.currentBlock || 'hypertrophy');
    }
  };

  const saveSettings = async () => {
    await periodizationService.saveSettings({
      mode,
      progressionStep: step,
      defaultPercentage: percentage,
      currentWeekType,
      currentBlock,
      waveStartDate: new Date().toISOString().split('T')[0],
      blockStartDate: new Date().toISOString().split('T')[0]
    });
    onClose();
  };

  const advanceWeek = () => {
    const order: WeekType[] = ['light', 'medium', 'heavy', 'deload'];
    const idx = order.indexOf(currentWeekType);
    setCurrentWeekType(order[(idx + 1) % 4]);
  };

  const advanceBlock = () => {
    const order: BlockType[] = ['hypertrophy', 'strength', 'peak', 'deload'];
    const idx = order.indexOf(currentBlock);
    setCurrentBlock(order[(idx + 1) % 4]);
  };

  return (
    <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
      <h3 style={{ color: '#fff', margin: '0 0 5px' }}>⚙️ Режим периодизации</h3>
      <p style={{ color: '#888', fontSize: '0.85em', margin: '0 0 20px' }}>
        Выбери ОДИН режим — они работают по-разному
      </p>

      {/* Выбор режима */}
      <div style={{ display: 'grid', gap: '10px', marginBottom: '20px' }}>
        {(Object.keys(modeInfo) as PeriodizationMode[]).map(m => {
          const info = modeInfo[m];
          const isActive = mode === m;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '15px',
                background: isActive ? `${info.color}22` : '#1a1a1a',
                border: `2px solid ${isActive ? info.color : '#333'}`,
                borderRadius: '10px',
                cursor: 'pointer',
                textAlign: 'left',
                color: '#fff'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                <span style={{ fontSize: '1.5em' }}>{info.icon}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '1.05em' }}>{info.name}</div>
                  <div style={{ fontSize: '0.85em', color: '#aaa', marginTop: '2px' }}>{info.description}</div>
                </div>
                {isActive && <span style={{ color: info.color, fontSize: '1.5em' }}>✓</span>}
              </div>
              {isActive && (
                <div style={{ marginTop: '10px', paddingLeft: '40px' }}>
                  {info.details.map((detail, i) => (
                    <div key={i} style={{ fontSize: '0.85em', color: '#ccc', padding: '2px 0' }}>
                      • {detail}
                    </div>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Специфичные настройки для выбранного режима */}
      {mode === 'linear' && (
        <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '8px' }}>
            📈 Шаг прогрессии (кг)
          </label>
          <input 
            type="number" 
            value={step} 
            onChange={(e) => setStep(parseFloat(e.target.value) || 2.5)}
            step="0.5"
            style={{ width: '100%', padding: '10px', background: '#2a2a2a', border: '1px solid #444', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }}
          />
          <p style={{ color: '#888', fontSize: '0.8em', margin: '8px 0 0' }}>
            При выполнении всех подходов вес увеличивается на это значение
          </p>
        </div>
      )}

      {mode === 'percentage' && (
        <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '8px' }}>
            % от 1ПМ по умолчанию
          </label>
          <input 
            type="number" 
            value={percentage} 
            onChange={(e) => setPercentage(parseInt(e.target.value) || 70)}
            style={{ width: '100%', padding: '10px', background: '#2a2a2a', border: '1px solid #444', color: '#fff', borderRadius: '6px', boxSizing: 'border-box' }}
          />
          <p style={{ color: '#888', fontSize: '0.8em', margin: '8px 0 0' }}>
            Рабочий вес = 1ПМ × этот процент / 100
          </p>
        </div>
      )}

      {mode === 'wave' && (
        <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '10px' }}>
            🌊 Текущий тип недели:
          </label>
          <div style={{ display: 'grid', gap: '8px' }}>
            {(Object.keys(weekInfo) as WeekType[]).map(wt => {
              const info = weekInfo[wt];
              const isActive = currentWeekType === wt;
              return (
                <button
                  key={wt}
                  onClick={() => setCurrentWeekType(wt)}
                  style={{
                    padding: '12px',
                    background: isActive ? info.color : '#2a2a2a',
                    color: isActive ? '#000' : '#ccc',
                    border: `1px solid ${info.color}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontWeight: 'bold' }}>{info.name}</div>
                  <div style={{ fontSize: '0.8em', opacity: 0.9, marginTop: '2px' }}>{info.description}</div>
                </button>
              );
            })}
          </div>
          <button
            onClick={advanceWeek}
            style={{ width: '100%', marginTop: '12px', padding: '10px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}
          >
            ➡️ Перейти к следующей неделе
          </button>
        </div>
      )}

      {mode === 'block' && (
        <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
          <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '10px' }}>
            🧱 Текущий блок макроцикла:
          </label>
          <div style={{ display: 'grid', gap: '8px' }}>
            {(Object.keys(blockInfo) as BlockType[]).map(bt => {
              const info = blockInfo[bt];
              const isActive = currentBlock === bt;
              return (
                <button
                  key={bt}
                  onClick={() => setCurrentBlock(bt)}
                  style={{
                    padding: '12px',
                    background: isActive ? info.color : '#2a2a2a',
                    color: isActive ? '#000' : '#ccc',
                    border: `1px solid ${info.color}`,
                    borderRadius: '8px',
                    cursor: 'pointer',
                    textAlign: 'left'
                  }}
                >
                  <div style={{ fontWeight: 'bold' }}>{info.name}</div>
                  <div style={{ fontSize: '0.8em', opacity: 0.9, marginTop: '2px' }}>{info.description}</div>
                  <div style={{ fontSize: '0.75em', opacity: 0.8, marginTop: '4px' }}>
                    {info.reps} • {info.percentage}
                  </div>
                </button>
              );
            })}
          </div>
          <button
            onClick={advanceBlock}
            style={{ width: '100%', marginTop: '12px', padding: '10px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold', fontSize: '0.9em' }}
          >
            ➡️ Перейти к следующему блоку
          </button>
        </div>
      )}

      <button 
        onClick={saveSettings} 
        style={{ width: '100%', padding: '14px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '1.05em' }}
      >
        ✓ Сохранить настройки
      </button>
    </div>
  );
}