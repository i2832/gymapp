// src/components/ui/Modal.tsx
import { motion, AnimatePresence } from 'framer-motion';
import type { ReactNode } from 'react';

type ModalVariant = 'center' | 'bottom' | 'full';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: ModalVariant;
  children: ReactNode;
  title?: string;
  showCloseButton?: boolean;
}

const contentVariants = {
  center: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.9 },
    transition: { duration: 0.2, ease: 'easeOut' }
  },
  bottom: {
    initial: { y: '100%' },
    animate: { y: 0 },
    exit: { y: '100%' },
    transition: { type: 'spring', damping: 25, stiffness: 300 }
  },
  full: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: 0.2 }
  }
};

const contentStyles: Record<ModalVariant, React.CSSProperties> = {
  center: {
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-lg)',
    padding: 'var(--spacing-xl)',
    border: '1px solid var(--border-muted)',
    width: '90%',
    maxWidth: '400px',
    maxHeight: '85vh',
    overflowY: 'auto'
  },
  bottom: {
    background: 'var(--bg-elevated)',
    borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
    padding: 'var(--spacing-xl)',
    width: '100%',
    maxWidth: '600px',
    maxHeight: '85vh',
    overflowY: 'auto',
    boxSizing: 'border-box'
  },
  full: {
    background: 'var(--bg-primary)',
    padding: 'var(--spacing-lg)',
    width: '100%',
    height: '100%',
    overflowY: 'auto'
  }
};

export default function Modal({
  isOpen,
  onClose,
  variant = 'center',
  children,
  title,
  showCloseButton = true
}: ModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Затемнение фона */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0, 0, 0, 0.7)',
              zIndex: 299,
              backdropFilter: 'blur(2px)'
            }}
          />

          {/* Контейнер-центрировщик (для variant='center') */}
          {variant === 'center' ? (
            <div
              style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 300,
                padding: 'var(--spacing-md)',
                boxSizing: 'border-box',
                pointerEvents: 'none'  // клики проходят сквозь контейнер
              }}
            >
              <motion.div
                variants={contentVariants.center}
                initial="initial"
                animate="animate"
                exit="exit"
                style={{
                  ...contentStyles.center,
                  pointerEvents: 'auto'  // возвращаем клики контенту
                }}
              >
                {title && (
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: 'var(--spacing-md)'
                  }}>
                    <h3 style={{
                      fontFamily: 'var(--font-primary)',
                      fontWeight: 700,
                      fontSize: '1.2em',
                      color: 'var(--text-primary)',
                      margin: 0
                    }}>
                      {title}
                    </h3>
                    {showCloseButton && (
                      <button
                        onClick={onClose}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--text-muted)',
                          fontSize: '1.5em',
                          cursor: 'pointer',
                          padding: '4px 8px',
                          lineHeight: 1
                        }}
                      >
                        ✕
                      </button>
                    )}
                  </div>
                )}
                {children}
              </motion.div>
            </div>
          ) : (
            /* Для bottom и full — позиционирование через style */
            <motion.div
              variants={contentVariants[variant]}
              initial="initial"
              animate="animate"
              exit="exit"
              style={{
                position: 'fixed',
                zIndex: 300,
                ...(variant === 'bottom' && {
                  bottom: 0,
                  left: 0,
                  right: 0,
                  marginLeft: 'auto',
                  marginRight: 'auto'
                }),
                ...(variant === 'full' && {
                  top: 0,
                  left: 0
                }),
                ...contentStyles[variant]
              }}
            >
              {title && (
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 'var(--spacing-md)'
                }}>
                  <h3 style={{
                    fontFamily: 'var(--font-primary)',
                    fontWeight: 700,
                    fontSize: '1.2em',
                    color: 'var(--text-primary)',
                    margin: 0
                  }}>
                    {title}
                  </h3>
                  {showCloseButton && (
                    <button
                      onClick={onClose}
                      style={{
                        background: 'transparent',
                        border: 'none',
                        color: 'var(--text-muted)',
                        fontSize: '1.5em',
                        cursor: 'pointer',
                        padding: '4px 8px',
                        lineHeight: 1
                      }}
                    >
                      ✕
                    </button>
                  )}
                </div>
              )}
              {children}
            </motion.div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}