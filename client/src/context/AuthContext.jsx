import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { getAccessToken, setAccessToken } from '../services/api';

const AuthContext = createContext(null);

export const getDashboardHome = (role) => {
  switch (role) {
    case 'super_admin':
    case 'admin':
    case 'lab_staff':
    case 'pharmacy_staff':
    case 'homecare_staff':
      return '/admin';
    case 'doctor':
      return '/doctor';
    case 'patient':
      return '/patient';
    default:
      return '/';
  }
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nt_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const syncMe = useCallback(async () => {
    if (!getAccessToken()) {
      setLoading(false);
      return;
    }
    try {
      const { data } = await api.get('/auth/me');
      setUser(data.user);
      localStorage.setItem('nt_user', JSON.stringify(data.user));
    } catch {
      setAccessToken(null);
      localStorage.removeItem('nt_user');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    syncMe();
  }, [syncMe]);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    setAccessToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem('nt_user', JSON.stringify(data.user));
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    setAccessToken(data.accessToken);
    setUser(data.user);
    localStorage.setItem('nt_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    }
    setAccessToken(null);
    localStorage.removeItem('nt_user');
    setUser(null);
  };

  const refreshUser = async () => {
    await syncMe();
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

