// src/components/BodyMap.tsx
import { useEffect, useState } from 'react';
import { sessionService, exerciseService } from '../db';
import type { TrainingSession, Exercise } from '../types';

type BodyZone = 
  | 'chest' | 'shoulders_front' | 'biceps' | 'abs' | 'obliques' | 'quads' | 'calves_front'
  | 'traps' | 'shoulders_back' | 'triceps' | 'lats' | 'lower_back' | 'glutes' | 'hamstrings' | 'calves_back';

type ZoneIntensity = {
  volume: number; // общий объём за неделю в кг
  sets: number;   // количество подходов за неделю
  color: string;
  label: string;
};

// Маппинг muscleGroup → зоны тела
const muscleGroupToZone: Record<string, BodyZone[]> = {
  'upper_chest': ['chest'],
  'lower_chest': ['chest'],
  'front_delts': ['shoulders_front'],
  'side_delts': ['shoulders_front', 'shoulders_back'],
  'rear_delts': ['shoulders_back'],
  'biceps': ['biceps'],
  'triceps': ['triceps'],
  'lats': ['lats'],
  'traps': ['traps'],
  'abs': ['abs'],
  'obliques': ['obliques'],
  'quads': ['quads'],
  'hamstrings': ['hamstrings', 'glutes'],
  'glutes': ['glutes'],
  'calves': ['calves_front', 'calves_back']
};

// Целевые значения для каждой зоны (подходов в неделю для оптимального роста)
const weeklyTargets: Record<BodyZone, number> = {
  chest: 12,
  shoulders_front: 8,
  shoulders_back: 6,
  biceps: 10,
  triceps: 10,
  abs: 12,
  obliques: 6,
  quads: 12,
  hamstrings: 8,
  glutes: 8,
  lats: 12,
  traps: 6,
  lower_back: 6,
  calves_front: 8,
  calves_back: 8
};

const zoneLabels: Record<BodyZone, string> = {
  chest: 'Грудь',
  shoulders_front: 'Передние дельты',
  shoulders_back: 'Задние дельты',
  biceps: 'Бицепс',
  triceps: 'Трицепс',
  abs: 'Пресс',
  obliques: 'Косые мышцы',
  quads: 'Квадрицепс',
  hamstrings: 'Бицепс бедра',
  glutes: 'Ягодицы',
  lats: 'Широчайшие',
  traps: 'Трапеции',
  lower_back: 'Поясница',
  calves_front: 'Икры (перед)',
  calves_back: 'Икры (зад)'
};

// Функция расчёта цвета по интенсивности
const getColor = (intensity: number): string => {
  if (intensity === 0) return '#2a2a2a'; // нет нагрузки
  if (intensity < 0.3) return '#7f1d1d'; // очень мало (тёмно-красный)
  if (intensity < 0.6) return '#b91c1c'; // мало (красный)
  if (intensity < 0.85) return '#f59e0b'; // средне (жёлтый)
  if (intensity <= 1.15) return '#22c55e'; // оптимально (зелёный)
  if (intensity <= 1.5) return '#3b82f6'; // много (синий)
  return '#8b5cf6'; // избыточно (фиолетовый)
};

