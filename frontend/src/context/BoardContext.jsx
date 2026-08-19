import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiClient } from '../api/client.js';
import { useToast } from './ToastContext.jsx';
import { calculatePosition } from '../utils/fractionalIndex.js';

const BoardContext = createContext(null);

export function BoardProvider({ boardId, children }) {
  const [board, setBoard] = useState(null);
  const [lists, setLists] = useState([]);
  const [labels, setLabels] = useState([]);
  const [members, setMembers] = useState([]);
  const [userRole, setUserRole] = useState('VIEWER');
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLabelId, setSelectedLabelId] = useState(null);

  // Active interaction locks to avoid polling collisions
  const [isDragging, setIsDragging] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const toast = useToast();
  const listsSnapshotRef = useRef([]);

  // Fetch full board tree
  const fetchBoard = useCallback(async (isBackground = false) => {
    if (!boardId) return;

    try {
      if (!isBackground) setLoading(true);
      else setSyncing(true);

      const res = await apiClient.get(`/boards/${boardId}`);
      const b = res.data.data.board;

      setBoard(b);
      setLists(b.lists || []);
      setLabels(b.labels || []);
      setMembers(b.members || []);
      setUserRole(b.userRole || 'VIEWER');
      listsSnapshotRef.current = b.lists || [];
    } catch (error) {
      console.error('Error loading board:', error);
      if (!isBackground) {
        toast.error('Board Error', error.response?.data?.message || 'Could not load board.');
      }
    } finally {
      if (!isBackground) setLoading(false);
      setSyncing(false);
    }
  }, [boardId, toast]);

  // Initial load
  useEffect(() => {
    fetchBoard(false);
  }, [fetchBoard]);

  // Background collaboration polling (refetch every 5s if idle)
  useEffect(() => {
    if (!boardId) return;

    const interval = setInterval(() => {
      // Only poll when user is NOT actively dragging or editing
      if (!isDragging && !isModalOpen) {
        fetchBoard(true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [boardId, isDragging, isModalOpen, fetchBoard]);

  /**
   * Optimistic Card Movement within or across lists
   */
  const moveCard = async ({ cardId, sourceListId, targetListId, targetIndex }) => {
    // 1. Snapshot previous state for rollback
    const previousLists = JSON.parse(JSON.stringify(lists));
    listsSnapshotRef.current = previousLists;

    // 2. Compute optimistic new list state
    let movedCard = null;
    const nextLists = lists.map((list) => {
      if (list.id === sourceListId) {
        const remainingCards = list.cards.filter((c) => {
          if (c.id === cardId) {
            movedCard = { ...c, listId: targetListId };
            return false;
          }
          return true;
        });
        return { ...list, cards: remainingCards };
      }
      return list;
    });

    if (!movedCard) return;

    // Find destination list in nextLists
    const destList = nextLists.find((l) => l.id === targetListId);
    if (!destList) return;

    // Insert card at targetIndex
    const newCards = [...destList.cards];
    newCards.splice(targetIndex, 0, movedCard);

    // Calculate fractional position based on siblings
    const prevCard = newCards[targetIndex - 1];
    const nextCard = newCards[targetIndex + 1];
    const newPosition = calculatePosition(prevCard?.position, nextCard?.position);
    movedCard.position = newPosition;

    destList.cards = newCards;

    // 3. Apply optimistic state to UI immediately
    setLists(nextLists);

    // 4. Send asynchronous request to backend
    try {
      await apiClient.patch(`/cards/${cardId}/move`, {
        targetListId,
        prevPosition: prevCard?.position ?? null,
        nextPosition: nextCard?.position ?? null,
        position: newPosition,
      });
    } catch (error) {
      console.error('Card move sync failed, rolling back:', error);
      // Rollback on network/auth error
      setLists(previousLists);
      toast.error('Sync Error', 'Failed to persist card movement. Reverted to previous state.');
    }
  };

  /**
   * Optimistic List Reordering horizontally
   */
  const moveList = async ({ listId, targetIndex }) => {
    const previousLists = [...lists];
    const newLists = [...lists];

    const sourceIndex = newLists.findIndex((l) => l.id === listId);
    if (sourceIndex === -1 || sourceIndex === targetIndex) return;

    const [movedList] = newLists.splice(sourceIndex, 1);
    newLists.splice(targetIndex, 0, movedList);

    const prevList = newLists[targetIndex - 1];
    const nextList = newLists[targetIndex + 1];
    const newPosition = calculatePosition(prevList?.position, nextList?.position);
    movedList.position = newPosition;

    // Apply immediate UI state
    setLists(newLists);

    try {
      await apiClient.patch(`/lists/${listId}/position`, {
        prevPosition: prevList?.position ?? null,
        nextPosition: nextList?.position ?? null,
        position: newPosition,
      });
    } catch (error) {
      console.error('List reorder sync failed, rolling back:', error);
      setLists(previousLists);
      toast.error('Sync Error', 'Failed to save list order. Reverted.');
    }
  };

  /**
   * Board Mutations
   */
  const createList = async (name) => {
    try {
      const res = await apiClient.post(`/lists/board/${boardId}`, { name });
      const newList = { ...res.data.data.list, cards: [] };
      setLists((prev) => [...prev, newList]);
      toast.success('List Created', `"${name}" added to board.`);
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to create list.');
    }
  };

  const updateList = async (listId, name) => {
    try {
      await apiClient.put(`/lists/${listId}`, { name });
      setLists((prev) =>
        prev.map((l) => (l.id === listId ? { ...l, name } : l))
      );
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to update list.');
    }
  };

  const deleteList = async (listId) => {
    try {
      await apiClient.delete(`/lists/${listId}`);
      setLists((prev) => prev.filter((l) => l.id !== listId));
      toast.info('List Deleted');
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to delete list.');
    }
  };

  const createCard = async (listId, title, description, labelIds, dueDate) => {
    try {
      const res = await apiClient.post(`/cards/list/${listId}`, {
        title,
        description,
        labelIds,
        dueDate,
      });
      const newCard = res.data.data.card;

      setLists((prev) =>
        prev.map((l) =>
          l.id === listId ? { ...l, cards: [...l.cards, newCard] } : l
        )
      );
      toast.success('Card Created', `"${title}" added.`);
      return newCard;
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to create card.');
    }
  };

  const updateCard = async (cardId, updates) => {
    try {
      const res = await apiClient.put(`/cards/${cardId}`, updates);
      const updatedCard = res.data.data.card;

      setLists((prev) =>
        prev.map((l) => ({
          ...l,
          cards: l.cards.map((c) => (c.id === cardId ? updatedCard : c)),
        }))
      );
      toast.success('Saved', 'Card details updated.');
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to update card.');
    }
  };

  const deleteCard = async (cardId) => {
    try {
      await apiClient.delete(`/cards/${cardId}`);
      setLists((prev) =>
        prev.map((l) => ({
          ...l,
          cards: l.cards.filter((c) => c.id !== cardId),
        }))
      );
      toast.info('Card Deleted');
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to delete card.');
    }
  };

  const toggleLabel = async (cardId, labelId) => {
    try {
      const res = await apiClient.post(`/cards/${cardId}/labels/${labelId}/toggle`);
      const updatedCard = res.data.data.card;

      setLists((prev) =>
        prev.map((l) => ({
          ...l,
          cards: l.cards.map((c) => (c.id === cardId ? updatedCard : c)),
        }))
      );
    } catch (error) {
      toast.error('Error', 'Failed to toggle label.');
    }
  };

  const canEdit = userRole === 'OWNER' || userRole === 'EDITOR';
  const isOwner = userRole === 'OWNER';

  return (
    <BoardContext.Provider
      value={{
        board,
        lists,
        labels,
        members,
        userRole,
        canEdit,
        isOwner,
        loading,
        syncing,
        searchQuery,
        setSearchQuery,
        selectedLabelId,
        setSelectedLabelId,
        isDragging,
        setIsDragging,
        isModalOpen,
        setIsModalOpen,
        fetchBoard,
        moveCard,
        moveList,
        createList,
        updateList,
        deleteList,
        createCard,
        updateCard,
        deleteCard,
        toggleLabel,
      }}
    >
      {children}
    </BoardContext.Provider>
  );
}

export function useBoard() {
  const context = useContext(BoardContext);
  if (!context) {
    throw new Error('useBoard must be used within a BoardProvider');
  }
  return context;
}
