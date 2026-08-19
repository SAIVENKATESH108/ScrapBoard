import React, { useState, useEffect } from 'react';
import {
  X,
  Calendar,
  Tag,
  AlignLeft,
  Trash2,
  MoveRight,
  Check,
  Clock,
} from 'lucide-react';
import { useBoard } from '../../context/BoardContext.jsx';
import { CardLabelBadge } from './CardLabelBadge.jsx';

export function CardModal({ card, listName, onClose }) {
  const {
    lists,
    labels,
    canEdit,
    updateCard,
    deleteCard,
    toggleLabel,
    moveCard,
    setIsModalOpen,
  } = useBoard();

  const [title, setTitle] = useState(card?.title || '');
  const [description, setDescription] = useState(card?.description || '');
  const [dueDate, setDueDate] = useState(
    card?.dueDate ? new Date(card.dueDate).toISOString().split('T')[0] : ''
  );
  const [targetListId, setTargetListId] = useState(card?.listId || '');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setIsModalOpen(true);
    return () => setIsModalOpen(false);
  }, [setIsModalOpen]);

  if (!card) return null;

  const cardLabelIds = new Set(card.labels?.map((l) => l.labelId || l.label?.id));

  const handleSave = async () => {
    if (!title.trim()) return;
    setIsSaving(true);

    try {
      await updateCard(card.id, {
        title: title.trim(),
        description: description.trim() || null,
        dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      });

      // If user selected a different list via modal dropdown
      if (targetListId && targetListId !== card.listId) {
        const destList = lists.find((l) => l.id === targetListId);
        const targetIndex = destList ? destList.cards.length : 0;
        await moveCard({
          cardId: card.id,
          sourceListId: card.listId,
          targetListId,
          targetIndex,
        });
      }

      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this card?')) {
      await deleteCard(card.id);
      onClose();
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(8px)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
      }}
      onClick={onClose}
    >
      <div
        className="animate-pop-in"
        style={{
          backgroundColor: 'var(--bg-surface)',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-lg)',
          width: '100%',
          maxWidth: '680px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.7)',
          overflow: 'hidden',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid var(--border-subtle)',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{
                fontSize: '0.8rem',
                color: 'var(--text-muted)',
                marginBottom: '6px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <span>in list</span>
              <span
                style={{
                  color: 'var(--primary)',
                  fontWeight: 600,
                  background: 'rgba(99, 102, 241, 0.12)',
                  padding: '1px 8px',
                  borderRadius: '4px',
                }}
              >
                {listName}
              </span>
            </div>
            {canEdit ? (
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Card title..."
                style={{
                  width: '100%',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  color: 'var(--text-primary)',
                  backgroundColor: 'transparent',
                  border: '1px solid transparent',
                  borderRadius: '6px',
                  padding: '4px 8px',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--primary)')}
                onBlur={(e) => (e.target.style.borderColor = 'transparent')}
              />
            ) : (
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700 }}>{card.title}</h2>
            )}
          </div>

          <button
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '6px',
              borderRadius: '6px',
              display: 'flex',
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* Modal Body */}
        <div
          style={{
            padding: '24px',
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '24px',
          }}
        >
          {/* Active Labels Section */}
          <div>
            <div
              style={{
                fontSize: '0.825rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <Tag size={15} />
              <span>Labels</span>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
              {labels.map((lbl) => {
                const isAttached = cardLabelIds.has(lbl.id);
                return (
                  <button
                    key={lbl.id}
                    disabled={!canEdit}
                    onClick={() => toggleLabel(card.id, lbl.id)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '6px',
                      backgroundColor: isAttached ? `${lbl.color}30` : 'rgba(255, 255, 255, 0.04)',
                      color: isAttached ? lbl.color : 'var(--text-secondary)',
                      border: `1px solid ${isAttached ? lbl.color : 'rgba(255, 255, 255, 0.1)'}`,
                      cursor: canEdit ? 'pointer' : 'default',
                      fontSize: '0.8rem',
                      fontWeight: 600,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        backgroundColor: lbl.color,
                      }}
                    />
                    {lbl.name}
                    {isAttached && <Check size={13} style={{ marginLeft: '2px' }} />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Description Section */}
          <div>
            <div
              style={{
                fontSize: '0.825rem',
                fontWeight: 600,
                color: 'var(--text-secondary)',
                marginBottom: '10px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
              }}
            >
              <AlignLeft size={15} />
              <span>Description</span>
            </div>

            {canEdit ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a detailed description, acceptance criteria, or links..."
                rows={5}
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '12px 14px',
                  color: 'var(--text-primary)',
                  fontSize: '0.9rem',
                  fontFamily: 'inherit',
                  lineHeight: 1.5,
                  resize: 'vertical',
                  outline: 'none',
                }}
                onFocus={(e) => (e.target.style.borderColor = 'var(--primary)')}
                onBlur={(e) => (e.target.style.borderColor = 'var(--border-subtle)')}
              />
            ) : (
              <div
                style={{
                  backgroundColor: 'var(--bg-input)',
                  padding: '12px 14px',
                  borderRadius: '8px',
                  fontSize: '0.9rem',
                  color: description ? 'var(--text-primary)' : 'var(--text-muted)',
                  whiteSpace: 'pre-wrap',
                }}
              >
                {description || 'No description provided.'}
              </div>
            )}
          </div>

          {/* Due Date & Move Column Controls */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.02)',
              border: '1px solid var(--border-subtle)',
              padding: '16px',
              borderRadius: '8px',
            }}
          >
            {/* Due Date */}
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                }}
              >
                <Calendar size={14} />
                Due Date
              </label>
              <input
                type="date"
                disabled={!canEdit}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '8px 10px',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  outline: 'none',
                }}
              />
            </div>

            {/* Move to List */}
            <div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--text-secondary)',
                  marginBottom: '8px',
                }}
              >
                <MoveRight size={14} />
                Move to List
              </label>
              <select
                disabled={!canEdit}
                value={targetListId}
                onChange={(e) => setTargetListId(e.target.value)}
                style={{
                  width: '100%',
                  backgroundColor: 'var(--bg-input)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '6px',
                  padding: '8px 10px',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem',
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div
          style={{
            padding: '16px 24px',
            borderTop: '1px solid var(--border-subtle)',
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          {canEdit ? (
            <button
              onClick={handleDelete}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: 'transparent',
                border: '1px solid rgba(244, 63, 94, 0.3)',
                color: '#fb7185',
                padding: '8px 14px',
                borderRadius: '6px',
                fontSize: '0.85rem',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'rgba(244, 63, 94, 0.15)')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 size={15} />
              Delete Card
            </button>
          ) : (
            <div />
          )}

          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={onClose}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--border-subtle)',
                color: 'var(--text-secondary)',
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '0.875rem',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>

            {canEdit && (
              <button
                onClick={handleSave}
                disabled={isSaving || !title.trim()}
                style={{
                  backgroundColor: 'var(--primary)',
                  border: 'none',
                  color: '#ffffff',
                  padding: '8px 20px',
                  borderRadius: '6px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  cursor: isSaving ? 'not-allowed' : 'pointer',
                  opacity: isSaving || !title.trim() ? 0.7 : 1,
                  boxShadow: 'var(--shadow-glow)',
                }}
              >
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
