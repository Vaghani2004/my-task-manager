import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { registerUnauthorizedHandler } from '../services/api';
import { tokenStorage } from '../services/tokenStorage';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const clearAuth = useCallback(() => {
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(clearAuth);

    async function bootstrapAuth() {
      try {
        const token = await tokenStorage.getToken();
        if (!token) {
          setLoading(false);
          return;
        }
        const data = await authService.getUser();
        setUser(data.user);
      } catch {
        await tokenStorage.removeToken();
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    bootstrapAuth();
  }, [clearAuth]);

  const login = async (credentials) => {
    const data = await authService.login(credentials);
    await tokenStorage.setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (payload) => {
    const data = await authService.register(payload);
    await tokenStorage.setToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch {
      // Clear local session even if token already expired
    } finally {
      await tokenStorage.removeToken();
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}