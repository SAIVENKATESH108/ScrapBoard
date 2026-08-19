import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trello,
  Users,
  Clock,
  Trash2,
  ExternalLink,
  Sparkles,
  Layers,
  Crown,
  X,
} from 'lucide-react';
import { apiClient } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { Navbar } from '../components/layout/Navbar.jsx';

const BOARD_COLORS = [
  '#6366f1', // Indigo
  '#ec4899', // Pink
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#0ea5e9', // Sky
  '#8b5cf6', // Violet
  '#f43f5e', // Rose
  '#14b8a6', // Teal
];

export function DashboardPage({ onSelectBoard }) {
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newBoardName, setNewBoardName] = useState('');
  const [newBoardDesc, setNewBoardDesc] = useState('');
  const [newBoardColor, setNewBoardColor] = useState(BOARD_COLORS[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toast = useToast();

  const fetchBoards = async () => {
    try {
      setLoading(true);
      const res = await apiClient.get('/boards');
      setBoards(res.data.data.boards || []);
    } catch (error) {
      toast.error('Error', 'Failed to load boards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoards();
  }, []);

  const handleCreateBoard = async (e) => {
    e.preventDefault();
    if (!newBoardName.trim()) return;

    setIsSubmitting(true);
    try {
      const res = await apiClient.post('/boards', {
        name: newBoardName.trim(),
        description: newBoardDesc.trim() || undefined,
        color: newBoardColor,
        createDefaultLists: true,
      });

      toast.success('Board Created!', `"${res.data.data.board.name}" is ready.`);
      setShowCreateModal(false);
      setNewBoardName('');
      setNewBoardDesc('');
      await fetchBoards();
      onSelectBoard(res.data.data.board.id);
    } catch (error) {
      toast.error('Error', error.response?.data?.message || 'Failed to create board.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteBoard = async (e, boardId, boardName) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to permanently delete "${boardName}"?`)) {
      try {
        await apiClient.delete(`/boards/${boardId}`);
        toast.info('Board Deleted', `"${boardName}" has been removed.`);
        setBoards((prev) => prev.filter((b) => b.id !== boardId));
      } catch (error) {
        toast.error('Error', error.response?.data?.message || 'Failed to delete board.');
      }
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
      <Navbar onNavigateHome={() => {}} />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '36px 24px' }}>
        {/* Dashboard Banner */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '32px',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div>
            <h1
              style={{
                fontSize: '1.75rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--text-primary)',
                marginBottom: '4px',
              }}
            >
              Your Kanban Workspaces
            </h1>
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
              Select a board or create a new workflow to start organizing tasks.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              backgroundColor: 'var(--primary)',
              border: 'none',
              borderRadius: 'var(--radius-md)',
              padding: '10px 18px',
              color: '#ffffff',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <Plus size={16} />
            Create New Board
          </button>
        </div>

        {/* Boards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            Loading your boards...
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {/* Create Board Tile Button */}
            <div
              onClick={() => setShowCreateModal(true)}
              style={{
                height: '160px',
                backgroundColor: 'rgba(255, 255, 255, 0.02)',
                border: '2px dashed rgba(255, 255, 255, 0.12)',
                borderRadius: 'var(--radius-lg)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer',
                transition: 'all 0.2s',
                color: 'var(--text-secondary)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(99, 102, 241, 0.08)';
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.color = '#fff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.color = 'var(--text-secondary)';
              }}
            >
              <Plus size={24} />
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Create New Board</span>
            </div>

            {/* Board Cards */}
            {boards.map((board) => {
              const isOwner = board.userRole === 'OWNER';

              return (
                <div
                  key={board.id}
                  onClick={() => onSelectBoard(board.id)}
                  className="glow-hover"
                  style={{
                    height: '160px',
                    backgroundColor: 'var(--bg-surface)',
                    border: '1px solid var(--border-card)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  {/* Color Accent Bar */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '4px',
                      backgroundColor: board.color || 'var(--primary)',
                      boxShadow: `0 0 10px ${board.color || 'var(--primary)'}80`,
                    }}
                  />

                  {/* Board Title & Role */}
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '10px',
                      }}
                    >
                      <h3
                        style={{
                          fontSize: '1.05rem',
                          fontWeight: 700,
                          color: 'var(--text-primary)',
                          lineHeight: 1.3,
                        }}
                      >
                        {board.name}
                      </h3>

                      {isOwner && (
                        <button
                          onClick={(e) => handleDeleteBoard(e, board.id, board.name)}
                          style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '4px',
                            borderRadius: '4px',
                            display: 'flex',
                          }}
                          title="Delete Board"
                        >
                          <Trash2 size={14} color="#fb7185" />
                        </button>
                      )}
                    </div>

                    {board.description && (
                      <p
                        style={{
                          fontSize: '0.775rem',
                          color: 'var(--text-muted)',
                          marginTop: '4px',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {board.description}
                      </p>
                    )}
                  </div>

                  {/* Footer Meta */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      borderTop: '1px solid rgba(255, 255, 255, 0.05)',
                      paddingTop: '10px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span
                        style={{
                          fontSize: '0.725rem',
                          fontWeight: 600,
                          padding: '2px 6px',
                          borderRadius: '4px',
                          backgroundColor: isOwner
                            ? 'rgba(245, 158, 11, 0.15)'
                            : 'rgba(99, 102, 241, 0.15)',
                          color: isOwner ? '#fbbf24' : '#818cf8',
                        }}
                      >
                        {board.userRole}
                      </span>

                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {board._count?.lists || 0} lists
                      </span>
                    </div>

                    {/* Member Avatars */}
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      {(board.members || []).slice(0, 3).map((m, idx) => (
                        <img
                          key={m.id}
                          src={
                            m.user.avatarUrl ||
                            `https://ui-avatars.com/api/?name=${encodeURIComponent(m.user.name)}`
                          }
                          alt={m.user.name}
                          style={{
                            width: '22px',
                            height: '22px',
                            borderRadius: '50%',
                            objectFit: 'cover',
                            border: '1.5px solid var(--bg-surface)',
                            marginLeft: idx > 0 ? '-6px' : 0,
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Create Board Modal */}
      {showCreateModal && (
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
          onClick={() => setShowCreateModal(false)}
        >
          <div
            className="animate-pop-in"
            style={{
              backgroundColor: 'var(--bg-surface)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-lg)',
              width: '100%',
              maxWidth: '480px',
              padding: '24px',
              boxShadow: 'var(--shadow-lg)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '20px',
              }}
            >
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700 }}>Create New Board</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateBoard} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  Board Title *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newBoardName}
                  onChange={(e) => setNewBoardName(e.target.value)}
                  placeholder="e.g. Q4 Mobile App Sprint"
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '9px 12px',
                    color: 'var(--text-primary)',
                    fontSize: '0.9rem',
                    outline: 'none',
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: '6px',
                  }}
                >
                  Description (Optional)
                </label>
                <textarea
                  value={newBoardDesc}
                  onChange={(e) => setNewBoardDesc(e.target.value)}
                  placeholder="Goals, team overview, or project scope..."
                  rows={3}
                  style={{
                    width: '100%',
                    backgroundColor: 'var(--bg-input)',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '9px 12px',
                    color: 'var(--text-primary)',
                    fontSize: '0.85rem',
                    outline: 'none',
                    resize: 'none',
                  }}
                />
              </div>

              {/* Color Picker */}
              <div>
                <label
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: 'var(--text-secondary)',
                    marginBottom: '8px',
                  }}
                >
                  Board Theme Color
                </label>
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {BOARD_COLORS.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setNewBoardColor(c)}
                      style={{
                        width: '28px',
                        height: '28px',
                        borderRadius: '6px',
                        backgroundColor: c,
                        border: newBoardColor === c ? '2px solid #ffffff' : '2px solid transparent',
                        cursor: 'pointer',
                        transform: newBoardColor === c ? 'scale(1.15)' : 'scale(1)',
                        transition: 'transform 0.15s',
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Submit Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    backgroundColor: 'transparent',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: '6px',
                    padding: '8px 16px',
                    color: 'var(--text-secondary)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !newBoardName.trim()}
                  style={{
                    backgroundColor: 'var(--primary)',
                    border: 'none',
                    borderRadius: '6px',
                    padding: '8px 20px',
                    color: '#fff',
                    fontSize: '0.85rem',
                    fontWeight: 600,
                    cursor: isSubmitting ? 'not-allowed' : 'pointer',
                    boxShadow: 'var(--shadow-glow)',
                  }}
                >
                  {isSubmitting ? 'Creating...' : 'Create Board'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
