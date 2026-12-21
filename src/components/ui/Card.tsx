// src/components/ui/Card.tsx
import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  title?: string;
  onClick?: () => void;
  style?: React.CSSProperties;
}

export default function Card({ children, title, onClick, style }: CardProps) {
  return (
    <div
      onClick={onClick}
      style={{
        background: 'var(--bg-surface)',
        border: '1px solid var(--border-muted)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-lg)',
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all var(--transition-fast)',
        ...style
      }}
    >
      {title && (
        <h3 style={{
          fontFamily: 'var(--font-primary)',
          fontWeight: 700,
          fontSize: '1.1em',
          color: 'var(--text-primary)',
          margin: '0 0 var(--spacing-md) 0'
        }}>
          {title}
        </h3>
      )}
      {children}
    </div>
  );
}