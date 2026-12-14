import { montar, click, escribir, enviar, blur, esperar, respuestaJson, producto } from './helpers.jsx';
import Login, { validarLogin } from '../src/pages/Login.jsx';
import Contacto, { validarContacto } from '../src/pages/Contacto.jsx';
import UsuarioForm, { validarUsuario } from '../src/components/UsuarioForm.jsx';
import Productos, { filtrarProductos } from '../src/pages/Productos.jsx';
import Checkout from '../src/pages/Checkout.jsx';
import { CompraOk, CompraError } from '../src/pages/Compra.jsx';
import { calcularResumen } from '../src/pages/admin/Dashboard.jsx';
import { menuPorRol } from '../src/pages/admin/AdminLayout.jsx';
import { validarProducto } from '../src/pages/admin/Productos.jsx';
import { sesionStore } from '../src/api/client.js';

const $ = (el, sel) => el.querySelector(sel);

describe('Login', () => {
  beforeEach(() => localStorage.clear());

  it('validarLogin aplica las reglas de correo y contraseña', () => {
    expect(validarLogin({ correo: '', password: '' }).correo).toContain('obligatorio');
    expect(validarLogin({ correo: 'a@duoc.cl', password: '123' }).password).toContain('entre 4 y 10');
    expect(validarLogin({ correo: 'a@duoc.cl', password: '1234' })).toEqual({ correo: '', password: '' });
  });

  it('muestra errores y NO llama al backend con datos inválidos', () => {
    const spy = spyOn(window, 'fetch');
    const { el, desmontar } = montar(<Login />);
    enviar($(el, 'form'));
    expect(el.textContent).toContain('El correo es obligatorio');
    expect(el.textContent).toContain('La contraseña es obligatoria');
    expect(spy).not.toHaveBeenCalled();
    desmontar();
  });

  it('muestra el mensaje de dominio no permitido al salir del campo', () => {
    const { el, desmontar } = montar(<Login />);
    escribir($(el, '#correo'), 'x@hotmail.com');
    blur($(el, '#correo'));
    expect(el.textContent).toContain('@duoc.cl');
    desmontar();
  });

  it('inicia sesión y guarda el token', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ token: 'tk', refreshToken: 'rf', usuario: { rol: 'CLIENTE', nombre: 'Ana' } }));
    const { el, desmontar } = montar(<Login />);
    escribir($(el, '#correo'), 'ana@gmail.com');
    escribir($(el, '#password'), '1234');
    enviar($(el, 'form'));
    await esperar(10);
    expect(sesionStore.leer().token).toBe('tk');
    desmontar();
  });

  it('informa credenciales incorrectas ante un 401', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'x' }, 401));
    const { el, desmontar } = montar(<Login />);
    escribir($(el, '#correo'), 'ana@gmail.com');
    escribir($(el, '#password'), '1234');
    enviar($(el, 'form'));
    await esperar(10);
    expect($(el, '[role=alert]').textContent).toContain('incorrectos');
    desmontar();
  });
});

describe('Contacto', () => {
  it('valida nombre, correo y comentario (máx. 500)', () => {
    const e = validarContacto({ nombre: '', correo: 'a@x.com', comentario: 'a'.repeat(501) });
    expect(e.nombre).toContain('obligatorio');
    expect(e.correo).toContain('@duoc.cl');
    expect(e.comentario).toContain('500');
  });

  it('no envía el formulario si hay errores', () => {
    const spy = spyOn(window, 'fetch');
    const { el, desmontar } = montar(<Contacto />);
    enviar($(el, 'form'));
    expect(spy).not.toHaveBeenCalled();
    expect(el.querySelectorAll('[role=alert]').length).toBe(3);
    desmontar();
  });

  it('envía el mensaje y muestra confirmación', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 1 }, 201));
    const { el, desmontar } = montar(<Contacto />);
    escribir($(el, '#nombre'), 'Ana');
    escribir($(el, '#correo'), 'ana@duoc.cl');
    escribir($(el, '#comentario'), 'Hola');
    enviar($(el, 'form'));
    await esperar(10);
    expect(spy).toHaveBeenCalled();
    expect(el.textContent).toContain('Mensaje enviado');
    desmontar();
  });

  it('muestra el error del servidor', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'Servidor caído' }, 500));
    const { el, desmontar } = montar(<Contacto />);
    escribir($(el, '#nombre'), 'Ana');
    escribir($(el, '#correo'), 'ana@duoc.cl');
    escribir($(el, '#comentario'), 'Hola');
    enviar($(el, 'form'));
    await esperar(10);
    expect(el.textContent).toContain('Servidor caído');
    desmontar();
  });
});

