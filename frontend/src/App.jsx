import React, { useState, useEffect } from 'react';
import { useAuth } from './context/AuthContext.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { DashboardPage } from './pages/DashboardPage.jsx';
import { BoardPage } from './pages/BoardPage.jsx';

export default function App() {
  const { isAuthenticated, loading } = useAuth();
  const [authView, setAuthView] = useState('login'); // 'login' | 'register'
  const [selectedBoardId, setSelectedBoardId] = useState(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#board/')) {
      return hash.replace('#board/', '');
    }
    return null;
  });

  // Sync hash with board selection
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#board/')) {
        setSelectedBoardId(hash.replace('#board/', ''));
      } else {
        setSelectedBoardId(null);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectBoard = (boardId) => {
    setSelectedBoardId(boardId);
    window.location.hash = `#board/${boardId}`;
  };

  const handleBackToDashboard = () => {
    setSelectedBoardId(null);
    window.location.hash = '';
  };

  if (loading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          backgroundColor: 'var(--bg-app)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
          fontSize: '1rem',
        }}
      >
        Initializing ScrapBoard...
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authView === 'register') {
      return <RegisterPage onNavigateLogin={() => setAuthView('login')} />;
    }
    return <LoginPage onNavigateRegister={() => setAuthView('register')} />;
  }

  if (selectedBoardId) {
    return (
      <BoardPage
        boardId={selectedBoardId}
        onBackToDashboard={handleBackToDashboard}
      />
    );
  }

  return <DashboardPage onSelectBoard={handleSelectBoard} />;
}
