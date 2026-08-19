import React, { useState, useMemo } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Plus, MoreHorizontal, Trash2, Edit2, X, Check } from 'lucide-react';
import { CardItem } from '../card/CardItem.jsx';
import { useBoard } from '../../context/BoardContext.jsx';

export function ListColumn({ list }) {
  const {
    canEdit,
    createCard,
    updateList,
    deleteList,
    searchQuery,
    selectedLabelId,
  } = useBoard();

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState('');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleInput, setTitleInput] = useState(list.name);
  const [showMenu, setShowMenu] = useState(false);

  // Column sortable hook for horizontal board list reordering
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: list.id,
    data: {
      type: 'LIST',
      list,
    },
  });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  // Filter cards by search and label
  const filteredCards = useMemo(() => {
    return (list.cards || []).filter((card) => {
      const matchesSearch =
        !searchQuery ||
        card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.description?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesLabel =
        !selectedLabelId ||
        card.labels?.some(
          (cl) => cl.labelId === selectedLabelId || cl.label?.id === selectedLabelId
        );

      return matchesSearch && matchesLabel;
    });
  }, [list.cards, searchQuery, selectedLabelId]);

  const cardIds = useMemo(() => filteredCards.map((c) => c.id), [filteredCards]);

  const handleCreateCard = async (e) => {
    e.preventDefault();
    if (!newCardTitle.trim()) return;

    await createCard(list.id, newCardTitle.trim());
    setNewCardTitle('');
    setIsAddingCard(false);
  };

  const handleSaveTitle = async () => {
    if (titleInput.trim() && titleInput.trim() !== list.name) {
      await updateList(list.id, titleInput.trim());
    } else {
      setTitleInput(list.name);
    }
    setIsEditingTitle(false);
  };

  const handleDeleteList = async () => {
    if (
      window.confirm(
        `Are you sure you want to delete "${list.name}" and all its ${list.cards?.length || 0} cards?`
      )
    ) {
      await deleteList(list.id);
    }
    setShowMenu(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        width: 'var(--list-width)',
        minWidth: 'var(--list-width)',
        maxHeight: 'calc(100vh - 165px)',
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(15, 23, 42, 0.75)',
        backdropFilter: 'var(--backdrop-blur)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-md)',
      }}
    >
      {/* List Header */}
      <div
        {...attributes}
        {...listeners}
        style={{
          padding: '14px 16px 10px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
          {isEditingTitle ? (
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '4px', width: '100%' }}
              onClick={(e) => e.stopPropagation()}
            >
              <input
                type="text"
                autoFocus
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSaveTitle();
                  if (e.key === 'Escape') setIsEditingTitle(false);
                }}
                onBlur={handleSaveTitle}
                style={{
                  width: '100%',
                  background: 'var(--bg-input)',
                  border: '1px solid var(--primary)',
                  borderRadius: '4px',
                  padding: '3px 6px',
                  color: '#fff',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  outline: 'none',
                }}
              />
            </div>
          ) : (
            <h3
              onClick={(e) => {
                if (canEdit) {
                  e.stopPropagation();
                  setIsEditingTitle(true);
                }
              }}
              style={{
                fontSize: '0.925rem',
                fontWeight: 700,
                color: 'var(--text-primary)',
                letterSpacing: '-0.01em',
                cursor: canEdit ? 'text' : 'grab',
              }}
            >
              {list.name}
            </h3>
          )}

          <span
            style={{
              fontSize: '0.75rem',
              fontWeight: 600,
              color: 'var(--text-muted)',
              backgroundColor: 'rgba(255, 255, 255, 0.08)',
              padding: '1px 7px',
              borderRadius: '10px',
            }}
          >
            {filteredCards.length}
          </span>
        </div>

        {/* Header Action Menu */}
        {canEdit && (
          <div style={{ position: 'relative' }} onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--text-muted)',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                display: 'flex',
                alignItems: 'center',
              }}
            >
              <MoreHorizontal size={16} />
            </button>

            {showMenu && (
              <div
                className="animate-pop-in"
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '6px',
                  zIndex: 20,
                  boxShadow: 'var(--shadow-lg)',
                  minWidth: '150px',
                }}
              >
                <button
                  onClick={() => {
                    setIsEditingTitle(true);
                    setShowMenu(false);
                  }}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 10px',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    color: 'var(--text-primary)',
                    fontSize: '0.825rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => (e.target.style.backgroundColor = 'var(--bg-surface-hover)')}
                  onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                >
                  <Edit2 size={13} />
                  Rename List
                </button>

                <button
                  onClick={handleDeleteList}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '6px 10px',
                    background: 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#fb7185',
                    fontSize: '0.825rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => (e.target.style.backgroundColor = 'rgba(244, 63, 94, 0.15)')}
                  onMouseLeave={(e) => (e.target.style.backgroundColor = 'transparent')}
                >
                  <Trash2 size={13} />
                  Delete List
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Cards Scrollable Container */}
      <div
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '4px 12px 10px 12px',
          minHeight: '40px',
        }}
      >
        <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
          {filteredCards.map((card) => (
            <CardItem key={card.id} card={card} listName={list.name} />
          ))}
        </SortableContext>

        {/* Empty state hint */}
        {filteredCards.length === 0 && !isAddingCard && (
          <div
            style={{
              padding: '24px 12px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '0.8rem',
              border: '1px dashed rgba(255, 255, 255, 0.08)',
              borderRadius: 'var(--radius-md)',
              margin: '4px 0',
            }}
          >
            No cards here yet.
          </div>
        )}

        {/* Inline Card Creation Form */}
        {isAddingCard && (
          <form
            onSubmit={handleCreateCard}
            className="animate-fade-in"
            style={{
              marginTop: '6px',
              backgroundColor: 'var(--bg-surface-elevated)',
              border: '1px solid var(--border-focus)',
              borderRadius: 'var(--radius-md)',
              padding: '10px',
            }}
          >
            <textarea
              autoFocus
              value={newCardTitle}
              onChange={(e) => setNewCardTitle(e.target.value)}
              placeholder="Enter a title for this card..."
              rows={2}
              style={{
                width: '100%',
                backgroundColor: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontSize: '0.875rem',
                fontFamily: 'inherit',
                resize: 'none',
                outline: 'none',
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleCreateCard(e);
                }
                if (e.key === 'Escape') {
                  setIsAddingCard(false);
                }
              }}
            />

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '8px' }}>
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--primary)',
                  border: 'none',
                  color: '#fff',
                  padding: '6px 12px',
                  borderRadius: '4px',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Add Card
              </button>
              <button
                type="button"
                onClick={() => setIsAddingCard(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  padding: '4px',
                }}
              >
                <X size={16} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* List Footer ("Add a card" trigger) */}
      {canEdit && !isAddingCard && (
        <div style={{ padding: '8px 12px 12px 12px' }}>
          <button
            onClick={() => setIsAddingCard(true)}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 12px',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              border: '1px solid rgba(255, 255, 255, 0.06)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-secondary)',
              fontSize: '0.825rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.07)';
              e.currentTarget.style.color = '#fff';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)';
              e.currentTarget.style.color = 'var(--text-secondary)';
            }}
          >
            <Plus size={15} />
            Add a card
          </button>
        </div>
      )}
    </div>
  );
}
