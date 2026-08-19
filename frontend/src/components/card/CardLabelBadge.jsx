import React from 'react';

export function CardLabelBadge({ label, size = 'md', onRemove }) {
  if (!label) return null;

  const isSmall = size === 'sm';

  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        fontSize: isSmall ? '0.675rem' : '0.75rem',
        fontWeight: 600,
        padding: isSmall ? '1px 6px' : '2px 8px',
        borderRadius: '4px',
        backgroundColor: `${label.color}25`,
        color: label.color,
        border: `1px solid ${label.color}50`,
        letterSpacing: '0.02em',
        userSelect: 'none',
      }}
    >
      <span
        style={{
          width: isSmall ? '5px' : '6px',
          height: isSmall ? '5px' : '6px',
          borderRadius: '50%',
          backgroundColor: label.color,
        }}
      />
      {label.name}
      {onRemove && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(label.id);
          }}
          style={{
            background: 'none',
            border: 'none',
            color: 'inherit',
            cursor: 'pointer',
            marginLeft: '2px',
            fontSize: '0.8rem',
            lineHeight: 1,
          }}
        >
          ×
        </button>
      )}
    </span>
  );
}
