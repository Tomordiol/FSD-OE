import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext(null);

export const getDashboardHomeByRole = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'staff') return '/staff/dashboard';
  return '/citizen/dashboard';
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ewc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('ewc_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('ewc_token')));

  const logout = useCallback(() => {
    localStorage.removeItem('ewc_token');
    localStorage.removeItem('ewc_user');
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('ewc_token', nextToken);
    localStorage.setItem('ewc_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const activeToken = localStorage.getItem('ewc_token');
    if (!activeToken) {
      setLoading(false);
      return;
    }
    try {
      const data = await authService.getMe();
      setUser(data.user);
      localStorage.setItem('ewc_user', JSON.stringify(data.user));
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };
    window.addEventListener('ewc:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('ewc:unauthorized', handleUnauthorized);
  }, [logout]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    persistSession(data.token, data.user);
    return data.user;
  };

  const updateStoredUser = (nextUser) => {
    setUser(nextUser);
    localStorage.setItem('ewc_user', JSON.stringify(nextUser));
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(token && user),
        login,
        register,
        logout,
        refreshUser,
        updateStoredUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
