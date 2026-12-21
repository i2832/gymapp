// src/components/ProgramSwitcher.tsx
import type { Program } from '../types';

interface ProgramSwitcherProps {
  programs: Program[];
  activeProgramId?: number;
  onSelect: (programId: number) => void;
}

const getProgramCover = (programName: string) => {
  return `/programs/${encodeURIComponent(programName)}.png`;
};

export default function ProgramSwitcher({ 
  programs, 
  activeProgramId, 
  onSelect 
}: ProgramSwitcherProps) {
  if (programs.length === 0) return null;

  // 🔥 Динамически определяем количество колонок (максимум 4)
  const columns = Math.min(programs.length, 4);

  return (
    <div style={{ marginBottom: 'var(--spacing-md)' }}>
      <div style={{ 
        display: 'grid',
        gridTemplateColumns: `repeat(${columns}, 1fr)`, // Динамическое количество колонок
        gap: 'var(--spacing-sm)'
      }}>
        {programs.map(program => {
          const isActive = program.id === activeProgramId;
          
          return (
            <button
              key={program.id}
              onClick={() => onSelect(program.id!)}
              style={{
                aspectRatio: '1 / 1', // Квадратная форма
                position: 'relative',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden',
                border: isActive ? '2px solid var(--accent-lime)' : '2px solid transparent',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                opacity: isActive ? 1 : 0.6,
                padding: 0,
                background: 'transparent',
                width: '100%'
              }}
            >
              {/* Обложка с фоллбэком */}
              <img
                src={getProgramCover(program.name)}
                alt={program.name}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/programs/default.png';
                }}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover'
                }}
              />
              
              {/* Затемнение для читаемости текста */}
              <div style={{
                position: 'absolute',
                inset: 0,
                background: isActive 
                  ? 'rgba(0,0,0,0.4)' 
                  : 'rgba(0,0,0,0.7)'
              }} />

              {/* Название на плашке */}
              <div style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 'var(--spacing-sm)',
                textAlign: 'center'
              }}>
                <div style={{
                  background: 'rgba(0, 0, 0, 0.75)', // Полупрозрачная плашка
                  backdropFilter: 'blur(8px)', // Размытие фона
                  padding: 'var(--spacing-sm) var(--spacing-md)',
                  borderRadius: 'var(--radius-md)',
                  maxWidth: '90%',
                  maxHeight: '90%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{
                    fontFamily: 'var(--font-primary)',
                    fontWeight: 800,
                    // 🔥 В 2 раза крупнее
                    fontSize: 'clamp(1em, 2vw, 1.8em)',
                    color: isActive ? 'var(--accent-lime)' : '#fff',
                    lineHeight: 1.2,
                    textShadow: '0 2px 4px rgba(0,0,0,0.8)',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    display: '-webkit-box',
                    WebkitLineClamp: 3,
                    WebkitBoxOrient: 'vertical'
                  }}>
                    {program.name}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}