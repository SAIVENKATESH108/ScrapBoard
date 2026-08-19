import React from 'react';
import { Clock } from 'lucide-react';
import { formatDueDate } from '../../utils/dateUtils.js';

export function CardDueBadge({ dueDate }) {
  const info = formatDueDate(dueDate);
  if (!info) return null;

  let bg = 'rgba(255, 255, 255, 0.06)';
  let color = '#94a3b8';
  let border = 'rgba(255, 255, 255, 0.1)';

  if (info.status === 'overdue') {
    bg = 'rgba(244, 63, 94, 0.18)';
    color = '#fb7185';
    border = 'rgba(244, 63, 94, 0.4)';
  } else if (info.status === 'due-today') {
    bg = 'rgba(245, 158, 11, 0.18)';
    color = '#fbbf24';
    border = 'rgba(245, 158, 11, 0.4)';
  } else if (info.status === 'upcoming') {
    bg = 'rgba(99, 102, 241, 0.15)';
    color = '#818cf8';
    border = 'rgba(99, 102, 241, 0.3)';
  }

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        fontSize: '0.7rem',
        fontWeight: 500,
        padding: '2px 6px',
        borderRadius: '4px',
        backgroundColor: bg,
        color: color,
        border: `1px solid ${border}`,
        userSelect: 'none',
      }}
      title={`Due: ${new Date(dueDate).toLocaleDateString()}`}
    >
      <Clock size={11} />
      {info.formatted}
    </span>
  );
}
