import { montar, click, escribir, enviar, esperar, respuestaJson, producto } from './helpers.jsx';
import App from '../src/App.jsx';
import { sesionStore } from '../src/api/client.js';

const $ = (el, sel) => el.querySelector(sel);
const $$ = (el, sel) => [...el.querySelectorAll(sel)];
const porTexto = (el, sel, texto) => $$(el, sel).find((n) => n.textContent.trim() === texto || n.textContent.includes(texto));

const categorias = [{ id: 1, nombre: 'Aventura' }, { id: 2, nombre: 'RPG' }];
const productos = [
  producto(),
  producto({ id: 2, codigo: 'GZ1002', nombre: 'Witcher', precioOferta: null, stock: 1, stockCritico: 3, categoria: { id: 2, nombre: 'RPG' } }),
];
const usuarioAdmin = { id: 1, run: '190110222', nombre: 'Admin', apellidos: 'GZ', correo: 'admin@duoc.cl', rol: 'ADMIN', region: 'Tarapacá', comuna: 'Iquique', direccion: 'X 1' };
const orden = { id: 9, fecha: '2026-12-01T10:00:00', total: 5999, estado: 'PAGADA', direccion: 'X 1', comuna: 'Iquique', region: 'Tarapacá', usuario: { id: 1, nombre: 'Admin', correo: 'admin@duoc.cl' }, detalles: [{ productoId: 1, nombre: 'Zelda', cantidad: 1, precioUnitario: 5999, subtotal: 5999 }] };

// API simulada: enruta por método + ruta.
function api(extra = {}) {
  const llamadas = [];
  spyOn(window, 'fetch').and.callFake((url, opts = {}) => {
    const ruta = url.replace('http://api.test/api/v1', '');
    const m = opts.method || 'GET';
    llamadas.push(`${m} ${ruta}`);
    const clave = `${m} ${ruta}`;
    if (extra[clave]) return respuestaJson(...[].concat(extra[clave]));
    if (m === 'GET' && ruta === '/productos') return respuestaJson(productos);
    if (m === 'GET' && ruta.startsWith('/productos/')) return respuestaJson(productos[0]);
    if (m === 'GET' && ruta === '/categorias') return respuestaJson(categorias);
    if (m === 'GET' && ruta === '/usuarios') return respuestaJson([usuarioAdmin]);
    if (m === 'GET' && ruta.startsWith('/usuarios/')) return respuestaJson(usuarioAdmin);
    if (m === 'GET' && ruta === '/ordenes') return respuestaJson([orden]);
    if (m === 'GET' && ruta.startsWith('/ordenes/')) return respuestaJson(orden);
    if (m === 'GET' && ruta === '/auth/me') return respuestaJson(sesionStore.leer()?.usuario || {});
    if (m === 'DELETE') return Promise.resolve(new Response(null, { status: 204 }));
    return respuestaJson({ id: 99 }, m === 'POST' ? 201 : 200);
  });
  return llamadas;
}

const sesion = (rol, extra = {}) => sesionStore.guardar({ token: 't', refreshToken: 'r', usuario: { ...usuarioAdmin, rol, ...extra } });

