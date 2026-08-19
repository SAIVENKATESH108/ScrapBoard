import React, { useState } from 'react';
import {
  Users,
  Search,
  Filter,
  Tag,
  Share2,
  Check,
  Edit2,
  RefreshCw,
} from 'lucide-react';
import { useBoard } from '../../context/BoardContext.jsx';
import { BoardShareModal } from './BoardShareModal.jsx';

export function BoardHeader() {
  const {
    board,
    members,
    labels,
    canEdit,
    syncing,
    searchQuery,
    setSearchQuery,
    selectedLabelId,
    setSelectedLabelId,
    lists,
  } = useBoard();

  const [showShareModal, setShowShareModal] = useState(false);
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  const totalCards = lists.reduce((acc, l) => acc + (l.cards?.length || 0), 0);

  if (!board) return null;

  return (
    <>
      <div
        style={{
          padding: '12px 24px',
          backgroundColor: 'rgba(15, 23, 42, 0.9)',
          backdropFilter: 'var(--backdrop-blur)',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '16px',
        }}
      >
        {/* Left: Board Title & Stats */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span
              style={{
                width: '12px',
                height: '12px',
                borderRadius: '3px',
                backgroundColor: board.color || 'var(--primary)',
                boxShadow: `0 0 10px ${board.color || 'var(--primary)'}80`,
              }}
            />
            <h1
              style={{
                fontSize: '1.25rem',
                fontWeight: 800,
                color: 'var(--text-primary)',
                letterSpacing: '-0.02em',
              }}
            >
              {board.name}
            </h1>
          </div>

          {/* Quick Stats Pill */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '20px',
              padding: '4px 12px',
              fontSize: '0.75rem',
              color: 'var(--text-muted)',
            }}
          >
            <span>
              <strong style={{ color: 'var(--text-primary)' }}>{lists.length}</strong> lists
            </span>
            <span>•</span>
            <span>
              <strong style={{ color: 'var(--text-primary)' }}>{totalCards}</strong> cards
            </span>
          </div>

          {/* Live Polling Sync Indicator */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              fontSize: '0.725rem',
              color: syncing ? 'var(--primary)' : '#10b981',
            }}
            title={syncing ? 'Syncing latest changes...' : 'Board is up to date (Live Polling Active)'}
          >
            <span
              style={{
                width: '6px',
                height: '6px',
                borderRadius: '50%',
                backgroundColor: syncing ? 'var(--primary)' : '#10b981',
                boxShadow: syncing ? '0 0 8px var(--primary)' : '0 0 8px #10b981',
                animation: syncing ? 'pulseGlow 1s infinite' : 'none',
              }}
            />
            <span>{syncing ? 'Syncing...' : 'Live'}</span>
          </div>
        </div>

        {/* Right: Search, Label Filter, Member Avatars, Share Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Search Input */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: '10px',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              type="text"
              placeholder="Search cards..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                backgroundColor: 'var(--bg-input)',
                border: '1px solid var(--border-subtle)',
                borderRadius: '20px',
                padding: '6px 12px 6px 30px',
                fontSize: '0.8rem',
                color: 'var(--text-primary)',
                outline: 'none',
                width: '160px',
                transition: 'width 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.width = '210px';
                e.target.style.borderColor = 'var(--primary)';
              }}
              onBlur={(e) => {
                if (!searchQuery) e.target.style.width = '160px';
                e.target.style.borderColor = 'var(--border-subtle)';
              }}
            />
          </div>

          {/* Label Filter Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowFilterMenu(!showFilterMenu)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: selectedLabelId
                  ? 'rgba(99, 102, 241, 0.2)'
                  : 'rgba(255, 255, 255, 0.04)',
                border: `1px solid ${
                  selectedLabelId ? 'var(--primary)' : 'var(--border-subtle)'
                }`,
                borderRadius: '6px',
                padding: '6px 10px',
                color: selectedLabelId ? 'var(--primary)' : 'var(--text-secondary)',
                fontSize: '0.8rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              <Filter size={13} />
              <span>Filter</span>
              {selectedLabelId && (
                <span
                  style={{
                    width: '6px',
                    height: '6px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--primary)',
                  }}
                />
              )}
            </button>

            {showFilterMenu && (
              <div
                className="animate-pop-in"
                style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: '6px',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '8px',
                  padding: '8px',
                  zIndex: 20,
                  boxShadow: 'var(--shadow-lg)',
                  minWidth: '180px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '4px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.725rem',
                    fontWeight: 700,
                    color: 'var(--text-muted)',
                    padding: '4px 8px',
                    textTransform: 'uppercase',
                  }}
                >
                  Filter by Tag
                </div>

                <button
                  onClick={() => {
                    setSelectedLabelId(null);
                    setShowFilterMenu(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '6px 8px',
                    background: !selectedLabelId ? 'rgba(255,255,255,0.06)' : 'transparent',
                    border: 'none',
                    borderRadius: '4px',
                    color: '#fff',
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span>All Cards</span>
                  {!selectedLabelId && <Check size={13} />}
                </button>

                {labels.map((lbl) => {
                  const isSelected = selectedLabelId === lbl.id;
                  return (
                    <button
                      key={lbl.id}
                      onClick={() => {
                        setSelectedLabelId(isSelected ? null : lbl.id);
                        setShowFilterMenu(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        background: isSelected ? `${lbl.color}25` : 'transparent',
                        border: 'none',
                        borderRadius: '4px',
                        color: isSelected ? lbl.color : 'var(--text-secondary)',
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span
                          style={{
                            width: '8px',
                            height: '8px',
                            borderRadius: '50%',
                            backgroundColor: lbl.color,
                          }}
                        />
                        <span>{lbl.name}</span>
                      </div>
                      {isSelected && <Check size={13} />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Collaborator Avatars Stack */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              marginLeft: '4px',
            }}
          >
            {members.slice(0, 4).map((m, index) => (
              <img
                key={m.id}
                src={m.user.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.user.name)}`}
                alt={m.user.name}
                title={`${m.user.name} (${m.role})`}
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '2px solid var(--bg-surface)',
                  marginLeft: index > 0 ? '-8px' : 0,
                  boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                }}
              />
            ))}
            {members.length > 4 && (
              <span
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--bg-surface-elevated)',
                  border: '2px solid var(--bg-surface)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  marginLeft: '-8px',
                }}
              >
                +{members.length - 4}
              </span>
            )}
          </div>

          {/* Share / Invite Modal Trigger */}
          <button
            onClick={() => setShowShareModal(true)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              backgroundColor: 'var(--primary)',
              border: 'none',
              borderRadius: '6px',
              padding: '6px 14px',
              color: '#ffffff',
              fontSize: '0.825rem',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: 'var(--shadow-glow)',
            }}
          >
            <Share2 size={13} />
            Share
          </button>
        </div>
      </div>

      {/* Share Modal Dialog */}
      {showShareModal && <BoardShareModal onClose={() => setShowShareModal(false)} />}
    </>
  );
}
