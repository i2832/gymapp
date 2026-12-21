// src/components/DesignSystemTest.tsx
import { useState } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import Input from './ui/Input';
import Card from './ui/Card';

export default function DesignSystemTest() {
  const [showModal, setShowModal] = useState(false);

  return (
    <div style={{ padding: 'var(--spacing-lg)', maxWidth: '600px', margin: '0 auto' }}>
      <h1 style={{
        fontFamily: 'var(--font-primary)',
        fontWeight: 800,
        fontSize: '2em',
        color: 'var(--text-primary)',
        marginBottom: 'var(--spacing-xl)'
      }}>
        Дизайн-система
      </h1>

      {/* Кнопки */}
      <Card title="Кнопки" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', flexWrap: 'wrap' }}>
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="ghost">Ghost</Button>
        </div>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)', marginTop: 'var(--spacing-md)', flexWrap: 'wrap' }}>
          <Button size="sm">Small</Button>
          <Button size="md">Medium</Button>
          <Button size="lg">Large</Button>
        </div>
      </Card>

      {/* Инпуты */}
      <Card title="Инпуты" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Input label="Название тренировки" placeholder="Введите название" fullWidth />
        <Input label="Вес (кг)" placeholder="100" type="number" fullWidth />
        <Input label="Ошибка" placeholder="Тест" error="Поле обязательно" fullWidth />
      </Card>

      {/* Модалка */}
      <Card title="Модалка" style={{ marginBottom: 'var(--spacing-lg)' }}>
        <Button onClick={() => setShowModal(true)} fullWidth>
          Открыть модалку
        </Button>
      </Card>

      {/* Типографика */}
      <Card title="Типографика">
        <p style={{ fontFamily: 'var(--font-primary)', fontWeight: 400, color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>
          Regular (400) — основной текст
        </p>
        <p style={{ fontFamily: 'var(--font-primary)', fontWeight: 600, color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>
          SemiBold (600) — подзаголовки
        </p>
        <p style={{ fontFamily: 'var(--font-primary)', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>
          Bold (700) — заголовки
        </p>
        <p style={{ fontFamily: 'var(--font-primary)', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 'var(--spacing-xs)' }}>
          ExtraBold (800) — акценты
        </p>
        <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 400, color: 'var(--accent-lime)', fontSize: '1.5em' }}>
          100 кг × 8 повт
        </p>
      </Card>

      {/* Модалка */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        variant="center"
        title="Тестовая модалка"
      >
        <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-lg)' }}>
          Это универсальная модалка с анимацией Framer Motion.
        </p>
        <div style={{ display: 'flex', gap: 'var(--spacing-sm)' }}>
          <Button variant="secondary" onClick={() => setShowModal(false)}>
            Отмена
          </Button>
          <Button onClick={() => setShowModal(false)}>
            Подтвердить
          </Button>
        </div>
      </Modal>
    </div>
  );
}