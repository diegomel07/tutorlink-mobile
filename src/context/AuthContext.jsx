import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api } from '../api/client';

const AuthContext = createContext(null);
const TOKEN_KEY = 'tutorlink_token';

export function AuthProvider({ children }) {
  // AsyncStorage es asíncrono (a diferencia de localStorage), así que el
  // token arranca en null y se hidrata en el primer efecto.
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  // Al montar, recupera el token guardado en el dispositivo.
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(TOKEN_KEY).then((stored) => {
      if (!cancelled) {
        setToken(stored);
        setHydrated(true);
        if (!stored) setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Cuando el token cambia (y ya hidratamos), intenta recuperar el usuario actual
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    async function loadUser() {
      if (!token) {
        setUser(null);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const me = await api.me(token);
        if (!cancelled) setUser(me);
      } catch {
        // token inválido o expirado
        if (!cancelled) {
          setToken(null);
          await AsyncStorage.removeItem(TOKEN_KEY);
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadUser();
    return () => {
      cancelled = true;
    };
  }, [token, hydrated]);

  const login = useCallback(async (email, password) => {
    const { access_token } = await api.login(email, password);
    await AsyncStorage.setItem(TOKEN_KEY, access_token);
    setToken(access_token);
    const me = await api.me(access_token);
    setUser(me);
    return me;
  }, []);

  const register = useCallback(async (payload) => {
    await api.register(payload);
    // Registro exitoso -> inicia sesión automáticamente
    return login(payload.email, payload.password);
  }, [login]);

  const logout = useCallback(async () => {
    await AsyncStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
