import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { loginRequest } from '../services/auth';
import { clearStoredToken, getStoredToken, saveStoredToken, setUnauthorizedHandler } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [bootLoading, setBootLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    async function restoreSession() {
      try {
        const storedToken = await getStoredToken();

        if (storedToken) {
          setToken(storedToken);
        }
      } finally {
        setBootLoading(false);
      }
    }

    restoreSession();
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(async () => {
      setToken(null);
      setUser(null);
      await clearStoredToken();
    });

    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  async function login(username, password) {
    setAuthLoading(true);

    try {
      const response = await loginRequest({ username, password });

      if (!response.token) {
        throw new Error('Token inválido retornado pela API.');
      }

      await saveStoredToken(response.token);
      setToken(response.token);
      setUser(response.user);
    } finally {
      setAuthLoading(false);
    }
  }

  async function logout() {
    await clearStoredToken();
    setToken(null);
    setUser(null);
  }

  const value = useMemo(
    () => ({
      isAuthenticated: Boolean(token),
      token,
      user,
      bootLoading,
      authLoading,
      login,
      logout,
    }),
    [token, user, bootLoading, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }

  return context;
}
