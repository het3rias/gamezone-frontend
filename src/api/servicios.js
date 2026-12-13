import { api, sesionStore } from './client.js';

export const authService = {
  async login(correo, password) {
    const sesion = await api.post('/auth/login', { correo, password }, { auth: false });
    sesionStore.guardar(sesion);
    return sesion;
  },
  async registro(datos) {
    const sesion = await api.post('/auth/registro', datos, { auth: false });
    sesionStore.guardar(sesion);
    return sesion;
  },
  me: () => api.get('/auth/me'),
  actualizarPerfil: (datos) => api.put('/auth/me', datos),
  logout: () => sesionStore.limpiar(),
};

const crud = (base) => ({
  listar: (query = '') => api.get(`${base}${query}`, { auth: base !== '/productos' && base !== '/categorias' }),
  obtener: (id) => api.get(`${base}/${id}`, { auth: base !== '/productos' && base !== '/categorias' }),
  crear: (datos) => api.post(base, datos),
  actualizar: (id, datos) => api.put(`${base}/${id}`, datos),
  eliminar: (id) => api.delete(`${base}/${id}`),
});

export const productosService = crud('/productos');
export const categoriasService = crud('/categorias');
export const usuariosService = crud('/usuarios');

export const ordenesService = {
  listar: () => api.get('/ordenes'),
  obtener: (id) => api.get(`/ordenes/${id}`),
  crear: (datos) => api.post('/ordenes', datos),
  cambiarEstado: (id, estado) => api.patch(`/ordenes/${id}/estado`, { estado }),
};

export const contactoService = {
  enviar: (datos) => api.post('/contacto', datos, { auth: false }),
  listar: () => api.get('/contacto'),
};
