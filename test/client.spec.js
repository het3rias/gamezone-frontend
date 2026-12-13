import { request, api, sesionStore, ApiError } from '../src/api/client.js';
import { authService, productosService } from '../src/api/servicios.js';
import { respuestaJson } from './helpers.jsx';

describe('cliente HTTP con JWT', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('envía el token Bearer cuando hay sesión', async () => {
    sesionStore.guardar({ token: 'abc', refreshToken: 'r' });
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ ok: true }));
    await api.get('/auth/me');
    const [url, opts] = spy.calls.mostRecent().args;
    expect(url).toBe('http://api.test/api/v1/auth/me');
    expect(opts.headers.Authorization).toBe('Bearer abc');
  });

  it('no envía token en rutas públicas (auth:false)', async () => {
    sesionStore.guardar({ token: 'abc' });
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson([]));
    await api.get('/productos', { auth: false });
    expect(spy.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();
  });

  it('serializa el body como JSON', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 1 }, 201));
    await api.post('/categorias', { nombre: 'RPG' });
    const opts = spy.calls.mostRecent().args[1];
    expect(opts.method).toBe('POST');
    expect(opts.body).toBe('{"nombre":"RPG"}');
    expect(opts.headers['Content-Type']).toBe('application/json');
  });

  it('lanza ApiError con el mensaje del backend', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'Stock insuficiente' }, 409));
    try {
      await api.post('/ordenes', {});
      fail('debió lanzar');
    } catch (e) {
      expect(e instanceof ApiError).toBeTrue();
      expect(e.status).toBe(409);
      expect(e.message).toBe('Stock insuficiente');
    }
  });

  it('retorna null en respuestas 204', async () => {
    spyOn(window, 'fetch').and.callFake(() => Promise.resolve(new Response(null, { status: 204 })));
    expect(await api.delete('/productos/1')).toBeNull();
  });

  it('renueva el token con el refresh token ante un 401 y reintenta', async () => {
    sesionStore.guardar({ token: 'viejo', refreshToken: 'ref' });
    let llamadas = 0;
    const spy = spyOn(window, 'fetch').and.callFake((url) => {
      llamadas++;
      if (url.endsWith('/auth/refresh')) return respuestaJson({ token: 'nuevo', refreshToken: 'ref2', usuario: { rol: 'ADMIN' } });
      return llamadas === 1 ? respuestaJson({ mensaje: 'expirado' }, 401) : respuestaJson({ ok: 1 });
    });
    const r = await request('/usuarios');
    expect(r.ok).toBe(1);
    expect(sesionStore.leer().token).toBe('nuevo');
    const ultimo = spy.calls.mostRecent().args[1];
    expect(ultimo.headers.Authorization).toBe('Bearer nuevo');
  });

  it('cierra la sesión si no se puede renovar el token', async () => {
    sesionStore.guardar({ token: 'viejo', refreshToken: 'ref' });
    const expirada = jasmine.createSpy('expirada');
    window.addEventListener('gamezone:sesion-expirada', expirada);
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'no' }, 401));
    try {
      await request('/usuarios');
      fail('debió lanzar');
    } catch (e) {
      expect(e.status).toBe(401);
    }
    window.removeEventListener('gamezone:sesion-expirada', expirada);
    expect(sesionStore.leer()).toBeNull();
    expect(expirada).toHaveBeenCalled();
  });

  it('sesionStore tolera datos corruptos', () => {
    localStorage.setItem('gamezone.sesion', '{no-json');
    expect(sesionStore.leer()).toBeNull();
  });

  it('authService.login guarda la sesión', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ token: 't', refreshToken: 'r', usuario: { rol: 'CLIENTE' } }));
    await authService.login('a@duoc.cl', '1234');
    expect(sesionStore.leer().token).toBe('t');
    authService.logout();
    expect(sesionStore.leer()).toBeNull();
  });

  it('productosService.listar consulta /productos sin autenticación', async () => {
    sesionStore.guardar({ token: 'abc' });
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson([]));
    await productosService.listar();
    expect(spy.calls.mostRecent().args[0]).toBe('http://api.test/api/v1/productos');
    expect(spy.calls.mostRecent().args[1].headers.Authorization).toBeUndefined();
  });
});
