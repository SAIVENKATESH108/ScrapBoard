import React, { useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { AlignLeft, Calendar, GripVertical } from 'lucide-react';
import { CardLabelBadge } from './CardLabelBadge.jsx';
import { CardDueBadge } from './CardDueBadge.jsx';
import { CardModal } from './CardModal.jsx';

export function CardItem({ card, listName }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: 'CARD',
      card,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
    boxShadow: isDragging ? '0 15px 30px rgba(0,0,0,0.5)' : undefined,
  };

  const hasDescription = !!card.description && card.description.trim().length > 0;
  const labels = card.labels?.map((cl) => cl.label).filter(Boolean) || [];

  return (
    <>
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        onClick={() => setIsModalOpen(true)}
        className="glow-hover"
        style={{
          ...style,
          backgroundColor: 'var(--bg-card)',
          backdropFilter: 'var(--backdrop-blur)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-md)',
          padding: '12px 14px',
          marginBottom: '8px',
          cursor: 'grab',
          userSelect: 'none',
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}
      >
        {/* Card Labels Bar */}
        {labels.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
            {labels.map((lbl) => (
              <CardLabelBadge key={lbl.id} label={lbl} size="sm" />
            ))}
          </div>
        )}

        {/* Card Title */}
        <div
          style={{
            fontSize: '0.9rem',
            fontWeight: 500,
            color: 'var(--text-primary)',
            lineHeight: 1.4,
            wordBreak: 'break-word',
          }}
        >
          {card.title}
        </div>

        {/* Card Metadata Footer (Due Date, Description indicator) */}
        {(card.dueDate || hasDescription) && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: '4px',
              paddingTop: '6px',
              borderTop: '1px solid rgba(255, 255, 255, 0.04)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {card.dueDate && <CardDueBadge dueDate={card.dueDate} />}
              {hasDescription && (
                <span
                  title="This card has a description"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    color: 'var(--text-muted)',
                  }}
                >
                  <AlignLeft size={13} />
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Card Detail Modal */}
      {isModalOpen && (
        <CardModal
          card={card}
          listName={listName}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  );
}