describe('App – tienda pública', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => localStorage.clear());

  it('Home muestra productos destacados y ofertas', async () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/' });
    await esperar(20);
    expect($$(el, '[data-testid=product-card]').length).toBeGreaterThanOrEqual(2);
    expect(el.textContent).toContain('Ofertas del momento');
    expect($(el, 'footer')).not.toBeNull();
    desmontar();
  });

  it('Detalle de producto permite añadir al carrito', async () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/productos/1' });
    await esperar(20);
    expect($(el, 'h1').textContent).toBe('Zelda');
    click(porTexto(el, 'button', 'Añadir al carrito'));
    expect(el.textContent).toContain('añadido al carrito');
    expect(JSON.parse(localStorage.getItem('gamezone.carrito'))[0].id).toBe(1);
    desmontar();
  });

  it('Detalle muestra el error si el producto no existe', async () => {
    api({ 'GET /productos/1': [{ mensaje: 'Producto no encontrado' }, 404] });
    const { el, desmontar } = montar(<App />, { ruta: '/productos/1' });
    await esperar(20);
    expect($(el, '[role=alert]').textContent).toContain('no encontrado');
    desmontar();
  });

  it('Categorías filtra por categoría seleccionada', async () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/categorias' });
    await esperar(20);
    expect($$(el, '[data-testid=product-card]').length).toBe(2);
    click(porTexto(el, 'aside button', 'RPG'));
    expect($$(el, '[data-testid=product-card]').length).toBe(1);
    desmontar();
  });

  it('Ofertas muestra solo productos con descuento', async () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/ofertas' });
    await esperar(20);
    expect($$(el, '[data-testid=product-card]').length).toBe(1);
    desmontar();
  });

  it('Nosotros, Blog y detalle de blog', () => {
    api();
    let m = montar(<App />, { ruta: '/nosotros' });
    expect(m.el.textContent).toContain('Misión');
    m.desmontar();
    m = montar(<App />, { ruta: '/blog' });
    expect($$(m.el, 'article').length).toBe(3);
    m.desmontar();
    m = montar(<App />, { ruta: '/blog/2' });
    expect(m.el.textContent).toContain('Minecraft');
    m.desmontar();
    m = montar(<App />, { ruta: '/blog/99' });
    expect(m.el.textContent).toContain('no encontrado');
    m.desmontar();
  });

  it('ruta inexistente muestra 404', () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/nada' });
    expect(el.textContent).toContain('404');
    desmontar();
  });

  it('Registro: crea la cuenta con datos válidos', async () => {
    const llamadas = api({ 'POST /auth/registro': [{ token: 't', refreshToken: 'r', usuario: { rol: 'CLIENTE', nombre: 'Ana' } }, 201] });
    const { el, desmontar } = montar(<App />, { ruta: '/crear-cuenta' });
    escribir($(el, '#run'), '190110222');
    escribir($(el, '#correo'), 'ana@duoc.cl');
    escribir($(el, '#nombre'), 'Ana');
    escribir($(el, '#apellidos'), 'Pérez');
    escribir($(el, '#password'), '1234');
    escribir($(el, '#region'), 'Tarapacá');
    escribir($(el, '#comuna'), 'Iquique');
    escribir($(el, '#direccion'), 'Calle 1');
    enviar($(el, 'main form'));
    await esperar(20);
    expect(llamadas).toContain('POST /auth/registro');
    expect(sesionStore.leer().usuario.nombre).toBe('Ana');
    desmontar();
  });

  it('Navbar: buscar redirige al listado y cerrar sesión limpia el token', async () => {
    sesion('CLIENTE', { nombre: 'Cli' });
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/' });
    await esperar(20);
    expect($(el, 'header').textContent).toContain('Cli');
    expect(porTexto(el, 'header a', 'Panel')).toBeUndefined();
    escribir($(el, 'input[type=search]'), 'zelda');
    enviar($(el, 'form[role=search]'));
    await esperar(20);
    expect($(el, 'h1').textContent).toBe('Productos');
    click(porTexto(el, 'header button', 'Cerrar sesión'));
    expect(sesionStore.leer()).toBeNull();
    desmontar();
  });

  it('Checkout exige iniciar sesión', () => {
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/checkout' });
    expect(el.textContent).toContain('Iniciar sesión');
    desmontar();
  });
});

