import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import axios from 'axios';
import { API_ROUTES } from '../config/api';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('rentify_admin_token') || null);
  const [isLoading, setIsLoading] = useState(true);

  // Set default axios header whenever token changes
  useEffect(() => {
    let cancelled = false;

    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      localStorage.setItem('rentify_admin_token', token);

      (async () => {
        try {
          const res = await axios.get(API_ROUTES.auth.me);
          if (!cancelled && res.data.success) {
            setUser(res.data.data);
          }
        } catch (err) {
          console.error('Token invalid or expired', err);
          if (!cancelled) setToken(null);
        } finally {
          if (!cancelled) setIsLoading(false);
        }
      })();
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('rentify_admin_token');
      setUser(null);
      setIsLoading(false);
    }

    return () => { cancelled = true; };
  }, [token]);

  const login = useCallback(async (email, password) => {
    const res = await axios.post(API_ROUTES.auth.login, { email, password });
    if (res.data.success) {
      setToken(res.data.data.token);
      setUser(res.data.data);
      return { success: true };
    }
    return { success: false, error: 'Login failed' };
  }, []);

  const logout = useCallback(() => {
    setToken(null);
  }, []);

  const value = useMemo(
    () => ({ user, token, login, logout, isLoading }),
    [user, token, login, logout, isLoading]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
