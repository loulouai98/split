'use client';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmText = 'Confirm Delete',
  cancelText = 'Cancel',
  variant = 'danger',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!isOpen) return null;

  const isDanger = variant === 'danger';

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
        padding: '1.25rem',
      }}
      onClick={onCancel}
    >
      <div
        style={{
          background: '#FFFFFF',
          borderRadius: '20px',
          padding: '2rem',
          width: '100%',
          maxWidth: '440px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.25)',
          border: '1px solid #E5E2DA',
          textAlign: 'center',
          animation: 'modalSlideUp 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Animated Warning Icon Badge */}
        <div
          style={{
            width: 64,
            height: 64,
            background: isDanger ? 'rgba(161, 29, 46, 0.1)' : 'rgba(197, 160, 89, 0.15)',
            color: isDanger ? '#A11D2E' : '#C5A059',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 1.25rem',
            fontSize: '1.8rem',
            border: isDanger ? '1px solid rgba(161, 29, 46, 0.2)' : '1px solid rgba(197, 160, 89, 0.3)',
          }}
        >
          {isDanger ? '🗑️' : '⚠️'}
        </div>

        {/* Title */}
        <h3
          style={{
            fontFamily: 'var(--font-serif)',
            fontSize: '1.35rem',
            fontWeight: 800,
            color: '#1A1A18',
            margin: '0 0 0.5rem 0',
          }}
        >
          {title}
        </h3>

        {/* Message */}
        <p
          style={{
            fontSize: '0.9rem',
            color: '#6E6E68',
            margin: '0 0 1.75rem 0',
            lineHeight: 1.5,
          }}
        >
          {message}
        </p>

        {/* Actions */}
        <div style={{ display: 'flex', gap: '0.85rem', justifyContent: 'center' }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '0.75rem 1.25rem',
              background: '#FFFFFF',
              border: '1px solid #E5E2DA',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.9rem',
              color: '#1A1A18',
              cursor: 'pointer',
              transition: 'background-color 0.2s',
            }}
            onClick={onCancel}
          >
            {cancelText}
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '0.75rem 1.25rem',
              background: isDanger ? '#A11D2E' : '#1E4B3D',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '999px',
              fontWeight: 700,
              fontSize: '0.9rem',
              cursor: 'pointer',
              boxShadow: isDanger ? '0 4px 14px rgba(161, 29, 46, 0.3)' : '0 4px 14px rgba(30, 75, 61, 0.3)',
              transition: 'transform 0.1s, opacity 0.2s',
            }}
            onClick={onConfirm}
          >
            {confirmText}
          </button>
        </div>
      </div>

      <style>{`
        @keyframes modalSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.96); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>
    </div>
  );
}
