// Cliente HTTP con JWT: adjunta el token, y ante un 401 intenta renovarlo con el refresh token.
export const API_URL = (typeof __API_URL__ !== 'undefined' && __API_URL__) || 'http://localhost:8080/api/v1';

const KEY = 'gamezone.sesion';

export const sesionStore = {
  leer() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || null;
    } catch {
      return null;
    }
  },
  guardar(sesion) {
    localStorage.setItem(KEY, JSON.stringify(sesion));
  },
  limpiar() {
    localStorage.removeItem(KEY);
  },
};

export class ApiError extends Error {
  constructor(status, message, detalles) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

let renovando = null;

async function renovarToken() {
  const sesion = sesionStore.leer();
  if (!sesion?.refreshToken) throw new ApiError(401, 'Sesión expirada');
  if (!renovando) {
    renovando = fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: sesion.refreshToken }),
    })
      .then(async (r) => {
        if (!r.ok) throw new ApiError(401, 'Sesión expirada');
        const nueva = await r.json();
        sesionStore.guardar(nueva);
        return nueva;
      })
      .finally(() => {
        renovando = null;
      });
  }
  return renovando;
}

async function leerRespuesta(resp) {
  if (resp.status === 204) return null;
  const texto = await resp.text();
  let data = null;
  try {
    data = texto ? JSON.parse(texto) : null;
  } catch {
    data = texto;
  }
  if (!resp.ok) {
    const msg = (data && (data.mensaje || data.message)) || `Error ${resp.status}`;
    throw new ApiError(resp.status, msg, data && data.detalles);
  }
  return data;
}

export async function request(path, { method = 'GET', body, auth = true } = {}) {
  const hacer = (token) =>
    fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(auth && token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

  let sesion = sesionStore.leer();
  let resp = await hacer(sesion?.token);
  if (resp.status === 401 && auth && sesion?.refreshToken) {
    try {
      sesion = await renovarToken();
      resp = await hacer(sesion.token);
    } catch (e) {
      sesionStore.limpiar();
      window.dispatchEvent(new Event('gamezone:sesion-expirada'));
      throw e;
    }
  }
  return leerRespuesta(resp);
}

export const api = {
  get: (p, o) => request(p, { ...o, method: 'GET' }),
  post: (p, body, o) => request(p, { ...o, method: 'POST', body }),
  put: (p, body, o) => request(p, { ...o, method: 'PUT', body }),
  patch: (p, body, o) => request(p, { ...o, method: 'PATCH', body }),
  delete: (p, o) => request(p, { ...o, method: 'DELETE' }),
};
