// src/components/ui/Input.tsx
import type { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
}

export default function Input({
  label,
  error,
  fullWidth = false,
  style,
  ...props
}: InputProps) {
  return (
    <div style={{ marginBottom: 'var(--spacing-md)', ...(fullWidth && { width: '100%' }) }}>
      {label && (
        <label style={{
          display: 'block',
          marginBottom: 'var(--spacing-xs)',
          fontSize: '0.85em',
          color: 'var(--text-secondary)',
          fontFamily: 'var(--font-primary)'
        }}>
          {label}
        </label>
      )}
      <input
        style={{
          width: fullWidth ? '100%' : 'auto',
          padding: 'var(--spacing-sm)',
          background: 'var(--bg-elevated)',
          border: `1px solid ${error ? 'var(--color-red)' : 'var(--border-muted)'}`,
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-primary)',
          fontFamily: 'var(--font-primary)',
          fontSize: '1em',
          outline: 'none',
          transition: 'border-color var(--transition-fast)',
          boxSizing: 'border-box',
          ...style
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--text-primary)';  // ← было var(--accent-lime)
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? 'var(--color-red)' : 'var(--border-muted)';
        }}
        {...props}
      />
      {error && (
        <p style={{
          margin: '4px 0 0',
          fontSize: '0.8em',
          color: 'var(--color-red)',
          fontFamily: 'var(--font-primary)'
        }}>
          {error}
        </p>
      )}
    </div>
  );
}