describe('UsuarioForm', () => {
  const valido = { run: '190110222', nombre: 'Ana', apellidos: 'Pérez', correo: 'ana@duoc.cl', password: '1234', region: 'Región Metropolitana de Santiago', comuna: 'Santiago', direccion: 'Calle 1' };

  it('validarUsuario detecta todos los errores en un formulario vacío', () => {
    const e = validarUsuario({});
    expect(Object.values(e).filter(Boolean).length).toBe(8);
  });
  it('en modo edición no exige RUN ni contraseña', () => {
    const e = validarUsuario({ ...valido, run: '', password: '' }, { editar: true });
    expect(e.run).toBe('');
    expect(e.password).toBe('');
  });
  it('la comuna depende de la región seleccionada', () => {
    const { el, desmontar } = montar(<UsuarioForm onSubmit={() => {}} />);
    expect($(el, '#comuna').disabled).toBeTrue();
    escribir($(el, '#region'), 'Región Metropolitana de Santiago');
    expect($(el, '#comuna').disabled).toBeFalse();
    expect($(el, '#comuna').options.length).toBeGreaterThan(5);
    const antes = $(el, '#comuna').options.length;
    escribir($(el, '#region'), 'Tarapacá');
    expect($(el, '#comuna').options.length).not.toBe(antes);
    desmontar();
  });
  it('no llama a onSubmit si hay errores', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    const { el, desmontar } = montar(<UsuarioForm onSubmit={onSubmit} />);
    enviar($(el, 'form'));
    expect(onSubmit).not.toHaveBeenCalled();
    expect(el.textContent).toContain('El RUN es obligatorio');
    desmontar();
  });
  it('llama a onSubmit con datos válidos', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    const { el, desmontar } = montar(<UsuarioForm inicial={valido} onSubmit={onSubmit} />);
    enviar($(el, 'form'));
    expect(onSubmit).toHaveBeenCalled();
    expect(onSubmit.calls.mostRecent().args[0].fechaNacimiento).toBeNull();
    desmontar();
  });
  it('muestra el selector de rol solo en el administrador', () => {
    const a = montar(<UsuarioForm onSubmit={() => {}} />);
    expect($(a.el, '#rol')).toBeNull();
    a.desmontar();
    const b = montar(<UsuarioForm mostrarRol onSubmit={() => {}} />);
    expect($(b.el, '#rol').options.length).toBe(3);
    b.desmontar();
  });
});

describe('Productos (listado y filtros)', () => {
  const lista = [producto(), producto({ id: 2, nombre: 'Mario', descripcion: 'Plataformas', categoria: { id: 2, nombre: 'Plataforma' } })];
  it('filtra por texto y categoría', () => {
    expect(filtrarProductos(lista, { q: 'mar' }).length).toBe(1);
    expect(filtrarProductos(lista, { categoriaId: '1' }).length).toBe(1);
    expect(filtrarProductos(lista, { q: 'zzz' }).length).toBe(0);
    expect(filtrarProductos(lista, {}).length).toBe(2);
  });
  it('carga y renderiza los productos desde la API', async () => {
    spyOn(window, 'fetch').and.callFake((url) => respuestaJson(url.endsWith('/productos') ? lista : [{ id: 1, nombre: 'Aventura' }]));
    const { el, desmontar } = montar(<Productos />);
    await esperar(10);
    expect(el.querySelectorAll('[data-testid=product-card]').length).toBe(2);
    desmontar();
  });
  it('muestra el error cuando falla la API', async () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({ mensaje: 'Sin conexión' }, 500));
    const { el, desmontar } = montar(<Productos />);
    await esperar(10);
    expect($(el, '[role=alert]').textContent).toContain('Sin conexión');
    desmontar();
  });
});

