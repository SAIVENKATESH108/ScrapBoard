import React from 'react';
import { BoardProvider, useBoard } from '../context/BoardContext.jsx';
import { Navbar } from '../components/layout/Navbar.jsx';
import { BoardHeader } from '../components/board/BoardHeader.jsx';
import { BoardCanvas } from '../components/board/BoardCanvas.jsx';

function BoardInner({ onBackToDashboard }) {
  const { board, loading } = useBoard();

  if (loading && !board) {
    return (
      <div style={{ minHeight: '100vh', backgroundColor: 'var(--bg-app)' }}>
        <Navbar onNavigateHome={onBackToDashboard} />
        <div style={{ textAlign: 'center', padding: '80px 0', color: 'var(--text-muted)' }}>
          Loading Kanban Board...
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--bg-app)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Navbar
        activeBoardName={board?.name}
        onNavigateHome={onBackToDashboard}
      />
      <BoardHeader />
      <BoardCanvas />
    </div>
  );
}

export function BoardPage({ boardId, onBackToDashboard }) {
  return (
    <BoardProvider boardId={boardId}>
      <BoardInner onBackToDashboard={onBackToDashboard} />
    </BoardProvider>
  );
}
