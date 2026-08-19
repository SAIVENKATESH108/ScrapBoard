import React from 'react';
import { CardLabelBadge } from '../card/CardLabelBadge.jsx';
import { CardDueBadge } from '../card/CardDueBadge.jsx';
import { AlignLeft } from 'lucide-react';

export function DragOverlayCard({ card }) {
  if (!card) return null;

  const labels = card.labels?.map((cl) => cl.label).filter(Boolean) || [];
  const hasDescription = !!card.description && card.description.trim().length > 0;

  return (
    <div
      style={{
        backgroundColor: '#1e293b',
        border: '1px solid rgba(99, 102, 241, 0.6)',
        borderRadius: 'var(--radius-md)',
        padding: '12px 14px',
        boxShadow: '0 20px 35px -5px rgba(0, 0, 0, 0.7), 0 0 20px rgba(99, 102, 241, 0.3)',
        transform: 'rotate(2.5deg) scale(1.03)',
        cursor: 'grabbing',
        userSelect: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        width: '280px',
        pointerEvents: 'none',
      }}
    >
      {labels.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
          {labels.map((lbl) => (
            <CardLabelBadge key={lbl.id} label={lbl} size="sm" />
          ))}
        </div>
      )}

      <div
        style={{
          fontSize: '0.9rem',
          fontWeight: 600,
          color: '#f8fafc',
          lineHeight: 1.4,
        }}
      >
        {card.title}
      </div>

      {(card.dueDate || hasDescription) && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginTop: '4px',
            paddingTop: '6px',
            borderTop: '1px solid rgba(255, 255, 255, 0.08)',
          }}
        >
          {card.dueDate && <CardDueBadge dueDate={card.dueDate} />}
          {hasDescription && <AlignLeft size={13} color="#94a3b8" />}
        </div>
      )}
    </div>
  );
}
