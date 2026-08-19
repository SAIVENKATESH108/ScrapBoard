import React, { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { Plus, X } from 'lucide-react';
import { ListColumn } from '../list/ListColumn.jsx';
import { DragOverlayCard } from '../dnd/DragOverlayCard.jsx';
import { useBoard } from '../../context/BoardContext.jsx';

export function BoardCanvas() {
  const {
    lists,
    canEdit,
    createList,
    moveCard,
    moveList,
    setIsDragging,
  } = useBoard();

  const [activeDragItem, setActiveDragItem] = useState(null);
  const [isAddingList, setIsAddingList] = useState(false);
  const [newListTitle, setNewListTitle] = useState('');

  // Sensors: require 5px move to initiate drag so clicks aren't captured as drags
  const pointerSensor = useSensor(PointerSensor, {
    activationConstraint: {
      distance: 5,
    },
  });
  const keyboardSensor = useSensor(KeyboardSensor, {
    coordinateGetter: sortableKeyboardCoordinates,
  });

  const sensors = useSensors(pointerSensor, keyboardSensor);

  const listIds = useMemo(() => lists.map((l) => l.id), [lists]);

  // Find card and containing list helper
  const findCardDetails = (cardId) => {
    for (const list of lists) {
      const card = list.cards?.find((c) => c.id === cardId);
      if (card) return { card, listId: list.id, list };
    }
    return null;
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const activeData = active.data.current;

    setIsDragging(true);

    if (activeData?.type === 'CARD') {
      setActiveDragItem({
        type: 'CARD',
        data: activeData.card,
      });
    } else if (activeData?.type === 'LIST') {
      setActiveDragItem({
        type: 'LIST',
        data: activeData.list,
      });
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeData = active.data.current;
    const overData = over.data.current;

    // Handle dragging a card over another card or list
    if (activeData?.type === 'CARD') {
      // Handled cleanly in onDragEnd with optimistic state computation
    }
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setIsDragging(false);
    setActiveDragItem(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    const activeData = active.data.current;
    const overData = over.data.current;

    // 1. Handling LIST Reordering
    if (activeData?.type === 'LIST') {
      if (activeId !== overId) {
        const sourceIndex = lists.findIndex((l) => l.id === activeId);
        const targetIndex = lists.findIndex((l) => l.id === overId);
        if (sourceIndex !== -1 && targetIndex !== -1 && sourceIndex !== targetIndex) {
          await moveList({ listId: activeId, targetIndex });
        }
      }
      return;
    }

    // 2. Handling CARD Movement (Within same list or across lists)
    if (activeData?.type === 'CARD') {
      const activeCardDetails = findCardDetails(activeId);
      if (!activeCardDetails) return;

      const sourceListId = activeCardDetails.listId;
      let targetListId = sourceListId;
      let targetIndex = 0;

      // Case A: Dropped over another CARD
      if (overData?.type === 'CARD') {
        const overCardDetails = findCardDetails(overId);
        if (overCardDetails) {
          targetListId = overCardDetails.listId;
          const targetList = lists.find((l) => l.id === targetListId);
          const overIndex = targetList.cards.findIndex((c) => c.id === overId);
          targetIndex = overIndex >= 0 ? overIndex : 0;
        }
      }
      // Case B: Dropped directly over a LIST column container
      else if (overData?.type === 'LIST') {
        targetListId = overId;
        const targetList = lists.find((l) => l.id === targetListId);
        targetIndex = targetList ? targetList.cards.length : 0;
      }

      await moveCard({
        cardId: activeId,
        sourceListId,
        targetListId,
        targetIndex,
      });
    }
  };

  const handleAddListSubmit = async (e) => {
    e.preventDefault();
    if (!newListTitle.trim()) return;

    await createList(newListTitle.trim());
    setNewListTitle('');
    setIsAddingList(false);
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          gap: '16px',
          padding: '20px 24px 30px 24px',
          overflowX: 'auto',
          minHeight: 'calc(100vh - 130px)',
          width: '100%',
        }}
      >
        {/* Horizontal Sortable Lists */}
        <SortableContext items={listIds} strategy={horizontalListSortingStrategy}>
          {lists.map((list) => (
            <ListColumn key={list.id} list={list} />
          ))}
        </SortableContext>

        {/* Add List Button / Form */}
        {canEdit && (
          <div style={{ minWidth: 'var(--list-width)', width: 'var(--list-width)' }}>
            {isAddingList ? (
              <form
                onSubmit={handleAddListSubmit}
                className="animate-pop-in"
                style={{
                  backgroundColor: 'rgba(15, 23, 42, 0.85)',
                  border: '1px solid var(--primary)',
                  borderRadius: 'var(--radius-lg)',
                  padding: '12px',
                  boxShadow: 'var(--shadow-md)',
                }}
              >
                <input
                  type="text"
                  autoFocus
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  placeholder="Enter list title..."
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '8px 10px',
                    color: 'var(--text-primary)',
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    outline: 'none',
                    marginBottom: '10px',
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Escape') setIsAddingList(false);
                  }}
                />

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <button
                    type="submit"
                    style={{
                      backgroundColor: 'var(--primary)',
                      border: 'none',
                      color: '#fff',
                      padding: '7px 14px',
                      borderRadius: '6px',
                      fontSize: '0.825rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Add List
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsAddingList(false)}
                    style={{
                      background: 'transparent',
                      border: 'none',
                      color: 'var(--text-muted)',
                      cursor: 'pointer',
                      padding: '6px',
                      display: 'flex',
                    }}
                  >
                    <X size={18} />
                  </button>
                </div>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingList(true)}
                style={{
                  width: '100%',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 16px',
                  backgroundColor: 'rgba(255, 255, 255, 0.04)',
                  border: '1px dashed rgba(255, 255, 255, 0.15)',
                  borderRadius: 'var(--radius-lg)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#fff';
                  e.currentTarget.style.borderColor = 'var(--primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.04)';
                  e.currentTarget.style.color = 'var(--text-secondary)';
                  e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.15)';
                }}
              >
                <Plus size={18} />
                Add another list
              </button>
            )}
          </div>
        )}
      </div>

      {/* Floating Drag Overlay */}
      <DragOverlay dropAnimation={null}>
        {activeDragItem?.type === 'CARD' ? (
          <DragOverlayCard card={activeDragItem.data} />
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
