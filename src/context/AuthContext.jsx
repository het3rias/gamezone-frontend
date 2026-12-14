import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../api/servicios.js';
import { sesionStore } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // La sesión se restaura desde localStorage, así sobrevive a las recargas de página.
  const [sesion, setSesion] = useState(() => sesionStore.leer());

  useEffect(() => {
    const expirada = () => setSesion(null);
    window.addEventListener('gamezone:sesion-expirada', expirada);
    return () => window.removeEventListener('gamezone:sesion-expirada', expirada);
  }, []);

  // Al montar, valida el token contra el backend (si falla y no se puede renovar, cierra sesión).
  useEffect(() => {
    if (!sesionStore.leer()) return;
    authService.me().then(
      (usuario) => {
        const actual = sesionStore.leer();
        if (actual) {
          const nueva = { ...actual, usuario };
          sesionStore.guardar(nueva);
          setSesion(nueva);
        }
      },
      () => {}
    );
  }, []);

  const login = useCallback(async (correo, password) => {
    const s = await authService.login(correo, password);
    setSesion(s);
    return s.usuario;
  }, []);

  const loginGoogle = useCallback(async (credential) => {
    const s = await authService.google(credential);
    setSesion(s);
    return s.usuario;
  }, []);

  const registro = useCallback(async (datos) => {
    const s = await authService.registro(datos);
    setSesion(s);
    return s.usuario;
  }, []);

  const logout = useCallback(() => {
    authService.logout();
    setSesion(null);
  }, []);

  const actualizarUsuario = useCallback((usuario) => {
    const actual = sesionStore.leer();
    if (actual) {
      const nueva = { ...actual, usuario };
      sesionStore.guardar(nueva);
      setSesion(nueva);
    }
  }, []);

  const value = useMemo(
    () => ({
      usuario: sesion?.usuario || null,
      rol: sesion?.usuario?.rol || null,
      autenticado: !!sesion?.token,
      login,
      loginGoogle,
      registro,
      logout,
      actualizarUsuario,
    }),
    [sesion, login, loginGoogle, registro, logout, actualizarUsuario]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
}