describe('App – panel de administración', () => {
  beforeEach(() => {
    localStorage.clear();
    spyOn(window, 'confirm').and.returnValue(true);
  });
  afterEach(() => localStorage.clear());

  it('un CLIENTE no puede entrar al panel', async () => {
    sesion('CLIENTE');
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin' });
    await esperar(20);
    expect($(el, 'nav[aria-label="Menú de administración"]')).toBeNull();
    desmontar();
  });

  it('ADMIN ve el dashboard con stock crítico y todo el menú', async () => {
    sesion('ADMIN');
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin' });
    await esperar(30);
    expect(el.textContent).toContain('Dashboard');
    expect(el.textContent).toContain('Witcher');
    const menu = $(el, 'nav[aria-label="Menú de administración"]').textContent;
    expect(menu).toContain('Usuarios');
    expect(menu).toContain('Categorías');
    desmontar();
  });

  it('VENDEDOR solo ve productos y órdenes, y no puede abrir usuarios', async () => {
    sesion('VENDEDOR');
    api();
    let m = montar(<App />, { ruta: '/admin/productos' });
    await esperar(30);
    const menu = $(m.el, 'nav[aria-label="Menú de administración"]').textContent;
    expect(menu).not.toContain('Usuarios');
    expect(menu).toContain('Órdenes');
    expect(porTexto(m.el, 'a', 'Nuevo producto')).toBeUndefined();
    expect(porTexto(m.el, 'button', 'Eliminar')).toBeUndefined();
    m.desmontar();
    m = montar(<App />, { ruta: '/admin/usuarios' });
    await esperar(30);
    expect(m.el.textContent).not.toContain('Nuevo usuario');
    m.desmontar();
  });

  it('ADMIN elimina un producto (DELETE) y recarga el listado', async () => {
    sesion('ADMIN');
    const llamadas = api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin/productos' });
    await esperar(30);
    click(porTexto(el, 'button', 'Eliminar'));
    await esperar(30);
    expect(llamadas.some((l) => l.startsWith('DELETE /productos/'))).toBeTrue();
    expect(el.textContent).toContain('eliminado');
    desmontar();
  });

  it('ADMIN crea un producto con el formulario validado', async () => {
    sesion('ADMIN');
    const llamadas = api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin/productos/nuevo' });
    await esperar(30);
    enviar($(el, 'form'));
    expect(el.textContent).toContain('El código es obligatorio');
    expect(llamadas.some((l) => l.startsWith('POST'))).toBeFalse();
    escribir($(el, '#codigo'), 'GZ9999');
    escribir($(el, '#nombre'), 'Nuevo juego');
    escribir($(el, '#precio'), '1000');
    escribir($(el, '#stock'), '5');
    escribir($(el, '#categoriaId'), '1');
    enviar($(el, 'form'));
    await esperar(30);
    expect(llamadas).toContain('POST /productos');
    desmontar();
  });

  it('ADMIN edita un producto existente (PUT)', async () => {
    sesion('ADMIN');
    const llamadas = api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin/productos/1/editar' });
    await esperar(30);
    expect($(el, '#nombre').value).toBe('Zelda');
    escribir($(el, '#nombre'), 'Zelda 2');
    enviar($(el, 'form'));
    await esperar(30);
    expect(llamadas).toContain('PUT /productos/1');
    desmontar();
  });

  it('ver detalle de producto', async () => {
    sesion('VENDEDOR');
    api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin/productos/1' });
    await esperar(30);
    expect($(el, 'h1').textContent).toBe('Zelda');
    desmontar();
  });

  it('categorías: crear y eliminar', async () => {
    sesion('ADMIN');
    const llamadas = api();
    const { el, desmontar } = montar(<App />, { ruta: '/admin/categorias' });
    await esperar(30);
    click(porTexto(el, 'button', 'Nueva categoría'));
    enviar($(el, 'form'));
    expect(el.textContent).toContain('El nombre es obligatorio');
    escribir($(el, '#nombre-cat'), 'Terror');
    enviar($(el, 'form'));
    await esperar(30);
    expect(llamadas).toContain('POST /categorias');
    click(porTexto(el, 'button', 'Eliminar'));
    await esperar(30);
    expect(llamadas.some((l) => l.startsWith('DELETE /categorias/'))).toBeTrue();
    desmontar();
  });

  it('usuarios: listar, editar y eliminar', async () => {
    sesion('ADMIN');
    const llamadas = api();
    let m = montar(<App />, { ruta: '/admin/usuarios' });
    await esperar(30);
    expect(m.el.textContent).toContain('admin@duoc.cl');
    click(porTexto(m.el, 'button', 'Eliminar'));
    await esperar(30);
    expect(llamadas.some((l) => l.startsWith('DELETE /usuarios/'))).toBeTrue();
    m.desmontar();
    m = montar(<App />, { ruta: '/admin/usuarios/1/editar' });
    await esperar(30);
    expect($(m.el, '#run').disabled).toBeTrue();
    enviar($(m.el, 'form'));
    await esperar(30);
    expect(llamadas).toContain('PUT /usuarios/1');
    m.desmontar();
  });

  it('órdenes: listado y cambio de estado solo para ADMIN', async () => {
    sesion('ADMIN');
    const llamadas = api();
    let m = montar(<App />, { ruta: '/admin/ordenes' });
    await esperar(30);
    expect(m.el.textContent).toContain('#9');
    m.desmontar();
    m = montar(<App />, { ruta: '/admin/ordenes/9' });
    await esperar(30);
    escribir($(m.el, '#estado'), 'ENVIADA');
    await esperar(30);
    expect(llamadas).toContain('PATCH /ordenes/9/estado');
    m.desmontar();

    sesion('VENDEDOR');
    m = montar(<App />, { ruta: '/admin/ordenes/9' });
    await esperar(30);
    expect($(m.el, '#estado')).toBeNull();
    m.desmontar();
  });

  it('perfil: actualiza los datos propios', async () => {
    sesion('ADMIN');
    const llamadas = api({ 'PUT /auth/me': [{ ...usuarioAdmin, nombre: 'Nuevo' }] });
    const { el, desmontar } = montar(<App />, { ruta: '/admin/perfil' });
    await esperar(30);
    expect($(el, '#correo').disabled).toBeTrue();
    escribir($(el, '#nombre'), 'Nuevo');
    enviar($(el, 'form'));
    await esperar(30);
    expect(llamadas).toContain('PUT /auth/me');
    expect(el.textContent).toContain('Perfil actualizado');
    desmontar();
  });
});
