import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiClient } from '../api/client.js';
import { useToast } from './ToastContext.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('scrapboard_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('scrapboard_token') || null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const verifyUserSession = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const res = await apiClient.get('/auth/me');
      setUser(res.data.data.user);
      localStorage.setItem('scrapboard_user', JSON.stringify(res.data.data.user));
    } catch (err) {
      console.warn('Session verification failed, logging out');
      logout();
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    verifyUserSession();
  }, [verifyUserSession]);

  const login = async (email, password) => {
    try {
      const res = await apiClient.post('/auth/login', { email, password });
      const { user: loggedInUser, token: authToken } = res.data.data;

      setUser(loggedInUser);
      setToken(authToken);
      localStorage.setItem('scrapboard_token', authToken);
      localStorage.setItem('scrapboard_user', JSON.stringify(loggedInUser));

      toast.success('Welcome back!', `Logged in as ${loggedInUser.name}`);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Login failed. Please check your credentials.';
      toast.error('Authentication Error', msg);
      return { success: false, error: msg };
    }
  };

  const register = async (name, email, password) => {
    try {
      const res = await apiClient.post('/auth/register', { name, email, password });
      const { user: registeredUser, token: authToken } = res.data.data;

      setUser(registeredUser);
      setToken(authToken);
      localStorage.setItem('scrapboard_token', authToken);
      localStorage.setItem('scrapboard_user', JSON.stringify(registeredUser));

      toast.success('Account Created!', `Welcome to ScrapBoard, ${registeredUser.name}!`);
      return { success: true };
    } catch (error) {
      const msg = error.response?.data?.message || 'Registration failed. Please try again.';
      toast.error('Registration Error', msg);
      return { success: false, error: msg };
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('scrapboard_token');
    localStorage.removeItem('scrapboard_user');
    toast.info('Logged out', 'You have been signed out of ScrapBoard.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
