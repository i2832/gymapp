// src/components/ui/Button.tsx
import { motion } from 'framer-motion';
import type { ReactNode, ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
  fullWidth?: boolean;
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    background: 'var(--accent-lime)',
    color: '#000000',
    border: 'none'
  },
  secondary: {
    background: '#000000',              // ← Черный фон
    color: 'var(--color-green)',        // ← Зеленый текст
    border: '1px solid var(--color-green)'  // ← Зеленая обводка
  },
  danger: {
    background: 'var(--color-red)',
    color: '#FFFFFF',
    border: 'none'
  },
  ghost: {
    background: 'transparent',
    color: 'var(--text-secondary)',
    border: 'none'
  }
};

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    padding: '8px 12px',
    fontSize: '0.85em'
  },
  md: {
    padding: '12px 16px',
    fontSize: '1em'
  },
  lg: {
    padding: '16px 24px',
    fontSize: '1.1em'
  }
};

export default function Button({
  variant = 'primary',
  size = 'md',
  children,
  fullWidth = false,
  disabled,
  onClick,
  style,
  ...props
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      whileHover={{ scale: 1.02 }}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...(fullWidth && { width: '100%' }),
        borderRadius: 'var(--radius-md)',
        fontFamily: 'var(--font-primary)',
        fontWeight: 700,
        cursor: disabled ? 'default' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        transition: 'all var(--transition-fast)',
        ...style
      }}
      {...props}
    >
      {children}
    </motion.button>
  );
}