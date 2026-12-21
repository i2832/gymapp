// src/components/UserProfile.tsx
import { useEffect, useState } from 'react';
import { profileService, weightService, measurementService } from '../db';
import PeriodizationSettingsComponent from './PeriodizationSettings';
import type { UserProfile, WeightEntry, BodyMeasurement } from '../types';
import PersonalRecords from './PersonalRecords';
import ExportWorkouts from './ExportWorkouts';

export default function UserProfileComponent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [weightEntries, setWeightEntries] = useState<WeightEntry[]>([]);
  const [measurements, setMeasurements] = useState<BodyMeasurement[]>([]);
  
  const [editingProfile, setEditingProfile] = useState(false);
  const [name, setName] = useState('');
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [showPeriodization, setShowPeriodization] = useState(false);
  
  const [showAddWeight, setShowAddWeight] = useState(false);
  const [newWeight, setNewWeight] = useState('');
  const [newWeightDate, setNewWeightDate] = useState(new Date().toISOString().split('T')[0]);
  
  const [showAddMeasurement, setShowAddMeasurement] = useState(false);
  const [newMeasurements, setNewMeasurements] = useState<Partial<BodyMeasurement>>({
    date: new Date().toISOString().split('T')[0]
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const p = await profileService.getProfile();
    const w = await weightService.getAll();
    const m = await measurementService.getAll();
    
    setProfile(p || null);
    setWeightEntries(w.reverse()); // Новые сверху
    setMeasurements(m.reverse());
    
    if (p) {
      setName(p.name);
      setWeight(p.weight?.toString() || '');
      setHeight(p.height?.toString() || '');
    }
  };

  const saveProfile = async () => {
    if (!name.trim()) {
      alert('Введите имя');
      return;
    }

    await profileService.saveProfile({
      name: name.trim(),
      weight: weight ? parseFloat(weight) : undefined,
      height: height ? parseFloat(height) : undefined,
      createdAt: profile?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    setEditingProfile(false);
    loadData();
  };

  const addWeightEntry = async () => {
    if (!newWeight) {
      alert('Введите вес');
      return;
    }

    await weightService.add({
      weight: parseFloat(newWeight),
      date: newWeightDate,
      createdAt: new Date().toISOString()
    });

    // Обновляем текущий вес в профиле
    if (profile) {
      await profileService.saveProfile({
        ...profile,
        weight: parseFloat(newWeight),
        updatedAt: new Date().toISOString()
      });
    }

    setNewWeight('');
    setShowAddWeight(false);
    loadData();
  };

  const addMeasurement = async () => {
    await measurementService.add({
      ...newMeasurements,
      date: newMeasurements.date || new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString()
    } as Omit<BodyMeasurement, 'id'>);

    setNewMeasurements({ date: new Date().toISOString().split('T')[0] });
    setShowAddMeasurement(false);
    loadData();
  };

  const deleteWeightEntry = async (id: number) => {
    if (confirm('Удалить эту запись?')) {
      await weightService.delete(id);
      loadData();
    }
  };

  const deleteMeasurement = async (id: number) => {
    if (confirm('Удалить эту запись?')) {
      await measurementService.delete(id);
      loadData();
    }
  };

  return (
    <div>
      <h2 style={{ color: '#fff', marginBottom: '20px' }}>👤 Профиль</h2>

      {/* Профиль */}
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2em' }}>Основная информация</h3>
          <button 
            onClick={() => setEditingProfile(!editingProfile)}
            style={{ background: '#3b82f6', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {editingProfile ? 'Отмена' : '✏️ Редактировать'}
          </button>
        </div>

        {!editingProfile ? (
          <div style={{ color: '#ccc' }}>
            {profile ? (
              <>
                <p style={{ margin: '8px 0' }}><b>Имя:</b> {profile.name}</p>
                {profile.weight && <p style={{ margin: '8px 0' }}><b>Вес:</b> {profile.weight} кг</p>}
                {profile.height && <p style={{ margin: '8px 0' }}><b>Рост:</b> {profile.height} см</p>}
              </>
            ) : (
              <p style={{ color: '#888' }}>Заполните профиль для персонализации</p>
            )}
          </div>
        ) : (
          <div>
            <div style={{ marginBottom: '12px' }}>
              <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Имя *</label>
              <input 
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ваше имя"
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
              <div>
                <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Вес (кг)</label>
                <input 
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  placeholder="80"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Рост (см)</label>
                <input 
                  type="number"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  placeholder="180"
                  style={inputStyle}
                />
              </div>
            </div>
            <button 
              onClick={saveProfile}
              style={{ width: '100%', padding: '12px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ✓ Сохранить
            </button>
          </div>
        )}
      </div>

      {/* История веса */}
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2em' }}>⚖️ Вес</h3>
          <button 
            onClick={() => setShowAddWeight(!showAddWeight)}
            style={{ background: showAddWeight ? '#ef4444' : '#22c55e', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {showAddWeight ? '✕ Закрыть' : '+ Добавить'}
          </button>
        </div>

        {showAddWeight && (
          <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '10px' }}>
              <div>
                <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Вес (кг)</label>
                <input 
                  type="number"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  placeholder="80.5"
                  style={inputStyle}
                />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Дата</label>
                <input 
                  type="date"
                  value={newWeightDate}
                  onChange={(e) => setNewWeightDate(e.target.value)}
                  style={inputStyle}
                />
              </div>
            </div>
            <button 
              onClick={addWeightEntry}
              style={{ width: '100%', padding: '10px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ✓ Добавить запись
            </button>
          </div>
        )}

        {weightEntries.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center' }}>Нет записей о весе</p>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {weightEntries.slice(0, 10).map(entry => (
              <div key={entry.id} style={{ 
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                background: '#1a1a1a', padding: '10px 12px', borderRadius: '6px'
              }}>
                <span style={{ color: '#ccc' }}>
                  {new Date(entry.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
                <span style={{ color: '#fff', fontWeight: 'bold' }}>{entry.weight} кг</span>
                <button 
                  onClick={() => deleteWeightEntry(entry.id!)}
                  style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1.1em' }}
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Объёмы тела */}
      <div style={{ background: '#2a2a2a', padding: '20px', borderRadius: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
          <h3 style={{ color: '#fff', margin: 0, fontSize: '1.2em' }}>📏 Объёмы тела</h3>
          <button 
            onClick={() => setShowAddMeasurement(!showAddMeasurement)}
            style={{ background: showAddMeasurement ? '#ef4444' : '#22c55e', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}
          >
            {showAddMeasurement ? '✕ Закрыть' : '+ Добавить'}
          </button>
        </div>

        {showAddMeasurement && (
          <div style={{ background: '#1a1a1a', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
            <div style={{ marginBottom: '10px' }}>
              <label style={{ color: '#888', fontSize: '0.9em', display: 'block', marginBottom: '4px' }}>Дата</label>
              <input 
                type="date"
                value={newMeasurements.date}
                onChange={(e) => setNewMeasurements({ ...newMeasurements, date: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
              <div>
                <label style={{ color: '#888', fontSize: '0.85em', display: 'block', marginBottom: '4px' }}>Грудь (см)</label>
                <input type="number" value={newMeasurements.chest || ''} onChange={(e) => setNewMeasurements({ ...newMeasurements, chest: parseFloat(e.target.value) || undefined })} style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '0.85em', display: 'block', marginBottom: '4px' }}>Талия (см)</label>
                <input type="number" value={newMeasurements.waist || ''} onChange={(e) => setNewMeasurements({ ...newMeasurements, waist: parseFloat(e.target.value) || undefined })} style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '0.85em', display: 'block', marginBottom: '4px' }}>Бёдра (см)</label>
                <input type="number" value={newMeasurements.hips || ''} onChange={(e) => setNewMeasurements({ ...newMeasurements, hips: parseFloat(e.target.value) || undefined })} style={inputStyle} />
              </div>
              <div>
                <label style={{ color: '#888', fontSize: '0.85em', display: 'block', marginBottom: '4px' }}>Бицепс (см)</label>
                <input type="number" value={newMeasurements.bicep || ''} onChange={(e) => setNewMeasurements({ ...newMeasurements, bicep: parseFloat(e.target.value) || undefined })} style={inputStyle} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ color: '#888', fontSize: '0.85em', display: 'block', marginBottom: '4px' }}>Бедро (см)</label>
                <input type="number" value={newMeasurements.thigh || ''} onChange={(e) => setNewMeasurements({ ...newMeasurements, thigh: parseFloat(e.target.value) || undefined })} style={inputStyle} />
              </div>
            </div>
            <button 
              onClick={addMeasurement}
              style={{ width: '100%', padding: '10px', background: '#22c55e', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ✓ Добавить запись
            </button>
          </div>
        )}

        {measurements.length === 0 ? (
          <p style={{ color: '#888', textAlign: 'center' }}>Нет записей об объёмах</p>
        ) : (
          <div style={{ display: 'grid', gap: '8px' }}>
            {measurements.slice(0, 5).map(m => (
              <div key={m.id} style={{ 
                background: '#1a1a1a', padding: '12px', borderRadius: '6px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <span style={{ color: '#ccc', fontSize: '0.9em' }}>
                    {new Date(m.date).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <button 
                    onClick={() => deleteMeasurement(m.id!)}
                    style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', fontSize: '1em' }}
                  >
                    🗑
                  </button>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))', gap: '8px', fontSize: '0.85em' }}>
                  {m.chest && <div><span style={{ color: '#888' }}>Грудь:</span> <b style={{ color: '#fff' }}>{m.chest}</b></div>}
                  {m.waist && <div><span style={{ color: '#888' }}>Талия:</span> <b style={{ color: '#fff' }}>{m.waist}</b></div>}
                  {m.hips && <div><span style={{ color: '#888' }}>Бёдра:</span> <b style={{ color: '#fff' }}>{m.hips}</b></div>}
                  {m.bicep && <div><span style={{ color: '#888' }}>Бицепс:</span> <b style={{ color: '#fff' }}>{m.bicep}</b></div>}
                  {m.thigh && <div><span style={{ color: '#888' }}>Бедро:</span> <b style={{ color: '#fff' }}>{m.thigh}</b></div>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Мои рекорды */}
      <PersonalRecords />
      
      {/* Настройки периодизации */}
      <div style={{ marginTop: '20px' }}>
        <button 
          onClick={() => setShowPeriodization(!showPeriodization)}
          style={{ width: '100%', padding: '12px', background: showPeriodization ? '#ef4444' : '#8b5cf6', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer' }}
        >
          {showPeriodization ? '✕ Закрыть настройки прогресса' : '📈 Настройки автоматической периодизации'}
        </button>
        {showPeriodization && <PeriodizationSettingsComponent onClose={() => setShowPeriodization(false)} />}
      </div>


// ... внутри return:
<ExportWorkouts />


    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  background: '#1a1a1a',
  border: '1px solid #444',
  color: '#fff',
  borderRadius: '6px',
  fontSize: '1em',
  boxSizing: 'border-box'
};