export default function BodyMap() {
  const [sessions, setSessions] = useState<TrainingSession[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [zoneData, setZoneData] = useState<Record<BodyZone, ZoneIntensity>>({} as any);
  const [hoveredZone, setHoveredZone] = useState<BodyZone | null>(null);
  const [timeRange, setTimeRange] = useState<7 | 14 | 30>(7);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    calculateZones();
  }, [sessions, exercises, timeRange]);

  const loadData = async () => {
    const s = await sessionService.getAll();
    const e = await exerciseService.getAll();
    setSessions(s);
    setExercises(e);
  };

  const calculateZones = () => {
    // Инициализируем все зоны нулями
    const zones: Record<string, ZoneIntensity> = {};
    for (const zone of Object.keys(weeklyTargets) as BodyZone[]) {
      zones[zone] = { volume: 0, sets: 0, color: '#2a2a2a', label: zoneLabels[zone] };
    }

    // Фильтруем сессии по временному диапазону
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - timeRange);

    const recentSessions = sessions.filter(s => new Date(s.createdAt) >= cutoffDate);

    // Считаем объём по зонам
    for (const session of recentSessions) {
      for (const completedEx of session.exercises) {
        const exercise = exercises.find(e => e.id === completedEx.exerciseId);
        if (!exercise) continue;

        const targetZones = muscleGroupToZone[exercise.muscleGroup] || [];
        
        for (const set of completedEx.sets) {
          const setVolume = set.weight * set.reps;
          for (const zone of targetZones) {
            if (zones[zone]) {
              zones[zone].volume += setVolume;
              zones[zone].sets += 1;
            }
          }
        }
      }
    }

    // Рассчитываем интенсивность и цвет
    for (const zone of Object.keys(zones) as BodyZone[]) {
      const target = weeklyTargets[zone];
      // Нормализуем по количеству дней в периоде
      const daysFactor = timeRange / 7;
      const adjustedTarget = target * daysFactor;
      const intensity = zones[zone].sets / adjustedTarget;
      zones[zone].color = getColor(intensity);
    }

    setZoneData(zones as Record<BodyZone, ZoneIntensity>);
  };

  const renderFrontBody = () => (
    <svg viewBox="0 0 200 400" style={{ width: '100%', height: 'auto' }}>
      {/* Голова */}
      <ellipse cx="100" cy="30" rx="20" ry="25" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Шея */}
      <rect x="90" y="50" width="20" height="15" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Плечи / дельты передние */}
      <path 
        d="M 60 70 Q 55 85 60 100 L 80 95 L 80 75 Z" 
        fill={zoneData.shoulders_front?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('shoulders_front')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 140 70 Q 145 85 140 100 L 120 95 L 120 75 Z" 
        fill={zoneData.shoulders_front?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('shoulders_front')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Грудь */}
      <path 
        d="M 80 75 L 80 130 Q 100 140 120 130 L 120 75 Q 100 85 80 75 Z" 
        fill={zoneData.chest?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('chest')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Бицепсы */}
      <path 
        d="M 55 100 Q 50 130 55 160 L 70 155 L 75 100 Z" 
        fill={zoneData.biceps?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('biceps')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 145 100 Q 150 130 145 160 L 130 155 L 125 100 Z" 
        fill={zoneData.biceps?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('biceps')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Предплечья (серые, не тренируем отдельно) */}
      <path d="M 55 160 Q 50 190 55 220 L 68 215 L 70 155 Z" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      <path d="M 145 160 Q 150 190 145 220 L 132 215 L 130 155 Z" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Пресс */}
      <path 
        d="M 80 130 L 80 200 Q 100 210 120 200 L 120 130 Q 100 140 80 130 Z" 
        fill={zoneData.abs?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('abs')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Косые мышцы */}
      <path 
        d="M 75 130 L 75 200 L 80 200 L 80 130 Z" 
        fill={zoneData.obliques?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('obliques')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 120 130 L 120 200 L 125 200 L 125 130 Z" 
        fill={zoneData.obliques?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('obliques')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Квадрицепсы */}
      <path 
        d="M 75 200 Q 70 250 75 300 L 95 300 L 100 210 Z" 
        fill={zoneData.quads?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('quads')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 125 200 Q 130 250 125 300 L 105 300 L 100 210 Z" 
        fill={zoneData.quads?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('quads')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Икры перед */}
      <path 
        d="M 75 300 Q 73 340 78 380 L 92 380 L 95 300 Z" 
        fill={zoneData.calves_front?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('calves_front')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 125 300 Q 127 340 122 380 L 108 380 L 105 300 Z" 
        fill={zoneData.calves_front?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('calves_front')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
    </svg>
  );

  const renderBackBody = () => (
    <svg viewBox="0 0 200 400" style={{ width: '100%', height: 'auto' }}>
      {/* Голова */}
      <ellipse cx="100" cy="30" rx="20" ry="25" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Шея */}
      <rect x="90" y="50" width="20" height="15" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Трапеции */}
      <path 
        d="M 80 65 L 100 75 L 120 65 L 115 85 L 85 85 Z" 
        fill={zoneData.traps?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('traps')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Задние дельты */}
      <path 
        d="M 60 70 Q 55 85 60 100 L 80 95 L 85 85 Z" 
        fill={zoneData.shoulders_back?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('shoulders_back')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 140 70 Q 145 85 140 100 L 120 95 L 115 85 Z" 
        fill={zoneData.shoulders_back?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('shoulders_back')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Широчайшие */}
      <path 
        d="M 80 95 L 80 180 Q 100 190 120 180 L 120 95 Q 100 105 80 95 Z" 
        fill={zoneData.lats?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('lats')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Трицепсы */}
      <path 
        d="M 55 100 Q 50 130 55 160 L 70 155 L 75 100 Z" 
        fill={zoneData.triceps?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('triceps')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 145 100 Q 150 130 145 160 L 130 155 L 125 100 Z" 
        fill={zoneData.triceps?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('triceps')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Предплечья */}
      <path d="M 55 160 Q 50 190 55 220 L 68 215 L 70 155 Z" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      <path d="M 145 160 Q 150 190 145 220 L 132 215 L 130 155 Z" fill="#3a3a3a" stroke="#555" strokeWidth="1" />
      
      {/* Поясница */}
      <path 
        d="M 80 180 L 80 210 Q 100 215 120 210 L 120 180 Q 100 190 80 180 Z" 
        fill={zoneData.lower_back?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('lower_back')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Ягодицы */}
      <path 
        d="M 75 210 Q 70 240 80 260 L 100 255 L 100 215 Z" 
        fill={zoneData.glutes?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('glutes')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 125 210 Q 130 240 120 260 L 100 255 L 100 215 Z" 
        fill={zoneData.glutes?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('glutes')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Бицепс бедра */}
      <path 
        d="M 75 260 Q 70 290 75 310 L 95 310 L 100 260 Z" 
        fill={zoneData.hamstrings?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('hamstrings')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 125 260 Q 130 290 125 310 L 105 310 L 100 260 Z" 
        fill={zoneData.hamstrings?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('hamstrings')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      
      {/* Икры зад */}
      <path 
        d="M 75 310 Q 73 345 78 380 L 92 380 L 95 310 Z" 
        fill={zoneData.calves_back?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('calves_back')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
      <path 
        d="M 125 310 Q 127 345 122 380 L 108 380 L 105 310 Z" 
        fill={zoneData.calves_back?.color || '#2a2a2a'} 
        stroke="#555" strokeWidth="1"
        onMouseEnter={() => setHoveredZone('calves_back')}
        onMouseLeave={() => setHoveredZone(null)}
        style={{ cursor: 'pointer' }}
      />
    </svg>
  );

  const hasData = Object.values(zoneData).some(z => z.sets > 0);

  return (
    <div>
      <h3 style={{ color: '#fff', margin: '0 0 10px', fontSize: '1.2em' }}>🗺️ Карта тела</h3>
      <p style={{ color: '#888', fontSize: '0.85em', margin: '0 0 15px' }}>
        Интенсивность нагрузки по мышечным группам
      </p>

      {/* Переключатель периода */}
      <div style={{ display: 'flex', gap: '6px', marginBottom: '15px' }}>
        {[7, 14, 30].map(days => (
          <button
            key={days}
            onClick={() => setTimeRange(days as 7 | 14 | 30)}
            style={{
              flex: 1, padding: '8px',
              background: timeRange === days ? '#3b82f6' : '#1a1a1a',
              color: timeRange === days ? '#fff' : '#888',
              border: 'none', borderRadius: '6px', cursor: 'pointer',
              fontWeight: timeRange === days ? 'bold' : 'normal', fontSize: '0.9em'
            }}
          >
            {days} дней
          </button>
        ))}
      </div>

      {!hasData ? (
        <div style={{ background: '#1a1a1a', padding: '30px', borderRadius: '8px', textAlign: 'center' }}>
          <p style={{ color: '#888', margin: 0 }}>
            Нет данных за последние {timeRange} дней.
            <br />Проведи тренировку — и карта заполнится.
          </p>
        </div>
      ) : (
        <>
          {/* Силуэты */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '20px' }}>
            <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ color: '#888', fontSize: '0.85em', marginBottom: '8px' }}>Спереди</div>
              {renderFrontBody()}
            </div>
            <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ color: '#888', fontSize: '0.85em', marginBottom: '8px' }}>Сзади</div>
              {renderBackBody()}
            </div>
          </div>

          {/* Подсказка при наведении */}
          {hoveredZone && zoneData[hoveredZone] && (
            <div style={{ 
              background: '#1a1a1a', padding: '12px', borderRadius: '8px', 
              marginBottom: '15px', border: '1px solid #444'
            }}>
              <div style={{ color: '#fff', fontWeight: 'bold', marginBottom: '4px' }}>
                {zoneLabels[hoveredZone]}
              </div>
              <div style={{ color: '#888', fontSize: '0.9em' }}>
                Подходов за период: <b style={{ color: '#fff' }}>{zoneData[hoveredZone].sets}</b>
                {' • '}
                Объём: <b style={{ color: '#fff' }}>{Math.round(zoneData[hoveredZone].volume)} кг</b>
              </div>
            </div>
          )}

          {/* Легенда */}
          <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
            <div style={{ color: '#888', fontSize: '0.85em', marginBottom: '10px' }}>Шкала интенсивности:</div>
            <div style={{ display: 'grid', gap: '6px' }}>
              <LegendRow color="#7f1d1d" label="Очень мало" />
              <LegendRow color="#b91c1c" label="Мало" />
              <LegendRow color="#f59e0b" label="Средне" />
              <LegendRow color="#22c55e" label="Оптимально" />
              <LegendRow color="#3b82f6" label="Много" />
              <LegendRow color="#8b5cf6" label="Избыточно" />
            </div>
          </div>

          {/* Статистика по зонам */}
          <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px' }}>
            <div style={{ color: '#888', fontSize: '0.85em', marginBottom: '10px' }}>Детализация по группам:</div>
            <div style={{ display: 'grid', gap: '6px' }}>
              {(Object.keys(zoneLabels) as BodyZone[])
                .filter(zone => zoneData[zone]?.sets > 0)
                .sort((a, b) => zoneData[b].sets - zoneData[a].sets)
                .map(zone => (
                  <div key={zone} style={{ 
                    display: 'flex', alignItems: 'center', gap: '10px',
                    padding: '8px', background: '#2a2a2a', borderRadius: '6px'
                  }}>
                    <div style={{ 
                      width: '12px', height: '12px', borderRadius: '3px',
                      background: zoneData[zone].color, flexShrink: 0
                    }} />
                    <div style={{ flex: 1, color: '#ccc', fontSize: '0.9em' }}>
                      {zoneLabels[zone]}
                    </div>
                    <div style={{ color: '#888', fontSize: '0.85em' }}>
                      {zoneData[zone].sets} подх. • {Math.round(zoneData[zone].volume)} кг
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <div style={{ width: '20px', height: '14px', background: color, borderRadius: '3px' }} />
      <span style={{ color: '#ccc', fontSize: '0.85em' }}>{label}</span>
    </div>
  );
}