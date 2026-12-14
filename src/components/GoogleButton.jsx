import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';

export const GOOGLE_CLIENT_ID = (typeof __GOOGLE_CLIENT_ID__ !== 'undefined' && __GOOGLE_CLIENT_ID__) || '';
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client';

function cargarScript() {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) return resolve();
    let s = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (!s) {
      s = document.createElement('script');
      s.src = SCRIPT_SRC;
      s.async = true;
      document.head.appendChild(s);
    }
    s.addEventListener('load', () => resolve());
    s.addEventListener('error', () => reject(new Error('No se pudo cargar Google')));
  });
}

/**
 * Botón "Continuar con Google" (Google Identity Services).
 * Envía el ID token al backend (/auth/google) y abre sesión con el JWT de GameZone.
 */
export default function GoogleButton({ onExito, onError, clientId = GOOGLE_CLIENT_ID }) {
  const { loginGoogle } = useAuth();
  const contenedor = useRef(null);
  const [estado, setEstado] = useState(clientId ? 'cargando' : 'sin-config');

  useEffect(() => {
    if (!clientId) return undefined;
    let cancelado = false;
    cargarScript().then(
      () => {
        if (cancelado || !contenedor.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            try {
              const usuario = await loginGoogle(credential);
              onExito?.(usuario);
            } catch (e) {
              onError?.(e.message);
            }
          },
        });
        window.google.accounts.id.renderButton(contenedor.current, { theme: 'outline', size: 'large', text: 'continue_with', locale: 'es', width: 300 });
        setEstado('listo');
      },
      () => !cancelado && setEstado('error')
    );
    return () => { cancelado = true; };
  }, [clientId, loginGoogle, onExito, onError]);

  if (estado === 'sin-config') {
    return (
      <button type="button" className="btn btn-outline-secondary w-100" disabled title="Falta configurar VITE_GOOGLE_CLIENT_ID">
        <i className="bi bi-google me-2" />Continuar con Google (no configurado)
      </button>
    );
  }
  return (
    <div className="d-flex flex-column align-items-center">
      <div ref={contenedor} data-testid="google-button" />
      {estado === 'error' && <div className="text-danger small mt-1" role="alert">No se pudo cargar el inicio de sesión de Google. Revisa tu conexión.</div>}
    </div>
  );
}
