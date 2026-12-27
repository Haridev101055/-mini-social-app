import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

const stored = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(() => (localStorage.getItem('token') ? stored() : null));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem('token')) && !stored());

  const save = (data) => {
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    const expired = () => {
      logout();
      toast.error('Session expired. Log in again', { id: 'expired' });
    };
    window.addEventListener('auth:expired', expired);
    // Confirm a saved session is still valid.
    if (localStorage.getItem('token')) {
      api.get('/auth/me').then((r) => setUser(r.data)).catch(() => {}).finally(() => setLoading(false));
    }
    return () => window.removeEventListener('auth:expired', expired);
  }, [logout]);

  const login = async (body) => save((await api.post('/auth/login', body)).data);
  const signup = async (body) => save((await api.post('/auth/signup', body)).data);

  return <AuthContext.Provider value={{ user, token, login, signup, logout, loading }}>{children}</AuthContext.Provider>;
}
