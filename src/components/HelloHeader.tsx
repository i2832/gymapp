// src/components/HelloHeader.tsx
import { useEffect, useState } from 'react';

interface HelloHeaderProps {
  userName?: string;
}

export default function HelloHeader({ userName = 'Роман' }: HelloHeaderProps) {
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) setGreeting('Доброе утро');
    else if (hour >= 12 && hour < 18) setGreeting('Добрый день');
    else if (hour >= 18 && hour < 23) setGreeting('Добрый вечер');
    else setGreeting('Доброй ночи');
  }, []);

  return (
    <div style={{ 
      display: 'flex',          // Выстраиваем лого и текст в ряд
      alignItems: 'center',     // Выравниваем по центру по вертикали
      gap: 'var(--spacing-md)', // Отступ между логотипом и текстом
      marginBottom: 'var(--spacing-xl)' 
    }}>
      
      {/* 👇 ВОТ СЮДА МЫ ВСТАВЛЯЕМ ССЫЛКУ НА ТВОЙ ФАЙЛ 👇 */}
      <img 
        src="/logo.svg" 
        alt="Логотип приложения" 
        style={{ 
          width: '48px', 
          height: '48px',
          flexShrink: 0 // Запрещаем логотипу сжиматься
        }} 
      />

      <div>
        <p style={{
          fontFamily: 'var(--font-primary)',
          fontWeight: 400,
          fontSize: '0.95em',
          color: 'var(--text-secondary)',
          margin: '0 0 4px 0'
        }}>
          {greeting},
        </p>
        <h1 style={{
          fontFamily: 'var(--font-primary)',
          fontWeight: 800,
          fontSize: '2em',
          color: 'var(--text-primary)',
          margin: 0,
          textTransform: 'uppercase',
          letterSpacing: '-0.02em'
        }}>
          {userName}!
        </h1>
      </div>
    </div>
  );
}