describe('Checkout y resultado de compra', () => {
  beforeEach(() => {
    localStorage.clear();
    sesionStore.guardar({ token: 't', usuario: { nombre: 'Ana', apellidos: 'P', correo: 'ana@duoc.cl', rol: 'CLIENTE', direccion: 'Calle 1', region: 'Tarapacá', comuna: 'Iquique' } });
    localStorage.setItem('gamezone.carrito', JSON.stringify([{ id: 1, nombre: 'Zelda', precio: 1000, stock: 3, cantidad: 2, imagen: '' }]));
  });
  afterEach(() => localStorage.clear());

  it('precarga los datos del usuario con sesión iniciada', () => {
    spyOn(window, 'fetch').and.callFake(() => respuestaJson({}));
    const { el, desmontar } = montar(<Checkout />);
    expect($(el, '#direccion').value).toBe('Calle 1');
    expect($(el, '#region').value).toBe('Tarapacá');
    desmontar();
  });
  it('envía la orden al backend con los items del carrito', async () => {
    const spy = spyOn(window, 'fetch').and.callFake(() => respuestaJson({ id: 7 }, 201));
    const { el, desmontar } = montar(<Checkout />);
    click($(el, '#pago-simulado'));
    enviar($(el, 'form'));
    await esperar(10);
    const llamada = spy.calls.all().find((c) => c.args[0].endsWith('/ordenes'));
    expect(JSON.parse(llamada.args[1].body).items).toEqual([{ productoId: 1, cantidad: 2 }]);
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(0);
    desmontar();
  });
  it('conserva el carrito si el pago falla', async () => {
    spyOn(window, 'fetch').and.callFake((u) => (u.endsWith('/ordenes') ? respuestaJson({ mensaje: 'Stock insuficiente' }, 409) : respuestaJson({})));
    const { el, desmontar } = montar(<Checkout />);
    click($(el, '#pago-simulado'));
    enviar($(el, 'form'));
    await esperar(10);
    expect(JSON.parse(localStorage.getItem('gamezone.carrito')).length).toBe(1);
    desmontar();
  });
  it('pantallas de compra exitosa y fallida', () => {
    const ok = montar(<CompraOk />);
    expect(ok.el.textContent).toContain('éxito');
    ok.desmontar();
    const mal = montar(<CompraError />);
    expect(mal.el.textContent).toContain('No se pudo realizar el pago');
    mal.desmontar();
  });
});

describe('Administración', () => {
  it('el menú del ADMIN incluye todo y el del VENDEDOR solo productos y órdenes', () => {
    const admin = menuPorRol('ADMIN').map((m) => m.texto);
    const vend = menuPorRol('VENDEDOR').map((m) => m.texto);
    expect(admin).toContain('Usuarios');
    expect(admin).toContain('Categorías');
    expect(vend).toContain('Productos');
    expect(vend).toContain('Órdenes');
    expect(vend).not.toContain('Usuarios');
    expect(vend).not.toContain('Categorías');
    expect(menuPorRol('CLIENTE').length).toBe(0);
  });
  it('calcula el resumen del dashboard (stock crítico y ventas sin canceladas)', () => {
    const r = calcularResumen(
      [producto({ stock: 1, stockCritico: 2 }), producto({ id: 2, stock: 10, stockCritico: 2 })],
      [{ total: 1000, estado: 'PAGADA' }, { total: 500, estado: 'CANCELADA' }]
    );
    expect(r.totalProductos).toBe(2);
    expect(r.stockCritico.length).toBe(1);
    expect(r.ventas).toBe(1000);
    expect(r.totalOrdenes).toBe(2);
  });
  it('valida los campos del producto según el anexo', () => {
    const e = validarProducto({ codigo: 'ab', nombre: '', precio: '-1', stock: '1.5', stockCritico: '-2', categoriaId: '' });
    expect(e.codigo).toContain('al menos 3');
    expect(e.nombre).toContain('obligatorio');
    expect(e.precio).toContain('menor a 0');
    expect(e.stock).toContain('entero');
    expect(e.stockCritico).toContain('menor a 0');
    expect(e.categoriaId).toContain('categoría');
    const ok = validarProducto({ codigo: 'GZ1', nombre: 'X', precio: '0', stock: '0', categoriaId: '3' });
    expect(Object.values(ok).filter(Boolean).length).toBe(0);
  });
});
